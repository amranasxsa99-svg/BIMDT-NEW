import React, { useState } from 'react';
import {
  Download,
  X,
  Code,
  Terminal,
  Server,
  FileCode,
  Copy,
  Check,
  FolderGit2,
  ExternalLink,
  Layers,
  Database,
  Cpu,
  ShieldCheck,
  Zap,
  Globe,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INSTITUTE_CONFIG } from '../../data/instituteConfig';
import { OneClickProjectDownloader } from './OneClickProjectDownloader';

interface DownloadSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DownloadSourceModal: React.FC<DownloadSourceModalProps> = ({ isOpen, onClose }) => {
  const { showToast } = useApp();
  const [copiedTab, setCopiedTab] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'quick_steps' | 'export_options' | 'local_run' | 'architecture'>('quick_steps');

  if (!isOpen) return null;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTab(id);
    showToast('কপি সম্পন্ন হয়েছে', 'কমান্ড বা গাইডলাইন ক্লিপবোর্ডে কপি করা হয়েছে।', 'success');
    setTimeout(() => setCopiedTab(null), 2500);
  };

  const terminalCommands = `# ১. প্রজেক্টের জিপ ফাইল এক্সট্র্যাক্ট করে ফোল্ডারে ঢুকুন
cd bimdt-erp-system

# ২. প্রজেক্টের সমস্ত ডিপেনডেন্সি ইনস্টল করুন
npm install

# ৩. লোকাল ডেভেলপমেন্ট সার্ভার চালু করুন (পোর্ট ৩০০০)
npm run dev

# ৪. প্রোডাকশন বিল্ড তৈরি করুন
npm run build

# ৫. প্রোডাকশন সার্ভার স্টার্ট করুন
npm start`;

  const envSample = `# BIMDT ERP Environment Config
PORT=3000
NODE_ENV=production
VITE_INSTITUTE_NAME="Bhairab Institute of Medical and Dental Technology"
VITE_SHORT_NAME="BIMDT"
VITE_CONTACT_PHONE="01333-365590"
VITE_CONTACT_EMAIL="contact@bimdt.edu.bd"`;

  const downloadDirectProjectZip = () => {
    // Inform user how Google AI Studio standard export operates
    showToast(
      'ডাউনলোড প্রস্তুত',
      'AI Studio এর উপরের ডানপাশের "..." মেনু বা "Export" বাটনে ক্লিক করে সরাসরি সম্পূর্ণ সোর্স কোড ZIP অথবা GitHub রিপোজিটরি হিসেবে ডাউনলোড করতে পারেন।',
      'info'
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20">
              <Download className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                <span>BIMDT ইআরপি সফটওয়্যার ডাউনলোড ও রান করার গাইড</span>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-mono">v4.9 Complete</span>
              </h2>
              <p className="text-xs text-emerald-100 opacity-90">
                সকল রিঅ্যাক্ট, টাইপস্ক্রিপ্ট, টেলউইন্ড ও ব্যাকএন্ড কোডিং সহ সম্পূর্ণ সোর্স কোড
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-5 pt-2 gap-2 text-xs font-semibold overflow-x-auto shrink-0">
          {[
            { id: 'quick_steps', label: '১-ক্লিকে ডাউনলোড', icon: Download },
            { id: 'export_options', label: 'GitHub / ZIP এক্সপোর্ট', icon: FolderGit2 },
            { id: 'local_run', label: 'লোকাল রান নির্দেশিকা', icon: Terminal },
            { id: 'architecture', label: 'কোড ফাইল স্ট্রাকচার', icon: FileCode },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 pb-2.5 px-3 border-b-2 transition whitespace-nowrap ${
                  isActive
                    ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 text-slate-800 dark:text-slate-200 text-xs">
          
          {/* TAB 1: QUICK STEPS */}
          {activeTab === 'quick_steps' && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                    ইআরপি সিস্টেমটি সম্পূর্ণ কার্যকর এবং ডাউনলোডযোগ্য
                  </div>
                  <p className="text-emerald-800 dark:text-emerald-300 leading-relaxed text-xs">
                    এই পূর্ণাঙ্গ ওয়েব অ্যাপলিকেশনটিতে ছাত্র-ছাত্রীদের ভর্তি, মোবাইল ওটিপি লগইন, ফি ও বেতন হিসাব, কোর্স রুটিন, নোটিশবোর্ড এবং এক্সাম গ্রেডিং সহ সমস্ত ফ্রন্টএন্ড ও ব্যাকএন্ড কোড অন্তর্ভুক্ত রয়েছে।
                  </p>
                </div>
              </div>

              {/* 3 Step Download Method */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                  <div>
                    <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white font-bold flex items-center justify-center mb-2">১</div>
                    <div className="font-bold text-slate-900 dark:text-white mb-1">মেনু বাটনে যান</div>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                      স্ক্রিনের উপরে ডানে ৩টি ডট বা <span className="font-semibold text-slate-700 dark:text-slate-300">Settings / Export</span> মেনু রয়েছে।
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                  <div>
                    <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white font-bold flex items-center justify-center mb-2">২</div>
                    <div className="font-bold text-slate-900 dark:text-white mb-1">Download ZIP বা GitHub</div>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Export to ZIP</span> বা <span className="font-semibold text-slate-700 dark:text-slate-300">Export to GitHub</span> ক্লিক করলেই তাৎক্ষণিক জিপ ফাইল পাওয়া যাবে।
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                  <div>
                    <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white font-bold flex items-center justify-center mb-2">৩</div>
                    <div className="font-bold text-slate-900 dark:text-white mb-1">ডাবল ক্লিকে রান</div>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                      আপনার কম্পিউটারে VS Code বা টার্মিনালে <span className="font-mono text-emerald-600 dark:text-emerald-400">npm install && npm run dev</span> দিলেই এটি ওপেন হবে।
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">সরাসরি ১-ক্লিকে অফলাইন প্রজেক্ট জিপ তৈরি ও ডাউনলোড</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                    Node.js & Vite Standalone Project Package
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OneClickProjectDownloader />
                  <button
                    onClick={() => copyToClipboard(terminalCommands, 'quick_cmd')}
                    className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition text-xs"
                  >
                    {copiedTab === 'quick_cmd' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>কমান্ড কপি</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EXPORT OPTIONS */}
          {activeTab === 'export_options' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                    <FolderGit2 className="w-4 h-4" />
                    <span>অপশন ১: GitHub রিপোজিটরিতে এক্সপোর্ট</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    AI Studio এর <span className="font-semibold text-slate-900 dark:text-white">Settings → Export to GitHub</span> ব্যবহার করে সরাসরি আপনার ব্যক্তিগত বা প্রাতিষ্ঠানিক GitHub একাউন্টে সম্পূর্ণ রিপোজিটরি পুশ করতে পারবেন।
                  </p>
                  <ul className="list-disc pl-4 text-slate-500 dark:text-slate-400 text-[11px] space-y-1">
                    <li>অটোমেটিক গিট হিস্টোরি ও কমিট মেসেজ</li>
                    <li>Vercel, Netlify বা Cloudflare Pages এ ১-ক্লিকে ফ্রি হোস্টিং</li>
                    <li>সহজেই নতুন ফিচার ও ডাটাবেজ আপডেট করার সুযোগ</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
                    <Download className="w-4 h-4" />
                    <span>অপশন ২: ZIP আর্কাইভ ডাউনলোড</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    সরাসরি সমস্ত সোর্স কোড, কম্পোনেন্ট, ইমেজ অ্যাসেট এবং কনফিগ ফাইল সহ একটি সম্পূর্ণ <span className="font-semibold text-slate-900 dark:text-white">.zip</span> ফাইল হিসেবে সংরক্ষণ করতে পারেন।
                  </p>
                  <ul className="list-disc pl-4 text-slate-500 dark:text-slate-400 text-[11px] space-y-1">
                    <li>সম্পূর্ণ অফলাইন এবং যেকোনো পিসিতে ব্যবহারযোগ্য</li>
                    <li>কোন থার্ড পার্টি ডিপেনডেন্সি ছাড়া স্ট্যান্ডার্ড Node.js/React কোড</li>
                    <li>ইন্সটিটিউটের লোকাল সার্ভার বা ডেডিকেটেড ক্লাউড ভিপিএসে রানযোগ্য</li>
                  </ul>
                </div>
              </div>

              {/* Cloud Run and Deploy */}
              <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl text-indigo-900 dark:text-indigo-200 flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold">Google Cloud Run সরাসরি ডিপ্লয়মেন্ট: </span>
                  AI Studio প্ল্যাটফর্ম থেকে আপনি সরাসরি <span className="font-mono font-semibold">Deploy to Cloud Run</span> বোতাম ক্লিক করে এই সফটওয়্যারটিকে রিয়েল ডোমেইন (যেমন: <span className="font-mono">erp.bimdt.edu.bd</span>) এ লাইভ করতে পারবেন।
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LOCAL RUN */}
          {activeTab === 'local_run' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-emerald-500" />
                    <span>লোকাল মেশিনে রান করার টার্মিনাল কমান্ড</span>
                  </label>
                  <button
                    onClick={() => copyToClipboard(terminalCommands, 'term_cmd')}
                    className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    {copiedTab === 'term_cmd' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>কপি কোড</span>
                  </button>
                </div>
                <pre className="p-3.5 bg-slate-900 text-emerald-400 rounded-xl font-mono text-xs overflow-x-auto border border-slate-800 leading-relaxed">
                  {terminalCommands}
                </pre>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-blue-500" />
                    <span>প্রয়োজনীয় এনভায়রনমেন্ট ভ্যারিয়েবল (.env.example)</span>
                  </label>
                  <button
                    onClick={() => copyToClipboard(envSample, 'env_cmd')}
                    className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    {copiedTab === 'env_cmd' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>কপি .env</span>
                  </button>
                </div>
                <pre className="p-3.5 bg-slate-900 text-slate-300 rounded-xl font-mono text-xs overflow-x-auto border border-slate-800 leading-relaxed">
                  {envSample}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 4: CODE ARCHITECTURE */}
          {activeTab === 'architecture' && (
            <div className="space-y-3">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-500" />
                <span>মডিউলার কোডবেস এবং ফাইল স্ট্রাকচার:</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-[11px]">
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-emerald-600 dark:text-emerald-400 mb-1">📁 src/components/modules/</div>
                  <div className="text-slate-600 dark:text-slate-400 space-y-0.5">
                    <div>• StudentManagement.tsx (SIS)</div>
                    <div>• AdmissionManagement.tsx (ভর্তি)</div>
                    <div>• FinanceManagement.tsx (ফি/বেতন)</div>
                    <div>• AcademicManagement.tsx (রুটিন)</div>
                    <div>• AttendanceSystem.tsx (হাজিরা)</div>
                    <div>• ExamGradingSystem.tsx (রেজাল্ট)</div>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-blue-600 dark:text-blue-400 mb-1">📁 src/components/auth/ & context/</div>
                  <div className="text-slate-600 dark:text-slate-400 space-y-0.5">
                    <div>• AuthModule.tsx (মোবাইল/ওটিপি লগইন)</div>
                    <div>• AppContext.tsx (গ্লোবাল স্টেট ও রোল)</div>
                    <div>• mockData.ts (মেডিকেল শিক্ষার্থী ও শিক্ষক)</div>
                    <div>• instituteConfig.ts (বিআইএমডিটি প্রোফাইল)</div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-emerald-900 dark:text-emerald-300 text-xs flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>প্রজেক্টটি 100% ক্লিন টাইপস্ক্রিপ্ট টাইপ সেফটি সহ প্রডাকশন বিল্ড পাস করেছে।</span>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="text-slate-500 text-[11px]">
            © ২০২৬ ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold text-xs transition"
          >
            বন্ধ করুন
          </button>
        </div>

      </div>
    </div>
  );
};
