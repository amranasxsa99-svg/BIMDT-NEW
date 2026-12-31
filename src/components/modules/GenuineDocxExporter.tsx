import React, { useState, useEffect } from "react";
import {
  exportDebitVoucherToWord,
  exportAuditStatementToWord,
  exportTestimonialToWord,
  getInstitutionInfoFromStorage,
} from "../../lib/wordExportEngine";
import { FileDown, CheckCircle2, FileSpreadsheet, Award, FileText, Check } from "lucide-react";

export default function GenuineDocxExporter() {
  const [institutionInfo, setInstitutionInfo] = useState(() => getInstitutionInfoFromStorage());

  useEffect(() => {
    const handleUpdate = () => {
      setInstitutionInfo(getInstitutionInfoFromStorage());
    };
    window.addEventListener("erp_institution_info_updated", handleUpdate);
    return () => window.removeEventListener("erp_institution_info_updated", handleUpdate);
  }, []);

  const [paperConfig, setPaperConfig] = useState({
    size: "a4",
    orientation: "portrait",
  });

  const [activeDocType, setActiveDocType] = useState<"voucher" | "statement" | "testimonial">("voucher");
  const [isGenerating, setIsGenerating] = useState(false);
  const [successNotice, setSuccessNotice] = useState("");

  const [voucherData, setVoucherData] = useState({
    id: "EXP-802",
    date: new Date().toISOString().split("T")[0],
    time: "০৩:১৫ PM",
    category: "অফিস স্টেশনারি ও পরিচালন ব্যয়",
    spentBy: "মো: আরিফুল ইসলাম",
    designation: "অফিস সহকারী",
    method: "ক্যাশ (নগদ)",
    amount: 1850,
    description: "ভর্তি ফরম ও পরীক্ষার খাতা প্রিন্টিং পেপার ও স্টেশনারি সামগ্রী",
  });

  const generateWordDoc = async () => {
    setIsGenerating(true);
    try {
      if (activeDocType === "voucher") {
        exportDebitVoucherToWord(voucherData, institutionInfo);
        const filename = `Debit_Voucher_${voucherData.id}_${voucherData.date}.doc`;
        setSuccessNotice(`"${filename}" সফলভাবে ডাউনলোড হয়েছে! এটি অফিসিয়াল MS Word এ কোনো XML ত্রুটি ছাড়াই সরাসরি ওপেন ও প্রিন্ট করা যাবে।`);
      } else if (activeDocType === "statement") {
        exportAuditStatementToWord(
          {
            periodTitle: voucherData.date,
            totalIncome: 145000,
            totalExpense: 88500,
            netBalance: 56500,
            records: [
              {
                id: "1",
                date: voucherData.date,
                type: "income",
                category: "শিক্ষার্থী ভর্তি ও সেশন ফি",
                description: "১ম সেমিস্টার ভর্তি ও রেজিস্ট্রেশন ফি",
                amount: 85000,
              },
              {
                id: "2",
                date: voucherData.date,
                type: "expense",
                category: voucherData.category,
                description: voucherData.description,
                amount: Number(voucherData.amount),
              },
              {
                id: "3",
                date: voucherData.date,
                type: "income",
                category: "ল্যাব ও ব্যবহারিক ফি",
                description: "ডেন্টাল ও মেডিকেল ল্যাব প্র্যাকটিকাল ফি",
                amount: 60000,
              },
            ],
          },
          institutionInfo
        );
        const filename = `Audit_Statement_${voucherData.date}.doc`;
        setSuccessNotice(`"${filename}" সফলভাবে ডাউনলোড হয়েছে! এটি অফিসিয়াল MS Word এ ওপেন করে এডিট ও প্রিন্ট করতে পারবেন।`);
      } else {
        exportTestimonialToWord(
          {
            id: "STU-1001",
            enrollmentNo: "BIMDT-2024-041",
            nameBn: "আরিফুল ইসলাম",
            nameEn: "ARIFUL ISLAM",
            fatherName: "রফিকুল ইসলাম",
            motherName: "রোকেয়া বেগম",
            department: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
            session: "২০২৪-২০২৫",
            passingYear: "২০২৬",
            gpa: "৩.৮৫",
            conduct: "উত্তম ও প্রশংসনীয়",
          },
          institutionInfo
        );
        const filename = `Testimonial_STU-1001.doc`;
        setSuccessNotice(`"${filename}" সফলভাবে ডাউনলোড হয়েছে! এটি অফিসিয়াল MS Word এ সরাসরি ওপেন হবে।`);
      }
      setTimeout(() => setSuccessNotice(""), 6000);
    } catch (err) {
      console.error("Word export error:", err);
      alert("ডকুমেন্ট তৈরিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 p-4 sm:p-8 flex justify-center items-center font-sans">
      {successNotice && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-bold animate-bounce">
          <CheckCircle2 size={18} />
          <span>{successNotice}</span>
        </div>
      )}

      <div className="max-w-2xl w-full bg-white dark:bg-[#0F172A] rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <FileText className="text-indigo-600 dark:text-indigo-400" /> অফিশিয়াল MS Word এক্সপোর্টার (Native WordML)
            </h2>
            <span className="text-[11px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Check size={12} /> XML ত্রুটিমুক্ত (.doc)
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Microsoft Word-এর সকল ভার্সনে (2007/2010/2016/2021/365) কোনো ত্রুটি বা ওয়ার্নিং ছাড়া সরাসরি খোলার উপযোগী ফরম্যাট
          </p>
        </div>

        {/* ডকুমেন্টের ধরন নির্বাচন */}
        <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setActiveDocType("voucher")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeDocType === "voucher"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <FileText size={14} /> ডেবিট ভাউচার
          </button>
          <button
            type="button"
            onClick={() => setActiveDocType("statement")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeDocType === "statement"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <FileSpreadsheet size={14} /> আয়-ব্যয় অডিট বিবরণী
          </button>
          <button
            type="button"
            onClick={() => setActiveDocType("testimonial")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeDocType === "testimonial"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <Award size={14} /> প্রশংসাপত্র (Testimonial)
          </button>
        </div>

        {/* কনফিগারেশন */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl text-xs border border-slate-200 dark:border-slate-800">
          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">পেপারের সাইজ</label>
            <select
              value={paperConfig.size}
              onChange={(e) => setPaperConfig({ ...paperConfig, size: e.target.value })}
              className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="a4">A4 সাইজ (8.27 × 11.69 ইঞ্চি)</option>
              <option value="legal">Legal সাইজ (8.5 × 14.0 ইঞ্চি)</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">ওরিয়েন্টেশন</label>
            <select
              value={paperConfig.orientation}
              onChange={(e) => setPaperConfig({ ...paperConfig, orientation: e.target.value })}
              className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="portrait">পোর্ট্রেট (Portrait - লম্বালম্বি)</option>
              <option value="landscape">ল্যান্ডস্কেপ (Landscape - আড়াআড়ি)</option>
            </select>
          </div>
        </div>

        {/* ভাউচার ডেটা কাস্টমাইজেশন এডিটর */}
        {activeDocType === "voucher" && (
          <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-xs space-y-3 bg-white dark:bg-slate-900/40">
            <div className="flex justify-between font-mono font-bold text-slate-700 dark:text-slate-300 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span>ভাউচার নং: {voucherData.id}</span>
              <span>তারিখ: {voucherData.date}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-500 mb-0.5">ব্যয়ের খাত</label>
                <input
                  type="text"
                  value={voucherData.category}
                  onChange={(e) => setVoucherData({ ...voucherData, category: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 p-1.5 rounded bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-500 mb-0.5">টাকার পরিমাণ (৳)</label>
                <input
                  type="number"
                  value={voucherData.amount}
                  onChange={(e) => setVoucherData({ ...voucherData, amount: Number(e.target.value) })}
                  className="w-full border border-slate-300 dark:border-slate-700 p-1.5 rounded bg-white dark:bg-slate-800 text-rose-600 font-bold text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-500 mb-0.5">খরচকারীর নাম</label>
                <input
                  type="text"
                  value={voucherData.spentBy}
                  onChange={(e) => setVoucherData({ ...voucherData, spentBy: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 p-1.5 rounded bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-500 mb-0.5">পদবী</label>
                <input
                  type="text"
                  value={voucherData.designation}
                  onChange={(e) => setVoucherData({ ...voucherData, designation: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 p-1.5 rounded bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-500 mb-0.5">খরচের বিবরণ</label>
              <input
                type="text"
                value={voucherData.description}
                onChange={(e) => setVoucherData({ ...voucherData, description: e.target.value })}
                className="w-full border border-slate-300 dark:border-slate-700 p-1.5 rounded bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs"
              />
            </div>
          </div>
        )}

        {/* অডিট স্টেটমেন্ট প্রিভিউ */}
        {activeDocType === "statement" && (
          <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-xs space-y-2 bg-slate-50 dark:bg-slate-900/40">
            <h4 className="font-bold text-slate-800 dark:text-white">আয়-ব্যয় অডিট বিবরণী তৈরি হবে</h4>
            <p className="text-slate-500">
              এতে প্রতিষ্ঠানের মোট আদায়কৃত ফি, ভাউচার খরচ, নিট ক্যাশ ব্যালেন্স ও ৩-স্তরের অনুমোদনকারী স্বাক্ষরের টেবিল অন্তর্ভুক্ত থাকবে।
            </p>
          </div>
        )}

        {/* প্রশংসাপত্র প্রিভিউ */}
        {activeDocType === "testimonial" && (
          <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-xs space-y-2 bg-slate-50 dark:bg-slate-900/40">
            <h4 className="font-bold text-slate-800 dark:text-white">শিক্ষার্থী প্রশংসাপত্র (Testimonial) তৈরি হবে</h4>
            <p className="text-slate-500">
              অফিশিয়াল বাংলা ভাষায় শিক্ষার্থী প্রশংসাপত্র সরাসরি Word-এ ওপেন হবে এবং ইচ্ছামতো প্রিন্ট ও এডিট করা যাবে।
            </p>
          </div>
        )}

        {/* ডাউনলোড বাটন */}
        <button
          type="button"
          disabled={isGenerating}
          onClick={generateWordDoc}
          className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm transition shadow-lg shadow-indigo-200 dark:shadow-none cursor-pointer disabled:opacity-50"
        >
          <FileDown size={18} />
          {isGenerating ? "তৈরি হচ্ছে..." : "এমএস ওয়ার্ড (.DOC) ডাউনলোড করুন"}
        </button>
      </div>
    </div>
  );
}
