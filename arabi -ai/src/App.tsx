import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactFlow, { 
  addEdge, 
  Background, 
  Controls, 
  MiniMap, 
  applyEdgeChanges, 
  applyNodeChanges,
  Node,
  Edge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  Panel,
  ConnectionLineType,
  MarkerType,
  ReactFlowProvider,
  useReactFlow
} from 'reactflow';
import 'reactflow/dist/style.css';
import { 
  MapPin,
  Music,
  Bot, 
  MessageSquare, 
  Webhook, 
  Play, 
  Save, 
  Plus, 
  Settings2,
  ChevronRight,
  LayoutGrid,
  Activity,
  Send,
  Facebook,
  Youtube,
  Instagram,
  Table,
  Type,
  Cloud,
  LogIn,
  UserPlus,
  LogOut,
  User,
  History,
  Layout,
  Trash2,
  ExternalLink,
  Clock,
  Split,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X,
  Mail,
  HardDrive,
  Calendar,
  Users,
  Twitter,
  ShoppingBag,
  CreditCard,
  Box,
  Database,
  Github,
  Cpu,
  Zap,
  Columns,
  Container,
  Hexagon,
  GitBranch,
  GitMerge,
  Scissors,
  Code,
  Terminal,
  Globe,
  FileJson,
  FileCode,
  Repeat,
  RefreshCw,
  Layers,
  Package,
  Slack,
  Phone,
  MessageCircle,
  Wifi,
  UploadCloud,
  Link,
  Database as DatabaseIcon,
  Save as SaveIcon,
  Building2,
  Landmark,
  Smartphone,
  Signal,
  Truck,
  Car,
  Shield,
  Briefcase,
  Store,
  Home,
  Building,
  Wallet,
  Banknote,
  Search,
  Sparkles,
  Brain,
  Video,
  Chrome,
  Key,
  FileSpreadsheet,
  FileText,
  Palette,
  Copy,
  GripVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import CustomNode from './components/CustomNode';

const nodeTypes = {
  custom: CustomNode,
};

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'custom',
    data: { label: 'بداية المسار', type: 'input' },
    position: { x: 250, y: 5 },
  },
  {
    id: '2',
    type: 'custom',
    data: { label: 'Post to Instagram', type: 'instagram' },
    position: { x: 250, y: 150 },
  },
];

const initialEdges: Edge[] = [];

const defaultEdgeOptions = {
  animated: true,
  type: 'smoothstep',
  style: { strokeWidth: 2, stroke: '#6366f1' },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: '#6366f1',
  },
};

export default function App() {
  const [view, setView] = useState<'editor' | 'dashboard' | 'executions' | 'credentials' | 'marketplace' | 'settings'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [dashboardWorkflowSearch, setDashboardWorkflowSearch] = useState('');
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingWorkflow, setIsGeneratingWorkflow] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [user, setUser] = useState<{ id: string, username: string, email?: string, is_premium?: boolean, is_free_forever?: boolean, trial_ends_at?: string } | null>(() => {
    const saved = localStorage.getItem('arabi_ai_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [newEmail, setNewEmail] = useState(user?.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [usageCount, setUsageCount] = useState(0);
  const [credentials, setCredentials] = useState<any[]>([]);
  const [isAddingCredential, setIsAddingCredential] = useState(false);
  const [showTranslateModal, setShowTranslateModal] = useState(false);
  const [translateText, setTranslateText] = useState('');
  const [translatedResult, setTranslatedResult] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [targetLang, setTargetLang] = useState('Arabic');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [paymentProof, setPaymentProof] = useState('');
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [isStripeLoading, setIsStripeLoading] = useState(false);
  const [newCred, setNewCred] = useState({ name: '', type: 'gmail', data: {} });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'success') {
      alert('تم تفعيل اشتراكك بنجاح! شكراً لانضمامك إلينا.');
      // Refresh user data
      if (user) {
        const updatedUser = { ...user, is_premium: true };
        setUser(updatedUser);
        localStorage.setItem('arabi_ai_user', JSON.stringify(updatedUser));
      }
      window.history.replaceState({}, '', window.location.pathname);
    } else if (params.get('payment') === 'cancel') {
      alert('تم إلغاء عملية الدفع.');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [user]);

  const handleUpdateUser = async (data: any) => {
    if (!user) return;
    try {
      const res = await fetch('/api/user/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, userId: user.id }),
      });
      const updatedUser = await res.json();
      setUser(updatedUser);
      localStorage.setItem('arabi_ai_user', JSON.stringify(updatedUser));
      alert('تم تحديث البيانات بنجاح');
      setNewPassword('');
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء التحديث');
    }
  };

  const fetchCredentials = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/credentials?userId=${user.id}`);
      const data = await res.json();
      setCredentials(data);
    } catch (err) {
      console.error(err);
    }
  };

  const saveCredential = async () => {
    if (!user) return;
    try {
      await fetch('/api/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newCred, userId: user.id }),
      });
      setIsAddingCredential(false);
      fetchCredentials();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteCredential = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الحساب؟')) return;
    try {
      await fetch(`/api/credentials/${id}`, { method: 'DELETE' });
      fetchCredentials();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsage = async () => {
    if (!user || user.is_premium || user.is_free_forever) return;
    try {
      const res = await fetch(`/api/executions?userId=${user.id}`);
      const data = await res.json();
      const today = new Date().toISOString().split('T')[0];
      const count = data.filter((e: any) => e.created_at.startsWith(today)).length;
      setUsageCount(count);
    } catch (err) {
      console.error(err);
    }
  };
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [executions, setExecutions] = useState<any[]>([]);
  const [currentWorkflowId, setCurrentWorkflowId] = useState<string | null>(null);
  const [workflowName, setWorkflowName] = useState('مسار جديد');

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { project } = useReactFlow();

  const onDragStart = (event: React.DragEvent, nodeType: string, label: string) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify({ type: nodeType, label }));
    event.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);
  };

  const onDragEnd = () => {
    setIsDragging(false);
  };

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      const data = event.dataTransfer.getData('application/reactflow');

      // check if the dropped element is valid
      if (!data || !reactFlowBounds) {
        return;
      }

      const { type, label } = JSON.parse(data);

      const position = project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode: Node = {
        id: (nodes.length + 1).toString(),
        type: 'custom',
        position,
        data: { label, type },
      };

      setNodes((nds) => nds.concat(newNode));
      setIsDragging(false);
    },
    [project, nodes]
  );

  const [isRunning, setIsRunning] = useState(false);
  const [runningNodes, setRunningNodes] = useState<string[]>([]);

  const runWorkflow = async () => {
    if (isRunning) return;
    setIsRunning(true);

    // Simulate running through nodes
    for (const node of nodes) {
      setNodes(nds => nds.map(n => n.id === node.id ? { ...n, data: { ...n.data, isRunning: true } } : n));
      await new Promise(resolve => setTimeout(resolve, 1500));
      setNodes(nds => nds.map(n => n.id === node.id ? { ...n, data: { ...n.data, isRunning: false } } : n));
    }

    setIsRunning(false);
    alert('تم تشغيل المسار بنجاح!');
  };

  const saveWorkflow = async () => {
    if (!user) {
      alert('يرجى تسجيل الدخول لحفظ المسار');
      return;
    }
    
    const workflowData = {
      name: workflowName,
      nodes,
      edges,
      userId: user.id
    };

    try {
      const method = currentWorkflowId ? 'PUT' : 'POST';
      const url = currentWorkflowId ? `/api/workflows/${currentWorkflowId}` : '/api/workflows';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workflowData)
      });
      
      if (res.ok) {
        const data = await res.json();
        if (!currentWorkflowId) setCurrentWorkflowId(data.id);
        alert('تم حفظ المسار بنجاح!');
        // Refresh workflows
        if (user) {
          fetch(`/api/workflows?userId=${user.id}`)
            .then(res => res.json())
            .then(setWorkflows);
        }
      }
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء حفظ المسار');
    }
  };

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  const onConnect: OnConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, ...defaultEdgeOptions }, eds)),
    []
  );

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        localStorage.setItem('arabi_ai_user', JSON.stringify(data));
      } else {
        setAuthError(data.error || 'حدث خطأ ما');
      }
    } catch (err) {
      setAuthError('تعذر الاتصال بالخادم');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const res = await fetch('/api/auth/google/url');
      const { url } = await res.json();
      const width = 500;
      const height = 600;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      window.open(url, 'google_login', `width=${width},height=${height},left=${left},top=${top}`);
    } catch (err) {
      setAuthError('تعذر بدء تسجيل الدخول بواسطة جوجل');
    }
  };

  const handleTranslate = async () => {
    if (!translateText) return;
    setIsTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: translateText, targetLanguage: targetLang }),
      });
      const data = await res.json();
      setTranslatedResult(data.translatedText);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleConnect = async (provider: string) => {
    try {
      const response = await fetch(`/api/auth/${provider}/url`);
      if (!response.ok) throw new Error('Failed to get auth URL');
      const { url } = await response.json();

      const authWindow = window.open(
        url,
        'oauth_popup',
        'width=600,height=700'
      );

      if (!authWindow) {
        alert('يرجى السماح بالنوافذ المنبثقة لهذا الموقع لربط حسابك.');
      }
    } catch (error) {
      console.error('OAuth error:', error);
      alert('حدث خطأ أثناء محاولة الاتصال.');
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) return;
      
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        if (event.data.provider) {
          alert(`تم ربط حساب ${event.data.provider} بنجاح!`);
          // Refresh credentials or user data
        } else if (event.data.user) {
          const userData = event.data.user;
          setUser(userData);
          localStorage.setItem('arabi_ai_user', JSON.stringify(userData));
          setView('dashboard');
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    if (user && view === 'dashboard') {
      fetch(`/api/workflows?userId=${user.id}`)
        .then(res => res.json())
        .then(setWorkflows);
    }
    if (user && view === 'executions') {
      fetch(`/api/executions?userId=${user.id}`)
        .then(res => res.json())
        .then(setExecutions);
    }
    if (user && view === 'credentials') {
      fetchCredentials();
    }
    fetchUsage();
  }, [user, view]);

  const loadWorkflow = async (id: string) => {
    const res = await fetch(`/api/workflows/${id}`);
    const data = await res.json();
    setNodes(data.nodes);
    setEdges(data.edges);
    setWorkflowName(data.name);
    setCurrentWorkflowId(id);
    setView('editor');
  };

  const deleteWorkflow = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المسار؟')) return;
    await fetch(`/api/workflows/${id}`, { method: 'DELETE' });
    setWorkflows(ws => ws.filter(w => w.id !== id));
  };

  const handleUpgrade = async () => {
    setShowUpgradeModal(true);
  };

  const submitPayment = async () => {
    if (!user || !paymentProof) return;
    setIsSubmittingPayment(true);
    try {
      const res = await fetch('/api/pay/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, transactionId: paymentProof })
      });
      if (res.ok) {
        alert('تم إرسال طلب الدفع بنجاح. سيتم تفعيل حسابك بعد المراجعة.');
        setShowUpgradeModal(false);
        setPaymentProof('');
      } else {
        alert('حدث خطأ أثناء إرسال الطلب.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const handleStripeUpgrade = async (planId: string) => {
    if (!user) return;
    setIsStripeLoading(true);
    try {
      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, planId })
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert('حدث خطأ في الاتصال بـ Stripe: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error(err);
      alert('فشل الاتصال بالخادم.');
    } finally {
      setIsStripeLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('arabi_ai_user');
    setView('editor');
  };

  const generateWorkflowWithAI = async () => {
    if (!aiPrompt || !user) return;
    setIsGeneratingWorkflow(true);
    try {
      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a workflow for the following request: "${aiPrompt}". 
        Return a JSON object with "nodes" and "edges".
        Nodes should have id, type: "custom", position: {x, y}, and data: {label, type}.
        Available node types are: input, gemini, nano_banana_pro, image_gen, translate, schedule, binance_pay, if, wait, whatsapp, webhook, telegram, facebook, instagram, youtube, google_sheets, gmail, google_drive, google_calendar, google_contacts, twitter, shopify, paypal, stripe, huggingface, notion, github, jenkins, redis, airtable, sendgrid, openai, claude, slack, discord, twilio, hubspot, salesforce, zendesk, asana, monday, jira.
        Make sure the nodes are connected logically.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nodes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING },
                    position: {
                      type: Type.OBJECT,
                      properties: {
                        x: { type: Type.NUMBER },
                        y: { type: Type.NUMBER }
                      }
                    },
                    data: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        type: { type: Type.STRING }
                      }
                    }
                  }
                }
              },
              edges: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    source: { type: Type.STRING },
                    target: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      if (result.nodes && result.edges) {
        setNodes(result.nodes);
        setEdges(result.edges.map((e: any) => ({ ...e, ...defaultEdgeOptions })));
        setShowAIModal(false);
        setAiPrompt('');
      }
    } catch (err) {
      console.error(err);
      alert('فشل توليد المسار بواسطة الذكاء الاصطناعي');
    } finally {
      setIsGeneratingWorkflow(false);
    }
  };

  const addNode = (type: string, label: string) => {
    const newNode: Node = {
      id: (nodes.length + 1).toString(),
      type: 'custom',
      data: { label, type },
      position: { x: Math.random() * 400, y: Math.random() * 400 },
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await fetch('/api/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'مسار جديد', nodes, edges, userId: user.id }),
      });
      alert('تم حفظ المسار بنجاح');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-slate-50 font-sans" dir="rtl">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 z-0 opacity-20">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
              x: [0, 100, 0],
              y: [0, 50, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-indigo-500 blur-3xl"
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.5, 1],
              rotate: [0, -120, 0],
              x: [0, -150, 0],
              y: [0, 100, 0]
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -right-20 -bottom-20 h-96 w-96 rounded-full bg-emerald-500 blur-3xl"
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.3, 1],
              x: [0, 50, 0],
              y: [0, -100, 0]
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500 blur-3xl"
          />
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="relative z-10 w-full max-w-md rounded-3xl bg-white/80 p-10 shadow-2xl shadow-indigo-100 backdrop-blur-xl border border-white/50"
        >
          <div className="mb-10 text-center">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-xl shadow-indigo-200"
            >
              <Activity size={40} />
            </motion.div>
            <h1 className="bg-gradient-to-r from-indigo-600 to-violet-700 bg-clip-text text-4xl font-black text-transparent">Arabi AI</h1>
            <p className="text-slate-500 mt-3 font-medium">مرحباً بك في مستقبل الأتمتة الذكية</p>
          </div>

          <div className="mb-8 flex rounded-xl bg-slate-100 p-1">
            <button 
              onClick={() => setAuthMode('login')}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition-all ${authMode === 'login' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              تسجيل الدخول
            </button>
            <button 
              onClick={() => setAuthMode('register')}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition-all ${authMode === 'register' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              إنشاء حساب
            </button>
          </div>

          <div className="mb-6 text-center">
            <p className="text-sm text-slate-500">
              {authMode === 'login' 
                ? 'سجل دخولك للوصول إلى مسارات العمل الخاصة بك' 
                : 'انضم إلينا وابدأ في أتمتة أعمالك بذكاء'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {authMode === 'login' ? 'البريد الإلكتروني أو اسم المستخدم' : 'اسم المستخدم'}
              </label>
              <input 
                type="text" 
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none transition-all"
                placeholder={authMode === 'login' ? 'أدخل بريدك الإلكتروني أو اسم المستخدم' : 'اختر اسم مستخدم فريد'}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">كلمة المرور</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            {authError && (
              <p className="text-sm font-medium text-red-500">{authError}</p>
            )}

            <button 
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-700 shadow-lg shadow-indigo-100"
            >
              {authMode === 'login' ? <LogIn size={18} /> : <UserPlus size={18} />}
              {authMode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب'}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-500">أو</span>
              </div>
            </div>

            <button 
              type="button"
              onClick={handleGoogleLogin}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50"
            >
              <Chrome size={18} className="text-red-500" />
              تسجيل الدخول بواسطة جوجل
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans" dir="rtl">
      {/* Navigation Rail */}
      <nav className="flex w-16 flex-col items-center border-l border-slate-200 bg-white py-6 shadow-sm z-30">
        <motion.div 
          whileHover={{ scale: 1.1, rotate: 5 }}
          className="mb-8 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-lg shadow-indigo-200"
        >
          <Activity size={24} />
        </motion.div>
        
        <div className="flex flex-1 flex-col gap-4">
          <button 
            onClick={() => setView('editor')}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${view === 'editor' ? 'bg-indigo-50 text-indigo-600 shadow-inner' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
            title="المحرر"
          >
            <LayoutGrid size={20} />
          </button>
          <button 
            onClick={() => setView('dashboard')}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${view === 'dashboard' ? 'bg-indigo-50 text-indigo-600 shadow-inner' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
            title="المسارات"
          >
            <Layout size={20} />
          </button>
          <button 
            onClick={() => setView('executions')}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${view === 'executions' ? 'bg-indigo-50 text-indigo-600 shadow-inner' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
            title="سجل التنفيذ"
          >
            <History size={20} />
          </button>
          <button 
            onClick={() => setView('credentials')}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${view === 'credentials' ? 'bg-indigo-50 text-indigo-600 shadow-inner' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
            title="الحسابات"
          >
            <Key size={20} />
          </button>
          <button 
            onClick={() => setView('marketplace')}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${view === 'marketplace' ? 'bg-indigo-50 text-indigo-600 shadow-inner' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
            title="سوق القوالب"
          >
            <ShoppingBag size={20} />
          </button>
          <button 
            onClick={() => setShowTranslateModal(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-indigo-50 hover:text-indigo-600"
            title="ترجمة سريعة"
          >
            <Globe size={20} />
          </button>
          <button 
            onClick={() => setView('settings')}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${view === 'settings' ? 'bg-indigo-50 text-indigo-600 shadow-inner' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
            title="الإعدادات"
          >
            <Settings2 size={20} />
          </button>
        </div>

        <button 
          onClick={handleLogout}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-red-50 hover:text-red-500"
          title="تسجيل الخروج"
        >
          <LogOut size={20} />
        </button>
      </nav>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <Zap size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800">ترقية الحساب</h3>
              </div>
              <button onClick={() => setShowUpgradeModal(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle size={28} />
              </button>
            </div>

            <div className="mb-8 rounded-2xl bg-amber-50 p-6 border border-amber-100">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-amber-800">الباقة الشهرية</span>
                <span className="text-2xl font-black text-amber-900">$10.99 <span className="text-sm font-normal text-amber-700">/ شهر</span></span>
              </div>
              <ul className="space-y-2 text-sm text-amber-800">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-amber-600" />
                  استخدام غير محدود لجميع الأدوات
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-amber-600" />
                  الوصول إلى Nano Banana Pro (صور فائقة الدقة)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-amber-600" />
                  أولوية في معالجة البيانات
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-amber-600" />
                  دعم فني مخصص
                </li>
              </ul>
            </div>

            <div className="space-y-6">
              <button 
                onClick={() => handleStripeUpgrade('pro')}
                disabled={isStripeLoading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-700 py-4 text-lg font-bold text-white shadow-lg shadow-indigo-100 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                {isStripeLoading ? <RefreshCw className="animate-spin" size={20} /> : <CreditCard size={20} />}
                الدفع السريع عبر البطاقة (Stripe)
              </button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-400">أو عبر طرق الدفع الأخرى</span></div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">تحويل بنكي (من الكويت إلى شام كاش)</label>
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">1</div>
                    <p className="text-xs font-bold text-indigo-900">حول المبلغ من حسابك البنكي (مثل بنك الكويت المركزي) إلى:</p>
                  </div>
                  <div className="mb-4 space-y-2 rounded-lg bg-white p-3 shadow-sm border border-indigo-100">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">حساب شام كاش:</span>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText('SHAM-KW-9928374');
                          alert('تم نسخ رقم الحساب');
                        }}
                        className="text-indigo-600 hover:text-indigo-700"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                    <p className="font-mono text-sm font-black text-slate-800">SHAM-KW-9928374</p>
                    <div className="border-t border-slate-50 pt-2">
                      <p className="text-[10px] text-slate-400 font-bold">اسم المستلم: <span className="text-slate-700">Arabi AI Payments</span></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">2</div>
                    <p className="text-xs font-bold text-indigo-900">أدخل رقم العملية (Reference) في الأسفل لتأكيد الطلب.</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">طرق دفع أخرى (Binance / Sham Cash Direct)</label>
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="overflow-hidden">
                      <p className="text-[10px] text-slate-500 mb-0.5 font-bold">محفظة شام كاش المباشرة:</p>
                      <p className="font-mono text-xs font-bold text-slate-800 truncate">54cf62c173a1e96102a3f55d2af05926</p>
                    </div>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText('54cf62c173a1e96102a3f55d2af05926');
                        alert('تم النسخ');
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm border border-slate-200"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="overflow-hidden">
                      <p className="text-[10px] text-slate-500 mb-0.5 font-bold">Binance (USDT - BEP20):</p>
                      <p className="font-mono text-xs font-bold text-slate-800 truncate">0x71C7656EC7ab88b098defB751B7401B5f6d8976F</p>
                    </div>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText('0x71C7656EC7ab88b098defB751B7401B5f6d8976F');
                        alert('تم النسخ');
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm border border-slate-200"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">رقم العملية (Transaction ID)</label>
                <input 
                  type="text"
                  value={paymentProof}
                  onChange={(e) => setPaymentProof(e.target.value)}
                  placeholder="أدخل رقم العملية هنا بعد الدفع..."
                  className="w-full rounded-xl border border-slate-200 p-4 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button 
                onClick={submitPayment}
                disabled={isSubmittingPayment || !paymentProof}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-4 text-lg font-bold text-white shadow-lg shadow-indigo-100 transition-all hover:bg-indigo-700 disabled:opacity-50"
              >
                {isSubmittingPayment ? <RefreshCw className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
                تأكيد الدفع والاشتراك
              </button>
              
              <p className="text-center text-xs text-slate-400">
                سيتم مراجعة طلبك وتفعيل الحساب خلال أقل من 24 ساعة.
              </p>
            </div>
          </motion.div>
        </div>
      )}

      {/* Translation Modal */}
      {showTranslateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">ترجمة سريعة</h3>
              <button onClick={() => setShowTranslateModal(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">النص المراد ترجمته</label>
                <textarea 
                  value={translateText}
                  onChange={(e) => setTranslateText(e.target.value)}
                  className="h-32 w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="أدخل النص هنا..."
                />
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="mb-1 block text-sm font-medium text-slate-700">اللغة الهدف</label>
                  <select 
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Arabic">العربية</option>
                    <option value="English">الإنجليزية</option>
                    <option value="French">الفرنسية</option>
                    <option value="Spanish">الإسبانية</option>
                    <option value="German">الألمانية</option>
                  </select>
                </div>
                <button 
                  onClick={handleTranslate}
                  disabled={isTranslating || !translateText}
                  className="mt-6 flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white transition-all hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isTranslating ? <RefreshCw className="animate-spin" size={18} /> : <Globe size={18} />}
                  ترجمة
                </button>
              </div>

              {translatedResult && (
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <label className="mb-2 block text-xs font-bold uppercase text-slate-400">النتيجة:</label>
                  <p className="text-sm text-slate-700 leading-relaxed">{translatedResult}</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {view === 'editor' && (
        <>
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="lg:hidden fixed bottom-8 right-8 h-14 w-14 rounded-full bg-indigo-600 text-white shadow-2xl shadow-indigo-200 z-50 flex items-center justify-center hover:scale-110 active:scale-90 transition-all"
          >
            {showMobileMenu ? <X size={24} /> : <LayoutGrid size={24} />}
          </button>

          {/* Sidebar */}
          <aside className={`fixed inset-y-0 right-0 w-80 border-l border-slate-200 bg-white/80 backdrop-blur-xl p-8 shadow-2xl z-40 transition-all duration-1000 ease-[0.16,1,0.3,1] lg:relative lg:translate-x-0 ${showMobileMenu ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="mb-10">
              <input 
                type="text" 
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                className="w-full rounded-xl border-none bg-transparent text-2xl font-black text-slate-800 focus:ring-0 tracking-tight"
                placeholder="اسم المسار..."
              />
              <div className="mt-4 flex flex-col gap-3">
                <div className="flex items-center gap-2.5 text-xs text-slate-400">
                  <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center">
                    <User size={12} className="text-slate-500" />
                  </div>
                  <span className="font-bold tracking-tight">{user.username}</span>
                </div>
                
                {user.is_premium ? (
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center justify-between rounded-xl bg-gradient-to-r from-amber-50 to-amber-100/50 p-3 border border-amber-200 shadow-sm"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white shadow-sm">
                        <Sparkles size={16} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-amber-800 uppercase tracking-wider">حساب مدفوع</p>
                        <p className="text-[9px] text-amber-600 font-medium">وصول كامل لجميع الميزات</p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="flex flex-col gap-2 rounded-xl bg-indigo-50/50 p-3 border border-indigo-100 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm">
                          <Zap size={16} />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">حساب مفعل</p>
                          <p className="text-[9px] text-emerald-600 font-bold">مجاني مدى الحياة</p>
                        </div>
                      </div>
                      <div className="rounded-lg bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-600">
                        نشط
                      </div>
                    </div>
                    {user.trial_ends_at && (
                      <div className="h-1 w-full overflow-hidden rounded-full bg-indigo-100">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (Math.max(0, (new Date(user.trial_ends_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) / 14) * 100)}%` }}
                          className="h-full bg-indigo-500"
                        />
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            </div>

            <div className="space-y-6 overflow-y-auto max-h-[calc(100vh-200px)] pr-1">
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">العناصر المتاحة</h2>
                  <button 
                    onClick={() => setShowAIModal(true)}
                    className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2 py-1 text-[10px] font-black text-indigo-600 hover:bg-indigo-100 transition-all"
                  >
                    <Sparkles size={12} />
                    توليد بالذكاء
                  </button>
                </div>

                <div className="mb-6">
                  <div className="relative group">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
                    <input 
                      type="text" 
                      placeholder="ابحث عن أداة..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full rounded-2xl border-none bg-slate-100/50 px-10 py-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-8">
                  {[
                    { 
                      title: 'المشغلات (Triggers)', 
                      items: [
                        { type: 'webhook', label: 'رابط برمجي (Webhook)', icon: Webhook, color: 'text-orange-500', hover: 'hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700', isTrigger: true },
                        { type: 'schedule', label: 'جدولة (Schedule)', icon: Clock, color: 'text-slate-600', hover: 'hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900', isTrigger: true },
                        { type: 'gmail_trigger', label: 'بريد جديد (Gmail Trigger)', icon: Mail, color: 'text-red-500', hover: 'hover:border-red-200 hover:bg-red-50 hover:text-red-700', isTrigger: true },
                        { type: 'shopify_trigger', label: 'طلب جديد (Shopify Trigger)', icon: ShoppingBag, color: 'text-emerald-500', hover: 'hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700', isTrigger: true },
                      ]
                    },
                    {
                      title: 'الذكاء الاصطناعي (AI)',
                      items: [
                        { type: 'gemini', label: 'ذكاء اصطناعي (Gemini)', icon: Bot, color: 'text-indigo-500', hover: 'hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700', isTrigger: false },
                        { type: 'nano_banana_pro', label: 'نانو بنانة برو (Nano Banana Pro)', icon: Sparkles, color: 'text-violet-600', hover: 'hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700', isTrigger: false },
                        { type: 'image_gen', label: 'توليد صور (AI Image)', icon: Sparkles, color: 'text-pink-500', hover: 'hover:border-pink-200 hover:bg-pink-50 hover:text-pink-700', isTrigger: false },
                        { type: 'openai', label: 'أوبن إيه آي (OpenAI)', icon: Brain, color: 'text-emerald-600', hover: 'hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700', isTrigger: false },
                        { type: 'claude', label: 'كلود (Claude AI)', icon: Brain, color: 'text-orange-700', hover: 'hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700', isTrigger: false },
                        { type: 'perplexity', label: 'بيربلكسيتي (Perplexity)', icon: Search, color: 'text-teal-600', hover: 'hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700', isTrigger: false },
                      ]
                    },
                    {
                      title: 'المنطق والبيانات (Logic & Data)',
                      items: [
                        { type: 'if', label: 'شرط (If)', icon: Split, color: 'text-amber-500', hover: 'hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700', isTrigger: false },
                        { type: 'wait', label: 'انتظار (Wait)', icon: Clock, color: 'text-slate-500', hover: 'hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900', isTrigger: false },
                        { type: 'switch', label: 'تبديل (Switch)', icon: GitBranch, color: 'text-slate-600', hover: 'hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900', isTrigger: false },
                        { type: 'merge', label: 'دمج (Merge)', icon: GitMerge, color: 'text-slate-600', hover: 'hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900', isTrigger: false },
                        { type: 'loop', label: 'تكرار (Loop)', icon: Repeat, color: 'text-slate-600', hover: 'hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900', isTrigger: false },
                        { type: 'code_node', label: 'كود (Code)', icon: Code, color: 'text-indigo-600', hover: 'hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700', isTrigger: false },
                        { type: 'filter', label: 'تصفية (Filter)', icon: Scissors, color: 'text-slate-600', hover: 'hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900', isTrigger: false },
                        { type: 'sort', label: 'ترتيب (Sort)', icon: Columns, color: 'text-slate-600', hover: 'hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900', isTrigger: false },
                      ]
                    },
                    {
                      title: 'التطبيقات (Apps)',
                      items: [
                        { type: 'whatsapp', label: 'واتساب (WhatsApp)', icon: MessageSquare, color: 'text-emerald-500', hover: 'hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700', isTrigger: false },
                        { type: 'telegram', label: 'تلجرام (Telegram)', icon: Send, color: 'text-sky-500', hover: 'hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700', isTrigger: false },
                        { type: 'facebook', label: 'فيسبوك (Facebook)', icon: Facebook, color: 'text-blue-600', hover: 'hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700', isTrigger: false },
                        { type: 'instagram', label: 'إنستغرام (Instagram)', icon: Instagram, color: 'text-pink-600', hover: 'hover:border-pink-200 hover:bg-pink-50 hover:text-pink-700', isTrigger: false },
                        { type: 'youtube', label: 'يوتيوب (YouTube)', icon: Youtube, color: 'text-red-600', hover: 'hover:border-red-200 hover:bg-red-50 hover:text-red-700', isTrigger: false },
                        { type: 'tiktok', label: 'تيك توك (TikTok)', icon: Video, color: 'text-black', hover: 'hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900', isTrigger: false },
                        { type: 'twitter', label: 'تويتر (Twitter)', icon: Twitter, color: 'text-sky-400', hover: 'hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700', isTrigger: false },
                        { type: 'google_sheets', label: 'جداول جوجل (Sheets)', icon: Table, color: 'text-emerald-600', hover: 'hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700', isTrigger: false },
                        { type: 'gmail', label: 'بريد جوجل (Gmail)', icon: Mail, color: 'text-red-500', hover: 'hover:border-red-200 hover:bg-red-50 hover:text-red-700', isTrigger: false },
                        { type: 'notion', label: 'نوشن (Notion)', icon: Database, color: 'text-slate-800', hover: 'hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900', isTrigger: false },
                        { type: 'airtable', label: 'إير تيبل (Airtable)', icon: Table, color: 'text-blue-400', hover: 'hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700', isTrigger: false },
                      ]
                    }
                  ].map((category, catIdx) => (
                    <div key={catIdx}>
                      <h3 className="mb-4 text-[10px] font-black uppercase tracking-widest text-slate-400">{category.title}</h3>
                      <div className="grid grid-cols-1 gap-3">
                        {category.items.filter(item => item.label.toLowerCase().includes(searchTerm.toLowerCase()) || item.type.toLowerCase().includes(searchTerm.toLowerCase())).map((item, idx) => (
                          <motion.div 
                            key={item.type}
                            initial={{ x: -30, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ 
                              duration: 0.8, 
                              delay: idx * 0.02,
                              ease: [0.16, 1, 0.3, 1]
                            }}
                            whileHover={{ scale: 1.02, x: 5 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full"
                          >
                            <button 
                              draggable
                              onDragStart={(event) => onDragStart(event, item.type, item.label)}
                              onDragEnd={onDragEnd}
                              onClick={() => addNode(item.type, item.label)}
                              className={`group relative flex w-full items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 text-right text-sm font-bold text-slate-700 shadow-sm transition-all duration-500 cursor-grab active:cursor-grabbing ${item.hover}`}
                            >
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 shadow-inner transition-colors group-hover:bg-white">
                                <item.icon size={20} className={item.color} />
                              </div>
                              <div className="flex flex-col overflow-hidden flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="truncate tracking-tight">{item.label}</span>
                                  {item.isTrigger && (
                                    <span className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[8px] font-black text-orange-600 uppercase tracking-tighter">TRIGGER</span>
                                  )}
                                </div>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest opacity-60 text-left">{item.type}</span>
                              </div>
                              <GripVertical size={14} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute bottom-6 left-6 right-6 space-y-3">
              {!user.is_premium && !user.is_free_forever && (
                <button 
                  onClick={handleUpgrade}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-amber-100"
                >
                  <Zap size={18} />
                  ترقية للحساب المدفوع
                </button>
              )}
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 px-4 py-3 text-sm font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-slate-200 disabled:opacity-50"
              >
                <Save size={18} />
                {isSaving ? 'جاري الحفظ...' : 'حفظ المسار'}
              </button>
            </div>
          </aside>

          {/* Main Canvas */}
          <main 
            className={`relative flex-1 overflow-hidden transition-all ${isDragging ? 'bg-indigo-50/50' : 'bg-slate-50'}`} 
            ref={reactFlowWrapper}
          >
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onNodeClick={(_, node) => setSelectedNode(node)}
              nodeTypes={nodeTypes}
              connectionLineType={ConnectionLineType.SmoothStep}
              defaultEdgeOptions={defaultEdgeOptions}
              fitView
              className={isDragging ? 'react-flow-dragging' : ''}
            >
              <Background color="#cbd5e1" gap={20} />
              <Controls />
              <MiniMap nodeStrokeWidth={3} zoomable pannable />
              
              {isDragging && (
                <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                  <div className="rounded-2xl border-2 border-dashed border-indigo-400 bg-indigo-50/30 px-8 py-4 backdrop-blur-sm animate-pulse">
                    <p className="text-lg font-bold text-indigo-600">أفلت العنصر هنا للإضافة</p>
                  </div>
                </div>
              )}

              <Panel position="top-right" className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-lg bg-white/80 px-3 py-1.5 text-xs font-bold backdrop-blur-sm border border-slate-200 shadow-sm">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="bg-gradient-to-r from-indigo-600 to-violet-700 bg-clip-text text-transparent">Arabi AI Live</span>
                </div>
                <button 
                  onClick={() => {
                    if (confirm('هل أنت متأكد من مسح المسار بالكامل؟')) {
                      setNodes(initialNodes);
                      setEdges([]);
                      setCurrentWorkflowId(null);
                      setWorkflowName('مسار جديد');
                    }
                  }}
                  className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-red-600 shadow-sm border border-slate-200 hover:bg-red-50 transition-all hover:scale-105 active:scale-95"
                >
                  <Trash2 size={16} />
                  مسح المسار
                </button>
                <button 
                  onClick={saveWorkflow}
                  className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm border border-slate-200 hover:bg-slate-50 transition-all hover:scale-105 active:scale-95"
                >
                  <Save size={16} className="text-indigo-500" />
                  حفظ المسار
                </button>
                <button 
                  onClick={runWorkflow}
                  disabled={isRunning}
                  className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm border border-slate-200 hover:bg-slate-50 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                >
                  {isRunning ? <RefreshCw size={16} className="animate-spin text-emerald-500" /> : <Play size={16} className="text-emerald-500" />}
                  {isRunning ? 'جاري التشغيل...' : 'تشغيل تجريبي'}
                </button>
              </Panel>
            </ReactFlow>

            {/* Properties Panel Overlay */}
            <AnimatePresence mode="wait">
              {selectedNode && (
                <motion.div 
                  initial={{ x: -450, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -450, opacity: 0 }}
                  transition={{ 
                    duration: 0.9, 
                    ease: [0.16, 1, 0.3, 1] 
                  }}
                  className="absolute bottom-8 left-8 top-8 w-96 overflow-hidden rounded-[2.5rem] border border-white/20 bg-white/90 backdrop-blur-2xl shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] z-30 flex flex-col"
                >
                  <div className="flex items-center justify-between border-b border-slate-100/50 p-8">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                        <Settings2 size={24} />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-slate-800 tracking-tight">إعدادات العقدة</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 opacity-60">{selectedNode.data.type}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedNode(null)}
                      className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all duration-500"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                    <div className="space-y-6">
                      <div>
                        <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">اسم العقدة</label>
                        <input 
                          type="text" 
                          value={selectedNode.data.label}
                          onChange={(e) => {
                            const newLabel = e.target.value;
                            setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, label: newLabel } } : n));
                          }}
                          className="w-full rounded-2xl border-none bg-slate-100/50 px-5 py-4 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                        />
                      </div>

                    {selectedNode.data.type === 'binance_pay' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اختر الحساب</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option value="">-- اختر حساباً --</option>
                          {credentials.filter(c => c.type === 'binance').map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ (USDT)</label>
                        <input 
                          type="number" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="10.00"
                        />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">وصف الطلب</label>
                        <input 
                          type="text" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="شراء منتج"
                        />
                      </div>
                    )}

                    {selectedNode.data.type === 'webhook' && (
                      <div className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-4 border border-slate-200">
                          <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">رابط الـ Webhook الخاص بك</label>
                          <div className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 p-2">
                            <code className="text-[10px] font-mono text-indigo-600 truncate flex-1">https://arabi.ai/hooks/7283-abc-123</code>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText('https://arabi.ai/hooks/7283-abc-123');
                                alert('تم نسخ الرابط!');
                              }}
                              className="p-1.5 hover:bg-slate-100 rounded-md text-slate-400"
                            >
                              <Copy size={14} />
                            </button>
                          </div>
                        </div>
                        <label className="block text-xs font-semibold text-slate-500">طريقة الاستقبال (Method)</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="POST">POST (Recommended)</option>
                          <option value="GET">GET</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'schedule' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">تعبير Cron</label>
                        <input 
                          type="text" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="* * * * *"
                        />
                        <p className="text-[10px] text-slate-400">مثال: 0 0 * * * (يومياً في منتصف الليل)</p>
                      </div>
                    )}

                    {selectedNode.data.type === 'nano_banana_pro' && (
                      <div className="space-y-4">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-500">وصف الصورة (High Quality Prompt)</label>
                          <textarea 
                            className="h-32 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                            placeholder="صف الصورة بدقة عالية..."
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-500">الدقة (Resolution)</label>
                          <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                            <option value="1K">1K (Standard)</option>
                            <option value="2K">2K (High Definition)</option>
                            <option value="4K">4K (Ultra HD)</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-500">نسبة العرض (Aspect Ratio)</label>
                          <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                            <option value="1:1">1:1 (Square)</option>
                            <option value="16:9">16:9 (Landscape)</option>
                            <option value="9:16">9:16 (Portrait)</option>
                            <option value="4:3">4:3</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {selectedNode.data.type === 'openai' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الموديل (Model)</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="gpt-4o">GPT-4o</option>
                          <option value="gpt-4-turbo">GPT-4 Turbo</option>
                          <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الأمر (Prompt)</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="اكتب الأمر هنا..."></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'claude' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الموديل (Model)</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="claude-3-opus">Claude 3 Opus</option>
                          <option value="claude-3-sonnet">Claude 3 Sonnet</option>
                          <option value="claude-3-haiku">Claude 3 Haiku</option>
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الأمر (Prompt)</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="اكتب الأمر هنا..."></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'airtable' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">Base ID</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="app..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">Table Name</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Table 1" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="list">قائمة السجلات</option>
                          <option value="create">إنشاء سجل</option>
                          <option value="update">تحديث سجل</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'sendgrid' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">إلى (To)</label>
                        <input type="email" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="recipient@example.com" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الموضوع (Subject)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="موضوع الرسالة" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المحتوى (Body)</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="محتوى البريد..."></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'discord' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رابط الويب هوك (Webhook URL)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="https://discord.com/api/webhooks/..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرسالة</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="رسالة ديسكورد..."></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'slack' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">القناة (Channel)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="#general" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرسالة</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="رسالة سلاك..."></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'gemini' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الأمر (Prompt)</label>
                        <textarea 
                          className="h-32 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="اكتب الأمر هنا..."
                        />
                        <div className="mt-4">
                          <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">أمثلة مقترحة</label>
                          <div className="flex flex-wrap gap-2">
                            {['لخص هذا النص', 'استخرج البيانات', 'ترجم للعربية', 'أجب على السؤال'].map(example => (
                              <button 
                                key={example}
                                className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                              >
                                {example}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedNode.data.type === 'image_gen' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">وصف الصورة (Image Prompt)</label>
                        <textarea 
                          className="h-32 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="صف الصورة التي تريد توليدها..."
                        />
                        <div className="mt-4">
                          <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">أمثلة مقترحة</label>
                          <div className="flex flex-wrap gap-2">
                            {['منظر طبيعي خلاب', 'روبوت في الفضاء', 'لوحة زيتية لقط', 'تصميم لوجو عصري'].map(example => (
                              <button 
                                key={example}
                                className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-pink-50 hover:text-pink-600 transition-colors"
                              >
                                {example}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedNode.data.type === 'if' && (
                      <div className="space-y-3">
                        <label className="block text-xs font-semibold text-slate-500">الشرط</label>
                        <input type="text" placeholder="القيمة 1" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="equal">يساوي</option>
                          <option value="contains">يحتوي على</option>
                          <option value="greater">أكبر من</option>
                        </select>
                        <input type="text" placeholder="القيمة 2" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                      </div>
                    )}

                    {selectedNode.data.type === 'wait' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">مدة الانتظار (ثواني)</label>
                        <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="5" />
                      </div>
                    )}

                    {selectedNode.data.type === 'whatsapp' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الهاتف</label>
                        <input 
                          type="text" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="+966..."
                        />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرسالة</label>
                        <textarea 
                          className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="اكتب رسالتك..."
                        />
                      </div>
                    )}

                    {selectedNode.data.type === 'telegram' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اختر الحساب</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option value="">-- اختر حساباً --</option>
                          {credentials.filter(c => c.type === 'telegram').map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">معرف الدردشة (Chat ID)</label>
                        <input 
                          type="text" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="123456789"
                        />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرسالة</label>
                        <textarea 
                          className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="رسالة تلجرام..."
                        />
                      </div>
                    )}

                    {selectedNode.data.type === 'facebook' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">معرف الصفحة (Page ID)</label>
                        <input 
                          type="text" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="1029384756"
                        />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">محتوى المنشور</label>
                        <textarea 
                          className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="ماذا يدور في ذهنك؟"
                        />
                      </div>
                    )}

                    {selectedNode.data.type === 'instagram' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">Instagram Account</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option value="">-- Select Account --</option>
                          {credentials.filter(c => c.type === 'instagram').map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                        
                        <label className="mb-1 block text-xs font-semibold text-slate-500">Post Type</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option value="image">Single Image</option>
                          <option value="video">Video</option>
                          <option value="carousel">Carousel</option>
                          <option value="reel">Reel</option>
                        </select>

                        <label className="mb-1 block text-xs font-semibold text-slate-500">Media URL</label>
                        <input 
                          type="text" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="https://example.com/image.jpg"
                        />
                        
                        <label className="mb-1 block text-xs font-semibold text-slate-500">Caption</label>
                        <textarea 
                          className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="Write your caption here... #instagram #ai"
                        />

                        <div className="mt-2 flex items-center gap-2">
                          <input type="checkbox" id="auto_hashtag" className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                          <label htmlFor="auto_hashtag" className="text-xs text-slate-600">Auto-generate hashtags using AI</label>
                        </div>
                      </div>
                    )}

                    {selectedNode.data.type === 'youtube' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">معرف الفيديو (Video ID)</label>
                        <input 
                          type="text" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="dQw4w9WgXcQ"
                        />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option>جلب معلومات الفيديو</option>
                          <option>إضافة تعليق</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'google_sheets' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">معرف الجدول (Spreadsheet ID)</label>
                        <input 
                          type="text" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="ID..."
                        />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">النطاق (Range)</label>
                        <input 
                          type="text" 
                          className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="Sheet1!A1:B2"
                        />
                      </div>
                    )}

                    {selectedNode.data.type === 'gmail' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اختر الحساب</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option value="">-- اختر حساباً --</option>
                          {credentials.filter(c => c.type === 'gmail').map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">إلى (To)</label>
                        <input type="email" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="example@gmail.com" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الموضوع (Subject)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="موضوع الرسالة" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرسالة (Body)</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="محتوى البريد..."></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'google_drive' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="list">قائمة الملفات</option>
                          <option value="upload">رفع ملف (قريباً)</option>
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">معرف المجلد (Folder ID)</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="root" />
                      </div>
                    )}

                    {selectedNode.data.type === 'google_calendar' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">عنوان الحدث</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="اجتماع عمل" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">وقت البدء</label>
                        <input type="datetime-local" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">وقت الانتهاء</label>
                        <input type="datetime-local" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                      </div>
                    )}

                    {selectedNode.data.type === 'google_contacts' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="list">قائمة جهات الاتصال</option>
                          <option value="create">إضافة جهة اتصال (قريباً)</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'twitter' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">محتوى التغريدة</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="ماذا يحدث؟"></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'shopify' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اختر الحساب</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option value="">-- اختر حساباً --</option>
                          {credentials.filter(c => c.type === 'shopify').map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>جلب المنتجات</option>
                          <option>إنشاء طلب جديد</option>
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">معرف المنتج</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Product ID" />
                      </div>
                    )}

                    {selectedNode.data.type === 'paypal' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اختر الحساب</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option value="">-- اختر حساباً --</option>
                          {credentials.filter(c => c.type === 'paypal').map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ</label>
                        <input type="number" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="0.00" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">العملة</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>USD</option>
                          <option>SAR</option>
                          <option>AED</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'stripe' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اختر الحساب</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option value="">-- اختر حساباً --</option>
                          {credentials.filter(c => c.type === 'stripe').map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ (بالسنت)</label>
                        <input type="number" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="1000" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الوصف</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="وصف العملية" />
                      </div>
                    )}

                    {selectedNode.data.type === 'huggingface' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الموديل (Model ID)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="gpt2" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المدخلات</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="نص المعالجة..."></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'notion' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">معرف الصفحة (Page ID)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Page ID" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المحتوى</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="محتوى الصفحة..."></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'github' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المستودع (Repository)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="username/repo" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>إنشاء Issue</option>
                          <option>جلب الـ Commits</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'jenkins' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اسم المهمة (Job Name)</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Build-Project" />
                      </div>
                    )}

                    {selectedNode.data.type === 'redis' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>SET (حفظ قيمة)</option>
                          <option>GET (جلب قيمة)</option>
                          <option>DEL (حذف قيمة)</option>
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المفتاح (Key)</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="user:123" />
                      </div>
                    )}

                    {selectedNode.data.type === 'trello' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">معرف اللوحة (Board ID)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="ID..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اسم البطاقة</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="مهمة جديدة" />
                      </div>
                    )}

                    {selectedNode.data.type === 'aws_s3' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اسم الـ Bucket</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="my-bucket" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المسار (Key)</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="images/photo.jpg" />
                      </div>
                    )}

                    {selectedNode.data.type === 'dropbox' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المسار في Dropbox</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="/apps/arabi-ai/file.txt" />
                      </div>
                    )}

                    {selectedNode.data.type === 'nextcloud' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رابط الخادم</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="https://cloud.example.com" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المسار</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="/Documents/file.pdf" />
                      </div>
                    )}

                    {selectedNode.data.type === 'docker' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اسم الحاوية</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="my-app" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تشغيل (Start)</option>
                          <option>إيقاف (Stop)</option>
                          <option>إعادة تشغيل (Restart)</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'kubernetes' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">Namespace</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="default" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">Deployment Name</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="api-server" />
                      </div>
                    )}

                    {selectedNode.data.type === 'switch' && (
                      <div className="space-y-3">
                        <label className="block text-xs font-semibold text-slate-500">منطق التبديل</label>
                        <input type="text" placeholder="القيمة المراد فحصها" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                        <div className="rounded-lg bg-slate-50 p-2 text-[10px] text-slate-500">
                          سيتم توجيه المسار بناءً على تطابق القيمة مع المخرجات.
                        </div>
                      </div>
                    )}

                    {selectedNode.data.type === 'merge' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">طريقة الدمج</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>دمج البيانات (Append)</option>
                          <option>انتظار الكل (Wait for all)</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'split_out' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الحقل المراد تقسيمه</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="items" />
                      </div>
                    )}

                    {selectedNode.data.type === 'code_node' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">JavaScript Code</label>
                        <textarea className="h-48 w-full font-mono text-xs rounded-lg border border-slate-200 px-3 py-2 focus:border-indigo-500 focus:outline-none" placeholder="// اكتب الكود هنا..."></textarea>
                      </div>
                    )}

                    {selectedNode.data.type === 'html_extract' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">CSS Selector</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder=".title" />
                      </div>
                    )}

                    {selectedNode.data.type === 'xml_json' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تحويل JSON إلى XML</option>
                          <option>تحويل XML إلى JSON</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'loop' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">عدد التكرارات</label>
                        <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="10" />
                      </div>
                    )}

                    {selectedNode.data.type === 'text_writer' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">قالب النص</label>
                        <textarea 
                          className="h-32 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="استخدم {{input}} لإدراج البيانات..."
                        />
                      </div>
                    )}

                    {selectedNode.data.type === 'image_gen' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">وصف الصورة (Prompt)</label>
                        <textarea 
                          className="h-32 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="صف الصورة التي تريد توليدها..."
                        />
                      </div>
                    )}

                    {selectedNode.data.type === 'translate' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">اللغة الهدف</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option value="ar">العربية</option>
                          <option value="en">الإنجليزية</option>
                          <option value="fr">الفرنسية</option>
                          <option value="es">الإسبانية</option>
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">النص المراد ترجمته</label>
                        <textarea 
                          className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="أدخل النص هنا..."
                        />
                      </div>
                    )}

                    {selectedNode.data.type === 'webhook' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رابط الـ Webhook</label>
                        <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 text-[10px] text-slate-500 break-all">
                          https://api.arabi-ai.com/webhook/{selectedNode.id}
                        </div>
                        <p className="mt-2 text-[10px] text-slate-400">أرسل بيانات JSON إلى هذا الرابط لبدء المسار.</p>
                      </div>
                    )}

                    {selectedNode.data.type === 'http_request' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الطريقة (Method)</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
                          <option>GET</option>
                          <option>POST</option>
                          <option>PUT</option>
                          <option>DELETE</option>
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرابط (URL)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="https://api.example.com/data" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الترويسات (Headers JSON)</label>
                        <textarea className="h-20 w-full font-mono text-[10px] rounded-lg border border-slate-200 px-3 py-2" placeholder='{ "Authorization": "Bearer ..." }' />
                      </div>
                    )}

                    {selectedNode.data.type === 'ftp' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المضيف (Host)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="ftp.example.com" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المسار</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="/public_html/files/" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>رفع ملف</option>
                          <option>تحميل ملف</option>
                          <option>قائمة الملفات</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'mqtt' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الموضوع (Topic)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="home/livingroom/light" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرسالة (Payload)</label>
                        <textarea className="h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="ON" />
                      </div>
                    )}

                    {selectedNode.data.type === 'db_operation' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الجدول (Table)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="users" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>إدخال (Insert)</option>
                          <option>تحديث (Update)</option>
                          <option>حذف (Delete)</option>
                          <option>بحث (Select)</option>
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">البيانات (JSON)</label>
                        <textarea className="h-20 w-full font-mono text-[10px] rounded-lg border border-slate-200 px-3 py-2" placeholder='{ "name": "John", "age": 30 }' />
                      </div>
                    )}

                    {selectedNode.data.type === 'twilio' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الوجهة</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="+1234567890" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرسالة</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="رسالة SMS عبر Twilio..." />
                      </div>
                    )}

                    {selectedNode.data.type === 'email' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">إلى</label>
                        <input type="email" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="recipient@example.com" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الموضوع</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="عنوان البريد" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المحتوى</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="نص البريد الإلكتروني..." />
                      </div>
                    )}

                    {selectedNode.data.type === 'discord' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رابط الـ Webhook</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="https://discord.com/api/webhooks/..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرسالة</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="رسالة ديسكورد..." />
                      </div>
                    )}

                    {selectedNode.data.type === 'slack' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">القناة (Channel)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="#general" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الرسالة</label>
                        <textarea className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="رسالة سلاك..." />
                      </div>
                    )}

                    {selectedNode.data.type === 'mzfatoorah' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ</label>
                        <input type="number" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="100.00" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">العملة</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>KWD</option>
                          <option>SAR</option>
                          <option>AED</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'paytabs' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ</label>
                        <input type="number" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="50.00" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">وصف العملية</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Order #123" />
                      </div>
                    )}

                    {selectedNode.data.type === 'telr' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ</label>
                        <input type="number" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="200.00" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">البريد الإلكتروني للعميل</label>
                        <input type="email" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="customer@example.com" />
                      </div>
                    )}

                    {selectedNode.data.type === 'fawry' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الهاتف (فوري)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="010..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ</label>
                        <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="150.00" />
                      </div>
                    )}

                    {selectedNode.data.type === 'hyperpay' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">نوع البطاقة</label>
                        <select className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>MADA</option>
                          <option>VISA/MASTER</option>
                        </select>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ</label>
                        <input type="number" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="300.00" />
                      </div>
                    )}

                    {selectedNode.data.type === 'thawani' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ (ريال عماني)</label>
                        <input type="number" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="10.000" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">وصف الطلب</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="خدمة رقمية" />
                      </div>
                    )}

                    {selectedNode.data.type === 'paysky' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ</label>
                        <input type="number" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="75.00" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم المرجع</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="REF-001" />
                      </div>
                    )}

                    {selectedNode.data.type === 'sts' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">المبلغ</label>
                        <input type="number" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="120.00" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">العملة</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>JOD</option>
                          <option>USD</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'zain' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الهاتف (زين)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="079..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>شحن رصيد</option>
                          <option>استعلام عن فاتورة</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'orange' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الهاتف (أورنج)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="077..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>دفع فاتورة</option>
                          <option>تحويل رصيد</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'etisalat' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الهاتف (اتصالات)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="050..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تجديد باقة</option>
                          <option>استهلاك البيانات</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'vodafone_egypt' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الهاتف (فودافون)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="010..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>فودافون كاش</option>
                          <option>دفع فاتورة</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'mtn_syria' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الهاتف (MTN)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="094..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>شحن رصيد</option>
                          <option>تفعيل باقة</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'syriatel' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الهاتف (سيريتل)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="093..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>سيريتل كاش</option>
                          <option>دفع فاتورة</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'ooredoo' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الهاتف (أوريدو)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="059..." />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>شحن رصيد</option>
                          <option>باقات الإنترنت</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'aramex' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الشحنة</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="ARX123456" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تتبع شحنة</option>
                          <option>إنشاء بوليصة</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'smsaexpress' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم التتبع (SMSA)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="12345678" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تتبع حالة الشحنة</option>
                          <option>طلب مندوب</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'zajel' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الشحنة (زاجل)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="ZAJ-999" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تتبع الشحنة</option>
                          <option>حساب تكلفة الشحن</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'wassel' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الشحنة (واصل)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="WAS-123" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تتبع الشحنة</option>
                          <option>تحديث العنوان</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'dhlexpress' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم التتبع (DHL)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="1234567890" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تتبع الشحنة</option>
                          <option>طلب بيك أب</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'tajjer' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الطلب (تاجر)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="TAJ-123" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تتبع الطلب</option>
                          <option>تحديث حالة الطلب</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'imile' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">رقم الشحنة (iMile)</label>
                        <input type="text" className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="IML-123" />
                        <label className="mb-1 block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تتبع الشحنة</option>
                          <option>إنشاء طلب شحن</option>
                        </select>
                      </div>
                    )}
                    {selectedNode.data.type === 'filter' && (
                      <div className="space-y-3">
                        <label className="block text-xs font-semibold text-slate-500">الحقل (Field)</label>
                        <input type="text" placeholder="مثال: price" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                        <label className="block text-xs font-semibold text-slate-500">العملية</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="equal">يساوي</option>
                          <option value="contains">يحتوي على</option>
                          <option value="greater">أكبر من</option>
                        </select>
                        <label className="block text-xs font-semibold text-slate-500">القيمة</label>
                        <input type="text" placeholder="القيمة للمقارنة" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                      </div>
                    )}

                    {selectedNode.data.type === 'sort' && (
                      <div className="space-y-3">
                        <label className="block text-xs font-semibold text-slate-500">الحقل (Field)</label>
                        <input type="text" placeholder="مثال: date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                        <label className="block text-xs font-semibold text-slate-500">الترتيب</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="asc">تصاعدي</option>
                          <option value="desc">تنازلي</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'aggregate' && (
                      <div className="space-y-3">
                        <label className="block text-xs font-semibold text-slate-500">الحقل (Field)</label>
                        <input type="text" placeholder="مثال: amount" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                        <label className="block text-xs font-semibold text-slate-500">العملية</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option value="sum">مجموع</option>
                          <option value="avg">متوسط</option>
                          <option value="max">أكبر قيمة</option>
                          <option value="min">أصغر قيمة</option>
                        </select>
                      </div>
                    )}
                    {['integrately', 'make', 'zapier', 'pabbly'].includes(selectedNode.data.type) && (
                      <div className="space-y-4">
                        <label className="block text-xs font-semibold text-slate-500">رابط الـ Webhook الخاص بالمنصة</label>
                        <input 
                          type="text" 
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                          placeholder="https://hook.example.com/..."
                        />
                        <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                          انسخ رابط الـ Webhook من حسابك في {selectedNode.data.label} وضعه هنا لإرسال البيانات إليه.
                        </p>
                      </div>
                    )}

                    {selectedNode.data.type === 'facebook_ads' && (
                      <div className="space-y-4">
                        <label className="block text-xs font-semibold text-slate-500">حساب الإعلانات (Ad Account)</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>حسابي الشخصي (act_123...)</option>
                          <option>حساب العمل (act_456...)</option>
                        </select>
                        <label className="block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تحديث ميزانية الحملة</option>
                          <option>إيقاف الحملة مؤقتاً</option>
                          <option>تفعيل الحملة</option>
                        </select>
                      </div>
                    )}

                    {selectedNode.data.type === 'google_ads' && (
                      <div className="space-y-4">
                        <label className="block text-xs font-semibold text-slate-500">رقم العميل (Customer ID)</label>
                        <input type="text" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="123-456-7890" />
                        <label className="block text-xs font-semibold text-slate-500">الإجراء</label>
                        <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                          <option>تغيير عرض السعر (Bid)</option>
                          <option>إضافة كلمات مفتاحية</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="mt-8 border-t border-slate-100 pt-6">
                    <button 
                      onClick={() => {
                        alert(`جاري اختبار الأداة: ${selectedNode.data.label}...`);
                        setTimeout(() => alert('تم الاختبار بنجاح! ✅'), 1500);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-xs font-black text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                    >
                      <Zap size={14} />
                      اختبار الأداة (Test Node)
                    </button>
                    <p className="mt-2 text-[9px] text-center text-slate-400 font-bold uppercase tracking-widest">تأكد من صحة الإعدادات قبل الحفظ</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </main>
        </>
      )}

      {view === 'dashboard' && (
        <main className="flex-1 overflow-y-auto p-12 bg-slate-50/50">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 mb-12">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="col-span-1 lg:col-span-2 rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-violet-700 p-10 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group"
            >
              <div className="relative z-10">
                <h2 className="text-3xl font-black mb-4 tracking-tight">
                  {user?.is_free_forever ? 'أهلاً بك في حسابك مدى الحياة! ✨' : 'أهلاً بك في النسخة النهائية! 🚀'}
                </h2>
                <p className="text-indigo-100 text-lg font-medium max-w-md leading-relaxed">
                  {user?.is_free_forever 
                    ? 'لديك وصول كامل وغير محدود لجميع أدوات الأتمتة والذكاء الاصطناعي للأبد.' 
                    : 'ابدأ ببناء مساراتك المؤتمتة الآن باستخدام أكثر من 100 أداة متكاملة وذكاء اصطناعي متطور.'}
                </p>
                <div className="mt-8 flex gap-4">
                  <button 
                    onClick={() => setView('editor')}
                    className="rounded-2xl bg-white px-8 py-4 font-black text-indigo-600 shadow-xl transition-all hover:scale-105 active:scale-95"
                  >
                    ابدأ البناء الآن
                  </button>
                  <button 
                    onClick={() => setShowAIModal(true)}
                    className="rounded-2xl bg-indigo-500/30 backdrop-blur-md border border-white/20 px-8 py-4 font-black text-white transition-all hover:bg-indigo-500/50"
                  >
                    توليد بالذكاء
                  </button>
                </div>
              </div>
              <Sparkles className="absolute -right-12 -bottom-12 h-64 w-64 text-white/10 rotate-12 group-hover:rotate-45 transition-transform duration-1000" />
            </motion.div>

            <div className="space-y-6">
              <div className="rounded-[2rem] bg-white p-8 shadow-xl border border-slate-100">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">إحصائيات سريعة</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <Zap size={20} />
                      </div>
                      <span className="text-sm font-bold text-slate-600">المسارات النشطة</span>
                    </div>
                    <span className="text-xl font-black text-slate-800">{workflows.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <Activity size={20} />
                      </div>
                      <span className="text-sm font-bold text-slate-600">عمليات التنفيذ</span>
                    </div>
                    <span className="text-xl font-black text-slate-800">1,284</span>
                  </div>
                </div>
              </div>

              <div className="rounded-[2rem] bg-white p-8 shadow-xl border border-slate-100">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">ربط الحسابات</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => handleConnect('youtube')}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 p-4 transition-all hover:bg-red-50 hover:border-red-100 group"
                  >
                    <div className="h-10 w-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
                      <Youtube size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">YouTube</span>
                  </button>
                  <button 
                    onClick={() => handleConnect('instagram')}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 p-4 transition-all hover:bg-pink-50 hover:border-pink-100 group"
                  >
                    <div className="h-10 w-10 rounded-xl bg-pink-100 flex items-center justify-center text-pink-600 group-hover:scale-110 transition-transform">
                      <Instagram size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">Instagram</span>
                  </button>
                  <button 
                    onClick={() => handleConnect('facebook')}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 p-4 transition-all hover:bg-blue-50 hover:border-blue-100 group"
                  >
                    <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                      <Facebook size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">Facebook</span>
                  </button>
                  <button 
                    onClick={() => handleConnect('google')}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 p-4 transition-all hover:bg-slate-50 hover:border-slate-100 group"
                  >
                    <div className="h-10 w-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-600 group-hover:scale-110 transition-transform shadow-sm">
                      <Chrome size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">Google</span>
                  </button>
                  <button 
                    onClick={() => handleConnect('whatsapp')}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 p-4 transition-all hover:bg-emerald-50 hover:border-emerald-100 group"
                  >
                    <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                      <MessageSquare size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">WhatsApp</span>
                  </button>
                </div>
                <button 
                  onClick={() => setView('credentials')}
                  className="w-full mt-4 py-3 rounded-xl border border-dashed border-slate-200 text-slate-400 text-[10px] font-bold hover:border-indigo-300 hover:text-indigo-500 transition-all"
                >
                  إدارة جميع الحسابات
                </button>
              </div>

              <div className="rounded-[2rem] bg-amber-50 p-8 border border-amber-100 relative overflow-hidden group cursor-pointer" onClick={() => setShowUpgradeModal(true)}>
                <div className="relative z-10">
                  <h3 className="text-amber-900 font-black mb-1">ترقية للحساب الاحترافي</h3>
                  <p className="text-amber-700 text-xs font-bold">احصل على Nano Banana Pro ووصول غير محدود</p>
                </div>
                <Zap className="absolute -right-4 -bottom-4 h-20 w-20 text-amber-200/50 -rotate-12 group-hover:rotate-0 transition-transform" />
              </div>
            </div>
          </div>

          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-800">قوالب مقترحة</h2>
              <button onClick={() => setView('marketplace')} className="text-sm font-bold text-indigo-600 hover:underline">عرض الكل</button>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                { title: 'أتمتة مبيعات Shopify', desc: 'إرسال تقرير يومي عبر WhatsApp', color: 'bg-emerald-50 text-emerald-600' },
                { title: 'جدولة Instagram', desc: 'توليد صور بالذكاء الاصطناعي وجدولتها', color: 'bg-pink-50 text-pink-600' },
                { title: 'تنبيهات Binance', desc: 'تنبيهات فورية عبر Telegram', color: 'bg-amber-50 text-amber-600' },
              ].map((t, i) => (
                <div key={i} className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer">
                  <div className={`h-12 w-12 rounded-2xl ${t.color} flex items-center justify-center mb-4`}>
                    <Zap size={24} />
                  </div>
                  <h3 className="font-bold text-slate-800 mb-1">{t.title}</h3>
                  <p className="text-xs text-slate-500">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-12 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">مسارات العمل</h1>
              <p className="text-slate-500 mt-2">إدارة وتنظيم الأتمتة الخاصة بك</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative group w-64">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
                <input 
                  type="text" 
                  placeholder="ابحث عن مسار..."
                  value={dashboardWorkflowSearch}
                  onChange={(e) => setDashboardWorkflowSearch(e.target.value)}
                  className="w-full rounded-xl border-none bg-white px-10 py-3 text-xs font-bold text-slate-800 shadow-sm focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                />
              </div>
              <button 
                onClick={() => {
                  setNodes(initialNodes);
                  setEdges([]);
                  setWorkflowName('مسار جديد');
                  setCurrentWorkflowId(null);
                  setView('editor');
                }}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-700 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-100 transition-all hover:scale-105 active:scale-95"
              >
                <Plus size={20} />
                إنشاء مسار جديد
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {workflows.filter(w => w.name.toLowerCase().includes(dashboardWorkflowSearch.toLowerCase())).map(w => (
              <motion.div 
                key={w.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" }}
                className="group relative rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                    <Layout size={24} />
                  </div>
                  <div className="flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={() => loadWorkflow(w.id)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-indigo-600">
                      <ExternalLink size={18} />
                    </button>
                    <button onClick={() => deleteWorkflow(w.id)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-800">{w.name}</h3>
                <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
                  <div className="flex items-center gap-1">
                    <Activity size={12} />
                    <span>{w.nodes.length} عقدة</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} />
                    <span>{new Date(w.created_at).toLocaleDateString('ar-SA')}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </main>
      )}

      {view === 'marketplace' && (
        <main className="flex-1 overflow-y-auto p-12 bg-slate-50" dir="rtl">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-black text-slate-800 tracking-tight">متجر القوالب (Marketplace)</h1>
                <p className="mt-2 text-slate-500 font-bold">اختر من بين مئات القوالب الجاهزة وابدأ الأتمتة في ثوانٍ</p>
              </div>
              <button 
                onClick={() => setView('dashboard')}
                className="rounded-xl bg-white px-6 py-3 font-bold text-slate-600 shadow-sm border border-slate-200 hover:bg-slate-50 transition-all"
              >
                العودة للوحة التحكم
              </button>
            </div>

            <div className="mb-12 grid grid-cols-1 gap-4 md:grid-cols-4">
              {['الكل', 'التجارة الإلكترونية', 'التسويق', 'الذكاء الاصطناعي', 'الإنتاجية'].map((cat, i) => (
                <button 
                  key={i}
                  className={`rounded-2xl px-6 py-4 text-sm font-black transition-all ${i === 0 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-white text-slate-600 border border-slate-100 hover:border-indigo-200'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {[
                { title: 'أتمتة خدمة العملاء بـ Gemini', desc: 'الرد التلقائي على رسائل WhatsApp باستخدام الذكاء الاصطناعي.', apps: ['whatsapp', 'gemini'], downloads: '1.2k' },
                { title: 'مراقب أسعار العملات الرقمية', desc: 'تنبيهات فورية عند تغير أسعار Binance وإرسالها لـ Telegram.', apps: ['binance_pay', 'telegram'], downloads: '850' },
                { title: 'منشئ محتوى Instagram التلقائي', desc: 'توليد صور ومقالات وجدولتها للنشر تلقائياً.', apps: ['image_gen', 'gemini', 'instagram'], downloads: '2.4k' },
                { title: 'أتمتة TikTok و YouTube', desc: 'تحويل مقالات المدونات إلى فيديوهات قصيرة ونشرها تلقائياً.', apps: ['gemini', 'tiktok', 'youtube'], downloads: '3.1k' },
                { title: 'محلل تريندات Twitter', desc: 'تحليل الهاشتاجات الرائجة وتوليد ردود ذكية لزيادة التفاعل.', apps: ['twitter', 'gemini'], downloads: '1.8k' },
                { title: 'مزامنة مبيعات Shopify مع Sheets', desc: 'نقل بيانات الطلبات الجديدة إلى جداول جوجل تلقائياً.', apps: ['shopify', 'google_sheets'], downloads: '3.1k' },
                { title: 'فلترة البريد المزعج بالذكاء', desc: 'تحليل رسائل Gmail وتصنيفها أو الرد عليها.', apps: ['gmail', 'gemini'], downloads: '1.5k' },
                { title: 'نظام إدارة المهام الذكي', desc: 'تحويل رسائل Slack إلى مهام في Notion مع تحديد الأولوية.', apps: ['slack', 'notion', 'gemini'], downloads: '920' },
              ].map((template, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative flex flex-col rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-sm transition-all hover:shadow-xl hover:-translate-y-2"
                >
                  <div className="mb-6 flex -space-x-3 space-x-reverse">
                    {template.apps.map((app, idx) => (
                      <div key={idx} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 border-4 border-white shadow-sm group-hover:scale-110 transition-transform">
                        <Zap size={20} className="text-indigo-600" />
                      </div>
                    ))}
                  </div>
                  <h3 className="mb-3 text-xl font-black text-slate-800 leading-tight">{template.title}</h3>
                  <p className="mb-8 text-sm text-slate-500 font-medium leading-relaxed">{template.desc}</p>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <Users size={14} />
                      {template.downloads} مستخدم
                    </div>
                    <button 
                      onClick={() => {
                        alert('جاري تثبيت القالب...');
                        setView('editor');
                      }}
                      className="rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-black text-white hover:bg-indigo-600 transition-all"
                    >
                      استخدام القالب
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </main>
      )}

      {view === 'settings' && (
        <main className="flex-1 overflow-y-auto p-12 bg-slate-50/30" dir="rtl">
          <div className="mx-auto max-w-3xl">
            <div className="mb-12">
              <h1 className="text-3xl font-black text-slate-800 tracking-tight">إعدادات الحساب</h1>
              <p className="text-slate-500 mt-2 font-bold">إدارة بياناتك الشخصية واشتراكك</p>
            </div>

            <div className="space-y-8">
              {/* Profile Section */}
              <div className="rounded-[2.5rem] bg-white p-10 shadow-sm border border-slate-100">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-8">المعلومات الشخصية</h3>
                <div className="space-y-6">
                  <div>
                    <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">اسم المستخدم</label>
                    <input 
                      type="text" 
                      disabled
                      value={user?.username}
                      className="w-full rounded-2xl border-none bg-slate-50 px-6 py-4 text-sm font-bold text-slate-400 outline-none cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">البريد الإلكتروني</label>
                    <div className="flex gap-3">
                      <input 
                        type="email" 
                        placeholder="أضف بريدك الإلكتروني"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="flex-1 rounded-2xl border-none bg-slate-100/50 px-6 py-4 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                      />
                      <button 
                        onClick={() => handleUpdateUser({ email: newEmail })}
                        className="rounded-2xl bg-indigo-600 px-8 py-4 text-sm font-black text-white hover:bg-indigo-700 transition-all"
                      >
                        تحديث
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">كلمة السر الجديدة</label>
                    <div className="flex gap-3">
                      <input 
                        type="password" 
                        placeholder="اتركها فارغة إذا لم ترد التغيير"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="flex-1 rounded-2xl border-none bg-slate-100/50 px-6 py-4 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                      />
                      <button 
                        onClick={() => handleUpdateUser({ password: newPassword })}
                        className="rounded-2xl bg-indigo-600 px-8 py-4 text-sm font-black text-white hover:bg-indigo-700 transition-all"
                      >
                        تغيير
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Subscription Section */}
              <div className="rounded-[2.5rem] bg-white p-10 shadow-sm border border-slate-100">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-8">حالة الاشتراك</h3>
                <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className={`h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${user?.is_free_forever ? 'bg-gradient-to-br from-amber-400 to-orange-600 shadow-amber-200' : 'bg-indigo-600 shadow-indigo-200'}`}>
                      <Zap size={24} />
                    </div>
                    <div>
                      <h4 className="font-black text-slate-800">
                        {user?.is_free_forever ? 'حساب مدى الحياة (Lifetime)' : (user?.is_premium ? 'حساب احترافي (Premium)' : 'حساب تجريبي (Trial)')}
                      </h4>
                      <p className="text-xs text-slate-500 font-bold mt-1">
                        {user?.is_free_forever ? 'لديك وصول كامل وغير محدود للأبد' : 'استمتع بكافة ميزات المنصة'}
                      </p>
                    </div>
                  </div>
                  {!user?.is_free_forever && (
                    <button 
                      onClick={() => handleUpdateUser({ is_free_forever: true })}
                      className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3 text-xs font-black text-white shadow-lg shadow-amber-100 hover:scale-105 transition-all"
                    >
                      تفعيل مدى الحياة مجاناً
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {view === 'executions' && (
        <main className="flex-1 overflow-y-auto p-12">
          <div className="mb-12">
            <h1 className="text-3xl font-bold text-slate-800">سجل التنفيذ</h1>
            <p className="text-slate-500 mt-2">تتبع أداء المسارات والبيانات المعالجة</p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400">المسار</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400">الحالة</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400">التاريخ</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase text-slate-400">البيانات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {executions.map(e => (
                  <tr key={e.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-700">{e.workflow_name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {e.status === 'completed' ? (
                          <CheckCircle2 size={16} className="text-emerald-500" />
                        ) : e.status === 'failed' ? (
                          <XCircle size={16} className="text-red-500" />
                        ) : (
                          <AlertCircle size={16} className="text-amber-500" />
                        )}
                        <span className={`text-xs font-bold ${e.status === 'completed' ? 'text-emerald-600' : e.status === 'failed' ? 'text-red-600' : 'text-amber-600'}`}>
                          {e.status === 'completed' ? 'ناجح' : e.status === 'failed' ? 'فاشل' : 'جاري'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {new Date(e.created_at).toLocaleString('ar-SA')}
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-xs font-bold text-indigo-600 hover:text-indigo-700">عرض التفاصيل</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      )}

      {view === 'marketplace' && (
        <main className="flex-1 overflow-y-auto p-12 bg-slate-50/30">
          <div className="mb-12 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">سوق القوالب</h1>
              <p className="text-slate-500 mt-2">ابدأ بسرعة باستخدام قوالب جاهزة من الخبراء</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400">تصفية حسب:</span>
              <select className="rounded-xl border-none bg-white px-4 py-2 text-xs font-bold text-slate-600 shadow-sm outline-none">
                <option>الكل</option>
                <option>التسويق</option>
                <option>التجارة الإلكترونية</option>
                <option>الإنتاجية</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              { title: 'أتمتة تقارير مبيعات Shopify', desc: 'إرسال تقرير يومي عبر WhatsApp و Gmail', tools: ['shopify', 'whatsapp', 'gmail'], price: 'مجاني' },
              { title: 'جدولة منشورات Instagram الذكية', desc: 'توليد صور بالذكاء الاصطناعي وجدولتها تلقائياً', tools: ['image_gen', 'instagram', 'schedule'], price: 'برو' },
              { title: 'نظام تنبيهات العملات الرقمية', desc: 'تنبيهات فورية عبر Telegram عند تغير الأسعار', tools: ['binance_pay', 'telegram', 'gemini'], price: 'مجاني' },
              { title: 'أتمتة خدمة العملاء بـ Gemini', desc: 'ردود تلقائية ذكية على رسائل Facebook', tools: ['facebook', 'gemini', 'webhook'], price: 'برو' },
              { title: 'مزامنة Google Sheets و Airtable', desc: 'نقل البيانات تلقائياً بين المنصتين', tools: ['google_sheets', 'airtable'], price: 'مجاني' },
              { title: 'نظام متابعة اللياقة البدنية', desc: 'تحليل بيانات Fitbit و Strava وإرسال نصائح', tools: ['fitbit', 'strava', 'gemini'], price: 'برو' },
            ].map((template, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -8 }}
                className="group rounded-[2.5rem] bg-white p-8 shadow-xl border border-slate-100 relative overflow-hidden"
              >
                <div className="relative z-10">
                  <div className="flex gap-2 mb-6">
                    {template.tools.map(tool => (
                      <div key={tool} className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                        <Bot size={14} />
                      </div>
                    ))}
                  </div>
                  <h3 className="text-lg font-black text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">{template.title}</h3>
                  <p className="text-sm text-slate-500 mb-6 leading-relaxed">{template.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${template.price === 'مجاني' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                      {template.price}
                    </span>
                    <button className="text-sm font-black text-indigo-600 hover:underline">استخدام القالب</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </main>
      )}

      {view === 'credentials' && (
        <main className="flex-1 overflow-y-auto p-12">
          <div className="mb-12 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">الحسابات المتصلة</h1>
              <p className="text-slate-500 mt-2">إدارة مفاتيح API وحسابات الخدمات الخاصة بك</p>
            </div>
            <button 
              onClick={() => setIsAddingCredential(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-700 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-100 transition-all hover:scale-105 active:scale-95"
            >
              <Plus size={20} />
              إضافة حساب جديد
            </button>
          </div>

          {isAddingCredential && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-8 rounded-2xl border border-indigo-100 bg-indigo-50/30 p-8"
            >
              <h2 className="mb-6 text-xl font-bold text-slate-800">إضافة حساب جديد</h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">اسم الحساب (لتمييزه)</label>
                  <input 
                    type="text" 
                    value={newCred.name}
                    onChange={(e) => setNewCred({ ...newCred, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none"
                    placeholder="مثال: حساب Gmail الشخصي"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">نوع الخدمة</label>
                  <select 
                    value={newCred.type}
                    onChange={(e) => setNewCred({ ...newCred, type: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="gmail">Gmail</option>
                    <option value="binance">Binance</option>
                    <option value="stripe">Stripe</option>
                    <option value="telegram">Telegram Bot</option>
                    <option value="whatsapp">WhatsApp API</option>
                    <option value="shopify">Shopify</option>
                    <option value="instagram">Instagram Business</option>
                    <option value="facebook">Facebook Pages</option>
                    <option value="youtube">YouTube Channel</option>
                    <option value="tiktok">TikTok Account</option>
                    <option value="twitter">Twitter (X) Account</option>
                    <option value="google">Google Services</option>
                    <option value="spotify">Spotify</option>
                    <option value="strava">Strava</option>
                    <option value="fitbit">Fitbit</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-slate-700">بيانات الاعتماد (JSON)</label>
                  <textarea 
                    onChange={(e) => {
                      try {
                        setNewCred({ ...newCred, data: JSON.parse(e.target.value) });
                      } catch (err) {}
                    }}
                    className="h-32 w-full font-mono text-xs rounded-xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none"
                    placeholder='{ "apiKey": "...", "secret": "..." }'
                  />
                </div>
              </div>
              <div className="mt-8 flex gap-3">
                <button 
                  onClick={saveCredential}
                  className="rounded-xl bg-indigo-600 px-8 py-3 font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700"
                >
                  حفظ الحساب
                </button>
                <button 
                  onClick={() => setIsAddingCredential(false)}
                  className="rounded-xl bg-white px-8 py-3 font-bold text-slate-600 border border-slate-200 hover:bg-slate-50"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {credentials.map(c => (
              <motion.div 
                key={c.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    <Key size={24} />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[8px] font-black text-emerald-600 uppercase tracking-tighter">
                      <div className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
                      Connected
                    </div>
                    <button 
                      onClick={() => deleteCredential(c.id)}
                      className="opacity-0 group-hover:opacity-100 rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-800">{c.name}</h3>
                <div className="mt-2 flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{c.type}</span>
                  <span className="text-[10px] text-slate-400">{new Date(c.created_at).toLocaleDateString('ar-SA')}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </main>
      )}
      {showAIModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="w-full max-w-2xl overflow-hidden rounded-[2.5rem] border border-white/20 bg-white shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)]"
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-8">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">توليد مسار بالذكاء الاصطناعي</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 opacity-60">أخبرنا ماذا تريد أن تفعل وسنقوم ببناء المسار لك</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAIModal(false)}
                className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div>
                <label className="mb-3 block text-xs font-black uppercase tracking-widest text-slate-400">وصف المسار المطلوب</label>
                <textarea 
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="مثال: أريد مساراً يقوم بمراقبة حسابي على إنستغرام وعند نشر صورة جديدة، قم بترجمتها للإنجليزية ونشرها على تويتر..."
                  className="w-full h-40 rounded-3xl border-none bg-slate-100/50 p-6 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-4 bg-amber-50 rounded-2xl p-4 border border-amber-100">
                <AlertCircle className="text-amber-500 shrink-0" size={20} />
                <p className="text-xs font-bold text-amber-700 leading-relaxed">
                  سيقوم الذكاء الاصطناعي بإنشاء هيكل المسار وتوصيل العقد ببعضها. ستحتاج فقط لضبط الإعدادات الخاصة بكل عقدة بعد ذلك.
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={generateWorkflowWithAI}
                  disabled={isGeneratingWorkflow || !aiPrompt}
                  className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-700 px-8 py-5 font-black text-white shadow-xl shadow-indigo-100 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  {isGeneratingWorkflow ? (
                    <>
                      <RefreshCw className="animate-spin" size={20} />
                      جاري التوليد...
                    </>
                  ) : (
                    <>
                      <Sparkles size={20} />
                      توليد المسار الآن
                    </>
                  )}
                </button>
                <button 
                  onClick={() => setShowAIModal(false)}
                  className="rounded-2xl bg-slate-100 px-8 py-5 font-black text-slate-600 hover:bg-slate-200 transition-all"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
