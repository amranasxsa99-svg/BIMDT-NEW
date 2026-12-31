import React, { useState } from "react";
import {
  Database,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  X,
  ShieldCheck
} from "lucide-react";
import { executeCompleteErpFactoryReset } from "./CentralErpResetEngine";

export function DatabaseBackupAndRecoveryModule() {
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetConfirmWord, setResetConfirmWord] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [modalError, setModalError] = useState<string | null>(null);

  const handlePerformReset = () => {
    if (resetConfirmWord.trim().toUpperCase() !== "RESET") {
      setModalError("নিশ্চিত করতে অনুগ্রহ করে সঠিক বানানে 'RESET' লিখুন।");
      return;
    }

    setModalError(null);
    const isSuccess = executeCompleteErpFactoryReset();
    if (isSuccess) {
      setIsResetModalOpen(false);
      setResetConfirmWord("");
      setToastMessage(
        "✓ অভিনন্দন! ড্যাশবোর্ডের সকল মডিউলের টেস্ট চালান, বিল, আবেদন ও ট্রানজ্যাকশন সফলভাবে মুছে শূন্য করা হয়েছে। প্রতিষ্ঠানের সেটিংস, কারিকুলাম, প্রশ্ন ব্যাংক ও রাউটিং সম্পূর্ণ অক্ষুণ্ণ রয়েছে।"
      );
    } else {
      setModalError("রিসেট প্রক্রিয়া সম্পন্ন করতে সমস্যা হয়েছে!");
    }
  };

  return (
    <div className="space-y-6">
      {/* স্ট্যাটাস টোস্ট */}
      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* DANGER ZONE কার্ড (Capture 21) */}
      <div className="bg-[#150d1a] border border-rose-900/60 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-black">
            <AlertTriangle size={16} />
            <span>DANGER ZONE / সম্পূর্ণ ডাটাবেজ রিসেট</span>
          </div>
          <h4 className="text-base font-black text-white">
            Need to reset demo bills and test transactions?
          </h4>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            এটি ড্যাশবোর্ডের টেস্ট চালান, ভাউচার, ছুটির রেজিস্টার, ডেমো শিক্ষক-কর্মী ও ইনভেনটরি স্টক মুছে ফ্রেশ করবে; কিন্তু প্রতিষ্ঠান সেটিংস, অ্যাডমিন অথ, ১৮ কোর্স, প্রশ্ন ব্যাংক ও সাইডবার অক্ষুণ্ণ রাখবে।
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setResetConfirmWord("");
            setModalError(null);
            setIsResetModalOpen(true);
          }}
          className="bg-rose-700 hover:bg-rose-800 text-white font-black text-xs sm:text-sm px-6 py-3 rounded-2xl transition cursor-pointer flex items-center gap-2 shadow-lg shadow-rose-950 active:scale-95 border border-rose-600 shrink-0"
        >
          <RotateCcw size={16} />
          <span>Reset to Factory Initial State</span>
        </button>
      </div>

      {/* ক্র্যাশ-প্রুফ ইন-অ্যাপ কনফার্মেশন মডাল */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-[#0f172a] border border-rose-600/60 rounded-3xl p-6 sm:p-7 max-w-xl w-full space-y-5 shadow-2xl relative text-left">
            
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
                  পরীক্ষামূলক ডাটা মুছে নতুন ব্যবহারের জন্য প্রস্তুত করুন
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-1.5 text-slate-300">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <ShieldCheck size={16} />
                  <span>শতভাগ সুরক্ষিত থাকবে:</span>
                </div>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-300">
                  <li>প্রতিষ্ঠান সেটিংস ও প্রিন্ট কনফিগ</li>
                  <li>ডা. মোস্তাফিজুর রহমান (01333-365590)</li>
                  <li>১৮ কোর্স কারিকুলাম ও সিলেবাস</li>
                  <li>ডিজিটাল প্রশ্ন ব্যাংক ও খাতভিত্তিক ফি</li>
                  <li>সিস্টেম রাউটিং ও সাইডবার নেভিগেশন</li>
                </ul>
              </div>

              <div className="bg-rose-950/30 border border-rose-900/50 rounded-2xl p-3.5 space-y-1.5 text-rose-200">
                <div className="flex items-center gap-2 text-rose-400 font-bold">
                  <AlertTriangle size={16} />
                  <span>মুছে শূন্য (০) হবে:</span>
                </div>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-rose-300">
                  <li>খাতভিত্তিক অডিট সামারি (ক্রেডিট ৳২০,৫০০ ও ডেবিট ৳০ হতে ৳০)</li>
                  <li>কোর্স রিকনসিলিয়েশন অডিট (ল্যাবরেটরি আদায় ৳৬,৫০০ হতে ৳০)</li>
                  <li>স্টুডেন্ট লেজার ভাউচার (INC-6159 ৳১৪,০০০ ও INC-5001 অপসারিত)</li>
                  <li>ব্যয় ভাউচার ও ক্যাশ রেজিস্টার তালিকা</li>
                  <li>ভর্তি আবেদন, ইনভেনটরি স্টক ও বিতরণ লগ</li>
                </ul>
              </div>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-300 text-xs font-bold">
                {modalError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300">
                নিশ্চিত করতে নিচের বক্সে <span className="text-rose-400 font-mono font-black">RESET</span> লিখুন:
              </label>
              <input
                type="text"
                value={resetConfirmWord}
                onChange={(e) => {
                  setResetConfirmWord(e.target.value);
                  if (modalError) setModalError(null);
                }}
                placeholder="RESET"
                className="w-full bg-slate-950 border border-slate-700 focus:border-rose-500 rounded-xl px-4 py-2.5 text-sm font-mono font-black text-white outline-none"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white bg-slate-800 transition cursor-pointer"
              >
                বাতিল করুন
              </button>

              <button
                type="button"
                onClick={handlePerformReset}
                disabled={resetConfirmWord.trim().toUpperCase() !== "RESET"}
                className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black text-white bg-rose-700 hover:bg-rose-800 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-lg shadow-rose-950 cursor-pointer"
              >
                রিসেট সম্পন্ন করুন
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default DatabaseBackupAndRecoveryModule;
