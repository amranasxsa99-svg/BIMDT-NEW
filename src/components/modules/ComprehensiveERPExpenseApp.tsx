import React, { useState, useMemo, useEffect } from "react";
import {
  Users,
  UserPlus,
  CreditCard,
  Printer,
  TrendingUp,
  Camera,
  Trash2,
  Edit3,
  PlusCircle,
  XCircle,
  Receipt,
  BookOpen,
  Calendar,
  Settings2,
  Building2,
  ArrowDownRight,
  ArrowUpRight,
  Wallet,
  Clock,
  Briefcase,
  FileSpreadsheet,
  FileDown,
  FileText,
  Sliders
} from "lucide-react";
import InstitutionSettingsView, { InstitutionInfo, DEFAULT_INSTITUTION_INFO } from "./InstitutionSettingsView";
import { generateDebitVoucherDocx } from "../../lib/generateDebitVoucherDocx";

export interface ExpenseItem {
  id: string;
  category: string;
  amount: number;
  spentBy: string;
  designation: string;
  method: string;
  date: string;
  time: string;
  description: string;
}

export interface ExpenseFormData {
  id: string;
  category: string;
  amount: number | string;
  spentBy: string;
  designation: string;
  method: string;
  date: string;
  time: string;
  description: string;
}

export interface StudentPaymentItem {
  id: string;
  date: string;
  category: string;
  amount: number;
  method: string;
  source?: string;
  studentId?: string;
  batch?: string;
}

export interface StudentExpenseRecord {
  id: string;
  nameBn: string;
  batch: string;
  payments: StudentPaymentItem[];
}

export interface StatementFilter {
  type: "daily" | "monthly" | "yearly" | "custom" | string;
  date: string;
  month: string;
  year: string;
  startDate: string;
  endDate: string;
}

export interface PrintConfig {
  paperSize: string;
  orientation: string;
  margin: string;
}

export default function ComprehensiveERPExpenseApp() {
  const [activeSubTab, setActiveSubTab] = useState<string>("statement");
  const activeTab = activeSubTab;
  const setActiveTab = setActiveSubTab;

  const [activeSubFeature, setActiveSubFeature] = useState<string>("manual_multi_expense");

  // যদি activeSubFeature-এ 'multi_expense_voucher' ডিফল্ট থাকে, তা বদলে দিন
  if (activeSubFeature === "multi_expense_voucher") {
    setActiveSubFeature("manual_multi_expense");
  }

  // প্রতিষ্ঠানের অফিশিয়াল তথ্য ও লোগো (লোকাল স্টোরেজ ও ইভেন্ট ভিত্তিক রিয়েলটাইম সিঙ্ক)
  const [institutionInfo, setInstitutionInfo] = useState<InstitutionInfo>(() => {
    const saved = localStorage.getItem("erp_institution_info");
    if (saved) {
      try {
        return { ...DEFAULT_INSTITUTION_INFO, ...JSON.parse(saved) };
      } catch {
        // fallback
      }
    }
    return DEFAULT_INSTITUTION_INFO;
  });

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<InstitutionInfo>;
      if (customEvent.detail) {
        setInstitutionInfo(customEvent.detail);
      } else {
        const saved = localStorage.getItem("erp_institution_info");
        if (saved) {
          try {
            setInstitutionInfo({ ...DEFAULT_INSTITUTION_INFO, ...JSON.parse(saved) });
          } catch {
            // ignore
          }
        }
      }
    };
    window.addEventListener("erp_institution_info_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("erp_institution_info_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // ডায়নামিক প্রিন্ট কনফিগারেশন
  const [printConfig, setPrintConfig] = useState<PrintConfig>({
    paperSize: "a4",
    orientation: "portrait",
    margin: "normal"
  });

  const marginValues: Record<string, string> = {
    normal: "15mm",
    narrow: "8mm",
    wide: "25mm",
    zero: "0mm"
  };

  // --- ডায়নামিক ব্যয়ের খাত সেটিংস (এডমিন ইচ্ছামতো বাড়াতে/কমাতে পারবেন) ---
  const [expenseCategories, setExpenseCategories] = useState<string[]>([
    "অফিস স্টেশনারি ও কাগজ",
    "শিক্ষক ও স্টাফ বেতন",
    "বিদ্যুৎ ও পানি বিল",
    "ল্যাব যন্ত্রপাতি ও মেরামত",
    "আপ্যায়ন খরচ",
    "ইন্টারনেট ও সফটওয়্যার বিল",
    "বিজ্ঞাপন ও প্রচার",
    "বিবিধ খরচ"
  ]);
  const [newExpenseCategoryInput, setNewExpenseCategoryInput] = useState("");

  // পেমেন্ট মাধ্যম তালিকা (সেটিংস থেকে পরিবর্তনযোগ্য)
  const [paymentMethods, setPaymentMethods] = useState<string[]>([
    "ক্যাশ (নগদ)",
    "ব্যাংক একাউন্ট",
    "বিকাশ",
    "নগদ (মোবাইল ব্যাংকিং)",
    "রকেট",
    "চেক"
  ]);
  const [newPaymentMethodInput, setNewPaymentMethodInput] = useState("");

  // --- ব্যয়ের রেকর্ড স্টেট ---
  const [expenses, setExpenses] = useState<ExpenseItem[]>([
    {
      id: "EXP-801",
      category: "ল্যাব যন্ত্রপাতি ও মেরামত",
      amount: 4500,
      spentBy: "ইঞ্জি. মো: কামরুল হাসান",
      designation: "ল্যাব ইন-চার্জ",
      method: "ব্যাংক একাউন্ট",
      date: "2026-09-10",
      time: "11:30 AM",
      description: "কম্পিউটার ল্যাব-২ এর নতুন র্যাম ও ক্যাবল ক্রয়"
    },
    {
      id: "EXP-802",
      category: "অফিস স্টেশনারি ও কাগজ",
      amount: 1850,
      spentBy: "মো: আরিফুল ইসলাম",
      designation: "অফিস সহকারী",
      method: "ক্যাশ (নগদ)",
      date: "2026-09-12",
      time: "03:15 PM",
      description: "ভর্তি ফরম ও পরীক্ষার খাতা প্রিন্টিং কাগজ"
    },
    {
      id: "EXP-803",
      category: "আপ্যায়ন খরচ",
      amount: 750,
      spentBy: "ফারহানা সুলতানা",
      designation: "অ্যাডমিন অফিসার",
      method: "বিকাশ",
      date: "2026-09-13",
      time: "10:45 AM",
      description: "একাডেমিক কাউন্সিল মিটিংয়ের নাস্তা ও চা"
    }
  ]);

  // নতুন খরচ এন্ট্রি ও এডিট ফর্ম স্টেট
  const initialExpenseForm: ExpenseFormData = {
    id: "",
    category: "",
    amount: "",
    spentBy: "",
    designation: "",
    method: "ক্যাশ (নগদ)",
    date: new Date().toISOString().split("T")[0],
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    description: ""
  };
  const [expenseFormData, setExpenseFormData] = useState<ExpenseFormData>(initialExpenseForm);
  const [isEditingExpense, setIsEditingExpense] = useState(false);
  const [activeExpenseReceipt, setActiveExpenseReceipt] = useState<ExpenseItem | null>(null);

  // --- আয়ের রেকর্ড (শিক্ষার্থীদের ফি থেকে সংগৃহীত) ---
  const [students] = useState<StudentExpenseRecord[]>([
    {
      id: "STU-2026-1001",
      nameBn: "রাকিবুল হাসান",
      batch: "১৬তম",
      payments: [
        { id: "TRX-9001", date: "2026-09-10", category: "ভর্তির ফি", amount: 5000, method: "ব্যাংক একাউন্ট" },
        { id: "TRX-9002", date: "2026-09-12", category: "মাসিক বেতন", amount: 2000, method: "বিকাশ" }
      ]
    },
    {
      id: "STU-2026-1002",
      nameBn: "সুমাইয়া আক্তার",
      batch: "১৬তম",
      payments: [
        { id: "TRX-9003", date: "2026-09-13", category: "ভর্তির ফি", amount: 5000, method: "ক্যাশ (নগদ)" }
      ]
    }
  ]);

  // ফিল্টারিং স্টেট (দৈনিক, মাসিক, বাৎসরিক স্টেটমেন্ট)
  const [statementFilter, setStatementFilter] = useState<StatementFilter>({
    type: "daily",
    date: "2026-09-13",
    month: "09",
    year: "2026",
    startDate: "",
    endDate: ""
  });

  const handlePrint = () => {
    window.print();
  };

  // --- ডায়নামিক খাত পরিচালনা ---
  const handleAddExpenseCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpenseCategoryInput.trim()) return;
    if (expenseCategories.includes(newExpenseCategoryInput.trim())) {
      alert("এই খাতটি ইতিমধ্যে তালিকায় অন্তর্ভুক্ত রয়েছে।");
      return;
    }
    setExpenseCategories([...expenseCategories, newExpenseCategoryInput.trim()]);
    setNewExpenseCategoryInput("");
    alert("নতুন ব্যয়ের খাত সফলভাবে যুক্ত হয়েছে!");
  };

  const handleDeleteExpenseCategory = (catName: string) => {
    if (window.confirm(`আপনি কি "${catName}" খাতটি তালিকা থেকে মুছে ফেলতে চান?`)) {
      setExpenseCategories(expenseCategories.filter((c) => c !== catName));
    }
  };

  const handleAddPaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPaymentMethodInput.trim()) return;
    if (paymentMethods.includes(newPaymentMethodInput.trim())) {
      alert("এই মাধ্যমটি তালিকায় ইতিমধ্যে আছে।");
      return;
    }
    setPaymentMethods([...paymentMethods, newPaymentMethodInput.trim()]);
    setNewPaymentMethodInput("");
    alert("নতুন পেমেন্ট মাধ্যম যুক্ত হয়েছে!");
  };

  const handleDeletePaymentMethod = (methodName: string) => {
    if (window.confirm(`আপনি কি "${methodName}" মাধ্যমটি মুছতে চান?`)) {
      setPaymentMethods(paymentMethods.filter((m) => m !== methodName));
    }
  };

  // --- খরচ এন্ট্রি, এডিট ও ডিলিট লজিক ---
  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(expenseFormData.amount);
    if (!expenseFormData.category || amountNum <= 0 || !expenseFormData.spentBy.trim()) {
      alert("অনুগ্রহ করে ব্যয়ের খাত, খরচকারীর নাম এবং সঠিক টাকার পরিমাণ লিখুন।");
      return;
    }

    if (isEditingExpense) {
      setExpenses(
        expenses.map((exp) =>
          exp.id === expenseFormData.id
            ? {
                ...exp,
                category: expenseFormData.category,
                amount: amountNum,
                spentBy: expenseFormData.spentBy,
                designation: expenseFormData.designation,
                method: expenseFormData.method,
                date: expenseFormData.date,
                time: expenseFormData.time,
                description: expenseFormData.description
              }
            : exp
        )
      );
      alert("খরচের ভাউচার সফলভাবে আপডেট করা হয়েছে!");
      setIsEditingExpense(false);
    } else {
      const newVoucher: ExpenseItem = {
        id: `EXP-${Date.now().toString().slice(-4)}`,
        category: expenseFormData.category,
        amount: amountNum,
        spentBy: expenseFormData.spentBy,
        designation: expenseFormData.designation,
        method: expenseFormData.method,
        date: expenseFormData.date,
        time: expenseFormData.time,
        description: expenseFormData.description
      };
      setExpenses([newVoucher, ...expenses]);
      alert("নতুন খরচের এন্ট্রি সফলভাবে সম্পন্ন হয়েছে!");
    }
    setExpenseFormData(initialExpenseForm);
  };

  const handleStartEditExpense = (item: ExpenseItem) => {
    setExpenseFormData({ ...item });
    setIsEditingExpense(true);
    setActiveTab("expenses");
  };

  const handleDeleteExpense = (voucherId: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই ব্যয়ের ভাউচারটি ডিলিট করতে চান?")) {
      setExpenses(expenses.filter((exp) => exp.id !== voucherId));
      if (activeExpenseReceipt && activeExpenseReceipt.id === voucherId) {
        setActiveExpenseReceipt(null);
      }
      alert("খরচের রেকর্ড মুছে ফেলা হয়েছে!");
    }
  };

  // --- আয় ও ব্যয়ের ফিল্টার ও ক্যালকুলেশন ইঞ্জিন ---
  const { filteredIncomes, filteredExpenses } = useMemo(() => {
    // সকল আয়ের তালিকা ফ্ল্যাট করা
    const allInc: StudentPaymentItem[] = [];
    students.forEach((s) => {
      s.payments.forEach((p) => {
        allInc.push({
          ...p,
          source: s.nameBn,
          studentId: s.id,
          batch: s.batch
        });
      });
    });

    const isMatch = (itemDateStr: string) => {
      const d = new Date(itemDateStr);
      const year = d.getFullYear().toString();
      const month = String(d.getMonth() + 1).padStart(2, "0");

      if (statementFilter.type === "daily") {
        return itemDateStr === statementFilter.date;
      }
      if (statementFilter.type === "monthly") {
        return year === statementFilter.year && month === statementFilter.month;
      }
      if (statementFilter.type === "yearly") {
        return year === statementFilter.year;
      }
      if (statementFilter.type === "custom") {
        if (!statementFilter.startDate || !statementFilter.endDate) return true;
        const start = new Date(statementFilter.startDate);
        const end = new Date(statementFilter.endDate);
        return d >= start && d <= end;
      }
      return true;
    };

    return {
      filteredIncomes: allInc.filter((i) => isMatch(i.date)),
      filteredExpenses: expenses.filter((e) => isMatch(e.date))
    };
  }, [students, expenses, statementFilter]);

  const totalFilteredIncome = filteredIncomes.reduce((acc, curr) => acc + curr.amount, 0);
  const totalFilteredExpense = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const netBalance = totalFilteredIncome - totalFilteredExpense;

  // প্রিন্ট সেটিংস বার
  const PrintConfigBar = () => (
    <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-300 p-2 rounded-lg text-xs print:hidden">
      <div className="flex items-center gap-1 text-slate-700 font-bold">
        <Settings2 size={14} className="text-indigo-600" /> প্রিন্ট লেআউট সেটিংস:
      </div>
      <div className="flex items-center gap-1">
        <span className="text-slate-500">সাইজ:</span>
        <select
          value={printConfig.paperSize}
          onChange={(e) => setPrintConfig({ ...printConfig, paperSize: e.target.value })}
          className="border border-slate-300 px-1.5 py-1 rounded bg-white font-semibold text-indigo-700 cursor-pointer"
        >
          <option value="a4">A4 পেপার</option>
          <option value="legal">Legal পেপার</option>
        </select>
      </div>
      <div className="flex items-center gap-1">
        <span className="text-slate-500">মোড:</span>
        <select
          value={printConfig.orientation}
          onChange={(e) => setPrintConfig({ ...printConfig, orientation: e.target.value })}
          className="border border-slate-300 px-1.5 py-1 rounded bg-white font-semibold text-slate-700 cursor-pointer"
        >
          <option value="portrait">পোর্ট্রেট (Portrait)</option>
          <option value="landscape">ল্যান্ডস্কেপ (Landscape)</option>
        </select>
      </div>
      <div className="flex items-center gap-1">
        <span className="text-slate-500">মার্জিন:</span>
        <select
          value={printConfig.margin}
          onChange={(e) => setPrintConfig({ ...printConfig, margin: e.target.value })}
          className="border border-slate-300 px-1.5 py-1 rounded bg-white font-semibold text-slate-700 cursor-pointer"
        >
          <option value="normal">নরমাল (15mm)</option>
          <option value="narrow">ন্যারো (8mm)</option>
          <option value="wide">ওয়াইড (25mm)</option>
          <option value="zero">জিরো (0mm)</option>
        </select>
      </div>
      <button
        type="button"
        onClick={handlePrint}
        className="ml-auto flex items-center gap-1.5 bg-slate-800 hover:bg-black text-white px-3 py-1.5 rounded font-bold transition cursor-pointer"
      >
        <Printer size={13} /> প্রিন্ট / পিডিএফ
      </button>
    </div>
  );

  // প্রাতিষ্ঠানিক হেডার
  const InstitutionHeader = () => (
    <div className="relative z-10 border-b-2 border-slate-900 pb-3 mb-4 flex items-center justify-between">
      <div className="w-16 h-16 shrink-0 flex items-center justify-center">
        {institutionInfo.logo ? (
          <img src={institutionInfo.logo} alt="Logo" className="w-16 h-16 object-contain rounded" />
        ) : (
          <Building2 size={36} className="text-slate-400" />
        )}
      </div>
      <div className="flex-1 text-center px-4">
        <h1 className="text-xl font-black text-slate-900 tracking-tight leading-tight">
          {institutionInfo.nameBn}
        </h1>
        <p className="text-xs font-bold font-sans tracking-wide text-slate-700 uppercase">
          {institutionInfo.nameEn}
        </p>
        <p className="text-[11px] text-slate-600 mt-0.5">{institutionInfo.address}</p>
        <p className="text-[10px] text-slate-500 font-mono">{institutionInfo.emailWebsite}</p>
      </div>
      <div className="w-16 h-16 shrink-0 opacity-0" aria-hidden="true"></div>
    </div>
  );

  // জলছাপ সম্পূর্ণ নিষ্ক্রিয় (Zero watermark)
  const InstitutionWatermark = () => null;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex font-sans rounded-2xl overflow-hidden border border-slate-200">
      {/* ডায়নামিক প্রিন্ট স্টাইল ইনজেকশন */}
      <style>
        {`
          @media print {
            @page {
              size: ${printConfig.paperSize} ${printConfig.orientation};
              margin: ${marginValues[printConfig.margin]};
            }
            body {
              background: #fff !important;
              color: #000 !important;
              font-size: 11pt;
            }
            aside, nav, .print\\:hidden, button, select, input, textarea {
              display: none !important;
            }
            .printable-wrapper {
              position: relative !important;
              background: transparent !important;
              border: none !important;
              box-shadow: none !important;
              padding: 0 !important;
              margin: 0 !important;
              width: 100% !important;
              page-break-inside: avoid;
            }
          }
        `}
      </style>

      {/* একাডেমিক ইআরপি (আয়-ব্যয় ও ক্যাশফ্লো ম্যানেজমেন্ট) সাব-মেনু */}
      <div className="w-60 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800 print:hidden">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-indigo-300">একাডেমিক ইআরপি</h2>
          <p className="text-[10px] text-slate-400">আয়-ব্যয় ও ক্যাশফ্লো ম্যানেজমেন্ট</p>
        </div>

        <nav className="p-3 space-y-1.5 text-xs font-semibold flex-1">
          {/* "ব্যয় ও ভাউচার এন্ট্রি" অপশনটি সম্পূর্ণরূপে মুছে ফেলা হয়েছে */}

          {/* ১. আয়-ব্যয় স্টেটমেন্ট ও অডিট */}
          <button
            type="button"
            onClick={() => setActiveSubTab("statement")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition text-left cursor-pointer ${
              activeSubTab === "statement"
                ? "bg-indigo-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <FileText size={15} /> <span>আয়-ব্যয় স্টেটমেন্ট ও অডিট</span>
          </button>

          {/* ২. ব্যয়ের খাত ও মাধ্যম সেটিংস */}
          <button
            type="button"
            onClick={() => setActiveSubTab("category_settings")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition text-left cursor-pointer ${
              activeSubTab === "category_settings"
                ? "bg-indigo-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Sliders size={15} /> <span>ব্যয়ের খাত ও মাধ্যম সেটিংস</span>
          </button>

          {/* ৩. প্রতিষ্ঠান সেটিংস (হেডার/লোগো) */}
          <button
            type="button"
            onClick={() => setActiveSubTab("institution_settings")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition text-left cursor-pointer ${
              activeSubTab === "institution_settings"
                ? "bg-indigo-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Building2 size={15} /> <span>প্রতিষ্ঠান সেটিংস (হেডার/লোগো)</span>
          </button>
        </nav>
      </div>

      {/* মূল কন্টেন্ট */}
      <main className="flex-1 p-6 overflow-y-auto">
        {/* মডিউল ১: ব্যয় ও খরচ এন্ট্রি ফরম এবং ভাউচার তালিকা */}
        {activeTab === "expenses" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* খরচ এন্ট্রি / এডিট ফর্ম */}
              <div className="col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Wallet size={16} className="text-rose-600" />
                    {isEditingExpense ? "ব্যয় ভাউচার সংশোধন" : "নতুন ব্যয় / খরচের এন্ট্রি"}
                  </h3>
                  {isEditingExpense && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingExpense(false);
                        setExpenseFormData(initialExpenseForm);
                      }}
                      className="text-xs text-rose-500 hover:underline cursor-pointer"
                    >
                      বাতিল
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveExpense} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">ব্যয়ের খাত নির্বাচন করুন *</label>
                    <select
                      required
                      value={expenseFormData.category}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, category: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 rounded text-xs bg-white focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="">-- ব্যয়ের খাত সিলেক্ট করুন --</option>
                      {expenseCategories.map((cat, idx) => (
                        <option key={idx} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">টাকার পরিমাণ (৳) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="খরচের পরিমাণ"
                      value={expenseFormData.amount}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, amount: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 rounded text-xs font-bold text-rose-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">খরচকারীর নাম *</label>
                      <input
                        type="text"
                        required
                        placeholder="কর্মকর্তা/কর্মচারীর নাম"
                        value={expenseFormData.spentBy}
                        onChange={(e) => setExpenseFormData({ ...expenseFormData, spentBy: e.target.value })}
                        className="w-full border border-slate-300 px-3 py-2 rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">পদবী *</label>
                      <input
                        type="text"
                        required
                        placeholder="যেমন: হিসাবরক্ষক"
                        value={expenseFormData.designation}
                        onChange={(e) => setExpenseFormData({ ...expenseFormData, designation: e.target.value })}
                        className="w-full border border-slate-300 px-3 py-2 rounded text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">খরচের ধরন / পেমেন্ট মাধ্যম</label>
                    <select
                      value={expenseFormData.method}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, method: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 rounded text-xs bg-white"
                    >
                      {paymentMethods.map((m, idx) => (
                        <option key={idx} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">খরচের তারিখ</label>
                      <input
                        type="date"
                        required
                        value={expenseFormData.date}
                        onChange={(e) => setExpenseFormData({ ...expenseFormData, date: e.target.value })}
                        className="w-full border border-slate-300 px-2 py-1.5 rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">সময়</label>
                      <input
                        type="text"
                        placeholder="যেমন: 02:30 PM"
                        value={expenseFormData.time}
                        onChange={(e) => setExpenseFormData({ ...expenseFormData, time: e.target.value })}
                        className="w-full border border-slate-300 px-2 py-1.5 rounded text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">খরচের বিবরণ / নোট</label>
                    <textarea
                      rows={2}
                      placeholder="খরচের সুনির্দিষ্ট কারণ বা বিবরণ লিখুন..."
                      value={expenseFormData.description}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, description: e.target.value })}
                      className="w-full border border-slate-300 p-2 rounded text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded text-xs transition cursor-pointer"
                  >
                    {isEditingExpense ? "ভাউচার আপডেট করুন" : "ব্যয় ভাউচার নিশ্চিত করুন"}
                  </button>
                </form>
              </div>

              {/* ব্যয়ের তালিকা ও ভাউচার হিস্ট্রি */}
              <div className="col-span-1 lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">সর্বশেষ ব্যয়ের ভাউচারসমূহ</h3>
                    <p className="text-[11px] text-slate-400">প্রতিটি ভাউচারের রসিদ প্রিন্ট, এডিট বা ডিলিট করার অপশন</p>
                  </div>
                  <span className="text-xs bg-rose-50 text-rose-700 px-3 py-1 rounded-full font-bold border border-rose-200">
                    মোট ভাউচার: {expenses.length} টি
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 uppercase font-semibold text-slate-500">
                      <tr>
                        <th className="p-2.5">ভাউচার নং</th>
                        <th className="p-2.5">খাত ও বিবরণ</th>
                        <th className="p-2.5">খরচকারী ও পদবী</th>
                        <th className="p-2.5">তারিখ ও সময়</th>
                        <th className="p-2.5">মাধ্যম</th>
                        <th className="p-2.5 text-right">টাকা</th>
                        <th className="p-2.5 text-center">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {expenses.map((exp) => (
                        <tr key={exp.id} className="hover:bg-slate-50">
                          <td className="p-2.5 font-mono font-bold text-indigo-600">{exp.id}</td>
                          <td className="p-2.5">
                            <p className="font-semibold text-slate-800">{exp.category}</p>
                            <span className="text-[11px] text-slate-400 block truncate max-w-xs">{exp.description || "বিবরণ নেই"}</span>
                          </td>
                          <td className="p-2.5">
                            <p className="font-medium text-slate-800">{exp.spentBy}</p>
                            <span className="text-[10px] text-slate-400">{exp.designation}</span>
                          </td>
                          <td className="p-2.5">
                            <span>{exp.date}</span>
                            <span className="text-[10px] text-slate-400 block">{exp.time}</span>
                          </td>
                          <td className="p-2.5">
                            <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-semibold text-slate-700">
                              {exp.method}
                            </span>
                          </td>
                          <td className="p-2.5 text-right font-bold text-rose-600">৳{exp.amount}</td>
                          <td className="p-2.5 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                title="রসিদ প্রিন্ট / ভিউ"
                                onClick={() => setActiveExpenseReceipt(exp)}
                                className="p-1 text-slate-600 hover:text-indigo-600 rounded cursor-pointer"
                              >
                                <Receipt size={14} />
                              </button>
                              <button
                                type="button"
                                title="মাইক্রোসফট ওয়ার্ড (.DOCX) ভাউচার ডাউনলোড"
                                onClick={() => generateDebitVoucherDocx(exp, institutionInfo)}
                                className="p-1 text-emerald-600 hover:bg-emerald-50 rounded cursor-pointer"
                              >
                                <FileDown size={14} />
                              </button>
                              <button
                                type="button"
                                title="এডিট করুন"
                                onClick={() => handleStartEditExpense(exp)}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                title="মুছে ফেলুন"
                                onClick={() => handleDeleteExpense(exp.id)}
                                className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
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
          </div>
        )}

        {/* মডিউল ২: দৈনিক, মাসিক ও বাৎসরিক আয়-ব্যয় অডিট স্টেটমেন্ট */}
        {activeTab === "statement" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3 pb-2 border-b">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <FileSpreadsheet className="text-indigo-600" /> আয়-ব্যয় অডিট স্টেটমেন্ট ও হিসাব ব্যালেন্স
                  </h2>
                  <p className="text-xs text-slate-400">দৈনিক, মাসিক, বাৎসরিক বা কাস্টম তারিখ অনুযায়ী নিট উদ্বৃত্ত হিসাব</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs">
                    <ArrowDownRight className="text-emerald-600" size={16} />
                    <div>
                      <span className="text-slate-500 block text-[10px]">মোট আয়</span>
                      <strong className="text-emerald-700 font-bold">৳{totalFilteredIncome}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg text-xs">
                    <ArrowUpRight className="text-rose-600" size={16} />
                    <div>
                      <span className="text-slate-500 block text-[10px]">মোট ব্যয়</span>
                      <strong className="text-rose-700 font-bold">৳{totalFilteredExpense}</strong>
                    </div>
                  </div>
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border ${
                    netBalance >= 0 ? "bg-indigo-50 border-indigo-200 text-indigo-900" : "bg-red-100 border-red-300 text-red-900"
                  }`}>
                    <div>
                      <span className="block text-[10px] font-semibold">নিট উদ্বৃত্ত / ব্যালেন্স</span>
                      <strong className="text-sm font-black">৳{netBalance}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* ফিল্টার কন্ট্রোলসমূহ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end bg-slate-50 p-3 rounded-lg text-xs print:hidden">
                <div>
                  <label className="block text-slate-600 mb-1 font-bold">হিসাবের ধরন</label>
                  <select
                    value={statementFilter.type}
                    onChange={(e) => setStatementFilter({ ...statementFilter, type: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white"
                  >
                    <option value="daily">দৈনিক হিসাব (Daily)</option>
                    <option value="monthly">মাসিক হিসাব (Monthly)</option>
                    <option value="yearly">বাৎসরিক হিসাব (Yearly)</option>
                    <option value="custom">কাস্টম তারিখ রেঞ্জ</option>
                  </select>
                </div>

                {statementFilter.type === "daily" && (
                  <div>
                    <label className="block text-slate-600 mb-1 font-bold">তারিখ নির্বাচন</label>
                    <input
                      type="date"
                      value={statementFilter.date}
                      onChange={(e) => setStatementFilter({ ...statementFilter, date: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white"
                    />
                  </div>
                )}

                {statementFilter.type === "monthly" && (
                  <>
                    <div>
                      <label className="block text-slate-600 mb-1 font-bold">মাস</label>
                      <select
                        value={statementFilter.month}
                        onChange={(e) => setStatementFilter({ ...statementFilter, month: e.target.value })}
                        className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white"
                      >
                        <option value="01">জানুয়ারি</option>
                        <option value="02">ফেব্রুয়ারি</option>
                        <option value="03">মার্চ</option>
                        <option value="04">এপ্রিল</option>
                        <option value="05">মে</option>
                        <option value="06">জুন</option>
                        <option value="07">জুলাই</option>
                        <option value="08">আগস্ট</option>
                        <option value="09">সেপ্টেম্বর</option>
                        <option value="10">অক্টোবর</option>
                        <option value="11">নভেম্বর</option>
                        <option value="12">ডিসেম্বর</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-bold">বছর</label>
                      <select
                        value={statementFilter.year}
                        onChange={(e) => setStatementFilter({ ...statementFilter, year: e.target.value })}
                        className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white"
                      >
                        <option value="2025">২০২৫</option>
                        <option value="2026">২০২৬</option>
                        <option value="2027">২০২৭</option>
                      </select>
                    </div>
                  </>
                )}

                {statementFilter.type === "yearly" && (
                  <div>
                    <label className="block text-slate-600 mb-1 font-bold">বছর</label>
                    <select
                      value={statementFilter.year}
                      onChange={(e) => setStatementFilter({ ...statementFilter, year: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white"
                    >
                      <option value="2025">২০২৫</option>
                      <option value="2026">২০২৬</option>
                      <option value="2027">২০২৭</option>
                    </select>
                  </div>
                )}

                {statementFilter.type === "custom" && (
                  <>
                    <div>
                      <label className="block text-slate-600 mb-1 font-bold">শুরুর তারিখ</label>
                      <input
                        type="date"
                        value={statementFilter.startDate}
                        onChange={(e) => setStatementFilter({ ...statementFilter, startDate: e.target.value })}
                        className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-bold">শেষ তারিখ</label>
                      <input
                        type="date"
                        value={statementFilter.endDate}
                        onChange={(e) => setStatementFilter({ ...statementFilter, endDate: e.target.value })}
                        className="w-full border border-slate-300 px-3 py-1.5 rounded bg-white"
                      />
                    </div>
                  </>
                )}
              </div>

              <PrintConfigBar />
            </div>

            {/* প্রিন্ট ও অডিট টেবিল এলাকা */}
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm printable-wrapper relative">
              <InstitutionWatermark />
              <InstitutionHeader />

              <div className="relative z-10 space-y-6">
                <div className="text-center">
                  <h3 className="text-base font-bold underline uppercase tracking-wide text-slate-900">
                    আয় ও ব্যয়ের সার্বিক হিসাব বিবরণী (Financial Statement)
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    বিবরণীর সময়কাল: {statementFilter.type === "daily" ? `দৈনিক (${statementFilter.date})` : statementFilter.type === "monthly" ? `মাসিক (${statementFilter.month}/${statementFilter.year})` : `বাৎসরিক (${statementFilter.year})`}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* আয়ের টেবিল */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center border-b pb-1">
                      <h4 className="font-bold text-xs text-emerald-800 uppercase flex items-center gap-1">
                        <ArrowDownRight size={14} /> সংগৃহীত আয়ের তালিকা
                      </h4>
                      <span className="font-bold text-xs text-emerald-700">উপ-মোট: ৳{totalFilteredIncome}</span>
                    </div>
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 border-b">
                        <tr>
                          <th className="p-1.5">তারিখ</th>
                          <th className="p-1.5">উৎস / শিক্ষার্থী</th>
                          <th className="p-1.5">খাত</th>
                          <th className="p-1.5 text-right">টাকা</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredIncomes.length > 0 ? (
                          filteredIncomes.map((inc, i) => (
                            <tr key={i}>
                              <td className="p-1.5">{inc.date}</td>
                              <td className="p-1.5">{inc.source}</td>
                              <td className="p-1.5">{inc.category}</td>
                              <td className="p-1.5 text-right font-bold text-emerald-700">৳{inc.amount}</td>
                            </tr>
                          ))
                        ) : (
                          <tr><td colSpan={4} className="p-4 text-center text-slate-400">কোন আয়ের রেকর্ড নেই</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* ব্যয়ের টেবিল */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center border-b pb-1">
                      <h4 className="font-bold text-xs text-rose-800 uppercase flex items-center gap-1">
                        <ArrowUpRight size={14} /> মোট ব্যয়ের তালিকা
                      </h4>
                      <span className="font-bold text-xs text-rose-700">উপ-মোট: ৳{totalFilteredExpense}</span>
                    </div>
                    <table className="w-full text-left text-xs border border-slate-300">
                      <thead className="bg-slate-100 border-b">
                        <tr>
                          <th className="p-1.5">তারিখ</th>
                          <th className="p-1.5">ব্যয়ের খাত</th>
                          <th className="p-1.5">খরচকারী</th>
                          <th className="p-1.5 text-right">টাকা</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredExpenses.length > 0 ? (
                          filteredExpenses.map((exp, i) => (
                            <tr key={i}>
                              <td className="p-1.5">{exp.date}</td>
                              <td className="p-1.5">{exp.category}</td>
                              <td className="p-1.5">{exp.spentBy}</td>
                              <td className="p-1.5 text-right font-bold text-rose-700">৳{exp.amount}</td>
                            </tr>
                          ))
                        ) : (
                          <tr><td colSpan={4} className="p-4 text-center text-slate-400">কোন ব্যয়ের রেকর্ড নেই</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* চূড়ান্ত সামারি বক্স */}
                <div className="bg-slate-50 border border-slate-400 p-4 rounded-lg flex flex-wrap justify-between items-center gap-3 text-xs">
                  <div>
                    <p>মোট সংগৃহীত আয়: <strong>৳{totalFilteredIncome}</strong></p>
                    <p>মোট নির্বাহকৃত ব্যয়: <strong>৳{totalFilteredExpense}</strong></p>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-600 font-bold">সর্বশেষ নগদ উদ্বৃত্ত / স্থিতি:</span>
                    <h2 className={`text-xl font-black ${netBalance >= 0 ? "text-indigo-700" : "text-red-700"}`}>
                      ৳{netBalance}
                    </h2>
                  </div>
                </div>

                <div className="pt-12 flex justify-between text-[11px]">
                  <span className="border-t border-slate-500 pt-1 px-4">হিসাব প্রস্তুতকারীর স্বাক্ষর</span>
                  <span className="border-t border-slate-500 pt-1 px-4">অডিটর / অর্থ সম্পাদক</span>
                  <span className="border-t border-slate-500 pt-1 px-4">অধ্যক্ষ / নির্বাহী পরিচালক</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* মডিউল ৩: ব্যয়ের খাত ও পেমেন্ট মাধ্যম সেটিংস */}
        {(activeSubTab === "category_settings" || activeSubTab === "category-settings") && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 border-b pb-2 flex items-center gap-1.5">
                <PlusCircle size={16} className="text-indigo-600" /> ব্যয়ের খাত পরিচালনা (Custom Expense Categories)
              </h3>
              <p className="text-xs text-slate-500">
                এখানে পূর্ব-নির্ধারিত কোনো সীমাবদ্ধতা নেই। এডমিন প্রয়োজনমতো যেকোনো নতুন খাত বাড়াতে বা মুছতে পারবেন।
              </p>

              <form onSubmit={handleAddExpenseCategory} className="flex gap-2">
                <input
                  type="text"
                  placeholder="নতুন ব্যয়ের খাতের নাম লিখুন..."
                  value={newExpenseCategoryInput}
                  onChange={(e) => setNewExpenseCategoryInput(e.target.value)}
                  className="border border-slate-300 px-3 py-2 rounded text-xs flex-1"
                />
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded text-xs font-bold cursor-pointer transition">
                  খাতটি যুক্ত করুন
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-2">
                {expenseCategories.map((cat, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-50 border border-slate-200 p-2 rounded text-xs">
                    <span className="font-semibold text-slate-700">{cat}</span>
                    <button type="button" onClick={() => handleDeleteExpenseCategory(cat)} className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 border-b pb-2 flex items-center gap-1.5">
                <CreditCard size={16} className="text-emerald-600" /> খরচের ধরন / পেমেন্ট মেথড সেটিংস
              </h3>
              <form onSubmit={handleAddPaymentMethod} className="flex gap-2">
                <input
                  type="text"
                  placeholder="নতুন মাধ্যম লিখুন (যেমন: উপায়, ব্যাংক পে-অর্ডার)..."
                  value={newPaymentMethodInput}
                  onChange={(e) => setNewPaymentMethodInput(e.target.value)}
                  className="border border-slate-300 px-3 py-2 rounded text-xs flex-1"
                />
                <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded text-xs font-bold cursor-pointer transition">
                  মাধ্যম যুক্ত করুন
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-2">
                {paymentMethods.map((m, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-50 border border-slate-200 p-2 rounded text-xs">
                    <span className="font-semibold text-slate-700">{m}</span>
                    <button type="button" onClick={() => handleDeletePaymentMethod(m)} className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* মডিউল ৪: প্রতিষ্ঠান সেটিংস (লোগো, হেডার ও ওয়াটারমার্ক সেটিংস) */}
        {(activeSubTab === "institution_settings" || activeSubTab === "institution-settings") && (
          <InstitutionSettingsView
            onSaved={(updated) => setInstitutionInfo(updated)}
          />
        )}

        {/* একক ব্যয় ভাউচার প্রিন্ট / রসিদ মডাল */}
        {activeExpenseReceipt && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-3xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4 pb-3 border-b print:hidden">
                <h3 className="font-bold text-sm text-slate-800">অফিশিয়াল ডেবিট/ব্যয় ভাউচার প্রিন্ট প্রিভিউ</h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => generateDebitVoucherDocx(activeExpenseReceipt, institutionInfo)}
                    className="flex items-center gap-1 bg-emerald-600 text-white px-3 py-1 rounded text-xs font-bold cursor-pointer hover:bg-emerald-700 transition"
                  >
                    <FileText size={13} /> ওয়ার্ড ভাউচার (.DOCX)
                  </button>
                  <button type="button" onClick={handlePrint} className="flex items-center gap-1 bg-slate-800 text-white px-3 py-1 rounded text-xs font-bold cursor-pointer hover:bg-black transition">
                    <Printer size={13} /> প্রিন্ট
                  </button>
                  <button type="button" onClick={() => setActiveExpenseReceipt(null)} className="text-slate-400 hover:text-slate-600 font-bold px-2 text-sm cursor-pointer">
                    ✕
                  </button>
                </div>
              </div>

              <div className="printable-wrapper relative p-6 border-2 border-slate-400 rounded-xl font-mono text-xs">
                <InstitutionWatermark />
                <InstitutionHeader />

                <div className="relative z-10 space-y-4">
                  <div className="text-center font-bold text-sm uppercase underline">ডেবিট ভাউচার / খরচের রসিদ</div>
                  <div className="flex justify-between border-b pb-2">
                    <div>
                      <p>ভাউচার নং: <strong>{activeExpenseReceipt.id}</strong></p>
                      <p>ব্যয়ের খাত: <strong>{activeExpenseReceipt.category}</strong></p>
                      <p>পেমেন্ট মাধ্যম: <strong>{activeExpenseReceipt.method}</strong></p>
                    </div>
                    <div className="text-right">
                      <p>তারিখ: <strong>{activeExpenseReceipt.date}</strong></p>
                      <p>সময়: <strong>{activeExpenseReceipt.time}</strong></p>
                    </div>
                  </div>

                  <div className="bg-slate-50/90 border p-3 rounded space-y-1">
                    <p>খরচকারীর নাম: <strong>{activeExpenseReceipt.spentBy}</strong></p>
                    <p>পদবী: <strong>{activeExpenseReceipt.designation}</strong></p>
                    <p className="pt-1">বিবরণ / নোট: <em>{activeExpenseReceipt.description || "প্রযোজ্য নয়"}</em></p>
                  </div>

                  <div className="flex justify-between items-center text-sm font-bold border p-3 bg-white/80">
                    <span>অনুমোদিত মোট খরচের পরিমাণ:</span>
                    <span className="text-rose-700 text-lg">৳{activeExpenseReceipt.amount}</span>
                  </div>

                  <div className="pt-12 flex justify-between text-[11px]">
                    <span className="border-t border-slate-500 pt-1 px-4">গ্রহীতার স্বাক্ষর</span>
                    <span className="border-t border-slate-500 pt-1 px-4">হিসাবরক্ষকের স্বাক্ষর</span>
                    <span className="border-t border-slate-500 pt-1 px-4">অধ্যক্ষ / অনুমোদকের সিল</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
