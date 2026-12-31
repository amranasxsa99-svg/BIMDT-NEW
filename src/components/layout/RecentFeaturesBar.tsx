import React from "react";
import {
  Sparkles,
  Receipt,
  FileSpreadsheet,
  Printer,
  Users,
  Boxes
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ModuleView } from "../../types";

interface RecentFeaturesBarProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
}

export const RecentFeaturesBar: React.FC<RecentFeaturesBarProps> = ({
  activeTab,
  setActiveTab
}) => {
  const { currentView, navigateTo } = useApp();

  const handleTabClick = (tabId: string) => {
    if (setActiveTab) {
      setActiveTab(tabId);
    } else {
      let target: ModuleView;
      switch (tabId) {
        case "fee_collection":
        case "accounts_management":
          target = "accounts_management";
          break;
        case "financial_report":
          target = "financial_report";
          break;
        case "students":
          target = "students";
          break;
        default:
          target = tabId as ModuleView;
          break;
      }
      navigateTo(target);
    }
  };

  const isCurrentActive = (tabId: string) => {
    if (activeTab) {
      return activeTab === tabId;
    }
    if ((tabId === "accounts_management" || tabId === "fee_collection") && (currentView === "accounts_management" || currentView === "finance")) return true;
    return currentView === tabId;
  };

  // সাম্প্রতিক ফিচারসমূহ তালিকা ("ব্যয় ব্যবস্থাপনা" ছাড়া)
  return (
    <div className="flex items-center gap-2 text-xs flex-wrap">
      <span className="text-slate-400 flex items-center gap-1 text-[11px] font-medium">
        <Sparkles size={12} className="text-emerald-400" /> সাম্প্রতিক ফিচারসমূহ:
      </span>

      <button
        type="button"
        onClick={() => handleTabClick("accounts_management")}
        className={`${
          isCurrentActive("accounts_management")
            ? "bg-indigo-600 text-white font-bold shadow"
            : "bg-slate-800 hover:bg-slate-700 text-slate-300"
        } px-3 py-1 rounded-lg flex items-center gap-1.5 transition cursor-pointer`}
      >
        <Receipt size={13} />
        <span>সমন্বিত হিসাবরক্ষণ (আয় ও ব্যয়)</span>
      </button>

      <button
        type="button"
        onClick={() => handleTabClick("financial_report")}
        className={`${
          isCurrentActive("financial_report")
            ? "bg-indigo-600 text-white font-bold shadow"
            : "bg-slate-800 hover:bg-slate-700 text-slate-300"
        } px-3 py-1 rounded-lg flex items-center gap-1.5 transition cursor-pointer`}
      >
        <Printer size={13} />
        <span>আয়-ব্যয় অডিট রিপোর্ট</span>
      </button>

      <button
        type="button"
        onClick={() => handleTabClick("students")}
        className={`${
          isCurrentActive("students")
            ? "bg-indigo-600 text-white font-bold shadow"
            : "bg-slate-800 hover:bg-slate-700 text-slate-300"
        } px-3 py-1 rounded-lg flex items-center gap-1.5 transition cursor-pointer`}
      >
        <Users size={13} />
        <span>শিক্ষার্থী তালিকা (SIS)</span>
      </button>

      <button
        type="button"
        onClick={() => handleTabClick("store_inventory")}
        className={`${
          isCurrentActive("store_inventory")
            ? "bg-indigo-600 text-white font-bold shadow"
            : "bg-slate-800 hover:bg-slate-700 text-slate-300"
        } px-3 py-1 rounded-lg flex items-center gap-1.5 transition cursor-pointer`}
      >
        <Boxes size={13} />
        <span>স্টোর ও ইনভেনটরি</span>
      </button>
    </div>
  );
};

export default RecentFeaturesBar;
