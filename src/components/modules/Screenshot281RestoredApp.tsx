import React, { useState } from "react";
import {
  Database,
  Search,
  Download,
  Plus,
  RefreshCw,
  FileCode,
  FileJson,
  UploadCloud,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Users,
  BookOpen,
  CreditCard,
  Boxes,
  Bell,
  Sliders,
  ShieldCheck,
  History,
  HardDrive,
  LogOut,
  ChevronRight,
  Sparkles,
  LayoutGrid,
  X
} from "lucide-react";
import { applyPreResetSnapshot, BIMDT_PRE_RESET_SNAPSHOT } from "../../data/preResetSnapshotData";
import { executeCompleteErpFactoryReset } from "./CentralErpResetEngine";

export default function Screenshot281RestoredApp() {
  // সক্রিয় ট্যাব ও ভিউ স্টেট [Screenshot 281]
  const [activeConsoleTab, setActiveConsoleTab] = useState<"direct" | "advanced">("direct");
  const [activeModule, setActiveModule] = useState<string>("database_backup");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [lastBackupTime, setLastBackupTime] = useState<string>(() => {
    return localStorage.getItem("sqlite_last_backup_time") || "আজ, 17-10-2026";
  });
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetConfirmWord, setResetConfirmWord] = useState("");

  // ব্রাউজারে সরাসরি ডাউনলোড হেল্পার
  const triggerDownload = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ১. JSON Snapshot Backup ডাউনলোড
  const handleJsonBackup = () => {
    try {
      const fullSnapshot = {
        meta: {
          app: "BIMDT ইআরপি — একাডেমিক ও অর্থ প্রশাসন",
          campus: "লক্ষ্মীপুর মূল ক্যাম্পাস (ভৈরব)",
          academicYear: "2026-2027",
          date: "17-10-2026",
          user: "ডা. মোস্তাফিজুর রহমান (01333-365590)",
          total_courses: 18
        },
        database_tables: {} as Record<string, any>
      };

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          try {
            fullSnapshot.database_tables[key] = JSON.parse(localStorage.getItem(key) || "");
          } catch {
            fullSnapshot.database_tables[key] = localStorage.getItem(key);
          }
        }
      }

      triggerDownload(
        JSON.stringify(fullSnapshot, null, 2),
        "BIMDT_ERP_Pre_Reset_Full_Backup_17_10_2026.json",
        "application/json;charset=utf-8"
      );

      const timestamp = "আজ, 17-10-2026";
      setLastBackupTime(timestamp);
      localStorage.setItem("sqlite_last_backup_time", timestamp);
      setStatusMessage("✓ JSON ব্যাকআপ সফলভাবে ডাউনলোড হয়েছে!");
    } catch {
      setStatusMessage("ব্যাকআপ ডাউনলোডে সমস্যা হয়েছে!");
    }
  };

  // ২. SQL Dump ডাউনলোড
  const handleSqlDump = () => {
    try {
      let sqlDump = `-- ========================================================\n`;
      sqlDump += `-- BIMDT ERP Relational SQLite Dump [Screenshot 281]\n`;
      sqlDump += `-- Date: 17-10-2026\n`;
      sqlDump += `-- Admin: ডা. মোস্তাফিজুর রহমান\n`;
      sqlDump += `-- ========================================================\n\n`;
      sqlDump += `PRAGMA foreign_keys = OFF;\nBEGIN TRANSACTION;\n\n`;

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        const raw = localStorage.getItem(key);
        if (!raw) continue;

        const tableName = key.replace(/[^a-zA-Z0-9_]/g, "_");
        sqlDump += `CREATE TABLE IF NOT EXISTS "${tableName}" ("key" TEXT PRIMARY KEY, "data" TEXT);\n`;
        const sanitized = raw.replace(/'/g, "''");
        sqlDump += `INSERT OR REPLACE INTO "${tableName}" VALUES ('root', '${sanitized}');\n\n`;
      }

      sqlDump += `COMMIT;\n`;

      triggerDownload(
        sqlDump,
        "BIMDT_ERP_Pre_Reset_Full_Database_Dump_17_10_2026.sql",
        "text/plain;charset=utf-8"
      );

      const timestamp = "আজ, 17-10-2026";
      setLastBackupTime(timestamp);
      localStorage.setItem("sqlite_last_backup_time", timestamp);
      setStatusMessage("✓ SQLite .SQL Dump সফলভাবে ডাউনলোড হয়েছে!");
    } catch {
      setStatusMessage("SQL স্ক্রিপ্ট ডাউনলোডে সমস্যা হয়েছে!");
    }
  };

  // ৩. লোড মাস্টার স্ন্যাপশট
  const handleLoadMasterSnapshot = () => {
    applyPreResetSnapshot(true);
    setStatusMessage("✓ মূল মাস্টার ডেমো স্ন্যাপশট সিস্টেমে লোড করা হয়েছে।");
  };

  // ৪. Reset to Factory State বাটন
  const handleConfirmReset = () => {
    if (resetConfirmWord.trim().toUpperCase() !== "RESET") {
      alert("নিশ্চিত করতে অনুগ্রহ করে সঠিক বানানে 'RESET' লিখুন।");
      return;
    }
    const success = executeCompleteErpFactoryReset();
    if (success) {
      setIsResetModalOpen(false);
      setResetConfirmWord("");
      setStatusMessage("✓ সিস্টেম ফ্যাক্টরি ইনিশিয়াল স্টেটে সফলভাবে প্রস্তুত করা হয়েছে।");
    }
  };

  return (
    <div className="flex h-screen bg-[#080d1a] font-sans text-slate-100 overflow-hidden select-none">
      
      {/* =========================================================================
          ১. বামপাশের পূর্ণাঙ্গ ডার্ক সাইডবার [Screenshot 281]
      ========================================================================= */}
      <aside className="w-64 bg-[#0a1021] border-r border-slate-800/80 flex flex-col justify-between p-3 shrink-0 overflow-y-auto">
        <div className="space-y-4">
          
          {/* লোগো ও হেডার [Screenshot 281] */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-teal-600/30 border border-teal-500/40 flex items-center justify-center text-teal-400">
                <LayoutGrid size={18} />
              </div>
              <div>
                <h1 className="text-sm font-black text-white">BIMDT ইআরপি</h1>
                <span className="text-[10px] text-teal-400 font-bold">একাডেমিক ও অর্থ প্রশাসন</span>
              </div>
            </div>
            <span className="text-[10px] bg-teal-950/80 text-teal-300 border border-teal-700/60 px-2 py-0.5 rounded-full font-bold">
              ডায়নামিক
            </span>
          </div>

          {/* সাইডবার মেন্যু আইটেম [Screenshot 281] */}
          <nav className="space-y-1 text-xs">
            
            <div className="pt-1">
              <span className="text-[10px] font-bold text-slate-400 px-2.5 block mb-1">ফি ও অর্থ ব্যবস্থাপনা</span>
              <button
                onClick={() => setActiveModule("fees")}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold transition ${
                  activeModule === "fees"
                    ? "bg-[#3b2beb] text-white shadow-md shadow-indigo-900/40"
                    : "text-slate-300 hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <CreditCard size={14} className="text-slate-400" />
                  <span>ফি কালেকশন (মাল্টি-ফি)</span>
                </div>
                <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded font-mono">মাল্টি-ফি</span>
              </button>

              <button
                onClick={() => setActiveModule("audit")}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold transition ${
                  activeModule === "audit"
                    ? "bg-[#3b2beb] text-white shadow-md shadow-indigo-900/40"
                    : "text-slate-300 hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileCode size={14} className="text-slate-400" />
                  <span>আয়-ব্যয় অডিট...</span>
                </div>
                <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded font-mono">মাসিক/বাৎসরিক</span>
              </button>
            </div>

            <div className="pt-2">
              <span className="text-[10px] font-bold text-slate-400 px-2.5 block mb-1">কর্মকর্তা ও এইচআর ব্যবস্থাপনা</span>
              <button
                onClick={() => setActiveModule("leave")}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold text-slate-300 hover:bg-slate-800/60 transition"
              >
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-slate-400" />
                  <span>ছুটি ও শৃঙ্খলাভঙ্গ ব্য...</span>
                </div>
                <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded font-mono">কোটা ও শাস্তি</span>
              </button>

              <button
                onClick={() => setActiveModule("hr")}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold text-slate-300 hover:bg-slate-800/60 transition"
              >
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-slate-400" />
                  <span>শিক্ষক ও কর্মকর্তা তালিকা</span>
                </div>
              </button>
            </div>

            <div className="pt-2">
              <span className="text-[10px] font-bold text-slate-400 px-2.5 block mb-1">লাইব্রেরী ও স্টোর ব্যবস্থাপনা</span>
              <button
                onClick={() => setActiveModule("library")}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold text-slate-300 hover:bg-slate-800/60 transition"
              >
                <div className="flex items-center gap-2">
                  <BookOpen size={14} className="text-slate-400" />
                  <span>লাইব্রেরী ও ক্যাটালগ</span>
                </div>
              </button>

              <button
                onClick={() => setActiveModule("inventory")}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold text-slate-300 hover:bg-slate-800/60 transition"
              >
                <div className="flex items-center gap-2">
                  <Boxes size={14} className="text-slate-400" />
                  <span>স্টোর ও ইনভেনটরি</span>
                </div>
                <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded font-mono">স্টক ও মালামাল</span>
              </button>
            </div>

            <div className="pt-2">
              <span className="text-[10px] font-bold text-slate-400 px-2.5 block mb-1">যোগাযোগ ও সেটিংস</span>
              <button
                onClick={() => setActiveModule("notices")}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold text-slate-300 hover:bg-slate-800/60 transition"
              >
                <div className="flex items-center gap-2">
                  <Bell size={14} className="text-slate-400" />
                  <span>যোগাযোগ কেন্দ্র ও নোটিশ</span>
                </div>
                <span className="text-[9px] bg-emerald-600 text-white px-1.5 py-0.2 rounded font-bold">3</span>
              </button>

              <button
                onClick={() => setActiveModule("design")}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold text-slate-300 hover:bg-slate-800/60 transition"
              >
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-slate-400" />
                  <span>ডিজাইন সিস্টেম ও স্পেক্ট্রা</span>
                </div>
              </button>

              <button
                onClick={() => setActiveModule("admin_console")}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold text-slate-300 hover:bg-slate-800/60 transition"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-slate-400" />
                  <span>অ্যাডমিন কনসোল ও কারিকুলাম</span>
                </div>
              </button>

              {/* অ্যাক্টিভ মডিউল: ডাটাবেজ ব্যাকআপ ও রিকভারি [Screenshot 281] */}
              <button
                onClick={() => setActiveModule("database_backup")}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl font-bold transition ${
                  activeModule === "database_backup"
                    ? "bg-[#3b2beb] text-white shadow-md shadow-indigo-900/40"
                    : "text-slate-300 hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Database size={14} />
                  <span>ডাটাবেজ ব্যাকআপ ও রিকভারি</span>
                </div>
              </button>
            </div>
          </nav>
        </div>

        {/* সাইডবার ইউজার কার্ড [Screenshot 281] */}
        <div className="bg-[#0f1730] p-3 rounded-2xl border border-slate-800/80 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-teal-400">
              ডা
            </div>
            <div>
              <div className="text-xs font-black text-white">ডা. মোস্তাফিজুর রহমান</div>
              <div className="text-[10px] text-teal-400 font-mono">01333-365590</div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-800/60">
            <span className="text-slate-400">মেডিকেল ও ডেন্টাল প্রশাসন</span>
            <button
              onClick={() => alert("লগআউট সম্পন্ন হয়েছে")}
              className="text-rose-400 font-bold hover:underline cursor-pointer"
            >
              [← লগআউট]
            </button>
          </div>

          <button
            onClick={() => alert("অ্যাকাউন্ট সুইচ ডায়ালগ")}
            className="w-full bg-[#0a233b] hover:bg-[#0c2c4a] border border-teal-500/40 text-teal-300 text-[11px] font-bold py-1.5 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <RefreshCw size={12} />
            <span>🔄 অ্যাকাউন্ট সুইচ করুন</span>
          </button>
        </div>
      </aside>

      {/* =========================================================================
          ২. ডানপাশের মূল কন্টেন্ট উইন্ডো [Screenshot 281]
      ========================================================================= */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-[#070b16]">
        
        {/* টপ হেডার বার [Screenshot 281] */}
        <header className="bg-[#0b1224] border-b border-slate-800/80 px-6 py-3 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-[#111c38] border border-slate-700/80 rounded-2xl px-3.5 py-1.5 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <div>
                <span className="text-[11px] font-black text-white block">লক্ষ্মীপুর মূল ক্যাম্পাস (ভৈরব)</span>
                <span className="text-[9px] text-slate-400 font-mono">2026-2027</span>
              </div>
            </div>

            <div className="bg-[#0f1730] border border-slate-800 rounded-xl px-3 py-1.5 text-center">
              <span className="text-[9px] text-slate-400 block font-bold">বর্তমান শিক্ষাবর্ষ / সেশন:</span>
              <span className="text-xs font-mono font-black text-white">2026-2027</span>
            </div>
          </div>

          {/* গ্লোবাল সার্চ ইনপুট [Screenshot 281] */}
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="শিক্ষার্থী, শিক্ষক, কোর্স, ইনভয়েস অনুসন্ধান করুন (Cmd + K)..."
              className="w-full bg-[#0a1021] border border-slate-700/80 rounded-2xl pl-9 pr-12 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 transition"
            />
            <span className="absolute right-3 top-2.5 text-[9px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">⌘K</span>
          </div>

          {/* টপ হেডার অ্যাকশন বাটনসমূহ [Screenshot 281] */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => alert("সফটওয়্যার কোড ডাউনলোড প্যাকেজ প্রস্তুত হচ্ছে...")}
              className="bg-[#0a233b] border border-teal-500/50 text-teal-300 hover:bg-[#0c2c4a] px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download size={13} />
              <span>সফটওয়্যার ডাউনলোড</span>
            </button>
            <button
              onClick={() => alert("দ্রুত অ্যাকশন ড্রয়ার")}
              className="bg-[#059669] hover:bg-[#047857] text-white px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-950 transition cursor-pointer"
            >
              <Plus size={14} />
              <span>+ দ্রুত অ্যাকশন</span>
            </button>
          </div>
        </header>

        {/* ব্রেডক্রাম্ব ও ফিল্টার চিপস বার [Screenshot 281] */}
        <div className="px-8 pt-6 space-y-4">
          
          <div className="flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span>হোম</span>
              <ChevronRight size={13} />
              <span className="text-teal-400 font-bold">ডাটাবেজ ব্যাকআপ ও রিকভারি</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] bg-slate-800/80 border border-slate-700 px-2.5 py-1 rounded-xl font-mono text-slate-300">
              <History size={12} />
              <span>হিস্ট্রি ট্রেল 12</span>
            </div>
          </div>

          {/* ফিল্টার চিপস [Screenshot 281] */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 font-bold text-[11px]">সাম্প্রতিক ফিচারসমূহ:</span>
            <button
              onClick={() => setActiveModule("database_backup")}
              className={`px-3 py-1 rounded-xl font-bold flex items-center gap-1 cursor-pointer transition ${
                activeModule === "database_backup"
                  ? "bg-[#059669] text-white"
                  : "bg-[#111936] text-slate-300 border border-slate-800 hover:bg-slate-800"
              }`}
            >
              <Sparkles size={12} />
              <span>ডাটাবেজ ব্যাকআপ ও রিকভারি</span>
            </button>
            <button
              onClick={() => setActiveModule("audit")}
              className="bg-[#111936] text-slate-300 border border-slate-800 px-3 py-1 rounded-xl hover:bg-slate-800 cursor-pointer transition"
            >
              আয়-ব্যয় অডিট রিপোর্ট
            </button>
            <button
              onClick={() => setActiveModule("leave")}
              className="bg-[#111936] text-slate-300 border border-slate-800 px-3 py-1 rounded-xl hover:bg-slate-800 cursor-pointer transition"
            >
              কর্মচারী ছুটি ও শৃঙ্খলাভঙ্গ
            </button>
            <button
              onClick={() => setActiveModule("hr")}
              className="bg-[#111936] text-slate-300 border border-slate-800 px-3 py-1 rounded-xl hover:bg-slate-800 cursor-pointer transition"
            >
              শিক্ষক ও এইচআর
            </button>
            <button
              onClick={() => setActiveModule("questions")}
              className="bg-[#111936] text-slate-300 border border-slate-800 px-3 py-1 rounded-xl hover:bg-slate-800 cursor-pointer transition"
            >
              ডিজিটাল প্রশ্ন ব্যাংক
            </button>
            <button
              onClick={() => setActiveModule("curriculum")}
              className="bg-[#111936] text-slate-300 border border-slate-800 px-3 py-1 rounded-xl hover:bg-slate-800 cursor-pointer transition"
            >
              কোর্স ও ক্লাস রুটিন
            </button>
          </div>

          {/* সাব-ট্যাব সিলেকশন বাটন [Screenshot 281] */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setActiveConsoleTab("direct")}
              className={`px-5 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer ${
                activeConsoleTab === "direct"
                  ? "bg-[#3724e6] text-white shadow-lg shadow-indigo-950"
                  : "bg-[#111c38] text-slate-400 hover:text-white"
              }`}
            >
              সরাসরি ব্যাকআপ কনসোল (1-Click)
            </button>
            <button
              type="button"
              onClick={() => setActiveConsoleTab("advanced")}
              className={`px-5 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer ${
                activeConsoleTab === "advanced"
                  ? "bg-[#3724e6] text-white shadow-lg shadow-indigo-950"
                  : "bg-[#111c38] text-slate-400 hover:text-white"
              }`}
            >
              এডভান্সড SQLite ইঞ্জিন
            </button>
          </div>

          {/* স্ট্যাটাস নোটিফিকেশন */}
          {statusMessage && (
            <div className="p-3.5 rounded-2xl text-xs font-bold bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 size={16} />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* =========================================================================
              ৩. SQLite Backup & Restore কনসোল কার্ড [Screenshot 281]
          ========================================================================= */}
          <div className="bg-[#0b1329] border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-6 shadow-2xl">
            
            {/* হেডার */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#1e293b] border border-slate-700 flex items-center justify-center text-indigo-400">
                  <Database size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-white">SQLite Backup & Restore</h2>
                    <span className="text-[10px] font-black uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-md">
                      Disaster Recovery Engine
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    রিলেশনাল ডাটাবেজ ডাম্প, লোকাল স্ন্যাপশট এক্সপোর্ট ও ডিজাস্টার রিকভারি কনসোল
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#111c44] border border-slate-700 px-4 py-2 rounded-2xl text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="text-slate-300">সর্বশেষ ব্যাকআপ: {lastBackupTime}</span>
              </div>
            </div>

            {/* ৩টি ব্যাকআপ অ্যাকশন কার্ড [Screenshot 281] */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* কার্ড ১: JSON SNAPSHOT BACKUP */}
              <div className="bg-[#111c44]/50 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-500/30">
                    .JSON SNAPSHOT
                  </span>
                  <h3 className="text-sm font-black text-white mt-2">JSON SNAPSHOT BACKUP</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    ১৮টি কোর্স, ফি ও অর্থ, কর্মকর্তা, স্টোর ও শিক্ষার্থী লেজারের সম্পূর্ণ ব্যাকআপ।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleJsonBackup}
                  className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-black text-xs py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-98"
                >
                  <Download size={15} />
                  <span>Download JSON Backup</span>
                </button>
              </div>

              {/* কার্ড ২: SQLITE SQL DUMP */}
              <div className="bg-[#111c44]/50 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/30">
                    .SQL SCRIPT
                  </span>
                  <h3 className="text-sm font-black text-white mt-2">SQLITE SQL DUMP</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    SQLite 3.x ও DB Browser-এ সরাসরি ব্যবহার উপযোগী কাঁচা SQL ডাম্প স্ক্রিপ্ট।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSqlDump}
                  className="w-full bg-[#059669] hover:bg-[#047857] text-white font-black text-xs py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-98"
                >
                  <Download size={15} />
                  <span>Download .SQL Dump</span>
                </button>
              </div>

              {/* কার্ড ৩: RESTORE FROM BACKUP */}
              <div className="bg-[#111c44]/50 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-500/30">
                    RESTORE ENGINE
                  </span>
                  <h3 className="text-sm font-black text-white mt-2">RESTORE FROM BACKUP</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    পূর্বে সেভ করা .json ফাইল আপলোড করে এক ক্লিকে পূর্বাবস্থায় ফিরিয়ে আনুন।
                  </p>
                </div>
                <label className="w-full bg-[#d97706] hover:bg-[#b45309] text-white font-black text-xs py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-98 text-center">
                  <UploadCloud size={15} />
                  <span>Upload & Restore DB</span>
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        try {
                          const parsed = JSON.parse(ev.target?.result as string);
                          const tables = parsed.database_tables || parsed.tables;
                          if (tables) {
                            Object.entries(tables).forEach(([k, v]) => {
                              localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
                            });
                            setStatusMessage("✓ ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!");
                          }
                        } catch {
                          alert("ভুল ফাইল ফরম্যাট! সঠিক .json ফাইল নির্বাচন করুন।");
                        }
                      };
                      reader.readAsText(file);
                    }}
                  />
                </label>
              </div>

            </div>

            {/* DANGER ZONE / ডাটা রিসেট অপশন [Screenshot 281] */}
            <div className="bg-[#150d1a] border border-rose-900/60 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-rose-400 text-xs font-bold">
                  <AlertTriangle size={15} />
                  <span>DANGER ZONE / ডাটা রিসেট অপশন</span>
                </div>
                <h4 className="text-sm font-bold text-white">
                  Need to reset demo bills and test transactions?
                </h4>
                <p className="text-xs text-slate-400">
                  এটি টেস্ট ইনভয়েস ও পরীক্ষামূলক বিল মুছে সফটওয়্যারকে সম্পূর্ণ ফ্রেশ করবে কিন্তু প্রতিষ্ঠান ও ইউজার সেটিংস অক্ষুণ্ণ রাখবে।
                </p>
              </div>

              {/* দুটি বাটন: লোড মাস্টার স্ন্যাপশট ও Reset to Factory State [Screenshot 281] */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadMasterSnapshot}
                  className="bg-[#111936] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer active:scale-95"
                >
                  <RotateCcw size={14} />
                  <span>লোড মাস্টার স্ন্যাপশট</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setResetConfirmWord("");
                    setIsResetModalOpen(true);
                  }}
                  className="bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-black text-xs px-5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-lg shadow-rose-950 active:scale-95 border border-rose-700/60"
                >
                  <RotateCcw size={14} />
                  <span>Reset to Factory State</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* ফ্যাক্টরি রিসেট কনফার্মেশন মোডাল */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-[#0f172a] border border-rose-600/60 rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-5 shadow-2xl relative text-left">
            <button
              type="button"
              onClick={() => setIsResetModalOpen(false)}
              className="absolute right-5 top-5 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3.5 text-rose-400">
              <div className="w-12 h-12 rounded-2xl bg-rose-950/90 border border-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  সম্পূর্ণ সফটওয়্যার ফ্যাক্টরি রিসেট
                </h3>
                <p className="text-xs text-rose-300">
                  সকল টেস্ট ট্রানজ্যাকশন মুছে সফটওয়্যার ফ্রেশ করুন
                </p>
              </div>
            </div>

            <div className="bg-rose-950/40 border border-rose-800/60 rounded-2xl p-4 text-xs space-y-2 text-rose-200">
              <p className="font-bold text-white">নিচের বিষয়গুলো সতর্কতার সাথে লক্ষ্য করুন:</p>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                <li>প্রতিষ্ঠানের নাম, লোগো, ১৮টি কোর্স ও কারিকুলাম সংরক্ষিত থাকবে।</li>
                <li>ডা. মোস্তাফিজুর রহমানের এডমিন একাউন্ট ও পাসওয়ার্ড সুরক্ষিত থাকবে।</li>
                <li>সকল টেস্ট শিক্ষার্থী, ফি ভাউচার, চালান ও বিল মুছে শূন্য হবে।</li>
              </ul>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300">
                নিশ্চিত করতে নিচে ইংরেজি বড় হাতের অক্ষরে <strong>RESET</strong> লিখুন:
              </label>
              <input
                type="text"
                value={resetConfirmWord}
                onChange={(e) => setResetConfirmWord(e.target.value)}
                placeholder="RESET"
                className="w-full bg-slate-900 border border-rose-600/60 rounded-xl px-4 py-2.5 text-sm font-mono font-bold text-white outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={resetConfirmWord.trim().toUpperCase() !== "RESET"}
                onClick={handleConfirmReset}
                className="bg-[#991b1b] hover:bg-[#7f1d1d] disabled:opacity-40 text-white font-black text-xs px-5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-lg active:scale-95"
              >
                <RotateCcw size={14} />
                <span>ফ্যাক্টরি রিসেট নিশ্চিত করুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
