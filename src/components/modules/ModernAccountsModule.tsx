import React, { useState, useMemo, useEffect } from "react";
import {
  TrendingUp,
  Wallet,
  Plus,
  Trash2,
  Printer,
  Save,
  Sliders,
  User,
  Briefcase,
  Layers,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Hash,
  FileText
} from "lucide-react";
import IntegratedAccountsExpenseModule from "./IntegratedAccountsExpenseModule";
import ExpenseManagementModule from "./ExpenseManagementModule";
import DualLogicStudentFeeLedgerModule from "./DualLogicStudentFeeLedgerModule";
import StudentFeeCollectionModule from "./StudentFeeCollectionModule";
import IncomeStudentLedger from "./IncomeStudentLedger";
import { StudentIncomeAndExtendedLedger } from "./StudentIncomeAndExtendedLedger";
import { StudentIncomeAndSeparateRecurringLedger } from "./StudentIncomeAndSeparateRecurringLedger";
import { DualOptionIncomeLedgerForm } from "./DualOptionIncomeLedgerForm";
import SafeErrorBoundary from "../common/SafeErrorBoundary";
import { ModuleTrashButton } from "../common/ModuleTrashButton";
import { ModuleRecycleBinModal } from "../common/ModuleRecycleBinModal";
import { addToTrash, TrashRecord } from "../../utils/recycleBinStorage";
import { useApp } from "../../context/AppContext";

export interface ExpenseSectorItem {
  id?: number;
  sectorName: string;
  amount: string | number;
  description?: string;
}

export interface ExpenseVoucherItem {
  id: number;
  voucherNo: string;
  billNo: string;
  personName: string;
  designation: string;
  method: string;
  date: string;
  time?: string;
  totalAmount: number;
  sectors: ExpenseSectorItem[];
}

export interface IncomeSectorItem {
  id?: number;
  sectorName: string;
  amount: string | number;
  description?: string;
}

export interface IncomeVoucherItem {
  id: number;
  voucherNo: string;
  billNo: string;
  receivedFrom: string;
  courseName?: string;
  yearSemester?: string;
  batchNo?: string;
  regNo?: string;
  method: string;
  date: string;
  totalAmount: number;
  sectors: IncomeSectorItem[];
}

export default function ModernAccountsModule() {
  const { expenseVouchers, setExpenseVouchers } = useApp();
  const [activeTab, setActiveTab] = useState<"income" | "expense" | "manual_expense" | "integrated_expense">("income");
  const [activeSubFeature, setActiveSubFeature] = useState<string>("manual_multi_expense");

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল স্টেট (Capture 27_4)
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  // যদি activeSubFeature-এ 'multi_expense_voucher' ডিফল্ট থাকে, তা বদলে দিন
  if (activeSubFeature === "multi_expense_voucher") {
    setActiveSubFeature("manual_multi_expense");
  }

  const [notification, setNotification] = useState<string>("");

  const handleRestoreAccounts = (record: TrashRecord) => {
    try {
      const item = record.originalData as ExpenseVoucherItem;
      setExpenseHistory((prev) => [item, ...prev.filter((v) => v.id !== item.id)]);
      showNotify(`ভাউচার "${record.title}" সফলভাবে রিস্টোর করা হয়েছে!`);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // প্রিন্ট লে-আউট কনফিগারেশন স্টেট
  const [paperSize, setPaperSize] = useState("A4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [margin, setMargin] = useState("15mm");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // প্রাতিষ্ঠানিক তথ্য
  const institution = {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮"
  };

  // ====================== ব্যয় স্টেট ======================
  const [expVoucherNo, setExpVoucherNo] = useState("EXP-1406");
  const [expBillNo, setExpBillNo] = useState("");
  const [expPersonName, setExpPersonName] = useState("");
  const [expDesignation, setExpDesignation] = useState("");
  const [expPaymentMethod, setExpPaymentMethod] = useState("ক্যাশ (নগদ)");
  const [expDate, setExpDate] = useState("2026-09-20");
  const [expTime, setExpTime] = useState("11:45 AM");

  const [expenseRows, setExpenseRows] = useState<ExpenseSectorItem[]>([
    { id: 1, sectorName: "", amount: "", description: "" }
  ]);

  const expenseHistory = expenseVouchers as ExpenseVoucherItem[];
  const setExpenseHistory = setExpenseVouchers as React.Dispatch<React.SetStateAction<ExpenseVoucherItem[]>>;

  const totalExpenseCalc = useMemo(() => {
    return expenseRows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  }, [expenseRows]);

  // প্রিন্ট উইন্ডো এক্সিকিউটর
  const executePrint = (voucherData: any, typeTitle: string, colorCode: string) => {
    try {
      const printWin = window.open("", "_blank");
      if (!printWin) {
        alert("পপ-আপ আনব্লক করুন!");
        window.print();
        return;
      }

      printWin.document.write(`
        <!DOCTYPE html>
        <html lang="bn">
        <head>
          <meta charset="utf-8">
          <title>${typeTitle} - ${voucherData.voucherNo}</title>
          <style>
            @page { size: ${paperSize} ${orientation}; margin: ${margin}; }
            * { box-sizing: border-box; }
            body { font-family: 'Kalpurush', sans-serif; color: #0f172a; margin: 0; padding: 10px; font-size: 11pt; background: #fff; }
            .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 6px; }
            .header h2 { margin: 0; color: #1e3a8a; font-size: 16pt; }
            .header p { margin: 2px 0; font-size: 9.5pt; color: #475569; }
            .badge { text-align: center; margin: 12px 0; }
            .badge span { background: ${colorCode}; color: #fff; padding: 5px 22px; border-radius: 6px; font-weight: bold; font-size: 11pt; display: inline-block; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1px solid #475569; padding: 7px 10px; text-align: left; font-size: 10pt; }
            th { background: #f8fafc; font-weight: bold; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .signs { margin-top: 60px; display: flex; justify-content: space-between; text-align: center; font-size: 9.5pt; }
            .sign-line { border-top: 1px dashed #334155; width: 150px; padding-top: 4px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>${institution.nameBn}</h2>
            <p>${institution.address}</p>
          </div>
          <div class="badge"><span>${typeTitle}</span></div>
          <table style="border:none; margin-bottom: 10px;">
            <tr style="border:none;"><td style="border:none; padding: 3px 0;"><strong>ভাউচার নং:</strong> ${voucherData.voucherNo}</td><td style="border:none; text-align:right; padding: 3px 0;"><strong>তারিখ:</strong> ${voucherData.date} ${voucherData.time || ""}</td></tr>
            <tr style="border:none;"><td style="border:none; padding: 3px 0;"><strong>বিল/চালান:</strong> ${voucherData.billNo || "N/A"}</td><td style="border:none; text-align:right; padding: 3px 0;"><strong>মাধ্যম:</strong> ${voucherData.method}</td></tr>
            <tr style="border:none;"><td colspan="2" style="border:none; padding: 3px 0;"><strong>${voucherData.personName ? "প্রাপক / ব্যয়কারী:" : "আদায়ের উৎস / শিক্ষার্থী:"}</strong> ${voucherData.personName ? `${voucherData.personName} (${voucherData.designation})` : voucherData.receivedFrom} ${voucherData.courseName ? `<br><small style="color:#475569">কোর্স: ${voucherData.courseName} | ${voucherData.yearSemester || ""} | ${voucherData.batchNo || ""}</small>` : ""}</td></tr>
          </table>
          <table>
            <thead><tr><th class="text-center" style="width: 35px;">ক্র.</th><th>খাত / বিবরণ</th><th>কাজের বিবরণ</th><th class="text-right">পরিমাণ (৳)</th></tr></thead>
            <tbody>
              ${voucherData.sectors.map((sec: any, idx: number) => `
                <tr><td class="text-center">${idx + 1}</td><td><strong>${sec.sectorName}</strong></td><td>${sec.description || "-"}</td><td class="text-right">৳${Number(sec.amount).toLocaleString()}</td></tr>
              `).join("")}
              <tr style="font-weight: bold; background: #f1f5f9;"><td colspan="3" class="text-right">সর্বমোট টাকা:</td><td class="text-right">৳${voucherData.totalAmount.toLocaleString()}</td></tr>
            </tbody>
          </table>
          <div class="signs">
            <div><div class="sign-line">হিসাবরক্ষক</div></div>
            <div><div class="sign-line">যাচাইকারী</div></div>
            <div><div class="sign-line">অনুমোদনকারী</div></div>
          </div>
          <script>
            window.onload = function() {
              window.focus();
              window.print();
              window.close();
            };
          </script>
        </body>
        </html>
      `);
      printWin.document.close();
    } catch {
      window.print();
    }
  };

  // ব্যয় হ্যান্ডলার
  const handleSaveOnlyExpense = () => {
    if (!expPersonName.trim()) return alert("দয়া করে খরচকারীর নাম লিখুন!");
    for (const r of expenseRows) {
      if (!r.sectorName.trim()) return alert("ব্যয়ের খাতের নাম লিখুন!");
      if (Number(r.amount) <= 0) return alert("সঠিক টাকার পরিমাণ দিন!");
    }

    const newV: ExpenseVoucherItem = {
      id: Date.now(),
      voucherNo: expVoucherNo,
      billNo: expBillNo.trim() || "N/A",
      personName: expPersonName.trim(),
      designation: expDesignation.trim() || "কর্মকর্তা",
      method: expPaymentMethod,
      date: expDate,
      time: expTime,
      totalAmount: totalExpenseCalc,
      sectors: [...expenseRows]
    };

    setExpenseHistory([newV, ...expenseHistory]);
    showNotify("ভাউচার ডাটাবেজে সফলভাবে সংরক্ষিত হয়েছে (প্রিন্ট ছাড়া)!");

    // ফর্ম ক্লিয়ার
    setExpVoucherNo(`EXP-${Math.floor(1000 + Math.random() * 9000)}`);
    setExpBillNo("");
    setExpPersonName("");
    setExpDesignation("");
    setExpenseRows([{ id: Date.now(), sectorName: "", amount: "", description: "" }]);
  };

  const handlePrintOnlyExpense = () => {
    if (!expPersonName.trim()) return alert("দয়া করে খরচকারীর নাম লিখুন!");
    if (totalExpenseCalc <= 0) return alert("টাকার পরিমাণ উল্লেখ করুন!");

    const data = {
      voucherNo: expVoucherNo,
      billNo: expBillNo.trim() || "N/A",
      personName: expPersonName.trim(),
      designation: expDesignation.trim() || "কর্মকর্তা",
      method: expPaymentMethod,
      date: expDate,
      time: expTime,
      totalAmount: totalExpenseCalc,
      sectors: expenseRows.filter((r) => r.sectorName.trim())
    };

    executePrint(data, "ডেবিট ভাউচার (ব্যয় রসিদ)", "#e11d48");
  };

  return (
    <div className="space-y-6 text-xs text-slate-800 font-sans">
      {/* ফ্লোটিং নোটিফিকেশন */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-[#0f172a]/95 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-500/40 text-xs font-bold animate-in fade-in">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
          {notification}
        </div>
      )}

      {/* প্রিমিয়াম টপ সুইচ প্যানেল */}
      <div className="flex items-center justify-between bg-gradient-to-r from-[#0b0f19] via-[#111827] to-[#1e1b4b] p-2 rounded-2xl shadow-xl border border-slate-800">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("income")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "income"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <TrendingUp size={14} />
            <span>আয় ব্যবস্থাপনা (Income Module)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("expense")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "expense" || activeTab === "integrated_expense"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Wallet size={14} />
            <span>ব্যয় ব্যবস্থাপনা (সমন্বিত ডেবিট ভাউচার)</span>
          </button>
        </div>

        <div className="flex items-center gap-3 pr-2">
          {/* Dedicated Folder button: [📁 ট্র্যাশ ফোল্ডার (রিস্টোর বিন)] (Capture 27_4) */}
          <ModuleTrashButton
            moduleKey="accounts_management"
            onClick={() => setIsTrashOpen(true)}
          />

          <div className="hidden sm:flex items-center gap-2 text-slate-400 text-[11px]">
            <Sparkles size={14} className="text-amber-400" />
            <span>স্মার্ট ফাইন্যান্সিয়াল এন্ট্রি সক্রিয়</span>
          </div>
        </div>
      </div>

      {/* প্রিন্ট লে-আউট কনফিগারেশন বার */}
      <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 p-3.5 rounded-2xl shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-indigo-700 font-bold">
          <Sliders size={15} /> <span>প্রিন্ট লে-আউট সেটিংস:</span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">সাইজ:</span>
            <select
              value={paperSize}
              onChange={(e) => setPaperSize(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 outline-none text-xs font-semibold cursor-pointer"
            >
              <option value="A4">A4 পেপার</option>
              <option value="Legal">Legal পেপার</option>
              <option value="Letter">Letter পেপার</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">ওরিয়েন্টেশন:</span>
            <select
              value={orientation}
              onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 outline-none text-xs font-semibold cursor-pointer"
            >
              <option value="portrait">পোর্ট্রেট (Portrait)</option>
              <option value="landscape">ল্যান্ডস্কেপ (Landscape)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">মার্জিন:</span>
            <select
              value={margin}
              onChange={(e) => setMargin(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 outline-none text-xs font-semibold cursor-pointer"
            >
              <option value="10mm">কম (10mm)</option>
              <option value="12mm">স্ট্যান্ডার্ড (12mm)</option>
              <option value="15mm">নরমাল (15mm)</option>
              <option value="20mm">প্রশস্ত (20mm)</option>
            </select>
          </div>
        </div>
      </div>

      {/* =========================================================================
                           ১. ম্যানুয়াল মাল্টিপল ব্যয় (Redesigned Form)
         ========================================================================= */}
      {activeTab === "manual_expense" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* বাম পাশ: ইউনিক ব্যয় কার্ড */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-200/50 overflow-hidden">
            {/* কালারফুল হেডার গ্রিড */}
            <div className="bg-gradient-to-r from-rose-600 via-rose-700 to-pink-700 p-5 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <ArrowDownRight size={20} className="text-rose-200" />
                </div>
                <div>
                  <h3 className="text-sm font-black tracking-tight">নতুন ব্যয় / খরচের এন্ট্রি</h3>
                  <p className="text-[11px] text-rose-100/80">মাল্টিপল খাত (নো-ড্রপডাউন)</p>
                </div>
              </div>
              <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase border border-white/30">
                DEBIT VOUCHER
              </span>
            </div>

            <div className="p-6 space-y-4">
              {/* ভাউচার ও বিল নং */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 flex items-center gap-1">
                    <Hash size={14} className="text-rose-600" /> ব্যয়ের ভাউচার নং *
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={expVoucherNo}
                    onChange={(e) => setExpVoucherNo(e.target.value)}
                    className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold sm:text-base text-slate-950 outline-none shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 flex items-center gap-1">
                    <FileText size={14} className="text-slate-500" /> বিল / চালান / রশিদ নং
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: INV-2026 বা চালান নং"
                    value={expBillNo}
                    onChange={(e) => setExpBillNo(e.target.value)}
                    className="w-full bg-white border border-slate-300 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                  />
                </div>
              </div>

              {/* খরচকারী ও পদবী */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 flex items-center gap-1">
                    <User size={14} className="text-slate-500" /> খরচকারীর নাম *
                  </label>
                  <input
                    type="text"
                    placeholder="কর্মকর্তা বা বিক্রেতার নাম"
                    value={expPersonName}
                    onChange={(e) => setExpPersonName(e.target.value)}
                    className="w-full bg-white border border-slate-300 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 flex items-center gap-1">
                    <Briefcase size={14} className="text-slate-500" /> পদবী *
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: হিসাবরক্ষক / শিক্ষক"
                    value={expDesignation}
                    onChange={(e) => setExpDesignation(e.target.value)}
                    className="w-full bg-white border border-slate-300 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                  />
                </div>
              </div>

              {/* মেথড, তারিখ ও সময় */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">পেমেন্ট মাধ্যম:</label>
                  <select
                    value={expPaymentMethod}
                    onChange={(e) => setExpPaymentMethod(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 outline-none cursor-pointer shadow-2xs"
                  >
                    <option>ক্যাশ (নগদ)</option>
                    <option>ব্যাংক একাউন্ট</option>
                    <option>বিকাশ</option>
                    <option>নগদ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">তারিখ:</label>
                  <input
                    type="date"
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">সময়:</label>
                  <input
                    type="text"
                    value={expTime}
                    onChange={(e) => setExpTime(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                  />
                </div>
              </div>

              {/* ডায়নামিক খাতের বক্স */}
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                    <Layers size={14} className="text-rose-600" /> ব্যয়ের খাতসমূহ ও বিবরণ:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setExpenseRows([
                        ...expenseRows,
                        { id: Date.now(), sectorName: "", amount: "", description: "" }
                      ])
                    }
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold px-3 py-1 rounded-xl border border-rose-200 text-xs flex items-center gap-1 transition cursor-pointer shadow-2xs"
                  >
                    <Plus size={13} /> + খাত যোগ
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {expenseRows.map((row, idx) => (
                    <div
                      key={row.id}
                      className="bg-slate-50 border border-slate-300 p-3.5 rounded-2xl space-y-2 hover:border-rose-300 transition shadow-2xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-900 flex items-center justify-center font-black text-xs shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          placeholder="খাতের নাম (যেমন: শিক্ষক বেতন, কাগজ ক্রয়, মেরামত)..."
                          value={row.sectorName}
                          onChange={(e) =>
                            setExpenseRows(
                              expenseRows.map((r) =>
                                r.id === row.id ? { ...r, sectorName: e.target.value } : r
                              )
                            )
                          }
                          className="flex-1 bg-white border border-slate-300 focus:border-rose-400 px-3 py-2 rounded-xl text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                        />
                        <div className="relative w-36 sm:w-44 shrink-0">
                          <span className="absolute left-3 top-2.5 text-sm font-bold sm:text-base text-slate-950">৳</span>
                          <input
                            type="number"
                            placeholder="টাকা"
                            value={row.amount}
                            onChange={(e) =>
                              setExpenseRows(
                                expenseRows.map((r) =>
                                  r.id === row.id ? { ...r, amount: e.target.value } : r
                                )
                              )
                            }
                            className="w-full bg-white border border-slate-300 focus:border-rose-400 pl-8 pr-3 py-2 rounded-xl text-sm font-bold sm:text-base font-mono text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                          />
                        </div>
                        {expenseRows.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpenseRows(expenseRows.filter((r) => r.id !== row.id))
                            }
                            className="text-rose-600 hover:text-rose-800 p-1.5 cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="এই খাতের সুনির্দিষ্ট কাজের বিবরণ লিখুন..."
                        value={row.description}
                        onChange={(e) =>
                          setExpenseRows(
                            expenseRows.map((r) =>
                              r.id === row.id ? { ...r, description: e.target.value } : r
                            )
                          )
                        }
                        className="w-full bg-white border border-slate-300 px-3 py-2 rounded-xl text-sm font-bold text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* টোটাল কাউন্টার বক্স */}
              <div className="bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-200 p-4 rounded-2xl flex justify-between items-center">
                <span className="text-xs font-bold text-rose-900">সর্বমোট ব্যয়ের পরিমাণ:</span>
                <span className="text-xl font-black text-rose-700 font-mono">
                  ৳{totalExpenseCalc.toLocaleString()}
                </span>
              </div>

              {/* আলাদা সেভ এবং প্রিন্ট অপশন বাটন */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleSaveOnlyExpense}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-2xl shadow flex items-center justify-center gap-2 cursor-pointer transition text-xs"
                >
                  <Save size={15} className="text-emerald-400" />
                  <span>শুধু সেভ করুন (Save Only)</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintOnlyExpense}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-2xl shadow flex items-center justify-center gap-2 cursor-pointer transition text-xs"
                >
                  <Printer size={15} />
                  <span>লে-আউট অনুযায়ী প্রিন্ট করুন</span>
                </button>
              </div>
            </div>
          </div>

          {/* ডান পাশ: সর্বশেষ ভাউচার হিস্ট্রি কার্ড */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-200/50 p-6 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">সর্বশেষ ব্যয়ের ভাউচারসমূহ</h3>
                <p className="text-[11px] text-slate-400">অফিশিয়াল ডেবিট ভাউচার তালিকা</p>
              </div>
              <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-mono font-bold text-[11px]">
                মোট: {expenseHistory.length} টি
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold text-[11px]">
                    <th className="pb-2.5">ভাউচার</th>
                    <th className="pb-2.5">খাত ও বিবরণ</th>
                    <th className="pb-2.5">ব্যয়কারী</th>
                    <th className="pb-2.5 text-right">টাকা</th>
                    <th className="pb-2.5 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expenseHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition">
                      <td className="py-3">
                        <strong className="font-mono text-rose-600 block">{item.voucherNo}</strong>
                        <span className="text-[10px] text-slate-400">{item.date}</span>
                      </td>
                      <td className="py-3">
                        <strong className="text-slate-800 block">{item.sectors[0]?.sectorName}</strong>
                        <span className="text-[10px] text-slate-400 block truncate w-28">
                          {item.sectors[0]?.description || "-"}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="font-bold text-slate-700 block">{item.personName}</span>
                        <span className="text-[10px] text-slate-400">{item.designation}</span>
                      </td>
                      <td className="py-3 text-right font-mono font-bold text-rose-600">
                        ৳{item.totalAmount.toLocaleString()}
                      </td>
                      <td className="py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => executePrint(item, "ডেবিট ভাউচার (ব্যয় রসিদ)", "#e11d48")}
                            className="text-slate-500 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-indigo-50 transition cursor-pointer"
                            title="রসিদ প্রিন্ট"
                          >
                            <Printer size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm("ভাউচারটি মুছে ফেলতে চান?")) {
                                addToTrash('accounts_management', {
                                  id: String(item.id || item.voucherNo),
                                  title: `ভাউচার: ${item.voucherNo} (${item.personName})`,
                                  subtitle: `টাকা: ৳${item.totalAmount.toLocaleString()} | খাত: ${item.sectors[0]?.sectorName || '-'} | তারিখ: ${item.date}`,
                                  category: 'ব্যয় ভাউচার',
                                  badge: `৳${item.totalAmount}`,
                                  originalData: item,
                                });
                                setExpenseHistory(expenseHistory.filter((v) => v.id !== item.id));
                                showNotify("ভাউচার ট্র্যাশ ফোল্ডারে পাঠানো হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)!");
                              }
                            }}
                            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                            title="মুছুন"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
             ২. আয় ব্যবস্থাপনা: ডুয়েল-লজিক শিক্ষার্থী ফি আদায় ও স্বয়ংক্রিয় বকেয়া হিসাব ব্যবস্থা
         ========================================================================= */}
      {activeTab === "income" && (
        <StudentFeeCollectionModule />
      )}
      {/* =====================================================================
          সমন্বিত ডেবিট ভাউচার ও ব্যয় ব্যবস্থাপনা
      ===================================================================== */}
      {(activeTab === "integrated_expense" || activeTab === "expense") && (
        <SafeErrorBoundary moduleName="ব্যয় ব্যবস্থাপনা (সমন্বিত ডেবিট ভাউচার)">
          <ExpenseManagementModule />
        </SafeErrorBoundary>
      )}

      {/* ইউনিভার্সাল ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল (Capture 27_4) */}
      <ModuleRecycleBinModal
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        moduleKey="accounts_management"
        moduleTitle="আয়-ব্যয় অডিট স্টেটমেন্ট"
        onRestore={handleRestoreAccounts}
      />
    </div>
  );
}

export { StudentFeeCollectionModule, DualLogicStudentFeeLedgerModule, IncomeStudentLedger, StudentIncomeAndExtendedLedger, StudentIncomeAndSeparateRecurringLedger, DualOptionIncomeLedgerForm };
