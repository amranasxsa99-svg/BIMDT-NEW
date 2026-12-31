import React, { useState } from 'react';
import {
  Palette,
  Type,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Sparkles,
  ShieldCheck,
  Eye,
  EyeOff,
  Copy,
  Check,
  Mail,
  Lock,
  Search,
  ArrowRight,
  Send,
  Plus,
  Trash2,
  Download,
  AlertCircle,
  ExternalLink,
  Code2,
  Maximize2,
  Grid,
  Layout,
  Table,
  LogIn,
  Columns,
  Monitor,
  CheckCircle,
  FileText,
  UserPlus,
  CreditCard,
  ClipboardCheck,
  Calendar,
  Users,
  GraduationCap,
  DollarSign,
  ArrowUpRight,
  Bell,
  Clock,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  ArrowUpDown,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, ButtonVariant, ButtonState, ButtonSize } from '../ui/Button';
import { InputField, InputState } from '../ui/InputField';

export const DesignSystemShowcase: React.FC = () => {
  const { showToast, setCurrentView } = useApp();
  const [activeTab, setActiveTab] = useState<
    'form_input_guide' | 'data_table_guide' | 'cheat_sheet' | 'interactive_prototyping' | 'wireframes' | 'grid_layout' | 'buttons' | 'inputs' | 'typography' | 'tokens'
  >('interactive_prototyping');
  const [activeWireframeTab, setActiveWireframeTab] = useState<'login' | 'admin' | 'datatable'>('admin');
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  // Interactive Prototyping (Figma Part 3) state
  const [protoActiveTab, setProtoActiveTab] = useState<'button' | 'input'>('button');
  const [protoBtnSimState, setProtoBtnSimState] = useState<'default' | 'hover' | 'pressed'>('default');
  const [protoInputSimState, setProtoInputSimState] = useState<'default' | 'focused'>('default');
  const [showFigmaNodes, setShowFigmaNodes] = useState(true);

  // Form Input Step-by-Step Interactive State
  const [inputStep, setInputStep] = useState<1 | 2 | 3>(1);
  const [inputWidthSlider, setInputWidthSlider] = useState<number>(420);
  const [inputSimText, setInputSimText] = useState('admin@school.com');
  const [inputSimLabel, setInputSimLabel] = useState('Email Address');
  const [inputSimHelper, setInputSimHelper] = useState('We will never share your institutional email.');
  const [inputSimIcon, setInputSimIcon] = useState(true);

  // Data Table Step-by-Step Interactive State
  const [tableStep, setTableStep] = useState<1 | 2 | 3>(3);
  const [tableWidthSlider, setTableWidthSlider] = useState<number>(840);
  const [tableDensity, setTableDensity] = useState<'comfortable' | 'compact'>('comfortable');

  // Grid visualizer state
  const [show12ColGrid, setShow12ColGrid] = useState(true);
  const [gridMargin, setGridMargin] = useState<24 | 32>(24);

  // Interactive Button Sandbox State
  const [interactiveBtnText, setInteractiveBtnText] = useState('Submit Application');
  const [interactiveBtnVariant, setInteractiveBtnVariant] = useState<ButtonVariant>('primary');
  const [interactiveBtnSize, setInteractiveBtnSize] = useState<ButtonSize>('md');
  const [interactiveBtnLoading, setInteractiveBtnLoading] = useState(false);
  const [interactiveBtnDisabled, setInteractiveBtnDisabled] = useState(false);
  const [interactiveBtnHasIcon, setInteractiveBtnHasIcon] = useState(true);

  // Interactive Input Sandbox State
  const [interactiveInputValue, setInteractiveInputValue] = useState('');
  const [interactiveInputError, setInteractiveInputError] = useState(false);
  const [interactiveInputDisabled, setInteractiveInputDisabled] = useState(false);
  const [interactiveInputHelper, setInteractiveInputHelper] = useState("We'll never share your email.");

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedToken(label);
    showToast('Copied to Clipboard', `Token "${label}" copied: ${text}`, 'info');
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const colorTokens = [
    { name: 'Primary Blue 600', hex: '#2563EB', tw: 'bg-[#2563EB]', use: 'Primary actions, focused states, brand highlight' },
    { name: 'Hover Blue 700', hex: '#1D4ED8', tw: 'bg-[#1D4ED8]', use: 'Button hover state, active navigation highlight' },
    { name: 'Pressed Blue 800', hex: '#1E40AF', tw: 'bg-[#1E40AF]', use: 'Button active / pressed tap state' },
    { name: 'Disabled Neutral', hex: '#E5E7EB', tw: 'bg-[#E5E7EB]', use: 'Disabled button fill, inactive border' },
    { name: 'Navy Deep 900', hex: '#0F172A', tw: 'bg-[#0F172A]', use: 'App chrome, dark mode canvas, high contrast base' },
    { name: 'Emerald Green 500', hex: '#10B981', tw: 'bg-emerald-500', use: 'Success state, verified records, paid status' },
    { name: 'Crimson Red 600', hex: '#DC2626', tw: 'bg-[#DC2626]', use: 'Input error borders, destructive actions, alerts' },
    { name: 'Border Gray 300', hex: '#D1D5DB', tw: 'bg-[#D1D5DB]', use: 'Default input borders, card outlines' },
  ];

  const typographyTokens = [
    { level: 'Display / H1', size: '32px (2rem)', weight: 'Bold (700)', line: '38px (1.2)', use: 'Page titles, primary hero greetings', sample: 'Admin Master Dashboard' },
    { level: 'Header / H2', size: '24px (1.5rem)', weight: 'Semi-Bold (600)', line: '30px (1.25)', use: 'Major card headers, modal titles', sample: 'Students Management System' },
    { level: 'Section Title / H3', size: '18px (1.125rem)', weight: 'Medium (500)', line: '24px (1.33)', use: 'Section headers, widget titles', sample: 'Attendance & Enrollment Trends' },
    { level: 'Body Text', size: '14px (0.875rem)', weight: 'Regular (400) / Medium (500)', line: '20px (1.43)', use: 'Standard table rows, form inputs, button labels', sample: 'Standard 12-column wireframe with real-time SIS metrics.' },
    { level: 'Caption / Small', size: '12px (0.75rem)', weight: 'Regular (400) / Semi-Bold (600)', line: '16px (1.33)', use: 'Helper text, timestamps, table headers, badge chips', sample: 'Showing 1-8 of 1,250 student records • Last synced 2m ago' },
  ];

  return (
    <div className="space-y-8 pb-20 font-sans">
      {/* Design System Hero Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#0F172A] text-white border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-md bg-blue-500/20 text-blue-300 border border-blue-400/30">
              📐 1440px × 900px Canvas Spec
            </span>
            <span className="px-3 py-1 text-[11px] font-semibold rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              12-Column Grid (24px Gutter)
            </span>
            <span className="px-3 py-1 text-[11px] font-semibold rounded-md bg-purple-500/20 text-purple-300 border border-purple-400/30">
              8px Spatial System
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView('dashboard')}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg transition"
            >
              Open Live Dashboard
            </button>
            <button
              onClick={() => setCurrentView('students')}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg border border-slate-700 transition"
            >
              Open Student Table
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
          EduSphere Figma Design System & Master Wireframe Specification
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed">
          Standardized blueprint for Enterprise SaaS Campus ERP: Master 3-frame layout (260px/80px Sidebar, 72px Top Header, Auto-Viewport Content), 12-Column Responsive Grid, 8px Spatial Math, Key Screen Wireframes (Login, Admin Dashboard, SIS Data Table), and State-Driven Component Kits.
        </p>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800 overflow-x-auto text-xs font-bold">
          {[
            { id: 'interactive_prototyping', label: '⚡ Part 3: Interactive Components', icon: Zap },
            { id: 'form_input_guide', label: '🛠️ ১. রেসপনসিভ Form Input (Step-by-Step)', icon: Code2 },
            { id: 'data_table_guide', label: '📊 ২. রেসপনসিভ Data Table (Row-by-Row)', icon: Table },
            { id: 'cheat_sheet', label: '📐 Layout Resizing Cheat Sheet (এক নজরে)', icon: Layout },
            { id: 'wireframes', label: '🔲 3 Key Screen Wireframes', icon: Monitor },
            { id: 'grid_layout', label: '📐 12-Col Grid & Spatial System', icon: Grid },
            { id: 'buttons', label: '🔘 Button Component Kit (Part 1)', icon: Sliders },
            { id: 'inputs', label: '📝 Input Field States Matrix', icon: Code2 },
            { id: 'typography', label: '🔤 Typography & Token Matrix', icon: Type },
            { id: 'tokens', label: '🎨 Color Palette Tokens', icon: Palette },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ⚡ SECTION: PART 3 INTERACTIVE COMPONENTS (INTERACTIVE PROTOTYPING) */}
      {/* ========================================================================= */}
      {activeTab === 'interactive_prototyping' && (
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-8 shadow-xs">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold mb-2">
                <Zap className="w-3.5 h-3.5" />
                <span>Figma Interactive Prototyping</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                ⚡ Part 3: Interactive Components (Interactive Prototyping)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
                Figma-তে প্রোটোটাইপ করার সময় কোডিং ছাড়াই স্বয়ংক্রিয়ভাবে Hover, Pressed এবং Focused স্টেট দেখানোর জন্য Interactive Components ব্যবহার করা হয়। নিচে নোড কানেকশন ও লাইভ প্রোটোটাইপ প্লেয়ার দেওয়া হলো:
              </p>
            </div>

            {/* Sub Tabs */}
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setProtoActiveTab('button')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  protoActiveTab === 'button'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>বাটন ইন্টারেকশন সেটআপ</span>
              </button>
              <button
                onClick={() => setProtoActiveTab('input')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  protoActiveTab === 'input'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Focused Input Field Setup</span>
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* A. BUTTON INTERACTION SETUP BLUEPRINT */}
          {/* ========================================================= */}
          {protoActiveTab === 'button' && (
            <div className="space-y-6">
              {/* Figma Step-by-Step Flow Guide */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Node 1: Default -> Hover */}
                <div className="p-5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
                      Node Connection 1
                    </span>
                    <span className="text-xs font-mono text-blue-600 dark:text-blue-400 font-bold">Default ➔ Hover</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Hover Variant কানেকশন
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Figma-র ডানপাশের <strong className="text-blue-600">"Prototype"</strong> ট্যাবে যান। <strong>Default Variant</strong> থেকে একটি নীল নোড টেনে নিয়ে <strong>Hover Variant</strong>-এর সাথে কানেক্ট করুন।
                  </p>
                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-800 text-xs font-mono space-y-1 text-slate-700 dark:text-slate-300">
                    <div className="flex justify-between"><span className="text-slate-500">Trigger:</span> <strong className="text-blue-600">While hovering</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Action:</span> <strong className="text-purple-600">Change to ➔ State: Hover</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Animation:</span> <strong className="text-emerald-600">Smart Animate (Ease Out, 150ms)</strong></div>
                  </div>
                </div>

                {/* Node 2: Hover -> Pressed */}
                <div className="p-5 rounded-xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/40 dark:bg-purple-950/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-purple-600 text-white text-[10px] font-bold uppercase tracking-wider">
                      Node Connection 2
                    </span>
                    <span className="text-xs font-mono text-purple-600 dark:text-purple-400 font-bold">Hover ➔ Pressed</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Pressed Variant কানেকশন
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>Hover Variant</strong> থেকে একটি নোড টেনে নিয়ে <strong>Pressed Variant</strong>-এর সাথে কানেক্ট করুন।
                  </p>
                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-purple-200 dark:border-slate-800 text-xs font-mono space-y-1 text-slate-700 dark:text-slate-300">
                    <div className="flex justify-between"><span className="text-slate-500">Trigger:</span> <strong className="text-blue-600">While pressing</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Action:</span> <strong className="text-purple-600">Change to ➔ State: Pressed</strong></div>
                    <div className="flex justify-between"><span className="text-slate-500">Animation:</span> <strong className="text-emerald-600">Smart Animate (Instant / Ease Out)</strong></div>
                  </div>
                </div>
              </div>

              {/* Visual Node Connector Canvas Simulation */}
              <div className="p-6 rounded-2xl bg-[#0F172A] text-white border border-slate-800 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
                      <Sparkles className="w-4 h-4" />
                      <span>Figma Prototype Canvas Simulator</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      নীল প্রোটোটাইপ নোড এবং ভ্যারিয়েন্টগুলোর ট্রানজিশন ডায়াগ্রাম:
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowFigmaNodes(!showFigmaNodes)}
                      className={`text-xs px-3 py-1.5 rounded-lg border font-bold transition ${
                        showFigmaNodes
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {showFigmaNodes ? 'Hide Connection Nodes' : 'Show Connection Nodes'}
                    </button>
                  </div>
                </div>

                {/* 3 Variants Connected with Blue Figma Prototype Nodes */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative items-center py-4">
                  {/* Variant 1: Default */}
                  <div className="p-5 rounded-xl bg-slate-900 border-2 border-slate-700 relative flex flex-col items-center gap-3">
                    <div className="w-full flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-300">Variant: Default</span>
                      <span className="font-mono text-[10px] text-blue-400">#2563EB</span>
                    </div>
                    <div className="py-2">
                      <Button buttonState="default" leftIcon={Mail} rightIcon={ArrowRight}>
                        Submit
                      </Button>
                    </div>
                    <span className="text-[11px] text-slate-400">Resting State</span>

                    {/* Figma Prototype Blue Output Node */}
                    {showFigmaNodes && (
                      <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-blue-500 text-white items-center justify-center font-bold text-[10px] shadow-lg ring-4 ring-blue-500/20 z-10 animate-pulse">
                        ●
                      </div>
                    )}
                  </div>

                  {/* Variant 2: Hover */}
                  <div className="p-5 rounded-xl bg-slate-900 border-2 border-blue-500/80 relative flex flex-col items-center gap-3">
                    <div className="w-full flex items-center justify-between text-xs">
                      <span className="font-bold text-blue-300">Variant: Hover</span>
                      <span className="font-mono text-[10px] text-blue-400">#1D4ED8</span>
                    </div>
                    <div className="py-2">
                      <Button buttonState="hover" leftIcon={Mail} rightIcon={ArrowRight}>
                        Submit
                      </Button>
                    </div>
                    <span className="text-[11px] text-blue-300">While Hovering (Smart Animate 150ms)</span>

                    {/* Figma Prototype Blue Output Node */}
                    {showFigmaNodes && (
                      <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-purple-500 text-white items-center justify-center font-bold text-[10px] shadow-lg ring-4 ring-purple-500/20 z-10 animate-pulse">
                        ●
                      </div>
                    )}
                  </div>

                  {/* Variant 3: Pressed */}
                  <div className="p-5 rounded-xl bg-slate-900 border-2 border-purple-500/80 relative flex flex-col items-center gap-3">
                    <div className="w-full flex items-center justify-between text-xs">
                      <span className="font-bold text-purple-300">Variant: Pressed</span>
                      <span className="font-mono text-[10px] text-purple-400">#1E40AF</span>
                    </div>
                    <div className="py-2">
                      <Button buttonState="pressed" leftIcon={Mail} rightIcon={ArrowRight}>
                        Submit
                      </Button>
                    </div>
                    <span className="text-[11px] text-purple-300">While Pressing (Active Click)</span>
                  </div>
                </div>

                {/* Interactive Player Box */}
                <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center gap-4 text-center">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Interactive Prototype Player (লাইভ টেস্ট করুন)
                  </div>
                  <div
                    onMouseEnter={() => setProtoBtnSimState('hover')}
                    onMouseLeave={() => setProtoBtnSimState('default')}
                    onMouseDown={() => setProtoBtnSimState('pressed')}
                    onMouseUp={() => setProtoBtnSimState('hover')}
                    className="cursor-pointer select-none"
                  >
                    <button
                      className={`px-[20px] py-[10px] rounded-[8px] font-medium text-[14px] text-white transition-all duration-150 flex items-center gap-2 shadow-md ${
                        protoBtnSimState === 'pressed'
                          ? 'bg-[#1E40AF] scale-[0.98]'
                          : protoBtnSimState === 'hover'
                          ? 'bg-[#1D4ED8] shadow-lg'
                          : 'bg-[#2563EB]'
                      }`}
                    >
                      <Mail className="w-4 h-4" />
                      <span>Interactive Prototype Button</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
                    <span>Active State:</span>
                    <span
                      className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                        protoBtnSimState === 'pressed'
                          ? 'bg-purple-950 text-purple-300 border border-purple-800'
                          : protoBtnSimState === 'hover'
                          ? 'bg-blue-950 text-blue-300 border border-blue-800'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {protoBtnSimState}
                    </span>
                    <span className="text-slate-500 text-[11px]">
                      (Try hovering and clicking/holding down mouse)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* B. FOCUSED INPUT FIELD SETUP BLUEPRINT */}
          {/* ========================================================= */}
          {protoActiveTab === 'input' && (
            <div className="space-y-6">
              <div className="p-5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
                    Focused Input Field Setup
                  </span>
                  <span className="text-xs font-mono text-blue-600 dark:text-blue-400 font-bold">Default ➔ Focused</span>
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Focused Variant ইন্টারেকশন কানেকশন
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>Default Input Box</strong> থেকে একটি নীল নোড টেনে নিয়ে <strong>Focused Variant</strong>-এর সাথে কানেক্ট করুন।
                </p>
                <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-800 text-xs font-mono space-y-1.5 text-slate-700 dark:text-slate-300">
                  <div className="flex justify-between"><span className="text-slate-500">Trigger:</span> <strong className="text-blue-600">On click বা On focus</strong></div>
                  <div className="flex justify-between"><span className="text-slate-500">Action:</span> <strong className="text-purple-600">Change to ➔ State: Focused</strong></div>
                  <div className="flex justify-between"><span className="text-slate-500">Border Accent:</span> <strong className="text-emerald-600">2px solid #2563EB (Ring Accent)</strong></div>
                  <div className="flex justify-between"><span className="text-slate-500">Reset Trigger:</span> <strong className="text-amber-600">On click outside (Blur) ➔ Change to Default</strong></div>
                </div>
              </div>

              {/* Interactive Input Prototype Player */}
              <div className="p-6 rounded-2xl bg-[#0F172A] text-white border border-slate-800 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4" />
                    <span>Interactive Input Prototype Player</span>
                  </div>
                  <span className="text-xs font-mono text-slate-400">Trigger: On focus / On click</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                    <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Interactive Live Test Frame
                    </div>
                    <div className="flex flex-col gap-[6px]">
                      <label className="text-[12px] font-medium text-slate-200">Email Address</label>
                      <div
                        className={`flex items-center gap-3 px-[16px] py-[12px] rounded-[6px] transition-all duration-150 ${
                          protoInputSimState === 'focused'
                            ? 'bg-[#FFFFFF] text-slate-900 border-2 border-[#2563EB] ring-2 ring-blue-500/20 shadow-md'
                            : 'bg-[#FFFFFF] text-slate-900 border border-[#D1D5DB]'
                        }`}
                      >
                        <Mail
                          className={`w-[20px] h-[20px] shrink-0 transition-colors ${
                            protoInputSimState === 'focused' ? 'text-[#2563EB]' : 'text-[#9CA3AF]'
                          }`}
                        />
                        <input
                          type="text"
                          placeholder="Click to focus input..."
                          onFocus={() => setProtoInputSimState('focused')}
                          onBlur={() => setProtoInputSimState('default')}
                          className="flex-1 w-full bg-transparent text-[14px] text-slate-900 placeholder-[#9CA3AF] outline-none"
                        />
                      </div>
                      <p className="text-[12px] text-[#6B7280]">
                        We'll never share your email address.
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs text-slate-300">
                    <div className="text-blue-400 font-bold uppercase tracking-wider text-[11px]">
                      Trigger Inspector
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Current Variant:</span>
                        <strong className={protoInputSimState === 'focused' ? 'text-blue-400' : 'text-slate-300'}>
                          {protoInputSimState === 'focused' ? 'Variant: Focused (Active)' : 'Variant: Default'}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Border Width & Color:</span>
                        <span className="text-emerald-400 font-semibold">
                          {protoInputSimState === 'focused' ? '2px solid #2563EB' : '1px solid #D1D5DB'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Background:</span>
                        <span className="text-purple-400 font-semibold">#FFFFFF</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Helper Text Color:</span>
                        <span className="text-amber-400 font-semibold">#6B7280 (Gray)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 🛠️ SECTION 1: RESPONSIVE FORM INPUT STEP-BY-STEP FIGMA GUIDE & SIMULATOR */}
      {/* ========================================================================= */}
      {activeTab === 'form_input_guide' && (
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-8 shadow-xs">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold mb-2">
                Figma Auto Layout Mastery
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                🛠️ ১. রেসপনসিভ Form Input তৈরি (Step-by-Step Blueprint)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
                একটি আদর্শ Form Input কম্পোনেন্টে Label, Input Box (With Icon & Text) এবং Helper Text থাকে। নিচে Figma-র Auto Layout ও Resizing রুলস অনুযায়ী ধাপে ধাপে তৈরি করার পূর্ণাঙ্গ নির্দেশিকা ও লাইভ সিমুলেটর দেওয়া হলো:
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Step:</span>
              {[1, 2, 3].map((stepNum) => (
                <button
                  key={stepNum}
                  onClick={() => setInputStep(stepNum as 1 | 2 | 3)}
                  className={`w-8 h-8 rounded-lg font-bold text-xs transition ${
                    inputStep === stepNum
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {stepNum}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Step Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 Card */}
            <div
              onClick={() => setInputStep(1)}
              className={`p-5 rounded-xl border transition cursor-pointer space-y-3 ${
                inputStep === 1
                  ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/30 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  Input Field Core
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                ইনপুট বক্স ফিল্ড তৈরি করুন
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                লেয়ারগুলোকে একসাথে প্যাডিং দিতে Auto Layout অন করুন।
              </p>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 font-mono">
                <li>• Text Layer (<span className="text-blue-600 font-semibold">Enter your email...</span>) + Icon</li>
                <li>• Select both & press <strong className="text-slate-900 dark:text-white">Shift + A</strong></li>
                <li>• Padding: <strong className="text-emerald-600">L/R: 16px, T/B: 12px</strong></li>
                <li>• Text Width: <strong className="text-purple-600">Fill container</strong></li>
                <li>• Icon Width: <strong className="text-purple-600">Fixed width (20px)</strong></li>
                <li>• BG: <strong className="text-slate-700 dark:text-slate-300">#FFFFFF</strong>, Stroke: <strong className="text-slate-700 dark:text-slate-300">1px (#D1D5DB)</strong></li>
              </ul>
            </div>

            {/* Step 2 Card */}
            <div
              onClick={() => setInputStep(2)}
              className={`p-5 rounded-xl border transition cursor-pointer space-y-3 ${
                inputStep === 2
                  ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/30 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  Vertical Assembly
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Label এবং Helper Text যুক্ত করুন
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                সম্পূর্ণ ইনপুট এলিমেন্টটি ভার্টিক্যালি সাজান।
              </p>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 font-mono">
                <li>• Top: Label Text (<span className="text-blue-600 font-semibold">Email Address</span>)</li>
                <li>• Middle: Step 1 Input Box Frame</li>
                <li>• Bottom: Helper Text (<span className="text-blue-600 font-semibold">admin@school.com</span>)</li>
                <li>• Select all 3 & press <strong className="text-slate-900 dark:text-white">Shift + A</strong></li>
                <li>• Direction: <strong className="text-emerald-600">Vertical (↓)</strong></li>
                <li>• Item Gap: <strong className="text-emerald-600">6px</strong></li>
              </ul>
            </div>

            {/* Step 3 Card */}
            <div
              onClick={() => setInputStep(3)}
              className={`p-5 rounded-xl border transition cursor-pointer space-y-3 ${
                inputStep === 3
                  ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/30 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  Responsive Resizing
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                রেসপনসিভ বিহেভিয়ার সেট করুন
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                স্ক্রিনের সাইজ পরিবর্তনের সাথে যেন ইনপুট ফিল্ড বড়/ছোট হয়।
              </p>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 font-mono">
                <li>• Outer Main Frame: <strong className="text-purple-600">Fill container</strong></li>
                <li>• Inner Input Box: <strong className="text-purple-600">Fill container</strong></li>
                <li>• Inner Text: <strong className="text-purple-600">Fill container</strong></li>
                <li>• Inner Icon: <strong className="text-emerald-600">Fixed width (20px)</strong></li>
                <li>• Result: বাহিরের ফ্রেম টানলে বক্স স্মুথলি রেসপনসিভ হবে!</li>
              </ul>
            </div>
          </div>

          {/* Interactive Live Resizing Workbench */}
          <div className="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-blue-300">
                    Live Form Input Resizing Workbench & Inspector
                  </h3>
                </div>
                <p className="text-xs text-slate-400">
                  নিচের স্লাইডার দিয়ে ফ্রেমের সাইজ (Width) পরিবর্তন করে রেসপনসিভ বিহেভিয়ার পরীক্ষা করুন:
                </p>
              </div>

              {/* Real-time Width Slider */}
              <div className="flex items-center gap-3 bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700">
                <span className="text-xs font-bold text-slate-300 whitespace-nowrap">
                  Container Width: <strong className="text-blue-400 font-mono">{inputWidthSlider}px</strong>
                </span>
                <input
                  type="range"
                  min="260"
                  max="680"
                  value={inputWidthSlider}
                  onChange={(e) => setInputWidthSlider(Number(e.target.value))}
                  className="w-36 sm:w-48 accent-blue-500 cursor-pointer"
                />
                <button
                  onClick={() => setInputWidthSlider(420)}
                  className="text-[10px] px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Visualizer Stage */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Live Rendered Component */}
              <div className="lg:col-span-7 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Rendered Auto Layout Container</span>
                  <span className="font-mono text-[11px] text-emerald-400">
                    {inputStep === 1 ? 'Step 1: Core Field' : inputStep === 2 ? 'Step 2: Stack' : 'Step 3: Fully Responsive'}
                  </span>
                </div>

                <div className="p-6 rounded-xl bg-slate-950/80 border border-slate-800 flex justify-center overflow-x-auto min-h-[220px] items-center">
                  <div
                    style={{ width: `${inputWidthSlider}px` }}
                    className="transition-all duration-75 p-4 rounded-xl border-2 border-dashed border-blue-500/40 bg-slate-900/90 shadow-2xl relative"
                  >
                    {/* Width Marker Badge */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-blue-600 text-white font-mono text-[10px] font-bold tracking-wider shadow">
                      Width: {inputWidthSlider}px (Fill container)
                    </div>

                    {/* Step 1 Demonstration */}
                    {inputStep === 1 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-slate-400 block mb-1">
                          [ Step 1: Input Field Core (Left/Right: 16px, Top/Bottom: 12px) ]
                        </span>
                        <div className="flex items-center gap-3 px-[16px] py-[12px] rounded-[6px] bg-white text-slate-900 border border-[#D1D5DB] shadow-sm">
                          {inputSimIcon && (
                            <div className="w-[20px] h-[20px] shrink-0 text-slate-400 flex items-center justify-center">
                              <Mail className="w-5 h-5 text-slate-400" />
                            </div>
                          )}
                          <span className="flex-1 text-[14px] text-slate-700 truncate font-sans">
                            {inputSimText || 'Enter your email...'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Step 2 Demonstration */}
                    {inputStep === 2 && (
                      <div className="flex flex-col gap-[6px] font-sans">
                        <label className="text-[12px] font-medium text-slate-200">
                          {inputSimLabel}
                        </label>
                        <div className="flex items-center gap-3 px-[16px] py-[12px] rounded-[6px] bg-white text-slate-900 border border-[#D1D5DB] shadow-sm">
                          {inputSimIcon && <Mail className="w-[20px] h-[20px] text-slate-400 shrink-0" />}
                          <span className="flex-1 text-[14px] text-slate-700 truncate">
                            {inputSimText || 'Enter your email...'}
                          </span>
                        </div>
                        <p className="text-[12px] text-slate-400 leading-tight">
                          {inputSimHelper}
                        </p>
                      </div>
                    )}

                    {/* Step 3 Demonstration */}
                    {inputStep === 3 && (
                      <div className="flex flex-col gap-[6px] font-sans">
                        <div className="flex items-center justify-between">
                          <label className="text-[12px] font-medium text-slate-200">
                            {inputSimLabel}
                          </label>
                          <span className="text-[10px] font-mono text-purple-400 font-bold">Auto-Scaling</span>
                        </div>
                        <div className="flex items-center gap-3 px-[16px] py-[12px] rounded-[6px] bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-[#2563EB] ring-2 ring-blue-500/20 shadow-sm">
                          {inputSimIcon && <Mail className="w-[20px] h-[20px] text-[#2563EB] shrink-0" />}
                          <input
                            type="text"
                            value={inputSimText}
                            onChange={(e) => setInputSimText(e.target.value)}
                            placeholder="Enter institutional email..."
                            className="flex-1 w-full bg-transparent text-[14px] text-slate-900 dark:text-white outline-none"
                          />
                          <CheckCircle2 className="w-[20px] h-[20px] text-emerald-500 shrink-0" />
                        </div>
                        <p className="text-[12px] text-slate-400 leading-tight">
                          {inputSimHelper}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Figma Layer Tree & Inspector Breakdown */}
              <div className="lg:col-span-5 p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Figma Properties & Layer Tree
                  </span>
                  <span className="text-[10px] font-mono text-blue-400">Auto Layout Specs</span>
                </div>

                {/* Layer Tree Representation */}
                <div className="font-mono text-xs space-y-1.5 bg-slate-900/90 p-3.5 rounded-lg border border-slate-800 text-slate-300">
                  <div className="text-purple-400 font-bold flex items-center gap-1.5">
                    <span>❖ Form_Input_Group</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800">
                      Auto Layout (V) • Gap 6px • Fill
                    </span>
                  </div>
                  <div className="pl-4 text-blue-300">
                    ├─ T <strong className="text-white">Label Text</strong> (12px / Medium / #374151)
                  </div>
                  <div className="pl-4 text-emerald-400 font-semibold">
                    ├─ ❖ <strong className="text-white">Input_Box_Frame</strong>
                    <div className="pl-4 text-slate-400 text-[11px]">
                      Padding: <span className="text-emerald-300">X: 16px, Y: 12px</span> • Radius: <span className="text-emerald-300">6px</span><br/>
                      Stroke: <span className="text-emerald-300">1px (#D1D5DB)</span> • Width: <span className="text-purple-300 font-bold">Fill container</span>
                    </div>
                  </div>
                  <div className="pl-8 text-amber-300">
                    │  ├─ ❖ <strong className="text-white">Icon_Left</strong> (Fixed width: 20px)
                  </div>
                  <div className="pl-8 text-purple-300">
                    │  └─ T <strong className="text-white">Input_Value</strong> (14px / Fill container)
                  </div>
                  <div className="pl-4 text-slate-400">
                    └─ T <strong className="text-slate-300">Helper_Text</strong> (12px / Regular / #6B7280)
                  </div>
                </div>

                {/* Resizing Properties Cheat Badge */}
                <div className="p-3 rounded-lg bg-blue-950/40 border border-blue-900/60 text-xs space-y-1 text-blue-200">
                  <div className="font-bold text-blue-300">💡 Resizing Rules Summary:</div>
                  <div>• <strong>Horizontal:</strong> Outer = Fill, Inner Box = Fill, Text = Fill, Icon = Fixed (20px)</div>
                  <div>• <strong>Vertical:</strong> Outer = Hug, Inner Box = Hug, Text = Hug</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 📊 SECTION 2: RESPONSIVE DATA TABLE ROW-BY-ROW FIGMA GUIDE & SIMULATOR */}
      {/* ========================================================================= */}
      {activeTab === 'data_table_guide' && (
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-8 shadow-xs">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-2">
                Figma Row-by-Row Architecture
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                📊 ২. রেসপনসিভ Data Table তৈরি (Row-by-Row Approach)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
                Figma-তে টেবিল দুইভাবে তৈরি করা যায় (Column-wise অথবা Row-wise)। Row-wise Approach সবচেয়ে বেশি ফ্লেক্সিবল এবং রেসপনসিভ। নিচে ধাপে ধাপে সেল, রো এবং টেবিল অ্যাসেম্বলি নির্দেশিকা দেওয়া হলো:
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Step:</span>
              {[1, 2, 3].map((stepNum) => (
                <button
                  key={stepNum}
                  onClick={() => setTableStep(stepNum as 1 | 2 | 3)}
                  className={`w-8 h-8 rounded-lg font-bold text-xs transition ${
                    tableStep === stepNum
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {stepNum}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Step Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 Card */}
            <div
              onClick={() => setTableStep(1)}
              className={`p-5 rounded-xl border transition cursor-pointer space-y-3 ${
                tableStep === 1
                  ? 'border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  ধাপ ১: Table Cell তৈরি
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                মৌলিক টেবিল সেল (Atomic Cell)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                একটি Text Layer নিন (যেমন: John Doe) এবং Shift + A প্রেস করুন।
              </p>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 font-mono">
                <li>• Padding: <strong className="text-emerald-600">Left/Right 16px, Top/Bottom 14px</strong></li>
                <li>• Alignment: <strong className="text-slate-900 dark:text-white">Left Center (Align Left)</strong></li>
                <li>• Text Resizing: <strong className="text-purple-600">Fill container</strong> (টেক্সট বড় হলে যেন মানিয়ে নেয়)</li>
              </ul>
            </div>

            {/* Step 2 Card */}
            <div
              onClick={() => setTableStep(2)}
              className={`p-5 rounded-xl border transition cursor-pointer space-y-3 ${
                tableStep === 2
                  ? 'border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  ধাপ ২: Table Row তৈরি
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                হরাইজন্টাল রো অ্যাসেম্বলি
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ID, Name, Roll, Status, Action সেগুলোকে পাশাপাশি সাজিয়ে Shift + A দিন।
              </p>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 font-mono">
                <li>• Direction: <strong className="text-slate-900 dark:text-white">Horizontal (→)</strong>, Gap: <strong className="text-emerald-600">0px</strong></li>
                <li>• Row Resizing: <strong className="text-purple-600">Fill container</strong></li>
                <li>• 💡 Flexible Cells (Name/Email): <strong className="text-purple-600">Fill container</strong></li>
                <li>• 💡 Fixed Cells (ID/Action): <strong className="text-blue-600">Fixed width (80px - 120px)</strong></li>
              </ul>
            </div>

            {/* Step 3 Card */}
            <div
              onClick={() => setTableStep(3)}
              className={`p-5 rounded-xl border transition cursor-pointer space-y-3 ${
                tableStep === 3
                  ? 'border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  ধাপ ৩: Table Assembler
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Complete Data Table Stack
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Header Row এবং Body Rows একসাথে ভার্টিক্যালি সাজান।
              </p>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 font-mono">
                <li>• Header: Bold text, darker/gray BG fill</li>
                <li>• Body Rows: 5-10 Rows vertically stacked</li>
                <li>• Direction: <strong className="text-slate-900 dark:text-white">Vertical (↓)</strong>, Gap: <strong className="text-emerald-600">0px</strong></li>
                <li>• Outer Frame Stroke: <strong className="text-slate-700 dark:text-slate-300">1px (#E2E8F0)</strong></li>
              </ul>
            </div>
          </div>

          {/* Interactive Live Data Table Workbench */}
          <div className="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
                    Live Data Table Row-by-Row Resizing Playground
                  </h3>
                </div>
                <p className="text-xs text-slate-400">
                  স্লাইডার দিয়ে টেবিলের Width পরিবর্তন করে দেখুন Flexible Columns প্রসারিত হচ্ছে এবং Fixed Columns নির্দিষ্ট মাপে থাকছে:
                </p>
              </div>

              {/* Width Slider */}
              <div className="flex items-center gap-3 bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700">
                <span className="text-xs font-bold text-slate-300 whitespace-nowrap">
                  Table Width: <strong className="text-emerald-400 font-mono">{tableWidthSlider}px</strong>
                </span>
                <input
                  type="range"
                  min="480"
                  max="1000"
                  value={tableWidthSlider}
                  onChange={(e) => setTableWidthSlider(Number(e.target.value))}
                  className="w-36 sm:w-48 accent-emerald-500 cursor-pointer"
                />
                <button
                  onClick={() => setTableWidthSlider(840)}
                  className="text-[10px] px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold"
                >
                  Reset (840px)
                </button>
              </div>
            </div>

            {/* Interactive Resizing Container */}
            <div className="overflow-x-auto p-4 rounded-xl bg-slate-950 flex justify-center">
              <div
                style={{ width: `${tableWidthSlider}px` }}
                className="transition-all duration-75 rounded-xl border border-slate-700 bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-2xl overflow-hidden"
              >
                {/* Visual Header Indicator Bar */}
                <div className="bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 p-2 flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>❖ Table_Container (Fill container)</span>
                  <span className="font-bold text-emerald-600">Current Width: {tableWidthSlider}px</span>
                </div>

                {/* Table Header Row (Auto Layout Horizontal, Gap 0px) */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-bold text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {/* Fixed ID Cell: 90px */}
                  <div className="w-[90px] shrink-0 px-[16px] py-[14px] border-r border-slate-200 dark:border-slate-700">
                    ID
                    <span className="block text-[9px] font-mono font-normal text-blue-500">Fixed (90px)</span>
                  </div>
                  {/* Flexible Name Cell: Fill */}
                  <div className="flex-1 min-w-[140px] px-[16px] py-[14px] border-r border-slate-200 dark:border-slate-700">
                    Student Name
                    <span className="block text-[9px] font-mono font-normal text-purple-500">Fill container</span>
                  </div>
                  {/* Flexible Dept Cell: Fill */}
                  <div className="flex-1 min-w-[120px] px-[16px] py-[14px] border-r border-slate-200 dark:border-slate-700">
                    Class / Dept
                    <span className="block text-[9px] font-mono font-normal text-purple-500">Fill container</span>
                  </div>
                  {/* Fixed Attendance Cell: 100px */}
                  <div className="w-[100px] shrink-0 px-[16px] py-[14px] border-r border-slate-200 dark:border-slate-700 text-center">
                    Attendance
                    <span className="block text-[9px] font-mono font-normal text-blue-500">Fixed (100px)</span>
                  </div>
                  {/* Fixed Status Cell: 110px */}
                  <div className="w-[110px] shrink-0 px-[16px] py-[14px] border-r border-slate-200 dark:border-slate-700 text-center">
                    Status
                    <span className="block text-[9px] font-mono font-normal text-blue-500">Fixed (110px)</span>
                  </div>
                  {/* Fixed Action Cell: 100px */}
                  <div className="w-[100px] shrink-0 px-[16px] py-[14px] text-right">
                    Action
                    <span className="block text-[9px] font-mono font-normal text-blue-500">Fixed (100px)</span>
                  </div>
                </div>

                {/* Table Body Rows (Auto Layout Vertical Stack, Gap 0px) */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {[
                    { id: 'CSE-001', name: 'Zubair Ahmed', dept: 'B.Sc. Computer Science', att: '96.5%', status: 'Active', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
                    { id: 'CSE-042', name: 'Farhana Kabir', dept: 'B.Sc. Software Engineering', att: '89.2%', status: 'Active', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
                    { id: 'BBA-118', name: 'Tanvir Hossain', dept: 'BBA Finance & Banking', att: '74.0%', status: 'Probation', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
                    { id: 'EEE-205', name: 'Nusrat Jahan', dept: 'B.Sc. Electrical Engineering', att: '94.8%', status: 'Active', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
                  ].map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      {/* Fixed ID Cell: 90px */}
                      <div className="w-[90px] shrink-0 px-[16px] py-[14px] font-mono font-bold text-blue-600 border-r border-slate-100 dark:border-slate-800">
                        {row.id}
                      </div>
                      {/* Flexible Name Cell: Fill */}
                      <div className="flex-1 min-w-[140px] px-[16px] py-[14px] font-semibold text-slate-900 dark:text-white border-r border-slate-100 dark:border-slate-800 flex items-center gap-2 truncate">
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px] shrink-0">
                          {row.name.charAt(0)}
                        </div>
                        <span className="truncate">{row.name}</span>
                      </div>
                      {/* Flexible Dept Cell: Fill */}
                      <div className="flex-1 min-w-[120px] px-[16px] py-[14px] text-slate-600 dark:text-slate-300 border-r border-slate-100 dark:border-slate-800 truncate">
                        {row.dept}
                      </div>
                      {/* Fixed Attendance Cell: 100px */}
                      <div className="w-[100px] shrink-0 px-[16px] py-[14px] font-bold text-emerald-600 text-center border-r border-slate-100 dark:border-slate-800">
                        {row.att}
                      </div>
                      {/* Fixed Status Cell: 110px */}
                      <div className="w-[110px] shrink-0 px-[16px] py-[14px] text-center border-r border-slate-100 dark:border-slate-800">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${row.badge}`}>
                          {row.status}
                        </span>
                      </div>
                      {/* Fixed Action Cell: 100px */}
                      <div className="w-[100px] shrink-0 px-[16px] py-[14px] text-right">
                        <button className="px-2 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-300 rounded font-semibold text-[10px] transition">
                          View 360°
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 📐 SECTION 3: LAYOUT RESIZING CHEAT SHEET (এক নজরে) */}
      {/* ========================================================================= */}
      {activeTab === 'cheat_sheet' && (
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-8 shadow-xs">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-bold mb-2">
              Figma Resizing Matrix
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              📐 Layout Resizing Cheat Sheet (এক নজরে)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
              Figma-তে রেসপনসিভ UI ডিজাইনের জন্য কোন লেয়ারে কোন Resizing রুল (Fixed vs Fill vs Hug) ব্যবহার করবেন তার পূর্ণাঙ্গ সামারি টেবিল:
            </p>
          </div>

          {/* Master Cheat Sheet Table */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0F172A] text-white font-bold uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="p-4">Layout Layer (লেয়ারের নাম)</th>
                  <th className="p-4">Horizontal Setting (হরাইজন্টাল)</th>
                  <th className="p-4">Vertical Setting (ভার্টিক্যাল)</th>
                  <th className="p-4">ব্যবহার কেন করবেন? (Functional Purpose)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900/60">
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Monitor className="w-4 h-4 text-blue-600" />
                    <span>Main Screen Frame</span>
                  </td>
                  <td className="p-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                    Fixed (1440px)
                  </td>
                  <td className="p-4 font-mono font-semibold text-slate-600 dark:text-slate-300">
                    Hug contents
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">
                    মূল ক্যানভাস ফ্রেম — স্ট্যান্ডার্ড ডেস্কটপ আর্কিটেকচার সেটআপ করতে।
                  </td>
                </tr>

                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Table className="w-4 h-4 text-emerald-600" />
                    <span>Table Container</span>
                  </td>
                  <td className="p-4 font-mono font-bold text-purple-600 dark:text-purple-400">
                    Fill container
                  </td>
                  <td className="p-4 font-mono font-semibold text-slate-600 dark:text-slate-300">
                    Hug contents
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">
                    পুরো উইডথ জুড়ে টেবিল ছড়াতে ও প্যারেন্ট ফ্রেমের সাথে মানিয়ে নিতে।
                  </td>
                </tr>

                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Columns className="w-4 h-4 text-emerald-600" />
                    <span>Table Row</span>
                  </td>
                  <td className="p-4 font-mono font-bold text-purple-600 dark:text-purple-400">
                    Fill container
                  </td>
                  <td className="p-4 font-mono font-semibold text-slate-600 dark:text-slate-300">
                    Hug contents
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">
                    প্রতিটি রো যেন কন্টেইনারের সমান হয় এবং সব রো-এর উইডথ একই থাকে।
                  </td>
                </tr>

                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-purple-600" />
                    <span>Flexible Cell (Name/Email)</span>
                  </td>
                  <td className="p-4 font-mono font-bold text-purple-600 dark:text-purple-400">
                    Fill container
                  </td>
                  <td className="p-4 font-mono font-semibold text-slate-600 dark:text-slate-300">
                    Hug contents
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">
                    টেবিল রেসপনসিভ হলে বা স্ক্রিন বড়/ছোট হলে এই সেলগুলো স্বয়ংক্রিয়ভাবে প্রসারিত বা সংকুচিত হবে।
                  </td>
                </tr>

                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-600" />
                    <span>Fixed Cell (ID/Action)</span>
                  </td>
                  <td className="p-4 font-mono font-bold text-amber-600 dark:text-amber-400">
                    Fixed width (e.g. 80px)
                  </td>
                  <td className="p-4 font-mono font-semibold text-slate-600 dark:text-slate-300">
                    Hug contents
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">
                    বোতাম (Action Buttons), স্ট্যাটাস ব্যাজ বা আইডি সেলের সাইজ নির্দিষ্ট ও সুবিন্যস্ত রাখতে।
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Figma Pro-Tips & Shortcuts Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <span className="p-1 rounded bg-blue-100 text-blue-700 font-mono text-xs">Shift + A</span>
                <span>Auto Layout Creation</span>
              </div>
              <p className="text-xs text-slate-500">
                যেকোনো টেক্সট বা ফ্রেম সিলেক্ট করে <strong>Shift + A</strong> চাপলেই স্বয়ংক্রিয়ভাবে Auto Layout চালু হবে।
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <span className="p-1 rounded bg-emerald-100 text-emerald-700 font-mono text-xs">Fill vs Hug</span>
                <span>Container Elasticity</span>
              </div>
              <p className="text-xs text-slate-500">
                রেসপনসিভ করার জন্য প্যারেন্টকে <strong>Fill container</strong> এবং ভেতরের টেক্সট/কন্টেন্টকে <strong>Hug contents</strong> বা <strong>Fill</strong> সেট করুন।
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <span className="p-1 rounded bg-purple-100 text-purple-700 font-mono text-xs">8px Grid</span>
                <span>Spatial Consistency</span>
              </div>
              <p className="text-xs text-slate-500">
                সব সময় প্যাডিং এবং গ্যাপ 8-এর গুণিতক (8px, 16px, 24px, 32px) অথবা 6px/12px/14px ব্যালেন্সড ম্যাথে রাখুন।
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 🔲 SECTION: KEY SCREEN WIREFRAMES BREAKDOWN */}
      {/* ========================================================================= */}
      {activeTab === 'wireframes' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Select Wireframe Architecture:
              </span>
            </div>
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setActiveWireframeTab('login')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition flex items-center gap-1.5 ${
                  activeWireframeTab === 'login'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>A. Login Screen Wireframe</span>
              </button>
              <button
                onClick={() => setActiveWireframeTab('admin')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition flex items-center gap-1.5 ${
                  activeWireframeTab === 'admin'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>B. Admin Dashboard Wireframe</span>
              </button>
              <button
                onClick={() => setActiveWireframeTab('datatable')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition flex items-center gap-1.5 ${
                  activeWireframeTab === 'datatable'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Table className="w-3.5 h-3.5" />
                <span>C. Data Table Wireframe</span>
              </button>
            </div>
          </div>

          {/* WIREFRAME A: LOGIN SCREEN */}
          {activeWireframeTab === 'login' && (
            <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    A. Login Screen Wireframe (Split-Screen 50/50 Layout)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Left Side: Institute Branding, Hero Artwork & Notice Slider • Right Side: Role Selector Tabs, Form Fields, Remember Me / Forgot Password, Sign In Button & SSO.
                  </p>
                </div>
                <button
                  onClick={() => setCurrentView('login_screen')}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition flex items-center gap-1"
                >
                  <span>Open Full Login View</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Wireframe Diagram Container */}
              <div className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-4 sm:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[480px]">
                  {/* Left Column (6 Cols): Branding & Carousel */}
                  <div className="lg:col-span-6 rounded-xl bg-gradient-to-br from-[#0F172A] to-slate-900 text-white p-6 flex flex-col justify-between border border-slate-800">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">
                          E
                        </div>
                        <span className="font-bold text-base tracking-tight">EduSphere ERP</span>
                      </div>
                      <div className="text-[10px] uppercase font-bold tracking-widest text-blue-400">
                        Institutional Governance & SIS
                      </div>
                    </div>

                    <div className="my-8 space-y-3">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
                        <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                        <span>Academic Session 2026-2027</span>
                      </div>
                      <h3 className="text-xl font-bold text-white leading-snug">
                        Unified Higher Education Management Ecosystem
                      </h3>
                      <p className="text-xs text-slate-400">
                        Real-time student registry, biometric RFID attendance sync, automated fee invoicing, and grading engine.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs space-y-1">
                      <div className="flex items-center justify-between text-blue-300 font-bold text-[11px]">
                        <span>Campus Notice</span>
                        <span>08:30 AM</span>
                      </div>
                      <p className="text-slate-300 text-[11px]">
                        Spring 2026 Mid-Term Exam schedules published in SIS portal.
                      </p>
                    </div>
                  </div>

                  {/* Right Column (6 Cols): Authentication Form */}
                  <div className="lg:col-span-6 rounded-xl bg-white dark:bg-[#0B1120] p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">Sign In to Your Account</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Select your designated institution role</p>
                      </div>

                      {/* Role Selector Tabs */}
                      <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-center text-xs font-bold">
                        <div className="py-1.5 rounded bg-blue-600 text-white shadow-xs">Admin</div>
                        <div className="py-1.5 rounded text-slate-600 dark:text-slate-300">Teacher</div>
                        <div className="py-1.5 rounded text-slate-600 dark:text-slate-300">Student</div>
                        <div className="py-1.5 rounded text-slate-600 dark:text-slate-300">Accountant</div>
                      </div>

                      {/* Input Fields */}
                      <div className="space-y-3">
                        <InputField
                          label="Institutional Email / User ID"
                          placeholder="e.g. admin@edusphere.edu"
                          leftIcon={Mail}
                          value="admin@edusphere.edu"
                          readOnly
                        />
                        <InputField
                          label="Password"
                          placeholder="Enter your security password..."
                          leftIcon={Lock}
                          rightIcon={EyeOff}
                          value="••••••••••••"
                          type="password"
                          readOnly
                        />
                      </div>

                      {/* Remember Me & Forgot Password */}
                      <div className="flex items-center justify-between text-xs">
                        <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer">
                          <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600" />
                          <span>Remember me (30 days)</span>
                        </label>
                        <a href="#" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                          Forgot Password?
                        </a>
                      </div>

                      {/* Sign In Button */}
                      <Button variant="primary" fullWidth size="md" rightIcon={ArrowRight}>
                        Sign In to EduSphere
                      </Button>
                    </div>

                    {/* SSO Options */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center space-y-2">
                      <span className="text-[10px] uppercase font-bold text-slate-400">Or continue with Enterprise SSO</span>
                      <div className="grid grid-cols-2 gap-2">
                        <button className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                          Google Workspace
                        </button>
                        <button className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                          Microsoft 365
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* WIREFRAME B: ADMIN DASHBOARD */}
          {activeWireframeTab === 'admin' && (
            <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    B. Admin Dashboard Wireframe (3-Row Layout Structure)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Row 1: 4 KPI Metrics Cards • Row 2: Attendance Trends (8 Cols) + Quick Actions & Announcements (4 Cols) • Row 3: Fee vs Dues (6 Cols) + Upcoming Exams (6 Cols).
                  </p>
                </div>
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition flex items-center gap-1"
                >
                  <span>Open Full Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Wireframe 3-Row Visual Schema */}
              <div className="space-y-4">
                {/* Row 1 Wireframe Label */}
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Row 1: 4 KPI Metrics Cards (4 Equal Columns)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { title: 'Total Students', value: '3,090', change: '+8.4%', icon: GraduationCap, color: 'text-blue-500' },
                    { title: 'Active Faculty', value: '163 Staff', change: '100% Verified', icon: Users, color: 'text-purple-500' },
                    { title: 'Monthly Fee Collection %', value: '91.4%', change: '+6.8%', icon: DollarSign, color: 'text-emerald-500' },
                    { title: "Today's Attendance Rate", value: '94.8%', change: '+1.2%', icon: ClipboardCheck, color: 'text-amber-500' },
                  ].map((kpi, idx) => {
                    const Icon = kpi.icon;
                    return (
                      <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">{kpi.title}</span>
                          <Icon className={`w-4 h-4 ${kpi.color}`} />
                        </div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{kpi.value}</div>
                        <div className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                          <ArrowUpRight className="w-3 h-3" />
                          <span>{kpi.change}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Row 2 Wireframe Label */}
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 pt-3">
                  Row 2: Main Visual Data (Left 8 Cols: Chart | Right 4 Cols: Quick Actions & Notices)
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-8 p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 min-h-[220px] flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">Attendance Trends Chart (8 Columns)</div>
                        <div className="text-xs text-slate-500">Live multi-discipline attendance tracking line/bar visualizer</div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">Recharts Area</span>
                    </div>
                    <div className="h-32 flex items-center justify-center border border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-400">
                      [ Interactive Line/Area Chart Visualization Area ]
                    </div>
                  </div>

                  <div className="lg:col-span-4 p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">Quick Action Shortcuts (4 Columns)</div>
                      <div className="text-xs text-slate-500">1-Click triggers for critical admin tasks</div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center text-xs font-bold text-slate-800 dark:text-slate-200">
                        + Add Student
                      </div>
                      <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center text-xs font-bold text-slate-800 dark:text-slate-200">
                        Issue Invoice
                      </div>
                      <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center text-xs font-bold text-slate-800 dark:text-slate-200">
                        Mark Attendance
                      </div>
                      <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center text-xs font-bold text-slate-800 dark:text-slate-200">
                        Post Notice
                      </div>
                    </div>
                    <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs">
                      <span className="font-bold text-blue-600">Latest Notice:</span> Spring 2026 Registration
                    </div>
                  </div>
                </div>

                {/* Row 3 Wireframe Label */}
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 pt-3">
                  Row 3: Secondary Widgets (Left 6 Cols: Fee Collection vs Dues | Right 6 Cols: Exam Timeline)
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-6 p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">Fee Collection vs Outstanding Dues (6 Cols)</div>
                      <span className="text-[10px] font-bold text-emerald-600">$1.84M Total</span>
                    </div>
                    <div className="h-28 flex items-center justify-center border border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-400">
                      [ Monthly Bar Graph: Collected vs Pending Invoices ]
                    </div>
                  </div>

                  <div className="lg:col-span-6 p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">Upcoming Exams & Event Timeline (6 Cols)</div>
                      <span className="text-[10px] font-bold text-purple-600">4 Events</span>
                    </div>
                    <div className="space-y-2">
                      <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex justify-between text-xs">
                        <span className="font-bold">Mid-Semester Examinations</span>
                        <span className="text-rose-600 font-semibold">Sep 15, 2026</span>
                      </div>
                      <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex justify-between text-xs">
                        <span className="font-bold">Annual Tech Innovation Symposium</span>
                        <span className="text-blue-600 font-semibold">Sep 22, 2026</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* WIREFRAME C: DATA TABLE */}
          {activeWireframeTab === 'datatable' && (
            <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    C. Data Table Wireframe (Student Directory / Staff List)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Header: Title + "+ Add New Student" • Filter Bar: Search + Batch/Dept/Status Dropdowns + Export • Columns: Checkbox | ID | Name & Photo | Class/Dept | Attendance % | Fee Status | Actions • Footer: Counter + Pagination.
                  </p>
                </div>
                <button
                  onClick={() => setCurrentView('students')}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition flex items-center gap-1"
                >
                  <span>Open Live Student Table</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Data Table Schema Simulation */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                {/* Header Bar */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Students Management</h3>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                      1,250 Active
                    </span>
                  </div>
                  <Button variant="primary" size="sm" leftIcon={Plus}>
                    + Add New Student
                  </Button>
                </div>

                {/* Filter Bar */}
                <div className="p-3 bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <div className="relative w-full max-w-xs">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search student by name, ID..."
                        className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select className="px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-semibold">
                      <option>All Batches (2026-2030)</option>
                    </select>
                    <select className="px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-semibold">
                      <option>Computer Science</option>
                    </select>
                    <select className="px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-semibold">
                      <option>All Statuses</option>
                    </select>
                    <Button variant="outline" size="sm" leftIcon={Download}>
                      Export CSV
                    </Button>
                  </div>
                </div>

                {/* Table Body Simulation */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="p-3 w-8"><input type="checkbox" className="rounded border-slate-300" /></th>
                        <th className="p-3">Student ID</th>
                        <th className="p-3">Name & Photo</th>
                        <th className="p-3">Class / Dept</th>
                        <th className="p-3">Attendance %</th>
                        <th className="p-3">Fee Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {[
                        { id: 'CSE-2026-001', name: 'Zubair Ahmed', dept: 'B.Sc. CSE', att: 96.5, fee: 'Paid', status: 'Active' },
                        { id: 'ECE-2026-042', name: 'Farhana Kabir', dept: 'B.Sc. ECE', att: 89.2, fee: 'Paid', status: 'Active' },
                        { id: 'BBA-2026-118', name: 'Tanvir Hossain', dept: 'BBA Finance', att: 74.0, fee: 'Pending Due', status: 'Probation' },
                      ].map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="p-3"><input type="checkbox" className="rounded border-slate-300" /></td>
                          <td className="p-3 font-mono font-bold text-blue-600">{row.id}</td>
                          <td className="p-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">
                              {row.name.charAt(0)}
                            </div>
                            <span>{row.name}</span>
                          </td>
                          <td className="p-3 text-slate-700 dark:text-slate-300">{row.dept}</td>
                          <td className="p-3 font-bold text-emerald-600">{row.att}%</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${row.fee === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                              {row.fee}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded font-semibold text-[11px] text-slate-700 dark:text-slate-300 hover:bg-blue-600 hover:text-white transition">
                              View 360°
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Footer Area */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs text-slate-500">
                  <span>Showing <strong className="text-slate-900 dark:text-white">1-8</strong> of <strong className="text-slate-900 dark:text-white">1,250</strong> students</span>
                  <div className="flex items-center gap-1">
                    <button className="px-2 py-1 border rounded text-xs">Prev</button>
                    <button className="px-2 py-1 bg-blue-600 text-white rounded text-xs font-bold">1</button>
                    <button className="px-2 py-1 border rounded text-xs">2</button>
                    <button className="px-2 py-1 border rounded text-xs">3</button>
                    <button className="px-2 py-1 border rounded text-xs">Next</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 📐 SECTION: 12-COLUMN GRID & SPATIAL SYSTEM */}
      {/* ========================================================================= */}
      {activeTab === 'grid_layout' && (
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-8 shadow-xs">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              📐 1. Canvas & Grid Setup (লেআউট গ্রিড) & 🏗️ Master Frame Division
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              1440px × 900px Desktop Canvas • 12 Columns • 24px Gutter • 24px/32px Margin • 8px Spatial Math (8, 16, 24, 32px) • Master Division: 260px/80px Sidebar + 72px Top Header + Auto Content.
            </p>
          </div>

          {/* Master 3-Part Layout Division Card */}
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                🏗️ Master Layout Frame Division (৩টি প্রধান ভাগ)
              </span>
              <span className="text-[11px] font-mono text-slate-400">Total Canvas: 1440px × 900px</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <Columns className="w-4 h-4 text-blue-600" />
                  <span>1. Left Sidebar Navigation</span>
                </div>
                <div className="font-mono text-xs font-bold text-blue-600">260px Expanded / 80px Collapsed</div>
                <p className="text-xs text-slate-500">Fixed left column. Houses institutional logo, role badge, navigation grouping, and theme toggle.</p>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <Layout className="w-4 h-4 text-emerald-600" />
                  <span>2. Top Header Navigation</span>
                </div>
                <div className="font-mono text-xs font-bold text-emerald-600">Height: 72px (h-[72px])</div>
                <p className="text-xs text-slate-500">Fixed top bar. Global search, academic session badge, branch selector, notifications, and user profile dropdown.</p>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <Monitor className="w-4 h-4 text-purple-600" />
                  <span>3. Main Content Viewport</span>
                </div>
                <div className="font-mono text-xs font-bold text-purple-600">Width: Auto (p-6 / 24px Padding)</div>
                <p className="text-xs text-slate-500">Houses 12-column responsive grid widgets, analytics charts, data tables, and dynamic workflow wizards.</p>
              </div>
            </div>
          </div>

          {/* Interactive 12-Column Grid Visualizer */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Interactive 12-Column Grid Visualizer
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                  12 Cols • 24px Gutter • {gridMargin}px Margin
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShow12ColGrid(!show12ColGrid)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    show12ColGrid ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
                  }`}
                >
                  {show12ColGrid ? 'Hide Columns Overlay' : 'Show 12-Col Overlay'}
                </button>
                <button
                  onClick={() => setGridMargin(gridMargin === 24 ? 32 : 24)}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                >
                  Margin: {gridMargin}px (Toggle 24/32)
                </button>
              </div>
            </div>

            {/* 12-Column Simulation Box */}
            <div
              className={`p-4 rounded-xl border border-blue-300 dark:border-blue-900 bg-slate-900 text-white transition-all`}
              style={{ paddingLeft: `${gridMargin}px`, paddingRight: `${gridMargin}px` }}
            >
              <div className="grid grid-cols-12 gap-6 relative">
                {Array.from({ length: 12 }, (_, i) => (
                  <div
                    key={i}
                    className={`py-6 rounded-lg text-center font-mono text-[11px] font-bold transition ${
                      show12ColGrid
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-400/40 shadow-inner'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Col {i + 1}
                  </div>
                ))}
              </div>
            </div>

            {/* Common Column Combinations */}
            <div className="space-y-3 pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Common Standard Grid Spans in SaaS Dashboards:
              </div>
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 sm:col-span-6 lg:col-span-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-center text-xs font-bold text-blue-700 dark:text-blue-300">
                  Col Span 3 (4 Cards / Row 1 KPIs)
                </div>
                <div className="col-span-12 sm:col-span-6 lg:col-span-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-center text-xs font-bold text-blue-700 dark:text-blue-300">
                  Col Span 3
                </div>
                <div className="col-span-12 sm:col-span-6 lg:col-span-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-center text-xs font-bold text-blue-700 dark:text-blue-300">
                  Col Span 3
                </div>
                <div className="col-span-12 sm:col-span-6 lg:col-span-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-center text-xs font-bold text-blue-700 dark:text-blue-300">
                  Col Span 3
                </div>
              </div>

              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 lg:col-span-8 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  Col Span 8 (Main Analytics Chart / Row 2 Left)
                </div>
                <div className="col-span-12 lg:col-span-4 p-3 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-center text-xs font-bold text-purple-700 dark:text-purple-300">
                  Col Span 4 (Quick Actions & Notices / Row 2 Right)
                </div>
              </div>

              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 lg:col-span-6 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center text-xs font-bold text-amber-700 dark:text-amber-300">
                  Col Span 6 (Fee Collection vs Outstanding / Row 3 Left)
                </div>
                <div className="col-span-12 lg:col-span-6 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center text-xs font-bold text-amber-700 dark:text-amber-300">
                  Col Span 6 (Upcoming Exams Timeline / Row 3 Right)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 🔘 SECTION: PART 1 BUTTON COMPONENT KIT */}
      {/* ========================================================================= */}
      {activeTab === 'buttons' && (
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              🔘 Part 1: Button Variants & States (বাটন কম্পোনেন্ট তৈরি)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Font: Inter / 14px / Medium • Auto Layout Padding: Y 10px, X 20px • Corner Radius: 8px • Fill Color: Primary Blue (#2563EB) • Text: White (#FFFFFF)
            </p>
          </div>

          {/* Button Specifications Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-[10px] font-bold tracking-wider uppercase text-blue-600">1. Base Structure</span>
              <div className="text-sm font-bold text-slate-900 dark:text-white">Inter / 14px / Medium</div>
              <p className="text-[11px] text-slate-500">Auto Layout with optional left/right icon anchors.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-[10px] font-bold tracking-wider uppercase text-blue-600">2. Padding Math</span>
              <div className="text-sm font-bold text-slate-900 dark:text-white">Top/Bottom: 10px | Left/Right: 20px</div>
              <p className="text-[11px] text-slate-500">Exact 2x horizontal-to-vertical balance.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-[10px] font-bold tracking-wider uppercase text-blue-600">3. Corner Radius</span>
              <div className="text-sm font-bold text-slate-900 dark:text-white">8px (rounded-lg)</div>
              <p className="text-[11px] text-slate-500">Mathematically aligned to 8px spatial grid.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <span className="text-[10px] font-bold tracking-wider uppercase text-blue-600">4. Color & Contrast</span>
              <div className="text-sm font-bold text-slate-900 dark:text-white">Fill: #2563EB • Text: #FFFFFF</div>
              <p className="text-[11px] text-slate-500">Passes WCAG AA (4.6:1 contrast ratio).</p>
            </div>
          </div>

          {/* The 4 Principal Button States (Side-by-Side Matrix) */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Primary Button 4-State Visual Matrix
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Default State */}
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-100 text-blue-700">
                    State: Default
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">#2563EB</span>
                </div>
                <div className="py-3 flex justify-center items-center">
                  <Button buttonState="default" leftIcon={Mail} rightIcon={ArrowRight}>
                    Button
                  </Button>
                </div>
                <div className="space-y-1 text-xs border-t border-slate-200 dark:border-slate-700 pt-3 text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between"><span>Background:</span> <span className="font-mono font-semibold text-blue-600">#2563EB</span></div>
                  <div className="flex justify-between"><span>Text:</span> <span className="font-mono font-semibold">#FFFFFF</span></div>
                </div>
              </div>

              {/* Hover State */}
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-100 text-blue-700">
                    State: Hover
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">#1D4ED8</span>
                </div>
                <div className="py-3 flex justify-center items-center">
                  <Button buttonState="hover" leftIcon={Mail} rightIcon={ArrowRight}>
                    Button
                  </Button>
                </div>
                <div className="space-y-1 text-xs border-t border-slate-200 dark:border-slate-700 pt-3 text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between"><span>Background:</span> <span className="font-mono font-semibold text-blue-700">#1D4ED8</span></div>
                  <div className="flex justify-between"><span>Text:</span> <span className="font-mono font-semibold">#FFFFFF</span></div>
                </div>
              </div>

              {/* Pressed State */}
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-100 text-blue-700">
                    State: Pressed
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">#1E40AF</span>
                </div>
                <div className="py-3 flex justify-center items-center">
                  <Button buttonState="pressed" leftIcon={Mail} rightIcon={ArrowRight}>
                    Button
                  </Button>
                </div>
                <div className="space-y-1 text-xs border-t border-slate-200 dark:border-slate-700 pt-3 text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between"><span>Background:</span> <span className="font-mono font-semibold text-blue-800">#1E40AF</span></div>
                  <div className="flex justify-between"><span>Text:</span> <span className="font-mono font-semibold">#FFFFFF</span></div>
                </div>
              </div>

              {/* Disabled State */}
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-200 text-slate-700">
                    State: Disabled
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">#E5E7EB</span>
                </div>
                <div className="py-3 flex justify-center items-center">
                  <Button buttonState="disabled" leftIcon={Mail} rightIcon={ArrowRight}>
                    Button
                  </Button>
                </div>
                <div className="space-y-1 text-xs border-t border-slate-200 dark:border-slate-700 pt-3 text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between"><span>Background:</span> <span className="font-mono font-semibold text-slate-400">#E5E7EB</span></div>
                  <div className="flex justify-between"><span>Text:</span> <span className="font-mono font-semibold text-slate-400">#9CA3AF</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Button Live Sandbox */}
          <div className="p-5 rounded-xl bg-slate-900 text-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-blue-300">Interactive Button Sandbox</span>
              </div>
              <span className="text-[11px] text-slate-400">Live Test Real Browser Events</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-medium text-slate-400">Button Label</label>
                  <input
                    type="text"
                    value={interactiveBtnText}
                    onChange={(e) => setInteractiveBtnText(e.target.value)}
                    className="w-full mt-1 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white"
                  />
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={interactiveBtnLoading}
                      onChange={(e) => setInteractiveBtnLoading(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-800 text-blue-600"
                    />
                    <span>Loading Spinner</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={interactiveBtnDisabled}
                      onChange={(e) => setInteractiveBtnDisabled(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-800 text-blue-600"
                    />
                    <span>Disabled State</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={interactiveBtnHasIcon}
                      onChange={(e) => setInteractiveBtnHasIcon(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-800 text-blue-600"
                    />
                    <span>Show Icons</span>
                  </label>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Variant:</span>
                  {(['primary', 'secondary', 'outline', 'ghost', 'success', 'danger'] as ButtonVariant[]).map((v) => (
                    <button
                      key={v}
                      onClick={() => setInteractiveBtnVariant(v)}
                      className={`px-2 py-1 rounded text-[10px] font-semibold uppercase transition ${
                        interactiveBtnVariant === v ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-xl bg-slate-950 border border-slate-800/80 flex flex-col items-center justify-center min-h-[120px] gap-3">
                <Button
                  variant={interactiveBtnVariant}
                  size={interactiveBtnSize}
                  isLoading={interactiveBtnLoading}
                  disabled={interactiveBtnDisabled}
                  leftIcon={interactiveBtnHasIcon ? Mail : undefined}
                  rightIcon={interactiveBtnHasIcon ? ArrowRight : undefined}
                  onClick={() => showToast('Button Clicked', `Triggered ${interactiveBtnVariant} button!`, 'success')}
                >
                  {interactiveBtnText || 'Button'}
                </Button>
                <span className="text-[10px] text-slate-500">Try hovering, active-clicking, and toggling props</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 📝 SECTION: PART 2 INPUT FIELD COMPONENT KIT */}
      {/* ========================================================================= */}
      {activeTab === 'inputs' && (
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              📝 Part 2: Form Input Field Variants & States (ইনপুট ফিল্ড তৈরি)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Label (12px / Medium / #374151) • Left Icon (18px/20px) • Placeholder (14px / #9CA3AF) • Padding: Y 12px, X 16px • Radius: 6px • Helper Text (12px / #6B7280) • Auto Layout Direction: Vertical (Gap: 6px)
            </p>
          </div>

          {/* Official Input State Specification Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 font-bold uppercase text-[11px] border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3.5">State</th>
                  <th className="p-3.5">Input Box Border</th>
                  <th className="p-3.5">Background</th>
                  <th className="p-3.5">Helper Text Color</th>
                  <th className="p-3.5 text-right">Visual Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-slate-700 dark:text-slate-300">
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-3.5 font-sans font-bold text-slate-900 dark:text-white">Default</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300">1px solid #D1D5DB</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300">#FFFFFF</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-[#6B7280]">#6B7280 (Gray)</span></td>
                  <td className="p-3.5 text-right">
                    <span className="inline-block w-24 h-6 rounded border border-[#D1D5DB] bg-[#FFFFFF] shadow-2xs"></span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-3.5 font-sans font-bold text-blue-700 dark:text-blue-400">Hover</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300">1px solid #9CA3AF</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300">#F9FAFB</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-[#6B7280]">#6B7280 (Gray)</span></td>
                  <td className="p-3.5 text-right">
                    <span className="inline-block w-24 h-6 rounded border border-[#9CA3AF] bg-[#F9FAFB] shadow-2xs"></span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-3.5 font-sans font-bold text-blue-600 dark:text-blue-400">Focused</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 font-semibold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">2px solid #2563EB</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300">#FFFFFF</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-[#6B7280]">#6B7280 (Gray)</span></td>
                  <td className="p-3.5 text-right">
                    <span className="inline-block w-24 h-6 rounded border-2 border-[#2563EB] bg-[#FFFFFF] shadow-xs"></span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-3.5 font-sans font-bold text-slate-400">Disabled</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300">1px solid #E5E7EB</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300">#F3F4F6</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-[#9CA3AF]">#9CA3AF (Disabled)</span></td>
                  <td className="p-3.5 text-right">
                    <span className="inline-block w-24 h-6 rounded border border-[#E5E7EB] bg-[#F3F4F6]"></span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-3.5 font-sans font-bold text-red-600 dark:text-red-400">Error</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/60 font-semibold text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800">1px solid #DC2626</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/60 font-semibold text-red-700 dark:text-red-300">#FEF2F2</span></td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/60 font-semibold text-[#DC2626]">#DC2626 (Red Alert)</span></td>
                  <td className="p-3.5 text-right">
                    <span className="inline-block w-24 h-6 rounded border border-[#DC2626] bg-[#FEF2F2]"></span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 5 States Side-by-Side Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Default State */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-200 text-slate-700">
                  State: Default
                </span>
                <span className="text-[11px] font-mono text-slate-400">Border: #D1D5DB</span>
              </div>
              <InputField
                label="Email Address"
                placeholder="Enter your email..."
                helperText="We'll never share your email."
                leftIcon={Mail}
                inputState="default"
              />
            </div>

            {/* Hover State */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-200 text-slate-700">
                  State: Hover
                </span>
                <span className="text-[11px] font-mono text-slate-400">Border: #9CA3AF</span>
              </div>
              <InputField
                label="Email Address"
                placeholder="Enter your email..."
                helperText="We'll never share your email."
                leftIcon={Mail}
                inputState="hover"
              />
            </div>

            {/* Focused State */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-100 text-blue-700">
                  State: Focused
                </span>
                <span className="text-[11px] font-mono text-blue-600">Border: #2563EB</span>
              </div>
              <InputField
                label="Email Address"
                placeholder="Enter your email..."
                helperText="We'll never share your email."
                leftIcon={Mail}
                inputState="focused"
                value="student@edusphere.edu"
                readOnly
              />
            </div>

            {/* Error State */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-red-200 dark:border-red-900 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-red-100 text-red-700">
                  State: Error / Invalid
                </span>
                <span className="text-[11px] font-mono text-red-600">Border: #DC2626</span>
              </div>
              <InputField
                label="Email Address"
                placeholder="Enter your email..."
                errorMessage="Invalid email address format!"
                leftIcon={Mail}
                inputState="error"
                value="invalid-email"
                readOnly
              />
            </div>

            {/* Disabled State */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-200 text-slate-700">
                  State: Disabled
                </span>
                <span className="text-[11px] font-mono text-slate-400">Fill: #F3F4F6</span>
              </div>
              <InputField
                label="Email Address"
                placeholder="Enter your email..."
                helperText="Field is locked by admin."
                leftIcon={Mail}
                inputState="disabled"
                disabled
              />
            </div>

            {/* Filled / Value State */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-100 text-emerald-700">
                  Property: Filled Valid
                </span>
                <span className="text-[11px] font-mono text-emerald-600">Valid</span>
              </div>
              <InputField
                label="Email Address"
                placeholder="Enter your email..."
                helperText="We'll never share your email."
                leftIcon={Mail}
                rightIcon={CheckCircle2}
                value="admin@edusphere.edu"
                readOnly
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 🔤 SECTION: TYPOGRAPHY MATRIX */}
      {/* ========================================================================= */}
      {activeTab === 'typography' && (
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              🔤 Typography Tokens & Mathematical Scale
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Standardized font sizes, line heights, optical weights, and concrete functional usage guidelines.
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {typographyTokens.map((item, idx) => (
              <div key={idx} className="py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-3 space-y-1">
                  <div className="text-sm font-bold text-blue-600 dark:text-blue-400">{item.level}</div>
                  <div className="font-mono text-xs text-slate-500">{item.size} • {item.weight}</div>
                </div>
                <div className="lg:col-span-4 text-xs text-slate-600 dark:text-slate-300">
                  {item.use}
                </div>
                <div className="lg:col-span-5">
                  <div className={`text-slate-900 dark:text-white ${idx === 0 ? 'text-2xl font-bold' : idx === 1 ? 'text-lg font-semibold' : idx === 2 ? 'text-base font-medium' : idx === 3 ? 'text-sm' : 'text-xs'}`}>
                    {item.sample}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 🎨 SECTION: COLOR PALETTE TOKENS */}
      {/* ========================================================================= */}
      {activeTab === 'tokens' && (
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Design Token Reference Palette</h2>
          </div>
          <p className="text-xs text-slate-500">
            Core hex codes utilized throughout buttons, input states, borders, focus rings, and badges.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {colorTokens.map((token) => (
              <div
                key={token.name}
                onClick={() => copyToClipboard(token.hex, token.name)}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3 cursor-pointer hover:border-blue-500 transition group"
              >
                <div className={`w-full h-12 rounded-lg ${token.tw} shadow-inner flex items-center justify-end p-2 border border-slate-200/20`}>
                  <span className="opacity-0 group-hover:opacity-100 transition p-1 rounded-md bg-black/40 text-white">
                    {copiedToken === token.name ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </span>
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white truncate">{token.name}</div>
                  <div className="font-mono text-[11px] text-blue-600 dark:text-blue-400 font-semibold">{token.hex}</div>
                  <div className="text-[10px] text-slate-400 mt-1">{token.use}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
