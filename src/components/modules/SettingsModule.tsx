import React, { useState, useEffect } from "react";
import {
  Settings,
  Building2,
  Printer,
  Calendar,
  DollarSign,
  Download,
  Save,
  CheckCircle2,
  Upload,
  Trash2,
  Sparkles,
  Sliders,
  ShieldCheck,
  Eye,
  Terminal,
  Copy,
  Check,
  RotateCcw,
  Clock,
  Layers,
  FileText,
  BadgeCheck,
  Info
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  getDynamicInstituteSettings,
  saveDynamicInstituteSettings,
  useDynamicInstituteSettings,
  DEFAULT_DYNAMIC_SETTINGS,
  DynamicInstituteSettings
} from "../../utils/instituteSettings";
import { OneClickProjectDownloader } from "../common/OneClickProjectDownloader";
import { WindowsDownloadCenter } from "../common/WindowsDownloadCenter";

interface SettingsModuleProps {
  onOpenDownloadModal?: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ onOpenDownloadModal }) => {
  const { branch, setBranch, academicYear, setAcademicYear, showToast } = useApp();

  // সক্রিয় সাব-ট্যাব স্টেট (Capture 30)
  const [activeTab, setActiveTab] = useState<"branding" | "print_config" | "session_currency" | "download_center">("branding");

  // লাইভ সেটিংস স্টেট
  const currentSettings = useDynamicInstituteSettings();
  const [formData, setFormData] = useState<DynamicInstituteSettings>(getDynamicInstituteSettings);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // সিঙ্ক সেটিংস যখন অন্য উইন্ডো বা ইভেন্ট থেকে পরিবর্তিত হয়
  useEffect(() => {
    setFormData(currentSettings);
  }, [currentSettings]);

  // লোগো আপলোড হ্যান্ডলার (Base64)
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast("সতর্কতা", "লোগো সাইজ ২ মেগাবাইটের কম হতে হবে", "warning");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = (reader.result as string) || "";
        setFormData((prev) => ({ ...prev, logoUrl: result }));
        showToast("লোগো লোড হয়েছে", "প্রিভিউ দেখে সংরক্ষণ করুন", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setFormData((prev) => ({ ...prev, logoUrl: "" }));
    showToast("লোগো অপসারিত", "পরিবর্তন স্থায়ী করতে সংরক্ষণ করুন", "info");
  };

  // সেটিংস সংরক্ষণ হ্যান্ডলার
  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    saveDynamicInstituteSettings(formData);
    
    // সিঙ্ক গ্লোবাল একাডেমিক ইয়ার যদি পরিবর্তিত হয়
    if (formData.academicSession && formData.academicSession !== academicYear) {
      setAcademicYear(formData.academicSession);
    }

    setSavedSuccess(true);
    showToast("সিস্টেম সেটিংস সংরক্ষিত", "প্রতিষ্ঠানের তথ্য ও কনফিগারেশন সিস্টেমজুড়ে লাইভ আপডেট হয়েছে", "success");
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  // ডিফল্ট মান পুনরুদ্ধার
  const handleResetToDefaults = () => {
    if (window.confirm("আপনি কি নিশ্চিত যে সকল প্রাতিষ্ঠানিক সেটিংস ফ্যাক্টরি ডিফল্টে ফিরিয়ে নিতে চান?")) {
      setFormData(DEFAULT_DYNAMIC_SETTINGS);
      saveDynamicInstituteSettings(DEFAULT_DYNAMIC_SETTINGS);
      showToast("রিসেট সম্পন্ন", "সকল সেটিংস ডিফল্ট মানে প্রতিস্থাপিত হয়েছে", "info");
    }
  };

  const terminalGuide = `# টার্মিনালে রান করুন:
npm install
npm run dev

# পোর্ট ৩০০০-এ লাইভ অ্যাপ লোড হবে:
http://localhost:3000`;

  const copyCode = () => {
    navigator.clipboard.writeText(terminalGuide);
    setCopiedCode(true);
    showToast("কপি সম্পন্ন", "টার্মিনাল কমান্ড কপি হয়েছে", "success");
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 font-sans pb-12">
      {/* শীর্ষ হেডার ও সংস্করণ পরিচিতি (Capture 30) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-teal-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shadow-xs">
            <Settings className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                সিস্টেম সেটিংস ও কনফিগারেশন
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-bold font-mono">
                Capture 30 • স্থিতিশীল
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {formData.instituteNameBn} — প্রাতিষ্ঠানিক ব্র্যান্ডিং, প্রিন্ট লেটারহেড, শিক্ষাবর্ষ ও মুদ্রা কনফিগারেশন
            </p>
          </div>
        </div>

        {/* হেডার দ্রুত অ্যাকশন বাটনসমূহ */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 transition cursor-pointer"
            title="ডিফল্ট সেটিংসে ফিরিয়ে নিন"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ডিফল্ট রিসেট</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition active:scale-95 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>সংরক্ষণ করুন</span>
          </button>

          <button
            type="button"
            onClick={onOpenDownloadModal}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>সফটওয়্যার ডাউনলোড</span>
          </button>
        </div>
      </div>

      {/* সফলতার নোটিফিকেশন ব্যানার */}
      {savedSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 rounded-2xl flex items-center justify-between text-xs font-bold animate-in fade-in slide-in-from-top-2 duration-200 shadow-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <p className="font-bold">সিস্টেম সেটিংস সফলভাবে সংরক্ষিত ও লাইভ সিংক্রোনাইজড হয়েছে!</p>
              <p className="text-[11px] font-normal text-emerald-700 dark:text-emerald-300">
                সকল শিক্ষার্থী লেজার, মানি রিসিট, ইনভয়েস ও স্টোর ইনভেনটরি রিয়েলটাইমে এই কনফিগারেশন গ্রহণ করেছে।
              </p>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded font-mono">
            UPDATED
          </span>
        </div>
      )}

      {/* মূল ৩টি সাব-ট্যাব নেভিগেশন (Capture 30 Specification) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          {
            id: "branding" as const,
            label: "প্রাতিষ্ঠানিক পরিচিতি ও ব্র্যান্ডিং",
            subtitle: "নাম, লোগো, ক্যাম্পাস ঠিকানা ও যোগাযোগ",
            icon: Building2,
            badge: "মূল"
          },
          {
            id: "print_config" as const,
            label: "প্রিন্ট ও ডকুমেন্ট কনফিগারেশন",
            subtitle: "প্যাডিং, লোগো টগল ও জিরো ওয়াটারমার্ক",
            icon: Printer,
            badge: "জিরো ওয়াটারমার্ক"
          },
          {
            id: "session_currency" as const,
            label: "একাডেমিক সেশন ও মুদ্রা",
            subtitle: "শিক্ষাবর্ষ 2026-2027, মুদ্রা প্রতীক ৳ ও তারিখ",
            icon: Calendar,
            badge: "2026-2027"
          },
          {
            id: "download_center" as const,
            label: "সফটওয়্যার ডাউনলোড ও গাইড",
            subtitle: "সোর্স কোড জিপ ও লোকাল রান গাইড",
            icon: Download,
            badge: "সোর্স কোড"
          }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                isActive
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/20"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-indigo-500"}`} />
              <div className="text-left">
                <span className="block leading-tight">{tab.label}</span>
              </div>
              {tab.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                    isActive
                      ? "bg-indigo-700 text-indigo-100 border border-indigo-400/40"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          TAB 1: প্রাতিষ্ঠানিক পরিচিতি ও ব্র্যান্ডিং (Capture 30 - Tab 1)
          ========================================================================= */}
      {activeTab === "branding" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* বাম কলাম: এডিট ফর্ম */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-200 dark:border-indigo-800/40">
                  <Building2 size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    প্রতিষ্ঠানের প্রাতিষ্ঠানিক প্রোফাইল
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    এখানে সংরক্ষিত তথ্য সকল মানি রিসিট, আইডি কার্ড ও সার্টিফিকেটে লাইভ প্রতিফলিত হবে।
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {/* ১. প্রতিষ্ঠানের নাম (বাংলায়) */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  প্রতিষ্ঠানের পূর্ণ নাম (বাংলায়) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.instituteNameBn}
                  onChange={(e) => setFormData({ ...formData, instituteNameBn: e.target.value })}
                  placeholder="যেমন: ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  সকল রসিদ ও নথির মূল বাংলা শিরোনামে ব্যবহৃত হবে।
                </span>
              </div>

              {/* ২. Institute Name (English) */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Institute Name (English Capitalized) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.instituteNameEn}
                  onChange={(e) => setFormData({ ...formData, instituteNameEn: e.target.value })}
                  placeholder="e.g. BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 font-semibold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition uppercase"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  অফিসিয়াল ইংরেজি প্যাড ও মানি রিসিট হেডার সাবটাইটেল।
                </span>
              </div>

              {/* ৩. লোগো আপলোড ও ম্যানেজমেন্ট */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-3">
                <label className="block font-bold text-slate-700 dark:text-slate-300">
                  প্রতিষ্ঠানের অফিশিয়াল লোগো (Logo Upload & Live Preview)
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* লোগো প্রিভিউ বক্স */}
                  <div className="w-20 h-20 rounded-2xl bg-white dark:bg-slate-900 border-2 border-dashed border-indigo-300 dark:border-indigo-700/60 p-1 flex items-center justify-center shrink-0 shadow-xs relative overflow-hidden group">
                    {formData.logoUrl ? (
                      <img
                        src={formData.logoUrl}
                        alt="Institute Logo"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="text-center p-1">
                        <Building2 className="w-8 h-8 mx-auto text-slate-400" />
                        <span className="text-[9px] text-slate-400 block mt-0.5">ডিফল্ট এমব্লেম</span>
                      </div>
                    )}
                  </div>

                  {/* আপলোড ও ডিলিট বাটন */}
                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 font-bold rounded-lg border border-indigo-200 dark:border-indigo-800 cursor-pointer transition text-xs shadow-xs">
                        <Upload size={14} />
                        <span>নতুন লোগো আপলোড করুন</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>

                      {formData.logoUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveLogo}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-600 dark:text-rose-400 font-bold rounded-lg border border-rose-200 dark:border-rose-800 cursor-pointer transition text-xs"
                        >
                          <Trash2 size={14} />
                          <span>লোগো মুছুন</span>
                        </button>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      অনুমোদিত ফরম্যাট: PNG বা SVG (ট্রান্সপারেন্ট ব্যাকগ্রাউন্ড সহ)। সর্বোচ্চ ফাইল সাইজ: 2MB।
                    </p>
                  </div>
                </div>
              </div>

              {/* ৪. ক্যাম্পাসের ঠিকানা */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ক্যাম্পাসের পূর্ণ ঠিকানা (Campus Address) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="যেমন: লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              {/* ৫ ও ৬. মোবাইল ও অফিসিয়াল ইমেইল */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    অফিসিয়াল মোবাইল / হেল্পলাইন <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="01333-365590"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 font-mono font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    অফিসিয়াল ইমেইল (Official Email) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="info@bimdt.edu.bd"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  />
                </div>
              </div>

              {/* সাবমিট বাটন */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  * পরিবর্তন সংরক্ষণের পর সমস্ত খোলা উইন্ডো লাইভ আপডেট হবে।
                </span>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-600/25 transition cursor-pointer text-xs active:scale-95"
                >
                  <Save size={15} />
                  <span>সংরক্ষণ ও লাইভ আপডেট</span>
                </button>
              </div>
            </form>
          </div>

          {/* ডান কলাম: লাইভ প্রিভিউ কার্ড (Live Header Preview) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-500" />
                  <span className="font-bold text-xs text-slate-900 dark:text-white">
                    অফিশিয়াল প্যাড ও রসিদ হেডার (লাইভ প্রিভিউ)
                  </span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20 font-mono">
                  LIVE
                </span>
              </div>

              {/* ডকুমেন্টের বাস্তবসম্মত প্যাড হেডার রেপ্লিকা */}
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-inner space-y-3">
                <div className="flex items-center gap-3.5 border-b border-slate-200 dark:border-slate-800 pb-3">
                  {/* লোগো */}
                  <div className="w-14 h-14 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1 flex items-center justify-center shrink-0 shadow-xs">
                    {formData.logoUrl ? (
                      <img
                        src={formData.logoUrl}
                        alt="Logo Preview"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Building2 className="w-8 h-8 text-indigo-500" />
                    )}
                  </div>

                  {/* টেক্সট তথ্য */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-black text-sm text-slate-900 dark:text-white leading-tight">
                      {formData.instituteNameBn}
                    </h4>
                    <p className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide leading-tight mt-0.5">
                      {formData.instituteNameEn}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-2">
                      <span>📍 {formData.address}</span>
                      <span>📞 {formData.mobile}</span>
                    </p>
                    <p className="text-[9px] text-slate-400 font-mono">
                      ✉️ {formData.email} | www.bimdt.edu.bd
                    </p>
                  </div>
                </div>

                {/* ডামি রসিদ বডি */}
                <div className="text-[10px] space-y-1.5 text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between font-mono bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span>ভাউচার নং: BIMDT-2026-REC-001</span>
                    <span>সেশন: {formData.academicSession}</span>
                  </div>
                  <div className="flex justify-between px-1">
                    <span>শিক্ষার্থী: আদিবা সুলতানা (STU-2026-L002)</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      পরিশোধিত: {formData.currencySymbol} ২৫,০০০
                    </span>
                  </div>
                </div>
              </div>

              {/* সিস্টেম তথ্য ব্যাজ */}
              <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/30 rounded-xl border border-indigo-100 dark:border-indigo-900/50 text-[11px] space-y-1 text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1.5 font-bold text-indigo-700 dark:text-indigo-300">
                  <BadgeCheck size={14} />
                  <span>স্বয়ংক্রিয় ব্রডকাস্ট আর্কিটেকচার</span>
                </div>
                <p className="text-[10px] leading-relaxed">
                  এখানে কোনো তথ্য পরিবর্তন হলে ব্রাউজারের <code className="font-mono text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-900 px-1 py-0.5 rounded">bimdt_institute_settings</code> কি-তে সংরক্ষিত হবে এবং সকল খোলা ট্যাবে কোনো রিলোড ছাড়াই তাৎক্ষণিক পরিবর্তন কার্যকর হবে।
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: প্রিন্ট ও ডকুমেন্ট কনফিগারেশন (Capture 30 - Tab 2)
          ========================================================================= */}
      {activeTab === "print_config" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* বাম কলাম: প্রিন্ট কনফিগারেশন কন্ট্রোলস */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-200 dark:border-emerald-800/40">
                  <Printer size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    প্রিন্ট ও ডকুমেন্ট লেটারহেড কনফিগারেশন
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    A4 প্রিন্ট, মানি রিসিট, পরীক্ষার মার্কশিট ও ভাউচার লেআউট কনফিগার করুন
                  </p>
                </div>
              </div>
            </div>

            {/* ১. লেটারহেড প্যাডিং / মার্জিন কনফিগারেশন */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <label className="font-bold text-xs text-slate-800 dark:text-slate-200">
                    লেটারহেড প্যাডিং / মার্জিন (Letterhead Padding):
                  </label>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    A4 পৃষ্ঠার শীর্ষ ও প্রান্তের মার্জিন মিলিমিটারে নির্ধারণ করুন
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-mono font-bold text-xs rounded-lg border border-indigo-200 dark:border-indigo-800">
                  {formData.letterheadPaddingMm} mm
                </span>
              </div>

              {/* প্রিসেট বাটনসমূহ */}
              <div className="flex flex-wrap items-center gap-2">
                {[6, 8, 10, 12, 15].map((mm) => (
                  <button
                    key={mm}
                    type="button"
                    onClick={() => setFormData({ ...formData, letterheadPaddingMm: mm })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                      formData.letterheadPaddingMm === mm
                        ? "bg-indigo-600 text-white border-indigo-500 shadow-xs"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {mm} mm {mm === 8 ? "(স্ট্যান্ডার্ড)" : ""}
                  </button>
                ))}
              </div>

              <input
                type="range"
                min="4"
                max="25"
                step="1"
                value={formData.letterheadPaddingMm}
                onChange={(e) => setFormData({ ...formData, letterheadPaddingMm: Number(e.target.value) })}
                className="w-full accent-indigo-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
              />
            </div>

            {/* ২. হেডারে লোগো প্রদর্শন টগল */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">
                  হেডারে লোগো প্রদর্শন (Header Logo Display Toggle)
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                  প্রিন্ট ও অফিশিয়াল নথির শীর্ষ হেডারে প্রতিষ্ঠানের লোগো দৃশ্যমান থাকবে কি না
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.showHeaderLogo}
                  onChange={(e) => setFormData({ ...formData, showHeaderLogo: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                <span className="ml-2 text-xs font-bold font-mono text-slate-700 dark:text-slate-300">
                  {formData.showHeaderLogo ? "চালু" : "বন্ধ"}
                </span>
              </label>
            </div>

            {/* ৩. জিরো ব্যাকগ্রাউন্ড ওয়াটারমার্ক নীতি (Strict Zero Background Logo Watermark Rule) */}
            <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/60 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h4 className="font-bold text-xs text-emerald-900 dark:text-emerald-200">
                    জিরো ব্যাকগ্রাউন্ড ওয়াটারমার্ক নীতি (Zero Background Logo Watermark Rule)
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white font-mono text-[10px] font-bold">
                  বাধ্যতামূলক সক্রিয়
                </span>
              </div>
              <p className="text-[11px] text-emerald-800 dark:text-emerald-300 leading-relaxed">
                ডকুমেন্টের ব্যাকগ্রাউন্ডে কোনো অপাসিটি বা অস্পষ্ট ওয়াটারমার্ক লোগো থাকবে না। পৃষ্ঠার ব্যাকগ্রাউন্ড ১০০% পরিষ্কার ও সাদা থাকবে, যাতে প্রিন্ট ও ফটোকপির সময় লেখা অস্পষ্ট না হয় এবং প্রতিটি শব্দ সুস্পষ্টভাবে পাঠযোগ্য থাকে।
              </p>
            </div>

            {/* সংরক্ষণ বাটন */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => handleSave()}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md transition cursor-pointer text-xs"
              >
                <Save size={15} />
                <span>প্রিন্ট কনফিগারেশন সংরক্ষণ করুন</span>
              </button>
            </div>
          </div>

          {/* ডান কলাম: A4 প্রিন্ট লেআউট প্রিভিউ */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span className="font-bold text-xs text-slate-900 dark:text-white">
                  A4 প্রিন্ট লেআউট সিমুলেশন
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                মার্জিন: {formData.letterheadPaddingMm}mm
              </span>
            </div>

            {/* A4 পেইজ সিমুলেশন বক্স */}
            <div
              className="bg-white text-slate-900 rounded-xl border border-slate-300 shadow-md p-4 space-y-3 text-[10px] min-h-[300px]"
              style={{ padding: `${Math.max(formData.letterheadPaddingMm * 1.5, 8)}px` }}
            >
              {/* লেটারহেড হেডার */}
              <div className="flex items-center justify-between border-b-2 border-slate-800 pb-2">
                {formData.showHeaderLogo && (
                  <div className="w-10 h-10 border border-slate-300 rounded p-0.5 flex items-center justify-center shrink-0">
                    {formData.logoUrl ? (
                      <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <Building2 className="w-6 h-6 text-slate-600" />
                    )}
                  </div>
                )}
                <div className="text-center flex-1">
                  <h5 className="font-black text-xs text-slate-950 uppercase">{formData.instituteNameBn}</h5>
                  <p className="text-[9px] font-mono text-slate-600 uppercase font-semibold">{formData.instituteNameEn}</p>
                  <p className="text-[8px] text-slate-500 mt-0.5">{formData.address} | হেল্পলাইন: {formData.mobile}</p>
                </div>
                <div className="w-10 text-right">
                  <span className="text-[7px] font-mono border border-slate-400 px-1 py-0.5 rounded">ORIGINAL</span>
                </div>
              </div>

              {/* ওয়াটারমার্কহীন পিওর হোয়াইট বডি */}
              <div className="space-y-2 py-2">
                <div className="bg-slate-100 p-1.5 rounded flex justify-between font-mono text-[9px] font-bold">
                  <span>ডকুমেন্ট: অফিসিয়াল একাডেমিক ট্রান্সক্রিপ্ট ও ভাউচার</span>
                  <span>সেশন: {formData.academicSession}</span>
                </div>
                <p className="text-[9px] text-slate-600 leading-relaxed">
                  জিরো ওয়াটারমার্ক নীতি প্রযোজ্য থাকায় পৃষ্ঠার কেন্দ্রে কোনো অস্পষ্ট জলছাপ নেই। সকল বিবরণী ১০০% কালিতে পরিষ্কারভাবে পঠিতব্য।
                </p>
                <div className="border border-dashed border-slate-300 p-2 rounded text-[8px] space-y-1">
                  <div className="flex justify-between">
                    <span>১. সেমিস্টার ও ল্যাব ফি</span>
                    <span className="font-mono font-bold">{formData.currencySymbol} ১৫,০০০</span>
                  </div>
                  <div className="flex justify-between">
                    <span>২. কারিকুলাম ও সিলেবাস ফি</span>
                    <span className="font-mono font-bold">{formData.currencySymbol} ৩,৫০০</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-slate-300 pt-1">
                    <span>মোট সংগৃহীত:</span>
                    <span className="font-mono">{formData.currencySymbol} ১৮,৫০০</span>
                  </div>
                </div>
              </div>

              {/* ফুটার সিগনেচার এরিয়া */}
              <div className="pt-6 flex justify-between text-[8px] text-slate-600 border-t border-slate-200">
                <div className="text-center">
                  <div className="w-20 border-b border-slate-400 mb-0.5"></div>
                  <span>ক্যাশিয়ার স্বাক্ষর</span>
                </div>
                <div className="text-center">
                  <div className="w-24 border-b border-slate-400 mb-0.5"></div>
                  <span>প্রধান প্রশাসনিক কর্মকর্তা</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: একাডেমিক সেশন ও মুদ্রা (Capture 30 - Tab 3)
          ========================================================================= */}
      {activeTab === "session_currency" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* বাম কলাম: একাডেমিক সেশন ও মুদ্রা কন্ট্রোলস */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-200 dark:border-amber-800/40">
                  <Calendar size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    একাডেমিক সেশন, মুদ্রা ও তারিখ কনফিগারেশন
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    চলমান শিক্ষাবর্ষ, টাকার প্রতীক (৳) এবং তারিখ প্রদর্শন শৈলী নির্ধারণ করুন
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-5 text-xs">
              {/* ১. বর্তমান একাডেমিক সেশন / শিক্ষাবর্ষ */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  বর্তমান একাডেমিক সেশন (Current Academic Session) <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={formData.academicSession}
                    onChange={(e) => setFormData({ ...formData, academicSession: e.target.value })}
                    placeholder="2026-2027"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 font-mono font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  />
                  <select
                    onChange={(e) => {
                      if (e.target.value) setFormData({ ...formData, academicSession: e.target.value });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <option value="">দ্রুত নির্বাচন...</option>
                    <option value="2026-2027">2026-2027 (চলমান)</option>
                    <option value="2025-2026">2025-2026 (পূর্ববর্তী)</option>
                    <option value="2027-2028">2027-2028 (ভর্তি)</option>
                    <option value="2024-2025">2024-2025 (আর্কাইভ)</option>
                  </select>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  সকল নতুন শিক্ষার্থী ভর্তি ও ইনভয়েস জেনারেশনে এই শিক্ষাবর্ষ স্বয়ংক্রিয়ভাবে ব্যবহৃত হবে।
                </span>
              </div>

              {/* ২. মুদ্রা প্রতীক */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  মুদ্রা প্রতীক (Currency Symbol) <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {[
                    { symbol: "৳", label: "৳ (টাকা - ডিফল্ট)" },
                    { symbol: "BDT", label: "BDT (ব্যাংকিং কোড)" },
                    { symbol: "$", label: "$ (USD)" },
                    { symbol: "€", label: "€ (Euro)" }
                  ].map((cur) => (
                    <button
                      key={cur.symbol}
                      type="button"
                      onClick={() => setFormData({ ...formData, currencySymbol: cur.symbol })}
                      className={`px-4 py-2 rounded-xl font-bold text-xs transition cursor-pointer border ${
                        formData.currencySymbol === cur.symbol
                          ? "bg-indigo-600 text-white border-indigo-500 shadow-xs"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {cur.label}
                    </button>
                  ))}
                  <input
                    type="text"
                    value={formData.currencySymbol}
                    onChange={(e) => setFormData({ ...formData, currencySymbol: e.target.value })}
                    placeholder="কাস্টম প্রতীক"
                    className="w-24 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 font-bold text-center text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  মানি রিসিট, মোট পাওনা, আদায় ও হিসাব বিবরণীতে প্রদর্শিত মুদ্রা।
                </span>
              </div>

              {/* ৩. তারিখ ফরম্যাট */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  তারিখ প্রদর্শনের ফরম্যাট (Date Format) <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { format: "DD-MM-YYYY", sample: "১৮-১০-২০২৬ (ডিফল্ট)" },
                    { format: "YYYY-MM-DD", sample: "2026-10-18 (ISO)" },
                    { format: "DD/MM/YYYY", sample: "18/10/2026 (স্ল্যাশ)" }
                  ].map((df) => (
                    <button
                      key={df.format}
                      type="button"
                      onClick={() => setFormData({ ...formData, dateFormat: df.format })}
                      className={`p-2.5 rounded-xl text-left transition cursor-pointer border ${
                        formData.dateFormat === df.format
                          ? "bg-indigo-600 text-white border-indigo-500 shadow-xs"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className="font-mono font-bold block text-xs">{df.format}</span>
                      <span className={`text-[10px] ${formData.dateFormat === df.format ? "text-indigo-200" : "text-slate-400"}`}>
                        {df.sample}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* সাবমিট বাটন */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md transition cursor-pointer text-xs"
                >
                  <Save size={15} />
                  <span>সেশন ও মুদ্রা কনফিগারেশন সংরক্ষণ</span>
                </button>
              </div>
            </form>
          </div>

          {/* ডান কলাম: লাইভ আর্থিক প্রিভিউ কার্ড */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                <span className="font-bold text-xs text-slate-900 dark:text-white">
                  আর্থিক লেজার ও মুদ্রা ডেমো (Live Format Demo)
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                {formData.currencySymbol}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">চলমান শিক্ষাবর্ষ:</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800">
                  {formData.academicSession}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">তারিখ ফরম্যাট টেস্ট:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {formData.dateFormat === "YYYY-MM-DD" ? "2026-10-18" : formData.dateFormat === "DD/MM/YYYY" ? "18/10/2026" : "18-10-2026"}
                </span>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  নমুনা মানি রিসিট ক্যালকুলেশন:
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-semibold">আদায়কৃত ফি:</span>
                    <span className="font-mono font-black text-sm text-emerald-700 dark:text-emerald-300">
                      {formData.currencySymbol} ২৫,০০০
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-500 block font-semibold">অবশিষ্ট বকেয়া:</span>
                    <span className="font-mono font-black text-sm text-slate-700 dark:text-slate-300">
                      {formData.currencySymbol} ০
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-50/60 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800/50 text-[11px] text-amber-900 dark:text-amber-200 space-y-1">
              <span className="font-bold flex items-center gap-1.5">
                <Info size={14} /> স্বয়ংক্রিয় সিঙ্ক তথ্য
              </span>
              <p className="text-[10px] text-amber-800 dark:text-amber-300">
                এই সেশন পরিবর্তন করার সাথে সাথে ন্যাভবারের শীর্ষে থাকা শিক্ষাবর্ষ ও ফি কালেকশন মডিউলের ড্রপডাউন তাৎক্ষণিকভাবে সিংক্রোনাইজড হয়ে যাবে।
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 4: সফটওয়্যার ডাউনলোড ও গাইড (Preserved Software Download Center)
          ========================================================================= */}
      {activeTab === "download_center" && (
        <div className="space-y-6">
          <WindowsDownloadCenter />
          <div className="p-5 bg-gradient-to-r from-emerald-950/80 via-slate-900 to-teal-950/80 text-white rounded-2xl border border-emerald-800/40 relative overflow-hidden shadow-xl">
            <div className="relative z-10 max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>প্রডাকশন রেডি সফটওয়্যার প্যাকেজ</span>
              </div>
              <h2 className="text-xl font-black">
                সকল ফাইল ও কোডিং সহ সম্পূর্ণ ইআরপি সিস্টেম
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                এই সফটওয়্যারটি তৈরি করা হয়েছে আধুনিক React 19, TypeScript, Tailwind CSS, Lucide Icons এবং Node.js আর্কিটেকচারে। যেকোনো পিসিতে এটি এক ক্লিকে অফলাইনে বা নিজস্ব ক্লাউড সার্ভারে চালানো সম্ভব।
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <OneClickProjectDownloader />
                <button
                  onClick={onOpenDownloadModal}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-md transition flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>ডাউনলোড ডায়ালগ খুলুন</span>
                </button>
                <button
                  onClick={copyCode}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs border border-white/20 transition flex items-center gap-2 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>টার্মিনাল রান কমান্ড কপি করুন</span>
                </button>
              </div>
            </div>
          </div>

          {/* টার্মিনাল গাইড বক্স */}
          <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-slate-200 font-mono">Run in Terminal / Command Prompt</span>
              </div>
              <button
                onClick={copyCode}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? "কপি হয়েছে" : "কোড কপি করুন"}</span>
              </button>
            </div>
            <pre className="text-xs text-emerald-400 font-mono bg-slate-950 p-3.5 rounded-xl overflow-x-auto leading-relaxed border border-slate-800">
              {terminalGuide}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
export default SettingsModule;
