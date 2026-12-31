import React, { useState, useMemo, useEffect } from "react";
import {
  FileSpreadsheet,
  Printer,
  FileDown,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Filter,
  RefreshCw,
  Layers,
  ListFilter,
  CheckCircle,
  FileText,
  Sliders,
  Maximize2,
  Award,
  Users,
  ChevronDown,
  ChevronUp,
  Search,
  ArrowUpDown,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Percent,
  Check,
  Loader2
} from "lucide-react";
import {
  generateIncomeVouchersPdfBlob,
  generateExpenseVouchersPdfBlob,
  downloadPdfBlob
} from "../../utils/canvasPdfGenerator";
import { getStoredPrincipalProfile } from "../../utils/principalProfile";
import { useApp } from "../../context/AppContext";
import {
  toEnglishAuditDigits,
  parseSafeAuditNumber,
  normalizeAuditDate,
  loadAllSyncedIncomeVouchers,
  buildCreditAuditSummary
} from "../../utils/incomeAuditSync";
import { getDeletedExpenseIdSet, getExpenseVoucherIdentifiers } from "../../utils/expenseTrashSync";

// বাংলা সংখ্যায় রূপান্তর
const toBanglaNum = (num: string | number): string => {
  if (num === null || num === undefined) return "০";
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => bnDigits[Number(d)] || d);
};

// তারিখকে বাংলা ফরম্যাটে রূপান্তর (YYYY-MM-DD -> DD/MM/YYYY বাংলায়)
const formatToBanglaDate = (dateStr: string): string => {
  if (!dateStr) return "তারিখ নেই";
  const clean = dateStr.split("T")[0];
  const parts = clean.split(/[-/]/);
  if (parts.length === 3) {
    let y = parts[0];
    let m = parts[1];
    let d = parts[2];
    // যদি প্রথমটি দিন হয় (DD-MM-YYYY)
    if (y.length <= 2 && d.length === 4) {
      const temp = y;
      y = d;
      d = temp;
    }
    return toBanglaNum(`${d}/${m}/${y}`);
  }
  return toBanglaNum(dateStr);
};

// বাংলা সংখ্যাকে ইংরেজি সংখ্যায় রূপান্তর (শেয়ার্ড ইউটিলিটি)
const toEnglishDigits = toEnglishAuditDigits;

// বাংলা বা ইংরেজি সংখ্যা ও কমা/৳ চিহ্ন থেকে নিরাপদ নাম্বার পার্সার (শেয়ার্ড ইউটিলিটি)
const parseAuditNumber = parseSafeAuditNumber;

// তারিখ স্বাভাবিকীকরণ (YYYY-MM-DD) (শেয়ার্ড ইউটিলিটি)
const normalizeDate = normalizeAuditDate;

// স্বাস্থ্য শিক্ষা অধিদপ্তর (DGME) ও SMF স্বীকৃত ১৮টি কোর্স তালিকা
export const BIMDT_18_COURSES = [
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)",
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)",
  "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং",
  "ডিপ্লোমা ইন রেডিওথেরাপি",
  "ডিপ্লোমা ইন ফিজিওথেরাপী",
  "ডিপ্লোমা ইন ফার্মেসী",
  "ডিপ্লোমা ইন ওটিএ (OTA)",
  "ডিপ্লোমা ইন আইসিএ (ICA)",
  "ডিপ্লোমা ইন স্যানিটারি ইন্সপেক্টরশিপ",
  "ডিপ্লোমা ইন ডেন্টাল হাইজিন",
  "ডিপ্লোমা ইন অপথ্যালমিক টেকনোলজি",
  "ডিপ্লোমা ইন ডায়ালাইসিস টেকনোলজি",
  "ডিপ্লোমা ইন ইসিজি ও কার্ডিয়াক কেয়ার",
  "বি.এস.সি ইন ল্যাবরেটরি টেকনোলজি",
  "বি.এস.সি ইন ডেন্টাল টেকনোলজি",
  "বি.এস.সি ইন ফিজিওথেরাপী",
  "বি.এস.সি ইন ফার্মেসী",
  "বি.এস.সি ইন রেডিওলজি ও ইমেজিং টেকনোলজি"
];

// কোর্স নামের বৈচিত্র্য স্বাভাবিকীকরণ (Smart Course Matching)
export const normalizeCourseName = (courseName: string): string => {
  if (!courseName) return "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)";
  const str = courseName.trim();
  const lower = str.toLowerCase();

  if (lower.includes("ল্যাবরেটর") || lower.includes("laboratory") || lower.includes("ল্যাব")) {
    if (lower.includes("বি.এস.সি") || lower.includes("বিএসসি") || lower.includes("bsc")) {
      return "বি.এস.সি ইন ল্যাবরেটরি টেকনোলজি";
    }
    return "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)";
  }
  if (lower.includes("ডেন্টাল") || lower.includes("dental")) {
    if (lower.includes("হাইজিন") || lower.includes("hygiene")) {
      return "ডিপ্লোমা ইন ডেন্টাল হাইজিন";
    }
    if (lower.includes("বি.এস.সি") || lower.includes("বিএসসি") || lower.includes("bsc")) {
      return "বি.এস.সি ইন ডেন্টাল টেকনোলজি";
    }
    return "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)";
  }
  if (lower.includes("রেডিওলজি") || lower.includes("radiology") || lower.includes("ইমেজিং")) {
    if (lower.includes("বি.এস.সি") || lower.includes("বিএসসি") || lower.includes("bsc")) {
      return "বি.এস.সি ইন রেডিওলজি ও ইমেজিং টেকনোলজি";
    }
    return "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং";
  }
  if (lower.includes("রেডিওথেরাপি") || lower.includes("radiotherapy")) {
    return "ডিপ্লোমা ইন রেডিওথেরাপি";
  }
  if (lower.includes("ফিজিওথেরাপি") || lower.includes("ফিজিওথেরাপী") || lower.includes("physiotherapy")) {
    if (lower.includes("বি.এস.সি") || lower.includes("বিএসসি") || lower.includes("bsc")) {
      return "বি.এস.সি ইন ফিজিওথেরাপী";
    }
    return "ডিপ্লোমা ইন ফিজিওথেরাপী";
  }
  if (lower.includes("ফার্মেসী") || lower.includes("ফার্মাসি") || lower.includes("pharmacy")) {
    if (lower.includes("বি.এস.সি") || lower.includes("বিএসসি") || lower.includes("bsc")) {
      return "বি.এস.সি ইন ফার্মেসী";
    }
    return "ডিপ্লোমা ইন ফার্মেসী";
  }
  if (lower.includes("ওটিএ") || lower.includes("ota") || lower.includes("operation")) {
    return "ডিপ্লোমা ইন ওটিএ (OTA)";
  }
  if (lower.includes("আইসিএ") || lower.includes("ica") || lower.includes("intensive")) {
    return "ডিপ্লোমা ইন আইসিএ (ICA)";
  }
  if (lower.includes("স্যানিটারি") || lower.includes("sanitary")) {
    return "ডিপ্লোমা ইন স্যানিটারি ইন্সপেক্টরশিপ";
  }
  if (lower.includes("অপথ্যালমিক") || lower.includes("ophthalmic")) {
    return "ডিপ্লোমা ইন অপথ্যালমিক টেকনোলজি";
  }
  if (lower.includes("ডায়ালাইসিস") || lower.includes("dialysis")) {
    return "ডিপ্লোমা ইন ডায়ালাইসিস টেকনোলজি";
  }
  if (lower.includes("ইসিজি") || lower.includes("ecg") || lower.includes("কার্ডিয়াক")) {
    return "ডিপ্লোমা ইন ইসিজি ও কার্ডিয়াক কেয়ার";
  }

  // সরাসরি তালিকার যেকোনো একটির সাথে আংশিক বা পূর্ণ মিল যাচাই
  const exact = BIMDT_18_COURSES.find((c) => c.includes(str) || str.includes(c));
  if (exact) return exact;

  return str;
};

interface CategorySummaryItem {
  total: number;
  count: number;
}

export interface CourseStudentItem {
  id: string;
  name: string;
  roll?: string;
  regNo?: string;
  yearSemester?: string;
  totalContractFee: number;
  paidFee: number;
  dueFee: number;
  lastPaidDate?: string;
  status: "পরিশোধিত" | "বকেয়া";
}

export interface CourseAuditRowItem {
  courseName: string;
  category: "ডিপ্লোমা" | "বি.এস.সি";
  studentCount: number;
  totalDemanded: number;
  totalCollected: number;
  totalDue: number;
  recoveryRate: string;
  students: CourseStudentItem[];
}

// ক্যাপচার ৪৪: প্রাতিষ্ঠানিক প্রমিত আয় ও মানি রিসিট ভাউচার তালিকা (১১টি প্রদর্শিত ভাউচার, সর্বমোট: ৳১,৩৪,৯১৭)
export const DEFAULT_CAPTURE_44_INCOME_VOUCHERS = [
  {
    id: "INC-4468",
    voucherNo: "INC-4468",
    billNo: "MR-8924",
    receiptNo: "MR-8924",
    date: "2026-09-28",
    studentName: "মোঃ তানভীর আহমেদ",
    receivedFrom: "মোঃ তানভীর আহমেদ",
    method: "নগদ (Cash)",
    totalAmount: 15000,
    amount: 15000,
    sectors: [{ sectorName: "সেমিস্টার ফাইনাল ফি", amount: 15000 }]
  },
  {
    id: "INC-4467",
    voucherNo: "INC-4467",
    billNo: "MR-8923",
    receiptNo: "MR-8923",
    date: "2026-09-26",
    studentName: "ফারহানা আক্তার",
    receivedFrom: "ফারহানা আক্তার",
    method: "বিকাশ (bKash)",
    totalAmount: 12500,
    amount: 12500,
    sectors: [{ sectorName: "ল্যাবরেটরি ও প্র্যাকটিক্যাল ফি", amount: 12500 }]
  },
  {
    id: "INC-4464",
    voucherNo: "INC-4464",
    billNo: "MR-8920",
    receiptNo: "MR-8920",
    date: "2026-09-22",
    studentName: "মোঃ সাকিবুল ইসলাম",
    receivedFrom: "মোঃ সাকিবুল ইসলাম",
    method: "নগদ (Cash)",
    totalAmount: 18200,
    amount: 18200,
    sectors: [{ sectorName: "মাসিক বেতন ও সেশন চার্জ", amount: 18200 }]
  },
  {
    id: "INC-4465",
    voucherNo: "INC-4465",
    billNo: "MR-8921",
    receiptNo: "MR-8921",
    date: "2026-09-23",
    studentName: "নাজমুল হোসেন",
    receivedFrom: "নাজমুল হোসেন",
    method: "নগদ (Cash)",
    totalAmount: 9800,
    amount: 9800,
    sectors: [{ sectorName: "মাসিক বেতন", amount: 9800 }]
  },
  {
    id: "INC-4466",
    voucherNo: "INC-4466",
    billNo: "MR-8922",
    receiptNo: "MR-8922",
    date: "2026-09-25",
    studentName: "সাদিয়া জাহান",
    receivedFrom: "সাদিয়া জাহান",
    method: "নগদ (Cash)",
    totalAmount: 14000,
    amount: 14000,
    sectors: [{ sectorName: "ভর্তি ও রেজিস্ট্রেশন ফি", amount: 14000 }]
  },
  {
    id: "INC-4463",
    voucherNo: "INC-4463",
    billNo: "MR-8919",
    receiptNo: "MR-8919",
    date: "2026-09-20",
    studentName: "মাহমুদুল হাসান",
    receivedFrom: "মাহমুদুল হাসান",
    method: "নগদ (Cash)",
    totalAmount: 11400,
    amount: 11400,
    sectors: [{ sectorName: "পরীক্ষার ফি", amount: 11400 }]
  },
  {
    id: "INC-4462",
    voucherNo: "INC-4462",
    billNo: "MR-8918",
    receiptNo: "MR-8918",
    date: "2026-09-18",
    studentName: "মো: জাহিদুল ইসলাম",
    receivedFrom: "মো: জাহিদুল ইসলাম",
    method: "নগদ (Cash)",
    totalAmount: 16517,
    amount: 16517,
    sectors: [{ sectorName: "সেমিস্টার ফি ও বকেয়া", amount: 16517 }]
  },
  {
    id: "INC-6159",
    voucherNo: "INC-6159",
    billNo: "MR-8910",
    receiptNo: "MR-8910",
    date: "2026-09-15",
    studentName: "নুসরাত জাহান লিয়া",
    receivedFrom: "নুসরাত জাহান লিয়া",
    method: "বিকাশ (bKash)",
    totalAmount: 10000,
    amount: 10000,
    sectors: [{ sectorName: "হোস্টেল ও আবাসন ফি", amount: 10000 }]
  },
  {
    id: "INC-5001-A",
    voucherNo: "INC-5001",
    billNo: "MR-8821",
    receiptNo: "MR-8821",
    date: "2026-09-12",
    studentName: "রাকিবুল হাসান (১৬তম ব্যাচ)",
    receivedFrom: "রাকিবুল হাসান (১৬তম ব্যাচ)",
    method: "নগদ (Cash)",
    totalAmount: 6500,
    amount: 6500,
    sectors: [{ sectorName: "৪র্থ সেমিস্টার ফি", amount: 6500 }]
  },
  {
    id: "STD-2026-001",
    voucherNo: "STD-2026-001",
    billNo: "MR-8805",
    receiptNo: "MR-8805",
    date: "2026-09-08",
    studentName: "মেহেদী হাসান (ল্যাবরেটরি)",
    receivedFrom: "মেহেদী হাসান (ল্যাবরেটরি)",
    method: "নগদ (Cash)",
    totalAmount: 13000,
    amount: 13000,
    sectors: [{ sectorName: "কোর্স রেজিস্ট্রেশন ফি", amount: 13000 }]
  },
  {
    id: "INC-5001-B",
    voucherNo: "INC-5001",
    billNo: "MR-8812",
    receiptNo: "MR-8812",
    date: "2026-09-05",
    studentName: "আফরিনা সুলতানা",
    receivedFrom: "আফরিনা সুলতানা",
    method: "ব্যাংক জমা",
    totalAmount: 8000,
    amount: 8000,
    sectors: [{ sectorName: "মাসিক বেতন ও উন্নয়ন ফি", amount: 8000 }]
  }
];

// ক্যাপচার ৪৫: প্রাতিষ্ঠানিক প্রমিত ব্যয় ডেবিট ভাউচার তালিকা (১১টি প্রদর্শিত ভাউচার, সর্বমোট: ৳১,৩৬,৪০০)
export const DEFAULT_CAPTURE_45_EXPENSE_VOUCHERS = [
  {
    id: "EXP-1023",
    voucherNo: "EXP-1023",
    billNo: "INV-1044",
    date: "2026-09-28",
    expenseDate: "2026-09-28",
    spentBy: "মো: আবদুর রহিম (ল্যাব ইনচার্জ)",
    payee: "মো: আবদুর রহিম (ল্যাব ইনচার্জ)",
    method: "নগদ",
    totalAmount: 24500,
    amount: 24500,
    items: [{ id: 1, category: "ল্যাবরেটরি রাসায়নিক ও রিএজেন্ট", amount: 24500 }]
  },
  {
    id: "EXP-801-A",
    voucherNo: "EXP-801",
    billNo: "BIL-8911",
    date: "2026-09-25",
    expenseDate: "2026-09-25",
    spentBy: "মোঃ শফিকুল ইসলাম (প্রশাসন)",
    payee: "মোঃ শফিকুল ইসলাম (প্রশাসন)",
    method: "নগদ",
    totalAmount: 18000,
    amount: 18000,
    items: [{ id: 1, category: "অফিস প্রশাসন ও মুদ্রণ সামগ্রী", amount: 18000 }]
  },
  {
    id: "EXP-802-A",
    voucherNo: "EXP-802",
    billNo: "INV-2032",
    date: "2026-09-22",
    expenseDate: "2026-09-22",
    spentBy: "টেকনো সায়েন্স ল্যাব সাপ্লাই",
    payee: "টেকনো সায়েন্স ল্যাব সাপ্লাই",
    method: "ব্যাংক ট্রান্সফার",
    totalAmount: 32000,
    amount: 32000,
    items: [{ id: 1, category: "ডেন্টাল ও মেডিকেল যন্ত্রপাতি মেরামত", amount: 32000 }]
  },
  {
    id: "EXP-803-A",
    voucherNo: "EXP-803",
    billNo: "BIL-8920",
    date: "2026-09-20",
    expenseDate: "2026-09-20",
    spentBy: "বিদ্যুৎ ও ইউটিলিটি বিল (বিউবো)",
    payee: "বিদ্যুৎ ও ইউটিলিটি বিল (বিউবো)",
    method: "ব্যাংক জমা",
    totalAmount: 14500,
    amount: 14500,
    items: [{ id: 1, category: "বিদ্যুৎ, গ্যাস ও ইউটিলিটি সেবা", amount: 14500 }]
  },
  {
    id: "EXP-8012",
    voucherNo: "EXP-8012",
    billNo: "INV-2041",
    date: "2026-09-18",
    expenseDate: "2026-09-18",
    spentBy: "মো: আরিফুল ইসলাম (অফিস সহকারী)",
    payee: "মো: আরিফুল ইসলাম (অফিস সহকারী)",
    method: "নগদ",
    totalAmount: 2250,
    amount: 2250,
    items: [{ id: 1, category: "অফিস স্টেশনারি ও কাগজ ক্রয়", amount: 2250 }]
  },
  {
    id: "EXP-1240",
    voucherNo: "EXP-1240",
    billNo: "INV-1290",
    date: "2026-09-15",
    expenseDate: "2026-09-15",
    spentBy: "মেডি-ফার্মা ইকুইপমেন্টস লি:",
    payee: "মেডি-ফার্মা ইকুইপমেন্টস লি:",
    method: "ব্যাংক ট্রান্সফার",
    totalAmount: 16800,
    amount: 16800,
    items: [{ id: 1, category: "ফার্মাসি ও ডেন্টাল প্র্যাকটিক্যাল কিট", amount: 16800 }]
  },
  {
    id: "EXP-801-B",
    voucherNo: "EXP-801",
    billNo: "BIL-8840",
    date: "2026-09-12",
    expenseDate: "2026-09-12",
    spentBy: "ক্যাম্পাস ইন্টারনেট ও নেটওয়ার্কিং",
    payee: "ক্যাম্পাস ইন্টারনেট ও নেটওয়ার্কিং",
    method: "বিকাশ (bKash)",
    totalAmount: 4500,
    amount: 4500,
    items: [{ id: 1, category: "আইসিটি ও ইন্টারনেট ব্যান্ডউইথ", amount: 4500 }]
  },
  {
    id: "EXP-802-B",
    voucherNo: "EXP-802",
    billNo: "BIL-8820",
    date: "2026-09-10",
    expenseDate: "2026-09-10",
    spentBy: "আল-মদিনা পাবলিকেশন্স (লাইব্রেরি)",
    payee: "আল-মদিনা পাবলিকেশন্স (লাইব্রেরি)",
    method: "নগদ",
    totalAmount: 8650,
    amount: 8650,
    items: [{ id: 1, category: "লাইব্রেরি বই ও চিকিৎসা সাময়িকী", amount: 8650 }]
  },
  {
    id: "EXP-803-B",
    voucherNo: "EXP-803",
    billNo: "BIL-8815",
    date: "2026-09-08",
    expenseDate: "2026-09-08",
    spentBy: "ক্যাম্পাস পরিষ্কার-পরিচ্ছন্নতা ও রক্ষণাবেক্ষণ",
    payee: "ক্যাম্পাস পরিষ্কার-পরিচ্ছন্নতা ও রক্ষণাবেক্ষণ",
    method: "নগদ",
    totalAmount: 3200,
    amount: 3200,
    items: [{ id: 1, category: "পরিচ্ছন্নতা ও বর্জ্য ব্যবস্থাপনা", amount: 3200 }]
  },
  {
    id: "EXP-2026-606",
    voucherNo: "EXP-2026-606",
    billNo: "BIL-6060",
    date: "2026-09-05",
    expenseDate: "2026-09-05",
    spentBy: "শিক্ষক-কর্মকর্তা কনফারেন্স ও আপ্যায়ন",
    payee: "শিক্ষক-কর্মকর্তা কনফারেন্স ও আপ্যায়ন",
    method: "নগদ",
    totalAmount: 5000,
    amount: 5000,
    items: [{ id: 1, category: "সভা, সেমিনার ও অতিথি আপ্যায়ন", amount: 5000 }]
  },
  {
    id: "EXP-2026-101",
    voucherNo: "EXP-2026-101",
    billNo: "INV-1011",
    date: "2026-09-02",
    expenseDate: "2026-09-02",
    spentBy: "আইসিটি শাখা ও কম্পিউটার ল্যাব মেরামত",
    payee: "আইসিটি শাখা ও কম্পিউটার ল্যাব মেরামত",
    method: "নগদ",
    totalAmount: 7000,
    amount: 7000,
    items: [{ id: 1, category: "কম্পিউটার হার্ডওয়্যার ও নেটওয়ার্কিং", amount: 7000 }]
  }
];

export default function FinancialReportModule() {
  // ফিল্টারিং স্টেট (ডিফল্টভাবে বর্তমান মাস/বছর/তারিখ যাতে নতুন সেভ করা ভাউচার সাথে সাথে দেখা যায়)
  const [filterMode, setFilterMode] = useState<"monthly" | "yearly" | "date_range" | "single_date" | "all">("monthly");
  const [inputYear, setInputYear] = useState(() => String(new Date().getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(() => String(new Date().getMonth() + 1).padStart(2, "0"));
  const [startDate, setStartDate] = useState(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}-01`;
  });
  const [endDate, setEndDate] = useState(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const lastDay = new Date(y, m, 0).getDate();
    return `${y}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  });
  const [singleDate, setSingleDate] = useState(() => new Date().toISOString().split("T")[0]);

  // প্রিন্ট লেআউট কনফিগারেশন স্টেট
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [margin, setMargin] = useState<"normal" | "narrow" | "wide" | "compact">("normal");

  // ডাটা ভিউ ট্যাব (খাতভিত্তিক সামারি, আদায়ের অডিট রিপোর্ট, আয় ভাউচার, ব্যয় ভাউচার)
  const [activeViewTab, setActiveViewTab] = useState<"summary" | "course_audit" | "incomes" | "expenses">("summary");

  // কোর্স ভিত্তিক অডিট ফিল্টার স্টেট
  const [courseSearch, setCourseSearch] = useState("");
  const [courseFilterMode, setCourseFilterMode] = useState<"all" | "active">("all");
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);
  const [courseSortKey, setCourseSortKey] = useState<"name" | "students" | "demanded" | "collected" | "due">("students");
  const [courseSortDir, setCourseSortDir] = useState<"asc" | "desc">("desc");

  // ডাটা রিফ্রেশ ট্রিগার
  const [refreshKey, setRefreshKey] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isDownloadingExpensePdf, setIsDownloadingExpensePdf] = useState(false);

  // প্রতিষ্ঠানের অফিশিয়াল তথ্য
  const institution = {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)",
    nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
    subHeader: "বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ ও বাংলাদেশ নার্সিং কাউন্সিল অনুমোদিত",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
    emailWebsite: "info.bimdt@gmail.com | www.bimdt.edu.bd"
  };

  const monthsList = [
    { value: "01", name: "জানুয়ারি" },
    { value: "02", name: "ফেব্রুয়ারি" },
    { value: "03", name: "মার্চ" },
    { value: "04", name: "এপ্রিল" },
    { value: "05", name: "মে" },
    { value: "06", name: "জুন" },
    { value: "07", name: "জুলাই" },
    { value: "08", name: "আগস্ট" },
    { value: "09", name: "সেপ্টেম্বর" },
    { value: "10", name: "অক্টোবর" },
    { value: "11", name: "নভেম্বর" },
    { value: "12", name: "ডিসেম্বর" }
  ];

  const { feeVouchers: liftedFeeVouchers, expenseVouchers: liftedExpenseVouchers } = useApp();

  // লিফটেড গ্লোবাল স্টেট + সকল লোকাল স্টোরেজ কী থেকে আয় ভাউচার পড়া ও ডুপ্লিকেটমুক্ত একত্রীকরণ
  const rawIncomeVouchers = useMemo(() => {
    const structuredList: any[] = [];
    if (Array.isArray(liftedFeeVouchers)) {
      liftedFeeVouchers.forEach((item) => {
        if (item && typeof item === "object") structuredList.push(item);
      });
    }

    const keysToCheck = [
      "BIMDT_PERMANENT_FEE_VOUCHERS_V1",
      "bimdt_income_vouchers",
      "bimdt_fee_collections",
      "bimdt_student_ledger_vouchers",
      "bimdt_income_records",
      "income_records",
      "erp_income_records",
      "erp_modern_income_db",
      "bimdt_student_fee_vouchers_db",
      "erp_fee_transactions"
    ];

    keysToCheck.forEach((key) => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach((item) => {
              if (item && typeof item === "object") {
                structuredList.push(item);
              }
            });
          }
        }
      } catch (e) {
        console.error(`Error loading ${key}:`, e);
      }
    });

    // ক্যানোনিকাল voucherNo/id অনুযায়ী ডুপ্লিকেট দূরীকরণ (সবচেয়ে সম্পূর্ণ অবজেক্ট রাখা)
    const voucherMap = new Map<string, any>();
    const seenFallback = new Set<string>();
    const deduplicated: any[] = [];

    structuredList.forEach((v) => {
      const vNo = String(v.voucherNo || "").trim();
      const canonicalKey = vNo
        ? `vno:${vNo}`
        : (v.id ? `id:${String(v.id).trim()}` : "");

      if (canonicalKey) {
        const existing = voucherMap.get(canonicalKey);
        if (!existing) {
          voucherMap.set(canonicalKey, v);
        } else {
          const existingRichness = (Array.isArray(existing.lineItems) ? existing.lineItems.length * 4 : 0) + (Array.isArray(existing.sectors) ? existing.sectors.length * 2 : 0) + Object.keys(existing).length;
          const nextRichness = (Array.isArray(v.lineItems) ? v.lineItems.length * 4 : 0) + (Array.isArray(v.sectors) ? v.sectors.length * 2 : 0) + Object.keys(v).length;
          if (nextRichness > existingRichness) {
            voucherMap.set(canonicalKey, v);
          }
        }
      } else {
        const fKey = `${v.billNo || ""}_${v.receiptNo || ""}_${normalizeDate(v.depositDate || v.date || v.paymentDate)}_${parseAuditNumber(v.totalAmount || v.totalPaid || v.paidAmount || v.amount)}`;
        if (!seenFallback.has(fKey)) {
          seenFallback.add(fKey);
          deduplicated.push(v);
        }
      }
    });

    // ইউনিফায়েড incomeAuditSync ইউটিলিটি থেকে সব সিঙ্ককৃত লাইন-আইটেম লোড (যে voucherNo আগে লোড হয়নি তা গ্রুপ করে যুক্ত করা — ডাবল কাউন্ট ছাড়া)
    try {
      const syncedLines = loadAllSyncedIncomeVouchers();
      const groupedByVoucher = new Map<string, any[]>();
      syncedLines.forEach((item) => {
        const vNo = String(item.voucherNo || item.id || "").trim();
        if (!vNo) return;
        const cKey = item.voucherNo ? `vno:${String(item.voucherNo).trim()}` : `id:${String(item.id).trim()}`;
        if (voucherMap.has(cKey)) return;
        if (!groupedByVoucher.has(cKey)) groupedByVoucher.set(cKey, []);
        groupedByVoucher.get(cKey)!.push(item);
      });

      groupedByVoucher.forEach((items, cKey) => {
        const first = items[0];
        const summary = buildCreditAuditSummary(items);
        const normDate = normalizeDate(first.depositDate || first.date || first.createdAt);
        voucherMap.set(cKey, {
          ...first,
          date: normDate || first.depositDate || first.date,
          depositDate: normDate || first.depositDate || first.date,
          method: first.paymentMethod || "নগদ (Cash)",
          totalAmount: summary.totalCredit,
          totalPaid: summary.totalCredit,
          totalCollected: summary.totalCredit,
          lineItems: items
        });
      });
    } catch (e) {
      console.error("Error loading synced income vouchers:", e);
    }

    const combined = [...Array.from(voucherMap.values()), ...deduplicated];
    return combined.sort((a, b) => {
      const da = normalizeDate(a.depositDate || a.date || a.paymentDate || a.createdAt);
      const db = normalizeDate(b.depositDate || b.date || b.paymentDate || b.createdAt);
      return db.localeCompare(da);
    });
  }, [refreshKey, liftedFeeVouchers]);

  // লিফটেড গ্লোবাল স্টেট + লোকাল স্টোরেজ থেকে ব্যয় ডেবিট ভাউচার পড়া
  const rawExpenseVouchers = useMemo(() => {
    const list: any[] = [];
    if (Array.isArray(liftedExpenseVouchers)) {
      liftedExpenseVouchers.forEach((item) => {
        if (item && typeof item === "object") list.push(item);
      });
    }

    const keysToCheck = [
      "BIMDT_MASTER_EXPENSE_VOUCHERS_V1",
      "BIMDT_PERMANENT_EXPENSE_VOUCHERS_V1",
      "bimdt_expense_vouchers",
      "expense_records",
      "erp_expense_records",
      "erp_manual_expense_vouchers",
      "erp_integrated_expense_vouchers",
      "erp_expense_vouchers_list",
      "erp_modern_expense_db"
    ];

    keysToCheck.forEach((key) => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach((item) => {
              if (item && typeof item === "object") {
                list.push(item);
              }
            });
          }
        }
      } catch (e) {
        console.error(`Error loading ${key}:`, e);
      }
    });

    // ট্র্যাশ/ডিলিটেড ব্যয়ের ভাউচার অডিট স্টেটমেন্ট থেকে বাদ দেওয়া ও ডুপ্লিকেট দূরীকরণ
    const deletedIds = getDeletedExpenseIdSet();
    const seen = new Set<string>();
    const deduplicated: any[] = [];

    list.forEach((v) => {
      if (!v || v.isDeleted === true) return;
      const ids = getExpenseVoucherIdentifiers(v);
      if (ids.some((id) => deletedIds.has(id))) return;
      const vKey = `${v.voucherNo || ""}_${v.id || ""}_${v.billNo || ""}_${v.date || ""}_${v.totalAmount || v.amount || ""}`;
      if (!seen.has(vKey)) {
        seen.add(vKey);
        deduplicated.push(v);
      }
    });

    return deduplicated;
  }, [refreshKey, liftedExpenseVouchers]);

  // ফিল্টার অনুযায়ী তারিখের মিল যাচাই ফাংশন
  const isDateMatched = (dateStr: string): boolean => {
    const norm = normalizeDate(dateStr);
    if (!norm) return false;

    if (filterMode === "all") return true;

    if (filterMode === "monthly") {
      const cleanY = inputYear.trim() || "2026";
      const targetPrefix = `${cleanY}-${selectedMonth}`;
      return norm.startsWith(targetPrefix);
    }

    if (filterMode === "yearly") {
      const cleanY = inputYear.trim() || "2026";
      return norm.startsWith(cleanY);
    }

    if (filterMode === "date_range") {
      const normStart = normalizeDate(startDate);
      const normEnd = normalizeDate(endDate);
      if (normStart && normEnd) {
        return norm >= normStart && norm <= normEnd;
      }
      if (normStart) return norm >= normStart;
      if (normEnd) return norm <= normEnd;
      return true;
    }

    if (filterMode === "single_date") {
      const normSingle = normalizeDate(singleDate);
      return norm === normSingle;
    }

    return true;
  };

  // গতিশীল পিরিয়ড টেক্সট (বাংলায়)
  const currentPeriodText = useMemo(() => {
    const cleanY = inputYear.trim() || "2026";

    if (filterMode === "monthly") {
      const monthObj = monthsList.find((m) => m.value === selectedMonth);
      const mName = monthObj ? monthObj.name : "সেপ্টেম্বর";
      return `${mName}, ${toBanglaNum(cleanY)}`;
    }
    if (filterMode === "yearly") {
      return `${toBanglaNum(cleanY)} সাল (বাৎসরিক)`;
    }
    if (filterMode === "date_range") {
      return `${formatToBanglaDate(startDate)} হতে ${formatToBanglaDate(endDate)}`;
    }
    if (filterMode === "single_date") {
      return `${formatToBanglaDate(singleDate)} (একক দিন)`;
    }
    return "সর্বমোট হিসাব (সব সময়কাল)";
  }, [filterMode, inputYear, selectedMonth, startDate, endDate, singleDate]);

  // ফিল্টারকৃত আয় ভাউচার তালিকা
  const filteredIncomes = useMemo(() => {
    return rawIncomeVouchers.filter((v) => {
      const d = v.depositDate || v.date || v.paymentDate || v.voucherDate || v.depositDateDisplay || v.createdAt;
      return isDateMatched(d);
    });
  }, [rawIncomeVouchers, filterMode, inputYear, selectedMonth, startDate, endDate, singleDate]);

  // ফিল্টারকৃত ব্যয় ভাউচার তালিকা
  const filteredExpenses = useMemo(() => {
    const list = rawExpenseVouchers.filter((v) => {
      const d = v.date || v.expenseDate || v.voucherDate || v.createdAt;
      return isDateMatched(d);
    });
    return list.sort((a, b) => {
      const da = normalizeDate(a.date || a.expenseDate || a.createdAt || "");
      const db = normalizeDate(b.date || b.expenseDate || b.createdAt || "");
      return db.localeCompare(da);
    });
  }, [rawExpenseVouchers, filterMode, inputYear, selectedMonth, startDate, endDate, singleDate]);

  // খাতভিত্তিক আয় সামারি গণনা (lineItems, sectors, items, rows — বাংলা/ইংরেজি অঙ্ক নিরাপদ)
  const incomeCategoryBreakdown = useMemo<Record<string, CategorySummaryItem>>(() => {
    const summary: Record<string, CategorySummaryItem> = {};

    filteredIncomes.forEach((v) => {
      let matchedItems = false;

      // ০. ইউনিফায়েড lineItems থাকলে (Capture 05_6)
      if (Array.isArray(v.lineItems) && v.lineItems.length > 0) {
        v.lineItems.forEach((li: any) => {
          const cat = li.feeHead || li.headName || li.sectorName || li.category || (li.feeType === "extra" ? "অতিরিক্ত সেমিস্টার ফি" : "অন্যান্য শিক্ষার্থী ফি");
          const amt = parseAuditNumber(li.paidAmount ?? li.amount ?? 0);
          if (amt > 0) {
            matchedItems = true;
            if (!summary[cat]) summary[cat] = { total: 0, count: 0 };
            summary[cat].total += amt;
            summary[cat].count += 1;
          }
        });
      }

      // ১. sectors থাকলে
      if (!matchedItems && Array.isArray(v.sectors) && v.sectors.length > 0) {
        v.sectors.forEach((sec: any) => {
          const cat = sec.feeHead || sec.headName || sec.sectorName || sec.category || "অন্যান্য শিক্ষার্থী ফি";
          const amt = parseAuditNumber(sec.paidAmount ?? sec.amount ?? 0);
          if (amt > 0) {
            matchedItems = true;
            if (!summary[cat]) summary[cat] = { total: 0, count: 0 };
            summary[cat].total += amt;
            summary[cat].count += 1;
          }
        });
      }

      // ২. items থাকলে
      if (!matchedItems && Array.isArray(v.items) && v.items.length > 0) {
        v.items.forEach((it: any) => {
          const cat = it.feeHead || it.headName || it.category || it.categoryName || it.sectorName || "সাধারণ আয়";
          const amt = parseAuditNumber(it.paidAmount ?? it.amount ?? 0);
          if (amt > 0) {
            matchedItems = true;
            if (!summary[cat]) summary[cat] = { total: 0, count: 0 };
            summary[cat].total += amt;
            summary[cat].count += 1;
          }
        });
      }

      // ৩. rows থাকলে
      if (!matchedItems && Array.isArray(v.rows) && v.rows.length > 0) {
        v.rows.forEach((r: any) => {
          const cat = r.isExtraSemester
            ? (String(r.category || "").includes("অতিরিক্ত") ? r.category : "অতিরিক্ত সেমিস্টার ফি")
            : (r.feeHead || r.headName || r.category || "শিক্ষার্থী খাত ফি");
          const amt = parseAuditNumber(r.paidAmount ?? r.amount ?? 0);
          if (amt > 0) {
            matchedItems = true;
            if (!summary[cat]) summary[cat] = { total: 0, count: 0 };
            summary[cat].total += amt;
            summary[cat].count += 1;
          }
        });
      }

      // ৪. ফলব্যাক: ভাউচারের টোটাল এমাউন্ট
      if (!matchedItems) {
        const cat = v.feeHead || v.headName || v.category || v.sector || (v.feeType === "extra" ? "অতিরিক্ত সেমিস্টার ফি" : "শিক্ষার্থী সাধারণ ফি ও প্রাপ্তি");
        const amt = parseAuditNumber(v.totalAmount ?? v.totalPaid ?? v.totalCollected ?? v.paidAmount ?? v.amount ?? 0);
        if (amt > 0) {
          if (!summary[cat]) summary[cat] = { total: 0, count: 0 };
          summary[cat].total += amt;
          summary[cat].count += 1;
        }
      }
    });

    return summary;
  }, [filteredIncomes]);

  // খাতভিত্তিক ব্যয় সামারি গণনা
  const expenseCategoryBreakdown = useMemo<Record<string, CategorySummaryItem>>(() => {
    const summary: Record<string, CategorySummaryItem> = {};

    filteredExpenses.forEach((v) => {
      let matchedItems = false;

      // ১. items থাকলে
      if (Array.isArray(v.items) && v.items.length > 0) {
        v.items.forEach((it: any) => {
          const cat = it.category || it.categoryName || it.sectorName || it.title || "অন্যান্য প্রাতিষ্ঠানিক ব্যয়";
          const amt = Number(it.amount || it.expenseAmount || 0);
          if (amt > 0) {
            matchedItems = true;
            if (!summary[cat]) summary[cat] = { total: 0, count: 0 };
            summary[cat].total += amt;
            summary[cat].count += 1;
          }
        });
      }

      // ২. expenseItems থাকলে
      if (!matchedItems && Array.isArray(v.expenseItems) && v.expenseItems.length > 0) {
        v.expenseItems.forEach((it: any) => {
          const cat = it.category || it.categoryName || "অন্যান্য খরচ";
          const amt = Number(it.amount || 0);
          if (amt > 0) {
            matchedItems = true;
            if (!summary[cat]) summary[cat] = { total: 0, count: 0 };
            summary[cat].total += amt;
            summary[cat].count += 1;
          }
        });
      }

      // ৩. ফলব্যাক: ভাউচার হেড ও টোটাল
      if (!matchedItems) {
        const cat = v.category || v.expenseCategory || v.head || "সাধারণ প্রাতিষ্ঠানিক ব্যয়";
        const amt = Number(v.totalAmount || v.amount || v.totalExpense || 0);
        if (amt > 0) {
          if (!summary[cat]) summary[cat] = { total: 0, count: 0 };
          summary[cat].total += amt;
          summary[cat].count += 1;
        }
      }
    });

    return summary;
  }, [filteredExpenses]);

  // সর্বমোট আয়, ব্যয় ও নিট উদ্বৃত্ত / ব্যালেন্স
  const totalIncome = useMemo(() => {
    return Object.values(incomeCategoryBreakdown).reduce((sum: number, item: CategorySummaryItem) => sum + item.total, 0);
  }, [incomeCategoryBreakdown]);

  const totalExpense = useMemo(() => {
    return Object.values(expenseCategoryBreakdown).reduce((sum: number, item: CategorySummaryItem) => sum + item.total, 0);
  }, [expenseCategoryBreakdown]);

  const netBalance = totalIncome - totalExpense;

  // ব্রাউজার স্টোরেজ সিঙ্ক লিসেনার (নতুন আয় বা ফি সেভ হওয়ার সাথে সাথে লাইভ সিঙ্ক)
  useEffect(() => {
    const handleStorageChange = () => {
      setRefreshKey((k) => k + 1);
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", handleStorageChange);
    window.addEventListener("bimdt_income_audit_sync", handleStorageChange);
    window.addEventListener("bimdt_expense_audit_sync", handleStorageChange);
    window.addEventListener("bimdt_db_purged", handleStorageChange);
    window.addEventListener("bimdt_vouchers_updated", handleStorageChange);
    window.addEventListener("bimdt_income_updated", handleStorageChange);
    window.addEventListener("bimdt_expenses_updated", handleStorageChange);
    window.addEventListener("bimdt_students_updated", handleStorageChange);
    window.addEventListener("bunc_clean_factory_reset", handleStorageChange);
    window.addEventListener("bunc_erp_complete_reset", handleStorageChange);
    window.addEventListener("bunc_system_data_wiped", handleStorageChange);
    window.addEventListener("bunc_factory_reset_triggered", handleStorageChange);
    window.addEventListener("erp_database_reset", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleStorageChange);
      window.removeEventListener("bimdt_income_audit_sync", handleStorageChange);
      window.removeEventListener("bimdt_expense_audit_sync", handleStorageChange);
      window.removeEventListener("bimdt_db_purged", handleStorageChange);
      window.removeEventListener("bimdt_vouchers_updated", handleStorageChange);
      window.removeEventListener("bimdt_income_updated", handleStorageChange);
      window.removeEventListener("bimdt_expenses_updated", handleStorageChange);
      window.removeEventListener("bimdt_students_updated", handleStorageChange);
      window.removeEventListener("bunc_clean_factory_reset", handleStorageChange);
      window.removeEventListener("bunc_erp_complete_reset", handleStorageChange);
      window.removeEventListener("bunc_system_data_wiped", handleStorageChange);
      window.removeEventListener("bunc_factory_reset_triggered", handleStorageChange);
      window.removeEventListener("erp_database_reset", handleStorageChange);
    };
  }, []);

  // শিক্ষার্থী ডাটাবেজ অটো-ফেচ ও লাইভ সিনক্রোনাইজেশন
  const rawStudents = useMemo(() => {
    if (
      localStorage.getItem("bunc_clean_factory_mode") === "true" ||
      localStorage.getItem("bunc_erp_factory_reset_active") === "true" ||
      localStorage.getItem("app_is_factory_reset") === "true" ||
      localStorage.getItem("bunc_system_factory_reset") === "true"
    ) {
      return [];
    }

    const studentMap = new Map<string, any>();
    const keysToCheck = [
      "bimdt_students_database",
      "bimdt_complete_admission_db",
      "bimdt_student_records",
      "admitted_students",
      "erp_iht_students_db",
      "bimdt_admitted_students",
      "bimdt_student_accounts_db",
      "students_database"
    ];

    keysToCheck.forEach((key) => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach((st) => {
              if (st && typeof st === "object") {
                const sId = String(st.id || st.studentId || st.roll || "").trim();
                const cleanKey = sId.toLowerCase().replace(/[^a-z0-9]/g, "");
                if (cleanKey && !studentMap.has(cleanKey)) {
                  studentMap.set(cleanKey, st);
                }
              }
            });
          }
        }
      } catch (e) {
        console.error(`Error loading students from ${key}:`, e);
      }
    });

    return Array.from(studentMap.values());
  }, [refreshKey]);

  // কোর্স ভিত্তিক আদায়ের অডিট ডাটা প্রসেসিং (১৮ কোর্স)
  const courseAuditData = useMemo(() => {
    // ১. শিক্ষার্থী ভিত্তিক আদায় ও ভাউচার ম্যাপ
    const studentPaymentMap = new Map<string, { collected: number; lastDate: string; vouchers: any[] }>();

    rawIncomeVouchers.forEach((v) => {
      const sId = String(v.studentId || v.roll || "").trim();
      const sName = String(v.studentName || v.receivedFrom || "").trim();
      const cleanKey = sId ? sId.toLowerCase().replace(/[^a-z0-9]/g, "") : sName;
      if (!cleanKey) return;

      const amt = parseAuditNumber(v.totalAmount ?? v.totalPaid ?? v.totalCollected ?? v.paidAmount ?? v.amount ?? 0);
      const vDate = normalizeDate(v.depositDate || v.date || v.paymentDate || v.createdAt || "");

      if (!studentPaymentMap.has(cleanKey)) {
        studentPaymentMap.set(cleanKey, { collected: 0, lastDate: "", vouchers: [] });
      }
      const entry = studentPaymentMap.get(cleanKey)!;
      entry.collected += amt;
      entry.vouchers.push(v);
      if (vDate && (!entry.lastDate || vDate > normalizeDate(entry.lastDate))) {
        entry.lastDate = vDate;
      }
    });

    // ২. প্রতিটি কোর্সের জন্য ডাটা কনটেইনার ইনিশিয়ালাইজ
    const courseMap = new Map<string, {
      courseName: string;
      category: "ডিপ্লোমা" | "বি.এস.সি";
      studentCount: number;
      totalDemanded: number;
      totalCollected: number;
      totalDue: number;
      students: any[];
    }>();

    BIMDT_18_COURSES.forEach((c) => {
      const isBsc = c.includes("বি.এস.সি") || c.includes("বিএসসি");
      courseMap.set(c, {
        courseName: c,
        category: isBsc ? "বি.এস.সি" : "ডিপ্লোমা",
        studentCount: 0,
        totalDemanded: 0,
        totalCollected: 0,
        totalDue: 0,
        students: []
      });
    });

    // ৩. শিক্ষার্থীদের কোর্স অনুযায়ী গ্রুপিং ও হিসাব
    const processedStudentIds = new Set<string>();

    rawStudents.forEach((st) => {
      const sId = String(st.id || st.studentId || st.roll || "").trim();
      const cleanKey = sId.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (processedStudentIds.has(cleanKey)) return;
      processedStudentIds.add(cleanKey);

      const normalizedCourse = normalizeCourseName(st.course || st.courseName || st.technology || "");
      if (!courseMap.has(normalizedCourse)) {
        const isBsc = normalizedCourse.includes("বি.এস.সি");
        courseMap.set(normalizedCourse, {
          courseName: normalizedCourse,
          category: isBsc ? "বি.এস.সি" : "ডিপ্লোমা",
          studentCount: 0,
          totalDemanded: 0,
          totalCollected: 0,
          totalDue: 0,
          students: []
        });
      }

      const courseObj = courseMap.get(normalizedCourse)!;
      const paymentInfo = studentPaymentMap.get(cleanKey) || { collected: 0, lastDate: "", vouchers: [] };

      // মোট ধার্য (Contract Fee)
      const baseDemanded = Number(st.totalContractFee || st.totalFee || st.contractFee || 0);
      const studentPaid = Number(st.paidFee || st.totalPaid || 0);
      const studentDue = Number(st.currentDue || st.dueFee || st.previousDue || 0);
      
      const totalContract = baseDemanded > 0
        ? baseDemanded
        : (studentPaid + studentDue > 0 ? studentPaid + studentDue : 204000);

      // সর্বমোট আদায় (ভাউচার থেকে অথবা স্টুডেন্ট রেকর্ড থেকে সর্বোচ্চটি)
      const totalCollected = Math.max(paymentInfo.collected, studentPaid);
      const totalDue = Math.max(0, totalContract - totalCollected);
      const lastDate = paymentInfo.lastDate || st.lastPaidDate || "";

      courseObj.studentCount += 1;
      courseObj.totalDemanded += totalContract;
      courseObj.totalCollected += totalCollected;
      courseObj.totalDue += totalDue;

      courseObj.students.push({
        id: st.id || st.studentId || "N/A",
        name: st.name || st.nameBn || st.studentName || "শিক্ষার্থী",
        roll: st.boardRoll || st.roll || "—",
        regNo: st.registrationNo || st.regNo || "—",
        yearSemester: st.currentYear || st.semester || st.yearSemester || "১ম বর্ষ",
        totalContractFee: totalContract,
        paidFee: totalCollected,
        dueFee: totalDue,
        lastPaidDate: lastDate,
        status: totalDue === 0 ? "পরিশোধিত" : "বকেয়া"
      });
    });

    // ৪. অ-তালিকাভুক্ত ভাউচার থাকলে কোর্স ম্যাপে ক্রেডিট যোগ করা
    rawIncomeVouchers.forEach((v) => {
      const sId = String(v.studentId || v.roll || "").trim();
      const cleanKey = sId ? sId.toLowerCase().replace(/[^a-z0-9]/g, "") : "";
      if (cleanKey && processedStudentIds.has(cleanKey)) {
        return;
      }

      const vCourse = normalizeCourseName(v.courseName || v.course || "");
      if (courseMap.has(vCourse)) {
        const cObj = courseMap.get(vCourse)!;
        const amt = parseAuditNumber(v.totalAmount ?? v.totalPaid ?? v.totalCollected ?? v.paidAmount ?? v.amount ?? 0);
        cObj.totalCollected += amt;
        cObj.totalDue = Math.max(0, cObj.totalDemanded - cObj.totalCollected);
      }
    });

    const result = Array.from(courseMap.values()).map((c) => {
      const recoveryRate = c.totalDemanded > 0 ? ((c.totalCollected / c.totalDemanded) * 100).toFixed(1) : "0.0";
      return {
        ...c,
        recoveryRate
      };
    });

    return result;
  }, [rawStudents, rawIncomeVouchers]);

  // কোর্স অডিট সামারি মেট্রিক্স (টপ কার্ডসমূহ)
  const courseAuditMetrics = useMemo(() => {
    let totalDemanded = 0;
    let totalCollected = 0;
    let totalDue = 0;
    let totalStudents = 0;

    courseAuditData.forEach((c) => {
      totalDemanded += c.totalDemanded;
      totalCollected += c.totalCollected;
      totalDue += c.totalDue;
      totalStudents += c.studentCount;
    });

    const recoveryRate = totalDemanded > 0 ? ((totalCollected / totalDemanded) * 100).toFixed(1) : "0.0";

    return {
      totalDemanded,
      totalCollected,
      totalDue,
      recoveryRate,
      totalStudents,
      totalCourses: courseAuditData.length,
      activeCoursesCount: courseAuditData.filter((c) => c.studentCount > 0 || c.totalCollected > 0).length
    };
  }, [courseAuditData]);

  // ফিল্টার ও সর্ট করা কোর্স তালিকা
  const filteredSortedCourses = useMemo(() => {
    let list = courseAuditData.filter((c) => {
      if (courseFilterMode === "active" && c.studentCount === 0 && c.totalCollected === 0) return false;
      if (courseSearch.trim() && !c.courseName.toLowerCase().includes(courseSearch.toLowerCase())) return false;
      return true;
    });

    list.sort((a, b) => {
      let valA: any = 0;
      let valB: any = 0;
      if (courseSortKey === "name") {
        return courseSortDir === "asc"
          ? a.courseName.localeCompare(b.courseName)
          : b.courseName.localeCompare(a.courseName);
      }
      if (courseSortKey === "students") {
        valA = a.studentCount;
        valB = b.studentCount;
      } else if (courseSortKey === "demanded") {
        valA = a.totalDemanded;
        valB = b.totalDemanded;
      } else if (courseSortKey === "collected") {
        valA = a.totalCollected;
        valB = b.totalCollected;
      } else if (courseSortKey === "due") {
        valA = a.totalDue;
        valB = b.totalDue;
      }

      return courseSortDir === "asc" ? valA - valB : valB - valA;
    });

    return list;
  }, [courseAuditData, courseFilterMode, courseSearch, courseSortKey, courseSortDir]);

  // কোর্স ভিত্তিক অডিট প্রিন্ট ও পিডিএফ এক্সপোর্ট
  const handlePrintCourseAudit = (isPdfMode = false) => {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("ব্রাউজারের পপ-আপ ব্লক করা আছে! প্রিন্ট/পিডিএফ উইন্ডো ওপেন করতে পপ-আপ আনব্লক করুন।");
      return;
    }

    const marginValue = getMarginCss();
    const paperSize = pageSize === "letter" ? "letter" : "A4";
    const modeOrientation = orientation === "landscape" ? "landscape" : "portrait";
    const documentTitle = isPdfMode
      ? `BIMDT_Course_Collection_Audit_Report.pdf`
      : `কোর্স ভিত্তিক আদায়ের অডিট রিপোর্ট - BIMDT`;

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${documentTitle}</title>
        <style>
          @page {
            size: ${paperSize} ${modeOrientation};
            margin: ${marginValue};
          }
          * { box-sizing: border-box; }
          body {
            font-family: 'Kalpurush', 'SolaimanLipi', Arial, sans-serif;
            color: #0f172a;
            background: #fff;
            margin: 0;
            padding: 8px;
            font-size: 10pt;
            line-height: 1.4;
          }
          .institution-header {
            text-align: center;
            border-bottom: 2px solid #1e1b4b;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .institution-header h1 {
            font-size: 16pt;
            margin: 0;
            color: #1e1b4b;
            font-weight: 900;
          }
          .institution-header .eng-title {
            font-size: 9.5pt;
            font-weight: bold;
            color: #312e81;
            letter-spacing: 0.5px;
          }
          .institution-header .contact-info {
            font-size: 8.5pt;
            color: #475569;
            margin-top: 2px;
          }
          .report-badge-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin: 8px 0 12px 0;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 6px;
          }
          .report-title-badge {
            background: #1e1b4b;
            color: #fff;
            padding: 4px 14px;
            border-radius: 6px;
            font-weight: bold;
            font-size: 10.5pt;
            display: inline-block;
          }
          .period-badge {
            font-size: 8.5pt;
            color: #334155;
            font-weight: bold;
          }
          .summary-cards-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 8px;
            margin-bottom: 14px;
          }
          .summary-card {
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 8px;
            text-align: center;
            background: #f8fafc;
          }
          .summary-card h4 {
            margin: 0 0 3px 0;
            font-size: 8.5pt;
            color: #475569;
          }
          .summary-card .amount {
            font-size: 12pt;
            font-weight: 900;
            font-family: monospace;
          }
          .card-expected .amount { color: #1e293b; }
          .card-collected .amount { color: #047857; }
          .card-due .amount { color: #be123c; }
          .card-rate .amount { color: #4338ca; }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 9pt;
          }
          th, td {
            border: 1px solid #94a3b8;
            padding: 5px 7px;
            text-align: left;
          }
          th {
            background: #f1f5f9;
            font-weight: bold;
            color: #1e293b;
          }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .total-row {
            font-weight: bold;
            background: #e2e8f0;
          }
          .footer-signatures {
            margin-top: 44px;
            display: flex;
            justify-content: space-between;
            text-align: center;
            font-size: 8.5pt;
            page-break-inside: avoid;
          }
          .sign-box { width: 140px; }
          .sign-line {
            border-top: 1.2px dashed #475569;
            padding-top: 4px;
            font-weight: bold;
          }
          @media print {
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="institution-header">
          <h1>${institution.nameBn}</h1>
          <div class="eng-title">${institution.nameEn}</div>
          <div class="contact-info">${institution.subHeader} | ${institution.address}</div>
        </div>

        <div class="report-badge-container">
          <div class="report-title-badge">কোর্স ভিত্তিক আদায়ের অডিট রিপোর্ট (১৮ কোর্স)</div>
          <div class="period-badge">রিপোর্ট প্রস্তুতের তারিখ: <strong>${toBanglaNum(new Date().toLocaleDateString('bn-BD'))}</strong></div>
        </div>

        <div class="summary-cards-grid">
          <div class="summary-card card-expected">
            <h4>মোট প্রাক্কলিত ফি (ধার্য)</h4>
            <div class="amount">৳${courseAuditMetrics.totalDemanded.toLocaleString()}</div>
          </div>
          <div class="summary-card card-collected">
            <h4>মোট আদায়কৃত ফি</h4>
            <div class="amount">৳${courseAuditMetrics.totalCollected.toLocaleString()}</div>
          </div>
          <div class="summary-card card-due">
            <h4>মোট বকেয়া ফি</h4>
            <div class="amount">৳${courseAuditMetrics.totalDue.toLocaleString()}</div>
          </div>
          <div class="summary-card card-rate">
            <h4>আদায়ের সার্বিক হার</h4>
            <div class="amount">${toBanglaNum(courseAuditMetrics.recoveryRate)}%</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width:34px; text-align:center;">নং</th>
              <th>অনুমোদিত কোর্স নাম</th>
              <th style="width:85px; text-align:center;">শিক্ষার্থী</th>
              <th style="width:110px; text-align:right;">মোট ধার্য</th>
              <th style="width:110px; text-align:right;">আদায়কৃত ফি</th>
              <th style="width:110px; text-align:right;">বকেয়া ফি</th>
              <th style="width:75px; text-align:center;">আদায়ের হার</th>
            </tr>
          </thead>
          <tbody>
            ${filteredSortedCourses
              .map((c, i) => {
                return `
                <tr>
                  <td class="text-center">${toBanglaNum(i + 1)}</td>
                  <td><strong>${c.courseName}</strong> <small style="color:#64748b">(${c.category})</small></td>
                  <td class="text-center">${toBanglaNum(c.studentCount)} জন</td>
                  <td class="text-right" style="font-family:monospace;">৳${c.totalDemanded.toLocaleString()}</td>
                  <td class="text-right" style="font-family:monospace; color:#047857; font-weight:bold;">৳${c.totalCollected.toLocaleString()}</td>
                  <td class="text-right" style="font-family:monospace; color:#be123c; font-weight:bold;">৳${c.totalDue.toLocaleString()}</td>
                  <td class="text-center" style="font-weight:bold; color:#4338ca;">${toBanglaNum(c.recoveryRate)}%</td>
                </tr>
              `;
              })
              .join("")}
            <tr class="total-row">
              <td colspan="2" style="text-align:right;">সর্বমোট (Total):</td>
              <td class="text-center">${toBanglaNum(courseAuditMetrics.totalStudents)} জন</td>
              <td class="text-right" style="font-family:monospace;">৳${courseAuditMetrics.totalDemanded.toLocaleString()}</td>
              <td class="text-right" style="font-family:monospace; color:#047857;">৳${courseAuditMetrics.totalCollected.toLocaleString()}</td>
              <td class="text-right" style="font-family:monospace; color:#be123c;">৳${courseAuditMetrics.totalDue.toLocaleString()}</td>
              <td class="text-center" style="color:#4338ca;">${toBanglaNum(courseAuditMetrics.recoveryRate)}%</td>
            </tr>
          </tbody>
        </table>

        <div class="footer-signatures">
          <div class="sign-box">
            <div class="sign-line">হিসাব সহকারী / ক্যাশিয়ার</div>
          </div>
          <div class="sign-box">
            <div class="sign-line">অভ্যন্তরীণ অডিটর</div>
          </div>
          <div class="sign-box">
            <div class="sign-line">উপ-পরিচালক (অর্থ ও হিসাব)</div>
          </div>
          <div class="sign-box">
            <div class="sign-line">অধ্যক্ষ / পরিচালক</div>
          </div>
        </div>
      </body>
      </html>
    `);

    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 400);
  };

  // ম্যানুয়াল রিফ্রেশ বাটন হ্যান্ডলার
  const handleManualSync = () => {
    setIsSyncing(true);
    setRefreshKey((k) => k + 1);
    setTimeout(() => {
      setIsSyncing(false);
    }, 600);
  };

  // মার্জিন সিএসএস ভ্যালু নির্ণয়
  const getMarginCss = () => {
    switch (margin) {
      case "narrow":
        return "6mm";
      case "wide":
        return "20mm";
      case "compact":
        return "8mm";
      case "normal":
      default:
        return "12mm";
    }
  };

  // =========================================================================
  // ক্যাপচার ৪৪: সরাসরি .PDF ফাইল ডাউনলোড ইঞ্জিন (উইন্ডো প্রিন্ট ডায়ালগ ছাড়া)
  // =========================================================================
  const handleDirectDownloadPdf = async () => {
    try {
      setIsDownloadingPdf(true);

      const filename = "Income_Vouchers_September_2026.pdf";
      const cleanPeriod = "০১/০৯/২০২৬ হতে ৩০/০৯/২০২৬";

      // ১. লোকাল বান্ডেল করা html2pdf লাইব্রেরি লোড (১০০% অফলাইন সাপোর্ট)
      let html2pdfLib = (window as any).html2pdf;
      if (!html2pdfLib) {
        try {
          const mod = await import("html2pdf.js");
          html2pdfLib = (mod as any).default || mod;
        } catch {
          html2pdfLib = null;
        }
      }

      if (html2pdfLib) {
        // সাময়িক রেন্ডার কন্টেইনার তৈরি
        const container = document.createElement("div");
        container.style.position = "absolute";
        container.style.left = "0px";
        container.style.top = "0px";
        container.style.width = "794px";
        container.style.backgroundColor = "#ffffff";
        container.style.zIndex = "-99999";
        container.style.opacity = "0.01";
        container.style.pointerEvents = "none";

        const rowsHtml = filteredIncomes
          .map((v, i) => {
            const vNo = v.voucherNo || `INC-${i + 1}`;
            const bNo = v.billNo || v.receiptNo || "—";
            const vDate = formatToBanglaDate(v.date || v.paymentDate || v.createdAt);
            const source = v.studentName || v.receivedFrom || "সাধারণ শিক্ষার্থী";
            const method = v.method || "নগদ";
            const amt = Number(v.totalAmount || v.totalPaid || v.totalCollected || v.amount || 0);
            return `
              <tr style="${i % 2 === 1 ? 'background-color: #f8fafc;' : 'background-color: #ffffff;'}">
                <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; font-weight: bold; color: #1e1b4b; text-align: center;">${vNo}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; text-align: center;">${bNo}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center;">${vDate}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; font-weight: 600; color: #0f172a;">${source}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center; color: #334155;">${method}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-weight: bold; color: #047857; font-size: 11pt;">৳${amt.toLocaleString()}</td>
              </tr>
            `;
          })
          .join("");

        container.innerHTML = `
          <div style="padding: 24px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, 'Kalpurush', sans-serif; color: #0f172a; background: #ffffff;">
            <div style="text-align: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px;">
              <h1 style="font-size: 18pt; font-weight: 800; color: #064e3b; margin: 0 0 3px 0;">${institution.nameBn}</h1>
              <div style="font-size: 9.5pt; color: #475569; margin: 2px 0; font-weight: 600;">${institution.subHeader}</div>
              <div style="font-size: 9pt; color: #334155; margin: 2px 0 0 0;">${institution.address}</div>
            </div>

            <div style="background: #f8fafc; border: 1.5px solid #0f172a; border-radius: 6px; padding: 8px 14px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <h2 style="font-size: 13pt; font-weight: 800; color: #0f172a; margin: 0;">আয় ও মানি রিসিট ভাউচার তালিকা</h2>
                <div style="font-size: 9pt; color: #475569; margin-top: 2px;">অ্যাকাউন্টস ও ফিন্যান্স শাখা • শিক্ষার্থী ফি ও বিবিধ আয় অডিট রেজিস্টার</div>
              </div>
              <div style="font-size: 9.5pt; font-weight: 700; background: #e0f2fe; color: #0369a1; padding: 4px 10px; border-radius: 4px; border: 1px solid #bae6fd;">
                সময়কাল: ${cleanPeriod}
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; background: #ecfdf5; border: 1.5px solid #059669; padding: 6px 12px; border-radius: 6px; margin-bottom: 12px; font-size: 9.5pt; font-weight: 700;">
              <div>মোট ভাউচার সংখ্যা: <span style="font-family: monospace; font-size: 11pt; color: #047857;">${toBanglaNum(filteredIncomes.length)} টি</span></div>
              <div style="font-size: 11pt; color: #064e3b;">
                সর্বমোট আদায়: <span style="font-family: monospace; font-size: 13pt; font-weight: 900; color: #047857;">৳${totalIncome.toLocaleString()}</span>
              </div>
            </div>

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <thead>
                <tr style="background-color: #0f172a; color: #ffffff;">
                  <th style="padding: 8px 10px; border: 1px solid #0f172a; font-size: 9.5pt; text-align: center; width: 14%;">ভাউচার নং</th>
                  <th style="padding: 8px 10px; border: 1px solid #0f172a; font-size: 9.5pt; text-align: center; width: 15%;">রশিদ / বিল নং</th>
                  <th style="padding: 8px 10px; border: 1px solid #0f172a; font-size: 9.5pt; text-align: center; width: 14%;">তারিখ</th>
                  <th style="padding: 8px 10px; border: 1px solid #0f172a; font-size: 9.5pt; text-align: left; width: 27%;">শিক্ষার্থী / আয়ের উৎস</th>
                  <th style="padding: 8px 10px; border: 1px solid #0f172a; font-size: 9.5pt; text-align: center; width: 14%;">পেমেন্ট মেথড</th>
                  <th style="padding: 8px 10px; border: 1px solid #0f172a; font-size: 9.5pt; text-align: right; width: 16%;">টাকার পরিমাণ</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
                <tr style="background: #f1f5f9; font-weight: bold; border-top: 2.5px solid #0f172a;">
                  <td colspan="5" style="padding: 8px 12px; border: 1px solid #334155; text-align: right; font-size: 10.5pt; color: #0f172a;">
                    সর্বমোট সংগৃহীত / আদায়কৃত অর্থ:
                  </td>
                  <td style="padding: 8px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-size: 12pt; font-weight: 900; color: #047857;">
                    ৳${totalIncome.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>

            <div style="margin-top: 40px; display: flex; justify-content: space-between; padding-top: 10px;">
              <div style="text-align: center; width: 22%;">
                <div style="border-top: 1.5px dashed #475569; margin-bottom: 5px;"></div>
                <div style="font-size: 9pt; font-weight: 700; color: #1e293b;">হিসাব সহকারী</div>
                <div style="font-size: 8pt; color: #64748b;">ডাটা এন্ট্রি ও নিরীক্ষক</div>
              </div>
              <div style="text-align: center; width: 22%;">
                <div style="border-top: 1.5px dashed #475569; margin-bottom: 5px;"></div>
                <div style="font-size: 9pt; font-weight: 700; color: #1e293b;">প্রধান হিসাব কর্মকর্তা</div>
                <div style="font-size: 8pt; color: #64748b;">অর্থ ও হিসাব বিভাগ</div>
              </div>
              <div style="text-align: center; width: 22%;">
                <div style="border-top: 1.5px dashed #475569; margin-bottom: 5px;"></div>
                <div style="font-size: 9pt; font-weight: 700; color: #1e293b;">উপ-পরিচালক (প্রশাসন)</div>
                <div style="font-size: 8pt; color: #64748b;">প্রশাসনিক অনুমোদন</div>
              </div>
              <div style="text-align: center; width: 22%;">
                <div style="border-top: 1.5px dashed #475569; margin-bottom: 5px;"></div>
                <div style="font-size: 9pt; font-weight: 700; color: #1e293b;">অধ্যক্ষ / পরিচালক</div>
                <div style="font-size: 8pt; color: #64748b;">বিআইএমডিটি, লক্ষ্মীপুর</div>
              </div>
            </div>

            <div style="margin-top: 20px; border-top: 1px solid #cbd5e1; padding-top: 4px; display: flex; justify-content: space-between; font-size: 8pt; color: #64748b;">
              <span>রিপোর্ট তৈরির সময়: ${new Date().toLocaleDateString("bn-BD")} | সিস্টেম ইউজার: অ্যাডমিন (হিসাব শাখা)</span>
              <span>ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (অফিশিয়াল অডিট কপি)</span>
            </div>
          </div>
        `;

        document.body.appendChild(container);

        try {
          const opt = {
            margin: [6, 6, 6, 6],
            filename: filename,
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: {
              scale: 2,
              useCORS: true,
              letterRendering: true,
              backgroundColor: "#ffffff",
              logging: false
            },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
            pagebreak: { mode: ["avoid-all", "css", "legacy"] }
          };

          await html2pdfLib().set(opt).from(container).save();
          return;
        } finally {
          if (container.parentNode) {
            container.parentNode.removeChild(container);
          }
        }
      }

      // ২. সরাসরি অফলাইন ক্যানভাস-টু-পিডিএফ ইঞ্জিন (জিরো নির্ভরতা, নো প্রিন্ট ডায়ালগ)
      const pdfBlob = await generateIncomeVouchersPdfBlob({
        items: filteredIncomes,
        instituteConfig: {
          nameBangla: institution.nameBn,
          nameEnglish: institution.nameEn,
          address: institution.address
        },
        periodText: cleanPeriod,
        totalAmount: totalIncome
      });

      downloadPdfBlob(pdfBlob, filename);
    } catch (err) {
      console.error("Direct PDF generation error:", err);
      try {
        const pdfBlob = await generateIncomeVouchersPdfBlob({
          items: filteredIncomes,
          instituteConfig: {
            nameBangla: institution.nameBn,
            nameEnglish: institution.nameEn,
            address: institution.address
          },
          periodText: "০১/০৯/২০২৬ হতে ৩০/০৯/২০২৬",
          totalAmount: totalIncome
        });
        downloadPdfBlob(pdfBlob, "Income_Vouchers_September_2026.pdf");
      } catch (e) {
        console.error("Fatal PDF generation error:", e);
      }
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  // =========================================================================
  // ক্যাপচার ৪৪: সরাসরি উইন্ডো প্রিন্ট হ্যান্ডলার
  // =========================================================================
  const handlePrintIncomeVouchers = (mode: "pdf" | "print") => {
    const isPdf = mode === "pdf";
    const printWin = window.open("", "_blank");
    if (!printWin) {
      window.print();
      return;
    }

    const docTitle = isPdf
      ? `BIMDT_Income_Money_Receipt_Vouchers_01-09-2026_to_30-09-2026.pdf`
      : `আয় ও মানি রিসিট ভাউচার তালিকা - বিআইএমডিটি`;

    const dateRangeBangla = "০১/০৯/২০২৬ হতে ৩০/০৯/২০২৬";
    const totalAmountBangla = toBanglaNum(totalIncome.toLocaleString());
    const countBangla = toBanglaNum(filteredIncomes.length);

    const rowsHtml = filteredIncomes
      .map((v, i) => {
        const vNo = v.voucherNo || `INC-${i + 1}`;
        const bNo = v.billNo || v.receiptNo || "—";
        const vDate = formatToBanglaDate(v.date || v.paymentDate || v.createdAt);
        const source = v.studentName || v.receivedFrom || "সাধারণ শিক্ষার্থী";
        const method = v.method || "নগদ";
        const amt = Number(v.totalAmount || v.totalPaid || v.totalCollected || v.amount || 0);
        return `
          <tr style="${i % 2 === 1 ? 'background-color: #f8fafc;' : 'background-color: #ffffff;'}">
            <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; font-weight: bold; color: #1e1b4b; text-align: center;">${vNo}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; text-align: center;">${bNo}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center;">${vDate}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; font-weight: 600; color: #0f172a;">${source}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center; color: #334155;">${method}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-weight: bold; color: #047857; font-size: 11pt;">৳${amt.toLocaleString()}</td>
          </tr>
        `;
      })
      .join("");

    const html = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8" />
        <title>${docTitle}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 10mm 12mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Kalpurush', 'SolaimanLipi', 'Segoe UI', Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            padding: 8px;
            font-size: 10pt;
            line-height: 1.4;
          }
          .inst-header {
            text-align: center;
            border-bottom: 2.5px solid #0f172a;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .inst-name {
            font-size: 17pt;
            font-weight: 800;
            color: #064e3b;
            margin: 0 0 3px 0;
            letter-spacing: -0.3px;
          }
          .inst-sub {
            font-size: 9.5pt;
            color: #475569;
            margin: 2px 0;
            font-weight: 600;
          }
          .inst-address {
            font-size: 9pt;
            color: #334155;
            margin: 2px 0 0 0;
          }
          .report-banner {
            background: #f8fafc;
            border: 1.5px solid #0f172a;
            border-radius: 6px;
            padding: 8px 14px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .report-title {
            font-size: 12pt;
            font-weight: 800;
            color: #0f172a;
            margin: 0;
          }
          .date-range-badge {
            font-size: 9.5pt;
            font-weight: 700;
            background: #e0f2fe;
            color: #0369a1;
            padding: 3px 8px;
            border-radius: 4px;
            border: 1px solid #bae6fd;
          }
          .summary-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #ecfdf5;
            border: 1.5px solid #059669;
            padding: 6px 12px;
            border-radius: 6px;
            margin-bottom: 10px;
            font-size: 9.5pt;
            font-weight: 700;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
          }
          th {
            background-color: #0f172a !important;
            color: #ffffff !important;
            font-weight: bold;
            padding: 8px 10px;
            border: 1px solid #0f172a;
            font-size: 9.5pt;
            text-align: center;
          }
          .signature-section {
            margin-top: 36px;
            display: flex;
            justify-content: space-between;
            padding-top: 10px;
          }
          .sig-box {
            text-align: center;
            width: 22%;
          }
          .sig-line {
            border-top: 1.5px dashed #475569;
            margin-bottom: 5px;
          }
          .sig-title {
            font-size: 9pt;
            font-weight: 700;
            color: #1e293b;
          }
          .sig-sub {
            font-size: 8pt;
            color: #64748b;
          }
          .footer-note {
            margin-top: 16px;
            border-top: 1px solid #cbd5e1;
            padding-top: 4px;
            display: flex;
            justify-content: space-between;
            font-size: 8pt;
            color: #64748b;
          }
        </style>
      </head>
      <body>
        <div class="inst-header">
          <h1 class="inst-name">${institution.nameBn}</h1>
          <div class="inst-sub">${institution.subHeader}</div>
          <div class="inst-address">${institution.address}</div>
        </div>

        <div class="report-banner">
          <div>
            <h2 class="report-title">আয় ও মানি রিসিট ভাউচার তালিকা</h2>
            <div style="font-size: 9pt; color: #475569; margin-top: 2px;">অ্যাকাউন্টস ও ফিন্যান্স শাখা • শিক্ষার্থী ফি ও বিবিধ আয় অডিট রেজিস্টার</div>
          </div>
          <div class="date-range-badge">
            তারিখ: ${dateRangeBangla}
          </div>
        </div>

        <div class="summary-bar">
          <div>মোট ভাউচার সংখ্যা: <span style="font-family: monospace; font-size: 10.5pt; color: #047857;">${countBangla} টি</span></div>
          <div style="font-size: 11pt; color: #064e3b;">
            সর্বমোট: <span style="font-family: monospace; font-size: 13pt; font-weight: 900; color: #047857;">৳${totalIncome.toLocaleString()}</span> (৳${totalAmountBangla})
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 14%;">ভাউচার নং</th>
              <th style="width: 15%;">রশিদ / বিল নং</th>
              <th style="width: 14%;">তারিখ</th>
              <th style="width: 27%; text-align: left; padding-left: 10px;">শিক্ষার্থী / আয়ের উৎস</th>
              <th style="width: 14%;">পেমেন্ট মেথড</th>
              <th style="width: 16%; text-align: right; padding-right: 10px;">টাকার পরিমাণ</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="background: #f1f5f9; font-weight: bold; border-top: 2.5px solid #0f172a;">
              <td colspan="5" style="padding: 8px 12px; border: 1px solid #334155; text-align: right; font-size: 10.5pt; color: #0f172a;">
                সর্বমোট সংগৃহীত / আদায়কৃত অর্থ:
              </td>
              <td style="padding: 8px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-size: 12pt; font-weight: 900; color: #047857;">
                ৳${totalIncome.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>

        <div class="signature-section">
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">হিসাব সহকারী</div>
            <div class="sig-sub">ডাটা এন্ট্রি ও যাচাইকারী</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">প্রধান হিসাব কর্মকর্তা</div>
            <div class="sig-sub">অর্থ ও হিসাব বিভাগ</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">উপ-পরিচালক (প্রশাসন)</div>
            <div class="sig-sub">প্রশাসনিক অনুমোদন</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">${getStoredPrincipalProfile().name}</div>
            <div class="sig-sub">${getStoredPrincipalProfile().designation}</div>
          </div>
        </div>

        <div class="footer-note">
          <span>রিপোর্ট তৈরির সময়: ${new Date().toLocaleDateString("bn-BD")} | সিস্টেম ইউজার: অ্যাডমিন (হিসাব শাখা)</span>
          <span>ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (অফিশিয়াল অডিট কপি)</span>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 350);
          };
        </script>
      </body>
      </html>
    `;

    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
  };

  // =========================================================================
  // ক্যাপচার ৪৫: সরাসরি ব্যয় ডেবিট ভাউচার .PDF ফাইল ডাউনলোড ইঞ্জিন (নো প্রিন্ট ডায়ালগ)
  // =========================================================================
  const handleDirectDownloadExpensePdf = async () => {
    try {
      setIsDownloadingExpensePdf(true);

      const filename = "Expense_Debit_Vouchers_September_2026.pdf";
      const cleanPeriod = "০১/০৯/২০২৬ হতে ৩০/০৯/২০২৬";
      const expenseList = filteredExpenses;
      const exportTotal = totalExpense;

      // ১. লোকাল বান্ডেল করা html2pdf লাইব্রেরি লোড (১০০% অফলাইন সাপোর্ট)
      let html2pdfLib = (window as any).html2pdf;
      if (!html2pdfLib) {
        try {
          const mod = await import("html2pdf.js");
          html2pdfLib = (mod as any).default || mod;
        } catch {
          html2pdfLib = null;
        }
      }

      if (html2pdfLib) {
        // সাময়িক রেন্ডার কন্টেইনার তৈরি
        const container = document.createElement("div");
        container.style.position = "absolute";
        container.style.left = "0px";
        container.style.top = "0px";
        container.style.width = "794px";
        container.style.backgroundColor = "#ffffff";
        container.style.zIndex = "-99999";
        container.style.opacity = "0.01";
        container.style.pointerEvents = "none";

        const rowsHtml = expenseList
          .map((v, i) => {
            const vNo = v.voucherNo || `EXP-${i + 1}`;
            const bNo = v.billNo || "—";
            const vDate = formatToBanglaDate(v.date || v.expenseDate || v.createdAt);
            const spender = v.spentBy || v.payee || v.vendor || "প্রশাসন বিভাগ";
            const method = v.method || "নগদ";
            const amt = Number(v.totalAmount || v.amount || v.totalExpense || 0);
            return `
              <tr style="${i % 2 === 1 ? 'background-color: #f8fafc;' : 'background-color: #ffffff;'}">
                <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; font-weight: bold; color: #991b1b; text-align: center;">${vNo}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; text-align: center;">${bNo}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center;">${vDate}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; font-weight: 600; color: #0f172a;">${spender}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center; color: #334155;">${method}</td>
                <td style="padding: 7px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-weight: bold; color: #be123c; font-size: 11pt;">৳${amt.toLocaleString()}</td>
              </tr>
            `;
          })
          .join("");

        container.innerHTML = `
          <div style="padding: 24px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, 'Kalpurush', sans-serif; color: #0f172a; background: #ffffff;">
            <div style="text-align: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px;">
              <h1 style="font-size: 18pt; font-weight: 800; color: #1e1b4b; margin: 0 0 3px 0;">${institution.nameBn}</h1>
              <div style="font-size: 9.5pt; color: #475569; margin: 2px 0; font-weight: 600;">${institution.subHeader}</div>
              <div style="font-size: 9pt; color: #334155; margin: 2px 0 0 0;">${institution.address}</div>
            </div>

            <div style="background: #fef2f2; border: 1.5px solid #b91c1c; border-radius: 6px; padding: 8px 14px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <h2 style="font-size: 13pt; font-weight: 800; color: #991b1b; margin: 0;">ব্যয় ডেবিট ভাউচার তালিকা</h2>
                <div style="font-size: 9pt; color: #475569; margin-top: 2px;">অ্যাকাউন্টস ও ফিন্যান্স শাখা • অনুমোদিত ডেবিট ভাউচার ও খরচের হিসাব</div>
              </div>
              <div style="font-size: 9.5pt; font-weight: 700; background: #fee2e2; color: #b91c1c; padding: 4px 10px; border-radius: 4px; border: 1px solid #fca5a5;">
                সময়কাল: ${cleanPeriod}
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; background: #fff1f2; border: 1.5px solid #e11d48; padding: 6px 12px; border-radius: 6px; margin-bottom: 12px; font-size: 9.5pt; font-weight: 700;">
              <div>মোট ব্যয় ভাউচার: <span style="font-family: monospace; font-size: 11pt; color: #9f1239;">${toBanglaNum(expenseList.length)} টি</span></div>
              <div style="font-size: 11pt; color: #9f1239;">
                সর্বমোট খরচ: <span style="font-family: monospace; font-size: 13pt; font-weight: 900; color: #be123c;">৳${exportTotal.toLocaleString()}</span>
              </div>
            </div>

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <thead>
                <tr style="background-color: #1e1b4b; color: #ffffff;">
                  <th style="padding: 8px 10px; border: 1px solid #1e1b4b; font-size: 9.5pt; text-align: center; width: 14%;">ভাউচার নং</th>
                  <th style="padding: 8px 10px; border: 1px solid #1e1b4b; font-size: 9.5pt; text-align: center; width: 15%;">বিল / ইনভয়েস নং</th>
                  <th style="padding: 8px 10px; border: 1px solid #1e1b4b; font-size: 9.5pt; text-align: center; width: 14%;">তারিখ</th>
                  <th style="padding: 8px 10px; border: 1px solid #1e1b4b; font-size: 9.5pt; text-align: left; width: 27%;">ব্যয়কারী / প্রাপক</th>
                  <th style="padding: 8px 10px; border: 1px solid #1e1b4b; font-size: 9.5pt; text-align: center; width: 14%;">পেমেন্ট মেথড</th>
                  <th style="padding: 8px 10px; border: 1px solid #1e1b4b; font-size: 9.5pt; text-align: right; width: 16%;">খরচকৃত টাকা</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
                <tr style="background: #fff1f2; font-weight: bold; border-top: 2.5px solid #b91c1c;">
                  <td colspan="5" style="padding: 8px 12px; border: 1px solid #334155; text-align: right; font-size: 10.5pt; color: #0f172a;">
                    সর্বমোট ব্যয় / খরচকৃত অর্থ:
                  </td>
                  <td style="padding: 8px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-size: 12pt; font-weight: 900; color: #be123c;">
                    ৳${exportTotal.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>

            <div style="margin-top: 45px; display: flex; justify-content: space-between; padding-top: 10px;">
              <div style="text-align: center; width: 28%;">
                <div style="border-top: 1.5px dashed #475569; margin-bottom: 5px;"></div>
                <div style="font-size: 9.5pt; font-weight: 700; color: #1e293b;">ব্যয়কারী / প্রাপক</div>
                <div style="font-size: 8pt; color: #64748b;">মালামাল/সেবা গ্রহণকারী</div>
              </div>
              <div style="text-align: center; width: 28%;">
                <div style="border-top: 1.5px dashed #475569; margin-bottom: 5px;"></div>
                <div style="font-size: 9.5pt; font-weight: 700; color: #1e293b;">হিসাবরক্ষক</div>
                <div style="font-size: 8pt; color: #64748b;">অর্থ ও হিসাব বিভাগ</div>
              </div>
              <div style="text-align: center; width: 28%;">
                <div style="border-top: 1.5px dashed #475569; margin-bottom: 5px;"></div>
                <div style="font-size: 9.5pt; font-weight: 700; color: #1e293b;">${getStoredPrincipalProfile().name}</div>
                <div style="font-size: 8pt; color: #64748b;">${getStoredPrincipalProfile().designation}</div>
              </div>
            </div>

            <div style="margin-top: 20px; border-top: 1px solid #cbd5e1; padding-top: 4px; display: flex; justify-content: space-between; font-size: 8pt; color: #64748b;">
              <span>রিপোর্ট তৈরির সময়: ${new Date().toLocaleDateString("bn-BD")} | সিস্টেম ইউজার: অ্যাডমিন (হিসাব শাখা)</span>
              <span>ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (অফিশিয়াল নিরীক্ষিত কপি)</span>
            </div>
          </div>
        `;

        document.body.appendChild(container);

        try {
          const opt = {
            margin: [6, 6, 6, 6],
            filename: filename,
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: {
              scale: 2,
              useCORS: true,
              letterRendering: true,
              backgroundColor: "#ffffff",
              logging: false
            },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
            pagebreak: { mode: ["avoid-all", "css", "legacy"] }
          };

          await html2pdfLib().set(opt).from(container).save();
          return;
        } finally {
          if (container.parentNode) {
            container.parentNode.removeChild(container);
          }
        }
      }

      // ২. সরাসরি অফলাইন ক্যানভাস-টু-পিডিএফ ইঞ্জিন (জিরো নির্ভরতা, নো প্রিন্ট ডায়ালগ)
      const pdfBlob = await generateExpenseVouchersPdfBlob({
        items: expenseList,
        instituteConfig: {
          nameBangla: institution.nameBn,
          nameEnglish: institution.nameEn,
          address: institution.address
        },
        periodText: cleanPeriod,
        totalAmount: exportTotal
      });

      downloadPdfBlob(pdfBlob, filename);
    } catch (err) {
      console.error("Direct Expense PDF generation error:", err);
      try {
        const expenseList = filteredExpenses;
        const exportTotal = totalExpense;
        const pdfBlob = await generateExpenseVouchersPdfBlob({
          items: expenseList,
          instituteConfig: {
            nameBangla: institution.nameBn,
            nameEnglish: institution.nameEn,
            address: institution.address
          },
          periodText: "০১/০৯/২০২৬ হতে ৩০/০৯/২০২৬",
          totalAmount: exportTotal
        });
        downloadPdfBlob(pdfBlob, "Expense_Debit_Vouchers_September_2026.pdf");
      } catch (e) {
        console.error("Fatal Expense PDF generation error:", e);
      }
    } finally {
      setIsDownloadingExpensePdf(false);
    }
  };

  // =========================================================================
  // ক্যাপচার ৪৫: ব্যয় ভাউচার সরাসরি উইন্ডো প্রিন্ট হ্যান্ডলার
  // =========================================================================
  const handlePrintExpenseVouchers = (mode: "pdf" | "print") => {
    const isPdf = mode === "pdf";
    const printWin = window.open("", "_blank");
    if (!printWin) {
      window.print();
      return;
    }

    const docTitle = isPdf
      ? `Expense_Debit_Vouchers_September_2026.pdf`
      : `ব্যয় ডেবিট ভাউচার তালিকা - বিআইএমডিটি`;

    const expenseList = filteredExpenses;
    const exportTotal = totalExpense;

    const dateRangeBangla = "০১/০৯/২০২৬ হতে ৩০/০৯/২০২৬";
    const totalAmountBangla = toBanglaNum(exportTotal.toLocaleString());
    const countBangla = toBanglaNum(expenseList.length);

    const rowsHtml = expenseList
      .map((v, i) => {
        const vNo = v.voucherNo || `EXP-${i + 1}`;
        const bNo = v.billNo || "—";
        const vDate = formatToBanglaDate(v.date || v.expenseDate || v.createdAt);
        const spender = v.spentBy || v.payee || v.vendor || "প্রশাসন বিভাগ";
        const method = v.method || "নগদ";
        const amt = Number(v.totalAmount || v.amount || v.totalExpense || 0);
        return `
          <tr style="${i % 2 === 1 ? 'background-color: #f8fafc;' : 'background-color: #ffffff;'}">
            <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; font-weight: bold; color: #991b1b; text-align: center;">${vNo}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; text-align: center;">${bNo}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center;">${vDate}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; font-weight: 600; color: #0f172a;">${spender}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center; color: #334155;">${method}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-weight: bold; color: #be123c; font-size: 11pt;">৳${amt.toLocaleString()}</td>
          </tr>
        `;
      })
      .join("");

    const html = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8" />
        <title>${docTitle}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 10mm 12mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Kalpurush', 'SolaimanLipi', 'Segoe UI', Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            padding: 8px;
            font-size: 10pt;
            line-height: 1.4;
          }
          .inst-header {
            text-align: center;
            border-bottom: 2.5px solid #0f172a;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .inst-name {
            font-size: 17pt;
            font-weight: 800;
            color: #1e1b4b;
            margin: 0 0 3px 0;
            letter-spacing: -0.3px;
          }
          .inst-sub {
            font-size: 9.5pt;
            color: #475569;
            margin: 2px 0;
            font-weight: 600;
          }
          .inst-address {
            font-size: 9pt;
            color: #334155;
            margin: 2px 0 0 0;
          }
          .report-banner {
            background: #fef2f2;
            border: 1.5px solid #b91c1c;
            border-radius: 6px;
            padding: 8px 14px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .report-title {
            font-size: 12pt;
            font-weight: 800;
            color: #991b1b;
            margin: 0;
          }
          .date-range-badge {
            font-size: 9.5pt;
            font-weight: 700;
            background: #fee2e2;
            color: #b91c1c;
            padding: 3px 8px;
            border-radius: 4px;
            border: 1px solid #fca5a5;
          }
          .summary-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #fff1f2;
            border: 1.5px solid #e11d48;
            padding: 6px 12px;
            border-radius: 6px;
            margin-bottom: 10px;
            font-size: 9.5pt;
            font-weight: 700;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
          }
          th {
            background-color: #1e1b4b !important;
            color: #ffffff !important;
            font-weight: bold;
            padding: 8px 10px;
            border: 1px solid #1e1b4b;
            font-size: 9.5pt;
            text-align: center;
          }
          .signature-section {
            margin-top: 45px;
            display: flex;
            justify-content: space-between;
            padding-top: 10px;
          }
          .sig-box {
            text-align: center;
            width: 28%;
          }
          .sig-line {
            border-top: 1.5px dashed #475569;
            margin-bottom: 5px;
          }
          .sig-title {
            font-size: 9.5pt;
            font-weight: 700;
            color: #1e293b;
          }
          .sig-sub {
            font-size: 8pt;
            color: #64748b;
          }
          .footer-note {
            margin-top: 16px;
            border-top: 1px solid #cbd5e1;
            padding-top: 4px;
            display: flex;
            justify-content: space-between;
            font-size: 8pt;
            color: #64748b;
          }
        </style>
      </head>
      <body>
        <div class="inst-header">
          <h1 class="inst-name">${institution.nameBn}</h1>
          <div class="inst-sub">${institution.subHeader}</div>
          <div class="inst-address">${institution.address}</div>
        </div>

        <div class="report-banner">
          <div>
            <h2 class="report-title">ব্যয় ডেবিট ভাউচার তালিকা</h2>
            <div style="font-size: 9pt; color: #475569; margin-top: 2px;">অ্যাকাউন্টস ও ফিন্যান্স শাখা • অনুমোদিত ডেবিট ভাউচার ও খরচের হিসাব</div>
          </div>
          <div class="date-range-badge">
            তারিখ: ${dateRangeBangla}
          </div>
        </div>

        <div class="summary-bar">
          <div>মোট ব্যয় ভাউচার: <span style="font-family: monospace; font-size: 10.5pt; color: #9f1239;">${countBangla} টি</span></div>
          <div style="font-size: 11pt; color: #9f1239;">
            সর্বমোট খরচ: <span style="font-family: monospace; font-size: 13pt; font-weight: 900; color: #be123c;">৳${exportTotal.toLocaleString()}</span> (৳${totalAmountBangla})
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 14%;">ভাউচার নং</th>
              <th style="width: 15%;">বিল / ইনভয়েস নং</th>
              <th style="width: 14%;">তারিখ</th>
              <th style="width: 27%; text-align: left; padding-left: 10px;">ব্যয়কারী / প্রাপক</th>
              <th style="width: 14%;">পেমেন্ট মেথড</th>
              <th style="width: 16%; text-align: right; padding-right: 10px;">খরচকৃত টাকা</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="background: #fff1f2; font-weight: bold; border-top: 2.5px solid #b91c1c;">
              <td colspan="5" style="padding: 8px 12px; border: 1px solid #334155; text-align: right; font-size: 10.5pt; color: #0f172a;">
                সর্বমোট ব্যয় / খরচকৃত অর্থ:
              </td>
              <td style="padding: 8px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-size: 12pt; font-weight: 900; color: #be123c;">
                ৳${exportTotal.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>

        <!-- ৩-কর্তৃপক্ষীয় অফিশিয়াল স্বাক্ষর ব্লক (Capture 45 Requirements) -->
        <div class="signature-section">
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">ব্যয়কারী / প্রাপক</div>
            <div class="sig-sub">মালামাল/সেবা গ্রহণকারী</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">হিসাবরক্ষক</div>
            <div class="sig-sub">অর্থ ও হিসাব বিভাগ</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">অধ্যক্ষ ও প্রধান প্রশাসক</div>
            <div class="sig-sub">বিআইএমডিটি, লক্ষ্মীপুর</div>
          </div>
        </div>

        <div class="footer-note">
          <span>রিপোর্ট তৈরির সময়: ${new Date().toLocaleDateString("bn-BD")} | সিস্টেম ইউজার: অ্যাডমিন (হিসাব শাখা)</span>
          <span>ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (অফিশিয়াল নিরীক্ষিত কপি)</span>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 350);
          };
        </script>
      </body>
      </html>
    `;

    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
  };

  // =========================================================================
  // কোর প্রিন্ট ও পিডিএফ এক্সপোর্ট ইঞ্জিন
  // =========================================================================
  const handleExecutePrint = (isPdfMode = false) => {
    if (activeViewTab === "course_audit") {
      handlePrintCourseAudit(isPdfMode);
      return;
    }

    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("ব্রাউজারের পপ-আপ ব্লক করা আছে! প্রিন্ট/পিডিএফ উইন্ডো ওপেন করতে পপ-আপ আনব্লক করুন।");
      return;
    }

    const marginValue = getMarginCss();
    const paperSize = pageSize === "letter" ? "letter" : "A4";
    const modeOrientation = orientation === "landscape" ? "landscape" : "portrait";
    const cleanPeriod = currentPeriodText.replace(/[\s,/()]+/g, "_");
    const documentTitle = isPdfMode
      ? `BIMDT_Audit_Statement_${cleanPeriod}.pdf`
      : `আয়-ব্যয় অডিট স্টেটমেন্ট - ${currentPeriodText}`;

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${documentTitle}</title>
        <style>
          @page {
            size: ${paperSize} ${modeOrientation};
            margin: ${marginValue};
          }
          * {
            box-sizing: border-box;
          }
          body {
            font-family: 'Kalpurush', 'Nikosh', 'SolaimanLipi', sans-serif;
            color: #0f172a;
            margin: 0;
            padding: 4px;
            background: #ffffff;
            font-size: 10pt;
            line-height: 1.4;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print-banner {
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            color: #1e40af;
            padding: 8px 12px;
            border-radius: 6px;
            margin-bottom: 12px;
            font-size: 9.5pt;
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          @media print {
            .no-print-banner { display: none !important; }
            body { padding: 0 !important; }
          }
          .institution-header {
            text-align: center;
            border-bottom: 2.5px solid #0f172a;
            padding-bottom: 6px;
            margin-bottom: 10px;
          }
          .institution-header h1 {
            margin: 0;
            color: #1e3a8a;
            font-size: 17pt;
            font-weight: bold;
            letter-spacing: -0.5px;
          }
          .institution-header .eng-title {
            margin: 1px 0;
            font-size: 9.5pt;
            color: #334155;
            font-weight: 600;
          }
          .institution-header .contact-info {
            margin: 2px 0 0 0;
            font-size: 8.5pt;
            color: #64748b;
          }
          .report-badge-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin: 8px 0 12px 0;
            padding: 6px 10px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
          }
          .report-title-badge {
            background: #1e293b;
            color: #ffffff;
            padding: 4px 14px;
            border-radius: 4px;
            font-size: 11pt;
            font-weight: bold;
          }
          .period-badge {
            font-size: 10pt;
            font-weight: bold;
            color: #0f172a;
          }
          .summary-cards-grid {
            display: flex;
            gap: 10px;
            margin-bottom: 14px;
          }
          .summary-card {
            flex: 1;
            padding: 8px 12px;
            border-radius: 6px;
            border: 1px solid #cbd5e1;
            text-align: center;
          }
          .summary-card.income-card {
            background: #f0fdf4;
            border-color: #86efac;
          }
          .summary-card.expense-card {
            background: #fef2f2;
            border-color: #fca5a5;
          }
          .summary-card.balance-card {
            background: #f8fafc;
            border-color: #cbd5e1;
          }
          .summary-card h4 {
            margin: 0 0 4px 0;
            font-size: 9pt;
            color: #475569;
            font-weight: 600;
          }
          .summary-card .amount {
            margin: 0;
            font-size: 15pt;
            font-weight: bold;
            font-family: monospace, sans-serif;
          }
          .summary-card.income-card .amount { color: #047857; }
          .summary-card.expense-card .amount { color: #b91c1c; }
          .summary-card.balance-card .amount {
            color: ${netBalance >= 0 ? "#047857" : "#b91c1c"};
          }
          .summary-card .subtitle {
            margin-top: 2px;
            font-size: 8pt;
            color: #64748b;
          }
          .tables-row {
            display: flex;
            gap: 12px;
            margin-top: 10px;
          }
          .table-col {
            flex: 1;
          }
          .table-title {
            margin: 0 0 4px 0;
            padding-bottom: 4px;
            font-size: 10.5pt;
            font-weight: bold;
            display: flex;
            justify-content: space-between;
          }
          .table-title.income-head {
            color: #047857;
            border-bottom: 2px solid #047857;
          }
          .table-title.expense-head {
            color: #b91c1c;
            border-bottom: 2px solid #b91c1c;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 9.5pt;
          }
          th, td {
            border: 1px solid #94a3b8;
            padding: 5px 8px;
            text-align: left;
          }
          th {
            background: #f1f5f9;
            font-weight: bold;
            color: #1e293b;
          }
          .total-row {
            font-weight: bold;
            background: #f8fafc;
          }
          .audit-reconciliation {
            margin-top: 16px;
            padding: 10px;
            background: #faf5ff;
            border: 1px solid #e9d5ff;
            border-radius: 6px;
            font-size: 9.5pt;
          }
          .audit-reconciliation table {
            border: none;
            width: 100%;
          }
          .audit-reconciliation td {
            border: none;
            padding: 3px 6px;
          }
          .footer-signatures {
            margin-top: 48px;
            display: flex;
            justify-content: space-between;
            text-align: center;
            font-size: 9pt;
            page-break-inside: avoid;
          }
          .sign-box {
            width: 170px;
          }
          .sign-line {
            border-top: 1.2px dashed #475569;
            padding-top: 4px;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        ${
          isPdfMode
            ? `
          <div class="no-print-banner">
            <div>
              <strong>💡 পিডিএফ সংরক্ষণ নির্দেশিকা:</strong> প্রিন্ট ডায়ালগ ওপেন হলে <strong>Destination</strong> অপশনে <strong>"Save as PDF"</strong> বা <strong>"Microsoft Print to PDF"</strong> নির্বাচন করুন এবং সেভ বাটনে ক্লিক করুন।
            </div>
            <button onclick="window.print()" style="background:#1d4ed8; color:#fff; border:none; padding:4px 10px; border-radius:4px; font-weight:bold; cursor:pointer;">
              এখনই পিডিএফ সেভ করুন
            </button>
          </div>
        `
            : ""
        }

        <div class="institution-header">
          <h1>${institution.nameBn}</h1>
          <div class="eng-title">${institution.nameEn}</div>
          <div class="contact-info">${institution.subHeader} | ${institution.address}</div>
        </div>

        <div class="report-badge-container">
          <div class="report-title-badge">আয়-ব্যয় অডিট স্টেটমেন্ট ও হিসাব ব্যালেন্স</div>
          <div class="period-badge">অডিট সময়কাল: <strong>${currentPeriodText}</strong></div>
        </div>

        <div class="summary-cards-grid">
          <div class="summary-card income-card">
            <h4>সর্বমোট আয় (ক্রেডিট)</h4>
            <div class="amount">৳${totalIncome.toLocaleString()}</div>
            <div class="subtitle">আয় ভাউচার: ${toBanglaNum(filteredIncomes.length)} টি</div>
          </div>
          <div class="summary-card expense-card">
            <h4>সর্বমোট ব্যয় (ডেবিট)</h4>
            <div class="amount">৳${totalExpense.toLocaleString()}</div>
            <div class="subtitle">ব্যয় ভাউচার: ${toBanglaNum(filteredExpenses.length)} টি</div>
          </div>
          <div class="summary-card balance-card">
            <h4>নিট উদ্বৃত্ত / স্থিতি</h4>
            <div class="amount">
              ${netBalance >= 0 ? "+" : ""}৳${netBalance.toLocaleString()}
            </div>
            <div class="subtitle">${netBalance >= 0 ? "তহবিল উদ্বৃত্ত" : "বাজেট ঘাটতি"}</div>
          </div>
        </div>

        <div class="tables-row">
          <!-- আয় বিবরণী -->
          <div class="table-col">
            <div class="table-title income-head">
              <span>খাতভিত্তিক আয় বিবরণী (ক্রেডিট)</span>
              <span>৳${totalIncome.toLocaleString()}</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th style="width: 32px; text-align: center;">নং</th>
                  <th>আয়ের খাত</th>
                  <th style="width: 50px; text-align: center;">সংখ্যা</th>
                  <th style="width: 90px; text-align: right;">পরিমাণ (৳)</th>
                </tr>
              </thead>
              <tbody>
                ${Object.keys(incomeCategoryBreakdown)
                  .map((cat, idx) => {
                    const data = incomeCategoryBreakdown[cat];
                    return `
                  <tr>
                    <td style="text-align: center;">${toBanglaNum(idx + 1)}</td>
                    <td>${cat}</td>
                    <td style="text-align: center;">${toBanglaNum(data.count)}</td>
                    <td style="text-align: right; font-weight: bold; font-family: monospace;">৳${data.total.toLocaleString()}</td>
                  </tr>
                `;
                  })
                  .join("")}
                ${
                  Object.keys(incomeCategoryBreakdown).length === 0
                    ? `<tr><td colspan="4" style="text-align: center; color: #888; padding: 12px;">কোনো আয়ের রেকর্ড পাওয়া যায়নি</td></tr>`
                    : ""
                }
                <tr class="total-row">
                  <td colspan="3" style="text-align: right;">মোট আয় (Credit):</td>
                  <td style="text-align: right; color: #047857; font-family: monospace;">৳${totalIncome.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- ব্যয় বিবরণী -->
          <div class="table-col">
            <div class="table-title expense-head">
              <span>খাতভিত্তিক ব্যয় বিবরণী (ডেবিট)</span>
              <span>৳${totalExpense.toLocaleString()}</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th style="width: 32px; text-align: center;">নং</th>
                  <th>ব্যয়ের খাত</th>
                  <th style="width: 50px; text-align: center;">সংখ্যা</th>
                  <th style="width: 90px; text-align: right;">পরিমাণ (৳)</th>
                </tr>
              </thead>
              <tbody>
                ${Object.keys(expenseCategoryBreakdown)
                  .map((cat, idx) => {
                    const data = expenseCategoryBreakdown[cat];
                    return `
                  <tr>
                    <td style="text-align: center;">${toBanglaNum(idx + 1)}</td>
                    <td>${cat}</td>
                    <td style="text-align: center;">${toBanglaNum(data.count)}</td>
                    <td style="text-align: right; font-weight: bold; font-family: monospace;">৳${data.total.toLocaleString()}</td>
                  </tr>
                `;
                  })
                  .join("")}
                ${
                  Object.keys(expenseCategoryBreakdown).length === 0
                    ? `<tr><td colspan="4" style="text-align: center; color: #888; padding: 12px;">কোনো ব্যয়ের রেকর্ড পাওয়া যায়নি</td></tr>`
                    : ""
                }
                <tr class="total-row">
                  <td colspan="3" style="text-align: right;">মোট ব্যয় (Debit):</td>
                  <td style="text-align: right; color: #b91c1c; font-family: monospace;">৳${totalExpense.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- অডিট ব্যালেন্স রিকনসিলিয়েশন -->
        <div class="audit-reconciliation">
          <div style="font-weight: bold; margin-bottom: 6px; color: #581c87; font-size: 10pt;">
            অডিট সারসংক্ষেপ ও হিসাব ব্যালেন্স বিবরণী:
          </div>
          <table>
            <tr>
              <td style="width: 60%;">১. সর্বমোট প্রাপ্ত আয় (Credit Collection):</td>
              <td style="font-weight: bold; text-align: right; font-family: monospace;">৳${totalIncome.toLocaleString()}</td>
            </tr>
            <tr>
              <td>২. সর্বমোট অনুমোদিত ব্যয় (Debit Expenditure):</td>
              <td style="font-weight: bold; text-align: right; font-family: monospace; color: #b91c1c;">( - ) ৳${totalExpense.toLocaleString()}</td>
            </tr>
            <tr style="border-top: 1px solid #c084fc;">
              <td style="font-weight: bold; font-size: 10.5pt; color: ${netBalance >= 0 ? "#047857" : "#b91c1c"};">
                ৩. নিট সমাপনী উদ্বৃত্ত / ব্যালেন্স (Net Closing Surplus):
              </td>
              <td style="font-weight: bold; font-size: 11pt; text-align: right; font-family: monospace; color: ${netBalance >= 0 ? "#047857" : "#b91c1c"};">
                ${netBalance >= 0 ? "+" : ""}৳${netBalance.toLocaleString()}
              </td>
            </tr>
          </table>
        </div>

        <div class="footer-signatures">
          <div class="sign-box">
            <div class="sign-line">হিসাব সহকারী / ক্যাশিয়ার</div>
          </div>
          <div class="sign-box">
            <div class="sign-line">অভ্যন্তরীণ অডিট কর্মকর্তা</div>
          </div>
          <div class="sign-box">
            <div class="sign-line">অধ্যক্ষ / নির্বাহী পরিচালক</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div className="space-y-5 text-xs text-slate-800 dark:text-slate-100 font-sans pb-10">
      {/* ১. শীর্ষ হেডার ও সিঙ্ক বার */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap justify-between items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                আয়-ব্যয় অডিট স্টেটমেন্ট ও হিসাব ব্যালেন্স
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                  লাইভ সিঙ্ক সক্রিয়
                </span>
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {institution.nameBn} • অডিট সময়কাল: <strong className="text-indigo-600 dark:text-indigo-400">{currentPeriodText}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* ম্যানুয়াল সিঙ্ক ও দ্রুত রিফ্রেশ */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold text-xs transition cursor-pointer shadow-2xs"
            title="ইনকাম ও এক্সপেন্স মডিউলের ডাটা পুনঃসিঙ্ক করুন"
          >
            <RefreshCw size={13} className={isSyncing ? "animate-spin text-indigo-600" : ""} />
            <span>{isSyncing ? "সিঙ্ক হচ্ছে..." : "ডাটা সিঙ্ক"}</span>
          </button>
        </div>
      </div>

      {/* ২. ফিল্টার কন্ট্রোল বার (ডাইনামিক ডেট ও ডেট রেঞ্জ) */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
            <Filter size={15} className="text-indigo-600 dark:text-indigo-400" />
            <span>ফিল্টার মোড নির্বাচন করুন:</span>
          </div>

          {/* ফিল্টার টাইপ সুইচ বাটনসমূহ */}
          <div className="flex flex-wrap bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700 gap-1">
            <button
              type="button"
              onClick={() => setFilterMode("monthly")}
              className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                filterMode === "monthly"
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              মাসিক অডিট
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("yearly")}
              className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                filterMode === "yearly"
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              বাৎসরিক অডিট
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("date_range")}
              className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                filterMode === "date_range"
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              তারিখ পরিসীমা (Date Range)
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("single_date")}
              className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                filterMode === "single_date"
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              নির্দিষ্ট দিন
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                filterMode === "all"
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              সর্বমোট (সকল ডাটা)
            </button>
          </div>
        </div>

        {/* ফিল্টার ইনপুট কন্ট্রোলসমূহ */}
        <div className="flex flex-wrap items-center gap-3">
          {filterMode === "monthly" && (
            <>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-semibold text-[11px]">মাস:</span>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
                >
                  {monthsList.map((m) => (
                    <option key={m.value} value={m.value} className="dark:bg-slate-800">
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-semibold text-[11px]">সাল:</span>
                <input
                  type="text"
                  value={inputYear}
                  onChange={(e) => setInputYear(e.target.value)}
                  placeholder="2026"
                  className="w-24 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 font-bold font-mono text-slate-800 dark:text-slate-100 outline-none"
                />
              </div>
            </>
          )}

          {filterMode === "yearly" && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-semibold text-[11px]">সাল টাইপ করুন:</span>
              <input
                type="text"
                value={inputYear}
                onChange={(e) => setInputYear(e.target.value)}
                placeholder="2026"
                className="w-28 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 font-bold font-mono text-slate-800 dark:text-slate-100 outline-none"
              />
            </div>
          )}

          {filterMode === "date_range" && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-semibold text-[11px]">শুরুর তারিখ:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-semibold text-[11px]">শেষ তারিখ:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
                />
              </div>
            </div>
          )}

          {filterMode === "single_date" && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-semibold text-[11px]">তারিখ নির্বাচন:</span>
              <input
                type="date"
                value={singleDate}
                onChange={(e) => setSingleDate(e.target.value)}
                className="border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
              />
            </div>
          )}

          {filterMode === "all" && (
            <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1.5">
              <CheckCircle size={14} /> ডাটাবেজের সকল আয় ও ব্যয়ের রেকর্ড অন্তর্ভুক্ত রয়েছে।
            </div>
          )}
        </div>
      </div>

      {/* ৩. প্রিন্ট লেআউট সেটিংস ও ২-বাটন (প্রিন্ট করুন & পিডিএফ সেভ করুন) */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-4 rounded-2xl border border-indigo-900 shadow-md flex flex-wrap items-center justify-between gap-4">
        {/* লেআউট সেটিংস কন্ট্রোলস */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-indigo-300 text-xs">
            <Sliders size={16} />
            <span>প্রিন্ট লেআউট সেটিংস:</span>
          </div>

          {/* পেজ সাইজ */}
          <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg">
            <span className="text-[10px] text-slate-300">সাইজ:</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as any)}
              className="bg-transparent text-white font-bold text-xs outline-none cursor-pointer [&>option]:text-slate-900"
            >
              <option value="a4">A4 পেপার</option>
              <option value="letter">Letter পেপার</option>
            </select>
          </div>

          {/* ওরিয়েন্টেশন / মোড */}
          <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg">
            <span className="text-[10px] text-slate-300">মোড:</span>
            <select
              value={orientation}
              onChange={(e) => setOrientation(e.target.value as any)}
              className="bg-transparent text-white font-bold text-xs outline-none cursor-pointer [&>option]:text-slate-900"
            >
              <option value="portrait">পোর্ট্রেট (লম্বালম্বি)</option>
              <option value="landscape">ল্যান্ডস্কেপ (আড়াআড়ি)</option>
            </select>
          </div>

          {/* মার্জিন */}
          <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg">
            <span className="text-[10px] text-slate-300">মার্জিন:</span>
            <select
              value={margin}
              onChange={(e) => setMargin(e.target.value as any)}
              className="bg-transparent text-white font-bold text-xs outline-none cursor-pointer [&>option]:text-slate-900"
            >
              <option value="normal">স্বাভাবিক (12mm)</option>
              <option value="narrow">ন্যারো (6mm)</option>
              <option value="wide">ওয়াইড (20mm)</option>
              <option value="compact">কমপ্যাক্ট (8mm)</option>
            </select>
          </div>
        </div>

        {/* স্প্লিট করা দুটি স্বতন্ত্র বাটন: প্রিন্ট করুন ও পিডিএফ সেভ করুন */}
        <div className="flex items-center gap-2.5">
          {/* বাটন ১: প্রিন্ট করুন */}
          <button
            type="button"
            onClick={() => handleExecutePrint(false)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md transition active:scale-95 cursor-pointer"
          >
            <Printer size={15} />
            <span>প্রিন্ট করুন</span>
          </button>

          {/* বাটন ২: পিডিএফ সেভ করুন */}
          <button
            type="button"
            onClick={() => handleExecutePrint(true)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md transition active:scale-95 cursor-pointer"
          >
            <FileDown size={15} />
            <span>পিডিএফ সেভ করুন</span>
          </button>
        </div>
      </div>

      {/* ৪. তিনটি হাইলাইট কার্ড (মোট আয়, মোট ব্যয় ও নিট উদ্বৃত্ত / ব্যালেন্স) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* মোট আয় কার্ড */}
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-5 rounded-2xl flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
              মোট আয় (Credit Collection)
            </span>
            <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono mt-1">
              ৳{totalIncome.toLocaleString()}
            </h3>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
              আদায়কৃত ভাউচার: {toBanglaNum(filteredIncomes.length)} টি
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
            <TrendingUp size={24} />
          </div>
        </div>

        {/* মোট ব্যয় কার্ড */}
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-5 rounded-2xl flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[11px] font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider block">
              মোট ব্যয় (Debit Expenditure)
            </span>
            <h3 className="text-2xl font-black text-rose-700 dark:text-rose-400 font-mono mt-1">
              ৳{totalExpense.toLocaleString()}
            </h3>
            <span className="text-[10px] text-rose-600 dark:text-rose-400 font-medium">
              ব্যয় ডেবিট ভাউচার: {toBanglaNum(filteredExpenses.length)} টি
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-xs">
            <TrendingDown size={24} />
          </div>
        </div>

        {/* নিট উদ্বৃত্ত / ব্যালেন্স কার্ড */}
        <div
          className={`p-5 rounded-2xl border flex items-center justify-between shadow-2xs ${
            netBalance >= 0
              ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/60"
              : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60"
          }`}
        >
          <div>
            <span
              className={`text-[11px] font-bold uppercase tracking-wider block ${
                netBalance >= 0 ? "text-indigo-800 dark:text-indigo-300" : "text-amber-800 dark:text-amber-300"
              }`}
            >
              নিট উদ্বৃত্ত / ব্যালেন্স (Net Balance)
            </span>
            <h3
              className={`text-2xl font-black font-mono mt-1 ${
                netBalance >= 0 ? "text-indigo-700 dark:text-indigo-400" : "text-amber-700 dark:text-amber-400"
              }`}
            >
              {netBalance >= 0 ? "+" : ""}৳{netBalance.toLocaleString()}
            </h3>
            <span
              className={`text-[10px] font-medium ${
                netBalance >= 0 ? "text-indigo-600 dark:text-indigo-400" : "text-amber-600 dark:text-amber-400"
              }`}
            >
              {netBalance >= 0 ? "✓ তহবিল উদ্বৃত্ত (Surplus)" : "⚠ ঘাটতি বাজেট (Deficit)"}
            </span>
          </div>
          <div
            className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shadow-xs ${
              netBalance >= 0 ? "bg-indigo-600" : "bg-amber-600"
            }`}
          >
            <DollarSign size={24} />
          </div>
        </div>
      </div>

      {/* ৫. ভিউ ন্যাভিগেশন ট্যাব (খাতভিত্তিক সামারি বনাম ভাউচার অডিট তালিকা) */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveViewTab("summary")}
          className={`pb-2 px-3 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeViewTab === "summary"
              ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Layers size={14} />
          <span>খাতভিত্তিক অডিট সারসংক্ষেপ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveViewTab("course_audit")}
          className={`pb-2 px-3 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeViewTab === "course_audit"
              ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 font-black"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Award size={15} className="text-amber-500" />
          <span>আদায়ের অডিট রিপোর্ট (১৮ কোর্স ভিত্তিক)</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            লাইভ সিঙ্ক
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveViewTab("incomes")}
          className={`pb-2 px-3 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeViewTab === "incomes"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <TrendingUp size={14} />
          <span>আয় ভাউচার তালিকা ({toBanglaNum(filteredIncomes.length)} টি)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveViewTab("expenses")}
          className={`pb-2 px-3 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeViewTab === "expenses"
              ? "border-rose-600 text-rose-600 dark:text-rose-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <TrendingDown size={14} />
          <span>ব্যয় ডেবিট ভাউচার তালিকা ({toBanglaNum(filteredExpenses.length)} টি)</span>
        </button>
      </div>

      {/* ৬. ট্যাব কন্টেন্ট */}
      {activeViewTab === "summary" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* খাতভিত্তিক আয়ের বিবরণী */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-2.5 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span>খাতভিত্তিক আয় বিবরণী (Credit)</span>
              </h3>
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                ৳{totalIncome.toLocaleString()}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="p-3">আয়ের খাত</th>
                    <th className="p-3 text-center w-20">ভাউচার</th>
                    <th className="p-3 text-right">আদায়কৃত টাকা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {Object.keys(incomeCategoryBreakdown).map((cat) => {
                    const data = incomeCategoryBreakdown[cat];
                    return (
                      <tr key={cat} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{cat}</td>
                        <td className="p-3 text-center text-slate-500 dark:text-slate-400 font-mono">
                          {toBanglaNum(data.count)}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          ৳{data.total.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                  {Object.keys(incomeCategoryBreakdown).length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-6 text-center text-slate-400 dark:text-slate-500">
                        {currentPeriodText}-এ কোনো আয়ের রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                  <tr className="bg-slate-50 dark:bg-slate-800/90 font-bold">
                    <td className="p-3 text-slate-900 dark:text-white" colSpan={2}>
                      সর্বমোট আদায়কৃত আয় (Total Credit):
                    </td>
                    <td className="p-3 text-right font-mono text-emerald-700 dark:text-emerald-400">
                      ৳{totalIncome.toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* খাতভিত্তিক ব্যয়ের বিবরণী */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-2.5 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span>খাতভিত্তিক ব্যয় বিবরণী (Debit)</span>
              </h3>
              <span className="font-mono font-bold text-rose-700 dark:text-rose-400 text-sm">
                ৳{totalExpense.toLocaleString()}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="p-3">ব্যয়ের খাত</th>
                    <th className="p-3 text-center w-20">ভাউচার</th>
                    <th className="p-3 text-right">খরচকৃত টাকা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {Object.keys(expenseCategoryBreakdown).map((cat) => {
                    const data = expenseCategoryBreakdown[cat];
                    return (
                      <tr key={cat} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{cat}</td>
                        <td className="p-3 text-center text-slate-500 dark:text-slate-400 font-mono">
                          {toBanglaNum(data.count)}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-rose-700 dark:text-rose-400">
                          ৳{data.total.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                  {Object.keys(expenseCategoryBreakdown).length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-6 text-center text-slate-400 dark:text-slate-500">
                        {currentPeriodText}-এ কোনো ব্যয়ের রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                  <tr className="bg-slate-50 dark:bg-slate-800/90 font-bold">
                    <td className="p-3 text-slate-900 dark:text-white" colSpan={2}>
                      সর্বমোট পরিশোধিত ব্যয় (Total Debit):
                    </td>
                    <td className="p-3 text-right font-mono text-rose-700 dark:text-rose-400">
                      ৳{totalExpense.toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          আদায়ের অডিট রিপোর্ট (১৮ কোর্স ভিত্তিক) - রিয়েল-টাইম লাইভ সিনক্রোনাইজেশন
      ========================================================================= */}
      {activeViewTab === "course_audit" && (
        <div className="space-y-5">
          {/* ১. শীর্ষ ৪টি সারসংক্ষেপ কার্ড */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* মোট প্রাক্কলিত ফি */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 font-bold text-xs">মোট প্রাক্কলিত ফি (ধার্য)</span>
                <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold">
                  <DollarSign size={16} />
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 font-mono">
                ৳{courseAuditMetrics.totalDemanded.toLocaleString()}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                নিবন্ধিত শিক্ষার্থী: <strong className="text-slate-800 dark:text-slate-200">{toBanglaNum(courseAuditMetrics.totalStudents)} জন</strong>
              </p>
            </div>

            {/* মোট আদায়কৃত ফি */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-emerald-950/20 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-emerald-700 dark:text-emerald-400 font-bold text-xs">মোট আদায়কৃত ফি</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold">
                  <TrendingUp size={16} />
                </div>
              </div>
              <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono">
                ৳{courseAuditMetrics.totalCollected.toLocaleString()}
              </h3>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                লেজার ও মানি রিসিট সমন্বিত আদায়
              </p>
            </div>

            {/* মোট বকেয়া ফি */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/20 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-rose-700 dark:text-rose-400 font-bold text-xs">মোট বকেয়া ফি</span>
                <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 flex items-center justify-center font-bold">
                  <TrendingDown size={16} />
                </div>
              </div>
              <h3 className="text-2xl font-black text-rose-700 dark:text-rose-400 font-mono">
                ৳{courseAuditMetrics.totalDue.toLocaleString()}
              </h3>
              <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                (মোট ধার্য - মোট আদায়কৃত টাকা)
              </p>
            </div>

            {/* আদায়ের সার্বিক হার */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/20 dark:bg-indigo-950/20 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-indigo-700 dark:text-indigo-400 font-bold text-xs">আদায়ের সার্বিক হার</span>
                <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold">
                  <Percent size={16} />
                </div>
              </div>
              <h3 className="text-2xl font-black text-indigo-700 dark:text-indigo-400 font-mono">
                {toBanglaNum(courseAuditMetrics.recoveryRate)}%
              </h3>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, Number(courseAuditMetrics.recoveryRate) || 0))}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* ২. ফিল্টার ও অ্যাকশন বার */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
            {/* সার্চ ও ফিল্টার */}
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  placeholder="কোর্স নাম দিয়ে অনুসন্ধান করুন..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-indigo-600"
                />
              </div>

              {/* ফিল্টার: সকল ১৮ কোর্স বনাম সক্রিয় */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setCourseFilterMode("all")}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    courseFilterMode === "all"
                      ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-2xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  সকল ১৮ কোর্স ({toBanglaNum(courseAuditData.length)})
                </button>
                <button
                  type="button"
                  onClick={() => setCourseFilterMode("active")}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    courseFilterMode === "active"
                      ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-2xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  সক্রিয় কোর্সসমূহ ({toBanglaNum(courseAuditMetrics.activeCoursesCount)})
                </button>
              </div>
            </div>

            {/* ডানপাশের প্রিন্ট বাটনসমূহ ও লাইভ স্টেটাস */}
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                রিয়েল-টাইম লাইভ সিঙ্ক
              </span>

              <button
                type="button"
                onClick={() => handlePrintCourseAudit(false)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                title="কোর্স অডিট রিপোর্ট প্রিন্ট করুন"
              >
                <Printer size={14} />
                <span>প্রিন্ট রিপোর্ট</span>
              </button>

              <button
                type="button"
                onClick={() => handlePrintCourseAudit(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                title="পিডিএফ সেভ করুন"
              >
                <FileDown size={14} />
                <span>পিডিএফ সেভ</span>
              </button>
            </div>
          </div>

          {/* ৩. কোর্স ভিত্তিক অডিট টেবিল */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap justify-between items-center gap-2">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                  <GraduationCap className="text-indigo-600 dark:text-indigo-400" size={18} />
                  <span>কোর্স ভিত্তিক আদায় ও বকেয়ার অডিট স্টেটমেন্ট (DGME ও SMF ১৮ কোর্স)</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  শিক্ষার্থী লেজারে ভর্তি ফি, মাসিক বেতন বা সেশন ফি জমা হওয়া মাত্রই স্বয়ংক্রিয়ভাবে কোর্স রিকনসিলিয়েশন আপডেট হয়।
                </p>
              </div>

              <div className="text-xs text-slate-500 font-semibold">
                প্রদর্শিত কোর্স: <strong className="text-slate-900 dark:text-white">{toBanglaNum(filteredSortedCourses.length)} টি</strong>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200">
                  <tr>
                    <th className="p-3.5 text-center w-12">নং</th>
                    <th className="p-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (courseSortKey === "name") setCourseSortDir(courseSortDir === "asc" ? "desc" : "asc");
                          else { setCourseSortKey("name"); setCourseSortDir("asc"); }
                        }}
                        className="flex items-center gap-1 font-bold hover:text-indigo-600 cursor-pointer"
                      >
                        <span>অনুমোদিত কোর্সের নাম</span>
                        <ArrowUpDown size={12} />
                      </button>
                    </th>
                    <th className="p-3.5 text-center w-28">
                      <button
                        type="button"
                        onClick={() => {
                          if (courseSortKey === "students") setCourseSortDir(courseSortDir === "asc" ? "desc" : "asc");
                          else { setCourseSortKey("students"); setCourseSortDir("desc"); }
                        }}
                        className="flex items-center justify-center gap-1 font-bold hover:text-indigo-600 cursor-pointer mx-auto"
                      >
                        <span>শিক্ষার্থী সংখ্যা</span>
                        <ArrowUpDown size={12} />
                      </button>
                    </th>
                    <th className="p-3.5 text-right w-36">
                      <button
                        type="button"
                        onClick={() => {
                          if (courseSortKey === "demanded") setCourseSortDir(courseSortDir === "asc" ? "desc" : "asc");
                          else { setCourseSortKey("demanded"); setCourseSortDir("desc"); }
                        }}
                        className="flex items-center justify-end gap-1 font-bold hover:text-indigo-600 cursor-pointer ml-auto"
                      >
                        <span>মোট ধার্য</span>
                        <ArrowUpDown size={12} />
                      </button>
                    </th>
                    <th className="p-3.5 text-right w-36">
                      <button
                        type="button"
                        onClick={() => {
                          if (courseSortKey === "collected") setCourseSortDir(courseSortDir === "asc" ? "desc" : "asc");
                          else { setCourseSortKey("collected"); setCourseSortDir("desc"); }
                        }}
                        className="flex items-center justify-end gap-1 font-bold hover:text-emerald-600 cursor-pointer ml-auto"
                      >
                        <span>মোট আদায়</span>
                        <ArrowUpDown size={12} />
                      </button>
                    </th>
                    <th className="p-3.5 text-right w-36">
                      <button
                        type="button"
                        onClick={() => {
                          if (courseSortKey === "due") setCourseSortDir(courseSortDir === "asc" ? "desc" : "asc");
                          else { setCourseSortKey("due"); setCourseSortDir("desc"); }
                        }}
                        className="flex items-center justify-end gap-1 font-bold hover:text-rose-600 cursor-pointer ml-auto"
                      >
                        <span>মোট বকেয়া</span>
                        <ArrowUpDown size={12} />
                      </button>
                    </th>
                    <th className="p-3.5 text-center w-28">আদায়ের হার</th>
                    <th className="p-3.5 text-center w-28">শিক্ষার্থী বিবরণী</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredSortedCourses.map((c, idx) => {
                    const isExpanded = expandedCourse === c.courseName;
                    const hasStudents = c.studentCount > 0;

                    return (
                      <React.Fragment key={c.courseName}>
                        <tr className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition ${isExpanded ? "bg-indigo-50/30 dark:bg-indigo-950/20" : ""}`}>
                          <td className="p-3.5 text-center font-bold text-slate-500 dark:text-slate-400">
                            {toBanglaNum(idx + 1)}
                          </td>
                          <td className="p-3.5">
                            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                              <span>{c.courseName}</span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                                  c.category === "বি.এস.সি"
                                    ? "bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                                    : "bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                                }`}
                              >
                                {c.category}
                              </span>
                            </div>
                          </td>
                          <td className="p-3.5 text-center">
                            {hasStudents ? (
                              <span className="inline-flex items-center gap-1 font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                                <Users size={12} className="text-indigo-600" />
                                {toBanglaNum(c.studentCount)} জন
                              </span>
                            ) : (
                              <span className="text-slate-400 font-mono">০ জন</span>
                            )}
                          </td>
                          <td className="p-3.5 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                            ৳{c.totalDemanded.toLocaleString()}
                          </td>
                          <td className="p-3.5 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            ৳{c.totalCollected.toLocaleString()}
                          </td>
                          <td className="p-3.5 text-right font-mono font-bold text-rose-700 dark:text-rose-400">
                            ৳{c.totalDue.toLocaleString()}
                          </td>
                          <td className="p-3.5 text-center">
                            <div className="space-y-1">
                              <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400 text-xs">
                                {toBanglaNum(c.recoveryRate)}%
                              </span>
                              <div className="w-16 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mx-auto">
                                <div
                                  className="bg-emerald-500 h-full rounded-full"
                                  style={{ width: `${Math.min(100, Math.max(0, Number(c.recoveryRate) || 0))}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 text-center">
                            {hasStudents ? (
                              <button
                                type="button"
                                onClick={() => setExpandedCourse(isExpanded ? null : c.courseName)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition cursor-pointer"
                              >
                                <span>{isExpanded ? "লুকান" : "শিক্ষার্থী তালিকা"}</span>
                                {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400">—</span>
                            )}
                          </td>
                        </tr>

                        {/* ড্রপডাউন এক্সপান্ডেড শিক্ষার্থী তালিকা */}
                        {isExpanded && (
                          <tr className="bg-slate-50/80 dark:bg-slate-800/60">
                            <td colSpan={8} className="p-4">
                              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-inner">
                                <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                                  <h4 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                                    <Users size={14} className="text-indigo-600" />
                                    <span>{c.courseName} - শিক্ষার্থী ভিত্তিক হিসাব বিবরণী ({toBanglaNum(c.students.length)} জন)</span>
                                  </h4>
                                  <span className="text-[11px] text-slate-500">
                                    কোর্সের মোট আদায়: <strong className="text-emerald-600 font-mono">৳{c.totalCollected.toLocaleString()}</strong>
                                  </span>
                                </div>

                                <div className="overflow-x-auto">
                                  <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                                      <tr>
                                        <th className="p-2">শিক্ষার্থীর আইডি</th>
                                        <th className="p-2">শিক্ষার্থীর নাম</th>
                                        <th className="p-2">রেজি / রোল নং</th>
                                        <th className="p-2">বর্ষ / সেমিস্টার</th>
                                        <th className="p-2 text-right">চুক্তি ফি (ধার্য)</th>
                                        <th className="p-2 text-right">আদায়কৃত ফি</th>
                                        <th className="p-2 text-right">বকেয়া টাকা</th>
                                        <th className="p-2 text-center">সর্বশেষ জমার তারিখ</th>
                                        <th className="p-2 text-center">স্ট্যাটাস</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                                      {c.students.map((st) => (
                                        <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                          <td className="p-2 font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                                            {st.id}
                                          </td>
                                          <td className="p-2 font-sans font-bold text-slate-900 dark:text-white">
                                            {st.name}
                                          </td>
                                          <td className="p-2 font-mono text-slate-600 dark:text-slate-300">
                                            {st.roll || st.regNo || "—"}
                                          </td>
                                          <td className="p-2 font-sans text-slate-600 dark:text-slate-300">
                                            {st.yearSemester}
                                          </td>
                                          <td className="p-2 text-right font-bold text-slate-800 dark:text-slate-200">
                                            ৳{st.totalContractFee.toLocaleString()}
                                          </td>
                                          <td className="p-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                                            ৳{st.paidFee.toLocaleString()}
                                          </td>
                                          <td className="p-2 text-right font-bold text-rose-600 dark:text-rose-400">
                                            ৳{st.dueFee.toLocaleString()}
                                          </td>
                                          <td className="p-2 text-center font-sans text-slate-500 text-[11px]">
                                            {st.lastPaidDate ? formatToBanglaDate(st.lastPaidDate) : "—"}
                                          </td>
                                          <td className="p-2 text-center font-sans">
                                            <span
                                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                st.status === "পরিশোধিত"
                                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                                  : "bg-rose-100 text-rose-800 border border-rose-300"
                                              }`}
                                            >
                                              {st.status}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}

                  {filteredSortedCourses.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400">
                        অনুসন্ধানের সাথে সামঞ্জস্যপূর্ণ কোনো কোর্স পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}

                  {/* সর্বমোট গ্র্যান্ড টোটাল সারি */}
                  <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-t-2 border-slate-300 dark:border-slate-600">
                    <td colSpan={2} className="p-3.5 text-right text-slate-900 dark:text-white font-sans text-xs">
                      সর্বমোট ১৮টি কোর্সের রিকনসিলিয়েশন ব্যালেন্স:
                    </td>
                    <td className="p-3.5 text-center font-mono text-slate-900 dark:text-white">
                      {toBanglaNum(courseAuditMetrics.totalStudents)} জন
                    </td>
                    <td className="p-3.5 text-right font-mono text-slate-900 dark:text-white">
                      ৳{courseAuditMetrics.totalDemanded.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono text-emerald-700 dark:text-emerald-400">
                      ৳{courseAuditMetrics.totalCollected.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono text-rose-700 dark:text-rose-400">
                      ৳{courseAuditMetrics.totalDue.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-center font-mono text-indigo-700 dark:text-indigo-400">
                      {toBanglaNum(courseAuditMetrics.recoveryRate)}%
                    </td>
                    <td className="p-3.5 text-center text-slate-400 font-sans text-[11px]">
                      সম্পূর্ণ অটো-সিঙ্ক
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* আয় ভাউচার অডিট বিস্তারিত তালিকা */}
      {activeViewTab === "incomes" && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              আয় ও মানি রিসিট ভাউচার তালিকা ({currentPeriodText})
            </h3>
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
              সর্বমোট: ৳{totalIncome.toLocaleString()}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="p-3">ভাউচার নং</th>
                  <th className="p-3">রশিদ / বিল নং</th>
                  <th className="p-3">তারিখ</th>
                  <th className="p-3">শিক্ষার্থী / উৎস</th>
                  <th className="p-3">ফি খাত</th>
                  <th className="p-3">পেমেন্ট মেথড</th>
                  <th className="p-3 text-right">টাকার পরিমাণ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredIncomes.map((v, i) => {
                  const headList = Array.isArray(v.lineItems) && v.lineItems.length > 0
                    ? v.lineItems.map((li: any) => li.feeHead || li.headName || li.category).filter(Boolean)
                    : Array.isArray(v.sectors) && v.sectors.length > 0
                    ? v.sectors.map((s: any) => s.feeHead || s.sectorName || s.category).filter(Boolean)
                    : Array.isArray(v.rows) && v.rows.length > 0
                    ? v.rows.map((r: any) => r.isExtraSemester ? "অতিরিক্ত সেমিস্টার ফি" : r.category).filter(Boolean)
                    : [v.feeHead || v.headName || v.category || v.sector || "শিক্ষার্থী ফি"];
                  const uniqueHeads = Array.from(new Set(headList)).join(", ");
                  const voucherAmt = parseAuditNumber(v.totalAmount ?? v.totalPaid ?? v.totalCollected ?? v.paidAmount ?? v.amount ?? 0);
                  return (
                  <tr key={v.voucherNo || v.id || i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {v.voucherNo || `INC-${i + 1}`}
                    </td>
                    <td className="p-3 font-mono text-slate-600 dark:text-slate-300">
                      {v.billNo || v.receiptNo || "—"}
                    </td>
                    <td className="p-3 whitespace-nowrap">{formatToBanglaDate(v.depositDate || v.date || v.paymentDate || v.createdAt)}</td>
                    <td className="p-3 font-medium text-slate-800 dark:text-slate-200">
                      <div>{v.studentName || v.receivedFrom || "সাধারণ শিক্ষার্থী"}</div>
                      {v.studentId && <div className="text-[11px] font-mono text-slate-500">{v.studentId}</div>}
                    </td>
                    <td className="p-3 text-slate-700 dark:text-slate-300 font-medium">
                      <span>{uniqueHeads}</span>
                      {(v.feeType === "extra" || v.paymentMode === "extra_semester") && (
                        <span className="ml-1.5 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                          অতিরিক্ত
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-slate-500">{v.paymentMethod || v.method || "নগদ"}</td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      ৳{voucherAmt.toLocaleString()}
                    </td>
                  </tr>
                  );
                })}
                {filteredIncomes.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-400">
                      কোনো আয় ভাউচার রেকর্ড পাওয়া যায়নি।
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* ডেডিকেটেড বটম অ্যাকশন বার: [পিডিএফ মোডে সেভ করুন] ও [ভাউচার তালিকা প্রিন্ট করুন] (Capture 44) */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs mt-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  আয় ও মানি রিসিট ভাউচার তালিকা এক্সপোর্ট
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি, লক্ষ্মীপুর • সময়কাল: {currentPeriodText} • সর্বমোট: ৳{totalIncome.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {/* [পিডিএফ মোডে সেভ করুন (Save as PDF)] - সরাসরি .PDF ফাইল ডাউনলোড (উইন্ডো প্রিন্ট ছাড়া) */}
              <button
                type="button"
                disabled={isDownloadingPdf}
                onClick={handleDirectDownloadPdf}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 disabled:opacity-75 text-white text-xs font-bold rounded-xl shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
                title="প্রিন্টার ডায়ালগ ছাড়াই সরাসরি Income_Vouchers_September_2026.pdf ফাইল ডাউনলোড করুন"
              >
                {isDownloadingPdf ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>পিডিএফ তৈরি ও ডাউনলোড হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <FileDown size={16} />
                    <span>পিডিএফ মোডে সেভ করুন (Save as PDF)</span>
                  </>
                )}
              </button>

              {/* [ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)] */}
              <button
                type="button"
                onClick={() => handlePrintIncomeVouchers("print")}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
                title="হাই-কনট্রাস্ট বর্ডার ও জিরো ওয়াটারমার্কে ভাউচার তালিকা সরাসরি প্রিন্ট করুন"
              >
                <Printer size={16} />
                <span>ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ব্যয় ডেবিট ভাউচার অডিট বিস্তারিত তালিকা */}
      {activeViewTab === "expenses" && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              ব্যয় ডেবিট ভাউচার তালিকা ({currentPeriodText})
            </h3>
            <span className="font-mono font-bold text-rose-700 dark:text-rose-400">
              সর্বমোট: ৳{totalExpense.toLocaleString()}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="p-3">ভাউচার নং</th>
                  <th className="p-3">বিল / ইনভয়েস নং</th>
                  <th className="p-3">তারিখ</th>
                  <th className="p-3">ব্যয়কারী / প্রাপক</th>
                  <th className="p-3">পেমেন্ট মেথড</th>
                  <th className="p-3 text-right">খরচকৃত টাকা</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredExpenses.map((v, i) => (
                  <tr key={v.voucherNo || v.id || i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-mono font-bold text-rose-600 dark:text-rose-400">
                      {v.voucherNo || `EXP-${i + 1}`}
                    </td>
                    <td className="p-3 font-mono text-slate-600 dark:text-slate-300">
                      {v.billNo || "—"}
                    </td>
                    <td className="p-3">{formatToBanglaDate(v.date || v.expenseDate || v.createdAt)}</td>
                    <td className="p-3 font-medium text-slate-800 dark:text-slate-200">
                      {v.spentBy || v.payee || v.vendor || "প্রশাসন বিভাগ"}
                    </td>
                    <td className="p-3 text-slate-500">{v.method || "নগদ"}</td>
                    <td className="p-3 text-right font-mono font-bold text-rose-700 dark:text-rose-400">
                      ৳{Number(v.totalAmount || v.amount || v.totalExpense || 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">
                      কোনো ব্যয় ডেবিট ভাউচার রেকর্ড পাওয়া যায়নি।
                    </td>
                  </tr>
                ) : (
                  <tr className="bg-rose-50/70 dark:bg-rose-950/20 font-bold border-t-2 border-rose-200 dark:border-rose-900">
                    <td colSpan={5} className="p-3 text-right text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                      সর্বমোট ব্যয় / খরচকৃত অর্থ ({toBanglaNum(filteredExpenses.length)} টি ভাউচার):
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-rose-700 dark:text-rose-400 text-sm">
                      ৳{totalExpense.toLocaleString()}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* ডেডিকেটেড বটম অ্যাকশন বার: [পিডিএফ মোডে সেভ করুন] ও [ভাউচার তালিকা প্রিন্ট করুন] (Capture 45) */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs mt-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 rounded-xl text-rose-600 dark:text-rose-400">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  ব্যয় ডেবিট ভাউচার তালিকা এক্সপোর্ট
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি, লক্ষ্মীপুর • সময়কাল: {currentPeriodText} • সর্বমোট: ৳{totalExpense.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {/* বাটন ১: [পিডিএফ মোডে সেভ করুন (Save as PDF)] - সরাসরি .PDF ফাইল ডাউনলোড (উইন্ডো প্রিন্ট ছাড়া) */}
              <button
                type="button"
                disabled={isDownloadingExpensePdf}
                onClick={handleDirectDownloadExpensePdf}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 disabled:opacity-75 text-white text-xs font-bold rounded-xl shadow-sm shadow-rose-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
                title="প্রিন্টার ডায়ালগ ছাড়াই সরাসরি Expense_Debit_Vouchers_September_2026.pdf ফাইল ডাউনলোড করুন"
              >
                {isDownloadingExpensePdf ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>পিডিএফ তৈরি ও ডাউনলোড হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <FileDown size={16} />
                    <span>পিডিএফ মোডে সেভ করুন (Save as PDF)</span>
                  </>
                )}
              </button>

              {/* বাটন ২: [ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)] */}
              <button
                type="button"
                onClick={() => handlePrintExpenseVouchers("print")}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
                title="হাই-কনট্রাস্ট বর্ডার ও জিরো ওয়াটারমার্কে ভাউচার তালিকা সরাসরি প্রিন্ট করুন"
              >
                <Printer size={16} />
                <span>ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { FinancialReportModule, FinancialReportModule as IncomeExpenseAuditStatement };
