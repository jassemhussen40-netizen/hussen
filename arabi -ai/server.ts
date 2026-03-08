import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import { GoogleGenAI } from "@google/genai";
import Stripe from "stripe";

const app = express();
const PORT = 3000;
const db = new Database("workflow.db");

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS workflows (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    name TEXT NOT NULL,
    nodes TEXT NOT NULL,
    edges TEXT NOT NULL,
    is_active INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE,
    password TEXT,
    google_id TEXT UNIQUE,
    is_premium INTEGER DEFAULT 0,
    plan TEXT DEFAULT 'free',
    trial_ends_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Migration to add columns if they don't exist
try { db.exec("ALTER TABLE users ADD COLUMN email TEXT UNIQUE"); } catch(e) {}
try { db.exec("ALTER TABLE users ADD COLUMN google_id TEXT UNIQUE"); } catch(e) {}
try { db.exec("ALTER TABLE users ADD COLUMN password TEXT"); } catch(e) {}
try { db.exec("ALTER TABLE users ADD COLUMN is_premium INTEGER DEFAULT 0"); } catch(e) {}
try { db.exec("ALTER TABLE users ADD COLUMN plan TEXT DEFAULT 'free'"); } catch(e) {}
try { db.exec("ALTER TABLE users ADD COLUMN trial_ends_at DATETIME"); } catch(e) {}
try { db.exec("ALTER TABLE users ADD COLUMN is_free_forever INTEGER DEFAULT 0"); } catch(e) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS executions (
    id TEXT PRIMARY KEY,
    workflow_id TEXT,
    status TEXT,
    data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(workflow_id) REFERENCES workflows(id)
  );

  CREATE TABLE IF NOT EXISTS credentials (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

app.use(express.json());

// Auth Routes
app.post("/api/auth/register", (req, res) => {
  const { username, password } = req.body;
  const id = uuidv4();
  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);
  
  try {
    // If username looks like an email, set it as email too
    const email = username.includes("@") ? username : null;
    db.prepare("INSERT INTO users (id, username, email, password, trial_ends_at) VALUES (?, ?, ?, ?, ?)").run(
      id, username, email, password, trialEndsAt.toISOString()
    );
    res.json({ id, username, trial_ends_at: trialEndsAt.toISOString(), is_premium: 0 });
  } catch (e) {
    res.status(400).json({ error: "اسم المستخدم أو البريد الإلكتروني موجود بالفعل" });
  }
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE (username = ? OR email = ?) AND password = ?").get(username, username, password) as any;
  if (user) {
    res.json({ 
      id: user.id, 
      username: user.username, 
      email: user.email,
      is_premium: user.is_premium, 
      is_free_forever: user.is_free_forever,
      trial_ends_at: user.trial_ends_at 
    });
  } else {
    res.status(401).json({ error: "بيانات الاعتماد غير صالحة" });
  }
});

app.post("/api/user/update", (req, res) => {
  const { userId, email, password, is_free_forever } = req.body;
  
  if (email) {
    db.prepare("UPDATE users SET email = ? WHERE id = ?").run(email, userId);
  }
  if (password) {
    db.prepare("UPDATE users SET password = ? WHERE id = ?").run(password, userId);
  }
  if (is_free_forever !== undefined) {
    db.prepare("UPDATE users SET is_free_forever = ?, is_premium = 1, plan = 'free_forever' WHERE id = ?").run(is_free_forever ? 1 : 0, userId);
  }
  
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    is_premium: user.is_premium,
    is_free_forever: user.is_free_forever,
    trial_ends_at: user.trial_ends_at
  });
});

// Google OAuth Routes
app.get("/api/auth/google/url", (req, res) => {
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || 'dummy_client_id',
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent'
  });
  res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
});

app.get("/api/auth/google/callback", async (req, res) => {
  const { code } = req.query;
  // In a real app, you'd exchange the code for tokens and get user info
  // For this demo, we'll simulate a successful login
  const mockUser = {
    id: uuidv4(),
    email: "user@google.com",
    name: "Google User"
  };

  let user = db.prepare("SELECT * FROM users WHERE email = ? OR google_id = ?").get(mockUser.email, mockUser.id) as any;
  if (!user) {
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 14);
    user = { 
      id: uuidv4(), 
      username: mockUser.name, 
      email: mockUser.email, 
      google_id: mockUser.id, 
      is_premium: 0, 
      trial_ends_at: trialEndsAt.toISOString() 
    };
    db.prepare("INSERT INTO users (id, username, email, google_id, trial_ends_at) VALUES (?, ?, ?, ?, ?)").run(
      user.id, user.username, user.email, user.google_id, user.trial_ends_at
    );
  }

  res.send(`
    <html>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ 
              type: 'OAUTH_AUTH_SUCCESS', 
              user: ${JSON.stringify({ 
                id: user.id, 
                username: user.username, 
                is_premium: user.is_premium, 
                trial_ends_at: user.trial_ends_at 
              })} 
            }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>تم تسجيل الدخول بنجاح. سيتم إغلاق هذه النافذة تلقائياً.</p>
      </body>
    </html>
  `);
});

app.post("/api/pay/manual", (req, res) => {
  const { userId, transactionId } = req.body;
  // In a real app, we would save this to a database for admin review
  console.log(`Manual payment request from user ${userId} with transaction ID: ${transactionId}`);
  res.json({ success: true, message: "Payment request received" });
});

// Stripe Checkout
app.post("/api/stripe/create-checkout-session", async (req, res) => {
  if (!stripe) return res.status(500).json({ error: "Stripe is not configured" });
  
  const { userId, planId } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
  
  if (!user) return res.status(404).json({ error: "User not found" });

  const plans: Record<string, { price: string, name: string }> = {
    'pro': { price: 'price_1Pro_Monthly', name: 'Pro Plan' }, // These should be real Stripe Price IDs
    'enterprise': { price: 'price_1Enterprise_Monthly', name: 'Enterprise Plan' }
  };

  const plan = plans[planId];
  if (!plan) return res.status(400).json({ error: "Invalid plan" });

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: plan.name,
            },
            unit_amount: planId === 'pro' ? 1099 : 9900,
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${req.protocol}://${req.get('host')}/?payment=success`,
      cancel_url: `${req.protocol}://${req.get('host')}/?payment=cancel`,
      client_reference_id: userId,
      metadata: {
        planId: planId
      }
    });

    res.json({ url: session.url });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// YouTube OAuth Routes
app.get("/api/auth/youtube/url", (req, res) => {
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/youtube/callback`;
  const params = new URLSearchParams({
    client_id: process.env.YOUTUBE_CLIENT_ID || 'dummy_youtube_client_id',
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/youtube.readonly',
    access_type: 'offline',
    prompt: 'consent'
  });
  res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
});

app.get("/api/auth/youtube/callback", async (req, res) => {
  const { code } = req.query;
  // Exchange code for tokens...
  res.send(`
    <html>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'youtube' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>تم ربط حساب YouTube بنجاح.</p>
      </body>
    </html>
  `);
});

// Instagram OAuth Routes
app.get("/api/auth/instagram/url", (req, res) => {
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/instagram/callback`;
  const params = new URLSearchParams({
    client_id: process.env.INSTAGRAM_CLIENT_ID || 'dummy_instagram_client_id',
    redirect_uri: redirectUri,
    scope: 'user_profile,user_media',
    response_type: 'code'
  });
  res.json({ url: `https://api.instagram.com/oauth/authorize?${params.toString()}` });
});

app.get("/api/auth/instagram/callback", async (req, res) => {
  const { code } = req.query;
  // Exchange code for tokens...
  res.send(`
    <html>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'instagram' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>تم ربط حساب Instagram بنجاح.</p>
      </body>
    </html>
  `);
});

// Facebook OAuth Routes
app.get("/api/auth/facebook/url", (req, res) => {
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/facebook/callback`;
  const params = new URLSearchParams({
    client_id: process.env.FACEBOOK_CLIENT_ID || 'dummy_facebook_client_id',
    redirect_uri: redirectUri,
    scope: 'email,public_profile,pages_manage_posts,pages_read_engagement',
    response_type: 'code'
  });
  res.json({ url: `https://www.facebook.com/v18.0/dialog/oauth?${params.toString()}` });
});

app.get("/api/auth/facebook/callback", async (req, res) => {
  res.send(`
    <html>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'facebook' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>تم ربط حساب Facebook بنجاح.</p>
      </body>
    </html>
  `);
});

// Google OAuth Routes
app.get("/api/auth/google/url", (req, res) => {
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || 'dummy_google_client_id',
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets',
    access_type: 'offline',
    prompt: 'consent'
  });
  res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
});

app.get("/api/auth/google/callback", async (req, res) => {
  res.send(`
    <html>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'google' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>تم ربط حساب Google بنجاح.</p>
      </body>
    </html>
  `);
});

// WhatsApp Connection (Simulated)
app.get("/api/auth/whatsapp/url", (req, res) => {
  res.json({ url: `${req.protocol}://${req.get('host')}/api/auth/whatsapp/callback` });
});

app.get("/api/auth/whatsapp/callback", (req, res) => {
  res.send(`
    <html>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'whatsapp' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>تم ربط حساب WhatsApp بنجاح.</p>
      </body>
    </html>
  `);
});

// Stripe Webhook
app.post("/api/stripe/webhook", express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !sig || !webhookSecret) {
    return res.status(400).send('Webhook Error: Missing configuration');
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.client_reference_id;
    const planId = session.metadata?.planId;

    if (userId && planId) {
      db.prepare("UPDATE users SET is_premium = 1, plan = ? WHERE id = ?").run(planId, userId);
      console.log(`User ${userId} upgraded to ${planId}`);
    }
  }

  res.json({ received: true });
});

app.post("/api/translate", async (req, res) => {
  const { text, targetLanguage } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "Gemini API Key missing" });

  try {
    const genAI = new GoogleGenAI({ apiKey });
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Translate the following text to ${targetLanguage || "Arabic"}: ${text}`,
    });
    res.json({ translatedText: response.text });
  } catch (err) {
    res.status(500).json({ error: "Translation failed" });
  }
});

// API Routes
app.get("/api/workflows", (req, res) => {
  const userId = req.query.userId;
  const workflows = db.prepare("SELECT * FROM workflows WHERE user_id = ? ORDER BY created_at DESC").all(userId);
  res.json(workflows.map(w => ({
    ...w,
    nodes: JSON.parse(w.nodes as string),
    edges: JSON.parse(w.edges as string)
  })));
});

app.get("/api/workflows/:id", (req, res) => {
  const workflow = db.prepare("SELECT * FROM workflows WHERE id = ?").get(req.params.id) as any;
  if (workflow) {
    res.json({
      ...workflow,
      nodes: JSON.parse(workflow.nodes),
      edges: JSON.parse(workflow.edges)
    });
  } else {
    res.status(404).json({ error: "Workflow not found" });
  }
});

app.delete("/api/workflows/:id", (req, res) => {
  db.prepare("DELETE FROM workflows WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/executions", (req, res) => {
  const userId = req.query.userId;
  const executions = db.prepare(`
    SELECT e.*, w.name as workflow_name 
    FROM executions e 
    JOIN workflows w ON e.workflow_id = w.id 
    WHERE w.user_id = ? 
    ORDER BY e.created_at DESC 
    LIMIT 50
  `).all(userId);
  res.json(executions.map(e => ({
    ...e,
    data: JSON.parse(e.data as string)
  })));
});

app.post("/api/workflows", (req, res) => {
  const { name, nodes, edges, userId } = req.body;
  const id = uuidv4();
  db.prepare("INSERT INTO workflows (id, user_id, name, nodes, edges) VALUES (?, ?, ?, ?, ?)").run(
    id, userId, name, JSON.stringify(nodes), JSON.stringify(edges)
  );
  res.json({ id });
});

app.put("/api/workflows/:id", (req, res) => {
  const { name, nodes, edges, is_active } = req.body;
  db.prepare("UPDATE workflows SET name = ?, nodes = ?, edges = ?, is_active = ? WHERE id = ?").run(
    name, JSON.stringify(nodes), JSON.stringify(edges), is_active ? 1 : 0, req.params.id
  );
  res.json({ success: true });
});

// Credentials Routes
app.get("/api/credentials", (req, res) => {
  const userId = req.query.userId as string;
  const credentials = db.prepare("SELECT * FROM credentials WHERE user_id = ? ORDER BY created_at DESC").all(userId);
  res.json(credentials.map((c: any) => ({ ...c, data: JSON.parse(c.data) })));
});

app.post("/api/credentials", (req, res) => {
  const { userId, name, type, data } = req.body;
  const id = uuidv4();
  db.prepare("INSERT INTO credentials (id, user_id, name, type, data) VALUES (?, ?, ?, ?, ?)")
    .run(id, userId, name, type, JSON.stringify(data));
  res.json({ id, name, type });
});

app.delete("/api/credentials/:id", (req, res) => {
  db.prepare("DELETE FROM credentials WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

import { 
  GeminiNode, 
  WhatsAppNode, 
  WebhookNode, 
  TelegramNode, 
  FacebookNode, 
  GoogleSheetsNode, 
  GmailNode, 
  GoogleDriveNode, 
  GoogleCalendarNode, 
  GoogleContactsNode, 
  TextProcessorNode, 
  IfNode, 
  WaitNode, 
  TwitterNode, 
  ShopifyNode, 
  PayPalNode, 
  StripeNode, 
  HuggingFaceNode, 
  NotionNode, 
  GitHubNode, 
  JenkinsNode,
  RedisNode,
  TrelloNode,
  AWSS3Node,
  DropboxNode,
  NextcloudNode,
  DockerNode,
  KubernetesNode,
  SwitchNode,
  MergeNode,
  SplitOutNode,
  CodeNode,
  HTMLExtractNode,
  XMLJSONNode,
  LoopNode,
  HTTPRequestNode,
  FTPNode,
  MQTTNode,
  DBOperationNode,
  TwilioNode,
  EmailNode,
  DiscordNode,
  SlackNode,
  MZFatoorahNode,
  PayTabsNode,
  TelrNode,
  FawryNode,
  HyperPayNode,
  ThawaniNode,
  PaySkyNode,
  STSPayNode,
  ZainNode,
  OrangeNode,
  EtisalatNode,
  VodafoneEgyptNode,
  MTNSyriaNode,
  SyriatelNode,
  OoredooNode,
  AramexNode,
  SMSAExpressNode,
  ZajelNode,
  WasselNode,
  DHLExpressNode,
  TajjerNode,
  IMileNode,
  SNBNode,
  CIBNode,
  NBKNode,
  SallaNode,
  ZidNode,
  MatajerNode,
  JamlaaNode,
  ExpandCartNode,
  BayutNode,
  AqarNode,
  JisrNode,
  TanqeebNode,
  KovNode,
  ChatNode,
  CareemNode,
  ChatGPTNode,
  ClaudeNode,
  InVideoNode,
  TikTokNode,
  ShamCashNode,
  ImageGenNode,
  TranslateNode
} from "./src/nodes/registry.ts";

const BinancePayNode = {
  run: async ({ params, inputData, env }: any) => {
    console.log("Executing Binance Pay Node", params);
    return { 
      success: true, 
      checkoutUrl: "https://pay.binance.com/checkout/mock",
      orderId: uuidv4()
    };
  }
};

const ScheduleNode = {
  run: async ({ params, inputData, env }: any) => {
    console.log("Executing Schedule Node", params);
    return { 
      triggered_at: new Date().toISOString(),
      cron: params.cron || "* * * * *"
    };
  }
};

const YouTubeNode = {
  run: async ({ params, inputData, env }: any) => {
    console.log("Executing YouTube Node", params);
    // In a real app, you'd use the user's tokens from the database
    return { 
      success: true, 
      action: params.action || 'list_videos',
      videos: [
        { id: 'v1', title: 'مقدمة في الذكاء الاصطناعي', views: 1200 },
        { id: 'v2', title: 'كيفية استخدام Arabi AI', views: 850 }
      ]
    };
  }
};

const InstagramNode = {
  run: async ({ params, inputData, env }: any) => {
    console.log("Executing Instagram Node", params);
    return { 
      success: true, 
      action: params.action || 'get_profile',
      profile: {
        username: 'arabi_ai_user',
        followers: 1540,
        posts: 42
      }
    };
  }
};

const GoogleSearchNode = {
  run: async ({ params, inputData, env }: any) => {
    const query = params.query || inputData.text || "Arabi AI";
    console.log(`Searching Google for: ${query}`);
    return {
      results: [
        { title: "Arabi AI - المنصة العربية الأولى للأتمتة", url: "https://arabi.ai" },
        { title: "كيف تبدأ مع Arabi AI", url: "https://arabi.ai/docs" }
      ]
    };
  }
};

const SpotifyNode = {
  run: async ({ params, inputData, env }: any) => {
    console.log("Executing Spotify Node", params);
    return {
      playing: true,
      track: {
        name: "طريق النجاح",
        artist: "Arabi AI Beats",
        album: "Automation Vibes"
      }
    };
  }
};

const GoogleIntegrityNode = {
  run: async ({ params, inputData, env }: any) => {
    console.log("Executing Google Integrity Node", params);
    return {
      status: "Verified",
      safety_score: 0.98,
      app_integrity: "Secure",
      device_integrity: "Trusted"
    };
  }
};

const FilterNode = {
  run: async ({ params, inputData }: any) => {
    const { field, operator, value } = params;
    const data = Array.isArray(inputData) ? inputData : [inputData];
    const filtered = data.filter((item: any) => {
      const itemValue = item[field];
      switch (operator) {
        case 'equal': return itemValue == value;
        case 'contains': return String(itemValue).includes(value);
        case 'greater': return Number(itemValue) > Number(value);
        default: return true;
      }
    });
    return filtered;
  }
};

const SortNode = {
  run: async ({ params, inputData }: any) => {
    const { field, order } = params;
    const data = Array.isArray(inputData) ? [...inputData] : [inputData];
    data.sort((a: any, b: any) => {
      if (order === 'asc') return a[field] > b[field] ? 1 : -1;
      return a[field] < b[field] ? 1 : -1;
    });
    return data;
  }
};

const AggregateNode = {
  run: async ({ params, inputData }: any) => {
    const { field, operation } = params;
    const data = Array.isArray(inputData) ? inputData : [inputData];
    const values = data.map((item: any) => Number(item[field])).filter(v => !isNaN(v));
    switch (operation) {
      case 'sum': return { result: values.reduce((a, b) => a + b, 0) };
      case 'avg': return { result: values.reduce((a, b) => a + b, 0) / values.length };
      case 'max': return { result: Math.max(...values) };
      case 'min': return { result: Math.min(...values) };
      default: return { result: 0 };
    }
  }
};

const nodeRegistry: Record<string, any> = {
  gemini: GeminiNode,
  nano_banana_pro: {
    run: async ({ params, inputData, env }: any) => {
      console.log("Executing Nano Banana Pro Node", params);
      return { 
        success: true, 
        imageUrl: "https://picsum.photos/seed/nano/1024/1024",
        quality: "Ultra HD",
        prompt: params.prompt || inputData.text
      };
    }
  },
  image_gen: ImageGenNode,
  translate: TranslateNode,
  schedule: ScheduleNode,
  binance_pay: BinancePayNode,
  whatsapp: WhatsAppNode,
  webhook: WebhookNode,
  telegram: TelegramNode,
  facebook: FacebookNode,
  instagram: InstagramNode,
  youtube: YouTubeNode,
  google_search: GoogleSearchNode,
  google_maps: { run: async () => ({ location: "دبي، الإمارات العربية المتحدة", lat: 25.2048, lng: 55.2708 }) },
  google_integrity: GoogleIntegrityNode,
  spotify: SpotifyNode,
  strava: { run: async () => ({ activity: "جري صباحي", distance: "5.2 km", time: "28:40" }) },
  fitbit: { run: async () => ({ steps: 8420, calories: 450, sleep_hours: 7.5 }) },
  bank: { run: async () => ({ balance: "1,250.00 KWD", last_transaction: "مشتريات بقيمة 15.00 KWD" }) },
  google_sheets: GoogleSheetsNode,
  filter: FilterNode,
  sort: SortNode,
  aggregate: AggregateNode,
  gmail: GmailNode,
  google_drive: GoogleDriveNode,
  google_calendar: GoogleCalendarNode,
  google_contacts: GoogleContactsNode,
  text_writer: TextProcessorNode,
  if: IfNode,
  wait: WaitNode,
  twitter: TwitterNode,
  shopify: ShopifyNode,
  paypal: PayPalNode,
  stripe: StripeNode,
  huggingface: HuggingFaceNode,
  notion: NotionNode,
  github: GitHubNode,
  jenkins: JenkinsNode,
  redis: RedisNode,
  trello: TrelloNode,
  aws_s3: AWSS3Node,
  dropbox: DropboxNode,
  nextcloud: NextcloudNode,
  docker: DockerNode,
  kubernetes: KubernetesNode,
  switch: SwitchNode,
  merge: MergeNode,
  split_out: SplitOutNode,
  code_node: CodeNode,
  html_extract: HTMLExtractNode,
  xml_json: XMLJSONNode,
  loop: LoopNode,
  http_request: HTTPRequestNode,
  ftp: FTPNode,
  mqtt: MQTTNode,
  db_operation: DBOperationNode,
  twilio: TwilioNode,
  email: EmailNode,
  discord: DiscordNode,
  slack: SlackNode,
  mzfatoorah: MZFatoorahNode,
  paytabs: PayTabsNode,
  telr: TelrNode,
  fawry: FawryNode,
  hyperpay: HyperPayNode,
  thawani: ThawaniNode,
  paysky: PaySkyNode,
  sts: STSPayNode,
  zain: ZainNode,
  orange: OrangeNode,
  etisalat: EtisalatNode,
  vodafone_egypt: VodafoneEgyptNode,
  mtn_syria: MTNSyriaNode,
  syriatel: SyriatelNode,
  ooredoo: OoredooNode,
  aramex: AramexNode,
  smsaexpress: SMSAExpressNode,
  zajel: ZajelNode,
  wassel: WasselNode,
  dhlexpress: DHLExpressNode,
  tajjer: TajjerNode,
  imile: IMileNode,
  snb: SNBNode,
  cib: CIBNode,
  nbk: NBKNode,
  salla: SallaNode,
  zid: ZidNode,
  matajer: MatajerNode,
  jamlaa: JamlaaNode,
  expandcart: ExpandCartNode,
  bayut: BayutNode,
  aqar: AqarNode,
  jisr: JisrNode,
  tanqeeb: TanqeebNode,
  kov: KovNode,
  chat: ChatNode,
  careem: CareemNode,
  chatgpt: ChatGPTNode,
  claude: ClaudeNode,
  invideo: InVideoNode,
  tiktok: TikTokNode,
  sham_cash: ShamCashNode
};

// Workflow Execution Engine
async function executeWorkflow(workflowId: string, triggerData: any) {
  const workflow = db.prepare("SELECT * FROM workflows WHERE id = ?").get(workflowId) as any;
  if (!workflow) return;

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(workflow.user_id) as any;
  if (!user) return;

  // Check trial/premium status
  const now = new Date();
  const trialEnded = user.trial_ends_at && new Date(user.trial_ends_at) < now;
  
  if (!user.is_premium && !user.is_free_forever && trialEnded) {
    throw new Error("لقد انتهت فترة التجربة المجانية (14 يوم). يرجى الاشتراك للمتابعة.");
  }

  const nodes = JSON.parse(workflow.nodes);
  const edges = JSON.parse(workflow.edges);
  
  const executionId = uuidv4();
  db.prepare("INSERT INTO executions (id, workflow_id, status, data) VALUES (?, ?, ?, ?)").run(
    executionId, workflowId, 'running', JSON.stringify({ triggerData })
  );

  try {
    let currentData = triggerData;
    // Simple linear execution for demo
    for (const node of nodes) {
      const nodeDef = nodeRegistry[node.data.type];
      if (nodeDef) {
        console.log(`Running node: ${node.data.label} (${node.data.type})`);
        currentData = await nodeDef.run({
          params: node.data.params || {},
          inputData: currentData,
          env: process.env
        });
      }
    }

    db.prepare("UPDATE executions SET status = ?, data = ? WHERE id = ?").run(
      'completed', JSON.stringify({ result: currentData }), executionId
    );
    console.log(`Workflow ${workflow.name} completed successfully.`);
  } catch (error: any) {
    db.prepare("UPDATE executions SET status = ?, data = ? WHERE id = ?").run(
      'failed', JSON.stringify({ error: error.message }), executionId
    );
    console.log(`Workflow ${workflow.name} failed: ${error.message}`);
  }
}

// Binance Pay Integration
app.post("/api/pay/binance", async (req, res) => {
  const { userId } = req.body;
  
  // In a real app, you would call Binance Pay API here
  // https://developers.binance.com/docs/binance-pay/introduction
  
  // Mocking the payment process
  const orderId = uuidv4();
  console.log(`Creating Binance Pay order ${orderId} for user ${userId}`);
  
  // Return a mock checkout URL
  res.json({ 
    checkoutUrl: `https://pay.binance.com/checkout/${orderId}`,
    orderId: orderId
  });
});

// Mock Webhook for Binance Pay
app.post("/api/pay/binance/webhook", (req, res) => {
  const { orderId, userId, status } = req.body;
  
  if (status === 'SUCCESS') {
    db.prepare("UPDATE users SET is_premium = 1 WHERE id = ?").run(userId);
    console.log(`User ${userId} upgraded to premium via Binance Pay order ${orderId}`);
  }
  
  res.json({ success: true });
});

// Manual upgrade for testing
app.post("/api/user/upgrade", (req, res) => {
  const { userId } = req.body;
  db.prepare("UPDATE users SET is_premium = 1 WHERE id = ?").run(userId);
  res.json({ success: true });
});

// Webhook Trigger Endpoint
app.post("/webhook/:workflowId", async (req, res) => {
  const { workflowId } = req.params;
  await executeWorkflow(workflowId, req.body);
  res.json({ status: "received" });
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
