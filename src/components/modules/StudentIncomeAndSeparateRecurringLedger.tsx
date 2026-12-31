import React, { useState, useMemo } from "react";
import {
  CreditCard,
  UserCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Lock
} from "lucide-react";

export function StudentIncomeAndSeparateRecurringLedger() {
  // শিক্ষার্থী তথ্য (Capture 19_2 অনুযায়ী)
  const [studentInfo] = useState({
    idType: "স্থায়ী আইডি নং (ভর্তি সম্পন্ন)",
    studentId: "STU-2026-L002",
    studentName: "আদিবা সুলতানা",
    courseName: "ডিপ্লোমা ইন ল্যাবরেটরি",
    batch: "১৬তম",
    regNo: "REG-2026-6002",
    semester: "১ম সেমিস্টার",
    fourYearTotalContract: 344000, // ৪ বছরের মূল চুক্তি ফি অপরিবর্তিত থাকবে
    baseContractBalance: 36000 // ৪ বছরের মূল চুক্তির অবশিষ্ট বকেয়া
  });

  // ভাউচার মেটা
  const [voucherMeta, setVoucherMeta] = useState({
    voucherNo: "INC-4471",
    challanNo: "",
    paymentMethod: "নগদ (Cash)",
    paymentDate: "24-09-2026"
  });

  // ✅ দুটি বিকল্প টগল স্টেট: "four_year" (চার বছরের চুক্তির ফি) অথবা "extra_semester" (অতিরিক্ত সেমিস্টার ফি)
  const [activeOption, setActiveOption] = useState<"four_year" | "extra_semester">("four_year");

  // ১. অপশন ১: চার বছরের চুক্তির ফি স্টেট (Capture 19_3 অনুযায়ী)
  const [fourYearItem, setFourYearItem] = useState({
    sectorName: "মাসিক বেতন",
    lastPaymentDate: "০১/১২/২০২৬",
    currentPaymentDate: "২৪-০৯-২০২৬",
    monthsCount: 1,
    monthlyFee: 1000,
    runningDue: 1000,
    paidAmount: 1000,
    waiver: 0
  });

  // ২. অপশন ২: অতিরিক্ত সেমিস্টার ফি স্টেট (Capture 19_2 ও 19_3 অনুযায়ী)
  const [recurringItem, setRecurringItem] = useState({
    sectorName: "অতিরিক্ত সেমিস্টার / মাসিক বর্ধিত ফি",
    lastPaymentDate: "০১/১২/২০২৬",
    currentPaymentDate: "২৪-০৯-২০২৬",
    monthlyFee: 1000, // প্রতি মাসের ফি
    // ৪ বছর (৪৮ মাস) পরবর্তী অতিরিক্ত মাসের হিসাব
    extraMonthsOverContract: 24, // যেমন: ৬ষ্ঠ বর্ষের শিক্ষার্থীর ক্ষেত্রে অতিরিক্ত ২৪ মাস
    currentCollectedAmount: 0, // আদায়কৃত টাকা
    waiverAmount: 0 // আর্থিক মওকুফ
  });

  // অপশন ১ এর হিসাব: চলতি বকেয়া টাকা - আদায়কৃত টাকা - আর্থিক মওকুফ
  const fourYearCalculation = useMemo(() => {
    const running = Number(fourYearItem.runningDue) || 0;
    const paid = Number(fourYearItem.paidAmount) || 0;
    const waiver = Number(fourYearItem.waiver) || 0;
    const currentDue = Math.max(0, running - paid - waiver);
    return { currentDue };
  }, [fourYearItem]);

  // অপশন ২ এর হিসাব: চুক্তি ফি অপরিবর্তিত (৩৬,০০০), অতিরিক্ত রিকারিং বকেয়া (২৪,০০০), মোট বকেয়া = (৩৬,০০০ + ২৪,০০০) - আদায় - মওকুফ
  const ledgerCalculation = useMemo(() => {
    const baseContractDue = Number(studentInfo.baseContractBalance) || 36000; // ৩৬,০০০
    const extraMonths = Number(recurringItem.extraMonthsOverContract) || 0; // ২৪ মাস
    const feePerMonth = Number(recurringItem.monthlyFee) || 0; // ১,০০০

    // অতিরিক্ত মেয়াদের রিকারিং বকেয়া
    const extraRecurringDue = extraMonths * feePerMonth; // ২৪,০০০

    // মোট প্রদেয় বকেয়া = চার বছরের চুক্তির বকেয়া + অতিরিক্ত মেয়াদের রিকারিং বকেয়া
    const totalPayableBeforePayment = baseContractDue + extraRecurringDue; // ৬০,০০০

    const collected = Number(recurringItem.currentCollectedAmount) || 0;
    const waiver = Number(recurringItem.waiverAmount) || 0;

    // চূড়ান্ত বর্তমান মোট বকেয়া
    const currentRemainingDue = Math.max(0, totalPayableBeforePayment - (collected + waiver));

    return {
      baseContractDue,
      extraMonths,
      extraRecurringDue,
      currentRemainingDue
    };
  }, [studentInfo, recurringItem]);

  const inputClass =
    "w-full bg-white border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-slate-950 placeholder:text-slate-400 outline-none transition shadow-2xs";

  return (
    <div className="w-full bg-white rounded-3xl border border-slate-200 p-6 space-y-6 font-sans select-none shadow-xs">
      
      {/* ================= হেডার সেকশন ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <h2 className="text-base font-black text-slate-950">
            নতুন আয় / প্রাপ্তি এন্ট্রি ও শিক্ষার্থী লেজার
          </h2>
          <span className="bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold px-3 py-0.5 rounded-full">
            বকেয়া বিদ্যমান: ৳{ledgerCalculation.currentRemainingDue.toLocaleString()}
          </span>
        </div>

        <button
          type="button"
          onClick={() => alert("খাতভিত্তিক জমার হিস্ট্রি প্রস্তুত হচ্ছে")}
          className="text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3.5 py-1.5 rounded-xl transition cursor-pointer"
        >
          খাতভিত্তিক জমার হিস্ট্রি
        </button>
      </div>

      {/* ================= শিক্ষার্থী আইডি ও স্ট্যাটাস ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div>
          <label className="block text-xs font-black text-slate-950 mb-1">
            আইডির ধরন নির্বাচন করুন *
          </label>
          <select value={studentInfo.idType} disabled className={inputClass}>
            <option>{studentInfo.idType}</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-black text-slate-950">
              শিক্ষার্থীর আইডি নং প্রদান করুন *
            </label>
            <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.2 rounded border border-teal-200">
              ৭৪ টি আইডি উপলব্ধ
            </span>
          </div>
          <select value={studentInfo.studentId} disabled className={inputClass}>
            <option>{studentInfo.studentId}</option>
          </select>
        </div>

        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 flex items-center gap-2.5">
          <UserCheck className="text-emerald-700 shrink-0" size={20} />
          <div>
            <div className="text-xs font-black text-emerald-950">
              চিহ্নিত হয়েছে: {studentInfo.studentName}
            </div>
            <div className="text-[11px] text-emerald-800 font-medium">
              {studentInfo.courseName} • {studentInfo.batch} — আনলক ও অটো-ফিল্ড
            </div>
          </div>
        </div>
      </div>

      {/* ================= ভাউচার ও ট্রানজ্যাকশন মেটা ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50/60 p-4 rounded-2xl border border-slate-200">
        <div>
          <label className="block text-xs font-black text-slate-950 mb-1">
            আয়ের ভাউচার নং *
          </label>
          <input
            type="text"
            readOnly
            value={voucherMeta.voucherNo}
            className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-mono font-black text-slate-900 outline-none cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs font-black text-slate-950 mb-1">
            বিল / চালান / রশিদ নং
          </label>
          <input
            type="text"
            placeholder="যেমন: INV-2026 বা রশিদ নং"
            value={voucherMeta.challanNo}
            onChange={(e) => setVoucherMeta({ ...voucherMeta, challanNo: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-black text-slate-950 mb-1">
            প্রাপ্তির মাধ্যম
          </label>
          <select
            value={voucherMeta.paymentMethod}
            onChange={(e) => setVoucherMeta({ ...voucherMeta, paymentMethod: e.target.value })}
            className={inputClass}
          >
            <option value="নগদ (Cash)">নগদ (Cash)</option>
            <option value="ব্যাংক জমা (Bank Deposit)">ব্যাংক জমা (Bank Deposit)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-black text-slate-950 mb-1">
            জমার তারিখ
          </label>
          <input
            type="text"
            value={voucherMeta.paymentDate}
            onChange={(e) => setVoucherMeta({ ...voucherMeta, paymentDate: e.target.value })}
            className={`${inputClass} font-mono`}
          />
        </div>
      </div>

      {/* ================= শিক্ষার্থীর মূল ৪ বছরের তথ্য ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div>
          <span className="text-[11px] font-bold text-slate-500 block">শিক্ষার্থীর নাম</span>
          <div className="text-sm font-black text-slate-950 mt-0.5">{studentInfo.studentName}</div>
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-500 block">কোর্সের নাম</span>
          <div className="text-sm font-black text-slate-950 mt-0.5">{studentInfo.courseName}</div>
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-500 block">রেজিস্ট্রেশন নং</span>
          <div className="text-sm font-mono font-bold text-slate-950 mt-0.5">{studentInfo.regNo}</div>
        </div>
        {/* ৪ বছরের সর্বমোট চুক্তি ফি একই থাকবে */}
        <div>
          <span className="text-[11px] font-bold text-slate-500 block">চার বছরের সর্বমোট চুক্তি ফি (অপরিবর্তিত)</span>
          <div className="text-sm font-mono font-black text-indigo-950 mt-0.5">
            ৳{studentInfo.fourYearTotalContract.toLocaleString()}
          </div>
        </div>
      </div>

      {/* ================= আয়ের খাতসমূহ (ডুয়েল লজিক টেবিল) ================= */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-black text-slate-950 flex items-center gap-1.5">
              <span className="text-emerald-700">❖</span> আয়ের খাতসমূহ (ডুয়েল লজিক টেবিল):
            </span>

            {/* ১. দুটি টগল / ট্যাব অপশন পাশাপাশি (Capture 19_3) */}
            <div className="inline-flex items-center p-1 bg-slate-200/80 rounded-xl border border-slate-300 shadow-2xs">
              <button
                type="button"
                onClick={() => setActiveOption("four_year")}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
                  activeOption === "four_year"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-700 hover:text-slate-950 hover:bg-slate-100/70"
                }`}
              >
                <Lock size={12} className={activeOption === "four_year" ? "text-white" : "text-slate-500"} />
                <span>চার বছরের চুক্তির ফি</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveOption("extra_semester")}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
                  activeOption === "extra_semester"
                    ? "bg-amber-500 text-amber-950 shadow-xs border border-amber-600"
                    : "text-slate-700 hover:text-slate-950 hover:bg-slate-100/70"
                }`}
              >
                <Clock size={12} className={activeOption === "extra_semester" ? "text-amber-950" : "text-amber-600"} />
                <span>অতিরিক্ত সেমিস্টার ফি</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer transition hover:bg-teal-100"
          >
            <Plus size={13} />
            <span>+ ++ খাত যোগ (Add Multi-Entry)</span>
          </button>
        </div>

        {/* =========================================================================
             OPTION 1: [চার বছরের চুক্তির ফি] (Exact Capture 19_3 Structure)
           ========================================================================= */}
        {activeOption === "four_year" && (
          <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-4">
            {/* LINE 1: খাতের নাম, সর্বশেষ জমার তারিখ, বর্তমান জমার তারিখ, মোট মাস, প্রতি মাসের ফি */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
              <div className="lg:col-span-1">
                <span className="text-[11px] font-black text-slate-700 block mb-1">খাতের নাম</span>
                <select
                  value={fourYearItem.sectorName}
                  onChange={(e) => setFourYearItem({ ...fourYearItem, sectorName: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-950 outline-none"
                >
                  <option value="মাসিক বেতন">মাসিক বেতন</option>
                  <option value="উন্নয়ন ফি">উন্নয়ন ফি</option>
                  <option value="প্রেক্টিক্যাল ফি">প্রেক্টিক্যাল ফি</option>
                  <option value="হোস্টেল ফি">হোস্টেল ফি</option>
                </select>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-500 block mb-1">সর্বশেষ জমার তারিখ</span>
                <div className="text-xs font-mono font-bold text-slate-800 bg-white border border-slate-200 px-3 py-2 rounded-xl">
                  {fourYearItem.lastPaymentDate}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-500 block mb-1">বর্তমান জমার তারিখ</span>
                <input
                  type="text"
                  value={fourYearItem.currentPaymentDate}
                  onChange={(e) => setFourYearItem({ ...fourYearItem, currentPaymentDate: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none"
                />
              </div>

              <div>
                <span className="text-[11px] font-black text-slate-700 block mb-1">মোট মাস</span>
                <input
                  type="number"
                  min="0"
                  value={fourYearItem.monthsCount}
                  onChange={(e) => {
                    const months = Math.max(0, Number(e.target.value) || 0);
                    const running = months * (fourYearItem.monthlyFee || 0);
                    setFourYearItem({ ...fourYearItem, monthsCount: months, runningDue: running, paidAmount: running });
                  }}
                  className="w-full bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none text-center"
                />
              </div>

              <div>
                <span className="text-[11px] font-black text-slate-700 block mb-1">প্রতি মাসের ফি</span>
                <input
                  type="number"
                  min="0"
                  value={fourYearItem.monthlyFee}
                  onChange={(e) => {
                    const rate = Number(e.target.value) || 0;
                    const running = (fourYearItem.monthsCount || 0) * rate;
                    setFourYearItem({ ...fourYearItem, monthlyFee: rate, runningDue: running, paidAmount: running });
                  }}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none text-center"
                />
              </div>
            </div>

            {/* LINE 2: চলতি বকেয়া টাকা, চার বছরের চুক্তির অবশিষ্ট বকেয়া, আদায়কৃত টাকা *, আর্থিক মওকুফ, বর্তমান বকেয়া */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-200">
              {/* বক্স ১: চলতি বকেয়া টাকা */}
              <div>
                <label className="block text-[11px] font-black text-slate-700 mb-1">
                  চলতি বকেয়া টাকা
                </label>
                <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-black text-slate-900 text-center">
                  ৳{fourYearItem.runningDue.toLocaleString()}
                </div>
              </div>

              {/* বক্স ২: চার বছরের চুক্তির অবশিষ্ট বকেয়া (লকড) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-black text-slate-700">
                    চার বছরের চুক্তির অবশিষ্ট বকেয়া
                  </label>
                  <span className="text-[10px] font-bold text-slate-600 bg-slate-200 border border-slate-300 px-1 py-0.2 rounded flex items-center gap-0.5">
                    <Lock size={9} /> লকড
                  </span>
                </div>
                <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-black text-slate-900 text-center cursor-not-allowed">
                  ৳{studentInfo.baseContractBalance.toLocaleString()}
                </div>
              </div>

              {/* বক্স ৩: আদায়কৃত টাকা * */}
              <div>
                <label className="block text-[11px] font-black text-slate-950 mb-1">
                  আদায়কৃত টাকা *
                </label>
                <input
                  type="number"
                  min="0"
                  value={fourYearItem.paidAmount}
                  onChange={(e) => setFourYearItem({ ...fourYearItem, paidAmount: Number(e.target.value) || 0 })}
                  className="w-full bg-white border-2 border-emerald-500 focus:border-emerald-600 rounded-xl px-3 py-2 text-xs font-mono font-black text-slate-950 outline-none text-center"
                  placeholder="0"
                />
              </div>

              {/* বক্স ৪: আর্থিক মওকুফ */}
              <div>
                <label className="block text-[11px] font-black text-amber-900 mb-1">
                  আর্থিক মওকুফ
                </label>
                <input
                  type="number"
                  min="0"
                  value={fourYearItem.waiver}
                  onChange={(e) => {
                    const w = Number(e.target.value) || 0;
                    setFourYearItem({ ...fourYearItem, waiver: w, ...(w > 0 ? { paidAmount: 0 } : {}) });
                  }}
                  className="w-full bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none text-center"
                  placeholder="0"
                />
              </div>

              {/* বক্স ৫: বর্তমান বকেয়া */}
              <div>
                <label className="block text-[11px] font-black text-rose-800 mb-1">
                  বর্তমান বকেয়া
                </label>
                <div className="w-full bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-xs font-mono font-black text-rose-950 text-center">
                  ৳{fourYearCalculation.currentDue.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
             OPTION 2: [অতিরিক্ত সেমিস্টার ফি] (Dedicated Over-Tenancy Structure)
           ========================================================================= */}
        {activeOption === "extra_semester" && (
          <div className="bg-amber-50/40 border border-amber-300 rounded-2xl p-4 space-y-4">
            {/* LINE 1: খাতের নাম, সর্বশেষ জমার তারিখ, বর্তমান জমার তারিখ, অতিরিক্ত অতিক্রান্ত মাস, প্রতি মাসের ফি */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
              <div className="lg:col-span-1">
                <span className="text-[11px] font-black text-amber-950 block mb-1">খাতের নাম</span>
                <select
                  value={recurringItem.sectorName}
                  onChange={(e) => setRecurringItem({ ...recurringItem, sectorName: e.target.value })}
                  className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-950 outline-none"
                >
                  <option value="অতিরিক্ত সেমিস্টার / মাসিক বর্ধিত ফি">অতিরিক্ত সেমিস্টার / মাসিক বর্ধিত ফি</option>
                  <option value="মাসিক বেতন (বর্ধিত মেয়াদ)">মাসিক বেতন (বর্ধিত মেয়াদ)</option>
                  <option value="উন্নয়ন ফি (বর্ধিত)">উন্নয়ন ফি (বর্ধিত)</option>
                  <option value="হোস্টেল ফি (বর্ধিত)">হোস্টেল ফি (বর্ধিত)</option>
                </select>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-500 block mb-1">সর্বশেষ জমার তারিখ</span>
                <div className="text-xs font-mono font-bold text-slate-800 bg-white border border-slate-200 px-3 py-2 rounded-xl">
                  {recurringItem.lastPaymentDate}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-500 block mb-1">বর্তমান জমার তারিখ</span>
                <input
                  type="text"
                  value={recurringItem.currentPaymentDate}
                  onChange={(e) => setRecurringItem({ ...recurringItem, currentPaymentDate: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none"
                />
              </div>

              {/* ৪ বছর (৪৮ মাস) পরবর্তী অতিরিক্ত মাসের ইনপুট */}
              <div>
                <span className="text-[11px] font-black text-amber-900 block mb-1" title="৪৮ মাসের পর অতিরিক্ত যত মাস অতিক্রম করেছে">
                  অতিরিক্ত অতিক্রান্ত মাস (৪৮ মাস পরবর্তী)
                </span>
                <input
                  type="number"
                  min="0"
                  value={recurringItem.extraMonthsOverContract}
                  onChange={(e) => setRecurringItem({ ...recurringItem, extraMonthsOverContract: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full bg-amber-50 border-2 border-amber-400 rounded-xl px-3 py-2 text-xs font-mono font-black text-amber-950 outline-none text-center"
                  placeholder="যেমন: ২৪"
                />
              </div>

              <div>
                <span className="text-[11px] font-black text-slate-700 block mb-1">প্রতি মাসের ফি</span>
                <input
                  type="number"
                  min="0"
                  value={recurringItem.monthlyFee}
                  onChange={(e) => setRecurringItem({ ...recurringItem, monthlyFee: Number(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none text-center"
                />
              </div>
            </div>

            {/* ================= LINE 2: ৫টি পৃথক ডেডিকেটেড বক্স ================= */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-amber-200">
              
              {/* বক্স ১: চার বছরের চুক্তির অবশিষ্ট বকেয়া (অপরিবর্তিত ৩৬,০০০) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    চার বছরের চুক্তির অবশিষ্ট বকেয়া
                  </label>
                  <span className="text-[10px] font-bold text-slate-600 bg-slate-200 border border-slate-300 px-1 py-0.2 rounded flex items-center gap-0.5">
                    <Lock size={9} /> অপরিবর্তিত
                  </span>
                </div>
                <div className="w-full bg-slate-100 border-2 border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-black text-slate-900 text-center cursor-not-allowed">
                  ৳{studentInfo.baseContractBalance.toLocaleString()}
                </div>
              </div>

              {/* বক্স ২: অতিরিক্ত মেয়াদের রিকারিং বকেয়া (স্বয়ংক্রিয় গণনাকৃত: ২৪ × ১,০০০) */}
              <div>
                <label className="block text-[11px] font-black text-amber-900 mb-1">
                  অতিরিক্ত মেয়াদের রিকারিং বকেয়া
                </label>
                <div className="w-full bg-amber-100 border-2 border-amber-400 rounded-xl px-3 py-2 text-xs font-mono font-black text-amber-950 text-center">
                  ৳{ledgerCalculation.extraRecurringDue.toLocaleString()}
                  <span className="text-[10px] text-amber-800 block font-normal">
                    ({ledgerCalculation.extraMonths} মাস × ৳{recurringItem.monthlyFee.toLocaleString()})
                  </span>
                </div>
              </div>

              {/* বক্স ৩: আদায়কৃত টাকা * */}
              <div>
                <label className="block text-[11px] font-black text-slate-950 mb-1">
                  আদায়কৃত টাকা *
                </label>
                <input
                  type="number"
                  min="0"
                  value={recurringItem.currentCollectedAmount}
                  onChange={(e) => setRecurringItem({ ...recurringItem, currentCollectedAmount: Number(e.target.value) || 0 })}
                  className="w-full bg-white border-2 border-emerald-500 focus:border-emerald-600 rounded-xl px-3 py-2 text-xs font-mono font-black text-slate-950 outline-none text-center"
                  placeholder="0"
                />
              </div>

              {/* বক্স ৪: আর্থিক মওকুফ */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  আর্থিক মওকুফ
                </label>
                <input
                  type="number"
                  min="0"
                  value={recurringItem.waiverAmount}
                  onChange={(e) => {
                    const w = Number(e.target.value) || 0;
                    setRecurringItem({ ...recurringItem, waiverAmount: w, ...(w > 0 ? { currentCollectedAmount: 0 } : {}) });
                  }}
                  className="w-full bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none text-center"
                  placeholder="0"
                />
              </div>

              {/* বক্স ৫: বর্তমান মোট বকেয়া = (৩৬,০০০ + ২৪,০০০) - আদায়কৃত - মওকুফ */}
              <div>
                <label className="block text-[11px] font-black text-rose-800 mb-1">
                  বর্তমান মোট বকেয়া
                </label>
                <div className="w-full bg-rose-50 border-2 border-rose-300 rounded-xl px-3 py-2 text-xs font-mono font-black text-rose-950 text-center">
                  ৳{ledgerCalculation.currentRemainingDue.toLocaleString()}
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* ================= সাবমিট বাটন ================= */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={() => alert("আয় ও শিক্ষার্থী লেজার সফলভাবে সংরক্ষিত হয়েছে!")}
          className="bg-teal-700 hover:bg-teal-800 text-white font-black text-xs sm:text-sm px-8 py-3 rounded-2xl transition cursor-pointer shadow-md active:scale-95 flex items-center gap-2"
        >
          <CreditCard size={16} />
          <span>আয় রশিদ সংরক্ষণ ও লেজার আপডেট করুন</span>
        </button>
      </div>

    </div>
  );
}

export default StudentIncomeAndSeparateRecurringLedger;
