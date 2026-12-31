import React, { useState } from "react";
import {
  Database,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  X,
  ShieldAlert
} from "lucide-react";
import { executeCompleteErpFactoryReset, CAPTURE_49_RESET_INVENTORY } from "./CentralErpResetEngine";

export function DisasterRecoveryConsole() {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [successToast, setSuccessToast] = useState(false);

  // =========================================================================
  // শতভাগ কার্যকর ফ্যাক্টরি রিসেট মেথড (২নং, ৩নং ও ৪নং ছবির ডাটা মোছার ইঞ্জিন)
  // =========================================================================
  const executeFactoryDataReset = () => {
    // ১. ২নং, ৩নং ও ৪নং ছবিতে প্রদর্শিত টেস্ট ও অডিট কি (Keys) নির্দিষ্টভাবে খালি করা
    const transactionalKeysToPurge = [
      "bimdt_student_ledger_vouchers",     // ৪নং ছবি: INC-6159 ও INC-5001 আয় ভাউচার তালিকা
      "bimdt_sector_audit_summary",        // ২নং ছবি: খাতভিত্তিক আয়-ব্যয় ক্রেডিট ও ডেবিট অডিট
      "bimdt_sector_collection_history",   // ২নং ছবি: উন্নয়ন ফি ও সেশন ফি খাতভিত্তিক ইতিহাস
      "bimdt_course_reconciliation_audit", // ৩নং ছবি: ১৮ কোর্স ভিত্তিক আদায় ও বকেয়ার অডিট স্টেটমেন্ট
      "bimdt_expense_vouchers",            // ব্যয় ডেবিট ভাউচার তালিকা
      "bimdt_applications_database",       // পরীক্ষামূলক আবেদন ফরম ডাটাবেজ
      "bimdt_student_profiles"             // পরীক্ষামূলক শিক্ষার্থী লেজার হিস্ট্রি
    ];

    // সকল টেস্ট ভাউচার ও অডিট রেকর্ড খালি অ্যারে ([]) দিয়ে প্রতিস্থাপন
    transactionalKeysToPurge.forEach((key) => {
      localStorage.setItem(key, JSON.stringify([]));
    });

    // ২. ৩নং ছবির কোর্স ভিত্তিক আদায় ও বকেয়ার প্রাথমিক শূন্য ছক তৈরি
    const cleanCourseAuditBaseline = [
      {
        courseId: "DMLT-101",
        courseName: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)",
        tag: "ডিপ্লোমা",
        studentCount: 0,
        totalPayable: 0,
        totalCollected: 0,
        totalDue: 0,
        collectionRate: "0.0%"
      }
    ];
    localStorage.setItem("bimdt_course_reconciliation_audit", JSON.stringify(cleanCourseAuditBaseline));

    // ৩. কেন্দ্রীয় ইআরপি ইঞ্জিন কল করে অবশিষ্ট ট্রানজ্যাকশন ক্লিয়ার ও মাস্টার কনফিগ সংরক্ষণ
    executeCompleteErpFactoryReset();

    // ৪. ১নং ছবির সুরক্ষিত মাস্টার কনফিগারেশন নিশ্চিত করা (কোনো অবস্থাতেই এটি মুছবে না)
    if (!localStorage.getItem("bimdt_institute_settings")) {
      localStorage.setItem(
        "bimdt_institute_settings",
        JSON.stringify({
          nameBangla: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
          nameEnglish: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
          address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ",
          mobile: "01333-365590",
          email: "info@bimdt.edu.bd",
          academicSession: "2026-2027",
          campusName: "লক্ষ্মীপুর মূল ক্যাম্পাস (ভৈরব)"
        })
      );
    }

    if (!localStorage.getItem("bimdt_system_auth_user")) {
      localStorage.setItem(
        "bimdt_system_auth_user",
        JSON.stringify({
          userId: "USR-BIMDT-01",
          name: "ডা. মোস্তাফিজুর রহমান",
          mobile: "01333-365590",
          role: "super_admin",
          designation: "অধ্যক্ষ ও প্রতিষ্ঠাতা পরিচালক"
        })
      );
    }

    // ৫. Capture 49: ইনভেনটরি মালামাল (FUR-01, STA-04, ELE-12, LAB-02) অক্ষত রেখে সমস্ত লেনদেন ০ ও '-' করা
    localStorage.setItem("bimdt_store_inventory", JSON.stringify(CAPTURE_49_RESET_INVENTORY));
    localStorage.setItem("bimdt_delivery_records", JSON.stringify([]));
    localStorage.setItem("bimdt_damaged_return_logs", JSON.stringify([]));
    localStorage.setItem("bimdt_inventory_audit_records", JSON.stringify([]));

    // ৬. ইভেন্ট ব্রডকাস্ট যাতে সফটওয়্যারের প্রতিটি পেজ ও টেবিল তৎক্ষণাৎ আপডেট গ্রহণ করে
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new Event("bimdt_db_purged"));
    window.dispatchEvent(new Event("bimdt_vouchers_updated"));
    window.dispatchEvent(new Event("bimdt_income_updated"));
    window.dispatchEvent(new Event("bimdt_expenses_updated"));
    window.dispatchEvent(new Event("bunc_inventory_updated"));
    window.dispatchEvent(new Event("bunc_inventory_sync_event"));
    window.dispatchEvent(new Event("inventory_data_updated"));

    setShowConfirmModal(false);
    setSuccessToast(true);

    setTimeout(() => {
      setSuccessToast(false);
      window.location.reload(); // স্টেট রিফ্রেশ
    }, 1200);
  };

  return (
    <div className="bg-[#080d1e] text-white rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6 font-sans select-none shadow-2xl">
      
      {/* হেডার ও স্ট্যাটাস বার */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Database size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-white">SQLite Backup & Restore</h2>
              <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-700/60 px-2.5 py-0.5 rounded-full font-bold">
                DISASTER RECOVERY ENGINE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              রিলেশনাল ডাটাবেজ ডাম্প, লোকাল স্ন্যাপশট এক্সপোর্ট ও ডিজাস্টার রিকভারি কনসোল
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-2 bg-[#0d1633] px-3.5 py-2 rounded-xl border border-slate-800 font-mono">
          <RotateCcw size={13} className="text-slate-500" />
          <span>সিস্টেম স্ট্যাটাস: অনলাইন ও সুরক্ষিত</span>
        </div>
      </div>

      {/* DANGER ZONE / ডাটা রিসেট অপশন */}
      <div className="bg-[#1b0a14] border border-rose-900/60 rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2 text-rose-500 font-black text-xs uppercase tracking-wide">
            <AlertTriangle size={15} />
            <span>DANGER ZONE / ডাটা রিসেট অপশন</span>
          </div>
          <h3 className="text-sm font-black text-white">Need to reset demo bills and test transactions?</h3>
          <p className="text-xs text-rose-200/70 leading-relaxed">
            এটি টেস্ট ইনভয়েস ও পরীক্ষামূলক বিল ডাটাবেজ থেকে মুছে ফেলবে কিন্তু প্রতিষ্ঠানের নাম ও ইউজার সেটিংস অক্ষুণ্ণ রাখবে।
          </p>
        </div>

        {/* ✅ শতভাগ কার্যকরী রিসেট বাটন */}
        <button
          type="button"
          onClick={() => setShowConfirmModal(true)}
          className="bg-[#be123c] hover:bg-[#e11d48] text-white font-bold text-xs px-5 py-3 rounded-2xl flex items-center gap-2 transition cursor-pointer shadow-md shadow-rose-950/80 active:scale-95 whitespace-nowrap"
        >
          <RotateCcw size={14} />
          <span>Reset to Factory Initial State</span>
        </button>
      </div>

      {/* নিশ্চিতকরণ মডাল (Confirmation Dialog) */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-[#0f172a] border border-rose-800/80 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl text-left">
            <div className="flex items-center justify-between text-rose-500">
              <div className="flex items-center gap-2 font-black text-sm">
                <ShieldAlert size={18} />
                <span>টেস্ট ডাটা রিসেট নিশ্চিতকরণ</span>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              আপনি কি নিশ্চিতভাবে ২নং, ৩নং ও ৪নং ছবিতে প্রদর্শিত সমস্ত <strong>পরীক্ষামূলক টেস্ট মানি রিসিট, অডিট সারসংক্ষেপ এবং কোর্স আদায়ের হিসাব</strong> নিমিষেই পরিষ্কার করতে চান?
            </p>

            <div className="bg-[#1b0a14] border border-rose-900/50 p-3.5 rounded-2xl text-[11px] text-rose-300 space-y-1.5">
              <div>✓ <strong>১নং ছবির সম্পূর্ণ ড্যাশবোর্ড অক্ষত থাকবে:</strong> ভর্তি পোর্টাল, ১৮ কোর্স, প্রশ্ন ব্যাংক ও অধ্যক্ষ প্রোফাইল অপরিবর্তিত থাকবে।</div>
              <div>✓ <strong>টেস্ট ডাটা পরিষ্কার:</strong> ২নং ও ৪নং ছবির ৳২০,৫০০ টেস্ট আয় এবং ৩নং ছবির ৳৬,৫০০ আদায় রেকর্ড নিমিষেই শূন্য (০) হয়ে যাবে।</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={executeFactoryDataReset}
                className="px-5 py-2 rounded-xl text-xs font-black bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-900 transition cursor-pointer"
              >
                হ্যাঁ, টেস্ট ডাটা রিসেট করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* সাকসেস টোস্ট */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-emerald-950 border border-emerald-500 text-emerald-200 rounded-2xl text-xs font-bold flex items-center gap-2.5 shadow-2xl animate-in slide-in-from-bottom">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>✓ টেস্ট ও অডিট ট্রানজ্যাকশন ডাটা সফলভাবে পরিষ্কার করা হয়েছে! ড্যাশবোর্ডের সমস্ত ফিচার অক্ষত রয়েছে।</span>
        </div>
      )}

    </div>
  );
}

export default DisasterRecoveryConsole;
