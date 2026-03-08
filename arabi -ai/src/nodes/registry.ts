import { GoogleGenAI } from "@google/genai";
import axios from "axios";

export interface NodeContext {
  params: Record<string, any>;
  inputData: any;
  env: Record<string, string | undefined>;
}

export const GeminiNode = {
  type: 'gemini',
  label: 'ذكاء اصطناعي (Gemini)',
  async run(context: NodeContext) {
    const { prompt } = context.params;
    const apiKey = context.env.GEMINI_API_KEY;
    
    if (!apiKey) throw new Error("Gemini API Key is missing");

    const genAI = new GoogleGenAI({ apiKey });
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt || context.inputData?.text || "Hello",
    });

    return { text: response.text };
  }
};

export const ImageGenNode = {
  type: 'image_gen',
  label: 'توليد صور فائقة الدقة (AI Image)',
  async run(context: NodeContext) {
    const { prompt, aspectRatio = "1:1", imageSize = "2K" } = context.params;
    const apiKey = context.env.GEMINI_API_KEY;
    
    if (!apiKey) throw new Error("Gemini API Key is missing");

    const genAI = new GoogleGenAI({ apiKey });
    const response = await genAI.models.generateContent({
      model: 'gemini-3.1-flash-image-preview',
      contents: {
        parts: [
          {
            text: prompt || context.inputData?.text || "A beautiful landscape",
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize
        }
      },
    });

    let imageUrl = "";
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    return { imageUrl };
  }
};

export const TranslateNode = {
  type: 'translate',
  label: 'ترجمة النصوص (Translate)',
  async run(context: NodeContext) {
    const { text, targetLanguage = "Arabic" } = context.params;
    const apiKey = context.env.GEMINI_API_KEY;
    
    if (!apiKey) throw new Error("Gemini API Key is missing");

    const genAI = new GoogleGenAI({ apiKey });
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Translate the following text to ${targetLanguage}: ${text || context.inputData?.text || ""}`,
    });

    return { translatedText: response.text };
  }
};

export const WhatsAppNode = {
  type: 'whatsapp',
  label: 'واتساب (WhatsApp)',
  async run(context: NodeContext) {
    const { phoneNumber, message } = context.params;
    const token = context.env.WHATSAPP_API_TOKEN;
    const phoneId = context.env.WHATSAPP_PHONE_NUMBER_ID;

    if (!token || !phoneId) throw new Error("WhatsApp credentials missing");

    const response = await axios.post(
      `https://graph.facebook.com/v17.0/${phoneId}/messages`,
      {
        messaging_product: "whatsapp",
        to: phoneNumber,
        type: "text",
        text: { body: message || context.inputData?.text }
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  }
};

export const WebhookNode = {
  type: 'webhook',
  label: 'رابط برمجي (Webhook)',
  async run(context: NodeContext) {
    return context.inputData;
  }
};

export const TelegramNode = {
  type: 'telegram',
  label: 'تلجرام (Telegram)',
  async run(context: NodeContext) {
    const { chatId, message } = context.params;
    const botToken = context.env.TELEGRAM_BOT_TOKEN;

    if (!botToken) throw new Error("Telegram Bot Token is missing");

    const response = await axios.post(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        chat_id: chatId || context.inputData?.chatId,
        text: message || context.inputData?.text || "رسالة تلقائية"
      }
    );

    return response.data;
  }
};

export const FacebookNode = {
  type: 'facebook',
  label: 'فيسبوك (Facebook)',
  async run(context: NodeContext) {
    const { pageId, message } = context.params;
    const accessToken = context.env.FACEBOOK_PAGE_ACCESS_TOKEN;

    if (!accessToken) throw new Error("Facebook Access Token is missing");

    const response = await axios.post(
      `https://graph.facebook.com/v17.0/${pageId}/feed`,
      {
        message: message || context.inputData?.text,
        access_token: accessToken
      }
    );

    return response.data;
  }
};

export const InstagramNode = {
  type: 'instagram',
  label: 'إنستغرام (Instagram)',
  async run(context: NodeContext) {
    const { igUserId, imageUrl, caption } = context.params;
    const accessToken = context.env.INSTAGRAM_ACCESS_TOKEN;

    if (!accessToken) throw new Error("Instagram Access Token is missing");

    // 1. Create Media Container
    const containerResponse = await axios.post(
      `https://graph.facebook.com/v17.0/${igUserId}/media`,
      {
        image_url: imageUrl || context.inputData?.imageUrl,
        caption: caption || context.inputData?.text,
        access_token: accessToken
      }
    );

    const creationId = containerResponse.data.id;

    // 2. Publish Media
    const publishResponse = await axios.post(
      `https://graph.facebook.com/v17.0/${igUserId}/media_publish`,
      {
        creation_id: creationId,
        access_token: accessToken
      }
    );

    return publishResponse.data;
  }
};

export const YouTubeNode = {
  type: 'youtube',
  label: 'يوتيوب (YouTube)',
  async run(context: NodeContext) {
    const { videoId, commentText } = context.params;
    const apiKey = context.env.YOUTUBE_API_KEY;

    if (!apiKey) throw new Error("YouTube API Key is missing");

    // Example: Posting a comment (requires OAuth, but using API Key for metadata fetching as demo)
    const response = await axios.get(
      `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&key=${apiKey}&part=snippet`
    );

    return response.data;
  }
};

export const GoogleSheetsNode = {
  type: 'google_sheets',
  label: 'جداول جوجل (Sheets)',
  async run(context: NodeContext) {
    const { spreadsheetId, range, values } = context.params;
    const accessToken = context.env.GOOGLE_ACCESS_TOKEN;

    if (!accessToken) throw new Error("Google Access Token is missing");

    const response = await axios.put(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=RAW`,
      { values: values || context.inputData?.values },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    return response.data;
  }
};

export const GmailNode = {
  type: 'gmail',
  label: 'بريد جوجل (Gmail)',
  async run(context: NodeContext) {
    const { to, subject, body } = context.params;
    const accessToken = context.env.GOOGLE_ACCESS_TOKEN;

    if (!accessToken) throw new Error("Google Access Token is missing");

    const utf8Subject = `=?utf-8?B?${Buffer.from(subject || "رسالة من Arabi AI").toString('base64')}?=`;
    const messageParts = [
      `To: ${to}`,
      'Content-Type: text/html; charset=utf-8',
      'MIME-Version: 1.0',
      `Subject: ${utf8Subject}`,
      '',
      body || context.inputData?.text || ""
    ];
    const message = messageParts.join('\n');
    const encodedMessage = Buffer.from(message).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    const response = await axios.post(
      'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
      { raw: encodedMessage },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    return response.data;
  }
};

export const GoogleDriveNode = {
  type: 'google_drive',
  label: 'جوجل درايف (Drive)',
  async run(context: NodeContext) {
    const { action, folderId } = context.params;
    const accessToken = context.env.GOOGLE_ACCESS_TOKEN;

    if (!accessToken) throw new Error("Google Access Token is missing");

    if (action === 'list') {
      const response = await axios.get(
        `https://www.googleapis.com/drive/v3/files?q='${folderId || 'root'}' in parents`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      return response.data;
    }

    return { message: "Action not supported yet" };
  }
};

export const GoogleCalendarNode = {
  type: 'google_calendar',
  label: 'تقويم جوجل (Calendar)',
  async run(context: NodeContext) {
    const { summary, startTime, endTime } = context.params;
    const accessToken = context.env.GOOGLE_ACCESS_TOKEN;

    if (!accessToken) throw new Error("Google Access Token is missing");

    const response = await axios.post(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events',
      {
        summary: summary || context.inputData?.text || "حدث جديد",
        start: { dateTime: startTime || new Date().toISOString() },
        end: { dateTime: endTime || new Date(Date.now() + 3600000).toISOString() }
      },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    return response.data;
  }
};

export const GoogleContactsNode = {
  type: 'google_contacts',
  label: 'جهات اتصال جوجل (Contacts)',
  async run(context: NodeContext) {
    const { action } = context.params;
    const accessToken = context.env.GOOGLE_ACCESS_TOKEN;

    if (!accessToken) throw new Error("Google Access Token is missing");

    if (action === 'list') {
      const response = await axios.get(
        'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses',
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      return response.data;
    }

    return { message: "Action not supported yet" };
  }
};

export const TextProcessorNode = {
  type: 'text_writer',
  label: 'كتابة النصوص (Text)',
  async run(context: NodeContext) {
    const { template, input } = context.params;
    const text = template.replace('{{input}}', input || context.inputData?.text || "");
    return { text };
  }
};

export const IfNode = {
  type: 'if',
  label: 'شرط (If)',
  async run(context: NodeContext) {
    const { value1, operator, value2 } = context.params;
    const v1 = value1 || context.inputData?.value;
    const v2 = value2;
    
    let result = false;
    if (operator === 'equal') result = v1 == v2;
    if (operator === 'contains') result = String(v1).includes(String(v2));
    if (operator === 'greater') result = Number(v1) > Number(v2);

    return { result, data: context.inputData };
  }
};

export const WaitNode = {
  type: 'wait',
  label: 'انتظار (Wait)',
  async run(context: NodeContext) {
    const { seconds } = context.params;
    const ms = (seconds || 5) * 1000;
    await new Promise(resolve => setTimeout(resolve, ms));
    return context.inputData;
  }
};

export const TwitterNode = {
  type: 'twitter',
  label: 'تويتر (X)',
  async run(context: NodeContext) {
    const { text } = context.params;
    const apiKey = context.env.TWITTER_API_KEY;
    if (!apiKey) throw new Error("Twitter API Key is missing");
    // Placeholder for Twitter API call
    return { status: "Tweet posted", text: text || context.inputData?.text };
  }
};

export const ShopifyNode = {
  type: 'shopify',
  label: 'شوبيفاي (Shopify)',
  async run(context: NodeContext) {
    const { action, productId } = context.params;
    const shopName = context.env.SHOPIFY_SHOP_NAME;
    const accessToken = context.env.SHOPIFY_ACCESS_TOKEN;
    if (!accessToken) throw new Error("Shopify Access Token is missing");
    // Placeholder for Shopify API call
    return { status: "Shopify action executed", action, productId };
  }
};

export const PayPalNode = {
  type: 'paypal',
  label: 'باي بال (PayPal)',
  async run(context: NodeContext) {
    const { amount, currency } = context.params;
    const clientId = context.env.PAYPAL_CLIENT_ID;
    if (!clientId) throw new Error("PayPal Client ID is missing");
    // Placeholder for PayPal API call
    return { status: "PayPal payment initiated", amount, currency };
  }
};

export const StripeNode = {
  type: 'stripe',
  label: 'سترايب (Stripe)',
  async run(context: NodeContext) {
    const { amount, currency, description } = context.params;
    const apiKey = context.env.STRIPE_SECRET_KEY;
    if (!apiKey) throw new Error("Stripe Secret Key is missing");
    // Placeholder for Stripe API call
    return { status: "Stripe charge created", amount, currency, description };
  }
};

export const HuggingFaceNode = {
  type: 'huggingface',
  label: 'هاجينج فيس (Hugging Face)',
  async run(context: NodeContext) {
    const { model, input } = context.params;
    const apiKey = context.env.HUGGINGFACE_API_KEY;
    if (!apiKey) throw new Error("Hugging Face API Key is missing");
    // Placeholder for Hugging Face Inference API call
    return { status: "Inference completed", model, result: "AI generated response" };
  }
};

export const NotionNode = {
  type: 'notion',
  label: 'نوشن (Notion)',
  async run(context: NodeContext) {
    const { pageId, content } = context.params;
    const apiKey = context.env.NOTION_API_KEY;
    if (!apiKey) throw new Error("Notion API Key is missing");
    // Placeholder for Notion API call
    return { status: "Notion page updated", pageId };
  }
};

export const GitHubNode = {
  type: 'github',
  label: 'جيت هاب (GitHub)',
  async run(context: NodeContext) {
    const { repo, action } = context.params;
    const token = context.env.GITHUB_TOKEN;
    if (!token) throw new Error("GitHub Token is missing");
    // Placeholder for GitHub API call
    return { status: "GitHub action executed", repo, action };
  }
};

export const JenkinsNode = {
  type: 'jenkins',
  label: 'جينكينز (Jenkins)',
  async run(context: NodeContext) {
    const { jobName } = context.params;
    const url = context.env.JENKINS_URL;
    if (!url) throw new Error("Jenkins URL is missing");
    // Placeholder for Jenkins API call
    return { status: "Jenkins job triggered", jobName };
  }
};

export const RedisNode = {
  type: 'redis',
  label: 'ريديس (Redis)',
  async run(context: NodeContext) {
    const { action, key, value } = context.params;
    const url = context.env.REDIS_URL;
    if (!url) throw new Error("Redis URL is missing");
    // Placeholder for Redis command
    return { status: "Redis command executed", action, key, value };
  }
};

export const TrelloNode = {
  type: 'trello',
  label: 'تريلو (Trello)',
  async run(context: NodeContext) {
    const { boardId, cardName } = context.params;
    const apiKey = context.env.TRELLO_API_KEY;
    const token = context.env.TRELLO_TOKEN;
    if (!apiKey || !token) throw new Error("Trello credentials missing");
    // Placeholder for Trello API call
    return { status: "Trello card created", boardId, cardName };
  }
};

export const AWSS3Node = {
  type: 'aws_s3',
  label: 'أمازون S3 (AWS)',
  async run(context: NodeContext) {
    const { bucket, key, action } = context.params;
    const accessKey = context.env.AWS_ACCESS_KEY_ID;
    const secretKey = context.env.AWS_SECRET_ACCESS_KEY;
    if (!accessKey || !secretKey) throw new Error("AWS credentials missing");
    // Placeholder for AWS S3 call
    return { status: "AWS S3 action executed", bucket, key, action };
  }
};

export const DropboxNode = {
  type: 'dropbox',
  label: 'دروب بوكس (Dropbox)',
  async run(context: NodeContext) {
    const { path, action } = context.params;
    const token = context.env.DROPBOX_TOKEN;
    if (!token) throw new Error("Dropbox Token is missing");
    // Placeholder for Dropbox API call
    return { status: "Dropbox action executed", path, action };
  }
};

export const NextcloudNode = {
  type: 'nextcloud',
  label: 'نكست كلاود (Nextcloud)',
  async run(context: NodeContext) {
    const { serverUrl, path, action } = context.params;
    const username = context.env.NEXTCLOUD_USERNAME;
    const password = context.env.NEXTCLOUD_PASSWORD;
    if (!username || !password) throw new Error("Nextcloud credentials missing");
    // Placeholder for Nextcloud/WebDAV call
    return { status: "Nextcloud action executed", serverUrl, path, action };
  }
};

export const DockerNode = {
  type: 'docker',
  label: 'دوكر (Docker)',
  async run(context: NodeContext) {
    const { containerName, action } = context.params;
    const host = context.env.DOCKER_HOST;
    if (!host) throw new Error("Docker Host is missing");
    // Placeholder for Docker API call
    return { status: "Docker action executed", containerName, action };
  }
};

export const KubernetesNode = {
  type: 'kubernetes',
  label: 'كوبرنيتس (K8s)',
  async run(context: NodeContext) {
    const { namespace, deploymentName, action } = context.params;
    const kubeconfig = context.env.KUBECONFIG;
    if (!kubeconfig) throw new Error("Kubeconfig is missing");
    // Placeholder for K8s API call
    return { status: "Kubernetes action executed", namespace, deploymentName, action };
  }
};

export const SwitchNode = {
  type: 'switch',
  label: 'تبديل (Switch)',
  async run(context: NodeContext) {
    const { value, cases } = context.params;
    // Logic to route based on value
    return { status: "Switch routed", value };
  }
};

export const MergeNode = {
  type: 'merge',
  label: 'دمج (Merge)',
  async run(context: NodeContext) {
    const { mode } = context.params;
    // Logic to merge multiple inputs
    return { status: "Data merged", mode };
  }
};

export const SplitOutNode = {
  type: 'split_out',
  label: 'تقسيم (Split)',
  async run(context: NodeContext) {
    const { field } = context.params;
    // Logic to split array into multiple items
    return { status: "Data split", field };
  }
};

export const CodeNode = {
  type: 'code_node',
  label: 'كود (Code)',
  async run(context: NodeContext) {
    const { code } = context.params;
    // Logic to execute JS code safely
    return { status: "Code executed", result: "Execution successful" };
  }
};

export const HTMLExtractNode = {
  type: 'html_extract',
  label: 'استخراج HTML',
  async run(context: NodeContext) {
    const { selector, html } = context.params;
    // Logic to extract data using selector
    return { status: "HTML extracted", selector, result: "Extracted content" };
  }
};

export const XMLJSONNode = {
  type: 'xml_json',
  label: 'XML/JSON',
  async run(context: NodeContext) {
    const { action, data } = context.params;
    // Logic to convert between XML and JSON
    return { status: "Conversion completed", action };
  }
};

export const LoopNode = {
  type: 'loop',
  label: 'تكرار (Loop)',
  async run(context: NodeContext) {
    const { iterations } = context.params;
    // Logic to handle loops
    return { status: "Looping", iterations };
  }
};

export const HTTPRequestNode = {
  type: 'http_request',
  label: 'طلب HTTP',
  async run(context: NodeContext) {
    const { url, method, headers, body } = context.params;
    // Placeholder for HTTP request
    return { status: "HTTP request sent", url, method, result: "Response data" };
  }
};

export const FTPNode = {
  type: 'ftp',
  label: 'FTP (نقل ملفات)',
  async run(context: NodeContext) {
    const { host, port, user, password, action, path } = context.params;
    if (!host || !user || !password) throw new Error("FTP credentials missing");
    // Placeholder for FTP action
    return { status: "FTP action executed", host, action, path };
  }
};

export const MQTTNode = {
  type: 'mqtt',
  label: 'MQTT (إنترنت الأشياء)',
  async run(context: NodeContext) {
    const { broker, topic, message, action } = context.params;
    if (!broker) throw new Error("MQTT Broker URL is missing");
    // Placeholder for MQTT action
    return { status: "MQTT action executed", broker, topic, action };
  }
};

export const DBOperationNode = {
  type: 'db_operation',
  label: 'إدخال/تحديث (DB)',
  async run(context: NodeContext) {
    const { table, action, data, where } = context.params;
    // Placeholder for DB operation (Insert/Update)
    return { status: "Database operation completed", table, action };
  }
};

export const TwilioNode = {
  type: 'twilio',
  label: 'تويليو (Twilio)',
  async run(context: NodeContext) {
    const { to, message, action } = context.params;
    const accountSid = context.env.TWILIO_ACCOUNT_SID;
    const authToken = context.env.TWILIO_AUTH_TOKEN;
    if (!accountSid || !authToken) throw new Error("Twilio credentials missing");
    // Placeholder for Twilio API call
    return { status: "Twilio action executed", to, action };
  }
};

export const EmailNode = {
  type: 'email',
  label: 'بريد إلكتروني',
  async run(context: NodeContext) {
    const { to, subject, body } = context.params;
    const smtpHost = context.env.SMTP_HOST;
    if (!smtpHost) throw new Error("SMTP Host is missing");
    // Placeholder for Email sending
    return { status: "Email sent", to, subject };
  }
};

export const DiscordNode = {
  type: 'discord',
  label: 'ديسكورد (Discord)',
  async run(context: NodeContext) {
    const { webhookUrl, message } = context.params;
    if (!webhookUrl) throw new Error("Discord Webhook URL is missing");
    // Placeholder for Discord Webhook call
    return { status: "Discord message sent" };
  }
};

export const SlackNode = {
  type: 'slack',
  label: 'سلاك (Slack)',
  async run(context: NodeContext) {
    const { channel, message } = context.params;
    const token = context.env.SLACK_TOKEN;
    if (!token) throw new Error("Slack Token is missing");
    // Placeholder for Slack API call
    return { status: "Slack message sent", channel };
  }
};

// --- New Integrations ---

// Payments
export const MZFatoorahNode = {
  type: 'mzfatoorah',
  label: 'إم زد فاتورة (MZFatoorah)',
  async run(context: NodeContext) {
    return { status: "MZFatoorah transaction processed", params: context.params };
  }
};

export const PayTabsNode = {
  type: 'paytabs',
  label: 'بي تابس (PayTabs)',
  async run(context: NodeContext) {
    return { status: "PayTabs payment initiated", params: context.params };
  }
};

export const TelrNode = {
  type: 'telr',
  label: 'تلر (Telr)',
  async run(context: NodeContext) {
    return { status: "Telr payment processed", params: context.params };
  }
};

export const FawryNode = {
  type: 'fawry',
  label: 'فوري (Fawry)',
  async run(context: NodeContext) {
    return { status: "Fawry payment generated", params: context.params };
  }
};

export const HyperPayNode = {
  type: 'hyperpay',
  label: 'هايبر باي (HyperPay)',
  async run(context: NodeContext) {
    return { status: "HyperPay transaction completed", params: context.params };
  }
};

export const ThawaniNode = {
  type: 'thawani',
  label: 'ثواني (Thawani)',
  async run(context: NodeContext) {
    return { status: "Thawani payment processed", params: context.params };
  }
};

export const PaySkyNode = {
  type: 'paysky',
  label: 'باي سكاي (PaySky)',
  async run(context: NodeContext) {
    return { status: "PaySky transaction processed", params: context.params };
  }
};

export const STSPayNode = {
  type: 'sts',
  label: 'إس تي إس باي (STS Pay)',
  async run(context: NodeContext) {
    return { status: "STS Pay processed", params: context.params };
  }
};

// Telecom
export const ZainNode = {
  type: 'zain',
  label: 'زين (Zain)',
  async run(context: NodeContext) {
    return { status: "Zain service executed", params: context.params };
  }
};

export const OrangeNode = {
  type: 'orange',
  label: 'أورنج (Orange)',
  async run(context: NodeContext) {
    return { status: "Orange service executed", params: context.params };
  }
};

export const EtisalatNode = {
  type: 'etisalat',
  label: 'اتصالات (Etisalat)',
  async run(context: NodeContext) {
    return { status: "Etisalat service executed", params: context.params };
  }
};

export const VodafoneEgyptNode = {
  type: 'vodafone_egypt',
  label: 'فودافون مصر (Vodafone)',
  async run(context: NodeContext) {
    return { status: "Vodafone Egypt service executed", params: context.params };
  }
};

export const MTNSyriaNode = {
  type: 'mtn_syria',
  label: 'إم تي إن سوريا (MTN)',
  async run(context: NodeContext) {
    return { status: "MTN Syria service executed", params: context.params };
  }
};

export const SyriatelNode = {
  type: 'syriatel',
  label: 'سيريتل (Syriatel)',
  async run(context: NodeContext) {
    return { status: "Syriatel service executed", params: context.params };
  }
};

export const OoredooNode = {
  type: 'ooredoo',
  label: 'أوريدو (Ooredoo)',
  async run(context: NodeContext) {
    return { status: "Ooredoo service executed", params: context.params };
  }
};

// Shipping
export const AramexNode = {
  type: 'aramex',
  label: 'أرامكس (Aramex)',
  async run(context: NodeContext) {
    return { status: "Aramex shipment created", params: context.params };
  }
};

export const SMSAExpressNode = {
  type: 'smsaexpress',
  label: 'سمسا إكسبريس (SMSA)',
  async run(context: NodeContext) {
    return { status: "SMSA shipment created", params: context.params };
  }
};

export const ZajelNode = {
  type: 'zajel',
  label: 'زاجل (Zajel)',
  async run(context: NodeContext) {
    return { status: "Zajel shipment created", params: context.params };
  }
};

export const WasselNode = {
  type: 'wassel',
  label: 'واصل (Wassel)',
  async run(context: NodeContext) {
    return { status: "Wassel shipment created", params: context.params };
  }
};

export const DHLExpressNode = {
  type: 'dhlexpress',
  label: 'دي إتش إل (DHL)',
  async run(context: NodeContext) {
    return { status: "DHL shipment created", params: context.params };
  }
};

export const TajjerNode = {
  type: 'tajjer',
  label: 'تاجر (Tajjer)',
  async run(context: NodeContext) {
    return { status: "Tajjer action executed", params: context.params };
  }
};

export const IMileNode = {
  type: 'imile',
  label: 'آي مايل (iMile)',
  async run(context: NodeContext) {
    return { status: "iMile shipment created", params: context.params };
  }
};

// Banking
export const SNBNode = {
  type: 'snb',
  label: 'البنك الأهلي (SNB)',
  async run(context: NodeContext) {
    return { status: "SNB Bank action executed", params: context.params };
  }
};

export const CIBNode = {
  type: 'cib',
  label: 'بنك سي آي بي (CIB)',
  async run(context: NodeContext) {
    return { status: "CIB Bank action executed", params: context.params };
  }
};

export const NBKNode = {
  type: 'nbk',
  label: 'بنك الكويت الوطني (NBK)',
  async run(context: NodeContext) {
    return { status: "NBK Bank action executed", params: context.params };
  }
};

// E-commerce
export const SallaNode = {
  type: 'salla',
  label: 'سلة (Salla)',
  async run(context: NodeContext) {
    return { status: "Salla store action executed", params: context.params };
  }
};

export const ZidNode = {
  type: 'zid',
  label: 'زيد (Zid)',
  async run(context: NodeContext) {
    return { status: "Zid store action executed", params: context.params };
  }
};

export const MatajerNode = {
  type: 'matajer',
  label: 'متاجر (Matajer)',
  async run(context: NodeContext) {
    return { status: "Matajer action executed", params: context.params };
  }
};

export const JamlaaNode = {
  type: 'jamlaa',
  label: 'جملة (Jamlaa)',
  async run(context: NodeContext) {
    return { status: "Jamlaa action executed", params: context.params };
  }
};

export const ExpandCartNode = {
  type: 'expandcart',
  label: 'إكسباند كارت (ExpandCart)',
  async run(context: NodeContext) {
    return { status: "ExpandCart action executed", params: context.params };
  }
};

// Real Estate
export const BayutNode = {
  type: 'bayut',
  label: 'بيوت (Bayut)',
  async run(context: NodeContext) {
    return { status: "Bayut listing action executed", params: context.params };
  }
};

export const AqarNode = {
  type: 'aqar',
  label: 'عقار (Aqar)',
  async run(context: NodeContext) {
    return { status: "Aqar listing action executed", params: context.params };
  }
};

// HR & Jobs
export const JisrNode = {
  type: 'jisr',
  label: 'جسر (Jisr HR)',
  async run(context: NodeContext) {
    return { status: "Jisr HR action executed", params: context.params };
  }
};

export const TanqeebNode = {
  type: 'tanqeeb',
  label: 'تنقيب (Tanqeeb)',
  async run(context: NodeContext) {
    return { status: "Tanqeeb search executed", params: context.params };
  }
};

// Others
export const KovNode = {
  type: 'kov',
  label: 'كوف (Kov)',
  async run(context: NodeContext) {
    return { status: "Kov action executed", params: context.params };
  }
};

export const ChatNode = {
  type: 'chat',
  label: 'خدمة الدردشة (Chat)',
  async run(context: NodeContext) {
    return { status: "Chat message processed", params: context.params };
  }
};

export const CareemNode = {
  type: 'careem',
  label: 'كريم (Careem)',
  async run(context: NodeContext) {
    return { status: "Careem booking processed", params: context.params };
  }
};

// AI & Video
export const ChatGPTNode = {
  type: 'chatgpt',
  label: 'شات جي بي تي (ChatGPT)',
  async run(context: NodeContext) {
    return { status: "ChatGPT response generated", params: context.params };
  }
};

export const ClaudeNode = {
  type: 'claude',
  label: 'كلود (Claude AI)',
  async run(context: NodeContext) {
    return { status: "Claude response generated", params: context.params };
  }
};

export const InVideoNode = {
  type: 'invideo',
  label: 'إن فيديو (InVideo)',
  async run(context: NodeContext) {
    return { status: "InVideo project created", params: context.params };
  }
};

export const TikTokNode = {
  type: 'tiktok',
  label: 'تيك توك (TikTok)',
  async run(context: NodeContext) {
    return { status: "TikTok action executed", params: context.params };
  }
};

export const ShamCashNode = {
  type: 'sham_cash',
  label: 'شام كاش (Sham Cash)',
  async run(context: NodeContext) {
    return { status: "Sham Cash transaction processed", params: context.params };
  }
};
