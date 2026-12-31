import React, { useState } from "react";
import { SQLiteBackupRestoreConsole } from "./SQLiteBackupRestoreConsole";
import { ImmediateBackupConsole } from "./ImmediateBackupConsole";
import { DatabaseBackupAndRecoveryModule } from "./DatabaseBackupAndRecoveryModule";
import { DisasterRecoveryConsole } from "./DisasterRecoveryConsole";

export function BackupManager() {
  const [activeTab, setActiveTab] = useState<"immediate" | "advanced" | "recovery">("immediate");

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* সাব-ট্যাব সিলেকশন বাটন [Screenshot 281] */}
      <div className="flex items-center gap-3 pt-1 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab("immediate")}
          className={`px-5 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer ${
            activeTab === "immediate"
              ? "bg-[#3724e6] text-white shadow-lg shadow-indigo-950"
              : "bg-[#111c38] text-slate-400 hover:text-white"
          }`}
        >
          সরাসরি ব্যাকআপ কনসোল (1-Click)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("advanced")}
          className={`px-5 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer ${
            activeTab === "advanced"
              ? "bg-[#3724e6] text-white shadow-lg shadow-indigo-950"
              : "bg-[#111c38] text-slate-400 hover:text-white"
          }`}
        >
          এডভান্সড SQLite ইঞ্জিন
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("recovery")}
          className={`px-5 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer ${
            activeTab === "recovery"
              ? "bg-rose-700 text-white shadow-lg shadow-rose-950"
              : "bg-[#111c38] text-slate-400 hover:text-white"
          }`}
        >
          ডিজাস্টার রিকভারি ও ফ্যাক্টরি রিসেট
        </button>
      </div>

      {activeTab === "immediate" ? (
        <ImmediateBackupConsole />
      ) : activeTab === "advanced" ? (
        <SQLiteBackupRestoreConsole />
      ) : (
        <DisasterRecoveryConsole />
      )}
    </div>
  );
}

export { ImmediateBackupConsole, DatabaseBackupAndRecoveryModule, DisasterRecoveryConsole };
export default BackupManager;

