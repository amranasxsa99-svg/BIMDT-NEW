import React, { useState, useMemo } from "react";
import {
  CreditCard,
  UserCheck,
  Calendar,
  AlertCircle,
  Plus,
  Trash2,
  CheckCircle2,
  FileText,
  Clock
} from "lucide-react";

export function StudentIncomeAndExtendedLedger() {
  // ১. শিক্ষার্থী প্রোফাইল স্টেট
  const [studentInfo, setStudentInfo] = useState({
    idType: "স্থায়ী আইডি নং (ভর্তি সম্পন্ন)",
    studentId: "STU-2026-L002",
    studentName: "আদিবা সুলতানা",
    courseName: "ডিপ্লোমা ইন ল্যাবরেটরি",
    batch: "১৬তম",
    regNo: "REG-2026-6002",
    semester: "১ম সেমিস্টার",
    fourYearTotalContract: 344000,
    baseContractBalance: 36000, // ৪ বছরের মূল চুক্তির অবশিষ্ট বকেয়া

    // ✅ নতুন বর্ধিত মেয়াদের ফিচার স্টেট
    tenancyStatus: "extended", // "regular" | "extended"
    extendedYear: "৬ষ্ঠ বর্ষ", // ৫ম বর্ষ, ৬ষ্ঠ বর্ষ, ৭ম বর্ষ, ৮ম বর্ষ
    extraMonthsPassed: 24, // ৪ বছর (৪৮ মাস) অতিক্রমের পর অতিরিক্ত ২৪ মাস অতিবাহিত
    extendedMonthlyRate: 1000 // অতিরিক্ত প্রতি মাসের জন্য ধার্যকৃত মাসিক ফি
  });

  // ২. ভাউচার ও ট্রানজ্যাকশন মেটা
  const [voucherMeta, setVoucherMeta] = useState({
    voucherNo: "INC-4471",
    challanNo: "",
    paymentMethod: "নগদ (Cash)",
    paymentDate: "10-10-2026"
  });

  // ৩. রিকারিং আয়ের খাত স্টেট (ডুয়েল লজিক)
  const [recurringItem, setRecurringItem] = useState({
    sectorName: "মাসিক বেতন",
    lastPaymentDate: "01/12/2026",
    currentPaymentDate: "10-10-2026",
    paidMonths: 0,
    monthlyFee: 0,
    currentCollectedAmount: 0, // আজকের আদায়কৃত টাকা
    waiverAmount: 0 // আর্থিক মওকুফ
  });

  // ৪. অতিরিক্ত মেয়াদের গাণিতিক অটো-ক্যালকুলেশন
  const extendedPeriodCalculations = useMemo(() => {
    const isExtended = studentInfo.tenancyStatus === "extended";
    const extraMonths = isExtended ? Number(studentInfo.extraMonthsPassed) || 0 : 0;
    const rate = isExtended ? Number(studentInfo.extendedMonthlyRate) || 0 : 0;

    // অতিরিক্ত মেয়াদের পাওনা
    const extraPeriodDue = extraMonths * rate;

    // মোট প্রদেয় রিকারিং বকেয়া (৪ বছরের মূল বকেয়া + বর্ধিত মেয়াদের বকেয়া)
    const totalDueBeforePayment = Number(studentInfo.baseContractBalance) + extraPeriodDue;

    // বর্তমান বকেয়া
    const currentRemainingDue = Math.max(
      0,
      totalDueBeforePayment -
        (Number(recurringItem.currentCollectedAmount) || 0) -
        (Number(recurringItem.waiverAmount) || 0)
    );

    return {
      isExtended,
      extraMonths,
      rate,
      extraPeriodDue,
      totalDueBeforePayment,
      currentRemainingDue
    };
  }, [studentInfo, recurringItem]);

  const inputClass =
    "w-full bg-white border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 rounded-xl px-3.5 py-2 text-sm font-bold text-slate-950 placeholder:text-slate-400 outline-none transition shadow-2xs";

  return (
    <div className="w-full bg-white rounded-3xl border border-slate-200 p-6 space-y-6 font-sans shadow-xs select-none">
      
      {/* ================= হেডার সেকশন ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <h2 className="text-base font-black text-slate-950">
            নতুন আয় / প্রাপ্তি এন্ট্রি ও শিক্ষার্থী লেজার
          </h2>
          <span className="bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold px-3 py-0.5 rounded-full">
            মোট সমন্বিত বকেয়া: ৳{extendedPeriodCalculations.currentRemainingDue.toLocaleString()}
          </span>
        </div>

        <button
          type="button"
          onClick={() => alert("খাতভিত্তিক জমার হিস্ট্রি উইন্ডো প্রদর্শিত হচ্ছে")}
          className="text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3.5 py-1.5 rounded-xl transition cursor-pointer"
        >
          খাতভিত্তিক জমার হিস্ট্রি
        </button>
      </div>

      {/* ================= শিক্ষার্থী আইডি নির্বাচন ও তথ্য কার্ড ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div>
          <label className="block text-xs font-black text-slate-950 mb-1">
            আইডির ধরন নির্বাচন করুন *
          </label>
          <select
            value={studentInfo.idType}
            onChange={(e) => setStudentInfo({ ...studentInfo, idType: e.target.value })}
            className={inputClass}
          >
            <option value="স্থায়ী আইডি নং (ভর্তি সম্পন্ন)">স্থায়ী আইডি নং (ভর্তি সম্পন্ন)</option>
            <option value="অস্থায়ী আইডি নং">অস্থায়ী আইডি নং</option>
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
          <select
            value={studentInfo.studentId}
            onChange={(e) => setStudentInfo({ ...studentInfo, studentId: e.target.value })}
            className={inputClass}
          >
            <option value="STU-2026-L002">STU-2026-L002</option>
            <option value="STU-2026-L003">STU-2026-L003</option>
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

      {/* ================= ভাউচার ও প্রাপ্তির মাধ্যম ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50/60 p-4 rounded-2xl border border-slate-200">
        <div>
          <label className="block text-xs font-black text-slate-950 mb-1">
            আয়ের ভাউচার নং *
          </label>
          <input
            type="text"
            readOnly
            value={voucherMeta.voucherNo}
            className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-mono font-black text-slate-900 outline-none"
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
            <option value="বিকাশ / নগদ (MFS)">বিকাশ / নগদ (MFS)</option>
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

      {/* ================= শিক্ষার্থীর প্রাথমিক চুক্তি ও বর্ধিত মেয়াদ কনফিগারেশন ================= */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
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
          <div>
            <span className="text-[11px] font-bold text-slate-500 block">চার বছরের সর্বমোট চুক্তি ফি</span>
            <div className="text-sm font-mono font-black text-indigo-950 mt-0.5">
              ৳{studentInfo.fourYearTotalContract.toLocaleString()}
            </div>
          </div>
        </div>

        {/* ✅ নতুন সংযুক্ত: বর্ধিত মেয়াদ (ইয়ার ড্রপ / অতিরিক্ত সময়) কনফিগারেশন প্যানেল */}
        <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/70 pb-2">
            <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
              <Clock size={15} className="text-amber-700" />
              <span>কোর্স মেয়াদ অবস্থা ও বিলম্বিত সেশন ট্র্যাকিং (রিকারিং খাতের জন্য)</span>
            </span>

            {/* স্ট্যাটাস টগল */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">কোর্সের সময়কাল:</span>
              <select
                value={studentInfo.tenancyStatus}
                onChange={(e) => setStudentInfo({ ...studentInfo, tenancyStatus: e.target.value })}
                className="bg-white border border-amber-300 font-bold text-xs text-amber-950 rounded-xl px-3 py-1.5 outline-none cursor-pointer"
              >
                <option value="regular">নিয়মিত শিক্ষার্থী (৪ বছর / ৪৮ মাস)</option>
                <option value="extended">বর্ধিত মেয়াদী (৫ম - ৮ম বছর / ইয়ার ড্রপ)</option>
              </select>
            </div>
          </div>

          {/* বর্ধিত মেয়াদের বিস্তারিত ইনপুটসমূহ */}
          {studentInfo.tenancyStatus === "extended" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              <div>
                <label className="block text-xs font-black text-amber-950 mb-1">
                  বর্তমান সেশন / বর্ষ *
                </label>
                <select
                  value={studentInfo.extendedYear}
                  onChange={(e) => setStudentInfo({ ...studentInfo, extendedYear: e.target.value })}
                  className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-950 outline-none"
                >
                  <option value="৫ম বর্ষ">৫ম বর্ষ (৪৯ - ৬০ মাস)</option>
                  <option value="৬ষ্ঠ বর্ষ">৬ষ্ঠ বর্ষ (৬১ - ৭২ মাস)</option>
                  <option value="৭ম বর্ষ">৭ম বর্ষ (৭৩ - ৮৪ মাস)</option>
                  <option value="৮ম বর্ষ">৮ম বর্ষ (৮৫ - ৯৬ মাস)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-amber-950 mb-1">
                  অতিরিক্ত অতিক্রান্ত মাস সংখ্যা *
                </label>
                <input
                  type="number"
                  min="1"
                  max="48"
                  value={studentInfo.extraMonthsPassed}
                  onChange={(e) =>
                    setStudentInfo({ ...studentInfo, extraMonthsPassed: Number(e.target.value) })
                  }
                  className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none"
                  placeholder="যেমন: ২৪ মাস"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-amber-950 mb-1">
                  বর্ধিত মাসিক ফি (টাকা) *
                </label>
                <input
                  type="number"
                  min="0"
                  value={studentInfo.extendedMonthlyRate}
                  onChange={(e) =>
                    setStudentInfo({ ...studentInfo, extendedMonthlyRate: Number(e.target.value) })
                  }
                  className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none"
                  placeholder="যেমন: ১০০০"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= আয়ের খাতসমূহ (ডুয়েল লজিক টেবিল) ================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="text-xs font-black text-slate-950">
            আয়ের খাতসমূহ (ডুয়েল লজিক টেবিল)
          </span>
          <button
            type="button"
            onClick={() => alert("নতুন খাত যোগ করার অপশন সক্রিয়")}
            className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-xl flex items-center gap-1 cursor-pointer"
          >
            <Plus size={13} />
            <span>+ ++ খাত যোগ (Add Multi-Entry)</span>
          </button>
        </div>

        {/* রিকারিং খাতের সমন্বিত কার্ড */}
        <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
            <div>
              <span className="text-[11px] font-black text-slate-700 block mb-1">খাতের নাম</span>
              <select
                value={recurringItem.sectorName}
                onChange={(e) => setRecurringItem({ ...recurringItem, sectorName: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-950 outline-none"
              >
                <option value="মাসিক বেতন">মাসিক বেতন (রিকারিং খাত)</option>
                <option value="সেমিস্টার পরীক্ষা ফি">সেমিস্টার পরীক্ষা ফি</option>
                <option value="হোস্টেল চার্জ">হোস্টেল চার্জ (রিকারিং)</option>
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

            <div>
              <span className="text-[11px] font-bold text-slate-500 block mb-1">স্ট্যাটাস</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-xl">
                <CheckCircle2 size={13} />
                <span>পরিশোধ প্রক্রিয়াধীন</span>
              </span>
            </div>
          </div>

          {/* গাণিতিক সমন্বয় রো (৪ বছরের মূল বকেয়া + বর্ধিত মেয়াদের পাওনা) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-200">
            {/* ৪ বছরের মূল বকেয়া */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                ৪ বছরের মূল বকেয়া
              </label>
              <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800">
                ৳{studentInfo.baseContractBalance.toLocaleString()}
              </div>
            </div>

            {/* বর্ধিত মেয়াদের পাওনা */}
            <div>
              <label className="block text-[11px] font-bold text-amber-900 mb-1">
                বর্ধিত মেয়াদের অতিরিক্ত পাওনা
              </label>
              <div className="w-full bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs font-mono font-black text-amber-950">
                + ৳{extendedPeriodCalculations.extraPeriodDue.toLocaleString()}
                <span className="text-[10px] text-amber-700 block font-normal">
                  ({extendedPeriodCalculations.extraMonths} মাস × ৳{extendedPeriodCalculations.rate})
                </span>
              </div>
            </div>

            {/* আজকের আদায়কৃত টাকা */}
            <div>
              <label className="block text-[11px] font-black text-slate-950 mb-1">
                আজকের আদায়কৃত টাকা *
              </label>
              <input
                type="number"
                min="0"
                value={recurringItem.currentCollectedAmount}
                onChange={(e) =>
                  setRecurringItem({ ...recurringItem, currentCollectedAmount: Number(e.target.value) })
                }
                className="w-full bg-white border border-teal-600 focus:ring-2 focus:ring-teal-100 rounded-xl px-3 py-2 text-sm font-mono font-black text-teal-950 outline-none"
                placeholder="0"
              />
            </div>

            {/* আর্থিক মওকুফ */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                আর্থিক মওকুফ
              </label>
              <input
                type="number"
                min="0"
                value={recurringItem.waiverAmount}
                onChange={(e) =>
                  setRecurringItem({ ...recurringItem, waiverAmount: Number(e.target.value) })
                }
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono font-bold text-slate-950 outline-none"
                placeholder="0"
              />
            </div>

            {/* বর্তমান চূড়ান্ত বকেয়া */}
            <div>
              <label className="block text-[11px] font-black text-rose-800 mb-1">
                বর্তমান বকেয়া
              </label>
              <div className="w-full bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-sm font-mono font-black text-rose-950">
                ৳{extendedPeriodCalculations.currentRemainingDue.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= সাবমিট বাটন ================= */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={() => alert("আয় ও শিক্ষার্থী লেজার সফলভাবে সমন্বিত ও সংরক্ষিত হয়েছে!")}
          className="bg-teal-700 hover:bg-teal-800 text-white font-black text-xs sm:text-sm px-8 py-3 rounded-2xl transition cursor-pointer shadow-md active:scale-95 flex items-center gap-2"
        >
          <CreditCard size={16} />
          <span>আয় রশিদ সংরক্ষণ ও লেজার আপডেট করুন</span>
        </button>
      </div>

    </div>
  );
}

export default StudentIncomeAndExtendedLedger;
export { StudentIncomeAndSeparateRecurringLedger } from "./StudentIncomeAndSeparateRecurringLedger";
