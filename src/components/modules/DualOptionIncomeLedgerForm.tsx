import React, { useState, useMemo } from "react";
import {
  CreditCard,
  UserCheck,
  Calendar,
  Plus,
  CheckCircle2,
  Clock,
  Lock
} from "lucide-react";

export function DualOptionIncomeLedgerForm() {
  // ১. প্রধান দুটি অপশন/ট্যাব সিলেকশন স্টেট
  const [feeCategoryTab, setFeeCategoryTab] = useState<"contract_fee" | "extended_fee">("contract_fee");

  // চার বছরের মূল চুক্তির ডাটা (Capture 19_2 অনুযায়ী)
  const baseContractRemaining = 46000; // চার বছরের চুক্তির অবশিষ্ট বকেয়া

  // ==========================================
  // ফরম ১: চার বছরের চুক্তির ফি স্টেট
  // ==========================================
  const [contractForm, setContractForm] = useState({
    sector: "মাসিক বেতন",
    lastPaymentDate: "২৪/০৯/২০২৬",
    currentPaymentDate: "24-09-2026",
    totalMonths: 0,
    feePerMonth: 2000,
    collectedAmount: 0,
    waiverAmount: 0
  });

  // ==========================================
  // ফরম ২: অতিরিক্ত সেমিস্টার ফি স্টেট (একই লে-আউট)
  // ==========================================
  const [extendedForm, setExtendedForm] = useState({
    sector: "অতিরিক্ত সেমিস্টার ফি",
    lastPaymentDate: "২৪/০৯/২০২৬",
    currentPaymentDate: "24-09-2026",
    totalMonthsOrSemester: 0, // অতিরিক্ত মাস বা সেমিস্টার
    feePerUnit: 2000,         // প্রতি মাসের বা সেমিস্টারের ফি
    initialExtendedDue: 0,    // পূর্বের অতিরিক্ত বকেয়া (যদি থাকে)
    collectedAmount: 0,
    waiverAmount: 0
  });

  // চার বছরের চুক্তির হিসাব
  const contractCalculations = useMemo(() => {
    const months = Number(contractForm.totalMonths) || 0;
    const rate = Number(contractForm.feePerMonth) || 0;
    const runningDue = months * rate; // চলতি বকেয়া টাকা
    const collected = Number(contractForm.collectedAmount) || 0;
    const waiver = Number(contractForm.waiverAmount) || 0;

    const remaining = Math.max(0, (baseContractRemaining + runningDue) - (collected + waiver));

    return { runningDue, remaining };
  }, [contractForm, baseContractRemaining]);

  // অতিরিক্ত সেমিস্টার ফির হিসাব (সম্পূর্ণ আলাদা)
  const extendedCalculations = useMemo(() => {
    const units = Number(extendedForm.totalMonthsOrSemester) || 0;
    const rate = Number(extendedForm.feePerUnit) || 0;
    const runningDue = units * rate; // চলতি বকেয়া টাকা
    const initialDue = Number(extendedForm.initialExtendedDue) || 0;
    const collected = Number(extendedForm.collectedAmount) || 0;
    const waiver = Number(extendedForm.waiverAmount) || 0;

    const remaining = Math.max(0, (initialDue + runningDue) - (collected + waiver));

    return { runningDue, remaining };
  }, [extendedForm]);

  // সফল সংরক্ষণ নোটিফিকেশন স্টেট
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const handleSaveVoucher = () => {
    const msg = `রশিদ সফলভাবে সংরক্ষিত হয়েছে!\nনির্বাচিত অপশন: ${
      feeCategoryTab === "contract_fee" ? "চার বছরের চুক্তির ফি" : "অতিরিক্ত সেমিস্টার ফি"
    }`;
    setSaveSuccessMsg(msg);
    setTimeout(() => {
      setSaveSuccessMsg(null);
    }, 4000);
  };

  return (
    <div className="w-full bg-white rounded-3xl border border-slate-200 p-6 space-y-6 font-sans select-none shadow-xs">
      
      {/* ================= হেডার ও অপশন সিলেকশন বার ================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs sm:text-sm font-black text-slate-950 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
            আয়ের খাতসমূহ (ডুয়েল লজিক টেবিল):
          </span>

          {/* দুটি আলাদা অপশন বাটন */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-black shadow-2xs">
            <button
              type="button"
              onClick={() => setFeeCategoryTab("contract_fee")}
              className={`px-4 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                feeCategoryTab === "contract_fee"
                  ? "bg-teal-700 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <CheckCircle2 size={13} />
              <span>চার বছরের চুক্তির ফি</span>
            </button>

            <button
              type="button"
              onClick={() => setFeeCategoryTab("extended_fee")}
              className={`px-4 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                feeCategoryTab === "extended_fee"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Clock size={13} />
              <span>অতিরিক্ত সেমিস্টার ফি</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (feeCategoryTab === "contract_fee") {
              setContractForm(prev => ({ ...prev, totalMonths: prev.totalMonths + 1 }));
            } else {
              setExtendedForm(prev => ({ ...prev, totalMonthsOrSemester: prev.totalMonthsOrSemester + 1 }));
            }
          }}
          className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-3.5 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer hover:bg-teal-100 transition shadow-2xs"
        >
          <Plus size={13} />
          <span>+ ++ খাত যোগ (Add Multi-Entry)</span>
        </button>
      </div>

      {/* সাকসেস অ্যালার্ট */}
      {saveSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600" />
            <span className="whitespace-pre-line">{saveSuccessMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveSuccessMsg(null)}
            className="text-emerald-700 hover:text-emerald-950 font-bold px-2 py-0.5 rounded cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* =========================================================================
          অপশন ১: চার বছরের চুক্তির ফি ফরম (হুবহু Capture 19_2 / 19_3 নিয়মে)
      ========================================================================= */}
      {feeCategoryTab === "contract_fee" && (
        <div className="bg-slate-50/80 border border-slate-200 rounded-3xl p-5 space-y-4 shadow-2xs">
          
          {/* খাতের নাম ও সিলেক্টর */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-black">
              1
            </span>
            <div className="min-w-[180px]">
              <select
                value={contractForm.sector}
                onChange={(e) => setContractForm({ ...contractForm, sector: e.target.value })}
                className="w-full bg-white border border-slate-300 font-bold text-xs text-slate-950 rounded-xl px-3 py-1.5 outline-none cursor-pointer"
              >
                <option value="মাসিক বেতন">মাসিক বেতন</option>
                <option value="সেমিস্টার পরীক্ষা ফি">সেমিস্টার পরীক্ষা ফি</option>
                <option value="ল্যাব ও প্র্যাকটিক্যাল ফি">ল্যাব ও প্র্যাকটিক্যাল ফি</option>
              </select>
            </div>
            <span className="text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-lg">
              সর্বশেষ জমা: মাসিক ইনক্রিমেন্টাল
            </span>
          </div>

          {/* তারিখ ও মাসের সারি */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                সর্বশেষ জমার তারিখ <span className="bg-slate-200 text-slate-800 px-1.5 py-0.2 rounded text-[10px] ml-1">{contractForm.lastPaymentDate}</span>
              </span>
              <select className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none">
                <option>সর্বশেষ: {contractForm.lastPaymentDate}</option>
              </select>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                বর্তমান জমার তারিখ
              </span>
              <input
                type="text"
                value={contractForm.currentPaymentDate}
                onChange={(e) => setContractForm({ ...contractForm, currentPaymentDate: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none"
              />
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                মোট মাস
              </span>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  value={contractForm.totalMonths}
                  onChange={(e) => setContractForm({ ...contractForm, totalMonths: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 text-center outline-none"
                />
                <span className="absolute right-3 top-2 text-[10px] text-slate-400">মাস</span>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                প্রতি মাসের ফি
              </span>
              <input
                type="number"
                min="0"
                value={contractForm.feePerMonth}
                onChange={(e) => setContractForm({ ...contractForm, feePerMonth: Number(e.target.value) })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 text-center outline-none"
              />
            </div>
          </div>

          {/* গাণিতিক ৫টি বক্স (Capture 19_2 / 19_3 এর অনুরূপ) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-200">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                চলতি বকেয়া টাকা
              </label>
              <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 text-center">
                ৳{contractCalculations.runningDue}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                চার বছরের চুক্তির অবশিষ্ট বকেয়া
              </label>
              <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 text-center">
                {baseContractRemaining}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black text-slate-950 mb-1">
                আদায়কৃত টাকা *
              </label>
              <input
                type="number"
                min="0"
                value={contractForm.collectedAmount}
                onChange={(e) => setContractForm({ ...contractForm, collectedAmount: Number(e.target.value) })}
                className="w-full bg-white border border-teal-600 focus:ring-2 focus:ring-teal-100 rounded-xl px-3 py-2 text-sm font-mono font-black text-teal-950 text-center outline-none"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-amber-700 mb-1">
                আর্থিক মওকুফ
              </label>
              <input
                type="number"
                min="0"
                value={contractForm.waiverAmount}
                onChange={(e) => setContractForm({ ...contractForm, waiverAmount: Number(e.target.value) })}
                className="w-full bg-white border border-amber-300 focus:ring-2 focus:ring-amber-100 rounded-xl px-3 py-2 text-sm font-mono font-bold text-slate-950 text-center outline-none"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black text-rose-800 mb-1">
                বর্তমান বকেয়া
              </label>
              <div className="w-full bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-sm font-mono font-black text-rose-950 text-center">
                ৳{contractCalculations.remaining.toLocaleString()}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* =========================================================================
          অপশন ২: অতিরিক্ত সেমিস্টার ফি ফরম (হুবহু একই লে-আউটে আলাদা হিসাব)
      ========================================================================= */}
      {feeCategoryTab === "extended_fee" && (
        <div className="bg-amber-50/40 border border-amber-200 rounded-3xl p-5 space-y-4 shadow-2xs">
          
          {/* খাতের নাম ও ব্যাজ */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-xs font-black">
              2
            </span>
            <div className="min-w-[180px]">
              <select
                value={extendedForm.sector}
                onChange={(e) => setExtendedForm({ ...extendedForm, sector: e.target.value })}
                className="w-full bg-white border border-amber-300 font-bold text-xs text-slate-950 rounded-xl px-3 py-1.5 outline-none cursor-pointer"
              >
                <option value="অতিরিক্ত সেমিস্টার ফি">অতিরিক্ত সেমিস্টার ফি</option>
                <option value="মাসিক বর্ধিত বেতন (৪৮ মাস পর)">মাসিক বর্ধিত বেতন (৪৮ মাস পর)</option>
                <option value="বিলম্বিত সেশন চার্জ">বিলম্বিত সেশন চার্জ</option>
              </select>
            </div>
            <span className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
              <Clock size={11} />
              <span>কোর্স মেয়াদোত্তীর্ণ অতিরিক্ত হিসাব</span>
            </span>
          </div>

          {/* তারিখ ও মাসের সারি */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                সর্বশেষ জমার তারিখ <span className="bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded text-[10px] ml-1">{extendedForm.lastPaymentDate}</span>
              </span>
              <select className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none">
                <option>সর্বশেষ: {extendedForm.lastPaymentDate}</option>
              </select>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                বর্তমান জমার তারিখ
              </span>
              <input
                type="text"
                value={extendedForm.currentPaymentDate}
                onChange={(e) => setExtendedForm({ ...extendedForm, currentPaymentDate: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none"
              />
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                অতিরিক্ত মোট মাস / সেমিস্টার
              </span>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  value={extendedForm.totalMonthsOrSemester}
                  onChange={(e) => setExtendedForm({ ...extendedForm, totalMonthsOrSemester: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 text-center outline-none"
                  placeholder="0"
                />
                <span className="absolute right-3 top-2 text-[10px] text-slate-400">সংখ্যা</span>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                প্রতি মাসের / সেমিস্টারের ফি
              </span>
              <input
                type="number"
                min="0"
                value={extendedForm.feePerUnit}
                onChange={(e) => setExtendedForm({ ...extendedForm, feePerUnit: Number(e.target.value) })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 text-center outline-none"
                placeholder="2000"
              />
            </div>
          </div>

          {/* গাণিতিক ৫টি বক্স (অতিরিক্ত মেয়াদের জন্য স্বাধীন) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-amber-200/80">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                চলতি বকেয়া টাকা
              </label>
              <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 text-center">
                ৳{extendedCalculations.runningDue}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-amber-950 mb-1">
                অতিরিক্ত মেয়াদের পূর্বের বকেয়া
              </label>
              <input
                type="number"
                min="0"
                value={extendedForm.initialExtendedDue}
                onChange={(e) => setExtendedForm({ ...extendedForm, initialExtendedDue: Number(e.target.value) })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 text-center outline-none"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black text-slate-950 mb-1">
                আদায়কৃত টাকা *
              </label>
              <input
                type="number"
                min="0"
                value={extendedForm.collectedAmount}
                onChange={(e) => setExtendedForm({ ...extendedForm, collectedAmount: Number(e.target.value) })}
                className="w-full bg-white border border-teal-600 focus:ring-2 focus:ring-teal-100 rounded-xl px-3 py-2 text-sm font-mono font-black text-teal-950 text-center outline-none"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-amber-700 mb-1">
                আর্থিক মওকুফ
              </label>
              <input
                type="number"
                min="0"
                value={extendedForm.waiverAmount}
                onChange={(e) => setExtendedForm({ ...extendedForm, waiverAmount: Number(e.target.value) })}
                className="w-full bg-white border border-amber-300 focus:ring-2 focus:ring-amber-100 rounded-xl px-3 py-2 text-sm font-mono font-bold text-slate-950 text-center outline-none"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black text-rose-800 mb-1">
                বর্তমান বকেয়া (অতিরিক্ত)
              </label>
              <div className="w-full bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-sm font-mono font-black text-rose-950 text-center">
                ৳{extendedCalculations.remaining.toLocaleString()}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ================= ফুটার সাবমিট বাটন ================= */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={handleSaveVoucher}
          className="bg-teal-700 hover:bg-teal-800 text-white font-black text-xs sm:text-sm px-8 py-3 rounded-2xl transition cursor-pointer shadow-md active:scale-95 flex items-center gap-2"
        >
          <CreditCard size={16} />
          <span>আয় রশিদ সংরক্ষণ ও লেজার আপডেট করুন</span>
        </button>
      </div>

    </div>
  );
}

export default DualOptionIncomeLedgerForm;
