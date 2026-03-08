import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { motion } from 'motion/react';
import { 
  Bot, 
  MessageSquare, 
  Webhook, 
  Send, 
  Facebook, 
  Youtube, 
  Instagram, 
  Table, 
  Type,
  Activity,
  Circle,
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
  Sparkles,
  Globe,
  Clock,
  Wallet,
  Split,
  Zap,
  Truck,
  Package,
  Landmark,
  Store,
  Home,
  Building,
  Shield,
  MessageCircle,
  Car,
  Brain,
  Video,
  Palette,
  FileSpreadsheet,
  FileText,
  Layout,
  Scissors,
  Search,
  MapPin,
  Music,
  Slack,
  Phone,
  Cloud,
  Columns
} from 'lucide-react';

const iconMap: Record<string, any> = {
  gemini: Bot,
  image_gen: Sparkles,
  translate: Globe,
  schedule: Clock,
  binance_pay: Wallet,
  if: Split,
  wait: Clock,
  whatsapp: MessageSquare,
  webhook: Webhook,
  telegram: Send,
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  google_sheets: Table,
  gmail: Mail,
  google_drive: HardDrive,
  google_calendar: Calendar,
  google_contacts: Users,
  twitter: Twitter,
  shopify: ShoppingBag,
  paypal: CreditCard,
  stripe: CreditCard,
  huggingface: Box,
  notion: Database,
  github: Github,
  jenkins: Cpu,
  redis: Zap,
  zajel: Truck,
  wassel: Truck,
  dhlexpress: Truck,
  tajjer: Package,
  imile: Truck,
  snb: Landmark,
  cib: Landmark,
  nbk: Landmark,
  salla: Store,
  zid: Store,
  matajer: ShoppingBag,
  jamlaa: ShoppingBag,
  expandcart: Store,
  bayut: Home,
  aqar: Building,
  jisr: Users,
  tanqeeb: Search,
  kov: Shield,
  chat: MessageCircle,
  careem: Car,
  chatgpt: Sparkles,
  invideo: Video,
  adobe: Palette,
  excel: FileSpreadsheet,
  word: FileText,
  canva: Layout,
  capcut: Scissors,
  tiktok: Video,
  sham_cash: Wallet,
  input: Bot,
  n8n: Zap,
  google_integrity: Shield,
  nano_banana_pro: Sparkles,
  airtable: Table,
  sendgrid: Mail,
  openai: Brain,
  claude: Brain,
  anthropic: Brain,
  discord: MessageSquare,
  google_search: Search,
  google_maps: MapPin,
  spotify: Music,
  strava: Activity,
  fitbit: Activity,
  bank: Landmark,
  slack: Slack,
  twilio: Phone,
  hubspot: Box,
  salesforce: Cloud,
  zendesk: MessageCircle,
  asana: Layout,
  monday: Columns,
  jira: Box,
  integrately: Zap,
  make: Zap,
  zapier: Zap,
  pabbly: Zap,
  facebook_ads: Facebook,
  google_ads: Globe,
  linkedin: Users
};

const colorMap: Record<string, string> = {
  gemini: 'bg-indigo-500',
  image_gen: 'bg-pink-500',
  nano_banana_pro: 'bg-violet-600',
  airtable: 'bg-blue-400',
  sendgrid: 'bg-blue-500',
  openai: 'bg-emerald-600',
  claude: 'bg-orange-700',
  anthropic: 'bg-orange-800',
  discord: 'bg-indigo-500',
  google_search: 'bg-blue-500',
  google_maps: 'bg-emerald-500',
  spotify: 'bg-emerald-600',
  strava: 'bg-orange-600',
  fitbit: 'bg-teal-500',
  bank: 'bg-slate-700',
  slack: 'bg-purple-600',
  twilio: 'bg-red-600',
  hubspot: 'bg-orange-600',
  salesforce: 'bg-blue-600',
  zendesk: 'bg-emerald-600',
  asana: 'bg-pink-500',
  monday: 'bg-pink-600',
  jira: 'bg-blue-700',
  translate: 'bg-blue-500',
  schedule: 'bg-slate-600',
  binance_pay: 'bg-yellow-500',
  if: 'bg-amber-500',
  wait: 'bg-slate-500',
  whatsapp: 'bg-emerald-500',
  webhook: 'bg-orange-500',
  telegram: 'bg-sky-500',
  facebook: 'bg-blue-600',
  instagram: 'bg-pink-600',
  youtube: 'bg-red-600',
  google_sheets: 'bg-emerald-600',
  gmail: 'bg-red-500',
  google_drive: 'bg-blue-500',
  google_calendar: 'bg-blue-600',
  google_contacts: 'bg-indigo-500',
  twitter: 'bg-sky-400',
  shopify: 'bg-emerald-500',
  paypal: 'bg-blue-700',
  stripe: 'bg-indigo-600',
  huggingface: 'bg-yellow-500',
  notion: 'bg-slate-800',
  github: 'bg-slate-900',
  jenkins: 'bg-red-500',
  redis: 'bg-red-600',
  zajel: 'bg-orange-500',
  wassel: 'bg-green-500',
  dhlexpress: 'bg-yellow-500',
  tajjer: 'bg-slate-600',
  imile: 'bg-red-500',
  snb: 'bg-green-700',
  cib: 'bg-blue-800',
  nbk: 'bg-blue-600',
  salla: 'bg-emerald-600',
  zid: 'bg-purple-600',
  matajer: 'bg-blue-500',
  jamlaa: 'bg-orange-600',
  expandcart: 'bg-blue-600',
  bayut: 'bg-green-600',
  aqar: 'bg-blue-500',
  jisr: 'bg-indigo-600',
  tanqeeb: 'bg-blue-600',
  kov: 'bg-slate-700',
  chat: 'bg-blue-500',
  careem: 'bg-green-600',
  chatgpt: 'bg-emerald-600',
  invideo: 'bg-blue-600',
  adobe: 'bg-red-600',
  excel: 'bg-emerald-600',
  word: 'bg-blue-600',
  canva: 'bg-indigo-500',
  capcut: 'bg-slate-800',
  tiktok: 'bg-black',
  sham_cash: 'bg-emerald-600',
  input: 'bg-indigo-600',
  n8n: 'bg-orange-600',
  google_integrity: 'bg-blue-700',
  integrately: 'bg-indigo-600',
  make: 'bg-purple-600',
  zapier: 'bg-orange-600',
  pabbly: 'bg-blue-500',
  facebook_ads: 'bg-blue-600',
  google_ads: 'bg-blue-500',
  linkedin: 'bg-blue-700'
};

const CustomNode = ({ data, selected }: NodeProps) => {
  const Icon = iconMap[data.type] || Circle;
  const bgColor = colorMap[data.type] || 'bg-slate-400';

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      whileHover={{ 
        scale: 1.02, 
        y: -8,
        boxShadow: "0 30px 60px -12px rgba(0,0,0,0.15), 0 18px 36px -18px rgba(0,0,0,0.1)"
      }}
      transition={{ 
        duration: 0.8, 
        ease: [0.16, 1, 0.3, 1],
        scale: { type: 'spring', stiffness: 300, damping: 30 }
      }}
      className={`group relative flex min-w-[220px] flex-col rounded-3xl border-2 bg-white/80 backdrop-blur-xl shadow-xl transition-all duration-700 ${selected ? 'border-indigo-500 ring-8 ring-indigo-500/10' : 'border-white/40 hover:border-indigo-200'}`} 
      dir="rtl"
    >
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-slate-100/50 p-5">
        <motion.div 
          whileHover={{ rotate: 12, scale: 1.15 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${bgColor} text-white shadow-2xl shadow-black/10`}
        >
          <Icon size={24} />
        </motion.div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-base font-black text-slate-800 truncate leading-tight tracking-tight">{data.label}</span>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1 opacity-60">{data.type}</span>
        </div>
      </div>

      {/* Body - Animated Status */}
      <div className="p-5 bg-white/40">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">الحالة</span>
          <div className="flex items-center gap-1.5">
            <motion.div 
              animate={{ 
                opacity: [0.4, 1, 0.4],
                scale: data.isRunning ? [1, 1.5, 1] : 1
              }}
              transition={{ duration: data.isRunning ? 1 : 2, repeat: Infinity, ease: "easeInOut" }}
              className={`h-1.5 w-1.5 rounded-full ${data.isRunning ? 'bg-indigo-500' : 'bg-emerald-500'}`}
            />
            <span className={`text-[10px] font-black uppercase tracking-widest ${data.isRunning ? 'text-indigo-500' : 'text-emerald-500'}`}>
              {data.isRunning ? 'جاري التنفيذ' : 'نشط'}
            </span>
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100/50 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: data.isRunning ? '100%' : (selected ? '100%' : '60%') }}
            transition={{ duration: data.isRunning ? 1 : 2.5, ease: [0.16, 1, 0.3, 1] }}
            className={`h-full rounded-full ${data.isRunning ? 'bg-indigo-500 animate-pulse' : (selected ? 'bg-gradient-to-r from-indigo-500 to-violet-600 shadow-[0_0_15px_rgba(99,102,241,0.6)]' : 'bg-slate-300')}`}
          ></motion.div>
        </div>
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Right}
        className="!h-4 !w-4 !border-4 !border-white !bg-indigo-500 shadow-sm transition-all hover:!bg-indigo-600 hover:scale-125"
      />
      <Handle
        type="source"
        position={Position.Left}
        className="!h-4 !w-4 !border-4 !border-white !bg-indigo-500 shadow-sm transition-all hover:!bg-indigo-600 hover:scale-125"
      />
    </motion.div>
  );
};

export default memo(CustomNode);
