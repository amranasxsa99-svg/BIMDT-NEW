import React, { useState, useEffect, useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  Printer,
  Trash2,
  CheckCircle2,
  Plus,
  Receipt,
  FileText,
  X,
  Tag,
  Wallet
} from "lucide-react";
import ManualMultipleExpenseModule from "./ManualMultipleExpenseModule";
import IntegratedAccountsExpenseModule from "./IntegratedAccountsExpenseModule";
import ExpenseManagementModule from "./ExpenseManagementModule";
import StudentFeeCollectionModule from "./StudentFeeCollectionModule";
import SafeErrorBoundary from "../common/SafeErrorBoundary";

// প্রাথমিক ১৫টি অফিসিয়াল আয়ের খাত
export const DEFAULT_INCOME_CATEGORIES = [
  "ভর্তির ফরম ফি",
  "রেজিষ্ট্রেশন ফি",
  "যাচাই-বাছাই ফি",
  "আইডি কার্ড ফি",
  "মাসিক বেতন ফি",
  "উন্নয়ন ফি",
  "প্রেক্টিক্যাল ফি",
  "হোস্টেল ফি",
  "পরীক্ষার ফি",
  "প্রত্যয়ন পত্র ফি",
  "শিক্ষানবিশ ফি",
  "ভর্তির ফি",
  "ইন্টার্নি ফি",
  "অন্যান্য ফি",
  "জরিমানা ফি"
];

export const INCOME_CATEGORIES = DEFAULT_INCOME_CATEGORIES;

export const EXPENSE_CATEGORIES = [
  "শিক্ষক ও কর্মকর্তা বেতন",
  "অফিস স্টেশনারি ও কাগজ ক্রয়",
  "ল্যাবরেটরি কেমিক্যাল ও সরঞ্জাম",
  "ডেন্টাল ম্যাটেরিয়ালস ক্রয়",
  "বিদ্যুৎ ও ইন্টারনেট বিল",
  "অফিস ও ল্যাব মেরামত",
  "আপ্যায়ন ও মিটিং খরচ"
];

export interface IncomeItem {
  id: number;
  category: string;
  description: string;
  amount: number;
}

export interface IncomeRecord {
  voucherNo: string;
  billNo: string;
  receivedFrom: string;
  courseName?: string;
  yearSemester?: string;
  batchNo?: string;
  regNo?: string;
  date: string;
  method: string;
  items: IncomeItem[];
  totalAmount: number;
}

export interface ExpenseItem {
  id: number;
  category: string;
  description: string;
  amount: number;
}

export interface ExpenseRecord {
  voucherNo: string;
  billNo: string;
  spentBy: string;
  date: string;
  method: string;
  items: ExpenseItem[];
  totalAmount: number;
}

export default function AccountsManagementModule() {
  const [activeTab, setActiveTab] = useState<"income" | "expense" | "manual_expense" | "integrated_expense">("income");
  const [activeSubFeature, setActiveSubFeature] = useState<string>("manual_multi_expense");

  // যদি activeSubFeature-এ 'multi_expense_voucher' ডিফল্ট থাকে, তা বদলে দিন
  if (activeSubFeature === "multi_expense_voucher") {
    setActiveSubFeature("manual_multi_expense");
  }

  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  const institution = {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
    nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
    emailWebsite: "info.bimdt@gmail.com | www.bimdt.edu.bd"
  };

  // কম্পোনেন্টের ভেতর স্টেটসমূহ: আয়ের অফিসিয়াল খাত ও কাস্টম খাত
  const [incomeCategories, setIncomeCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("erp_income_categories_list");
      return saved ? JSON.parse(saved) : DEFAULT_INCOME_CATEGORIES;
    } catch {
      return DEFAULT_INCOME_CATEGORIES;
    }
  });

  // নতুন খাত যোগ করার স্টেট
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  // লোকাল স্টোরেজে নতুন খাত সেভ
  useEffect(() => {
    try {
      localStorage.setItem("erp_income_categories_list", JSON.stringify(incomeCategories));
    } catch {}
  }, [incomeCategories]);

  // অ্যাডমিন কর্তৃক নতুন খাত যুক্ত করার ফাংশন
  const handleAddNewCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return alert("খাতের নাম লিখুন!");
    if (incomeCategories.includes(trimmed)) return alert("এই খাতটি ইতিমধ্যে তালিকায় রয়েছে!");

    const updated = [...incomeCategories, trimmed];
    setIncomeCategories(updated);
    setNewCategoryName("");
    setIsAddCategoryOpen(false);
    showNotify(`"${trimmed}" খাতটি সফলভাবে তালিকায় যুক্ত হয়েছে!`);
  };

  // -------------------------------------------------------------
  // ১. আয় ব্যবস্থাপনা স্টেট (আয় ভাউচার নং ও বিল নং সহ)
  // -------------------------------------------------------------
  const [incomeVoucherNo, setIncomeVoucherNo] = useState(`INC-${Math.floor(1000 + Math.random() * 9000)}`);
  const [incomeBillNo, setIncomeBillNo] = useState("");
  const [incomeReceivedFrom, setIncomeReceivedFrom] = useState("");
  // নতুন ৪টি ম্যানুয়াল এন্ট্রি স্টেট
  const [incomeCourseName, setIncomeCourseName] = useState("");
  const [incomeYearSemester, setIncomeYearSemester] = useState("");
  const [incomeBatchNo, setIncomeBatchNo] = useState("");
  const [incomeRegNo, setIncomeRegNo] = useState("");
  const [incomeDate, setIncomeDate] = useState("2026-09-18");
  const [incomeMethod, setIncomeMethod] = useState("নগদ (Cash)");
  const [incomeItems, setIncomeItems] = useState<IncomeItem[]>([
    { id: 1, category: DEFAULT_INCOME_CATEGORIES[0], description: "", amount: 0 }
  ]);

  const [incomeList, setIncomeList] = useState<IncomeRecord[]>(() => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("bunc_erp_factory_reset_active") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true" ||
        localStorage.getItem("bimdt_income_vouchers") === "[]"
      ) {
        return [];
      }
      const saved = localStorage.getItem("erp_income_records") || localStorage.getItem("bimdt_income_vouchers");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // -------------------------------------------------------------
  // ২. ব্যয় ব্যবস্থাপনা স্টেট (ব্যয় ভাউচার নং ও বিল নং সহ)
  // -------------------------------------------------------------
  const [expenseVoucherNo, setExpenseVoucherNo] = useState(`EXP-${Math.floor(8000 + Math.random() * 9000)}`);
  const [expenseBillNo, setExpenseBillNo] = useState("");
  const [spentBy, setSpentBy] = useState("");
  const [expenseDate, setExpenseDate] = useState("2026-09-18");
  const [expenseMethod, setExpenseMethod] = useState("ক্যাশ (নগদ)");
  const [expenseItems, setExpenseItems] = useState<ExpenseItem[]>([
    { id: 1, category: "অফিস স্টেশনারি ও কাগজ ক্রয়", description: "", amount: 0 }
  ]);

  const [expenseList, setExpenseList] = useState<ExpenseRecord[]>(() => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("bunc_erp_factory_reset_active") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true" ||
        localStorage.getItem("bimdt_expense_vouchers") === "[]"
      ) {
        return [];
      }
      const saved = localStorage.getItem("erp_expense_records") || localStorage.getItem("bimdt_expense_vouchers");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // রিয়্যাক্টিভ ফ্যাক্টরি রিসেট লিসেনার
  useEffect(() => {
    const handleReset = () => {
      setIncomeList([]);
      setExpenseList([]);
    };
    window.addEventListener("bunc_clean_factory_reset", handleReset);
    window.addEventListener("bimdt_db_purged", handleReset);
    window.addEventListener("bimdt_vouchers_updated", handleReset);
    window.addEventListener("erp_database_reset", handleReset);
    return () => {
      window.removeEventListener("bunc_clean_factory_reset", handleReset);
      window.removeEventListener("bimdt_db_purged", handleReset);
      window.removeEventListener("bimdt_vouchers_updated", handleReset);
      window.removeEventListener("erp_database_reset", handleReset);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("erp_income_records", JSON.stringify(incomeList));
      localStorage.setItem("income_records", JSON.stringify(incomeList));
      localStorage.setItem("bimdt_income_vouchers", JSON.stringify(incomeList));
    } catch {}
  }, [incomeList]);

  useEffect(() => {
    try {
      localStorage.setItem("erp_expense_records", JSON.stringify(expenseList));
      localStorage.setItem("expense_records", JSON.stringify(expenseList));
      localStorage.setItem("bimdt_expense_vouchers", JSON.stringify(expenseList));
    } catch {}
  }, [expenseList]);

  // মোট আয় ও ব্যয় গণনা
  const totalIncomeCalc = useMemo(
    () => incomeItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [incomeItems]
  );

  const totalExpenseCalc = useMemo(
    () => expenseItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [expenseItems]
  );

  // -------------------------------------------------------------
  // হ্যান্ডলারসমূহ: আয় সাবমিট
  // -------------------------------------------------------------
  const handleIncomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incomeReceivedFrom.trim()) return alert("উৎস বা শিক্ষার্থীর নাম লিখুন!");
    if (totalIncomeCalc <= 0) return alert("সঠিক টাকার পরিমাণ দিন!");

    const newRecord: IncomeRecord = {
      voucherNo: incomeVoucherNo,
      billNo: incomeBillNo.trim() || "N/A",
      receivedFrom: incomeReceivedFrom.trim(),
      courseName: incomeCourseName.trim(),
      yearSemester: incomeYearSemester.trim(),
      batchNo: incomeBatchNo.trim(),
      regNo: incomeRegNo.trim(),
      date: incomeDate,
      method: incomeMethod,
      items: [...incomeItems],
      totalAmount: totalIncomeCalc
    };

    const updated = [newRecord, ...incomeList];
    setIncomeList(updated);
    localStorage.setItem("erp_income_records", JSON.stringify(updated));
    localStorage.setItem("income_records", JSON.stringify(updated));
    localStorage.setItem("bimdt_income_vouchers", JSON.stringify(updated));
    showNotify("আয়ের ভাউচার সফলভাবে সংরক্ষিত ও প্রস্তুত হয়েছে!");

    // প্রিন্ট উইন্ডো চালু
    printVoucherReceipt(newRecord, "আয় মানি রিসিট ও ক্রেডিট ভাউচার", "#047857");

    // ফিল্ড রিসেট
    setIncomeVoucherNo(`INC-${Math.floor(1000 + Math.random() * 9000)}`);
    setIncomeBillNo("");
    setIncomeReceivedFrom("");
    setIncomeCourseName("");
    setIncomeYearSemester("");
    setIncomeBatchNo("");
    setIncomeRegNo("");
    setIncomeItems([{ id: Date.now(), category: incomeCategories[0] || DEFAULT_INCOME_CATEGORIES[0], description: "", amount: 0 }]);
  };

  // -------------------------------------------------------------
  // হ্যান্ডলারসমূহ: ব্যয় সাবমিট
  // -------------------------------------------------------------
  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spentBy.trim()) return alert("ব্যয়কারী বা সরবরাহকারীর নাম লিখুন!");
    if (totalExpenseCalc <= 0) return alert("সঠিক টাকার পরিমাণ দিন!");

    const newRecord: ExpenseRecord = {
      voucherNo: expenseVoucherNo,
      billNo: expenseBillNo.trim() || "N/A",
      spentBy: spentBy.trim(),
      date: expenseDate,
      method: expenseMethod,
      items: [...expenseItems],
      totalAmount: totalExpenseCalc
    };

    setExpenseList([newRecord, ...expenseList]);
    showNotify("ব্যয়ের ভাউচার ও বিল নম্বরসহ সফলভাবে সংরক্ষিত হয়েছে!");
    printVoucherReceipt(newRecord, "অফিসিয়াল ডেবিট ভাউচার ও ব্যয়ের রসিদ", "#b91c1c");

    // রিসেট
    setExpenseVoucherNo(`EXP-${Math.floor(8000 + Math.random() * 9000)}`);
    setExpenseBillNo("");
    setSpentBy("");
    setExpenseItems([{ id: Date.now(), category: "অফিস স্টেশনারি ও কাগজ ক্রয়", description: "", amount: 0 }]);
  };

  // -------------------------------------------------------------
  // ভাউচার প্রিন্ট ইঞ্জিন (ভাউচার নং এবং বিল নং হাইলাইটসহ)
  // -------------------------------------------------------------
  const printVoucherReceipt = (
    data: IncomeRecord | ExpenseRecord,
    title: string,
    badgeColor: string
  ) => {
    const printWin = window.open("", "_blank");
    if (!printWin) return alert("পপ-আপ ব্লক করা! পপ-আপ আনব্লক করুন।");

    const isIncome = "receivedFrom" in data;
    const recipientLabel = isIncome ? "আদায়ের উৎস / শিক্ষার্থী" : "গ্রহীতা / কর্মকর্তা";
    const recipientName = isIncome ? (data as IncomeRecord).receivedFrom : (data as ExpenseRecord).spentBy;

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${title} - ${data.voucherNo}</title>
        <style>
          @page { size: A5 landscape; margin: 8mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', 'Nikosh', sans-serif; color: #0f172a; margin: 0; padding: 10px; font-size: 10.5pt; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 5px; margin-bottom: 10px; }
          .header h2 { margin: 0; color: #1e3a8a; font-size: 15pt; }
          .header p { margin: 2px 0; font-size: 9pt; color: #475569; }
          .badge { text-align: center; margin: 6px 0 10px 0; }
          .badge span { background: ${badgeColor}; color: #fff; padding: 3px 14px; border-radius: 6px; font-weight: bold; font-size: 10pt; text-transform: uppercase; }
          .meta-grid { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
          .meta-grid td { padding: 4px 5px; font-size: 10pt; }
          table.data-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
          table.data-table th, table.data-table td { border: 1px solid #475569; padding: 6px 8px; text-align: left; }
          table.data-table th { background: #f1f5f9; font-weight: bold; }
          .total-row { font-weight: bold; background: #f8fafc; font-size: 11pt; }
          .footer-signs { margin-top: 45px; display: flex; justify-content: space-between; text-align: center; font-size: 9.5pt; }
          .sign-line { border-top: 1px dashed #333; width: 140px; padding-top: 4px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>${institution.nameBn}</h2>
          <p>${institution.address} | ${institution.emailWebsite}</p>
        </div>

        <div class="badge">
          <span>${title}</span>
        </div>

        <table class="meta-grid">
          <tr>
            <td style="width: 55%;"><strong>ভাউচার নং:</strong> <span style="font-family: monospace; font-weight: bold; color: ${badgeColor};">${data.voucherNo}</span></td>
            <td style="width: 45%; text-align: right;"><strong>বিল / ইনভয়েস নং:</strong> <span style="font-family: monospace; font-weight: bold;">${data.billNo}</span></td>
          </tr>
          <tr>
            <td>
              <strong>${recipientLabel}:</strong> ${recipientName}${isIncome && (data as IncomeRecord).courseName ? `<br><small style="color: #475569;">কোর্স: ${(data as IncomeRecord).courseName} | ${(data as IncomeRecord).yearSemester || ""} | ${(data as IncomeRecord).batchNo || ""} ${(data as IncomeRecord).regNo ? `| রেজি: ${(data as IncomeRecord).regNo}` : ""}</small>` : ""}
            </td>
            <td style="text-align: right;"><strong>তারিখ:</strong> ${data.date}</td>
          </tr>
          <tr>
            <td><strong>পরিশোধের মাধ্যম:</strong> ${data.method}</td>
            <td style="text-align: right;"><strong>স্ট্যাটাস:</strong> অনুমোদিত ও সংরক্ষিত</td>
          </tr>
        </table>

        <table class="data-table">
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">ক্র.নং</th>
              <th>খাত / বিবরণ</th>
              <th>সুনির্দিষ্ট তথ্য</th>
              <th style="width: 120px; text-align: right;">পরিমাণ (৳)</th>
            </tr>
          </thead>
          <tbody>
            ${data.items
              .map(
                (item, index) => `
              <tr>
                <td style="text-align: center;">${index + 1}</td>
                <td><strong>${item.category}</strong></td>
                <td>${item.description || "—"}</td>
                <td style="text-align: right; font-weight: bold;">৳${item.amount}</td>
              </tr>
            `
              )
              .join("")}
            <tr class="total-row">
              <td colspan="3" style="text-align: right;">সর্বমোট:</td>
              <td style="text-align: right; color: ${badgeColor};">৳${data.totalAmount}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer-signs">
          <div><div class="sign-line">দাখিলকারী / গ্রাহকের স্বাক্ষর</div></div>
          <div><div class="sign-line">হিসাবরক্ষক</div></div>
          <div><div class="sign-line">অধ্যক্ষ / পরিচালক</div></div>
        </div>

        <script>
          window.onload = function() { window.print(); window.close(); }
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div className="space-y-6 text-xs text-slate-800">
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* শীর্ষ ব্যানার */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="text-indigo-600" size={20} /> হিসাবরক্ষণ ও সমন্বিত আয়-ব্যয় ব্যবস্থাপনা
          </h2>
          <p className="text-[11px] text-slate-500">ভাউচার নং ও ইনভয়েস/বিল নম্বরসহ আয় ও ব্যয়ের এন্ট্রি, স্বয়ংক্রিয় ব্যালেন্স ও অফিশিয়াল রসিদ প্রিন্ট</p>
        </div>

        {/* সামারি ব্যাজ */}
        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-center">
            <span className="text-[10px] text-emerald-700 block font-medium">মোট আয় এন্ট্রি</span>
            <span className="font-bold text-emerald-800 font-mono text-sm">
              ৳{incomeList.reduce((acc, cur) => acc + cur.totalAmount, 0).toLocaleString('bn-BD')}
            </span>
          </div>
          <div className="bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl text-center">
            <span className="text-[10px] text-rose-700 block font-medium">মোট ব্যয় এন্ট্রি</span>
            <span className="font-bold text-rose-800 font-mono text-sm">
              ৳{expenseList.reduce((acc, cur) => acc + cur.totalAmount, 0).toLocaleString('bn-BD')}
            </span>
          </div>
        </div>
      </div>

      {/* শীর্ষ সুইচ বাটনসমূহ (আয় ব্যবস্থাপনা এবং নতুন পেস্ট রঙের ব্যয় ব্যবস্থাপনা বাটন) */}
      <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm mb-6">
        {/* ১. আয় ব্যবস্থাপনা */}
        <button
          type="button"
          onClick={() => setActiveTab("income")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
            activeTab === "income"
              ? "bg-emerald-600 text-white shadow"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <TrendingUp size={15} />
          <span>আয় ব্যবস্থাপনা (Income Module)</span>
        </button>

        {/* ২. ব্যয় ব্যবস্থাপনা বাটন */}
        <button
          type="button"
          onClick={() => setActiveTab("expense")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
            activeTab === "expense" || activeTab === "integrated_expense"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Wallet size={15} className={activeTab === "expense" || activeTab === "integrated_expense" ? "text-white" : "text-emerald-600"} />
          <span>ব্যয় ব্যবস্থাপনা (সমন্বিত ডেবিট ভাউচার)</span>
        </button>
      </div>

      {/* =====================================================================
          ট্যাব ১: আয় ব্যবস্থাপনা (আয় ভাউচার নং ও বিল নং সহ)
      ===================================================================== */}
      {activeTab === "income" && (
        <div className="space-y-6">
          {/* ডুয়েল-লজিক শিক্ষার্থী ফি আদায় ও স্বয়ংক্রিয় বকেয়া হিসাব ব্যবস্থা */}
          <StudentFeeCollectionModule />
        </div>
      )}

      {/* =====================================================================
          ট্যাব ২: সমন্বিত ব্যয় ব্যবস্থাপনা (মাল্টি-খাত, আইডি অটো-ফিল ও হিস্ট্রি)
      ===================================================================== */}
      {(activeTab === "integrated_expense" || activeTab === "expense") && (
        <SafeErrorBoundary moduleName="ব্যয় ব্যবস্থাপনা (সমন্বিত ডেবিট ভাউচার)">
          <ExpenseManagementModule />
        </SafeErrorBoundary>
      )}
      {false && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <TrendingDown size={16} className="text-rose-600" /> নতুন ব্যয় / খরচের এন্ট্রি
              </h3>
              <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-md">
                ডেবিট ভাউচার
              </span>
            </div>

            <form onSubmit={handleExpenseSubmit} className="space-y-3">
              {/* ভাউচার নং ও বিল নং */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ব্যয়ের ভাউচার নং *</label>
                  <input
                    type="text"
                    required
                    value={expenseVoucherNo}
                    onChange={(e) => setExpenseVoucherNo(e.target.value)}
                    className="w-full border border-rose-300 p-2 rounded-xl bg-rose-50/40 font-mono font-bold text-rose-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">দোকান / সরবরাহকারী বিল নং</label>
                  <input
                    type="text"
                    placeholder="যেমন: INV-4501 বা ভাউচার"
                    value={expenseBillNo}
                    onChange={(e) => setExpenseBillNo(e.target.value)}
                    className="w-full border border-slate-300 p-2 rounded-xl font-mono outline-none"
                  />
                </div>
              </div>

              {/* ব্যয়কারী ও মাধ্যম */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ব্যয়কারী / সরবরাহকারী *</label>
                  <input
                    type="text"
                    required
                    placeholder="কর্মকর্তা বা ভেন্ডরের নাম"
                    value={spentBy}
                    onChange={(e) => setSpentBy(e.target.value)}
                    className="w-full border border-slate-300 p-2 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">পেমেন্ট মাধ্যম:</label>
                  <select
                    value={expenseMethod}
                    onChange={(e) => setExpenseMethod(e.target.value)}
                    className="w-full border border-slate-300 p-2 rounded-xl bg-white outline-none"
                  >
                    <option>ক্যাশ (নগদ)</option>
                    <option>ব্যাংক একাউন্ট</option>
                    <option>বিকাশ</option>
                    <option>নগদ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">তারিখ:</label>
                <input
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full border border-slate-300 p-2 rounded-xl font-mono outline-none"
                />
              </div>

              {/* একাধিক ব্যয়ের খাত */}
              <div className="space-y-2 border-t pt-2">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <FileText size={14} className="text-rose-600" /> ব্যয়ের খাতসমূহ:
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setExpenseItems([
                        ...expenseItems,
                        { id: Date.now(), category: "অফিস স্টেশনারি ও কাগজ ক্রয়", description: "", amount: 0 }
                      ])
                    }
                    className="bg-rose-50 text-rose-700 font-bold px-2 py-1 rounded-lg border border-rose-200 cursor-pointer flex items-center gap-1 text-[11px]"
                  >
                    <Plus size={12} /> খাত যোগ
                  </button>
                </div>

                {expenseItems.map((item) => (
                  <div key={item.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex gap-2 items-center">
                      <select
                        value={item.category}
                        onChange={(e) =>
                          setExpenseItems(
                            expenseItems.map((i) => (i.id === item.id ? { ...i, category: e.target.value } : i))
                          )
                        }
                        className="flex-1 border border-slate-300 p-1.5 rounded-lg bg-white text-xs font-medium"
                      >
                        {EXPENSE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        placeholder="টাকা"
                        value={item.amount || ""}
                        onChange={(e) =>
                          setExpenseItems(
                            expenseItems.map((i) =>
                              i.id === item.id ? { ...i, amount: Number(e.target.value) || 0 } : i
                            )
                          )
                        }
                        className="w-28 border border-slate-300 p-1.5 rounded-lg text-right font-bold text-rose-700"
                      />
                      {expenseItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setExpenseItems(expenseItems.filter((i) => i.id !== item.id))}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          title="খাত মুছুন"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="খরচের নির্দিষ্ট বিবরণ..."
                      value={item.description}
                      onChange={(e) =>
                        setExpenseItems(
                          expenseItems.map((i) => (i.id === item.id ? { ...i, description: e.target.value } : i))
                        )
                      }
                      className="w-full border border-slate-300 p-1 rounded-lg bg-white text-[11px]"
                    />
                  </div>
                ))}
              </div>

              <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl flex justify-between items-center">
                <span className="font-bold text-rose-950">সর্বমোট খরচের পরিমাণ:</span>
                <span className="font-mono font-bold text-rose-700 text-sm">৳{totalExpenseCalc}</span>
              </div>

              <button
                type="submit"
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl shadow cursor-pointer transition flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 size={15} /> ব্যয় ভাউচার নিশ্চিত ও প্রিন্ট করুন
              </button>
            </form>
          </div>

          {/* ব্যয়ের হিস্ট্রি টেবিল */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 text-sm">ব্যয়ের তালিকা ও ভাউচার হিস্ট্রি</h3>
              <span className="text-[10px] bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded-lg border border-rose-200">
                মোট রেকর্ড: {expenseList.length}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-50 border-b font-bold text-slate-600">
                  <tr>
                    <th className="p-2.5">ভাউচার নং</th>
                    <th className="p-2.5">বিল নং</th>
                    <th className="p-2.5">ব্যয়কারী ও তারিখ</th>
                    <th className="p-2.5 text-right">মোট টাকা</th>
                    <th className="p-2.5 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expenseList.map((item) => (
                    <tr key={item.voucherNo} className="hover:bg-slate-50">
                      <td className="p-2.5 font-mono font-bold text-rose-700">{item.voucherNo}</td>
                      <td className="p-2.5 font-mono text-slate-600">{item.billNo}</td>
                      <td className="p-2.5">
                        <span className="font-bold block text-slate-800">{item.spentBy}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{item.date}</span>
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-rose-700">৳{item.totalAmount}</td>
                      <td className="p-2.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => printVoucherReceipt(item, "অফিসিয়াল ডেবিট ভাউচার ও ব্যয়ের রসিদ", "#b91c1c")}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 p-1.5 rounded-lg border border-rose-200 cursor-pointer transition"
                            title="ভাউচার প্রিন্ট করুন"
                          >
                            <Printer size={13} />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm("আপনি কি এই ব্যয়ের রেকর্ডটি মুছে ফেলতে চান?")) {
                                setExpenseList(expenseList.filter((i) => i.voucherNo !== item.voucherNo));
                                showNotify("রেকর্ডটি মুছে ফেলা হয়েছে!");
                              }
                            }}
                            className="text-slate-400 hover:text-rose-600 p-1.5 cursor-pointer transition"
                            title="মুছুন"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {expenseList.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-400">
                        কোনো ব্যয়ের রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ট্যাব ৩: ম্যানুয়াল মাল্টিপল ব্যয় (নো-ড্রপডাউন)
      ===================================================================== */}
      {activeTab === "manual_expense" && (
        <ManualMultipleExpenseModule />
      )}
    </div>
  );
}
