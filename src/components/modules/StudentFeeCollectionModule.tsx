import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Printer,
  FileDown,
  Save,
  Edit,
  Plus,
  Trash2,
  Calendar,
  CheckCircle,
  Award,
  History,
  FileText,
  UserCheck,
  DollarSign,
  Receipt,
  X,
  Search,
  Download,
  RefreshCw,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Clock,
  ChevronDown,
  Tag,
  RotateCcw,
  Check
} from "lucide-react";
import {
  generatePrintWatermarkCSS
} from "../../utils/printWatermark";
import { getDynamicInstituteSettings } from "../../utils/instituteSettings";
import {
  generateSavedIncomeVouchersPdfBlob,
  downloadPdfBlob
} from "../../utils/canvasPdfGenerator";
import { ModuleTrashButton } from "../common/ModuleTrashButton";
import { ModuleRecycleBinModal } from "../common/ModuleRecycleBinModal";
import { addToTrash, TrashRecord } from "../../utils/recycleBinStorage";
import { useApp } from "../../context/AppContext";
import { loadPermanentData, PERMANENT_KEYS, isFactoryResetModeActive } from "../../utils/globalPersistence";
import { saveIncomeVoucherAndSyncAudit, buildVoucherHeadUniqueKey } from "../../utils/incomeAuditSync";
import { verifyAdminPassword } from "../../utils/adminAuth";

// ইংরেজি সংখ্যাকে বাংলায় রূপান্তর
export const toBanglaNum = (num: string | number): string => {
  if (num === null || num === undefined) return "০";
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => bnDigits[Number(d)] || d);
};

// রিকারিং খাতসমূহ (টাইপ-এ)
export const RECURRING_SECTORS: string[] = [
  "মাসিক বেতন",
  "উন্নয়ন ফি",
  "প্রেক্টিক্যাল ফি",
  "হোস্টেল ফি"
];

// এককালীন ফিক্সড খাতসমূহ (টাইপ-বি)
export const FIXED_SECTORS: string[] = [
  "ভর্তির ফরম",
  "ভর্তি ফি",
  "রেজিস্ট্রেশন ফি",
  "যাচাই-বাছাই ফি",
  "আইডি কার্ড ফি",
  "প্রত্যয়ন পত্র ফি",
  "পরীক্ষার ফি",
  "শিক্ষানবিশ/শিক্ষাসফর ফি",
  "জরিমানা ফি",
  "ইন্টার্নি ফি",
  "অন্যান্য ফি"
];

// কথায় প্রকাশ (টাকা)
export const convertNumberToBnWords = (num: number): string => {
  if (num === 0) return "শূন্য টাকা মাত্র";
  if (!num || isNaN(num)) return "শূন্য টাকা মাত্র";

  const units = [
    "", "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়", "দশ",
    "এগারো", "বারো", "তেরো", "চৌদ্দ", "পনেরো", "ষোল", "সতেরো", "আঠারো", "উনিশ", "বিশ",
    "একুশ", "বাইশ", "তেইশ", "চব্বিশ", "পঁচিশ", "ছাব্বিশ", "সাতাশ", "আটাশ", "ঊনত্রিশ", "ত্রিশ",
    "একত্রিশ", "বত্রিশ", "তেত্রিশ", "চৌত্রিশ", "পঁয়ত্রিশ", "ছত্রিশ", "সাঁইত্রিশ", "আটত্রিশ", "ঊনচল্লিশ", "চল্লিশ",
    "একচল্লিশ", "বিয়াল্লিশ", "তেতাল্লিশ", "চুয়াল্লিশ", "পঁয়তাল্লিশ", "ছেচল্লিশ", "সাতচল্লিশ", "আটচল্লিশ", "ঊনপঞ্চাশ", "পঞ্চাশ",
    "একান্ন", "বায়ান্ন", "তিপ্পান্ন", "চুয়ান্ন", "পঞ্চান্ন", "ছাপ্পান্ন", "সাতান্ন", "আটান্ন", "ঊনষাট", "ষাট",
    "একষট্টি", "বাষট্টি", "তেষট্টি", "চৌষট্টি", "পঁয়ষট্টি", "ছেষট্টি", "সাতষট্টি", "আটষট্টি", "ঊনসত্তর", "সত্তর",
    "একাত্তর", "বাহাত্তর", "তিয়াত্তর", "চুয়াত্তর", "পঁচাত্তর", "ছিয়াত্তর", "সাতাত্তর", "আটাত্তর", "ঊনআশি", "আশি",
    "একাশি", "বিরাশি", "তিরাশি", "চুরাশি", "পঁচাশি", "ছিয়াশি", "সাতাশি", "অষ্টআশি", "ঊননব্বই", "নব্বই",
    "একানব্বই", "বিরানব্বই", "তিরানব্বই", "চুরানব্বই", "পঁচানব্বই", "ছিয়ানব্বই", "সাতানব্বই", "আটানব্বই", "নিরানব্বই"
  ];

  let n = Math.floor(Math.abs(num));
  let str = "";

  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  const hundred = Math.floor(n / 100);
  n %= 100;

  if (crore > 0) str += `${units[crore] || crore} কোটি `;
  if (lakh > 0) str += `${units[lakh] || lakh} লক্ষ `;
  if (thousand > 0) str += `${units[thousand] || thousand} হাজার `;
  if (hundred > 0) str += `${units[hundred] || hundred} শত `;
  if (n > 0) str += `${units[n] || n} `;

  return `${str.trim()} টাকা মাত্র`;
};

// লোকাল স্টোরেজ থেকে সংরক্ষিত ভাউচার লোড
export const loadSavedIncomeVouchers = () => {
  try {
    // যদি ফ্যাক্টরি রিসেট করা হয়ে থাকে, তবে কোনো ডামি ডাটা আসবে না
    if (
      localStorage.getItem("bunc_clean_factory_mode") === "true" ||
      localStorage.getItem("app_is_factory_reset") === "true" ||
      localStorage.getItem("bunc_system_factory_reset") === "true"
    ) {
      return [];
    }

    const raw =
      localStorage.getItem("bimdt_income_vouchers") ??
      localStorage.getItem("income_vouchers") ??
      localStorage.getItem("bimdt_student_ledger_vouchers");
    if (raw !== null && raw !== undefined) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) return list;
    }
  } catch (e) {
    console.error("Failed to load saved vouchers:", e);
    return [];
  }
  return []; // কোনো ডামি ডাটা ফলব্যাক নেই
};

// প্রাথমিক ভাউচার নম্বর নির্ধারণ (e.g., INC-4462)
export const getInitialVoucherNo = (): string => {
  try {
    const raw = localStorage.getItem("bimdt_income_vouchers");
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list) && list.length > 0) {
        let maxNum = 4461;
        list.forEach((item: any) => {
          if (item?.voucherNo && typeof item.voucherNo === "string") {
            const match = item.voucherNo.match(/INC-(\d+)/i);
            if (match && match[1]) {
              const n = parseInt(match[1], 10);
              if (!isNaN(n) && n > maxNum) maxNum = n;
            }
          }
        });
        return `INC-${maxNum + 1}`;
      }
    }
  } catch (e) {
    console.error(e);
  }
  return "INC-4462";
};

// ভাউচার নম্বর স্বয়ংক্রিয়ভাবে বৃদ্ধি (e.g., INC-4462 -> INC-4463)
export const getNextVoucherNumber = (current: string): string => {
  if (current) {
    const match = current.match(/INC-(\d+)/i);
    if (match && match[1]) {
      const nextVal = parseInt(match[1], 10) + 1;
      return `INC-${nextVal}`;
    }
  }
  return getInitialVoucherNo();
};

// বাংলা সংখ্যা (০-৯), কমা (,) ও টাকার চিহ্ন (৳) সরিয়ে নির্ভুল সংখ্যা পার্স করার হেল্পার
export const parseSafeNumber = (val: any): number => {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const bnToEn: Record<string, string> = {
    "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
    "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9"
  };
  const normalized = String(val)
    .replace(/[০-৯]/g, (d) => bnToEn[d] || d)
    .replace(/[৳,\s]/g, "")
    .replace(/[^0-9.\-]/g, "");
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
};

// প্রেক্টিক্যাল ফি এর বানানের ভিন্নতা যাচাই করার নির্ভরযোগ্য হেল্পার
export const isPracticalFeeCategory = (name: string): boolean => {
  if (!name) return false;
  const n = String(name).trim().toLowerCase();
  return (
    n.includes("প্রেক্টিক") ||
    n.includes("প্রেক্টিক্য") ||
    n.includes("প্রেক্টিক্যাল") ||
    n.includes("প্রেক্টিকেল") ||
    n.includes("প্র্যাকটিক") ||
    n.includes("প্র্যাকটিক্য") ||
    n.includes("প্র্যাক্টিক") ||
    n.includes("প্র্যাক্টিকেল") ||
    n.includes("প্র্যাকটিক্যাল") ||
    n.includes("প্র্যাক্টিক্যাল") ||
    n.includes("ল্যাব ও প্র্যাকটিক্যাল") ||
    n.includes("ব্যবহারিক") ||
    n.includes("practical")
  );
};

// ক্যাটাগরি নাম প্রমিতকরণ (Category Normalizer)
export const normalizeCategory = (name: string): string => {
  if (!name) return "";
  if (isPracticalFeeCategory(name)) return "প্রেক্টিক্যাল ফি";
  const n = String(name).trim();
  if (n.includes("মাসিক") && n.includes("বেতন")) return "মাসিক বেতন";
  if (n.includes("উন্নয়ন") || n.includes("উন্নয়ন")) return "উন্নয়ন ফি";
  if (n.includes("হোস্টেল")) return "হোস্টেল ফি";
  return n;
};

// রিকারিং / ৪ বছরের চুক্তিভিত্তিক খাত নিশ্চিতকরণ (শিক্ষার্থীর নিজস্ব ভর্তি ফি কাঠামোসহ)
export const getStudentFeeStructureList = (student: any): Array<{ id?: any; sectorName: string; name: string; amount: number; monthlyRate?: number; note?: string }> => {
  if (!student || typeof student !== "object") return [];
  const rawList =
    (Array.isArray(student.feeStructure) && student.feeStructure.length > 0 && student.feeStructure) ||
    (Array.isArray(student.contractFees) && student.contractFees.length > 0 && student.contractFees) ||
    (Array.isArray(student.feeSectors) && student.feeSectors.length > 0 && student.feeSectors) ||
    null;

  if (rawList) {
    return rawList
      .map((s: any, idx: number) => {
        const title = String(s.sectorName || s.name || s.title || s.category || "").trim();
        return {
          id: s.id ?? idx + 1,
          sectorName: title,
          name: title,
          amount: Math.max(0, parseSafeNumber(s.amount ?? s.fee ?? 0)),
          monthlyRate: s.monthlyRate !== undefined ? Math.max(0, parseSafeNumber(s.monthlyRate)) : undefined,
          note: s.note || ""
        };
      })
      .filter((s: any) => s.sectorName !== "");
  }

  // শিক্ষার্থীর আইডি অনুযায়ী localStorage এর bimdt_student_contract_fees ম্যাপ চেক
  const sId = String(student.id || student.studentId || "").trim();
  if (sId) {
    try {
      const rawMap = localStorage.getItem("bimdt_student_contract_fees");
      if (rawMap) {
        const parsed = JSON.parse(rawMap);
        if (parsed && !Array.isArray(parsed) && typeof parsed === "object") {
          const entry = parsed[sId];
          if (entry && Array.isArray(entry.feeStructure) && entry.feeStructure.length > 0) {
            return entry.feeStructure
              .map((s: any, idx: number) => {
                const title = String(s.sectorName || s.name || s.title || "").trim();
                return {
                  id: s.id ?? idx + 1,
                  sectorName: title,
                  name: title,
                  amount: Math.max(0, parseSafeNumber(s.amount ?? s.fee ?? 0)),
                  monthlyRate: s.monthlyRate !== undefined ? Math.max(0, parseSafeNumber(s.monthlyRate)) : undefined,
                  note: s.note || ""
                };
              })
              .filter((s: any) => s.sectorName !== "");
          }
        }
      }
    } catch {}
  }

  return [];
};

export const isSameFeeCategory = (a: string, b: string): boolean => {
  if (!a || !b) return false;
  const trimA = String(a).trim().toLowerCase();
  const trimB = String(b).trim().toLowerCase();
  if (trimA === trimB) return true;
  if (isPracticalFeeCategory(a) && isPracticalFeeCategory(b)) return true;
  return normalizeCategory(a).toLowerCase() === normalizeCategory(b).toLowerCase();
};

export const isRecurringSector = (category: string, student?: any): boolean => {
  if (!category) return false;
  if (isPracticalFeeCategory(category)) return true;
  const norm = String(category).trim().toLowerCase();
  if (
    RECURRING_SECTORS.some((s) => s.trim().toLowerCase() === norm) ||
    norm.includes("বেতন") ||
    norm.includes("উন্নয়ন") ||
    norm.includes("উন্নয়ন") ||
    norm.includes("হোস্টেল") ||
    norm.includes("ইন্টার্ন") ||
    norm.includes("intern")
  ) {
    return true;
  }
  if (student) {
    const stuFees = getStudentFeeStructureList(student);
    if (stuFees.some((s) => isSameFeeCategory(s.sectorName, category))) {
      return true;
    }
  }
  return false;
};

export interface SectorRecord {
  voucherNo: string;
  date: string;
  months: number;
  amount: number;
  waiver?: number; // আর্থিক মওকুফ
  note?: string;
}

export interface StudentDBItem {
  id: string;
  name: string;
  course: string;
  yearSemester?: string;
  currentYear: number;       // বর্ষ (১-৪)
  currentSemester: number;   // সেমিস্টার (১-৮)
  batch: string;
  regNo: string;
  session?: string;          // শিক্ষাবর্ষ (Academic Session)
  academicSession?: string;
  mobile?: string;
  phone?: string;
  serialNo?: string;
  recordType?: "permanent" | "temporary";
  totalContractFee: number;
  previousDue: number;       // বর্তমান অবশিষ্ট বকেয়া
  admissionDate?: string;    // ভর্তির তারিখ / সেশন শুরুর তারিখ
  lastPaidDate: string;      // সর্বশেষ জমার তারিখ (ভাউচার)
  isCleared: boolean;
  practicalFee?: number;
  feeDurationYears?: number;
  feeSectors?: any[];
  feeStructure?: any[];
  contractFees?: any[];
  contractDetails?: any;
  sectorContracts?: Record<string, number>;
  sectorBreakdown?: Record<string, number>; // ভর্তি ফর্মের ৪ বছরের চুক্তি ফি বিভাজন
  firstMonthDates?: Record<string, string>; // খাতভিত্তিক ১ম মাসের জমার তারিখ (লকড)
  lastPaymentDates?: Record<string, string>; // খাতভিত্তিক সর্বশেষ জমার তারিখ
  sectorHistory: Record<string, SectorRecord[]>;
}

export interface FeeRowItem {
  id: number;
  category: string;
  isRecurring: boolean;
  selectedDateType?: "first" | "last" | string;
  dateType?: "admission" | "lastPaid" | "first" | "last" | string;
  firstMonthDate?: string; // ১ম মাসের জমার তারিখ (১ম পেমেন্টে ম্যানুয়াল এন্ট্রিযোগ্য, সেভ হলে লকড)
  lastDate: string;
  currentDate: string;
  monthsCount: number;
  monthlyFee: number;
  runningDue: number;
  contractFee?: number; // চার বছরের চুক্তির অবশিষ্ট বকেয়া
  currentDue?: number;
  paidAmount: number;
  waiver?: number; // আর্থিক মওকুফ (Financial Waiver)
  extraSemesterFee?: number; // অতিরিক্ত সেমিস্টার ফি (TAB B)
  extraMonthsCount?: number; // অতিরিক্ত সেমিস্টারের মোট মাস (TAB B)
  extraMonthlyFee?: number; // অতিরিক্ত সেমিস্টারের প্রতি মাসের ফি (TAB B: headContractTotal / 48)
  note?: string;
  showCurrentDate?: boolean; // বর্তমান জমার তারিখ ফিল্ড লুকানো বা দেখানোর টগল
  extraMonthsPassed?: number; // ব্যাকওয়ার্ড কম্প্যাটিবিলিটি
  isRefDateUnlocked?: boolean; // অ্যাডমিন পাসওয়ার্ড দিয়ে 'সর্বশেষ জমার তারিখ' আনলক স্ট্যাটাস (ডিফল্ট: false / লকড)
  manualLastPaidDate?: string; // অ্যাডমিন ম্যানুয়াল এডিটকৃত সর্বশেষ জমার তারিখ
  manualFirstMonthDate?: string; // অ্যাডমিন ম্যানুয়াল এডিটকৃত ১ম মাসের জমার তারিখ
}

// ১. শিক্ষার্থীর ভর্তি ফরম থেকে খাতভিত্তিক ৪ বছরের চুক্তির টাকার হুবহু ম্যাপিং (কোনো হার্ডকোডেড ফলব্যাক ছাড়াই)
export const getSectorContractAmount = (student: any, categoryName: string): number => {
  if (!student || !categoryName) return 0;

  const isPractical = isPracticalFeeCategory(categoryName);

  // ১.০ সর্বোচ্চ অগ্রাধিকার: শিক্ষার্থীর ভর্তি ফরমের সংরক্ষিত feeStructure / contractFees / feeSectors
  const stuFeeStructure = getStudentFeeStructureList(student);
  if (stuFeeStructure.length > 0) {
    const foundSector = stuFeeStructure.find((s) => isSameFeeCategory(s.sectorName, categoryName));
    if (foundSector) {
      return Math.max(0, parseSafeNumber(foundSector.amount));
    }
    if (student.sectorBreakdown && typeof student.sectorBreakdown === "object") {
      for (const [k, v] of Object.entries(student.sectorBreakdown)) {
        if (isSameFeeCategory(k, categoryName)) {
          return Math.max(0, parseSafeNumber(v));
        }
      }
    }
    return 0;
  }

  // ১.১ সরাসরি অবজেক্ট চেক (sectorContracts বা sectorBreakdown)
  if (student.sectorContracts && typeof student.sectorContracts === "object") {
    for (const [k, v] of Object.entries(student.sectorContracts)) {
      const amt = parseSafeNumber(v);
      if (isSameFeeCategory(k, categoryName) && amt > 0) {
        return amt;
      }
    }
  }

  if (student.sectorBreakdown && typeof student.sectorBreakdown === "object" && Object.keys(student.sectorBreakdown).length > 0) {
    for (const [k, v] of Object.entries(student.sectorBreakdown)) {
      const amt = parseSafeNumber(v);
      if (isSameFeeCategory(k, categoryName) && amt > 0) {
        return amt;
      }
    }
  }

  // ১.২ প্রেক্টিক্যাল ফি বা contractDetails চেক
  if (isPractical) {
    const pFee = parseSafeNumber(student.practicalFee);
    if (pFee > 0) return pFee;
    if (student.contractDetails) {
      if (typeof student.contractDetails === "object" && !Array.isArray(student.contractDetails)) {
        for (const [k, v] of Object.entries(student.contractDetails)) {
          const amt = parseSafeNumber(v);
          if (isPracticalFeeCategory(k) && amt > 0) return amt;
        }
      } else if (Array.isArray(student.contractDetails)) {
        const found = student.contractDetails.find(
          (s: any) => isPracticalFeeCategory(s.sectorName || s.name || s.title || "") && parseSafeNumber(s.amount) > 0
        );
        if (found) return parseSafeNumber(found.amount);
      }
    }
  }

  // ১.৩ ব্রাউজারের ভর্তি ফর্ম কনফিগারেশন চেক (bimdt_student_contract_fees — প্রতি-শিক্ষার্থী ম্যাপ)
  try {
    const raw = localStorage.getItem("bimdt_student_contract_fees");
    if (raw) {
      const parsed = JSON.parse(raw);
      const sId = String(student.id || student.studentId || "").trim();
      if (parsed && !Array.isArray(parsed) && sId && parsed[sId]) {
        const stuMap = parsed[sId];
        if (Array.isArray(stuMap.feeStructure)) {
          const hit = stuMap.feeStructure.find((s: any) => isSameFeeCategory(s.sectorName || s.name || "", categoryName));
          if (hit) return Math.max(0, parseSafeNumber(hit.amount));
        }
        if (stuMap.sectorBreakdown && typeof stuMap.sectorBreakdown === "object") {
          for (const [k, v] of Object.entries(stuMap.sectorBreakdown)) {
            if (isSameFeeCategory(k, categoryName)) return Math.max(0, parseSafeNumber(v));
          }
        }
      }
    }
  } catch {}

  // ১.৪ স্টুডেন্টের সরাসরি প্রোপার্টি চেক
  if (categoryName.includes("মাসিক") && categoryName.includes("বেতন")) {
    const tAmt = parseSafeNumber(student.monthlyTuitionTotal || student.monthlyTuitionFee || student.tuitionFee);
    if (tAmt > 0) return tAmt;
  }
  if (categoryName.includes("উন্নয়ন") || categoryName.includes("উন্নয়ন")) {
    const dAmt = parseSafeNumber(student.developmentFee || student.unnayanFee);
    if (dAmt > 0) return dAmt;
  }
  if (categoryName.includes("হোস্টেল")) {
    const hAmt = parseSafeNumber(student.hostelFee);
    if (hAmt > 0) return hAmt;
  }

  // কোনো হার্ডকোডেড 72000/96000/204000 ফলব্যাক নয় — সংরক্ষিত চুক্তি না থাকলে ০ ফেরত
  return 0;
};

// ১.০.১ এডিট মোডে থাকা ভাউচারকে পূর্বের আদায়/মওকুফ হিসাব থেকে বাদ দেওয়ার ইউনিফাইড হেল্পার (Capture 06: ডাবল-কাউন্টিং প্রতিরোধ)
let ACTIVE_EDITING_VOUCHER_NO: string | null = null;

export const setActiveEditingVoucherNo = (vNo: string | null) => {
  const clean = String(vNo || "").trim();
  ACTIVE_EDITING_VOUCHER_NO = clean || null;
};

const buildExcludeVoucherSet = (excludeVoucherNo?: string | string[] | null): Set<string> => {
  const set = new Set<string>();
  const addVal = (val?: string | null) => {
    const clean = String(val || "").trim();
    if (!clean) return;
    set.add(clean);
    set.add(`${clean}-CF`);
  };
  if (Array.isArray(excludeVoucherNo)) {
    excludeVoucherNo.forEach(addVal);
  } else if (excludeVoucherNo !== undefined) {
    addVal(excludeVoucherNo);
  } else if (ACTIVE_EDITING_VOUCHER_NO) {
    addVal(ACTIVE_EDITING_VOUCHER_NO);
  }
  return set;
};

const isExcludedVoucherRef = (candidate: any, excludeSet: Set<string>): boolean => {
  if (excludeSet.size === 0) return false;
  const clean = String(candidate || "").trim();
  if (!clean) return false;
  return excludeSet.has(clean);
};

// ১.১ রিকারিং খাতের ৪ বছরের চুক্তির অবশিষ্ট বকেয়া (১০০% ডিটারমিনিস্টিক: ভর্তি চুক্তির মূল অঙ্ক - সংরক্ষিত ভাউচার/হিস্ট্রিতে পূর্বের আদায় ও মওকুফ)
export const getSectorRemainingContractBalance = (
  student: any,
  categoryName: string,
  excludeVoucherNo?: string | string[] | null
): number => {
  if (!student || !categoryName) return 0;
  const sId = String(student.id || student.studentId || "").trim();
  const excludeSet = buildExcludeVoucherSet(excludeVoucherNo);

  // ১. ভর্তি ফরম থেকে খাতটির নির্ভুল ৪ বছরের চুক্তির মূল অঙ্ক
  const headContractAmount = Math.max(0, parseSafeNumber(getSectorContractAmount(student, categoryName)));
  if (headContractAmount <= 0) return 0;

  // ২. শিক্ষার্থীর sectorHistory থেকে পূর্বের আদায় + মওকুফ (এডিট করা ভাউচার ও ডিলিটেড রেকর্ড বাদে)
  let historyPaidSum = 0;
  if (student.sectorHistory && typeof student.sectorHistory === "object") {
    for (const [secKey, recs] of Object.entries(student.sectorHistory)) {
      if (isSameFeeCategory(secKey, categoryName) && Array.isArray(recs)) {
        recs.forEach((rec: any) => {
          if (!rec || rec.isDeleted) return;
          if (isExcludedVoucherRef(rec.voucherNo, excludeSet)) return;
          historyPaidSum += Math.max(0, parseSafeNumber(rec.amount)) + Math.max(0, parseSafeNumber(rec.waiver));
        });
      }
    }
  }

  // ৩. সংরক্ষিত ভাউচার হিস্ট্রি থেকে পূর্বের আদায় + মওকুফ (গ্লোবাল মেমোরি + localStorage — ডিলিটেড ও এডিট করা ভাউচার বাদে)
  let voucherPaidForSector = 0;
  try {
    const cleanTarget = sId.toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
    if (cleanTarget) {
      const seenVoucherKeys = new Set<string>();
      const allVouchers: any[] = [];
      const memV = loadPermanentData<any[]>(PERMANENT_KEYS.FEE_VOUCHERS, []);
      if (Array.isArray(memV)) allVouchers.push(...memV);
      for (const vKey of ["bimdt_student_fee_vouchers", "bimdt_income_vouchers"]) {
        const vRaw = localStorage.getItem(vKey);
        if (vRaw) {
          const vList = JSON.parse(vRaw);
          if (Array.isArray(vList)) allVouchers.push(...vList);
        }
      }
      allVouchers.forEach((v: any) => {
        if (!v || v.isDeleted) return;
        const vNo = String(v.voucherNo || "").trim();
        const vId = String(v.id || "").trim();
        if (isExcludedVoucherRef(vNo, excludeSet) || isExcludedVoucherRef(vId, excludeSet)) return;
        const vUnique = (vNo || vId).toUpperCase();
        if (vUnique && seenVoucherKeys.has(vUnique)) return;
        if (vUnique) seenVoucherKeys.add(vUnique);
        const vClean = String(v.studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
        if (vClean === cleanTarget) {
          if (v.paymentMode === "extra_semester") {
            if (v.carryForwardSettlements && typeof v.carryForwardSettlements === "object") {
              for (const [sKey, settledAmt] of Object.entries(v.carryForwardSettlements)) {
                if (isSameFeeCategory(sKey, categoryName)) {
                  voucherPaidForSector += Math.max(0, parseSafeNumber(settledAmt));
                }
              }
            }
            return;
          }
          const items = Array.isArray(v.rows) ? v.rows : (Array.isArray(v.sectors) ? v.sectors : []);
          items.forEach((r: any) => {
            if (r.isExtraSemester) return;
            const rCat = r.category || r.sectorName || "";
            if (isSameFeeCategory(rCat, categoryName) && (r.isRecurring || isRecurringSector(rCat, student))) {
              voucherPaidForSector +=
                Math.max(0, parseSafeNumber(r.paidAmount ?? r.amount)) +
                Math.max(0, parseSafeNumber(r.waiver));
            }
          });
        }
      });
    }
  } catch {}

  const previousPaidForThisHead = Math.max(historyPaidSum, voucherPaidForSector);
  return Math.max(0, headContractAmount - previousPaidForThisHead);
};

// ১.২ রিকারিং খাতের ৪ বছরের চুক্তির অবশিষ্ট বকেয়া পারসিস্ট করার ফাংশন
export const persistSectorRemainingContractBalance = (studentId: string, categoryName: string, newBalance: number) => {
  if (!studentId) return;
  const sId = String(studentId).trim();
  const safeBalance = Math.max(0, Number(newBalance) || 0);

  try {
    localStorage.setItem(`bimdt_contract_balance_${sId}_${categoryName}`, safeBalance.toString());

    const allBalancesRaw = localStorage.getItem("bimdt_student_contract_balances");
    const allBalances = allBalancesRaw ? JSON.parse(allBalancesRaw) : {};
    if (!allBalances[sId]) allBalances[sId] = {};
    allBalances[sId][categoryName] = safeBalance;
    localStorage.setItem("bimdt_student_contract_balances", JSON.stringify(allBalances));
  } catch (err) {
    console.error("Error saving contract balance:", err);
  }
};

// ১. ইংরেজি তারিখকে বাংলায় সুন্দরভাবে প্রদর্শন করার ফাংশন (যেমন: ১৫/০৪/২০২৬)
export const formatToBanglaDate = (dateStr: string) => {
  if (!dateStr) return "তারিখ নেই";
  try {
    const clean = String(dateStr).trim();
    const bnNums: { [key: string]: string } = {
      "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
      "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯"
    };

    // যদি সরাসরি YYYY-MM-DD ফরম্যাটে থাকে
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      const [year, month, day] = clean.split("-");
      const engDate = `${day}/${month}/${year}`;
      return engDate.replace(/[0-9]/g, (w) => bnNums[w] || w);
    }

    // যদি সরাসরি DD/MM/YYYY ফরম্যাটে থাকে
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(clean)) {
      return clean.replace(/[0-9]/g, (w) => bnNums[w] || w);
    }

    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    
    // সংখ্যা বাংলায় রূপান্তর
    const engDate = `${day}/${month}/${year}`;
    return engDate.replace(/[0-9]/g, (w) => bnNums[w] || w);
  } catch {
    return dateStr;
  }
};

// ১.৭ তারিখকে কঠোরভাবে "dd-mm-yyyy" (যেমন: 01-09-2026) ফরম্যাটে রূপান্তর
export const formatStrictDDMMYYYY = (dateStr?: string): string => {
  if (!dateStr) return "";
  try {
    const clean = String(dateStr).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      const [year, month, day] = clean.split("-");
      return `${day.padStart(2, "0")}-${month.padStart(2, "0")}-${year}`;
    }
    if (/^\d{2}-\d{2}-\d{4}$/.test(clean)) {
      return clean;
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(clean)) {
      const [day, month, year] = clean.split("/");
      return `${day.padStart(2, "0")}-${month.padStart(2, "0")}-${year}`;
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}-${month}-${year}`;
    }
    return dateStr;
  } catch {
    return dateStr || "";
  }
};

export const toISODateString = (dateStr?: string): string => {
  if (!dateStr) return new Date().toISOString().split("T")[0];
  try {
    const clean = String(dateStr).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
    if (/^\d{2}-\d{2}-\d{4}$/.test(clean)) {
      const [d, m, y] = clean.split("-");
      return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(clean)) {
      const [d, m, y] = clean.split("/");
      return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split("T")[0];
    }
    return new Date().toISOString().split("T")[0];
  } catch {
    return new Date().toISOString().split("T")[0];
  }
};

// ১.৮ তারিখকে DD/MM/YYYY ফরম্যাটে রূপান্তর (ব্যাকওয়ার্ড কম্প্যাটিবিলিটি)
export const formatDDMMYYYY = (dateStr?: string): string => {
  if (!dateStr) return "";
  return formatStrictDDMMYYYY(dateStr);
};

// ১.৮.১ বাংলা/ইংরেজি তারিখ থেকে টাইমজোন-মুক্ত (year, month) বের করার হেল্পার (দিন উপেক্ষিত)
export const getYearMonthFromDateStr = (dateStr?: string): { year: number; month: number } | null => {
  if (!dateStr) return null;
  const bnToEn: Record<string, string> = {
    "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
    "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9"
  };
  const clean = String(dateStr).trim().replace(/[০-৯]/g, (d) => bnToEn[d] || d);
  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return { year: parseInt(isoMatch[1], 10), month: parseInt(isoMatch[2], 10) };
  }
  const dmyMatch = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmyMatch) {
    return { year: parseInt(dmyMatch[3], 10), month: parseInt(dmyMatch[2], 10) };
  }
  const d = new Date(clean);
  if (!isNaN(d.getTime())) {
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
  }
  return null;
};

// ১.৮.২ দিন বাদে строго মাস-ভিত্তিক ব্যবধান (totalMonths = Math.max(0, (currentYear - refYear) * 12 + (currentMonth - refMonth)))
export const calculateStrictMonthDiff = (startStr?: string, endStr?: string): number => {
  const s = getYearMonthFromDateStr(startStr);
  const e = getYearMonthFromDateStr(endStr);
  if (!s || !e) return 0;
  const diff = (e.year - s.year) * 12 + (e.month - s.month);
  return Math.max(0, diff);
};

// ১.৮.২.১ নির্ধারিত তারিখে বছর যোগ করার টাইমজোন-মুক্ত হেল্পার (৪ বছরের চুক্তির মেয়াদ নির্ণয় - Capture 02_3)
export const addYearsToISODate = (dateStr?: string, years = 4): string => {
  if (!dateStr) return "";
  const bnToEn: Record<string, string> = {
    "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
    "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9"
  };
  const clean = String(dateStr).trim().replace(/[০-৯]/g, (d) => bnToEn[d] || d);
  let y = 0;
  let m = 0;
  let d = 0;
  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const dmyMatch = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (isoMatch) {
    y = parseInt(isoMatch[1], 10);
    m = parseInt(isoMatch[2], 10);
    d = parseInt(isoMatch[3], 10);
  } else if (dmyMatch) {
    d = parseInt(dmyMatch[1], 10);
    m = parseInt(dmyMatch[2], 10);
    y = parseInt(dmyMatch[3], 10);
  } else {
    const parsed = new Date(clean);
    if (isNaN(parsed.getTime())) return "";
    y = parsed.getUTCFullYear();
    m = parsed.getUTCMonth() + 1;
    d = parsed.getUTCDate();
  }
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return "";
  const targetYear = y + years;
  const maxDayInMonth = new Date(Date.UTC(targetYear, m, 0)).getUTCDate();
  const clampedDay = Math.min(d, maxDayInMonth);
  return `${targetYear}-${String(m).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;
};

// ১.৮.২.২ টাইমজোন-মুক্ত ISO তারিখ তুলনা (-1: a<b, 0: a==b, 1: a>b)
export const compareISODates = (dateA?: string, dateB?: string): number => {
  if (!dateA || !dateB) return NaN;
  const isoA = toISODateString(dateA);
  const isoB = toISODateString(dateB);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoA) || !/^\d{4}-\d{2}-\d{2}$/.test(isoB)) return NaN;
  if (isoA < isoB) return -1;
  if (isoA > isoB) return 1;
  return 0;
};

// ১.৮.৩ শিক্ষার্থীর নির্দিষ্ট রিকারিং খাতের ১ম মাসের জমার তারিখ ও লক স্ট্যাটাস বের করা
export const getSectorFirstMonthDate = (student: any, categoryName: string): { date: string; isLocked: boolean } => {
  const fallbackDate = student?.admissionDate || student?.purchaseDate || "2026-01-01";
  if (!student) return { date: fallbackDate, isLocked: false };
  const cleanId = String(student.id || student.studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
  const norm = normalizeCategory(categoryName);

  // ১. স্টুডেন্ট অবজেক্টে সংরক্ষিত firstMonthDates ম্যাপ চেক
  if (student.firstMonthDates && typeof student.firstMonthDates === "object") {
    for (const [secKey, dt] of Object.entries(student.firstMonthDates)) {
      if ((secKey === categoryName || isSameFeeCategory(secKey, categoryName) || normalizeCategory(secKey) === norm) && dt) {
        return { date: String(dt), isLocked: true };
      }
    }
  }

  // ২. লোকাল স্টোরেজে পারসিস্টেড bimdt_first_month_dates_${cleanId} ম্যাপ চেক
  if (cleanId) {
    try {
      const rawMap = localStorage.getItem(`bimdt_first_month_dates_${cleanId}`);
      if (rawMap) {
        const parsedMap = JSON.parse(rawMap);
        if (parsedMap && typeof parsedMap === "object") {
          for (const [secKey, dt] of Object.entries(parsedMap)) {
            if ((secKey === categoryName || isSameFeeCategory(secKey, categoryName) || normalizeCategory(secKey) === norm) && dt) {
              return { date: String(dt), isLocked: true };
            }
          }
        }
      }
    } catch {}
  }

  // ৩. পূর্বে ভাউচারে কোনো পেমেন্ট থাকলে ১ম মাসের তারিখ লক করা
  const hasPrior = hasPreviousPaymentForSector(student, categoryName);
  if (hasPrior) {
    // ভাউচার হিস্ট্রিতে কোনো প্রথম মাসের তারিখ সংরক্ষিত থাকলে সেটি নেওয়া
    try {
      const allVouchers: any[] = [];
      const memV = loadPermanentData<any[]>(PERMANENT_KEYS.FEE_VOUCHERS, []);
      if (Array.isArray(memV)) allVouchers.push(...memV);
      for (const vKey of ["bimdt_income_vouchers", "bimdt_student_fee_vouchers"]) {
        const raw = localStorage.getItem(vKey);
        if (raw) {
          const vList = JSON.parse(raw);
          if (Array.isArray(vList)) allVouchers.push(...vList);
        }
      }
      const matchedFirstDates: string[] = [];
      allVouchers.forEach((v: any) => {
        const vId = String(v.studentId || v.id || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
        if (vId === cleanId) {
          const rows = v.rows || v.sectors || [];
          if (Array.isArray(rows)) {
            rows.forEach((r: any) => {
              const rCat = r.category || r.sectorName || "";
              if (isSameFeeCategory(rCat, categoryName) && (parseSafeNumber(r.paidAmount ?? r.amount) > 0 || parseSafeNumber(r.waiver) > 0)) {
                const candidate = r.firstMonthDate || (r.selectedDateType === "first" ? r.lastDate : "");
                if (candidate) matchedFirstDates.push(String(candidate));
              }
            });
          }
        }
      });
      if (matchedFirstDates.length > 0) {
        return { date: matchedFirstDates[matchedFirstDates.length - 1], isLocked: true };
      }
    } catch {}
    return { date: fallbackDate, isLocked: true };
  }

  return { date: fallbackDate, isLocked: false };
};

// ২. শিক্ষার্থীর নির্দিষ্ট খাতে পূর্বে টাকা জমা হয়েছে কি না তা যাচাই করার ফাংশন
export const hasPreviousPaymentForSector = (student: any, category: string): boolean => {
  if (!student) return false;
  const cleanId = String(student.id || student.studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
  const norm = normalizeCategory(category);

  // ১. lastPaymentDates ম্যাপ চেক
  if (student.lastPaymentDates && typeof student.lastPaymentDates === "object") {
    if (student.lastPaymentDates[category] || student.lastPaymentDates[norm]) return true;
    for (const [secKey, dt] of Object.entries(student.lastPaymentDates)) {
      if ((secKey === category || isSameFeeCategory(secKey, category) || normalizeCategory(secKey) === norm) && dt) return true;
    }
  }

  // ২. লোকাল স্টোরেজে ডেডিকেটেড পারসিস্টেন্ট ম্যাপ চেক
  if (cleanId) {
    try {
      const rawMap = localStorage.getItem(`bimdt_last_payment_dates_${cleanId}`);
      if (rawMap) {
        const parsedMap = JSON.parse(rawMap);
        if (parsedMap && typeof parsedMap === "object") {
          for (const [secKey, dt] of Object.entries(parsedMap)) {
            if ((secKey === category || isSameFeeCategory(secKey, category) || normalizeCategory(secKey) === norm) && dt) return true;
          }
        }
      }
    } catch {}
  }

  // ৩. sectorHistory চেক
  if (student.sectorHistory && typeof student.sectorHistory === "object") {
    const list = student.sectorHistory[category] || student.sectorHistory[norm];
    if (Array.isArray(list) && list.some((r: any) => parseSafeNumber(r.amount) > 0 || parseSafeNumber(r.waiver) > 0)) {
      return true;
    }
    for (const [secKey, recs] of Object.entries(student.sectorHistory)) {
      if ((secKey === category || isSameFeeCategory(secKey, category) || normalizeCategory(secKey) === norm) && Array.isArray(recs)) {
        if (recs.some((r: any) => parseSafeNumber(r.amount) > 0 || parseSafeNumber(r.waiver) > 0)) {
          return true;
        }
      }
    }
  }

  // ৪. sectorPaid চেক
  if (student.sectorPaid && typeof student.sectorPaid === "object") {
    if (parseSafeNumber(student.sectorPaid[category] || student.sectorPaid[norm] || 0) > 0) {
      return true;
    }
  }

  // ৫. গ্লোবাল মেমোরি ও লোকাল স্টোরেজে থাকা ভাউচার থেকে যাচাই
  if (cleanId) {
    try {
      const allVouchers: any[] = [];
      const memV = loadPermanentData<any[]>(PERMANENT_KEYS.FEE_VOUCHERS, []);
      if (Array.isArray(memV)) allVouchers.push(...memV);
      const voucherKeys = ["bimdt_income_vouchers", "bimdt_student_fee_vouchers", "income_vouchers", "bimdt_invoices"];
      for (const vKey of voucherKeys) {
        const raw = localStorage.getItem(vKey);
        if (!raw) continue;
        const vList = JSON.parse(raw);
        if (Array.isArray(vList)) allVouchers.push(...vList);
      }

      for (const v of allVouchers) {
        if (v.paymentMode === "extra_semester") continue;
        const vStudentId = String(v.studentId || v.id || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
        if (vStudentId === cleanId) {
          const rows = v.rows || v.items || v.sectors || v.feeRows || [];
          if (Array.isArray(rows)) {
            const hasPaid = rows.some((r: any) => {
              if (r.isExtraSemester) return false;
              const rCat = r.category || r.sectorName || r.sector || r.head || "";
              return (isSameFeeCategory(rCat, category) || normalizeCategory(rCat) === norm) &&
                     (parseSafeNumber(r.paidAmount ?? r.amount ?? 0) > 0 || parseSafeNumber(r.waiver ?? 0) > 0);
            });
            if (hasPaid) return true;
          }
        }
      }
    } catch {}
  }

  return false;
};

// পূর্বের কোডের সাথে সামঞ্জস্য রাখার জন্য অ্যালিয়াস
export const hasSectorPaymentHistory = hasPreviousPaymentForSector;

// ১.৯ নির্দিষ্ট খাতের সর্বশেষ পরিশোধিত তারিখ বের করার ফাংশন (পূর্ববর্তী ভাউচারের 'বর্তমান জমার তারিখ' স্বয়ংক্রিয়ভাবে পরবর্তী 'সর্বশেষ জমার তারিখ' হয়)
export const getSectorLastPaidDate = (student: any, categoryName: string): string => {
  if (!student) return "2026-01-01";
  const admissionDate = student.admissionDate || student.purchaseDate || student.createdAt || "2026-01-01";
  const cleanId = String(student.id || student.studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
  const norm = normalizeCategory(categoryName);

  // ১. গ্লোবাল মেমোরি ও লোকাল স্টোরেজের ভাউচার ডাটাবেজ থেকে সবচেয়ে সাম্প্রতিক পেমেন্ট (row.currentDate বা v.date) অনুসন্ধান
  if (cleanId) {
    try {
      const allVouchers: any[] = [];
      const memV = loadPermanentData<any[]>(PERMANENT_KEYS.FEE_VOUCHERS, []);
      if (Array.isArray(memV)) allVouchers.push(...memV);
      const voucherKeys = ["bimdt_income_vouchers", "bimdt_student_fee_vouchers", "income_vouchers", "bimdt_invoices"];
      for (const vKey of voucherKeys) {
        const raw = localStorage.getItem(vKey);
        if (!raw) continue;
        const vList = JSON.parse(raw);
        if (Array.isArray(vList)) allVouchers.push(...vList);
      }

      let latestFoundDate: string | null = null;
      let latestScore = -1;

      for (const v of allVouchers) {
        if (!v || v.isDeleted || v.paymentMode === "extra_semester") continue;
        const vStudentId = String(v.studentId || v.id || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
        if (vStudentId === cleanId) {
          const rows = v.rows || v.items || v.sectors || v.feeRows || [];
          if (Array.isArray(rows)) {
            const matchedRow = rows.find((r: any) => {
              if (r.isExtraSemester) return false;
              const rCat = r.category || r.sectorName || r.sector || r.head || "";
              return isSameFeeCategory(rCat, categoryName) || normalizeCategory(rCat) === norm;
            });

            if (matchedRow && (parseSafeNumber(matchedRow.paidAmount ?? matchedRow.amount ?? 0) > 0 || parseSafeNumber(matchedRow.waiver ?? 0) > 0)) {
              const candidateDate = matchedRow.currentDate || matchedRow.depositDate || v.currentPayDate || v.depositDate || v.date || v.paymentDate;
              if (candidateDate) {
                const iso = toISODateString(String(candidateDate));
                const createdTs = v.createdAt ? new Date(v.createdAt).getTime() : 0;
                const dateTs = new Date(iso).getTime();
                const score = Math.max(Number.isFinite(dateTs) ? dateTs : 0, Number.isFinite(createdTs) ? createdTs : 0);
                if (score >= latestScore) {
                  latestScore = score;
                  latestFoundDate = iso;
                }
              }
            }
          }
        }
      }

      if (latestFoundDate) return latestFoundDate;
    } catch (err) {
      console.error("Error checking voucher history:", err);
    }
  }

  // ২. শিক্ষার্থীর অবজেক্টে lastPaymentDates চেক
  if (student.lastPaymentDates && typeof student.lastPaymentDates === "object") {
    for (const [secKey, dt] of Object.entries(student.lastPaymentDates)) {
      if ((secKey === categoryName || isSameFeeCategory(secKey, categoryName) || normalizeCategory(secKey) === norm) && dt) {
        return String(dt);
      }
    }
  }

  // ৩. লোকাল স্টোরেজে ডেডিকেটেড পারসিস্টেন্ট ম্যাপ চেক
  if (cleanId) {
    try {
      const rawMap = localStorage.getItem(`bimdt_last_payment_dates_${cleanId}`);
      if (rawMap) {
        const parsedMap = JSON.parse(rawMap);
        if (parsedMap && typeof parsedMap === "object") {
          for (const [secKey, dt] of Object.entries(parsedMap)) {
            if ((secKey === categoryName || isSameFeeCategory(secKey, categoryName) || normalizeCategory(secKey) === norm) && dt) {
              return String(dt);
            }
          }
        }
      }
    } catch {}
  }

  // ৪. শিক্ষার্থীর sectorHistory চেক
  if (student.sectorHistory && typeof student.sectorHistory === "object") {
    for (const [secKey, recs] of Object.entries(student.sectorHistory)) {
      if ((secKey === categoryName || isSameFeeCategory(secKey, categoryName) || normalizeCategory(secKey) === norm) && Array.isArray(recs) && recs.length > 0) {
        const valid = recs.filter((r: any) => r && r.date && (parseSafeNumber(r.amount) > 0 || parseSafeNumber(r.waiver) > 0));
        if (valid.length > 0) {
          const sorted = [...valid].sort((a, b) => new Date(toISODateString(b.date)).getTime() - new Date(toISODateString(a.date)).getTime());
          if (sorted[0]?.date) return toISODateString(sorted[0].date);
        }
      }
    }
  }

  // ৫. যদি শিক্ষার্থীর student.lastPaidDate থাকে এবং তা পুরানো হার্ডকোডেড তারিখ না হয়
  if (student.lastPaidDate && student.lastPaidDate !== "2026-04-15" && student.lastPaidDate !== "15/04/2026") {
    return student.lastPaidDate;
  }

  // ৬. কোনো পূর্ববর্তী জমার হিস্ট্রি না থাকলে: সরাসরি ভর্তির তারিখে ফলব্যাক করবে
  return admissionDate;
};

// ১.১০ শিক্ষার্থীর রিকারিং খাতসমূহে এ যাবৎ মোট পরিশোধিত (ও মওকুফকৃত) টাকার সমষ্টি বের করার ফাংশন (এডিট করা ও ডিলিটেড ভাউচার বাদে)
export const getStudentHistoricalRecurringPaid = (
  student: any,
  excludeVoucherNo?: string | string[] | null
): number => {
  if (!student) return 0;
  const rawId = String(student.id || student.studentId || "").trim().toLowerCase();
  const cleanId = rawId.replace(/[^a-zA-Z0-9]/g, "");
  if (!cleanId) return 0;
  const excludeSet = buildExcludeVoucherSet(excludeVoucherNo);

  // ক) গ্লোবাল মেমোরি ও লোকাল স্টোরেজে সংরক্ষিত আয় ভাউচারগুলো থেকে রিকারিং আদায় ও মওকুফ যোগ করা
  let voucherRecurringPaid = 0;
  try {
    const seenVoucherIds = new Set<string>();
    const allVouchers: any[] = [];
    const memV = loadPermanentData<any[]>(PERMANENT_KEYS.FEE_VOUCHERS, []);
    if (Array.isArray(memV)) allVouchers.push(...memV);
    for (const vKey of ["bimdt_student_fee_vouchers", "bimdt_income_vouchers"]) {
      const raw = localStorage.getItem(vKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) allVouchers.push(...parsed);
      }
    }
    allVouchers.forEach((v: any) => {
      if (!v || v.isDeleted) return;
      const vNo = String(v.voucherNo || "").trim();
      const vId = String(v.id || "").trim();
      if (isExcludedVoucherRef(vNo, excludeSet) || isExcludedVoucherRef(vId, excludeSet)) return;
      const vKey = vNo || vId;
      if (vKey && seenVoucherIds.has(vKey)) return;
      if (vKey) seenVoucherIds.add(vKey);
      const vRawId = String(v.studentId || "").trim().toLowerCase();
      const vCleanId = vRawId.replace(/[^a-zA-Z0-9]/g, "");
      if (vCleanId === cleanId) {
        if (v.paymentMode === "extra_semester") {
          if (v.carryForwardSettlements && typeof v.carryForwardSettlements === "object") {
            for (const amt of Object.values(v.carryForwardSettlements)) {
              voucherRecurringPaid += Math.max(0, parseSafeNumber(amt));
            }
          }
          return;
        }
        const items = Array.isArray(v.sectors) ? v.sectors : (Array.isArray(v.rows) ? v.rows : []);
        items.forEach((item: any) => {
          if (item.isExtraSemester) return;
          const cat = item.category || item.sectorName || "";
          if (item.isRecurring || isRecurringSector(cat, student)) {
            voucherRecurringPaid += (parseSafeNumber(item.paidAmount ?? item.amount) || 0) + (parseSafeNumber(item.waiver) || 0);
          }
        });
      }
    });
  } catch (e) {
    console.error("Error reading vouchers for recurring paid:", e);
  }

  // খ) শিক্ষার্থীর নিজস্ব sectorHistory থেকে রিকারিং আদায় ও মওকুফ যোগ করা (এডিট করা ও ডিলিটেড রেকর্ড বাদে)
  let historyRecurringPaid = 0;
  if (student.sectorHistory && typeof student.sectorHistory === "object") {
    for (const [secKey, records] of Object.entries(student.sectorHistory)) {
      if (isRecurringSector(secKey, student) && Array.isArray(records)) {
        records.forEach((rec: any) => {
          if (!rec || rec.isDeleted) return;
          if (isExcludedVoucherRef(rec.voucherNo, excludeSet)) return;
          historyRecurringPaid += (Number(rec.amount) || 0) + (Number(rec.waiver) || 0);
        });
      }
    }
  }

  // গ) এডিট মোডে থাকলে পুরনো আন-এক্সক্লুডেড sectorPaid ফলব্যাক বাদ দিতে হবে
  if (excludeSet.size > 0) {
    return Math.max(voucherRecurringPaid, historyRecurringPaid);
  }

  let sectorPaidAmount = 0;
  if (student.sectorPaid && typeof student.sectorPaid === "object") {
    for (const [secKey, amt] of Object.entries(student.sectorPaid)) {
      if (isRecurringSector(secKey, student)) {
        sectorPaidAmount += Number(amt || 0);
      }
    }
  }

  // ডুপ্লিকেট এড়াতে সর্বোচ্চ হিস্ট্রি নেওয়া
  const totalPaid = Math.max(voucherRecurringPaid, historyRecurringPaid, sectorPaidAmount);
  return totalPaid;
};

// ১.১১ শিক্ষার্থীর ৪ বছরের সকল রিকারিং খাতের অপরিশোধিত অবশিষ্ট বকেয়ার মোট সমষ্টি (অতিরিক্ত সেমিস্টার ফি TAB B - পূর্বের বকেয়া)
export const getStudentTotalRemainingContractDue = (student: any): number => {
  if (!student) return 0;
  const stuFees = getStudentFeeStructureList(student);
  if (stuFees.length > 0) {
    return stuFees.reduce((sum, s) => {
      if (!isRecurringSector(s.sectorName, student)) return sum;
      return sum + Math.max(0, getSectorRemainingContractBalance(student, s.sectorName));
    }, 0);
  }
  const sectorsSum = RECURRING_SECTORS.reduce(
    (sum, secName) => sum + Math.max(0, getSectorRemainingContractBalance(student, secName)),
    0
  );
  if (sectorsSum > 0) return sectorsSum;
  const totalContract = Math.max(0, parseSafeNumber(student.totalContractFee || student.totalFee || 0));
  if (totalContract > 0) {
    return Math.max(0, totalContract - getStudentHistoricalRecurringPaid(student));
  }
  return 0;
};

// ১.১২ অতিরিক্ত সেমিস্টার ফি ট্যাবের জন্য ৪ বছরের চুক্তি হতে স্বয়ংক্রিয় "সর্বশেষ জমার তারিখ" সিঙ্ক হেল্পার (Capture 75)
export const getExtraSemesterSyncedLastPaidDate = (
  student: any,
  categoryName: string,
  fallbackFirstMonth?: string
): { date: string; source: "last_payment" | "first_month" | "other_unpaid_head" | "none"; hasUnpaidDue: boolean } => {
  if (!student || !String(student.id || student.studentId || "").trim()) {
    return { date: "", source: "none", hasUnpaidDue: false };
  }

  const headDue = Math.max(0, getSectorRemainingContractBalance(student, categoryName));
  const totalUnpaidDue = Math.max(0, getStudentTotalRemainingContractDue(student));

  // ১. নির্বাচিত খাতে বকেয়া থাকলে সরাসরি ওই খাতের ৪ বছরের সর্বশেষ জমার তারিখ (বা না থাকলে লকড ১ম মাসের জমার তারিখ)
  if (headDue > 0) {
    if (hasPreviousPaymentForSector(student, categoryName)) {
      return {
        date: getSectorLastPaidDate(student, categoryName),
        source: "last_payment",
        hasUnpaidDue: true
      };
    }
    const firstInfo = getSectorFirstMonthDate(student, categoryName);
    return {
      date: firstInfo.isLocked ? firstInfo.date : (fallbackFirstMonth || firstInfo.date),
      source: "first_month",
      hasUnpaidDue: true
    };
  }

  // ২. নির্বাচিত খাত পরিশোধিত হলেও ৪ বছরের অন্য কোনো খাতে বকেয়া থাকলে তার সর্বশেষ জমার তারিখ সিঙ্ক
  if (totalUnpaidDue > 0) {
    const stuFees = getStudentFeeStructureList(student);
    const candidateHeads = stuFees.length > 0
      ? stuFees.filter((s) => isRecurringSector(s.sectorName, student)).map((s) => s.sectorName)
      : RECURRING_SECTORS;

    let latestDate = "";
    let latestTs = -1;

    candidateHeads.forEach((head) => {
      if (getSectorRemainingContractBalance(student, head) > 0) {
        const dt = hasPreviousPaymentForSector(student, head)
          ? getSectorLastPaidDate(student, head)
          : getSectorFirstMonthDate(student, head).date;
        if (dt) {
          const iso = toISODateString(dt);
          const ts = new Date(iso).getTime();
          if (Number.isFinite(ts) && ts >= latestTs) {
            latestTs = ts;
            latestDate = iso;
          }
        }
      }
    });

    if (latestDate) {
      return { date: latestDate, source: "other_unpaid_head", hasUnpaidDue: true };
    }
  }

  // ৩. কোনো ৪-বছর বকেয়া অবশিষ্ট না থাকলেও সর্বশেষ জমার ইতিহাস থাকলে তা প্রদর্শন
  if (hasPreviousPaymentForSector(student, categoryName)) {
    return {
      date: getSectorLastPaidDate(student, categoryName),
      source: "last_payment",
      hasUnpaidDue: false
    };
  }
  const fallbackFirst = getSectorFirstMonthDate(student, categoryName);
  return {
    date: fallbackFirst.isLocked ? fallbackFirst.date : (fallbackFirstMonth || fallbackFirst.date),
    source: "first_month",
    hasUnpaidDue: false
  };
};

// ২. LOCKED_DUAL_FEE_ENGINE_V2: চলতি বকেয়া ও বর্তমান বকেয়া গণনার ডিটারমিনিস্টিক ফাংশন (Capture 05_3)
export const calculateRowDues = (row: any, student: any) => {
  const paidNow = Math.max(0, parseSafeNumber(row.paidAmount));
  const waiverNow = Math.max(0, parseSafeNumber(row.waiver ?? row.financialWaiver ?? 0));

  // চার বছরের চুক্তির পূর্ববর্তী অবশিষ্ট বকেয়া (headContractTotal - previousPaidTotal - previousWaiverTotal)
  const liveRemaining = getSectorRemainingContractBalance(student, row.category);
  const previousRemainingContract =
    liveRemaining > 0 || getSectorContractAmount(student, row.category) > 0
      ? liveRemaining
      : Math.max(0, parseSafeNumber(row.contractFee));

  const totalMonths = Math.max(0, parseSafeNumber(row.monthsCount));
  const monthlyRate = Math.max(0, parseSafeNumber(row.monthlyFee));

  // চলতি বকেয়া টাকা = totalMonths * monthlyFee
  const currentPeriodDue = Math.round(totalMonths * monthlyRate);

  // চার বছরের চুক্তির অবশিষ্ট বকেয়া ও বর্তমান বকেয়া = Math.max(0, previousRemainingContract - paidNow - waiverNow)
  const syncedRemainingBalance = Math.max(0, previousRemainingContract - paidNow - waiverNow);

  return {
    runningDue: currentPeriodDue,
    currentDue: syncedRemainingBalance,
    contractBalance: previousRemainingContract,
    syncedRemainingBalance
  };
};

export interface SectorLedgerData {
  sectorName: string;
  contractAmount: number;
  totalCollected: number;
  totalWaiver?: number;
  remainingDue: number;
  records: Array<{
    voucherNo: string;
    date: string;
    description: string;
    amount: number;
    waiver?: number;
  }>;
}

// ৪টি রিকারিং খাতের হিস্ট্রি ও লেজার তথ্য পাওয়ার মূল ফাংশন (কোনো হার্ডকোডেড ফলব্যাক ছাড়া)
export const getSectorHistoryForStudent = (student: any): SectorLedgerData[] => {
  const emptySectors: SectorLedgerData[] = RECURRING_SECTORS.map((name) => ({
    sectorName: name,
    contractAmount: 0,
    totalCollected: 0,
    totalWaiver: 0,
    remainingDue: 0,
    records: []
  }));

  if (!student || !student.id || student.name === "শিক্ষার্থী পাওয়া যায়নি") {
    return emptySectors;
  }

  const targetCleanId = String(student.id || student.studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");

  const stuFeeList = getStudentFeeStructureList(student);
  const sectorsConfig: Array<{ name: string; aliases: (cat: string) => boolean }> =
    stuFeeList.length > 0
      ? stuFeeList.map((sec) => ({
          name: sec.sectorName,
          aliases: (cat: string) => isSameFeeCategory(cat, sec.sectorName)
        }))
      : [
          {
            name: "মাসিক বেতন",
            aliases: (cat: string) => {
              const c = String(cat || "").trim();
              return (c.includes("মাসিক") && c.includes("বেতন")) || c === "মাসিক বেতন" || c.toLowerCase().includes("monthly");
            }
          },
          {
            name: "উন্নয়ন ফি",
            aliases: (cat: string) => {
              const c = String(cat || "").trim();
              return c.includes("উন্নয়ন") || c.includes("উন্নয়ন") || c.toLowerCase().includes("development");
            }
          },
          {
            name: "প্রেক্টিকেল ফি",
            aliases: (cat: string) => {
              const c = String(cat || "").trim().toLowerCase();
              return isPracticalFeeCategory(cat) || c.includes("প্রেক্টিক") || c.includes("প্র্যাক্টিক") || c.includes("প্র্যাক্টিকেল") || c.includes("প্রেক্টিকেল") || c.includes("ব্যবহারিক") || c.includes("practical");
            }
          },
          {
            name: "হোস্টেল ফি",
            aliases: (cat: string) => {
              const c = String(cat || "").trim().toLowerCase();
              return c.includes("হোস্টেল") || c.includes("hostel");
            }
          }
        ];

  // ১. অথরিটেটিভ ক্রমে লোকাল স্টোরেজ ও গ্লোবাল মেমোরি থেকে ভাউচার লোড করে voucherNo অনুযায়ী ডুপ্লিকেটমুক্ত করা
  const loadedVoucherMap = new Map<string, any>();
  const registerVoucher = (v: any) => {
    if (!v || typeof v !== "object" || v.isDeleted) return;
    const key = String(v.voucherNo || v.billNo || v.id || "").trim().toUpperCase();
    if (!key || loadedVoucherMap.has(key)) return;
    loadedVoucherMap.set(key, v);
  };
  try {
    for (const vKey of ["bimdt_income_vouchers", "bimdt_fee_collections", "bimdt_student_fee_vouchers"]) {
      const raw = localStorage.getItem(vKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) parsed.forEach(registerVoucher);
      }
    }
    const memVouchers = loadPermanentData<any[]>(PERMANENT_KEYS.FEE_VOUCHERS, []);
    if (Array.isArray(memVouchers)) {
      memVouchers.forEach(registerVoucher);
    }
    const rawIncome = localStorage.getItem("income_records");
    if (rawIncome) {
      const parsed = JSON.parse(rawIncome);
      if (Array.isArray(parsed)) parsed.forEach(registerVoucher);
    }
  } catch (e) {
    console.error("Error reading vouchers for sector ledger:", e);
  }
  const loadedVouchers = Array.from(loadedVoucherMap.values());

  // শিক্ষার্থীর নির্দিষ্ট ভাউচারসমূহ ফিল্টার
  const studentVouchers = loadedVouchers.filter((v: any) => {
    const vId = String(v.studentId || v.student_id || v.studentCode || v.rollNo || v.roll || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
    if (vId && (vId === targetCleanId || (targetCleanId.length >= 3 && (vId.includes(targetCleanId) || targetCleanId.includes(vId))))) return true;
    if (v.studentName && student.name && String(v.studentName).trim().toLowerCase() === String(student.name).trim().toLowerCase()) return true;
    return false;
  });

  return sectorsConfig.map((secCfg) => {
    // Capture 76: Strict Map deduplication keyed strictly by ${voucherNo.trim().toUpperCase()}__${feeHead.trim()}
    const recordMap = new Map<string, {
      voucherNo: string;
      date: string;
      description: string;
      amount: number;
      waiver?: number;
    }>();
    const makeCompositeKey = (vNo: string) =>
      buildVoucherHeadUniqueKey(vNo, secCfg.name);

    // ক) স্টুডেন্ট প্রোফাইলের নিজস্ব sectorHistory থেকে প্রাথমিক লোড (সর্বশেষ স্টোরেজ রেকর্ড নিচে ওভাররাইট করবে)
    if (student.sectorHistory && typeof student.sectorHistory === "object") {
      Object.entries(student.sectorHistory).forEach(([secKey, recList]) => {
        if (secCfg.aliases(secKey) && Array.isArray(recList)) {
          recList.forEach((rec: any) => {
            if (!rec || rec.isDeleted) return;
            const vNo = String(rec.voucherNo || "VCH-HIST").trim();
            const amt = Number(rec.amount) || 0;
            const recWaiver = Number(rec.waiver) || 0;
            const rDate = rec.date || student.lastPaidDate || "—";
            if (amt > 0 || recWaiver > 0) {
              let desc = "";
              if (rec.months && Number(rec.months) > 0) {
                desc = `${toBanglaNum(rec.months)} মাস বকেয়া আদায়`;
              } else if (rec.note) {
                desc = rec.note;
              } else {
                desc = `${secCfg.name} জমা`;
              }
              recordMap.set(makeCompositeKey(vNo), {
                voucherNo: vNo,
                date: rDate,
                description: desc,
                amount: amt,
                waiver: recWaiver
              });
            }
          });
        }
      });
    }

    // খ) bimdt_income_vouchers / bimdt_fee_collections থেকে সর্বশেষ সংশোধিত রেকর্ড দিয়ে ওভাররাইট (ডুপ্লিকেট শূন্য)
    studentVouchers.forEach((v: any) => {
      if (!v || v.isDeleted) return;
      const vNo = String(v.voucherNo || v.billNo || v.id || "INC-VCH").trim();
      const vDate = v.date || v.paymentDate || "—";

      const items = (Array.isArray(v.sectors) && v.sectors.length > 0)
        ? v.sectors
        : (Array.isArray(v.rows) && v.rows.length > 0
            ? v.rows
            : (v.sector || v.category || v.sectorName ? [v] : []));
      items.forEach((item: any) => {
        const itemCat = item.category || item.sectorName || item.sector || "";
        if (secCfg.aliases(itemCat)) {
          const amt = Number(item.paidAmount ?? item.amount ?? item.totalPaid ?? 0);
          const itemWaiver = Number(item.waiver ?? item.waiverAmount ?? 0);
          if (amt > 0 || itemWaiver > 0) {
            let desc = "";
            const mCount = Number(item.monthsCount || item.months || 0);
            if (mCount > 0) {
              desc = `${toBanglaNum(mCount)} মাস বকেয়া আদায়`;
            } else if (item.description || item.note) {
              desc = item.description || item.note;
            } else {
              desc = `${secCfg.name} জমা`;
            }
            recordMap.set(makeCompositeKey(vNo), {
              voucherNo: vNo,
              date: vDate,
              description: desc,
              amount: amt,
              waiver: itemWaiver
            });
          }
        }
      });
    });

    const records = Array.from(recordMap.values());

    // তারিখ অনুযায়ী সাজানো
    records.sort((a, b) => {
      if (!a.date || !b.date) return 0;
      return a.date.localeCompare(b.date);
    });

    // মোট আদায় ও মোট মওকুফ
    const totalCollected = records.reduce((sum, r) => sum + r.amount, 0);
    const totalWaiver = records.reduce((sum, r) => sum + (r.waiver || 0), 0);

    // ৪ বছরের চুক্তি কোটা
    const contractAmount = getSectorContractAmount(student, secCfg.name);

    // অবশিষ্ট বকেয়া = চুক্তি কোটা - মোট আদায়কৃত - মোট আর্থিক মওকুফ
    const remainingDue = Math.max(0, contractAmount - totalCollected - totalWaiver);

    return {
      sectorName: secCfg.name,
      contractAmount,
      totalCollected,
      totalWaiver,
      remainingDue,
      records
    };
  });
};

// প্রাথমিক ডেমো শিক্ষার্থী ডাটা (নো ডামি ডাটা)
export const INITIAL_STUDENTS: StudentDBItem[] = [];

// Capture 70: মাল্টি-কি ডাটাবেজ এগ্রিগেটর হেল্পার (গ্লোবাল মেমোরি + সকল স্টোরেজ কী একত্রে পড়া)
const readArrayFromStorageKeys = (keys: string[]): any[] => {
  const collected: any[] = [];
  if (typeof window === "undefined") return collected;
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        collected.push(...parsed);
      } else if (parsed && typeof parsed === "object" && (parsed.id || parsed.studentId || parsed.formNo || parsed.serialNo)) {
        collected.push(parsed);
      }
    } catch {
      // ignore corrupted/non-JSON keys
    }
  }
  return collected;
};

const PERMANENT_ADMISSION_STORAGE_KEYS = [
  "BIMDT_SECURE_ADMISSIONS_FINAL_V1",
  "BIMDT_PERMANENT_ADMS_FINAL",
  "BIMDT_PERMANENT_ADMS_V1",
  "BIMDT_ADMISSIONS_PERMANENT_MASTER_2026",
  "BIMDT_PERMANENT_ADMISSIONS_V3",
  "bimdt_student_profiles",
  "bimdt_student_profiles_v2",
  "bimdt_students_database",
  "bunc_students_database",
  "bimdt_complete_admission_db",
  "bimdt_student_records",
  "admitted_students",
  "erp_students_list",
  "erp_iht_students_db"
];

const TEMPORARY_APPLICATION_STORAGE_KEYS = [
  "BIMDT_SECURE_APPLICATIONS_FINAL_V1",
  "BIMDT_PERMANENT_APPS_FINAL",
  "BIMDT_PERMANENT_APPS_V1",
  "BIMDT_APPLICATIONS_PERMANENT_MASTER_2026",
  "BIMDT_PERMANENT_APPLICATIONS_V3",
  "bimdt_applications_database",
  "bimdt_applications_database_v2",
  "bimdt_student_applications"
];

export const loadAllApplications = (extraRecords: any[] = []): any[] => {
  const combined: any[] = [];
  try {
    if (Array.isArray(extraRecords) && extraRecords.length > 0) {
      combined.push(...extraRecords);
    }
    const memApps = loadPermanentData<any[]>(PERMANENT_KEYS.APPS, []);
    if (Array.isArray(memApps) && memApps.length > 0) {
      combined.push(...memApps);
    }
    if (typeof window !== "undefined") {
      const winAppsCache = (window as any).__BIMDT_APPS_CACHE__;
      if (Array.isArray(winAppsCache) && winAppsCache.length > 0) {
        combined.push(...winAppsCache);
      }
      const masterDb = (window as any).__BIMDT_MASTER_DB__;
      if (masterDb && Array.isArray(masterDb[PERMANENT_KEYS.APPS])) {
        combined.push(...masterDb[PERMANENT_KEYS.APPS]);
      }
    }
    combined.push(...readArrayFromStorageKeys(TEMPORARY_APPLICATION_STORAGE_KEYS));
  } catch (e) {
    console.error("App storage scan error", e);
  }

  const seen = new Set<string>();
  const normalized: any[] = [];
  combined.forEach((item: any) => {
    if (!item || typeof item !== "object") return;
    const primaryTempId = String(
      item.temporaryId ||
      item.tempId ||
      (String(item.studentId || "").toUpperCase().startsWith("TMP") ? item.studentId : "") ||
      item.formNo ||
      item.serialNo ||
      item.id ||
      ""
    ).trim();
    if (!primaryTempId) return;
    const key = primaryTempId.toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
    if (!key || seen.has(key)) return;
    seen.add(key);

    const appName = String(
      item.nameBn ||
      item.studentNameBn ||
      item.nameBangla ||
      item.studentName ||
      item.name ||
      item.nameEn ||
      ""
    ).trim();
    const appCourse = String(item.course || item.courseName || "").trim();
    const appBatch = String(item.batch || item.batchNo || item.sessionYear || item.session || "").trim();
    const appMobile = String(item.phone || item.mobile || "").trim();
    const appSerial = String(item.formNo || item.serialNo || "").trim();

    normalized.push({
      ...item,
      id: primaryTempId,
      temporaryId: primaryTempId,
      tempId: primaryTempId,
      formNo: appSerial || primaryTempId,
      serialNo: appSerial || primaryTempId,
      nameBn: appName,
      name: appName,
      course: appCourse,
      courseName: appCourse,
      batch: appBatch,
      batchNo: appBatch,
      phone: appMobile,
      mobile: appMobile,
      recordType: "temporary" as const
    });
  });

  return normalized;
};

// ১. সমস্ত সম্ভাব্য স্টোরেজ ও গ্লোবাল মেমোরি থেকে ভর্তি হওয়া শিক্ষার্থীদের ডাটা একসাথে লোড করা (Capture 70)
export const loadAllStudents = (extraRecords: any[] = []): StudentDBItem[] => {
  const combinedList: any[] = [];

  if (Array.isArray(extraRecords) && extraRecords.length > 0) {
    combinedList.push(...extraRecords);
  }

  // গ্লোবাল মেমোরি ও পার্মানেন্ট ডাটাবেজ অগ্রাধিকার দিয়ে লোড
  const memAdms = loadPermanentData<any[]>(PERMANENT_KEYS.ADMS, []);
  if (Array.isArray(memAdms) && memAdms.length > 0) {
    combinedList.push(...memAdms);
  }

  if (typeof window !== "undefined") {
    const winAdmsCache = (window as any).__BIMDT_ADMS_CACHE__;
    if (Array.isArray(winAdmsCache) && winAdmsCache.length > 0) {
      combinedList.push(...winAdmsCache);
    }
    const masterDb = (window as any).__BIMDT_MASTER_DB__;
    if (masterDb && Array.isArray(masterDb[PERMANENT_KEYS.ADMS])) {
      combinedList.push(...masterDb[PERMANENT_KEYS.ADMS]);
    }
  }

  // সকল স্থায়ী ভর্তি স্টোরেজ কী একত্রে এগ্রিগেট করা
  combinedList.push(...readArrayFromStorageKeys(PERMANENT_ADMISSION_STORAGE_KEYS));

  // ডুপ্লিকেট বাদ দিয়ে ফিল্ডগুলো ঠিক করা (Normalize)
  const seenIds = new Set<string>();
  const normalized: StudentDBItem[] = [];

  combinedList.forEach((item: any) => {
    if (!item || typeof item !== "object") return;
    // অস্থায়ী আবেদন ফরমের রেকর্ড স্থায়ী তালিকায় বাদ রাখা
    if (item.mode === "application" || item.type === "temporary" || item.recordType === "temporary") {
      return;
    }
    const cleanId = String(item.studentId || item.id || item.roll || "").trim();
    if (!cleanId) return;
    const upperId = cleanId.toUpperCase();
    if ((upperId.startsWith("TMP-") || upperId.startsWith("APP-")) && item.type !== "permanent" && item.mode !== "admission") {
      return;
    }

    const lowerKey = cleanId.toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
    if (!lowerKey || seenIds.has(lowerKey)) return;
    seenIds.add(lowerKey);

    const yearSemStr = String(item.semester || item.yearSemester || item.academicYear || item.sessionYear || item.session || "১ম বর্ষ / ১ম সেমিস্টার").trim();
    let currentYear = Number(item.currentYear);
    let currentSemester = Number(item.currentSemester);
    if (!currentYear && yearSemStr) {
      const yrMatch = yearSemStr.match(/(\d+)\s*ম?\s*বর্ষ/);
      currentYear = yrMatch ? Number(yrMatch[1]) : 1;
    }
    if (!currentSemester && yearSemStr) {
      const semMatch = yearSemStr.match(/(\d+)\s*ম?\s*সেমিস্টার/);
      currentSemester = semMatch ? Number(semMatch[1]) : 1;
    }

    // ফিল্ড ম্যাপিং (nameBn / studentNameBn সহ সকল সম্ভাব্য নাম ও মোবাইল ফিল্ড)
    const studentName = String(
      item.nameBn ||
      item.studentNameBn ||
      item.studentName ||
      item.studentNameBangla ||
      item.nameBangla ||
      item.name ||
      item.fullName ||
      item.nameEn ||
      ""
    ).trim();
    const courseName = String(item.courseName || item.course || item.technology || "").trim();
    const batchNo = String(item.batchNo || item.batch || "").trim();
    const mobileNo = String(item.phone || item.mobile || item.contact || "").trim();
    // শিক্ষার্থীর ভর্তি ফর্মের নিজস্ব চুক্তিভিত্তিক ফি কাঠামো (Capture 02 & 05: হুবহু সিঙ্ক, কোনো হার্ডকোডেড ফলব্যাক নয়)
    const rawFeeList = getStudentFeeStructureList({ ...item, id: cleanId });
    const hasCustomFeeStructure = rawFeeList.length > 0;
    const customFeeSum = rawFeeList.reduce((acc, s) => acc + Math.max(0, parseSafeNumber(s.amount)), 0);
    const feeAmount = Math.max(0, parseSafeNumber(item.totalFee || item.totalContractFee || item.contractFee || item.contractAmount || 0));
    const totalContractFee = customFeeSum > 0 ? customFeeSum : feeAmount;
    const pastPaid = getStudentHistoricalRecurringPaid({ ...item, id: cleanId, feeStructure: rawFeeList, feeSectors: rawFeeList });
    const previousDue = Math.max(0, totalContractFee - pastPaid);

    // ভর্তি ফর্মের খাতভিত্তিক চুক্তি ফি বিভাজন (Sector Breakdown)
    const breakdown: Record<string, number> = {};
    if (hasCustomFeeStructure) {
      rawFeeList.forEach((s) => {
        breakdown[s.sectorName] = Math.max(0, parseSafeNumber(s.amount));
      });
    } else if (item.sectorBreakdown && typeof item.sectorBreakdown === "object" && Object.keys(item.sectorBreakdown).length > 0) {
      Object.entries(item.sectorBreakdown).forEach(([k, v]) => {
        breakdown[k] = Math.max(0, parseSafeNumber(v));
      });
    } else if (item.contractBreakdown && typeof item.contractBreakdown === "object") {
      Object.entries(item.contractBreakdown).forEach(([k, v]) => {
        breakdown[k] = Math.max(0, parseSafeNumber(v));
      });
    }

    const practicalEntry = rawFeeList.find((s) => isPracticalFeeCategory(s.sectorName));
    const practicalFeeAmount = practicalEntry
      ? Math.max(0, parseSafeNumber(practicalEntry.amount))
      : Math.max(
          0,
          parseSafeNumber(
            item.practicalFee ||
              breakdown["প্রেক্টিক্যাল ফি"] ||
              breakdown["প্রেক্টিকেল ফি"] ||
              breakdown["প্র্যাক্টিক্যাল ফি"] ||
              breakdown["প্র্যাকটিক্যাল ফি"] ||
              breakdown["প্র্যাক্টিকেল ফি"] ||
              0
          )
        );

    const sessionStr = String(
      item.session || item.academicSession || item["শিক্ষাবর্ষ"] || item.sessionYear || ""
    ).trim();
    const rawAdmissionDateStr = String(
      item.admissionDate || item.date || item["ভর্তির_তারিখ"] || item.sessionStartDate || ""
    ).trim();

    normalized.push({
      id: cleanId,
      name: studentName,
      course: courseName,
      yearSemester: yearSemStr,
      currentYear: currentYear || 1,
      currentSemester: currentSemester || 1,
      batch: batchNo,
      session: sessionStr,
      academicSession: sessionStr,
      regNo: item.regNo || item.registrationNo || "",
      mobile: mobileNo === "N/A" ? "" : mobileNo,
      phone: mobileNo === "N/A" ? "" : mobileNo,
      serialNo: item.formSerialNo || item.serialNo || item.formNo || "",
      recordType: "permanent",
      totalContractFee,
      previousDue,
      practicalFee: practicalFeeAmount,
      feeDurationYears: Number(item.feeDurationYears) || 4,
      feeSectors: hasCustomFeeStructure ? rawFeeList : (Array.isArray(item.feeSectors) ? item.feeSectors : undefined),
      feeStructure: hasCustomFeeStructure ? rawFeeList : undefined,
      contractFees: hasCustomFeeStructure ? rawFeeList : undefined,
      contractDetails: item.contractDetails || item.contractBreakdown || undefined,
      admissionDate: rawAdmissionDateStr,
      lastPaidDate: item.lastPaidDate || "2026-04-15",
      isCleared: previousDue === 0,
      sectorBreakdown: breakdown,
      sectorHistory: item.sectorHistory || {}
    });
  });

  return normalized;
};

export default function StudentFeeAndClearanceModule() {
  const {
    feeVouchers,
    setFeeVouchers,
    admissions: liftedAdmissions,
    setAdmissions: setLiftedAdmissions,
    applications: liftedApplications
  } = useApp();
  // কম্পোনেন্টের ভেতর স্টেট (লিফটেড AppContext + মাল্টি-কি ডাটাবেজের সাথে সিঙ্কড):
  const [students, setStudents] = useState<StudentDBItem[]>(() => loadAllStudents(liftedAdmissions));
  const [applications, setApplications] = useState<any[]>(() => loadAllApplications(liftedApplications));

  // লিফটেড ভর্তি/আবেদন পরিবর্তন হলে স্থানীয় সিলেক্টর লিস্ট স্বয়ংক্রিয়ভাবে আপডেট (সকল কী এগ্রিগেট করে)
  useEffect(() => {
    setStudents(loadAllStudents(liftedAdmissions));
  }, [liftedAdmissions]);

  useEffect(() => {
    setApplications(loadAllApplications(liftedApplications));
  }, [liftedApplications]);

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল স্টেট (Capture 27_4)
  const [isTrashOpen, setIsTrashOpen] = useState<boolean>(false);

  // ১. শিক্ষার্থীর আইডি এবং সম্পূর্ণ তথ্যের স্টেট (Capture 73: ২-অপশন এক্সক্লুসিভ ফিল্টার + হাইব্রিড অটো-সিঙ্ক/ম্যানুয়াল)
  const [idType, setIdType] = useState<"permanent" | "temporary">("permanent");
  const [matchedRecordType, setMatchedRecordType] = useState<"permanent" | "temporary" | null>(() => {
    const list = loadAllStudents(liftedAdmissions);
    return list.length > 0 ? "permanent" : null;
  });
  const [isDbMatched, setIsDbMatched] = useState<boolean>(() => {
    const list = loadAllStudents(liftedAdmissions);
    return list.length > 0;
  });
  const isTemp = idType === "temporary";

  const [studentIdInput, setStudentIdInput] = useState(() => {
    const list = loadAllStudents(liftedAdmissions);
    return list[0]?.id || "";
  });
  const [selectedStudentId, setSelectedStudentId] = useState(() => {
    const list = loadAllStudents(liftedAdmissions);
    return list[0]?.id || "";
  });
  const [studentData, setStudentData] = useState<{
    name: string;
    course: string;
    session?: string;
    yearSemester: string;
    batch: string;
    regNo: string;
    mobile?: string;
    totalContractFee: number;
    previousDue: number;
    admissionDate: string;
    lastPaidDate: string;
    practicalFee?: number;
    feeSectors?: any[];
    contractDetails?: any;
    sectorContracts?: Record<string, number>;
    sectorBreakdown: Record<string, number>;
    sectorHistory?: Record<string, SectorRecord[]>;
  }>(() => {
    const list = loadAllStudents(liftedAdmissions);
    if (list && list.length > 0) {
      const first: any = list[0];
      return {
        name: first.name || "",
        course: first.course || "",
        session:
          first.session ||
          first.academicSession ||
          first["শিক্ষাবর্ষ"] ||
          first.sessionYear ||
          "",
        yearSemester: first.yearSemester || `${first.currentYear || 1}ম বর্ষ / ${first.currentSemester || 1}ম সেমিস্টার`,
        batch: first.batch || "",
        regNo: first.regNo || "",
        mobile: first.mobile || first.phone || "",
        totalContractFee: first.totalContractFee || 0,
        previousDue: first.previousDue || 0,
        practicalFee: first.practicalFee,
        feeDurationYears: first.feeDurationYears || 4,
        feeSectors: first.feeSectors,
        feeStructure: first.feeStructure || first.feeSectors,
        admissionDate:
          first.admissionDate ||
          first.date ||
          first["ভর্তির_তারিখ"] ||
          first.sessionStartDate ||
          "",
        lastPaidDate: first.lastPaidDate || "",
        sectorBreakdown: first.sectorBreakdown || {},
        sectorHistory: first.sectorHistory || {}
      };
    }
    return {
      name: "",
      course: "",
      session: "",
      yearSemester: "",
      batch: "",
      regNo: "",
      mobile: "",
      totalContractFee: 0,
      previousDue: 0,
      admissionDate: "",
      lastPaidDate: "",
      sectorBreakdown: {},
      sectorHistory: {}
    };
  });

  // ২. ইউনিফাইড মাল্টি-কি ডাটাবেজ থেকে স্থায়ী শিক্ষার্থী খুঁজে অটো-ফিল (Capture 70 & Capture 02: হুবহু চুক্তিভিত্তিক ফি কাঠামো সিঙ্ক)
  const fillFromPermanentRecord = (matched: any) => {
    const foundName =
      matched.nameBn ||
      matched.studentNameBn ||
      matched.studentNameBangla ||
      matched.studentName ||
      matched.nameBangla ||
      matched.name ||
      matched.fullName ||
      "";
    const foundCourse = matched.courseName || matched.course || matched.technology || "";
    const foundBatch = matched.batchNo || matched.batch || "";
    const foundMobile = matched.mobile || matched.phone || "";
    const foundSemester = matched.semester || matched.yearSemester || matched.currentSemester || "১ম বর্ষ / ১ম সেমিস্টার";
    const foundReg = matched.regNo || matched.registrationNo || "";

    const rawFeeList = getStudentFeeStructureList(matched);
    const hasCustomFeeStructure = rawFeeList.length > 0;
    const customFeeSum = rawFeeList.reduce((acc, s) => acc + Math.max(0, parseSafeNumber(s.amount)), 0);
    const rawContractVal = Math.max(0, parseSafeNumber(matched.totalFee || matched.totalContractFee || matched.contractAmount || 0));
    const foundContractFee = customFeeSum > 0 ? customFeeSum : rawContractVal;

    const pastPaid = getStudentHistoricalRecurringPaid({ ...matched, feeStructure: rawFeeList, feeSectors: rawFeeList });
    const foundDue = Math.max(0, foundContractFee - pastPaid);
    const foundSession = String(
      matched.session || matched.academicSession || matched["শিক্ষাবর্ষ"] || matched.sessionYear || ""
    ).trim();
    const foundAdmissionDate = String(
      matched.admissionDate || matched.date || matched["ভর্তির_তারিখ"] || matched.sessionStartDate || ""
    ).trim();
    const foundLastDate = matched.lastPaidDate || matched.lastVoucherDate || foundAdmissionDate || "2026-01-01";

    const breakdown: Record<string, number> = {};
    if (hasCustomFeeStructure) {
      rawFeeList.forEach((s) => {
        breakdown[s.sectorName] = Math.max(0, parseSafeNumber(s.amount));
      });
    } else if (matched.sectorBreakdown && typeof matched.sectorBreakdown === "object" && Object.keys(matched.sectorBreakdown).length > 0) {
      Object.entries(matched.sectorBreakdown).forEach(([k, v]) => {
        breakdown[k] = Math.max(0, parseSafeNumber(v));
      });
    } else if (matched.contractBreakdown && typeof matched.contractBreakdown === "object") {
      Object.entries(matched.contractBreakdown).forEach(([k, v]) => {
        breakdown[k] = Math.max(0, parseSafeNumber(v));
      });
    }

    const practicalEntry = rawFeeList.find((s) => isPracticalFeeCategory(s.sectorName));
    const practicalFeeAmount = practicalEntry
      ? Math.max(0, parseSafeNumber(practicalEntry.amount))
      : Math.max(
          0,
          parseSafeNumber(
            matched.practicalFee ||
              breakdown["প্রেক্টিক্যাল ফি"] ||
              breakdown["প্রেক্টিকেল ফি"] ||
              breakdown["প্র্যাক্টিক্যাল ফি"] ||
              breakdown["প্র্যাকটিক্যাল ফি"] ||
              breakdown["প্র্যাক্টিকেল ফি"] ||
              0
          )
        );

    setStudentData({
      name: foundName,
      course: foundCourse,
      session: foundSession,
      yearSemester: foundSemester,
      batch: foundBatch,
      regNo: foundReg,
      mobile: foundMobile === "N/A" ? "" : foundMobile,
      totalContractFee: foundContractFee,
      previousDue: foundDue,
      practicalFee: practicalFeeAmount,
      feeDurationYears: Number(matched.feeDurationYears) || 4,
      feeSectors: hasCustomFeeStructure ? rawFeeList : (Array.isArray(matched.feeSectors) ? matched.feeSectors : undefined),
      feeStructure: hasCustomFeeStructure ? rawFeeList : undefined,
      contractDetails: matched.contractDetails || matched.contractBreakdown || undefined,
      admissionDate: foundAdmissionDate,
      lastPaidDate: foundLastDate,
      sectorBreakdown: breakdown,
      sectorHistory: matched.sectorHistory || {}
    } as any);
    setIsDbMatched(true);
    setMatchedRecordType("permanent");
  };

  const fillFromApplicationRecord = (matchedApp: any) => {
    const appMobile = matchedApp.phone || matchedApp.mobile || "";
    const appSession = String(
      matchedApp.session || matchedApp.academicSession || matchedApp["শিক্ষাবর্ষ"] || matchedApp.sessionYear || ""
    ).trim();
    const appAdmissionDate = String(
      matchedApp.admissionDate || matchedApp.purchaseDate || matchedApp.date || matchedApp["ভর্তির_তারিখ"] || matchedApp.createdAt || ""
    ).trim();
    setStudentData({
      name: matchedApp.nameBn || matchedApp.studentNameBn || matchedApp.name || "",
      course: matchedApp.course || matchedApp.courseName || "",
      session: appSession,
      yearSemester: matchedApp.yearSemester || matchedApp.semester || "১ম বর্ষ / ১ম সেমিস্টার",
      batch: matchedApp.batch || matchedApp.batchNo || matchedApp.sessionYear || matchedApp.session || "",
      regNo: matchedApp.regNo || "",
      mobile: appMobile === "N/A" ? "" : appMobile,
      totalContractFee: Number(matchedApp.totalFee || matchedApp.totalContractFee || 0),
      previousDue: Number(matchedApp.previousDue || 0),
      admissionDate: appAdmissionDate,
      lastPaidDate: appAdmissionDate || "2026-01-01",
      sectorBreakdown: {}
    });
    setIsDbMatched(true);
    setMatchedRecordType("temporary");
  };

  const searchAndFillStudent = (typedId: string, preserveManualOnMiss: boolean = false): boolean => {
    setStudentIdInput(typedId);
    setSelectedStudentId(typedId);

    if (!typedId || !typedId.trim()) {
      setIsDbMatched(false);
      setMatchedRecordType(null);
      setStudentData({
        name: "",
        course: "",
        session: "",
        yearSemester: "",
        batch: "",
        regNo: "",
        mobile: "",
        totalContractFee: 0,
        previousDue: 0,
        admissionDate: "",
        lastPaidDate: "2026-04-15",
        sectorBreakdown: {}
      });
      return false;
    }

    const cleanQuery = typedId.trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
    const freshStudents = loadAllStudents(liftedAdmissions);
    const freshApps = loadAllApplications(liftedApplications);

    const matchPermanent = () =>
      [...freshStudents, ...students].find((s: any) => {
        const candidates = [s.studentId, s.id, s.roll, s.student_id, s.serialNo].map((v) =>
          String(v || "").toLowerCase().replace(/[^a-zA-Z0-9]/g, "")
        );
        return candidates.includes(cleanQuery);
      });

    const matchTemporary = () =>
      [...freshApps, ...applications].find((a: any) => {
        const candidates = [a.temporaryId, a.tempId, a.studentId, a.formNo, a.serialNo, a.id].map((v) =>
          String(v || "").toLowerCase().replace(/[^a-zA-Z0-9]/g, "")
        );
        return candidates.includes(cleanQuery);
      });

    if (idType === "temporary") {
      const appHit = matchTemporary();
      if (appHit) {
        fillFromApplicationRecord(appHit);
        return true;
      }
    } else {
      const permHit = matchPermanent();
      if (permHit) {
        fillFromPermanentRecord(permHit);
        return true;
      }
    }

    // কোনো ডাটাবেজ রেকর্ডের সাথে না মিললে -> ফ্রি ম্যানুয়াল আইডি এন্ট্রি মোড সক্রিয় (ব্লক বা এরর ছাড়াই)
    const wasMatched = isDbMatched;
    setIsDbMatched(false);
    setMatchedRecordType(null);
    if (wasMatched && !preserveManualOnMiss) {
      setStudentData({
        name: "",
        course: "",
        session: "",
        yearSemester: "",
        batch: "",
        regNo: "",
        mobile: "",
        totalContractFee: 0,
        previousDue: 0,
        admissionDate: "",
        lastPaidDate: "2026-04-15",
        sectorBreakdown: {}
      });
    }
    return false;
  };

  // হাইব্রিড আইডি ড্রপডাউন স্টেট ও রেফারেন্স
  const [isIdDropdownOpen, setIsIdDropdownOpen] = useState(false);
  const idDropdownRef = useRef<HTMLDivElement>(null);

  // ড্রপডাউনের বাইরে ক্লিক করলে স্বয়ংক্রিয়ভাবে বন্ধ হওয়া
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (idDropdownRef.current && !idDropdownRef.current.contains(event.target as Node)) {
        setIsIdDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Capture 70: আইডির ধরন অনুযায়ী ডায়নামিক আইডি তালিকা (স্থায়ী / অস্থায়ী / সকল)
  const availableIdRecords = useMemo(() => {
    const permMapped = students.map((s) => ({
      ...s,
      displayId: s.id,
      secondaryId: s.serialNo || s.regNo || "",
      displayName: s.name || "",
      displayCourse: s.course || "",
      displayBatch: s.batch || "",
      displayMobile: s.mobile || s.phone || "",
      recordType: "permanent" as const
    }));

    const tempMapped = applications.map((a: any) => {
      const primaryId = a.temporaryId || a.tempId || a.formNo || a.serialNo || a.id || "";
      const serial = a.formNo || a.serialNo || "";
      return {
        ...a,
        id: primaryId,
        displayId: primaryId,
        secondaryId: serial && serial !== primaryId ? serial : "",
        displayName: a.nameBn || a.studentNameBn || a.name || "",
        displayCourse: a.course || a.courseName || "",
        displayBatch: a.batch || a.batchNo || a.sessionYear || a.session || "",
        displayMobile: (a.phone || a.mobile || "") === "N/A" ? "" : (a.phone || a.mobile || ""),
        recordType: "temporary" as const
      };
    });

    return idType === "temporary" ? tempMapped : permMapped;
  }, [idType, students, applications]);

  // টাইপ ও সার্চ অনুযায়ী ফিল্টারকৃত শিক্ষার্থীর তালিকা
  const filteredStudentList = useMemo(() => {
    const rawQuery = (studentIdInput || "").trim().toLowerCase();
    const cleanQuery = rawQuery.replace(/[^a-zA-Z0-9]/g, "");
    if (!rawQuery) return availableIdRecords;

    return availableIdRecords.filter((item: any) => {
      const idStr = String(item.displayId || item.id || "").toLowerCase();
      const idClean = idStr.replace(/[^a-zA-Z0-9]/g, "");
      const secStr = String(item.secondaryId || item.formNo || item.serialNo || "").toLowerCase();
      const secClean = secStr.replace(/[^a-zA-Z0-9]/g, "");
      const nameStr = String(item.displayName || item.name || "").toLowerCase();
      const courseStr = String(item.displayCourse || item.course || "").toLowerCase();
      const batchStr = String(item.displayBatch || item.batch || "").toLowerCase();
      const mobileStr = String(item.displayMobile || item.mobile || item.phone || "").toLowerCase();
      const regStr = String(item.regNo || "").toLowerCase();

      return (
        idStr.includes(rawQuery) ||
        (cleanQuery && idClean.includes(cleanQuery)) ||
        secStr.includes(rawQuery) ||
        (cleanQuery && secClean.includes(cleanQuery)) ||
        nameStr.includes(rawQuery) ||
        courseStr.includes(rawQuery) ||
        batchStr.includes(rawQuery) ||
        mobileStr.includes(rawQuery) ||
        regStr.includes(rawQuery)
      );
    });
  }, [availableIdRecords, studentIdInput]);

  // ড্রপডাউন থেকে আইডি নির্বাচন (১-ক্লিক অটো-ফিল: নাম, কোর্স, ব্যাচ ও মোবাইল)
  const handleSelectStudentOrApp = (item: any) => {
    setIsIdDropdownOpen(false);
    const chosenId = item.displayId || item.temporaryId || item.id || item.formNo || "";
    setStudentIdInput(chosenId);
    setSelectedStudentId(chosenId);

    if (item.recordType === "temporary") {
      fillFromApplicationRecord(item);
    } else {
      fillFromPermanentRecord(item);
    }
  };

  // ম্যানুয়েল টাইপিং বা পেস্ট হ্যান্ডলার (হাইব্রিড: রিয়েল-টাইম অটো-ম্যাচ + আনব্লকড ম্যানুয়াল টাইপিং)
  const handleStudentIdInputChange = (val: string) => {
    setStudentIdInput(val);
    setSelectedStudentId(val);
    setIsIdDropdownOpen(true);

    if (!val || !val.trim()) {
      setIsDbMatched(false);
      setMatchedRecordType(null);
      setStudentData({
        name: "",
        course: "",
        session: "",
        yearSemester: "",
        batch: "",
        regNo: "",
        mobile: "",
        totalContractFee: 0,
        previousDue: 0,
        admissionDate: "",
        lastPaidDate: "2026-04-15",
        sectorBreakdown: {}
      });
      return;
    }

    searchAndFillStudent(val, false);
  };

  // Capture 70: storage, focus ও custom bimdt_student_database_updated ইভেন্টে তাৎক্ষণিক আইডি সিঙ্ক (রিফ্রেশ ছাড়াই)
  useEffect(() => {
    const syncListsFromAllSources = (preferId?: string, preferType?: "permanent" | "temporary") => {
      const updatedStudents = loadAllStudents(liftedAdmissions);
      const updatedApps = loadAllApplications(liftedApplications);
      setStudents(updatedStudents);
      setApplications(updatedApps);

      if (preferId) {
        const isPrefTemp =
          preferType === "temporary" ||
          preferId.toUpperCase().startsWith("TMP") ||
          preferId.toUpperCase().startsWith("TEMP") ||
          preferId.toUpperCase().startsWith("APP");
        if (isPrefTemp) {
          const cleanQuery = preferId.toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
          const matchedApp = updatedApps.find((a: any) =>
            [a.temporaryId, a.tempId, a.studentId, a.formNo, a.serialNo, a.id]
              .map((v) => String(v || "").toLowerCase().replace(/[^a-zA-Z0-9]/g, ""))
              .includes(cleanQuery)
          );
          if (matchedApp && idType === "temporary") {
            setStudentIdInput(preferId);
            setSelectedStudentId(preferId);
            fillFromApplicationRecord(matchedApp);
          }
        } else {
          const cleanQuery = preferId.toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
          const matchedStu = updatedStudents.find((s: any) =>
            [s.id, s.serialNo]
              .map((v) => String(v || "").toLowerCase().replace(/[^a-zA-Z0-9]/g, ""))
              .includes(cleanQuery)
          );
          if (matchedStu && idType === "permanent") {
            setStudentIdInput(preferId);
            setSelectedStudentId(preferId);
            fillFromPermanentRecord(matchedStu);
          }
        }
      }
    };

    const handleCustomDbUpdate = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      const newId = detail?.newId;
      const type =
        detail?.type === "temporary" || detail?.type === "application"
          ? "temporary"
          : detail?.type === "permanent" || detail?.type === "admission"
          ? "permanent"
          : undefined;
      syncListsFromAllSources(newId, type);
    };

    const handlePassiveSync = () => {
      syncListsFromAllSources();
    };

    window.addEventListener("studentDatabaseUpdated", handleCustomDbUpdate);
    window.addEventListener("bimdt_student_database_updated", handleCustomDbUpdate);
    window.addEventListener("bimdt_students_updated", handlePassiveSync);
    window.addEventListener("bimdt_applications_updated", handlePassiveSync);
    window.addEventListener("storage", handlePassiveSync);
    window.addEventListener("focus", handlePassiveSync);

    return () => {
      window.removeEventListener("studentDatabaseUpdated", handleCustomDbUpdate);
      window.removeEventListener("bimdt_student_database_updated", handleCustomDbUpdate);
      window.removeEventListener("bimdt_students_updated", handlePassiveSync);
      window.removeEventListener("bimdt_applications_updated", handlePassiveSync);
      window.removeEventListener("storage", handlePassiveSync);
      window.removeEventListener("focus", handlePassiveSync);
    };
  }, [liftedAdmissions, liftedApplications, idType]);

  // ভাউচার মেটা
  const [voucherNo, setVoucherNo] = useState<string>(getInitialVoucherNo);
  const [receiptNo, setReceiptNo] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("নগদ (Cash)");
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [modalStudentId, setModalStudentId] = useState<string>("STU-26-D001");
  const [modalPrintDate, setModalPrintDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const ledgerPrintRef = useRef<HTMLDivElement>(null);

  // শিক্ষার্থী লেজার স্টেটমেন্টের জন্য "তথ্য মুছুন (লক রিসেট)" ও "সার্চ মুছুন" স্টেট (Capture 57_4 & 62)
  const [isLedgerBlank, setIsLedgerBlank] = useState(false);
  const [isLedgerResetModalOpen, setIsLedgerResetModalOpen] = useState(false);
  const [ledgerSecurityPin, setLedgerSecurityPin] = useState("");
  const [ledgerPinError, setLedgerPinError] = useState("");
  const [isLedgerPinVerified, setIsLedgerPinVerified] = useState(false);
  const [showLedgerPinPassword, setShowLedgerPinPassword] = useState(false);

  // 'সর্বশেষ জমার তারিখ' অ্যাডমিন পাসওয়ার্ড লক/আনলক স্টেট (Capture 05_4)
  const [dateUnlockModalRowId, setDateUnlockModalRowId] = useState<number | null>(null);
  const [dateUnlockPassword, setDateUnlockPassword] = useState("");
  const [dateUnlockError, setDateUnlockError] = useState("");
  const [showDateUnlockPassword, setShowDateUnlockPassword] = useState(false);

  const openDateUnlockModal = (rowId: number) => {
    if (!studentIdInput || !studentIdInput.trim()) {
      triggerToast("⚠ প্রথমে শিক্ষার্থীর আইডি নং নির্বাচন বা টাইপ করুন!");
      return;
    }
    setDateUnlockModalRowId(rowId);
    setDateUnlockPassword("");
    setDateUnlockError("");
    setShowDateUnlockPassword(false);
  };

  const closeDateUnlockModal = () => {
    setDateUnlockModalRowId(null);
    setDateUnlockPassword("");
    setDateUnlockError("");
    setShowDateUnlockPassword(false);
  };

  const handleConfirmDateUnlock = (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    if (verifyAdminPassword(dateUnlockPassword)) {
      if (dateUnlockModalRowId !== null) {
        setFeeRows((prev) =>
          prev.map((r) =>
            r.id === dateUnlockModalRowId ? { ...r, isRefDateUnlocked: true } : r
          )
        );
      }
      triggerToast("🔓 সর্বশেষ জমার তারিখ আনলক করা হয়েছে — ম্যানুয়াল এডিট সক্রিয়।");
      closeDateUnlockModal();
    } else {
      setDateUnlockError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক পাসওয়ার্ড প্রদান করুন।");
    }
  };

  const handleRelockRowDate = (rowId: number) => {
    setFeeRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, isRefDateUnlocked: false } : r))
    );
    triggerToast("🔒 সর্বশেষ জমার তারিখ পুনরায় লক করা হয়েছে।");
  };

  // বাটন ১: [✕ সার্চ মুছুন] হ্যান্ডলার (অবিলম্বে আইডি সার্চ মুছে লেজার ভিউ ব্ল্যাঙ্ক স্টেটে নিয়ে যায়)
  const handleQuickClearStudentSearch = () => {
    setModalStudentId("");
    setIsLedgerBlank(true);
    triggerToast("শিক্ষার্থী অনুসন্ধান মোছা হয়েছে এবং লেজার খালি স্টেটে রিসেট হয়েছে।");
  };

  // সিকিউরিটি রিসেট মডাল ওপেন
  const openLedgerSecurityResetModal = () => {
    setLedgerSecurityPin("");
    setLedgerPinError("");
    setIsLedgerPinVerified(false);
    setIsLedgerResetModalOpen(true);
  };

  // মাস্টার অ্যাডমিন পাসওয়ার্ড যাচাই (একক উৎস adminAuth.ts)
  const verifyLedgerAdminPin = (pin: string) => {
    return verifyAdminPassword(pin);
  };

  const handleVerifyLedgerPinOnly = (e?: React.FormEvent | React.MouseEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if (verifyLedgerAdminPin(ledgerSecurityPin)) {
      setIsLedgerPinVerified(true);
      setLedgerPinError("");
    } else {
      setLedgerPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
    }
  };

  // অপশন ক: সার্চ ও লেজার ভিউ ক্লিয়ার (Reset to Blank Ledger View)
  const handleExecuteLedgerOptionA = () => {
    if (!isLedgerPinVerified && !verifyLedgerAdminPin(ledgerSecurityPin)) {
      setLedgerPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
      return;
    }
    setModalStudentId("");
    setIsLedgerBlank(true);
    triggerToast("সার্চ মুছে শিক্ষার্থী লেজার স্টেটমেন্ট খালি স্টেটে রিসেট করা হয়েছে!");
    setIsLedgerResetModalOpen(false);
    setLedgerSecurityPin("");
    setLedgerPinError("");
    setIsLedgerPinVerified(false);
  };

  // অপশন খ: টেস্ট জমার ডাটা মুছে ০ রিসেট (Capture 62 State)
  const handleExecuteLedgerOptionB = () => {
    if (!isLedgerPinVerified && !verifyLedgerAdminPin(ledgerSecurityPin)) {
      setLedgerPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
      return;
    }

    const cleanId = String(modalStudentId || (currentStudent as any)?.id || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");

    // ১. লোকাল স্টোরেজে সংশ্লিষ্ট শিক্ষার্থীর টেস্ট ভাউচার ও জমার ডাটা সেফলি পার্জ
    try {
      const vKeys = ["bimdt_income_vouchers", "income_vouchers", "bimdt_student_fee_vouchers", "bimdt_invoices"];
      vKeys.forEach((key) => {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const list = JSON.parse(raw);
            if (Array.isArray(list)) {
              const filtered = list.filter((v: any) => {
                const sId = String(v.studentId || v.id || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
                return cleanId ? sId !== cleanId : true;
              });
              localStorage.setItem(key, JSON.stringify(filtered));
            }
          } catch {}
        }
      });

      // শিক্ষার্থীর ডাটাবেজ রেকর্ড থেকে টেস্ট জমার হিস্ট্রি ০ করা
      const sKeys = ["bimdt_students_database", "admitted_students", "bimdt_student_records", "bimdt_student_accounts_db", "students_database"];
      sKeys.forEach((key) => {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const list = JSON.parse(raw);
            if (Array.isArray(list)) {
              const updated = list.map((st: any) => {
                const sId = String(st.id || st.studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
                if (cleanId && sId === cleanId) {
                  return {
                    ...st,
                    sectorHistory: {},
                    sectorRemainingBalances: {},
                    previousDue: 0,
                    currentDue: 0,
                    totalCollected: 0,
                    lastPaidDate: "—"
                  };
                }
                return st;
              });
              localStorage.setItem(key, JSON.stringify(updated));
            }
          } catch {}
        }
      });
    } catch (e) {
      console.error("Ledger purge error:", e);
    }

    // ২. ফিল্টার ও আইডি রিসেট এবং স্টেট ০ করা (Capture 62 State)
    setModalStudentId("");
    setIsLedgerBlank(true);

    // ৩. সিঙ্ক ইভেন্ট ব্রডকাস্ট
    try {
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("bimdt_income_updated"));
    } catch {}

    triggerToast("শিক্ষার্থীর টেস্ট জমা ও লেজার ডাটা সফলভাবে মুছে ০ (শূন্য) করা হয়েছে! (Capture 62)");
    setIsLedgerResetModalOpen(false);
    setLedgerSecurityPin("");
    setLedgerPinError("");
    setIsLedgerPinVerified(false);
  };

  // ১. সংরক্ষিত আয় ভাউচার ডিফল্ট ডাটা (ক্যাপচার ৪৪_২: INC-4469, INC-4471 with Adiba Sultana, STU-2026-L002, Diploma in Laboratory, ৳10,000)
  const DEFAULT_CAPTURE_44_2_SAVED_VOUCHERS = useMemo(() => [
    {
      id: "INC-4469",
      voucherNo: "INC-4469",
      receiptNo: "MR-8314",
      billNo: "MR-8314",
      date: "2026-10-08",
      paymentDate: "2026-10-08",
      studentId: "STU-2026-L002",
      studentName: "Adiba Sultana",
      course: "Diploma in Laboratory",
      courseName: "Diploma in Laboratory",
      method: "নগদ (Cash)",
      amount: "৳১০,০০০",
      totalPaid: 10000,
      totalAmount: 10000,
      totalCollected: 10000,
      collectedAmount: 10000,
      sectorName: "মাসিক বেতন ও ফি",
      sectors: [{ sectorName: "মাসিক বেতন ও ফি", amount: 10000 }]
    },
    {
      id: "INC-4471",
      voucherNo: "INC-4471",
      receiptNo: "MR-8315",
      billNo: "MR-8315",
      date: "2026-10-14",
      paymentDate: "2026-10-14",
      studentId: "STU-2026-L002",
      studentName: "Adiba Sultana",
      course: "Diploma in Laboratory",
      courseName: "Diploma in Laboratory",
      method: "নগদ (Cash)",
      amount: "৳১০,০০০",
      totalPaid: 10000,
      totalAmount: 10000,
      totalCollected: 10000,
      collectedAmount: 10000,
      sectorName: "চার বছরের চুক্তির ফি",
      sectors: [{ sectorName: "চার বছরের চুক্তির ফি", amount: 10000 }]
    }
  ], []);

  // ১. আয় ভাউচার তালিকা স্টেট (AppContext ও Global Persistence-এ লিফটেড)
  const voucherList = feeVouchers;
  const setVoucherList = setFeeVouchers;
  const incomeVouchers = voucherList;
  const setIncomeVouchers = setVoucherList;
  const savedVouchers = voucherList;
  const setSavedVouchers = setVoucherList;
  const [editingVoucherId, setEditingVoucherId] = useState<string | null>(null);
  const [editingVoucherNo, setEditingVoucherNo] = useState<string | null>(null);
  // রেন্ডারের সময়ই সিঙ্ক্রোনাসভাবে এডিট-এক্সক্লুশন সেট আপডেট (ডাবল-কাউন্টিং প্রতিরোধ)
  setActiveEditingVoucherNo(editingVoucherNo);
  useEffect(() => {
    return () => {
      setActiveEditingVoucherNo(null);
    };
  }, []);
  const [showEditModal, setShowEditModal] = useState(false);
  const [ledgerSyncTick, setLedgerSyncTick] = useState(0);
  useEffect(() => {
    const bump = () => setLedgerSyncTick((t) => t + 1);
    window.addEventListener("storage", bump);
    window.addEventListener("bimdt_income_audit_sync", bump);
    window.addEventListener("bimdt_income_updated", bump);
    return () => {
      window.removeEventListener("storage", bump);
      window.removeEventListener("bimdt_income_audit_sync", bump);
      window.removeEventListener("bimdt_income_updated", bump);
    };
  }, []);
  const [searchVoucherQuery, setSearchVoucherQuery] = useState("");
  
  // ক্যাপচার ৪৪_২: সংরক্ষিত আয় ভাউচার তালিকা হেডার সার্চ ও এক্সপোর্ট স্টেট
  const [tableSearchQuery, setTableSearchQuery] = useState("");
  const [isDownloadingSavedVouchersPdf, setIsDownloadingSavedVouchersPdf] = useState(false);

  // রিয়েল-টাইম শিক্ষার্থী আইডি ও নাম ভিত্তিক ফিল্টারিং
  const filteredVoucherTableList = useMemo(() => {
    if (!tableSearchQuery.trim()) return voucherList;
    const q = tableSearchQuery.trim().toLowerCase();
    return voucherList.filter((item) => {
      const sName = (item.studentName || "").toLowerCase();
      const sId = (item.studentId || "").toLowerCase();
      const vNo = (item.voucherNo || "").toLowerCase();
      const rNo = (item.receiptNo || item.billNo || "").toLowerCase();
      const cName = (item.course || item.courseName || "").toLowerCase();
      return (
        sName.includes(q) ||
        sId.includes(q) ||
        vNo.includes(q) ||
        rNo.includes(q) ||
        cName.includes(q)
      );
    });
  }, [voucherList, tableSearchQuery]);

  // ফিল্টারকৃত ভাউচার সমূহের মোট আদায়কৃত টাকা
  const totalFilteredVouchersAmount = useMemo(() => {
    return filteredVoucherTableList.reduce((acc, item) => {
      let val = 0;
      if (typeof item.totalPaid === "number") val = item.totalPaid;
      else if (typeof item.totalAmount === "number") val = item.totalAmount;
      else if (typeof item.totalCollected === "number") val = item.totalCollected;
      else if (typeof item.collectedAmount === "number") val = item.collectedAmount;
      else if (typeof item.amount === "number") val = item.amount;
      else if (typeof item.amount === "string") {
        const cleaned = item.amount.replace(/[^0-9]/g, "");
        val = Number(cleaned) || 0;
      }
      return acc + (val || 10000);
    }, 0);
  }, [filteredVoucherTableList]);

  // ক্যাপচার ৪৫_২: শিক্ষার্থী তথ্য পার্জ/মুছে ফেলার স্টেট ও হ্যান্ডলার
  const [showPurgeModal, setShowPurgeModal] = useState(false);
  const [purgeTarget, setPurgeTarget] = useState<{ id: string; name: string; count: number } | null>(null);

  const handleOpenPurgeModal = () => {
    let targetName = "";
    let targetId = "";
    let count = 0;

    const q = tableSearchQuery.trim().toLowerCase();
    if (q) {
      const matched = voucherList.filter((v) => {
        const sName = (v.studentName || "").toLowerCase();
        const sId = (v.studentId || "").toLowerCase();
        return sName.includes(q) || sId.includes(q);
      });
      if (matched.length > 0) {
        targetName = matched[0].studentName || tableSearchQuery;
        targetId = matched[0].studentId || "STU-2026-L002";
        count = matched.length;
      }
    }

    if (!targetName && filteredVoucherTableList.length > 0) {
      targetName = filteredVoucherTableList[0].studentName || "আদিবা সুলতানা (Adiba Sultana)";
      targetId = filteredVoucherTableList[0].studentId || "STU-2026-L002";
      count = voucherList.filter((v) => {
        const sId = (v.studentId || "").toLowerCase();
        return targetId && sId.includes(targetId.toLowerCase());
      }).length || filteredVoucherTableList.length;
    }

    if (!targetName) {
      targetName = "আদিবা সুলতানা (Adiba Sultana)";
      targetId = "STU-2026-L002";
      count = 3;
    }

    setPurgeTarget({ name: targetName, id: targetId, count });
    setShowPurgeModal(true);
  };

  const handleConfirmPurgeStudent = () => {
    if (!purgeTarget) return;

    const tId = (purgeTarget.id || "").toLowerCase().trim();
    const tName = (purgeTarget.name || "").toLowerCase().trim();

    // ১. React স্টেট থেকে ম্যাচিং শিক্ষার্থীর সকল ভাউচার মুছে ফেলা
    const updated = voucherList.filter((v) => {
      const vId = (v.studentId || "").toLowerCase().trim();
      const vName = (v.studentName || "").toLowerCase().trim();
      const matchId = tId && (vId === tId || vId.includes(tId) || tId.includes(vId));
      const matchName = tName && (vName === tName || vName.includes(tName) || tName.includes(vName));
      return !(matchId || matchName);
    });

    setVoucherList(updated);

    // ২. LocalStorage পারসিস্টেন্সে সিঙ্ক করা
    try {
      localStorage.setItem("bimdt_student_ledger_vouchers", JSON.stringify(updated));
      localStorage.setItem("bimdt_income_vouchers", JSON.stringify(updated));
      const purgedList: string[] = JSON.parse(localStorage.getItem("bimdt_purged_student_ids") || "[]");
      if (purgeTarget.id && !purgedList.includes(purgeTarget.id)) {
        purgedList.push(purgeTarget.id);
        localStorage.setItem("bimdt_purged_student_ids", JSON.stringify(purgedList));
      }
    } catch (e) {
      console.warn("Purge storage sync failed:", e);
    }

    setTableSearchQuery("");
    setShowPurgeModal(false);
    setPurgeTarget(null);
    triggerToast(`শিক্ষার্থী ${purgeTarget.name} (${purgeTarget.id})-এর সকল ভাউচার ডাটাবেজ থেকে স্থায়ীভাবে মুছে ফেলা হয়েছে।`);
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  // ফ্যাক্টরি রিসেট রিয়্যাক্টিভ লিসেনার (লিফটেড feeVouchers কখনো focus/storage ইভেন্টে ওভাররাইট হবে না)
  useEffect(() => {
    const handleFactoryReset = () => {
      setVoucherList([]);
      setStudents([]);
      setApplications([]);
      setStudentIdInput("");
      setSelectedStudentId("");
      setStudentData({
        name: "",
        course: "",
        session: "",
        yearSemester: "",
        batch: "",
        regNo: "",
        totalContractFee: 0,
        previousDue: 0,
        admissionDate: "",
        lastPaidDate: "",
        sectorBreakdown: {},
        sectorHistory: {}
      });
      setFeeRows([]);
    };

    window.addEventListener("bunc_clean_factory_reset", handleFactoryReset);
    window.addEventListener("bimdt_db_purged", handleFactoryReset);
    window.addEventListener("bunc_erp_complete_reset", handleFactoryReset);
    window.addEventListener("bunc_factory_reset_triggered", handleFactoryReset);
    window.addEventListener("bunc_system_data_wiped", handleFactoryReset);
    window.addEventListener("erp_database_reset", handleFactoryReset);

    return () => {
      window.removeEventListener("bunc_clean_factory_reset", handleFactoryReset);
      window.removeEventListener("bimdt_db_purged", handleFactoryReset);
      window.removeEventListener("bunc_erp_complete_reset", handleFactoryReset);
      window.removeEventListener("bunc_factory_reset_triggered", handleFactoryReset);
      window.removeEventListener("bunc_system_data_wiped", handleFactoryReset);
      window.removeEventListener("erp_database_reset", handleFactoryReset);
    };
  }, []);

  // লোকাল স্টোরেজে সিঙ্ক (খালি অ্যারে দিয়ে কখনোই বিদ্যমান স্টোরেজ ওভাররাইট করা হবে না)
  useEffect(() => {
    if (!Array.isArray(students) || students.length === 0) return;
    try {
      localStorage.setItem("bimdt_student_accounts_db", JSON.stringify(students));
      const records = students.map((s) => ({
        id: s.id,
        name: s.name,
        course: s.course,
        yearSemester: s.yearSemester || `${s.currentYear}ম বর্ষ / ${s.currentSemester}ম সেমিস্টার`,
        batch: s.batch,
        regNo: s.regNo,
        totalContractFee: s.totalContractFee,
        previousDue: s.previousDue,
        lastPaidDate: s.lastPaidDate,
        currentYear: s.currentYear,
        currentSemester: s.currentSemester,
        feeDurationYears: s.feeDurationYears,
        feeSectors: s.feeSectors,
        feeStructure: s.feeStructure,
        sectorBreakdown: s.sectorBreakdown,
        sectorHistory: s.sectorHistory
      }));
      localStorage.setItem("bimdt_student_records", JSON.stringify(records));
    } catch (e) {
      console.error("Local storage error:", e);
    }
  }, [students]);

  // ২. টাইপ করা আইডি দিয়ে শিক্ষার্থী খোঁজার নির্ভুল লজিক (Case & Trim Insensitive)
  const currentStudent = useMemo(() => {
    if (studentData.name && studentData.name !== "শিক্ষার্থী পাওয়া যায়নি") {
      const cleanInput = (studentIdInput || selectedStudentId).trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
      const freshStudents = loadAllStudents();
      const matched =
        freshStudents.find((s) => {
          const sClean = String(s.id || (s as any).studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
          return sClean === cleanInput;
        }) ||
        students.find((s) => {
          const sClean = String(s.id || (s as any).studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
          return sClean === cleanInput;
        });

      return {
        id: studentIdInput || selectedStudentId,
        name: studentData.name,
        course: studentData.course,
        yearSemester: studentData.yearSemester,
        currentYear: matched?.currentYear || 1,
        currentSemester: matched?.currentSemester || 1,
        batch: studentData.batch,
        regNo: studentData.regNo,
        totalContractFee: parseSafeNumber(studentData.totalContractFee) || parseSafeNumber(matched?.totalContractFee) || 0,
        previousDue: parseSafeNumber(studentData.previousDue ?? matched?.previousDue ?? 0),
        admissionDate: studentData.admissionDate || matched?.admissionDate || "2026-01-01",
        lastPaidDate: studentData.lastPaidDate || matched?.lastPaidDate || "2026-04-15",
        practicalFee: studentData.practicalFee ?? matched?.practicalFee,
        feeDurationYears: parseSafeNumber((studentData as any).feeDurationYears || matched?.feeDurationYears) || 4,
        feeSectors: (studentData as any).feeSectors || matched?.feeSectors,
        feeStructure: (studentData as any).feeStructure || matched?.feeStructure || matched?.feeSectors,
        sectorContracts: (studentData as any).sectorContracts || matched?.sectorContracts,
        sectorBreakdown: studentData.sectorBreakdown || matched?.sectorBreakdown,
        isCleared: matched?.isCleared || false,
        sectorHistory: studentData.sectorHistory || matched?.sectorHistory || {}
      };
    }

    if (!selectedStudentId || !selectedStudentId.trim()) {
      return {
        id: "",
        name: "",
        course: "",
        yearSemester: "",
        currentYear: 1,
        currentSemester: 1,
        batch: "",
        regNo: "",
        totalContractFee: 0,
        previousDue: 0,
        admissionDate: "2026-01-01",
        lastPaidDate: "2026-04-15",
        isCleared: false,
        sectorHistory: {}
      };
    }

    const cleanQuery = selectedStudentId.trim().toLowerCase();

    // টাইপিং বা রেন্ডারে সরাসরি ফ্রেশ ডাটা নেওয়া
    const freshStudents = loadAllStudents();

    // আইডি দিয়ে খোঁজা (যেমন: STU-26-D001)
    let matched = freshStudents.find((s) => s.id && s.id.toLowerCase() === cleanQuery);
    if (!matched) {
      matched = students.find((s) => s.id && s.id.toLowerCase() === cleanQuery);
    }
    if (matched) return matched;

    // যদি হুবহু না মেলে তবে আংশিক মিল খোঁজা
    const partialMatch =
      freshStudents.find((s) => s.id && s.id.toLowerCase().includes(cleanQuery)) ||
      students.find((s) => s.id && s.id.toLowerCase().includes(cleanQuery));
    if (partialMatch) return partialMatch;

    return {
      id: selectedStudentId,
      name: "",
      course: "",
      yearSemester: "",
      currentYear: 1,
      currentSemester: 1,
      batch: "",
      regNo: "",
      totalContractFee: 0,
      previousDue: 0,
      admissionDate: "2026-01-01",
      lastPaidDate: "2026-04-15",
      isCleared: false,
      sectorHistory: {}
    };
  }, [students, selectedStudentId, studentData, studentIdInput]);

  // মডালে টাইপ করা আইডি দিয়ে শিক্ষার্থী খোঁজার নির্ভুল লজিক
  const modalStudent = useMemo(() => {
    if (!modalStudentId || !modalStudentId.trim()) {
      return currentStudent;
    }
    const cleanQuery = modalStudentId.trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");

    // ১. প্রথমে বর্তমান নির্বাচিত শিক্ষার্থী চেক
    if (currentStudent && String(currentStudent.id).toLowerCase().replace(/[^a-zA-Z0-9]/g, "") === cleanQuery) {
      return currentStudent;
    }

    // ২. স্টুডেন্ট স্টেট ও লোকাল স্টোরেজ থেকে শিক্ষার্থী চেক
    const freshStudents = loadAllStudents();
    let matched =
      freshStudents.find((s) => {
        const sClean = String(s.id || (s as any).studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
        return sClean === cleanQuery;
      }) ||
      students.find((s) => {
        const sClean = String(s.id || (s as any).studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
        return sClean === cleanQuery;
      });

    // ৩. আংশিক মিল চেক
    if (!matched && cleanQuery.length >= 3) {
      matched =
        freshStudents.find((s) => {
          const sClean = String(s.id || (s as any).studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
          return sClean.includes(cleanQuery) || cleanQuery.includes(sClean);
        }) ||
        students.find((s) => {
          const sClean = String(s.id || (s as any).studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
          return sClean.includes(cleanQuery) || cleanQuery.includes(sClean);
        });
    }

    // ৪. ব্রাউজারের অন্যান্য লোকাল স্টোরেজ কি স্ক্যান করা
    if (!matched) {
      try {
        const keysToCheck = [
          "bimdt_students_database",
          "bimdt_complete_admission_db",
          "admitted_students",
          "bimdt_student_records",
          "bimdt_student_accounts_db",
          "students_database",
          "bimdt_admitted_students"
        ];
        for (const k of keysToCheck) {
          const raw = localStorage.getItem(k);
          if (raw) {
            const list = JSON.parse(raw);
            if (Array.isArray(list)) {
              const found = list.find((s: any) => {
                const sClean = String(s.id || s.studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
                return sClean === cleanQuery || sClean.includes(cleanQuery);
              });
              if (found) {
                matched = {
                  id: found.id || found.studentId || modalStudentId,
                  name: found.name || found.studentName || "",
                  course: found.course || found.courseName || "",
                  yearSemester: found.yearSemester || `${found.currentYear || 1}ম বর্ষ / ${found.currentSemester || 1}ম সেমিস্টার`,
                  currentYear: Number(found.currentYear) || 1,
                  currentSemester: Number(found.currentSemester) || 1,
                  batch: found.batch || found.batchNo || "",
                  regNo: found.regNo || "",
                  totalContractFee: parseSafeNumber(found.totalContractFee || found.contractTotalFee || found.totalFee) || 0,
                  previousDue: parseSafeNumber(found.previousDue ?? found.currentDue ?? 0),
                  admissionDate: found.admissionDate || "2026-01-01",
                  lastPaidDate: found.lastPaidDate || "2026-04-15",
                  feeDurationYears: parseSafeNumber(found.feeDurationYears) || 4,
                  feeSectors: found.feeSectors || found.feeStructure || found.contractFees,
                  feeStructure: found.feeStructure || found.feeSectors || found.contractFees,
                  sectorContracts: found.sectorContracts,
                  isCleared: Boolean(found.isCleared),
                  sectorBreakdown: found.sectorBreakdown || {},
                  sectorHistory: found.sectorHistory || {}
                };
                break;
              }
            }
          }
        }
      } catch {}
    }

    if (matched) {
      return matched;
    }

    return {
      id: modalStudentId,
      name: "শিক্ষার্থী পাওয়া যায়নি",
      course: "—",
      yearSemester: "—",
      currentYear: 1,
      currentSemester: 1,
      batch: "—",
      regNo: "—",
      totalContractFee: 0,
      previousDue: 0,
      admissionDate: "2026-01-01",
      lastPaidDate: "2026-01-01",
      isCleared: false,
      sectorBreakdown: {},
      sectorHistory: {}
    };
  }, [modalStudentId, currentStudent, students]);

  // যখনই মডাল ওপেন হবে, বর্তমান শিক্ষার্থীর আইডি দিয়ে ইনিশিয়ালাইজ হবে
  useEffect(() => {
    if (showHistoryModal && currentStudent?.id && currentStudent.name !== "শিক্ষার্থী পাওয়া যায়নি") {
      setModalStudentId(currentStudent.id);
      setIsLedgerBlank(false);
    }
  }, [showHistoryModal, currentStudent?.id, currentStudent?.name]);

  // শিক্ষার্থী থেকে প্রাপ্ত ১ম মাসের তারিখ এবং সর্বশেষ জমার তারিখ
  const studentAdmissionDate =
    studentData.name && studentData.name !== "শিক্ষার্থী পাওয়া যায়নি"
      ? (studentData.admissionDate || "2026-01-01")
      : (currentStudent?.admissionDate || "2026-01-01");

  const studentLastPaidDate =
    studentData.name && studentData.name !== "শিক্ষার্থী পাওয়া যায়নি"
      ? (studentData.lastPaidDate || studentAdmissionDate)
      : (currentStudent?.lastPaidDate || studentAdmissionDate);

  const effectivePreviousDue =
    studentData.name && studentData.name !== "শিক্ষার্থী পাওয়া যায়নি"
      ? parseSafeNumber(studentData.previousDue)
      : parseSafeNumber(currentStudent?.previousDue || 0);

  const effectiveSectorBreakdown =
    studentData.name && studentData.name !== "শিক্ষার্থী পাওয়া যায়নি"
      ? (studentData.sectorBreakdown || {})
      : (currentStudent?.sectorBreakdown || {});

  const effectiveContractFee =
    studentData.name && studentData.name !== "শিক্ষার্থী পাওয়া যায়নি"
      ? Math.max(0, parseSafeNumber(studentData.totalContractFee))
      : Math.max(0, parseSafeNumber(currentStudent?.totalContractFee));

  const activeStudent = useMemo(() => {
    const base = currentStudent || {
      id: selectedStudentId,
      name: "",
      course: "",
      yearSemester: "",
      batch: "",
      regNo: "",
      totalContractFee: 0,
      previousDue: 0,
      admissionDate: "2026-01-01",
      lastPaidDate: "2026-01-01"
    };

    if (studentData.name && studentData.name !== "শিক্ষার্থী পাওয়া যায়নি") {
      return {
        ...base,
        ...studentData,
        admissionDate: studentAdmissionDate,
        lastPaidDate: studentLastPaidDate,
        previousDue: effectivePreviousDue,
        totalContractFee: effectiveContractFee,
        sectorBreakdown: effectiveSectorBreakdown
      };
    }
    return {
      ...base,
      admissionDate: studentAdmissionDate,
      lastPaidDate: studentLastPaidDate,
      previousDue: effectivePreviousDue,
      totalContractFee: effectiveContractFee,
      sectorBreakdown: effectiveSectorBreakdown
    };
  }, [
    currentStudent,
    studentData,
    selectedStudentId,
    studentAdmissionDate,
    studentLastPaidDate,
    effectivePreviousDue,
    effectiveContractFee,
    effectiveSectorBreakdown
  ]);

  // দিন বাদে মাস-ভিত্তিক ব্যবধান বের করার ফর্মুলা (totalMonths = Math.max(0, (currentYear - refYear) * 12 + (currentMonth - refMonth)))
  const calculateMonthCount = (startStr: string, endStr: string) => {
    return calculateStrictMonthDiff(startStr, endStr);
  };
  const getMonthDifference = calculateMonthCount;

  // খাতের মাল্টিপল এন্ট্রি সারি
  const [feeRows, setFeeRows] = useState<FeeRowItem[]>(() => {
    const defaultCat = "মাসিক বেতন";
    const defaultStudent = INITIAL_STUDENTS[0];
    const hasPrior = defaultStudent ? hasSectorPaymentHistory(defaultStudent, defaultCat) : false;
    const chosenType = hasPrior ? "last" : "first";
    const startDate = chosenType === "first"
      ? (defaultStudent?.admissionDate || "2026-01-01")
      : (defaultStudent ? getSectorLastPaidDate(defaultStudent, defaultCat) : "2026-01-01");
    const initialMonths = 0;
    const initialMonthly = 0;
    const initialRunning = 0;
    const initialPaid = 0;
    return [
      {
        id: 1,
        category: defaultCat,
        isRecurring: true,
        selectedDateType: chosenType,
        dateType: chosenType === "first" ? "admission" : "lastPaid",
        lastDate: startDate,
        currentDate: new Date().toISOString().split("T")[0],
        monthsCount: initialMonths,
        monthlyFee: initialMonthly,
        contractFee: 0,
        runningDue: initialRunning,
        currentDue: 0,
        paidAmount: initialPaid,
        note: ""
      }
    ];
  });

  // ✅ দুটি বিকল্প টগল স্টেট: "four_year" (চার বছরের চুক্তির ফি) অথবা "extra_semester" (অতিরিক্ত সেমিস্টার ফি)
  const [dualLogicActiveOption, setDualLogicActiveOption] = useState<"four_year" | "extra_semester">("four_year");
  const [extendedOverstayMonths, setExtendedOverstayMonths] = useState<number>(24);

  // নির্বাচিত শিক্ষার্থীর ভর্তি ফরমে সংরক্ষিত ৪ বছরের চুক্তির খাতসমূহ (Capture 02 & 05: ডায়নামিক ড্রপডাউন তালিকা)
  const studentContractHeadOptions = useMemo(() => {
    const stuFees = getStudentFeeStructureList(activeStudent);
    if (stuFees.length > 0) {
      return stuFees.map((s) => ({
        value: s.sectorName,
        label: `${s.sectorName} (চুক্তি: ৳${Math.max(0, parseSafeNumber(s.amount)).toLocaleString()})`,
        amount: Math.max(0, parseSafeNumber(s.amount))
      }));
    }
    return RECURRING_SECTORS.map((c) => {
      const amt = getSectorContractAmount(activeStudent, c);
      return {
        value: c,
        label: amt > 0 ? `${c} (চুক্তি: ৳${amt.toLocaleString()})` : c,
        amount: amt
      };
    });
  }, [activeStudent]);

  const lastSyncedStudentSigRef = useRef<string>("");

  // শিক্ষার্থী বা তারিখ পরিবর্তনের সাথে সাথে সিঙ্ক (LOCKED_DUAL_FEE_ENGINE_V2: ৪৮ মাসে বিভাজন ও ১ম মাসের তারিখ লক সিঙ্ক)
  useEffect(() => {
    const stuFees = getStudentFeeStructureList(activeStudent);
    const totalMonths = Math.max(1, (parseSafeNumber((activeStudent as any)?.feeDurationYears) || 4) * 12);
    const hasStudentId = Boolean(studentIdInput && studentIdInput.trim());
    const currentSig = `${hasStudentId ? (activeStudent?.id || studentIdInput.trim()) : ""}__${parseSafeNumber(activeStudent?.totalContractFee)}__${stuFees.map((s) => `${s.sectorName}:${s.amount}`).join("|")}`;
    const studentChanged = lastSyncedStudentSigRef.current !== currentSig;
    lastSyncedStudentSigRef.current = currentSig;

    setFeeRows((prev) =>
      prev.map((r) => {
        if (r.isRecurring) {
          if (!hasStudentId) {
            if (
              !r.isRefDateUnlocked &&
              !r.manualLastPaidDate &&
              !r.manualFirstMonthDate &&
              r.monthsCount === 0 &&
              r.runningDue === 0 &&
              r.contractFee === 0 &&
              r.currentDue === 0 &&
              r.paidAmount === 0
            ) {
              return r;
            }
            return {
              ...r,
              isRefDateUnlocked: false,
              manualLastPaidDate: undefined,
              manualFirstMonthDate: undefined,
              monthsCount: 0,
              runningDue: 0,
              contractFee: 0,
              currentDue: 0,
              paidAmount: 0,
              extraMonthsCount: 0,
              extraMonthlyFee: 0,
              extraSemesterFee: 0
            };
          }

          let effectiveCategory = r.category;
          if (stuFees.length > 0) {
            const matchedHead = stuFees.find((s) => isSameFeeCategory(s.sectorName, r.category));
            if (matchedHead) {
              effectiveCategory = matchedHead.sectorName;
            } else if (studentChanged) {
              effectiveCategory = stuFees[0].sectorName;
            }
          }

          const hasPrior = hasSectorPaymentHistory(activeStudent, effectiveCategory);
          const firstMonthInfo = getSectorFirstMonthDate(activeStudent, effectiveCategory);
          const finalDateType: "first" | "last" = studentChanged
            ? (hasPrior ? "last" : "first")
            : (r.selectedDateType === "first" || r.selectedDateType === "last"
                ? r.selectedDateType
                : (hasPrior ? "last" : "first"));
          const isAdmission = finalDateType === "first";
          const manualFirstDate = !studentChanged && r.manualFirstMonthDate
            ? r.manualFirstMonthDate
            : (!firstMonthInfo.isLocked && r.firstMonthDate && !studentChanged
                ? r.firstMonthDate
                : firstMonthInfo.date);
          const effectiveLastPaidDate = !studentChanged && r.manualLastPaidDate
            ? r.manualLastPaidDate
            : getSectorLastPaidDate(activeStudent, effectiveCategory);
          const effectiveDate = isAdmission ? manualFirstDate : effectiveLastPaidDate;
          const months = calculateMonthCount(effectiveDate, r.currentDate);
          const headContractAmount = getSectorContractAmount(activeStudent, effectiveCategory);
          const previousRemainingContract = getSectorRemainingContractBalance(activeStudent, effectiveCategory);
          const matchedFeeEntry = stuFees.find((s) => isSameFeeCategory(s.sectorName, effectiveCategory));
          const computedMonthly =
            headContractAmount > 0
              ? Math.round(headContractAmount / totalMonths)
              : (matchedFeeEntry?.monthlyRate ? parseSafeNumber(matchedFeeEntry.monthlyRate) : 0);
          const monthly = studentChanged ? computedMonthly : (r.monthlyFee > 0 ? r.monthlyFee : computedMonthly);
          const autoPaid = studentChanged ? Math.min(previousRemainingContract, months * monthly) : r.paidAmount;

          const updated: FeeRowItem = {
            ...r,
            category: effectiveCategory,
            isRecurring: true,
            selectedDateType: finalDateType,
            dateType: isAdmission ? "admission" : "lastPaid",
            firstMonthDate: manualFirstDate,
            lastDate: effectiveDate,
            monthsCount: months,
            monthlyFee: monthly,
            contractFee: previousRemainingContract,
            paidAmount: autoPaid,
            ...(studentChanged
              ? {
                  isRefDateUnlocked: false,
                  manualLastPaidDate: undefined,
                  manualFirstMonthDate: undefined,
                  extraMonthsCount: undefined,
                  extraMonthlyFee: undefined,
                  extraSemesterFee: 0
                }
              : {})
          };

          const dues = calculateRowDues(updated, activeStudent);
          updated.contractFee = dues.contractBalance;
          updated.runningDue = dues.runningDue;
          updated.currentDue = dues.currentDue;

          return updated;
        }
        return r;
      })
    );
  }, [
    studentIdInput,
    activeStudent,
    studentAdmissionDate,
    studentLastPaidDate,
    savedVouchers
  ]);

  // নতুন সারি যোগ
  const handleAddRow = () => {
    const stuFees = getStudentFeeStructureList(activeStudent);
    const defaultCat = stuFees.length > 0 ? stuFees[0].sectorName : "মাসিক বেতন";
    const isRec = isRecurringSector(defaultCat, activeStudent);
    const hasPrior = hasSectorPaymentHistory(activeStudent, defaultCat);
    const firstMonthInfo = getSectorFirstMonthDate(activeStudent, defaultCat);
    const chosenType = hasPrior ? "last" : "first";
    const startDate = chosenType === "first"
      ? firstMonthInfo.date
      : getSectorLastPaidDate(activeStudent, defaultCat);
    const months = isRec ? calculateMonthCount(startDate, paymentDate) : 0;
    const totalMonths = Math.max(1, (parseSafeNumber((activeStudent as any)?.feeDurationYears) || 4) * 12);
    const headContractAmount = getSectorContractAmount(activeStudent, defaultCat);
    const previousRemainingContract = getSectorRemainingContractBalance(activeStudent, defaultCat);
    const monthly = isRec && headContractAmount > 0 ? Math.round(headContractAmount / totalMonths) : 0;
    const autoPaid = isRec ? Math.min(previousRemainingContract, months * monthly) : 0;

    const newRow: FeeRowItem = {
      id: Date.now(),
      category: defaultCat,
      isRecurring: isRec,
      selectedDateType: chosenType,
      dateType: chosenType === "first" ? "admission" : "lastPaid",
      firstMonthDate: firstMonthInfo.date,
      lastDate: startDate,
      currentDate: paymentDate,
      monthsCount: months,
      monthlyFee: monthly,
      contractFee: previousRemainingContract,
      runningDue: 0,
      currentDue: previousRemainingContract,
      paidAmount: autoPaid,
      extraSemesterFee: 0,
      note: ""
    };

    const dues = calculateRowDues(newRow, activeStudent);
    newRow.contractFee = dues.contractBalance;
    newRow.runningDue = dues.runningDue;
    newRow.currentDue = dues.currentDue;

    setFeeRows([...feeRows, newRow]);
  };

  const handleRemoveRow = (id: number) => {
    if (feeRows.length === 1) {
      triggerToast("কমপক্ষে একটি খাতের এন্ট্রি থাকতে হবে!");
      return;
    }
    setFeeRows(feeRows.filter((r) => r.id !== id));
  };

  // রিয়েল-টাইম হ্যান্ডলার (date-type, category, paidAmount, currentDate, monthlyFee, firstMonthDate, extraSemesterFee)
  const handleRowChange = (id: number, field: keyof FeeRowItem, val: any) => {
    const stuFees = getStudentFeeStructureList(activeStudent);
    const totalMonths = Math.max(1, (parseSafeNumber((activeStudent as any)?.feeDurationYears) || 4) * 12);

    setFeeRows((prevRows) =>
      prevRows.map((row) => {
        if (row.id !== id) return row;

        const updated: FeeRowItem = { ...row, [field]: val };

        const getEffectiveStartDate = (dtType: string, catName?: string, firstOverride?: string, lastOverride?: string) => {
          const category = catName || updated.category;
          if (dtType === "admission" || dtType === "first") {
            if (firstOverride || updated.manualFirstMonthDate) {
              return firstOverride || updated.manualFirstMonthDate!;
            }
            const firstInfo = getSectorFirstMonthDate(activeStudent, category);
            return firstInfo.isLocked ? firstInfo.date : (updated.firstMonthDate || firstInfo.date);
          }
          return lastOverride || updated.manualLastPaidDate || getSectorLastPaidDate(activeStudent, category);
        };

        // ১. "১ম মাসের শুরুর তারিখ" বনাম "সর্বশেষ জমার তারিখ" ড্রপডাউন পরিবর্তন
        if (field === "selectedDateType" || field === "dateType") {
          const finalType: "first" | "last" = val === "first" || val === "admission" ? "first" : "last";
          const isFirst = finalType === "first";
          const firstInfo = getSectorFirstMonthDate(activeStudent, updated.category);
          updated.selectedDateType = finalType;
          updated.dateType = isFirst ? "admission" : "lastPaid";
          if (!updated.manualFirstMonthDate && (!updated.firstMonthDate || firstInfo.isLocked)) {
            updated.firstMonthDate = firstInfo.date;
          }
          const startDate = getEffectiveStartDate(updated.selectedDateType, updated.category, updated.manualFirstMonthDate, updated.manualLastPaidDate);
          updated.lastDate = startDate;
          if (updated.isRecurring) {
            updated.monthsCount = calculateMonthCount(startDate, updated.currentDate);
            const remainingBal = getSectorRemainingContractBalance(activeStudent, updated.category);
            updated.contractFee = remainingBal;
            updated.paidAmount = Math.min(remainingBal, updated.monthsCount * parseSafeNumber(updated.monthlyFee));
            const dues = calculateRowDues(updated, activeStudent);
            updated.contractFee = dues.contractBalance;
            updated.runningDue = dues.runningDue;
            updated.currentDue = dues.currentDue;
          }
        }

        // ১.ক ১ম মাসের জমার তারিখ ম্যানুয়াল পরিবর্তন (১ম পেমেন্ট অথবা অ্যাডমিন আনলকড অবস্থায়)
        if (field === "firstMonthDate" && updated.isRecurring) {
          const firstInfo = getSectorFirstMonthDate(activeStudent, updated.category);
          const canEdit = Boolean(updated.isRefDateUnlocked) || !firstInfo.isLocked;
          const nextFirst = canEdit ? String(val || firstInfo.date) : firstInfo.date;
          updated.firstMonthDate = nextFirst;
          if (updated.isRefDateUnlocked) {
            updated.manualFirstMonthDate = nextFirst;
          }
          updated.lastDate = nextFirst;
          updated.monthsCount = calculateMonthCount(nextFirst, updated.currentDate);
          const remainingBal = getSectorRemainingContractBalance(activeStudent, updated.category);
          updated.paidAmount = Math.min(remainingBal, updated.monthsCount * parseSafeNumber(updated.monthlyFee));
          const dues = calculateRowDues(updated, activeStudent);
          updated.contractFee = dues.contractBalance;
          updated.runningDue = dues.runningDue;
          updated.currentDue = dues.currentDue;
        }

        // ১.খ সর্বশেষ জমার তারিখ অ্যাডমিন ম্যানুয়াল পরিবর্তন (আনলকড অবস্থায় লাইভ মাস ও বকেয়া পুনর্গণনা)
        if (field === "manualLastPaidDate" && updated.isRecurring) {
          const nextLast = String(val || getSectorLastPaidDate(activeStudent, updated.category));
          updated.manualLastPaidDate = nextLast;
          updated.lastDate = nextLast;
          updated.selectedDateType = "last";
          updated.dateType = "lastPaid";
          updated.monthsCount = calculateMonthCount(nextLast, updated.currentDate);
          const remainingBal = getSectorRemainingContractBalance(activeStudent, updated.category);
          updated.paidAmount = Math.min(remainingBal, updated.monthsCount * parseSafeNumber(updated.monthlyFee));
          const dues = calculateRowDues(updated, activeStudent);
          updated.contractFee = dues.contractBalance;
          updated.runningDue = dues.runningDue;
          updated.currentDue = dues.currentDue;
        }

        // ২. ক্যাটাগরি / খাতের নাম পরিবর্তন (শিক্ষার্থীর ভর্তি ফরমের হুবহু চুক্তি খাত ও অঙ্ক সিঙ্ক)
        if (field === "category") {
          const exactStuMatch = stuFees.find((s) => isSameFeeCategory(s.sectorName, val));
          const resolvedCat = exactStuMatch ? exactStuMatch.sectorName : (stuFees.length > 0 ? val : normalizeCategory(val));
          const isRec = isRecurringSector(resolvedCat, activeStudent);
          updated.category = resolvedCat;
          updated.isRecurring = isRec;
          updated.isRefDateUnlocked = false;
          updated.manualLastPaidDate = undefined;
          updated.manualFirstMonthDate = undefined;
          updated.extraMonthsCount = undefined;
          updated.extraMonthlyFee = undefined;
          updated.extraSemesterFee = 0;
          if (isRec) {
            const hasPrior = hasSectorPaymentHistory(activeStudent, resolvedCat);
            const firstInfo = getSectorFirstMonthDate(activeStudent, resolvedCat);
            const chosenType = hasPrior ? "last" : "first";
            updated.selectedDateType = chosenType;
            updated.dateType = chosenType === "first" ? "admission" : "lastPaid";
            updated.firstMonthDate = firstInfo.date;
            const startDate = chosenType === "first"
              ? firstInfo.date
              : getSectorLastPaidDate(activeStudent, resolvedCat);
            updated.lastDate = startDate;
            updated.monthsCount = calculateMonthCount(startDate, updated.currentDate);

            // শিক্ষার্থী ভর্তি ফরম থেকে সংশ্লিষ্ট খাতের হুবহু ৪ বছরের চুক্তি ফি ও অবশিষ্ট ব্যালেন্স
            const sectorContractTotal = getSectorContractAmount(activeStudent, resolvedCat);
            const sectorRemainingBalance = getSectorRemainingContractBalance(activeStudent, resolvedCat);
            updated.contractFee = sectorRemainingBalance;

            // প্রতি মাসের ফি = Math.round(headContractTotal / 48)
            const calcMonthly =
              sectorContractTotal > 0
                ? Math.round(sectorContractTotal / totalMonths)
                : (exactStuMatch?.monthlyRate ? parseSafeNumber(exactStuMatch.monthlyRate) : 0);
            updated.monthlyFee = calcMonthly;

            // ফর্মুলা: paidAmount = Math.min(remainingBalance, monthsCount * monthlyFee)
            updated.paidAmount = Math.min(sectorRemainingBalance, updated.monthsCount * calcMonthly);

            // বকেয়া পুনর্গণনা
            const dues = calculateRowDues(updated, activeStudent);
            updated.contractFee = dues.contractBalance;
            updated.runningDue = dues.runningDue;
            updated.currentDue = dues.currentDue;
          } else {
            updated.monthsCount = 0;
            updated.monthlyFee = 0;
            updated.contractFee = 0;
            updated.runningDue = 0;
            updated.currentDue = 0;
            updated.paidAmount = 0;
          }
        }

        // ৩. বর্তমান জমার তারিখ পরিবর্তন
        if (field === "currentDate" && updated.isRecurring) {
          const isFirst = updated.selectedDateType === "first" || updated.dateType === "admission";
          const startDate = getEffectiveStartDate(isFirst ? "first" : "last");
          updated.lastDate = startDate;
          updated.monthsCount = calculateMonthCount(startDate, val);
          const remainingBal = getSectorRemainingContractBalance(activeStudent, updated.category);
          updated.paidAmount = Math.min(remainingBal, updated.monthsCount * parseSafeNumber(updated.monthlyFee));
          const dues = calculateRowDues(updated, activeStudent);
          updated.contractFee = dues.contractBalance;
          updated.runningDue = dues.runningDue;
          updated.currentDue = dues.currentDue;
        }

        // ৪. প্রতি মাসের ফি পরিবর্তন
        if (field === "monthlyFee" && updated.isRecurring) {
          const newMonthlyFee = Math.max(0, parseSafeNumber(val));
          updated.monthlyFee = newMonthlyFee;
          const remainingBal = getSectorRemainingContractBalance(activeStudent, updated.category);
          updated.paidAmount = Math.min(remainingBal, parseSafeNumber(updated.monthsCount) * newMonthlyFee);
          const dues = calculateRowDues(updated, activeStudent);
          updated.contractFee = dues.contractBalance;
          updated.runningDue = dues.runningDue;
          updated.currentDue = dues.currentDue;
        }

        // ৫. আদায়কৃত টাকা পরিবর্তন (ম্যানুয়েল ওভাররাইড)
        if (field === "paidAmount") {
          updated.paidAmount = Math.max(0, parseSafeNumber(val));
          const dues = calculateRowDues(updated, activeStudent);
          updated.contractFee = dues.contractBalance;
          updated.runningDue = dues.runningDue;
          updated.currentDue = dues.currentDue;
        }

        // ৬. আর্থিক মওকুফ পরিবর্তন (ম্যানুয়েল ওভাররাইড)
        if (field === "waiver") {
          updated.waiver = Math.max(0, parseSafeNumber(val));
          const dues = calculateRowDues(updated, activeStudent);
          updated.contractFee = dues.contractBalance;
          updated.runningDue = dues.runningDue;
          updated.currentDue = dues.currentDue;
        }

        return updated;
      })
    );
  };

  // মোট জমা ও বকেয়া হিসাব
  const totalFixedPaid = useMemo(() => {
    return feeRows
      .filter((r) => !r.isRecurring && !isRecurringSector(r.category, activeStudent))
      .reduce((sum, r) => sum + (parseSafeNumber(r.paidAmount) || 0), 0);
  }, [feeRows, activeStudent]);

  const totalRecurringPaid = useMemo(() => {
    return feeRows
      .filter((r) => r.isRecurring || isRecurringSector(r.category, activeStudent))
      .reduce((sum, r) => sum + (parseSafeNumber(r.paidAmount) || 0), 0);
  }, [feeRows, activeStudent]);

  const totalRecurringWaiver = useMemo(() => {
    return feeRows
      .filter((r) => r.isRecurring || isRecurringSector(r.category, activeStudent))
      .reduce((sum, r) => sum + (parseSafeNumber(r.waiver) || 0), 0);
  }, [feeRows, activeStudent]);

  const totalNewRecurringDue = useMemo(() => {
    return feeRows
      .filter((r) => r.isRecurring || isRecurringSector(r.category, activeStudent))
      .reduce((sum, r) => sum + (parseSafeNumber(r.runningDue) || 0), 0);
  }, [feeRows, activeStudent]);

  // চার বছরের সর্বমোট চুক্তি ফি (ভর্তি ফরমের হুবহু সমষ্টি — কোনো হার্ডকোডেড ফলব্যাক নয়)
  const fourYearContractFee = useMemo(() => {
    if (isTemp) return 0;
    const stuFees = getStudentFeeStructureList(activeStudent);
    if (stuFees.length > 0) {
      return stuFees.reduce((sum, s) => sum + Math.max(0, parseSafeNumber(s.amount)), 0);
    }
    return Math.max(
      0,
      parseSafeNumber(
        studentData.totalContractFee ||
        activeStudent?.totalContractFee ||
        currentStudent?.totalContractFee ||
        0
      )
    );
  }, [isTemp, activeStudent, studentData.totalContractFee, currentStudent?.totalContractFee]);

  // শিক্ষার্থীর রিকারিং খাতসমূহে এ যাবৎ মোট পরিশোধিত টাকার সমষ্টি (এডিট করা ভাউচার বাদে)
  const pastRecurringPaid = useMemo(() => {
    if (isTemp) return 0;
    const target = activeStudent || currentStudent || studentData;
    return getStudentHistoricalRecurringPaid(target, editingVoucherNo);
  }, [isTemp, activeStudent, currentStudent, studentData, savedVouchers, editingVoucherNo]);

  // বর্তমান বকেয়া (TAB A: ৪ বছরের চুক্তির রিকারিং)
  const currentRecurringDueRealtime = useMemo(() => {
    if (isTemp) return 0;
    const remaining = fourYearContractFee - pastRecurringPaid - totalRecurringPaid - totalRecurringWaiver;
    return Math.max(0, remaining);
  }, [isTemp, fourYearContractFee, pastRecurringPaid, totalRecurringPaid, totalRecurringWaiver]);

  // TAB B: অতিরিক্ত সেমিস্টার ফি — একক শেয়ার্ড হিসাব হেল্পার (Capture 11, 12 & 13)
  const getExtraSemesterRowCalc = (row: FeeRowItem) => {
    const isEmptyId = !studentIdInput || !studentIdInput.trim();
    const target = activeStudent || currentStudent;
    const syncedLastPaidInfo = getExtraSemesterSyncedLastPaidDate(
      target,
      row.category,
      row.firstMonthDate
    );
    const totalContractMonths = Math.max(1, (parseSafeNumber((target as any)?.feeDurationYears) || 4) * 12);
    const headContractTotal = isEmptyId ? 0 : getSectorContractAmount(target, row.category);
    const headPreviousDue = isEmptyId ? 0 : getSectorRemainingContractBalance(target, row.category);
    const autoMonthlyRate =
      headContractTotal > 0
        ? Math.round(headContractTotal / totalContractMonths)
        : (isEmptyId ? 0 : Math.max(0, parseSafeNumber(row.monthlyFee)));
    const autoMonths =
      isEmptyId || !syncedLastPaidInfo.date
        ? 0
        : calculateStrictMonthDiff(syncedLastPaidInfo.date, row.currentDate || paymentDate);
    const extraMonths = isEmptyId
      ? 0
      : (row.extraMonthsCount !== undefined ? Math.max(0, parseSafeNumber(row.extraMonthsCount)) : autoMonths);
    const extraMonthly = isEmptyId ? 0 : autoMonthlyRate;
    const extraPeriodCharge = Math.round(extraMonths * extraMonthly);
    const totalPayableInExtraSemester = headPreviousDue + extraPeriodCharge;
    return {
      isEmptyId,
      syncedLastPaidInfo,
      totalContractMonths,
      headContractTotal,
      headPreviousDue,
      autoMonthlyRate,
      autoMonths,
      extraMonths,
      extraMonthly,
      extraPeriodCharge,
      totalPayableInExtraSemester
    };
  };

  // TAB B: অতিরিক্ত সেমিস্টার ফি (নির্বাচিত খাতভিত্তিক ৪ বছরের পূর্বের বকেয়া + মোট মাস × প্রতি মাসের ফি)
  const extraSemesterSummary = useMemo(() => {
    const isEmptyId = !studentIdInput || !studentIdInput.trim();
    const target = activeStudent || currentStudent;
    const recurringExtraRows = feeRows.filter((r) => r.isRecurring || isRecurringSector(r.category, activeStudent));
    const seenHeads = new Set<string>();
    const carryForwardDue =
      isTemp || isEmptyId
        ? 0
        : recurringExtraRows.reduce((sum, r) => {
            const normKey = normalizeCategory(r.category);
            if (seenHeads.has(normKey)) return sum;
            seenHeads.add(normKey);
            return sum + getSectorRemainingContractBalance(target, r.category);
          }, 0);
    const extraSemesterFeeTotal = recurringExtraRows.reduce(
      (sum, r) => sum + getExtraSemesterRowCalc(r).extraPeriodCharge,
      0
    );
    const totalPayableInExtraSemester = carryForwardDue + extraSemesterFeeTotal;
    const currentRemainingDue = Math.max(0, totalPayableInExtraSemester - totalRecurringPaid - totalRecurringWaiver);
    return {
      carryForwardDue,
      extraSemesterFeeTotal,
      totalPayableInExtraSemester,
      currentRemainingDue
    };
  }, [isTemp, studentIdInput, activeStudent, currentStudent, feeRows, paymentDate, totalRecurringPaid, totalRecurringWaiver, savedVouchers, editingVoucherNo]);

  // ৪ বছরের চুক্তির মেয়াদ ও অটো-এক্সপায়ারি নির্ণয় (Capture 02_3)
  const fourYearExpiryInfo = useMemo(() => {
    const isEmptyId = !studentIdInput || !studentIdInput.trim();
    const target = activeStudent || currentStudent;
    if (isTemp || isEmptyId || !target || !String(target.id || "").trim()) {
      return {
        hasDates: false,
        firstMonthDate: "",
        fourYearEndDate: "",
        currentPayDate: "",
        isFourYearExpired: false
      };
    }

    const primaryRecurringRow = feeRows.find((r) => r.isRecurring);
    const primaryCat = primaryRecurringRow?.category || "মাসিক বেতন";
    const firstMonthInfo = getSectorFirstMonthDate(target, primaryCat);
    const firstMonthDateRaw =
      primaryRecurringRow?.manualFirstMonthDate ||
      (firstMonthInfo.isLocked
        ? firstMonthInfo.date
        : (primaryRecurringRow?.firstMonthDate || firstMonthInfo.date));
    const firstMonthDate = firstMonthDateRaw ? toISODateString(firstMonthDateRaw) : "";
    const fourYearEndDate = firstMonthDate ? addYearsToISODate(firstMonthDate, 4) : "";
    const currentPayDate = toISODateString(primaryRecurringRow?.currentDate || paymentDate);
    const cmp = compareISODates(currentPayDate, fourYearEndDate);
    const isFourYearExpired = Boolean(
      firstMonthDate &&
      fourYearEndDate &&
      currentPayDate &&
      !isNaN(cmp) &&
      cmp > 0
    );

    return {
      hasDates: Boolean(firstMonthDate && fourYearEndDate),
      firstMonthDate,
      fourYearEndDate,
      currentPayDate,
      isFourYearExpired
    };
  }, [isTemp, studentIdInput, activeStudent, currentStudent, feeRows, paymentDate, savedVouchers]);

  const prevExpiryRef = useRef<{ studentKey: string; expired: boolean }>({
    studentKey: "",
    expired: false
  });

  // মেয়াদ উত্তীর্ণ হলে স্বয়ংক্রিয়ভাবে "অতিরিক্ত সেমিস্টার ফি" ট্যাবে সুইচ ও হিসাব সিঙ্ক (Capture 02_3)
  useEffect(() => {
    const studentKey = `${studentIdInput.trim()}__${fourYearExpiryInfo.firstMonthDate}__${fourYearExpiryInfo.fourYearEndDate}`;
    const wasSameStudent = prevExpiryRef.current.studentKey === studentKey;
    const wasExpired = prevExpiryRef.current.expired;
    const isNowExpired = fourYearExpiryInfo.isFourYearExpired;

    prevExpiryRef.current = { studentKey, expired: isNowExpired };

    if (isNowExpired) {
      // সবসময় অতিরিক্ত সেমিস্টার ট্যাবে লক ও সুইচ
      setDualLogicActiveOption("extra_semester");

      // নতুনভাবে এক্সপায়ার্ড হলে বা শিক্ষার্থী বদলালে স্বয়ংক্রিয়ভাবে মোট মাস, প্রতি মাসের ফি ও লকড অবস্থা সিঙ্ক
      if (!wasExpired || !wasSameStudent) {
        const target = activeStudent || currentStudent;
        const totalContractMonths = Math.max(1, (parseSafeNumber((target as any)?.feeDurationYears) || 4) * 12);
        setFeeRows((prev) =>
          prev.map((r) => {
            if (!r.isRecurring) return r;
            const syncedLastPaidInfo = getExtraSemesterSyncedLastPaidDate(
              target,
              r.category,
              r.firstMonthDate
            );
            const headContractTotal = getSectorContractAmount(target, r.category);
            const autoMonthlyRate =
              headContractTotal > 0
                ? Math.round(headContractTotal / totalContractMonths)
                : Math.max(0, parseSafeNumber(r.monthlyFee));
            const autoMonths = syncedLastPaidInfo.date
              ? calculateStrictMonthDiff(syncedLastPaidInfo.date, r.currentDate || paymentDate)
              : 0;
            const autoCharge = Math.round(autoMonths * autoMonthlyRate);
            return {
              ...r,
              isRefDateUnlocked: false,
              extraMonthsCount: autoMonths,
              extraMonthlyFee: autoMonthlyRate,
              extraSemesterFee: autoCharge
            };
          })
        );
      }
    } else if (wasExpired && !isNowExpired) {
      // বর্তমান জমার তারিখ ৪ বছরের মধ্যে ফিরে এলে বা নতুন সক্রিয় শিক্ষার্থী সিলেক্ট করলে আবার TAB A সক্রিয়
      setDualLogicActiveOption("four_year");
    }
  }, [
    fourYearExpiryInfo.isFourYearExpired,
    fourYearExpiryInfo.firstMonthDate,
    fourYearExpiryInfo.fourYearEndDate,
    studentIdInput,
    activeStudent,
    currentStudent,
    paymentDate
  ]);

  // ভাউচার ও স্টেট সেভের জন্য বর্তমান বকেয়া (ডুয়েল মোড অনুযায়ী)
  const calculatedCurrentDue =
    dualLogicActiveOption === "extra_semester"
      ? extraSemesterSummary.currentRemainingDue
      : currentRecurringDueRealtime;

  const grandTotalCollected = totalFixedPaid + totalRecurringPaid;

  // ৪ বছরের বেশি সময় লাগলে অটো সেমিস্টার ও বর্ষ বাড়ানো
  const handleExtendSemester = () => {
    if (!currentStudent || !currentStudent.id || !currentStudent.name) {
      alert("প্রথমে সঠিক শিক্ষার্থী আইডি টাইপ করুন!");
      return;
    }
    const nextSem = (currentStudent.currentSemester || 8) + 1;
    const nextYr = Math.ceil(nextSem / 2);
    setStudents(
      students.map((s) =>
        s.id === currentStudent.id
          ? { ...s, currentSemester: nextSem, currentYear: nextYr }
          : s
      )
    );
    alert(`শিক্ষার্থীর একাডেমিক সেমিস্টার বৃদ্ধি করা হয়েছে: ${nextYr}ম বর্ষ / ${nextSem}ম সেমিস্টার`);
  };

  // নতুন ভাউচারের জন্য ফি সারি রিসেট
  const resetFeeRows = (student: any, currDate: string) => {
    const stuFees = getStudentFeeStructureList(student);
    const defaultCat = stuFees.length > 0 ? stuFees[0].sectorName : "মাসিক বেতন";
    const totalMonths = Math.max(1, (parseSafeNumber(student?.feeDurationYears) || 4) * 12);
    const hasPrior = hasSectorPaymentHistory(student, defaultCat);
    const firstMonthInfo = getSectorFirstMonthDate(student, defaultCat);
    const chosenType = hasPrior ? "last" : "first";
    const effectiveDate = chosenType === "first"
      ? firstMonthInfo.date
      : getSectorLastPaidDate(student, defaultCat);
    const headContractAmount = getSectorContractAmount(student, defaultCat);
    const previousRemainingContract = getSectorRemainingContractBalance(student, defaultCat);
    const monthly = headContractAmount > 0 ? Math.round(headContractAmount / totalMonths) : 0;
    const initialMonths = calculateMonthCount(effectiveDate, currDate);
    const initialPaid = Math.min(previousRemainingContract, initialMonths * monthly);
    const baseRow: FeeRowItem = {
      id: Date.now(),
      category: defaultCat,
      isRecurring: true,
      selectedDateType: chosenType,
      dateType: chosenType === "first" ? "admission" : "lastPaid",
      firstMonthDate: firstMonthInfo.date,
      lastDate: effectiveDate,
      currentDate: currDate,
      monthsCount: initialMonths,
      monthlyFee: monthly,
      contractFee: previousRemainingContract,
      runningDue: 0,
      currentDue: previousRemainingContract,
      paidAmount: initialPaid,
      extraSemesterFee: 0,
      note: ""
    };
    const dues = calculateRowDues(baseRow, student);
    baseRow.contractFee = dues.contractBalance;
    baseRow.runningDue = dues.runningDue;
    baseRow.currentDue = dues.currentDue;
    setFeeRows([baseRow]);
  };

  // ভাউচার সেভ ও লেজার হালনাগাদের মূল কোর লজিক (LOCKED_DUAL_FEE_ENGINE_V2: ১ম মাসের তারিখ লক + সর্বশেষ তারিখ অটো-চেইনিং + সেমিস্টার ভিত্তিক বকেয়া)
  const executeSaveVoucher = () => {
    const effectiveId = String(studentIdInput || currentStudent?.id || "").trim();
    if (!effectiveId) {
      triggerToast("অনুগ্রহ করে একটি শিক্ষার্থীর আইডি নং প্রদান বা নির্বাচন করুন!");
      return null;
    }

    const effectiveName = String(studentData.name || currentStudent?.name || "").trim() || `শিক্ষার্থী (${effectiveId})`;
    const isExtraSemMode = dualLogicActiveOption === "extra_semester";
    const isNowCleared = calculatedCurrentDue === 0;
    const targetCleanId = effectiveId.toLowerCase().replace(/[^a-zA-Z0-9]/g, "");

    const targetVoucherNo = String(voucherNo || "").trim();
    const prevEditVoucherNo = String(editingVoucherNo || "").trim();
    const excludeVoucherNos = [targetVoucherNo, prevEditVoucherNo].filter(Boolean);

    // অতিরিক্ত সেমিস্টার মোডে নির্বাচিত খাতের ৪ বছরের পূর্বের অপরিশোধিত বকেয়া থেকে আদায়কৃত টাকা সমন্বয় করা (এডিট করা ভাউচার বাদে)
    const carryForwardSettlements: Record<string, number> = {};
    if (isExtraSemMode && extraSemesterSummary.carryForwardDue > 0) {
      let poolToSettle = Math.min(extraSemesterSummary.carryForwardDue, totalRecurringPaid + totalRecurringWaiver);
      const targetStu = activeStudent || currentStudent;
      const headNames: string[] = Array.from(
        new Set<string>(
          feeRows
            .filter((r) => r.isRecurring || isRecurringSector(r.category, targetStu))
            .map((r) => String(r.category || "").trim())
            .filter(Boolean)
        )
      );
      headNames.forEach((hName) => {
        if (poolToSettle <= 0) return;
        const headRem = getSectorRemainingContractBalance(targetStu, hName, excludeVoucherNos);
        if (headRem > 0) {
          const applied = Math.min(headRem, poolToSettle);
          carryForwardSettlements[hName] = applied;
          poolToSettle -= applied;
        }
      });
    }

    const normalizedVoucherDateISO = toISODateString(paymentDate);
    const normalizedVoucherDateDisplay = formatStrictDDMMYYYY(normalizedVoucherDateISO);
    const voucherCourseName = studentData.course || currentStudent.course || "";
    const voucherBatchNo = studentData.batch || currentStudent.batch || "";
    const voucherMobile = studentData.mobile || "";

    // প্রতিটি লাইন আইটেমের জন্য নির্ধারিত কম্পোজিট কি (voucherNo__feeHead) — Date.now() সম্পূর্ণ বর্জিত
    const unifiedLineItemMap = new Map<string, any>();
    feeRows
      .filter((r) => parseSafeNumber(r.paidAmount) > 0 || parseSafeNumber(r.waiver) > 0)
      .forEach((r) => {
        const pAmt = Math.max(0, parseSafeNumber(r.paidAmount));
        const wAmt = Math.max(0, parseSafeNumber(r.waiver));
        const rowISO = toISODateString(r.currentDate || paymentDate);
        const rowDisplay = formatStrictDDMMYYYY(rowISO);
        const isExtraItem = isExtraSemMode && r.isRecurring;
        const headLabel = isExtraItem
          ? (String(r.category || "").includes("অতিরিক্ত") ? r.category : "অতিরিক্ত সেমিস্টার ফি")
          : (r.category || "শিক্ষার্থী ফি");
        const uniqueKey = buildVoucherHeadUniqueKey(targetVoucherNo, headLabel);
        unifiedLineItemMap.set(uniqueKey, {
          id: uniqueKey,
          voucherNo: targetVoucherNo,
          studentId: effectiveId,
          studentName: effectiveName,
          courseName: voucherCourseName,
          batchNo: voucherBatchNo,
          mobile: voucherMobile,
          feeType: (isExtraItem ? "extra" : "contract") as "contract" | "extra",
          feeHead: headLabel,
          headName: headLabel,
          category: headLabel,
          paidAmount: pAmt,
          amount: pAmt,
          waiverAmount: wAmt,
          depositDate: rowISO,
          depositDateDisplay: rowDisplay,
          date: rowISO,
          paymentMethod: paymentMethod,
          method: paymentMethod,
          isExtraSemester: isExtraItem,
          note: r.note || "",
          createdAt: new Date().toISOString()
        });
      });
    const unifiedLineItems = Array.from(unifiedLineItemMap.values());

    const newVoucher = {
      id: editingVoucherId || `VCH-${Date.now()}`,
      voucherNo: voucherNo,
      billNo: receiptNo || `MR-${Date.now().toString().slice(-4)}`,
      studentId: effectiveId,
      studentName: effectiveName,
      courseName: voucherCourseName,
      yearSemester: studentData.yearSemester || currentStudent.yearSemester || `${currentStudent.currentYear || 1}ম বর্ষ / ${currentStudent.currentSemester || 1}ম সেমিস্টার`,
      batchNo: voucherBatchNo,
      regNo: studentData.regNo || currentStudent.regNo || "",
      mobile: voucherMobile,
      method: paymentMethod,
      paymentMethod: paymentMethod,
      date: normalizedVoucherDateISO,
      depositDate: normalizedVoucherDateISO,
      depositDateDisplay: normalizedVoucherDateDisplay,
      paymentMode: isExtraSemMode ? "extra_semester" : "four_year",
      feeType: (isExtraSemMode ? "extra" : "contract") as "contract" | "extra",
      carryForwardDue: isExtraSemMode ? extraSemesterSummary.carryForwardDue : undefined,
      carryForwardSettlements: isExtraSemMode ? carryForwardSettlements : undefined,
      extraSemesterFee: isExtraSemMode ? extraSemesterSummary.extraSemesterFeeTotal : undefined,
      totalPayableInExtraSemester: isExtraSemMode ? extraSemesterSummary.totalPayableInExtraSemester : undefined,
      totalAmount: grandTotalCollected,
      totalCollected: grandTotalCollected,
      totalPaid: grandTotalCollected,
      totalWaiver: totalRecurringWaiver,
      waiverAmount: totalRecurringWaiver,
      previousDue: isExtraSemMode ? extraSemesterSummary.carryForwardDue : (parseSafeNumber(currentStudent.previousDue) || 0),
      revisedDue: calculatedCurrentDue,
      currentDue: calculatedCurrentDue,
      netClosingDue: calculatedCurrentDue,
      totalContractFee: fourYearContractFee,
      isCleared: isNowCleared,
      lineItems: unifiedLineItems,
      rows: feeRows.map((r) => {
        const extraCalc = getExtraSemesterRowCalc(r);
        const rowISO = toISODateString(r.currentDate || paymentDate);
        const rowStartISO = toISODateString(
          isExtraSemMode && r.isRecurring
            ? (extraCalc.syncedLastPaidInfo.date || r.lastDate || r.firstMonthDate || "")
            : (r.lastDate || r.firstMonthDate || "")
        );
        const computedMonths = isExtraSemMode && r.isRecurring
          ? extraCalc.extraMonths
          : (Number(r.monthsCount) > 0 ? Number(r.monthsCount) : calculateStrictMonthDiff(rowStartISO, rowISO));
        const rowWaiver = Math.max(0, parseSafeNumber(r.waiver));
        return {
          ...r,
          startDate: rowStartISO,
          endDate: rowISO,
          lastDate: rowStartISO || r.lastDate,
          currentDate: rowISO,
          monthsCount: computedMonths,
          totalMonths: computedMonths,
          waiver: rowWaiver,
          waiverAmount: rowWaiver,
          isExtraSemester: isExtraSemMode && r.isRecurring
        };
      }),
      sectors: feeRows.map((r) => {
        const pAmt = Math.max(0, parseSafeNumber(r.paidAmount));
        const wAmt = Math.max(0, parseSafeNumber(r.waiver));
        const extraCalc = getExtraSemesterRowCalc(r);
        const exFee = isExtraSemMode && r.isRecurring ? extraCalc.extraPeriodCharge : 0;
        const rowISO = toISODateString(r.currentDate || paymentDate);
        return {
          sectorName: isExtraSemMode && r.isRecurring
            ? (String(r.category || "").includes("অতিরিক্ত") ? r.category : "অতিরিক্ত সেমিস্টার ফি")
            : r.category,
          amount: pAmt,
          paidAmount: pAmt,
          waiver: wAmt,
          waiverAmount: wAmt,
          feeType: isExtraSemMode && r.isRecurring ? "extra" : "contract",
          isRecurring: isExtraSemMode ? false : r.isRecurring,
          isExtraSemester: isExtraSemMode && r.isRecurring ? true : false,
          extraSemesterFee: exFee,
          monthsCount: isExtraSemMode && r.isRecurring ? extraCalc.extraMonths : (r.monthsCount || 0),
          monthlyFee: isExtraSemMode && r.isRecurring ? extraCalc.extraMonthly : (r.monthlyFee || 0),
          firstMonthDate: r.firstMonthDate,
          currentDate: rowISO,
          depositDate: rowISO,
          description: isExtraSemMode && r.isRecurring
            ? `অতিরিক্ত সেমিস্টার ফি (${extraCalc.extraMonths} মাস × ৳${extraCalc.extraMonthly.toLocaleString()} = ৳${exFee.toLocaleString()}${r.note ? ` • ${r.note}` : ""})${wAmt > 0 ? ` (আর্থিক মওকুফ ৳${wAmt.toLocaleString()})` : ""}`
            : r.isRecurring
            ? `${r.monthsCount} মাস বকেয়া আদায়${wAmt > 0 ? ` (আর্থিক মওকুফ ৳${wAmt.toLocaleString()})` : ""}`
            : (r.note || "এককালীন ফি")
        };
      }),
      createdAt: new Date().toISOString()
    };

    // ১. Strict Atomic Upsert (Case-insensitive voucherNo replace + dedup) — সকল স্টোরেজ কি ও React state-এ ডুপ্লিকেটমুক্ত প্রতিস্থাপন
    try {
      const targetVoucherUpper = targetVoucherNo.toUpperCase();
      const prevEditVoucherUpper = prevEditVoucherNo.toUpperCase();
      const matchesTargetVoucher = (v: any) => {
        if (!v || typeof v !== "object") return false;
        const vNoUpper = String(v.voucherNo || "").trim().toUpperCase();
        const vId = String(v.id || "").trim();
        return (
          (targetVoucherUpper && vNoUpper === targetVoucherUpper) ||
          (prevEditVoucherUpper && vNoUpper === prevEditVoucherUpper) ||
          (vId && vId === String(newVoucher.id || "").trim()) ||
          (editingVoucherId && vId === String(editingVoucherId).trim())
        );
      };

      const dedupeVouchersByNo = (arr: any[]) => {
        const seen = new Set<string>();
        const out: any[] = [];
        arr.forEach((item) => {
          if (!item || typeof item !== "object") return;
          const k = String(item.voucherNo || item.id || "").trim().toUpperCase();
          if (k && seen.has(k)) return;
          if (k) seen.add(k);
          out.push(item);
        });
        return out;
      };

      const storedRaw = localStorage.getItem("bimdt_income_vouchers");
      const parsedStored = storedRaw ? JSON.parse(storedRaw) : [];
      const existingVouchers = Array.isArray(parsedStored) && parsedStored.length >= voucherList.length ? parsedStored : voucherList;
      const filtered = Array.isArray(existingVouchers)
        ? existingVouchers.filter((v: any) => !matchesTargetVoucher(v))
        : [];
      const updatedVouchers = dedupeVouchersByNo([newVoucher, ...filtered]);
      setSavedVouchers(updatedVouchers);

      const upsertVoucherArrayKey = (storageKey: string, useExactList: boolean = false) => {
        try {
          if (useExactList) {
            localStorage.setItem(storageKey, JSON.stringify(updatedVouchers));
            return;
          }
          const raw = localStorage.getItem(storageKey);
          const parsed = raw ? JSON.parse(raw) : [];
          const arr = Array.isArray(parsed) ? parsed : [];
          const cleaned = arr.filter((v: any) => !matchesTargetVoucher(v));
          localStorage.setItem(storageKey, JSON.stringify(dedupeVouchersByNo([newVoucher, ...cleaned])));
        } catch {}
      };

      upsertVoucherArrayKey("bimdt_income_vouchers", true);
      upsertVoucherArrayKey("bimdt_fee_collections", true);
      upsertVoucherArrayKey("bimdt_student_fee_vouchers");
      upsertVoucherArrayKey(PERMANENT_KEYS.FEE_VOUCHERS, true);
      upsertVoucherArrayKey("erp_modern_income_db");

      saveIncomeVoucherAndSyncAudit(
        {
          voucherNo: targetVoucherNo,
          studentId: effectiveId,
          studentName: effectiveName,
          courseName: voucherCourseName,
          batchNo: voucherBatchNo,
          mobile: voucherMobile,
          paymentMethod: paymentMethod,
          depositDate: normalizedVoucherDateISO,
          feeType: isExtraSemMode ? "extra" : "contract",
          rows: feeRows.map((r) => ({
            headName: isExtraSemMode && r.isRecurring
              ? (String(r.category || "").includes("অতিরিক্ত") ? r.category : "অতিরিক্ত সেমিস্টার ফি")
              : (r.category || "শিক্ষার্থী ফি"),
            paidNow: Math.max(0, parseSafeNumber(r.paidAmount)),
            waiverNow: Math.max(0, parseSafeNumber(r.waiver))
          }))
        },
        prevEditVoucherNo || targetVoucherNo
      );

      window.dispatchEvent(new CustomEvent("bimdt_income_updated", { detail: newVoucher }));
      window.dispatchEvent(new Event("bimdt_income_audit_sync"));
    } catch (e) {
      console.error("Voucher storage error:", e);
    }

    // ১.১ খাতভিত্তিক ১ম মাসের জমার তারিখ (লকড) ও সর্বশেষ জমার তারিখ (বর্তমান জমার তারিখ) localStorage-এ স্থায়ী সংরক্ষণ
    if (targetCleanId && !isExtraSemMode) {
      try {
        const firstMapRaw = localStorage.getItem(`bimdt_first_month_dates_${targetCleanId}`);
        const firstMap: Record<string, string> = firstMapRaw ? JSON.parse(firstMapRaw) : {};
        const lastMapRaw = localStorage.getItem(`bimdt_last_payment_dates_${targetCleanId}`);
        const lastMap: Record<string, string> = lastMapRaw ? JSON.parse(lastMapRaw) : {};

        feeRows.forEach((row) => {
          if (row.isRecurring && (parseSafeNumber(row.paidAmount) > 0 || parseSafeNumber(row.waiver) > 0)) {
            const normCat = normalizeCategory(row.category);
            if (row.manualFirstMonthDate || (!firstMap[row.category] && !firstMap[normCat])) {
              const chosenFirst = toISODateString(row.manualFirstMonthDate || row.firstMonthDate || row.lastDate || currentStudent?.admissionDate || paymentDate);
              firstMap[row.category] = chosenFirst;
              if (normCat) firstMap[normCat] = chosenFirst;
            }
            const nextLastPaid = toISODateString(row.currentDate || paymentDate);
            lastMap[row.category] = nextLastPaid;
            if (normCat) lastMap[normCat] = nextLastPaid;
          }
        });

        localStorage.setItem(`bimdt_first_month_dates_${targetCleanId}`, JSON.stringify(firstMap));
        localStorage.setItem(`bimdt_last_payment_dates_${targetCleanId}`, JSON.stringify(lastMap));
      } catch {}
    }

    // ২. লিফটেড admissions ডাটাবেজে শিক্ষার্থীর বকেয়া ও লেজার হিস্ট্রি স্থায়ীভাবে আপডেট (এডিট করা ভাউচারের পুরোনো এন্ট্রি প্রথমে সম্পূর্ণ মুছে)
    const excludeSetForUpdate = buildExcludeVoucherSet(excludeVoucherNos);
    const applyStudentPaymentUpdate = (st: any) => {
      const sId = String(st.id || st.studentId || st.roll || "").toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
      if (sId !== targetCleanId) return st;

      // প্রথমে সকল খাত থেকে এই ভাউচারের (ও পূর্বের এডিটেড ভাউচারের) পুরোনো সব রেকর্ড অপসারণ
      const hist: Record<string, SectorRecord[]> = {};
      Object.entries(st.sectorHistory || {}).forEach(([k, list]) => {
        if (Array.isArray(list)) {
          hist[k] = list.filter((rec: any) => !isExcludedVoucherRef(rec?.voucherNo, excludeSetForUpdate));
        }
      });

      const stWithoutCurrentVoucher = { ...st, sectorHistory: hist };
      const remBalances: Record<string, number> = { ...(st.sectorRemainingBalances || {}) };
      const firstDates: Record<string, string> = { ...(st.firstMonthDates || {}) };
      const lastDates: Record<string, string> = { ...(st.lastPaymentDates || {}) };

      feeRows.forEach((row) => {
        const pAmt = Math.max(0, parseSafeNumber(row.paidAmount));
        const wAmt = Math.max(0, parseSafeNumber(row.waiver));
        const rowCurrentDate = toISODateString(row.currentDate || paymentDate);

        if (row.isRecurring && !isExtraSemMode) {
          const prevRemaining = getSectorRemainingContractBalance(stWithoutCurrentVoucher, row.category, excludeVoucherNos);
          const newRemaining = Math.max(0, prevRemaining - pAmt - wAmt);
          remBalances[row.category] = newRemaining;
          persistSectorRemainingContractBalance(currentStudent.id, row.category, newRemaining);

          if (pAmt > 0 || wAmt > 0) {
            if (row.manualFirstMonthDate || !firstDates[row.category]) {
              firstDates[row.category] = toISODateString(row.manualFirstMonthDate || row.firstMonthDate || row.lastDate || st.admissionDate || paymentDate);
            }
            lastDates[row.category] = rowCurrentDate;
          }
        }
        if (pAmt > 0 || wAmt > 0) {
          const histKey = isExtraSemMode && row.isRecurring ? "অতিরিক্ত সেমিস্টার ফি" : row.category;
          if (!hist[histKey]) hist[histKey] = [];
          hist[histKey].push({
            voucherNo: targetVoucherNo,
            date: rowCurrentDate,
            months: isExtraSemMode ? 0 : (row.monthsCount || 0),
            amount: pAmt,
            waiver: wAmt,
            note: isExtraSemMode && row.isRecurring
              ? `অতিরিক্ত সেমিস্টার ফি${wAmt > 0 ? ` • মওকুফ: ৳${wAmt.toLocaleString()}` : ""}${row.note ? ` • ${row.note}` : ""}`
              : wAmt > 0
              ? `আর্থিক মওকুফ: ৳${wAmt.toLocaleString()}${row.note ? ` • ${row.note}` : ""}`
              : (row.note || "")
          });
        }
      });

      if (isExtraSemMode && Object.keys(carryForwardSettlements).length > 0) {
        Object.entries(carryForwardSettlements).forEach(([headName, settledAmt]) => {
          if (settledAmt <= 0) return;
          const prevRem = getSectorRemainingContractBalance(stWithoutCurrentVoucher, headName, excludeVoucherNos);
          const nextRem = Math.max(0, prevRem - settledAmt);
          remBalances[headName] = nextRem;
          persistSectorRemainingContractBalance(currentStudent.id, headName, nextRem);
          if (!hist[headName]) hist[headName] = [];
          hist[headName].push({
            voucherNo: `${targetVoucherNo}-CF`,
            date: toISODateString(paymentDate),
            months: 0,
            amount: settledAmt,
            waiver: 0,
            note: "অতিরিক্ত সেমিস্টার হতে পূর্বের বকেয়া সমন্বয়"
          });
        });
      }

      return {
        ...st,
        previousDue: calculatedCurrentDue,
        currentDue: calculatedCurrentDue,
        lastPaidDate: paymentDate,
        isCleared: isNowCleared,
        firstMonthDates: firstDates,
        lastPaymentDates: lastDates,
        sectorHistory: hist,
        sectorRemainingBalances: remBalances
      };
    };

    setLiftedAdmissions((prev: any[]) => (Array.isArray(prev) ? prev.map(applyStudentPaymentUpdate) : prev));

    // ৩. React State আপডেট (লেজার ও শিক্ষার্থীর বকেয়া তৎক্ষণাৎ রিফ্লেক্ট হওয়া)
    setStudents((prev) => prev.map(applyStudentPaymentUpdate));

    setStudentData((prev) => ({
      ...prev,
      previousDue: calculatedCurrentDue,
      lastPaidDate: paymentDate
    }));

    return newVoucher;
  };

  // ১. বাটন: "শুধু লেজার আপডেট (Save Only)"
  const handleSaveOnly = () => {
    const wasEditing = Boolean(editingVoucherId || editingVoucherNo);
    const saved = executeSaveVoucher();
    if (!saved) return;

    const successMsg = wasEditing
      ? `ভাউচার ${saved.voucherNo} সংশোধিত ও শিক্ষার্থীর লেজার সফলভাবে আপডেট হয়েছে!`
      : `ভাউচার ${saved.voucherNo} সফলভাবে সংরক্ষিত হয়েছে এবং শিক্ষার্থীর লেজার আপডেট হয়েছে!`;

    setActiveEditingVoucherNo(null);
    setEditingVoucherId(null);
    setEditingVoucherNo(null);
    window.dispatchEvent(new Event("bimdt_income_audit_sync"));

    triggerToast(successMsg);
    alert(successMsg);

    // ভাউচার নম্বর স্বয়ংক্রিয়ভাবে পরবর্তী সর্বোচ্চ নম্বরে আপডেট
    const nextVoucher = wasEditing ? getInitialVoucherNo() : getNextVoucherNumber(saved.voucherNo);
    setVoucherNo(nextVoucher);

    // নতুন এন্ট্রির জন্য সারি রিসেট
    resetFeeRows(currentStudent, paymentDate);
  };

  // ২. বাটন: "আয় ভাউচার নিশ্চিত ও প্রিন্ট করুন"
  const handleConfirmAndPrint = () => {
    const wasEditing = Boolean(editingVoucherId || editingVoucherNo);
    const saved = executeSaveVoucher();
    if (!saved) return;

    setActiveEditingVoucherNo(null);
    setEditingVoucherId(null);
    setEditingVoucherNo(null);
    window.dispatchEvent(new Event("bimdt_income_audit_sync"));

    triggerToast(`ভাউচার ${saved.voucherNo} সংরক্ষিত হয়েছে। প্রিন্ট প্রিভিউ প্রস্তুত হচ্ছে...`);
    openReceiptPrintWindow(saved, false);

    // ভাউচার নম্বর বৃদ্ধি ও রিসেট
    const nextVoucher = wasEditing ? getInitialVoucherNo() : getNextVoucherNumber(saved.voucherNo);
    setVoucherNo(nextVoucher);
    resetFeeRows(currentStudent, paymentDate);
  };

  // ৩. বাটন: "পিডিএফ (PDF)"
  const handleDownloadPdf = () => {
    const wasEditing = Boolean(editingVoucherId || editingVoucherNo);
    const saved = executeSaveVoucher();
    if (!saved) return;

    setActiveEditingVoucherNo(null);
    setEditingVoucherId(null);
    setEditingVoucherNo(null);
    window.dispatchEvent(new Event("bimdt_income_audit_sync"));

    triggerToast(`ভাউচার ${saved.voucherNo} সংরক্ষিত হয়েছে। পিডিএফ উইন্ডো প্রস্তুত হচ্ছে...`);
    openReceiptPrintWindow(saved, true);

    const nextVoucher = wasEditing ? getInitialVoucherNo() : getNextVoucherNumber(saved.voucherNo);
    setVoucherNo(nextVoucher);
    resetFeeRows(currentStudent, paymentDate);
  };

  // সার্বিক ভাউচার সেভ, লেজার আপডেট ও ঐচ্ছিক প্রিন্ট হ্যান্ডলার
  const handleSaveVoucherAndLedger = (shouldPrint: boolean = false) => {
    if (shouldPrint) {
      handleConfirmAndPrint();
    } else {
      handleSaveOnly();
    }
  };

  // পিডিএফ / প্রিন্ট হ্যান্ডলার
  const handlePrint = () => {
    handleDownloadPdf();
  };

  // ৪. বাটন: "এডিট (Edit)" - ভাউচার সিলেক্টর মডাল ওপেন
  const handleEditClick = () => {
    if (savedVouchers.length === 0) {
      alert("এখনও কোনো সংরক্ষিত ভাউচার পাওয়া যায়নি! প্রথমে একটি ভাউচার সেভ করুন।");
      return;
    }
    setShowEditModal(true);
  };

  // ভাউচার এডিটের জন্য ফর্মে লোড করার ফাংশন (Capture 06: এডিট-এক্সক্লুশন ও ডাবল-কাউন্টিং প্রতিরোধ)
  const handleEditVoucher = (v: any) => {
    if (!v) return;
    const targetVNo = String(v.voucherNo || v.id || "").trim();
    setActiveEditingVoucherNo(targetVNo);
    setEditingVoucherId(v.id || targetVNo);
    setEditingVoucherNo(targetVNo);
    setVoucherNo(v.voucherNo);
    setReceiptNo(v.billNo || "");
    setPaymentMethod(v.method || v.paymentMethod || "নগদ (Cash)");
    setPaymentDate(v.date || "2026-09-24");

    if (v.paymentMode === "extra_semester" || v.feeType === "extra") {
      setDualLogicActiveOption("extra_semester");
    } else {
      setDualLogicActiveOption("four_year");
    }

    if (v.studentId) {
      searchAndFillStudent(v.studentId);
    }

    if (Array.isArray(v.rows) && v.rows.length > 0) {
      setFeeRows(v.rows.map((r: any) => ({ ...r })));
    } else if (Array.isArray(v.sectors) && v.sectors.length > 0) {
      setFeeRows(
        v.sectors.map((s: any, idx: number) => ({
          id: Date.now() + idx,
          category: s.sectorName,
          isRecurring: s.isRecurring ?? true,
          selectedDateType: "last",
          dateType: "lastPaid",
          lastDate: v.date || "2026-09-24",
          currentDate: v.date || "2026-09-24",
          monthsCount: s.monthsCount || 0,
          monthlyFee: s.monthlyFee || 0,
          runningDue: s.amount || 0,
          currentDue: 0,
          paidAmount: s.amount || 0,
          waiver: s.waiver ?? s.waiverAmount ?? 0,
          note: s.description || ""
        }))
      );
    }

    setShowEditModal(false);
    triggerToast(`ভাউচার নং ${v.voucherNo} এডিটের জন্য ফর্মে লোড হয়েছে। প্রয়োজনীয় সংশোধন করে সেভ করুন।`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 3. Create the delete function:
  const handleDeleteVoucher = (indexToDelete: number) => {
    let confirmDelete = true;
    try {
      confirmDelete = window.confirm("আপনি কি নিশ্চিত এই আয় ভাউচারটি মুছে ফেলতে চান?");
    } catch {
      confirmDelete = true;
    }
    if (!confirmDelete) return;

    const target = voucherList[indexToDelete];
    if (target) {
      addToTrash('fee_collection', {
        id: target.voucherNo || `VOUCH-${Date.now()}`,
        title: `ভাউচার নং: ${target.voucherNo} (${target.studentName || 'শিক্ষার্থী'})`,
        subtitle: `টাকা: ৳${(target.paidAmount || target.amount || 0).toLocaleString()} | খাত: ${target.sector || target.category || '-'} | তারিখ: ${target.date || '-'}`,
        category: 'ফি কালেকশন ভাউচার',
        badge: `৳${target.paidAmount || target.amount || 0}`,
        originalData: target,
      });
    }

    const updated = voucherList.filter((_, idx) => idx !== indexToDelete);
    setVoucherList(updated);
    try {
      localStorage.setItem("bimdt_income_vouchers", JSON.stringify(updated));
      localStorage.setItem("income_vouchers", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch (e) {
      console.error("Error updating local storage:", e);
    }
    triggerToast("ভাউচারটি ট্র্যাশ ফোল্ডারে পাঠানো হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)!");
  };

  // ট্র্যাশ ফোল্ডার থেকে রিস্টোর হ্যান্ডলার (Capture 27_4)
  const handleRestoreFeeVoucher = (record: TrashRecord) => {
    try {
      const v = record.originalData;
      const updated = [v, ...voucherList.filter((item) => (item.voucherNo || item.id) !== (v.voucherNo || v.id))];
      setVoucherList(updated);
      localStorage.setItem("bimdt_income_vouchers", JSON.stringify(updated));
      localStorage.setItem("income_vouchers", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
      triggerToast(`ভাউচার "${record.title}" সফলভাবে লেজারে রিস্টোর করা হয়েছে!`);
      return true;
    } catch (e) {
      console.error("Failed to restore fee voucher:", e);
      return false;
    }
  };

  // সরাসরি ক্লায়েন্ট-সাইড html2pdf ডাউনলোড হ্যান্ডলার (উইন্ডো প্রিন্ট ছাড়া সরাসরি ডাউনলোড)
  const handleExportLedgerAsPdf = async (targetStu: any = null) => {
    if (!ledgerPrintRef.current) {
      alert("লেজার কন্টেইনার পাওয়া যায়নি!");
      return;
    }

    const studentToUse =
      targetStu ||
      (studentData.name && studentData.name !== "শিক্ষার্থী পাওয়া যায়নি" ? currentStudent : null) ||
      loadAllStudents().find((s) => s.id === modalStudentId) ||
      currentStudent;

    if (!studentToUse || !studentToUse.id || studentToUse.name === "শিক্ষার্থী পাওয়া যায়নি") {
      alert("অনুগ্রহ করে একটি সঠিক ও তালিকাভুক্ত শিক্ষার্থী আইডি নির্বাচন করুন!");
      return;
    }

    try {
      setIsGeneratingPdf(true);
      triggerToast("পিডিএফ প্রস্তুত করা হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...");

      // লোকাল বান্ডেল করা html2pdf লাইব্রেরি লোড (১০০% অফলাইন সাপোর্ট)
      let html2pdfLib = (window as any).html2pdf;
      if (!html2pdfLib) {
        try {
          const mod = await import("html2pdf.js");
          html2pdfLib = (mod as any).default || mod;
        } catch {
          html2pdfLib = null;
        }
      }

      if (!html2pdfLib) {
        throw new Error("html2pdf লাইব্রেরি ইনিশিয়ালাইজ করা যায়নি");
      }

      const studentId = (studentToUse.id || modalStudentId || "Report").replace(/[^a-zA-Z0-9_-]/g, "_");
      const filename = `Student_Ledger_${studentId || 'Report'}.pdf`;

      const opt = {
        margin: [6, 6, 6, 6],
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
          backgroundColor: '#ffffff',
          logging: false
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
      };

      await html2pdfLib().set(opt).from(ledgerPrintRef.current).save();
      triggerToast("পিডিএফ সফলভাবে ডাউনলোড হয়েছে!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("পিডিএফ তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন বা 'প্রিন্ট লেজার হিস্ট্রি' ব্যবহার করুন।");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // খাতভিত্তিক পূর্ণাঙ্গ লেজার হিস্ট্রি A4 সাইজে প্রিন্ট ও পিডিএফ মোড
  const handlePrintSectorLedgerHistory = (
    targetStudent: any = currentStudent,
    customPrintDate: string = "",
    isPdfMode: boolean = false
  ) => {
    if (!targetStudent || !targetStudent.id || !targetStudent.name || targetStudent.name === "শিক্ষার্থী পাওয়া যায়নি") {
      alert("অনুগ্রহ করে একটি সঠিক ও তালিকাভুক্ত শিক্ষার্থী আইডি নির্বাচন করুন!");
      return;
    }

    const printDateToUse = customPrintDate || new Date().toISOString().split("T")[0];
    const sectorLedgers = getSectorHistoryForStudent(targetStudent);
    const overallContract = sectorLedgers.reduce((sum, s) => sum + s.contractAmount, 0);
    const overallCollected = sectorLedgers.reduce((sum, s) => sum + s.totalCollected, 0);
    const overallDue = sectorLedgers.reduce((sum, s) => sum + s.remainingDue, 0);

    const win = window.open("", "_blank");
    if (!win) {
      alert("ব্রাউজার পপ-আপ আনব্লক করে পুনরায় চেষ্টা করুন!");
      return;
    }

    const dynamicInst = getDynamicInstituteSettings();

    win.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <title>${isPdfMode ? "পিডিএফ সেভ - " : "প্রিন্ট - "}খাতভিত্তিক জমার হিস্ট্রি - ${targetStudent.name} (${targetStudent.id})</title>
        <meta charset="utf-8" />
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm 10mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hind Siliguri", "Noto Sans Bengali", sans-serif;
            color: #0f172a;
            background: #fff;
            margin: 0;
            padding: 8px 12px;
            font-size: 10pt;
            line-height: 1.35;
          }
          .no-print-banner {
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            padding: 8px 12px;
            border-radius: 6px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 9pt;
            color: #1e40af;
          }
          @media print {
            .no-print-banner {
              display: none !important;
            }
          }
          .inst-header {
            text-align: center;
            border-bottom: 2px solid #1e1b4b;
            padding-bottom: 6px;
            margin-bottom: 10px;
          }
          .inst-header h1 {
            margin: 0;
            font-size: 16pt;
            font-weight: 800;
            color: #1e1b4b;
          }
          .inst-header .sub-en {
            font-size: 9pt;
            font-weight: bold;
            color: #4338ca;
            letter-spacing: 0.5px;
            margin-top: 2px;
          }
          .inst-header .meta-info {
            font-size: 8.5pt;
            color: #475569;
            margin-top: 2px;
          }
          .doc-badge-wrap {
            text-align: center;
            margin: 8px 0 10px;
          }
          .doc-badge {
            display: inline-block;
            background: #312e81;
            color: #fff;
            padding: 4px 18px;
            border-radius: 20px;
            font-size: 11pt;
            font-weight: bold;
            letter-spacing: 0.3px;
          }
          .student-info-box {
            border: 1px solid #cbd5e1;
            background: #f8fafc;
            border-radius: 8px;
            padding: 8px 12px;
            margin-bottom: 12px;
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 4px 16px;
            font-size: 9pt;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
          }
          .info-label {
            color: #475569;
            font-weight: 600;
          }
          .info-val {
            font-weight: bold;
            color: #0f172a;
          }
          .overall-summary {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            margin-bottom: 12px;
          }
          .summary-card {
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 6px 10px;
            text-align: center;
          }
          .summary-card.quota {
            background: #f0fdf4;
            border-color: #86efac;
          }
          .summary-card.paid {
            background: #eff6ff;
            border-color: #93c5fd;
          }
          .summary-card.due {
            background: #fff1f2;
            border-color: #fca5a5;
          }
          .summary-title {
            font-size: 8pt;
            font-weight: bold;
            color: #475569;
            margin-bottom: 2px;
          }
          .summary-amount {
            font-size: 12pt;
            font-weight: 800;
            font-family: monospace;
          }
          .sector-block {
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            margin-bottom: 10px;
            overflow: hidden;
            page-break-inside: avoid;
          }
          .sector-header {
            background: #f1f5f9;
            border-bottom: 1px solid #cbd5e1;
            padding: 6px 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 9.5pt;
            font-weight: bold;
          }
          .sector-name {
            color: #1e293b;
            display: flex;
            align-items: center;
            gap: 6px;
          }
          .sector-stats {
            display: flex;
            gap: 12px;
            font-size: 8.5pt;
            font-weight: normal;
          }
          .stat-pill {
            font-family: monospace;
            font-weight: bold;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8.5pt;
          }
          th, td {
            border: 1px solid #e2e8f0;
            padding: 5px 8px;
          }
          th {
            background: #f8fafc;
            color: #334155;
            font-weight: 700;
            text-align: left;
          }
          td.text-right, th.text-right {
            text-align: right;
          }
          td.text-center, th.text-center {
            text-align: center;
          }
          .empty-row {
            text-align: center;
            color: #64748b;
            font-style: italic;
            padding: 8px;
            background: #fff;
          }
          .total-row {
            background: #f8fafc;
            font-weight: bold;
            font-size: 8.5pt;
          }
          .sign-section {
            margin-top: 30px;
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 12px;
            text-align: center;
            font-size: 8.5pt;
            page-break-inside: avoid;
          }
          .sign-line {
            border-top: 1px dashed #475569;
            padding-top: 5px;
            font-weight: bold;
            color: #334155;
          }
          .footer-note {
            margin-top: 14px;
            font-size: 7.5pt;
            color: #64748b;
            text-align: center;
            border-top: 1px solid #e2e8f0;
            padding-top: 4px;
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

        <div class="inst-header">
          ${dynamicInst.logoUrl ? `<img src="${dynamicInst.logoUrl}" alt="Logo" style="height: 52px; max-width: 70px; object-fit: contain; margin-bottom: 4px;" />` : ""}
          <h1>${dynamicInst.instituteNameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)"}</h1>
          <div class="sub-en">${dynamicInst.instituteNameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY"}</div>
          <div class="meta-info">${dynamicInst.address ? `${dynamicInst.address} • ` : ""}বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ ও নার্সিং কাউন্সিল অনুমোদিত • ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮</div>
        </div>

        <div class="doc-badge-wrap">
          <div class="doc-badge">খাতভিত্তিক জমার হিস্ট্রি ও শিক্ষার্থী লেজার স্টেটমেন্ট</div>
        </div>

        <div class="student-info-box">
          <div class="info-row"><span class="info-label">শিক্ষার্থীর নাম:</span><span class="info-val">${targetStudent.name}</span></div>
          <div class="info-row"><span class="info-label">শিক্ষার্থী আইডি (ID):</span><span class="info-val font-mono">${targetStudent.id}</span></div>
          <div class="info-row"><span class="info-label">কোর্স ও বিভাগ:</span><span class="info-val">${targetStudent.course}</span></div>
          <div class="info-row"><span class="info-label">ব্যাচ / শিক্ষাবর্ষ:</span><span class="info-val">${targetStudent.batch}</span></div>
          <div class="info-row"><span class="info-label">রেজিস্ট্রেশন নং:</span><span class="info-val font-mono">${targetStudent.regNo || "—"}</span></div>
          <div class="info-row"><span class="info-label">বর্ষ / সেমিস্টার:</span><span class="info-val">${targetStudent.yearSemester || `${toBanglaNum(targetStudent.currentYear || 1)}ম বর্ষ / ${toBanglaNum(targetStudent.currentSemester || 1)}ম সেমিস্টার`}</span></div>
          <div class="info-row"><span class="info-label">সর্বমোট চুক্তি ফি (৪ বছর):</span><span class="info-val font-mono">৳${toBanglaNum((parseSafeNumber(targetStudent.totalContractFee) || overallContract || 0).toLocaleString())}</span></div>
          <div class="info-row"><span class="info-label">লেজার প্রিন্ট তারিখ:</span><span class="info-val">${formatToBanglaDate(printDateToUse)}</span></div>
        </div>

        <div class="overall-summary">
          <div class="summary-card quota">
            <div class="summary-title">৪ খাতের মোট চুক্তি কোটা</div>
            <div class="summary-amount" style="color: #065f46;">৳${toBanglaNum(overallContract.toLocaleString())}</div>
          </div>
          <div class="summary-card paid">
            <div class="summary-title">এ যাবৎ মোট আদায়কৃত টাকা</div>
            <div class="summary-amount" style="color: #1e40af;">৳${toBanglaNum(overallCollected.toLocaleString())}</div>
          </div>
          <div class="summary-card due">
            <div class="summary-title">সর্বমোট অবশিষ্ট বকেয়া</div>
            <div class="summary-amount" style="color: #991b1b;">৳${toBanglaNum(overallDue.toLocaleString())}</div>
          </div>
        </div>

        ${sectorLedgers
          .map(
            (sec, idx) => `
            <div class="sector-block">
              <div class="sector-header">
                <div class="sector-name">
                  <span>${toBanglaNum(idx + 1)}. ${sec.sectorName}</span>
                </div>
                <div class="sector-stats">
                  <span>কোটা (৪ বছর): <strong class="stat-pill">৳${toBanglaNum(sec.contractAmount.toLocaleString())}</strong></span>
                  <span style="color: #1e40af;">মোট আদায়: <strong class="stat-pill">৳${toBanglaNum(sec.totalCollected.toLocaleString())}</strong></span>
                  ${(sec.totalWaiver || 0) > 0 ? `<span style="color: #b45309;">মোট মওকুফ: <strong class="stat-pill" style="background: #fef3c7; color: #92400e; border: 1px solid #fcd34d;">৳${toBanglaNum((sec.totalWaiver || 0).toLocaleString())}</strong></span>` : ""}
                  <span style="color: ${sec.remainingDue > 0 ? "#991b1b" : "#065f46"};">বকেয়া: <strong class="stat-pill">৳${toBanglaNum(sec.remainingDue.toLocaleString())}</strong></span>
                </div>
              </div>

              <table>
                <thead>
                  <tr>
                    <th style="width: 32px; text-align: center;">নং</th>
                    <th style="width: 100px;">ভাউচার নং</th>
                    <th style="width: 90px;">জমার তারিখ</th>
                    <th>মাসের সংখ্যা / বিবরণ</th>
                    <th style="width: 110px; text-align: right;">আদায়কৃত টাকা</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    sec.records.length === 0
                      ? `<tr><td colspan="5" class="empty-row">এই খাতে এখনও কোনো টাকা জমা হয়নি।</td></tr>`
                      : sec.records
                          .map(
                            (r, rIdx) => `
                            <tr>
                              <td class="text-center">${toBanglaNum(rIdx + 1)}</td>
                              <td style="font-family: monospace; font-weight: bold; color: #312e81;">${r.voucherNo}</td>
                              <td>${formatToBanglaDate(r.date)}</td>
                              <td>
                                ${r.description}
                                ${r.waiver && r.waiver > 0 ? ` <span style="display:inline-block; padding: 1px 6px; font-size: 10px; font-weight: bold; background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; border-radius: 4px; margin-left: 4px;">আর্থিক মওকুফ: ৳${toBanglaNum(r.waiver.toLocaleString())}</span>` : ""}
                              </td>
                              <td class="text-right" style="font-family: monospace; font-weight: bold;">৳${toBanglaNum(r.amount.toLocaleString())}</td>
                            </tr>
                          `
                          )
                          .join("") +
                        `
                          <tr class="total-row">
                            <td colspan="4" style="text-align: right;">${sec.sectorName} খাতে সর্বমোট আদায়কৃত:</td>
                            <td class="text-right" style="color: #065f46; font-family: monospace;">৳${toBanglaNum(sec.totalCollected.toLocaleString())}</td>
                          </tr>
                        `
                  }
                </tbody>
              </table>
            </div>
          `
          )
          .join("")}

        <div class="sign-section">
          <div class="sign-line">শিক্ষার্থী / অভিভাবক</div>
          <div class="sign-line">আদায়কারী / ক্যাশিয়ার</div>
          <div class="sign-line">হিসাবরক্ষণ কর্মকর্তা</div>
          <div class="sign-line">অধ্যক্ষ / পরিচালক</div>
        </div>

        <div class="footer-note">
          এটি ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT) হিসাব শাখার স্বয়ংক্রিয় কম্পিউটারাইজড শিক্ষার্থী লেজার কপি।
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    win.document.close();
  };

  // ক্লিয়ারেন্স সার্টিফিকেট প্রিন্ট
  const handlePrintCertificate = () => {
    if (!currentStudent || !currentStudent.id || !currentStudent.name) {
      alert("কোনো বৈধ শিক্ষার্থী পাওয়া যায়নি!");
      return;
    }
    const win = window.open("", "_blank");
    if (!win) {
      alert("ব্রাউজার পপ-আপ আনব্লক করে পুনরায় চেষ্টা করুন!");
      return;
    }

    const dynamicInst = getDynamicInstituteSettings();

    win.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <title>ক্লিয়ারেন্স সার্টিফিকেট - ${currentStudent.id}</title>
        <meta charset="utf-8" />
        <style>
          @page { size: A4 portrait; margin: 15mm; }
          * { box-sizing: border-box; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hind Siliguri", "Noto Sans Bengali", sans-serif; color: #0f172a; padding: 20px; margin: 0; background: #fff; }
          .border-box { border: 4px double #047857; padding: 35px 25px; border-radius: 12px; min-height: 94vh; display: flex; flex-direction: column; justify-content: space-between; position: relative; background: transparent; }
          .header { text-align: center; border-bottom: 2px solid #047857; padding-bottom: 12px; }
          .cert-title { background: #047857; color: white; display: inline-block; padding: 8px 30px; border-radius: 30px; font-size: 15pt; font-weight: bold; margin: 25px 0 15px; }
          .content { font-size: 12pt; line-height: 2.3; text-align: justify; margin-top: 15px; }
          .signs { margin-top: 60px; display: flex; justify-content: space-between; font-size: 10pt; }
          .line { border-top: 1px dashed #334155; width: 160px; text-align: center; padding-top: 5px; font-weight: bold; }
          .badge { display: inline-block; background: #ecfdf5; border: 2px solid #059669; color: #047857; padding: 4px 14px; border-radius: 8px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="border-box">
          <div>
            <div class="header">
              ${dynamicInst.logoUrl ? `<img src="${dynamicInst.logoUrl}" alt="Logo" style="height: 56px; max-width: 75px; object-fit: contain; margin-bottom: 6px;" />` : ""}
              <h1 style="margin:0; font-size: 22pt; color:#047857;">${dynamicInst.instituteNameBn}</h1>
              ${dynamicInst.instituteNameEn ? `<div style="font-size: 11pt; font-weight: bold; color: #4338ca; margin-top: 2px;">${dynamicInst.instituteNameEn}</div>` : ""}
              <p style="margin:4px 0; color:#475569; font-size: 11pt;">${dynamicInst.address} • হিসাব ও অর্থ প্রশাসন শাখা</p>
              <div class="cert-title">বকেয়া মুক্ত / ক্লিয়ারেন্স সার্টিফিকেট (Clearance Certificate)</div>
            </div>

            <div class="content">
              এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, শিক্ষার্থী <strong>${currentStudent.name}</strong>, আইডি নং: <strong>${currentStudent.id}</strong>, রেজিস্ট্রেশন নং: <strong>${currentStudent.regNo}</strong>, কোর্স: <strong>${currentStudent.course}</strong>, সেশন/ব্যাচ: <strong>${currentStudent.batch}</strong>।
              <br/><br/>
              তিনি অত্র প্রতিষ্ঠানে অধ্যয়নকালীন সময়ে তাঁর জন্য চুক্তিভিত্তিক নির্ধারিত সর্বমোট চুক্তি ফি <strong>৳${currentStudent.totalContractFee.toLocaleString()}</strong> এবং প্রযোজ্য যাবতীয় মাসিক বেতন, উন্নয়ন ফি, প্র্যাক্টিকেল ফি ও অন্যান্য সমস্ত ফি সম্পূর্ণ পরিশোধ করেছেন। বর্তমানে অত্র প্রতিষ্ঠানে তাঁর কোনো প্রকার আর্থিক বকেয়া নেই। তাঁর সমস্ত পাওনা হিসাব অনুযায়ী <span class="badge">সম্পূর্ণ পরিশোধিত (PAID)</span> হিসেবে চূড়ান্ত নিষ্পত্তি করা হলো।
            </div>
          </div>

          <div class="signs">
            <div class="line">শিক্ষার্থী / অভিভাবক</div>
            <div class="line">হিসাবরক্ষক</div>
            <div class="line">অধ্যক্ষ / পরিচালক</div>
          </div>
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    win.document.close();
  };

  // প্রাতিষ্ঠানিক মানি রিসিপ্ট / অফিসিয়াল ভাউচার প্রিন্ট উইন্ডো জেনারেটর
  const openReceiptPrintWindow = (voucher: any, isPdfMode: boolean = false) => {
    try {
      const win = window.open("", "_blank");
      if (!win) {
        alert("ব্রাউজার পপ-আপ আনব্লক করে পুনরায় চেষ্টা করুন!");
        window.print();
        return;
      }

      const dynamicInst = getDynamicInstituteSettings();
      const totalPaid = Number(voucher.totalPaid || voucher.totalAmount || voucher.totalCollected || 0);
      const calcMonths = (start?: string, end?: string) => {
        if (!start || !end) return 0;
        const isoStart = toISODateString(String(start));
        const isoEnd = toISODateString(String(end));
        const d1 = new Date(isoStart);
        const d2 = new Date(isoEnd);
        if (isNaN(d1.getTime()) || isNaN(d2.getTime()) || d2 < d1) return 0;
        return Math.max(0, (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth()));
      };
      const receiptRows = Array.isArray(voucher.rows) && voucher.rows.length > 0
        ? voucher.rows
        : (Array.isArray(voucher.sectors) ? voucher.sectors : []);
      const sumRowWaiver = receiptRows.reduce(
        (sum: number, r: any) => sum + Math.max(0, parseSafeNumber(r?.waiverAmount ?? r?.waiver ?? r?.financialWaiver ?? 0)),
        0
      );
      const totalWaiver = Math.max(sumRowWaiver, parseSafeNumber(voucher.totalWaiver ?? voucher.waiverAmount ?? 0));
      const contractTotal = parseSafeNumber(voucher.totalContractFee) || parseSafeNumber(currentStudent?.totalContractFee) || 0;
      const prevDue = Number(voucher.previousDue || 0);
      const remainingDue = Number(voucher.revisedDue ?? voucher.currentDue ?? 0);
      const inWords = convertNumberToBnWords(totalPaid);
      const isCleared = voucher.isCleared || remainingDue === 0;

      win.document.write(`
        <!DOCTYPE html>
        <html lang="bn">
        <head>
          <title>${isPdfMode ? `Voucher_${voucher.voucherNo}_${voucher.studentId}` : `আদায় রশিদ ও ক্রেডিট ভাউচার - ${voucher.voucherNo}`}</title>
          <meta charset="utf-8" />
          <style>
            @page { size: A4 portrait; margin: 12mm 15mm; }
            * { box-sizing: border-box; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hind Siliguri", "Noto Sans Bengali", sans-serif; 
              font-size: 10pt; 
              color: #0f172a; 
              background: #fff;
              padding: ${isPdfMode ? "10px 15px" : "15px"}; 
              margin: 0; 
            }
            .no-print {
              background: #f1f5f9;
              border: 1px solid #cbd5e1;
              padding: 10px 15px;
              border-radius: 8px;
              margin-bottom: 15px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              font-size: 10pt;
            }
            .no-print button {
              background: #047857;
              color: white;
              border: none;
              padding: 6px 16px;
              border-radius: 6px;
              font-weight: bold;
              cursor: pointer;
              font-size: 10pt;
            }
            @media print {
              .no-print { display: none !important; }
              body { padding: 0 !important; }
            }
            .receipt-border {
              border: 1.5px solid #064e3b;
              padding: 20px 24px;
              border-radius: 10px;
              background: transparent;
            }
            .header { text-align: center; border-bottom: 2px solid #064e3b; padding-bottom: 8px; }
            .inst-title { margin: 0; font-size: 18pt; color: #064e3b; font-weight: bold; }
            .inst-sub { margin: 3px 0; font-size: 9.5pt; color: #475569; }
            .badge-title { 
              background: #047857; 
              color: white; 
              display: inline-block; 
              padding: 4px 22px; 
              border-radius: 20px; 
              font-weight: bold; 
              margin: 10px 0 6px; 
              font-size: 11pt; 
            }
            .meta-grid { 
              width: 100%; 
              border-collapse: collapse; 
              margin-top: 12px; 
              background: rgba(248, 250, 252, 0.85); 
              border: 1px solid #cbd5e1; 
            }
            .meta-grid td { 
              border: 1px solid #e2e8f0; 
              padding: 6px 10px; 
              font-size: 9pt; 
            }
            .meta-grid strong { color: #0f172a; }
            table.fee-table { width: 100%; border-collapse: collapse; margin-top: 14px; background: transparent; }
            table.fee-table th, table.fee-table td { border: 1px solid #cbd5e1; padding: 7px 10px; font-size: 9pt; }
            table.fee-table th { background: rgba(241, 245, 249, 0.9); font-weight: bold; text-align: left; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .in-words-box {
              margin-top: 10px;
              background: rgba(236, 253, 245, 0.85);
              border: 1px dashed #059669;
              padding: 8px 12px;
              border-radius: 6px;
              font-size: 9.5pt;
              color: #064e3b;
            }
            .ledger-box { 
              margin-top: 12px; 
              font-size: 9.5pt; 
              background: rgba(248, 250, 252, 0.85); 
              border: 1px solid #cbd5e1; 
              padding: 10px 12px; 
              border-radius: 6px; 
              line-height: 1.7; 
            }
            .signs { margin-top: 55px; display: flex; justify-content: space-between; padding: 0 15px; }
            .line { border-top: 1px dashed #334155; width: 140px; text-align: center; font-size: 8.5pt; padding-top: 4px; font-weight: bold; }
          </style>
        </head>
        <body>
          ${isPdfMode ? `
            <div class="no-print">
              <span><strong>💡 পিডিএফ হিসেবে সংরক্ষণ:</strong> প্রিন্ট ডায়ালগ থেকে Destination হিসেবে <strong>"Save as PDF"</strong> সিলেক্ট করে সেভ করুন।</span>
              <button onclick="window.print()">📥 PDF সেভ / প্রিন্ট</button>
            </div>
          ` : `
            <div class="no-print">
              <span><strong>🖨️ প্রিন্ট কপি প্রস্তুত:</strong> সরাসরি প্রিন্ট করতে ডায়ালগ ব্যবহার করুন অথবা প্রিভিউ দেখুন।</span>
              <button onclick="window.print()">🖨️ প্রিন্ট করুন</button>
            </div>
          `}
          <div class="receipt-border">
            <div class="header">
              ${dynamicInst.logoUrl ? `<img src="${dynamicInst.logoUrl}" alt="Logo" style="height: 52px; max-width: 70px; object-fit: contain; margin-bottom: 4px;" />` : ""}
              <h2 class="inst-title">${dynamicInst.instituteNameBn}</h2>
              ${dynamicInst.instituteNameEn ? `<div style="font-size: 9.5pt; font-weight: bold; color: #064e3b; margin-top: 2px;">${dynamicInst.instituteNameEn}</div>` : ""}
              <p class="inst-sub">${dynamicInst.address} • অফিসিয়াল ক্রেডিট ভাউচার ও মানি রিসিপ্ট</p>
              <div class="badge-title">ফি আদায় রশিদ / ক্রেডিট ভাউচার ${isPdfMode ? "(PDF Format)" : ""}</div>
            </div>

            <table class="meta-grid">
              <tr>
                <td width="50%"><strong>ভাউচার নং:</strong> <span style="font-family:monospace; font-weight:bold; color:#047857;">${voucher.voucherNo}</span></td>
                <td width="50%"><strong>রশিদ নং:</strong> ${voucher.billNo || "N/A"}</td>
              </tr>
              <tr>
                <td><strong>আদায়ের তারিখ:</strong> ${voucher.date}</td>
                <td><strong>আদায়ের মাধ্যম:</strong> ${voucher.method || "নগদ (Cash)"}</td>
              </tr>
              <tr>
                <td><strong>শিক্ষার্থী আইডি:</strong> <span style="font-family:monospace; font-weight:bold;">${voucher.studentId}</span></td>
                <td><strong>শিক্ষার্থীর নাম:</strong> <strong>${voucher.studentName}</strong></td>
              </tr>
              <tr>
                <td><strong>কোর্স / বিভাগ:</strong> ${voucher.courseName}</td>
                <td><strong>শিক্ষাবর্ষ ও সেমিস্টার:</strong> ${voucher.yearSemester}</td>
              </tr>
              <tr>
                <td><strong>ব্যাচ নং:</strong> ${voucher.batchNo}</td>
                <td><strong>রেজিস্ট্রেশন নং:</strong> ${voucher.regNo}</td>
              </tr>
            </table>

            <table class="fee-table">
              <thead>
                <tr>
                  <th class="text-center" width="6%">ক্রম</th>
                  <th width="25%">আদায়ের খাত</th>
                  <th width="14%">ধরন</th>
                  <th width="27%">সময়কাল / হিসাবের বিবরণ</th>
                  <th class="text-right" width="14%">আর্থিক মওকুফ</th>
                  <th class="text-right" width="14%">আদায়কৃত টাকা</th>
                </tr>
              </thead>
              <tbody>
                ${receiptRows.map((r: any, i: number) => {
                  const rowCat = r.category || r.sectorName || "শিক্ষার্থী ফি";
                  const rowPaid = Math.max(0, parseSafeNumber(r.paidAmount ?? r.amount ?? 0));
                  const rowWaiver = Math.max(0, parseSafeNumber(r.waiverAmount ?? r.waiver ?? r.financialWaiver ?? 0));
                  const rowStartDate = r.startDate || r.lastDate || r.lastPaymentDate || r.firstMonthDate || "";
                  const rowEndDate = r.endDate || r.currentDate || r.currentPayDate || r.depositDate || voucher.currentPayDate || voucher.depositDate || voucher.date || "";
                  const savedMonths = Number(r.totalMonths || r.extraMonthsCount || r.monthsCount || 0);
                  const finalMonths = savedMonths > 0 ? savedMonths : calcMonths(rowStartDate, rowEndDate);
                  const isRecLike = Boolean(r.isRecurring || r.isExtraSemester || voucher.paymentMode === "extra_semester");
                  const typeLabel = r.isExtraSemester || voucher.paymentMode === "extra_semester"
                    ? "অতিরিক্ত সেমিস্টার"
                    : r.isRecurring
                    ? "রিকারিং চুক্তি"
                    : "এককালীন ফিক্সড";
                  const periodText = isRecLike && rowStartDate && rowEndDate
                    ? `${rowStartDate} হতে ${rowEndDate} (${finalMonths} মাস)`
                    : (r.description || r.note || "সরাসরি আদায়");
                  return `
                  <tr>
                    <td class="text-center">${i + 1}</td>
                    <td><strong>${rowCat}</strong></td>
                    <td>${typeLabel}</td>
                    <td>${periodText}</td>
                    <td class="text-right" style="font-family:monospace; font-weight:bold; color:#b45309;">৳${rowWaiver.toLocaleString()}</td>
                    <td class="text-right" style="font-family:monospace; font-weight:bold;">৳${rowPaid.toLocaleString()}</td>
                  </tr>
                `;
                }).join("")}
              </tbody>
              <tfoot>
                <tr style="background:#f1f5f9; font-weight:bold;">
                  <th colspan="4" class="text-right" style="vertical-align: middle;">সর্বমোট হিসাব:</th>
                  <th class="text-right" style="color:#b45309; font-size:9.5pt; font-family:monospace; vertical-align: middle;">
                    <div style="font-size:7.5pt; color:#92400e; font-weight:600;">মোট আর্থিক মওকুফ</div>
                    ৳${totalWaiver.toLocaleString()}
                  </th>
                  <th class="text-right" style="color:#047857; font-size:10.5pt; font-family:monospace; vertical-align: middle;">
                    <div style="font-size:7.5pt; color:#065f46; font-weight:600;">সর্বমোট আদায়কৃত টাকা</div>
                    ৳${totalPaid.toLocaleString()}
                  </th>
                </tr>
              </tfoot>
            </table>

            <div class="in-words-box">
              <strong>কথায়:</strong> ${inWords}
            </div>

            <div class="ledger-box">
              <strong>বকেয়া ও চুক্তি খতিয়ান:</strong> 
              চার বছরের চুক্তি ফি: <strong>৳${contractTotal.toLocaleString()}</strong> &nbsp;|&nbsp; 
              পূর্বের বকেয়া: <strong>৳${prevDue.toLocaleString()}</strong> &nbsp;|&nbsp; 
              চলতি আদায়: <strong>৳${totalPaid.toLocaleString()}</strong> &nbsp;|&nbsp; 
              <span style="color:#b45309; font-weight:bold;">আর্থিক মওকুফ: ৳${totalWaiver.toLocaleString()}</span> &nbsp;|&nbsp; 
              <span style="color:${isCleared ? '#047857' : '#b91c1c'}; font-weight:bold;">
                বর্তমান অবশিষ্ট বকেয়া: ৳${remainingDue.toLocaleString()} ${isCleared ? "(সম্পূর্ণ পরিশোধিত - PAID)" : ""}
              </span>
            </div>

            <div class="signs">
              <div class="line">শিক্ষার্থী / অভিভাবক</div>
              <div class="line">হিসাবরক্ষক</div>
              <div class="line">অধ্যক্ষ / পরিচালক</div>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 250);
            };
          </script>
        </body>
        </html>
      `);
      win.document.close();
    } catch (err) {
      console.error("Print window error:", err);
    }
  };

  // =========================================================================
  // ক্যাপচার ৪৪_২: সংরক্ষিত আয় ভাউচার অডিট রিপোর্ট স্ট্যান্ডঅ্যালোন ইঞ্জিন
  // =========================================================================
  const generateSavedVouchersReportHtml = (isPdfMode = false) => {
    const dynamicInst = getDynamicInstituteSettings();
    const instNameBn = dynamicInst.instituteNameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি";
    const instNameEn = dynamicInst.instituteNameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY";
    const instAddress = dynamicInst.address || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ";
    const totalAmountStr = `৳${totalFilteredVouchersAmount.toLocaleString()}`;
    const docTitle = isPdfMode
      ? "Saved_Income_Vouchers_Report_2026.pdf"
      : "সংরক্ষিত আয় ভাউচার তালিকা - বিআইএমডিটি";

    const rowsHtml = filteredVoucherTableList
      .map((item, idx) => {
        const vNo = item.voucherNo || `INC-${idx + 1}`;
        const rNo = item.receiptNo || item.billNo || "MR-5296";
        const vDate = item.date || item.paymentDate || "2026-10-08";
        const sName = item.studentName || "Adiba Sultana";
        const sId = item.studentId || "STU-2026-L002";
        const course = item.course || item.courseName || "Diploma in Laboratory";
        const method = item.method || "নগদ (Cash)";
        const amt = item.amount || `৳${Number(item.totalPaid || item.totalAmount || item.totalCollected || 10000).toLocaleString()}`;
        return `
          <tr style="${idx % 2 === 1 ? 'background-color: #f8fafc;' : 'background-color: #ffffff;'}">
            <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; font-weight: bold; color: #047857; text-align: center;">${vNo}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; font-family: monospace; text-align: center;">${rNo}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center;">${vDate}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155;">
              <div style="font-weight: 700; color: #0f172a;">${sName}</div>
              <div style="font-size: 8.5pt; font-family: monospace; color: #64748b;">${sId}</div>
            </td>
            <td style="padding: 7px 10px; border: 1px solid #334155; color: #334155;">${course}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; text-align: center; color: #334155;">${method}</td>
            <td style="padding: 7px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-weight: bold; color: #047857; font-size: 11pt;">${amt}</td>
          </tr>
        `;
      })
      .join("");

    return `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8" />
        <title>${docTitle}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Kalpurush", "SolaimanLipi", Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            padding: 8px;
            font-size: 10pt;
            line-height: 1.4;
          }
          .inst-header {
            text-align: center;
            border-bottom: 2.5px solid #064e3b;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .inst-name {
            font-size: 17pt;
            font-weight: 800;
            color: #064e3b;
            margin: 0 0 3px 0;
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
            background: #ecfdf5;
            border: 1.5px solid #059669;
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
            color: #064e3b;
            margin: 0;
          }
          .badge-sync {
            font-size: 9.5pt;
            font-weight: 700;
            background: #d1fae5;
            color: #065f46;
            padding: 3px 8px;
            border-radius: 4px;
            border: 1px solid #a7f3d0;
          }
          .summary-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #f0fdf4;
            border: 1.5px solid #10b981;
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
            background-color: #064e3b !important;
            color: #ffffff !important;
            font-weight: bold;
            padding: 8px 10px;
            border: 1px solid #064e3b;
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
          .no-print-bar {
            background: #f1f5f9;
            border: 1px solid #cbd5e1;
            padding: 10px 16px;
            border-radius: 8px;
            margin-bottom: 16px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .print-btn {
            background: #047857;
            color: #ffffff;
            border: none;
            padding: 8px 20px;
            border-radius: 6px;
            font-size: 10pt;
            font-weight: 700;
            cursor: pointer;
          }
          @media print {
            .no-print-bar { display: none !important; }
            body { padding: 0 !important; }
          }
        </style>
      </head>
      <body>
        <div class="no-print-bar">
          <span><strong>🖨️ সংরক্ষিত আয় ভাউচার তালিকা প্রিন্ট কপি প্রস্তুত</strong> (তারিখ: ${new Date().toLocaleDateString("bn-BD")})</span>
          <button class="print-btn" onclick="window.print()">🖨️ এখনই প্রিন্ট করুন (Print)</button>
        </div>

        <div class="inst-header">
          <h1 class="inst-name">${instNameBn}</h1>
          <div class="inst-sub">${instNameEn}</div>
          <div class="inst-address">${instAddress}</div>
        </div>

        <div class="report-banner">
          <div>
            <h2 class="report-title">সংরক্ষিত আয় ভাউচার তালিকা</h2>
            <div style="font-size: 9pt; color: #475569; margin-top: 2px;">অ্যাকাউন্টস ও ফিন্যান্স শাখা • শিক্ষার্থী ফি আদায় ও ক্রেডিট ভাউচার অডিট রেজিস্টার</div>
          </div>
          <div class="badge-sync">
            ডাটাবেজ সিঙ্ক সক্রিয়
          </div>
        </div>

        <div class="summary-bar">
          <div>মোট সংরক্ষিত ভাউচার: <span style="font-family: monospace; font-size: 10.5pt; color: #047857;">${toBanglaNum(filteredVoucherTableList.length)} টি</span></div>
          <div style="font-size: 11pt; color: #047857;">
            সর্বমোট আদায়কৃত ফি: <span style="font-family: monospace; font-size: 13pt; font-weight: 900; color: #064e3b;">${totalAmountStr}</span>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 14%;">ভাউচার নং</th>
              <th style="width: 13%;">রশিদ নং</th>
              <th style="width: 13%;">তারিখ</th>
              <th style="width: 24%; text-align: left; padding-left: 10px;">শিক্ষার্থী আইডি ও নাম</th>
              <th style="width: 16%; text-align: left; padding-left: 10px;">কোর্স / বিভাগ</th>
              <th style="width: 10%;">মাধ্যম</th>
              <th style="width: 10%; text-align: right; padding-right: 10px;">আদায়কৃত টাকা</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="background: #ecfdf5; font-weight: bold; border-top: 2.5px solid #059669;">
              <td colspan="6" style="padding: 8px 12px; border: 1px solid #334155; text-align: right; font-size: 10.5pt; color: #0f172a;">
                সর্বমোট আদায়কৃত অর্থ:
              </td>
              <td style="padding: 8px 10px; border: 1px solid #334155; text-align: right; font-family: monospace; font-size: 12pt; font-weight: 900; color: #047857;">
                ${totalAmountStr}
              </td>
            </tr>
          </tbody>
        </table>

        <!-- ৩-কর্তৃপক্ষীয় অফিশিয়াল স্বাক্ষর ব্লক -->
        <div class="signature-section">
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">আদায়কারী / হিসাব সহকারী</div>
            <div class="sig-sub">ডাটা এন্ট্রি ও নিরীক্ষক</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">প্রধান হিসাব কর্মকর্তা</div>
            <div class="sig-sub">অর্থ ও হিসাব বিভাগ</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">অধ্যক্ষ / পরিচালক</div>
            <div class="sig-sub">বিআইএমডিটি, লক্ষ্মীপুর</div>
          </div>
        </div>

        <div class="footer-note">
          <span>রিপোর্ট তৈরির সময়: ${new Date().toLocaleDateString("bn-BD")} | সিস্টেম ইউজার: অ্যাডমিন (হিসাব শাখা)</span>
          <span>ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (অফিশিয়াল নিরীক্ষিত কপি)</span>
        </div>

        <script>
          window.addEventListener('load', function() {
            setTimeout(function() {
              try { window.print(); } catch (e) {}
            }, 250);
          });
        </script>
      </body>
      </html>
    `;
  };

  // ব্রাউজার ও স্যান্ডবক্স আইফ্রেমের জন্য অত্যন্ত নির্ভরযোগ্য স্ট্যান্ডঅ্যালোন এক্সপোর্ট রানার
  const triggerVouchersPrintPipeline = (htmlContent: string) => {
    // ১. ডায়নামিক প্রিন্ট উইন্ডো খোলার চেষ্টা করা
    try {
      const printWin = window.open("", "_blank");
      if (printWin) {
        printWin.document.open();
        printWin.document.write(htmlContent);
        printWin.document.close();
        printWin.focus();
        setTimeout(() => {
          try {
            printWin.print();
          } catch (e) {
            console.warn("Popup print call error:", e);
          }
        }, 300);
        return;
      }
    } catch (e) {
      console.warn("window.open blocked, trying sandbox iframe fallback:", e);
    }

    // ২. পপআপ ব্লক থাকলে স্যান্ডবক্স নিরাপদ অফস্ক্রিন আইফ্রেম ফলব্যাক (1024x768 ডাইমেনশন সহ)
    try {
      const oldFrame = document.getElementById("bimdt-saved-vouchers-print-frame");
      if (oldFrame && oldFrame.parentNode) {
        oldFrame.parentNode.removeChild(oldFrame);
      }

      const iframe = document.createElement("iframe");
      iframe.id = "bimdt-saved-vouchers-print-frame";
      iframe.style.position = "fixed";
      iframe.style.left = "-9999px";
      iframe.style.top = "-9999px";
      iframe.style.width = "1024px";
      iframe.style.height = "768px";
      iframe.style.border = "none";
      document.body.appendChild(iframe);

      const frameWin = iframe.contentWindow;
      const frameDoc = frameWin?.document || iframe.contentDocument;

      if (frameDoc && frameWin) {
        frameDoc.open();
        frameDoc.write(htmlContent);
        frameDoc.close();

        setTimeout(() => {
          try {
            frameWin.focus();
            frameWin.print();
          } catch (err) {
            console.warn("Iframe print caught error, direct window print fallback:", err);
            window.print();
          } finally {
            setTimeout(() => {
              try {
                if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
              } catch {}
            }, 3000);
          }
        }, 300);
        return;
      }
    } catch (e) {
      console.warn("Iframe runner error:", e);
    }

    window.print();
  };

  // [পিডিএফ মোডে সেভ করুন (Save as PDF)] - ১০০% রিলায়েবল সরাসরি ক্লায়েন্ট-সাইড ব্লব ডাউনলোড (জিরো পপআপ, নো window.print)
  const handleDirectDownloadSavedVouchersPdf = async () => {
    setIsDownloadingSavedVouchersPdf(true);
    const filename = "Saved_Income_Vouchers_Report_2026.pdf";
    const totalAmount = totalFilteredVouchersAmount || (filteredVoucherTableList.length * 10000) || 30000;
    const dynamicInst = getDynamicInstituteSettings();

    try {
      // ১. সম্পূর্ণ ক্লায়েন্ট-সাইড অফলাইন ক্যানভাস-টু-পিডিএফ ইঞ্জিন (জিরো পপআপ, নো উইন্ডো প্রিন্ট)
      const pdfBlob = await generateSavedIncomeVouchersPdfBlob({
        items: filteredVoucherTableList,
        instituteConfig: {
          nameBangla: dynamicInst.instituteNameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (বিআইএমডিটি)",
          nameEnglish: dynamicInst.instituteNameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
          address: dynamicInst.address || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ"
        },
        totalAmount
      });

      // সরাসরি <a download="..."> ট্রিগার দিয়ে ব্রাউজারে ব্যাকগ্রাউন্ড ডাউনলোড
      downloadPdfBlob(pdfBlob, filename);
    } catch (err) {
      console.warn("Direct Canvas PDF error, falling back to standalone downloadable report Blob:", err);
      try {
        const html = generateSavedVouchersReportHtml(true);
        const reportBlob = new Blob([html], { type: "text/html;charset=utf-8" });
        downloadPdfBlob(reportBlob, "Saved_Income_Vouchers_Report_2026.html");
      } catch (fallbackErr) {
        console.error("Critical download error:", fallbackErr);
      }
    } finally {
      setTimeout(() => {
        setIsDownloadingSavedVouchersPdf(false);
      }, 700);
    }
  };

  // [ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)]
  const handlePrintSavedVouchersTable = () => {
    const html = generateSavedVouchersReportHtml(false);
    triggerVouchersPrintPipeline(html);
  };

  const targetStudent = modalStudent || currentStudent;
  const modalSectorLedgers = useMemo(() => {
    if (isLedgerBlank || !modalStudentId.trim() || targetStudent.name === "—") {
      return [
        { sectorName: "মাসিক বেতন", contractAmount: 0, totalCollected: 0, totalWaiver: 0, remainingDue: 0, records: [] },
        { sectorName: "উন্নয়ন ফি", contractAmount: 0, totalCollected: 0, totalWaiver: 0, remainingDue: 0, records: [] },
        { sectorName: "প্রেক্টিকেল ফি", contractAmount: 0, totalCollected: 0, totalWaiver: 0, remainingDue: 0, records: [] },
        { sectorName: "হোস্টেল ফি", contractAmount: 0, totalCollected: 0, totalWaiver: 0, remainingDue: 0, records: [] }
      ];
    }
    return targetStudent ? getSectorHistoryForStudent(targetStudent) : [];
  }, [isLedgerBlank, modalStudentId, targetStudent, savedVouchers, ledgerSyncTick]);
  const modalOverallContract = modalSectorLedgers.reduce((sum, s) => sum + s.contractAmount, 0);
  const modalOverallCollected = modalSectorLedgers.reduce((sum, s) => sum + s.totalCollected, 0);
  const modalOverallDue = modalSectorLedgers.reduce((sum, s) => sum + s.remainingDue, 0);

  return (
    <div className="max-w-6xl mx-auto p-4 bg-slate-100 min-h-screen font-sans text-xs text-slate-800 space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
        
        {/* হেডার ও ক্লিয়ারেন্স স্ট্যাটাস */}
        <div className="flex flex-wrap justify-between items-center border-b pb-3 gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <h2 className="text-base font-bold text-slate-900">নতুন আয় / প্রাপ্তি এন্ট্রি ও শিক্ষার্থী লেজার</h2>
            {currentStudent && currentStudent.id && currentStudent.name ? (
              calculatedCurrentDue === 0 ? (
                <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1">
                  <CheckCircle size={13} /> সম্পূর্ণ পরিশোধিত (ক্লিয়ারেন্স প্রস্তুত)
                </span>
              ) : (
                <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-md text-[10.5px] font-bold">
                  বকেয়া বিদ্যমান: ৳{calculatedCurrentDue.toLocaleString()}
                </span>
              )
            ) : (
              <span className="bg-slate-100 text-slate-500 border border-slate-200 px-2 py-0.5 rounded-md text-[10.5px]">
                আইডি টাইপ করে শিক্ষার্থী খুঁজুন
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Dedicated Folder button: [📁 ট্র্যাশ ফোল্ডার (রিস্টোর বিন)] (Capture 27_4) */}
            <ModuleTrashButton
              moduleKey="fee_collection"
              onClick={() => setIsTrashOpen(true)}
            />

            {/* খাতভিত্তিক হিস্ট্রি দেখার বাটন */}
            <button
              type="button"
              onClick={() => {
                if (currentStudent && currentStudent.id && currentStudent.name !== "শিক্ষার্থী পাওয়া যায়নি") {
                  setModalStudentId(currentStudent.id);
                }
                setShowHistoryModal(true);
              }}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition shadow-xs"
            >
              <History size={14} /> খাতভিত্তিক জমার হিস্ট্রি
            </button>

            {/* স্বয়ংক্রিয় ক্লিয়ারেন্স সার্টিফিকেট বাটন */}
            {currentStudent && currentStudent.name && calculatedCurrentDue === 0 && (
              <button
                type="button"
                onClick={handlePrintCertificate}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-sm cursor-pointer animate-pulse transition"
              >
                <Award size={14} /> ক্লিয়ারেন্স সার্টিফিকেট প্রিন্ট / PDF
              </button>
            )}
          </div>
        </div>

        {/* ভাউচার এডিটিং সক্রিয় থাকলে সতর্কবার্তা */}
        {editingVoucherId && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-2.5 rounded-2xl flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2 font-bold text-xs">
              <AlertCircle size={16} className="text-amber-600 shrink-0" />
              <span>
                আপনি বর্তমানে ভাউচার নং <strong>{voucherNo}</strong> সম্পাদনা করছেন। প্রয়োজনীয় সংশোধন শেষে "শুধু লেজার আপডেট" বা "আয় ভাউচার নিশ্চিত ও প্রিন্ট" করুন।
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveEditingVoucherNo(null);
                setEditingVoucherId(null);
                setEditingVoucherNo(null);
                const nextV = getInitialVoucherNo();
                setVoucherNo(nextV);
                resetFeeRows(currentStudent, paymentDate);
                triggerToast("ভাউচার সম্পাদনা বাতিল করা হয়েছে।");
              }}
              className="text-[11px] bg-amber-200/80 hover:bg-amber-300 text-amber-900 font-bold px-3 py-1 rounded-lg transition cursor-pointer"
            >
              সম্পাদনা বাতিল
            </button>
          </div>
        )}

        {/* ================= ১. আইডি টাইপ ড্রপডাউন ও হাইব্রিড আইডি ইনপুট বক্স (Capture 70) ================= */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-50/70 p-4 rounded-2xl border border-slate-200 shadow-2xs">
          {/* ড্রপডাউন: আইডির ধরন নির্বাচন করুন * */}
          <div className="md:col-span-4">
            <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
              আইডির ধরন নির্বাচন করুন *
            </label>
            <select
              value={idType}
              onChange={(e) => {
                const val = e.target.value as "permanent" | "temporary";
                setIdType(val);
                const freshPerm = loadAllStudents(liftedAdmissions);
                const freshApps = loadAllApplications(liftedApplications);
                setStudents(freshPerm);
                setApplications(freshApps);

                if (val === "permanent") {
                  if (freshPerm.length > 0) {
                    setStudentIdInput(freshPerm[0].id);
                    setSelectedStudentId(freshPerm[0].id);
                    fillFromPermanentRecord(freshPerm[0]);
                  } else {
                    setStudentIdInput("");
                    setSelectedStudentId("");
                    setIsDbMatched(false);
                    setMatchedRecordType(null);
                  }
                } else {
                  if (freshApps.length > 0) {
                    const tId = freshApps[0].temporaryId || freshApps[0].formNo || freshApps[0].id || "";
                    setStudentIdInput(tId);
                    setSelectedStudentId(tId);
                    fillFromApplicationRecord(freshApps[0]);
                  } else {
                    setStudentIdInput("");
                    setSelectedStudentId("");
                    setIsDbMatched(false);
                    setMatchedRecordType(null);
                  }
                }
              }}
              className="w-full bg-white border border-slate-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 outline-none cursor-pointer shadow-xs"
            >
              <option value="permanent">স্থায়ী আইডি নং (ভর্তি সম্পন্ন)</option>
              <option value="temporary">অস্থায়ী আইডি নং (আবেদনকারী)</option>
            </select>
          </div>

          {/* ২. শিক্ষার্থীর আইডি নং প্রদান করুন * (হাইব্রিড কম্বোবক্স: অটো-সিঙ্ক ড্রপডাউন + ফ্রি ম্যানুয়াল টাইপিং) */}
          <div className="md:col-span-4 relative" ref={idDropdownRef}>
            <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 flex items-center justify-between gap-2">
              <span>শিক্ষার্থীর আইডি নং প্রদান করুন *</span>
              <span className="text-[10px] sm:text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                {toBanglaNum(availableIdRecords.length)} টি আইডি উপলব্ধ
              </span>
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                list="student-id-datalist"
                value={studentIdInput}
                onChange={(e) => handleStudentIdInputChange(e.target.value)}
                onFocus={() => {
                  setStudents(loadAllStudents(liftedAdmissions));
                  setApplications(loadAllApplications(liftedApplications));
                  setIsIdDropdownOpen(true);
                }}
                onClick={() => setIsIdDropdownOpen(true)}
                placeholder={
                  idType === "temporary"
                    ? "অস্থায়ী আইডি নির্বাচন বা টাইপ করুন (যেমন: TMP-2026-DL-01)..."
                    : "স্থায়ী আইডি নির্বাচন বা যেকোনো আইডি টাইপ করুন (যেমন: 2026-DL-01)..."
                }
                className="w-full bg-white border-2 border-emerald-500 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200 rounded-xl pl-3.5 pr-16 py-2.5 text-xs sm:text-sm font-black font-mono text-slate-950 outline-none shadow-xs transition"
                autoComplete="off"
              />
              {studentIdInput && (
                <button
                  type="button"
                  onClick={() => handleStudentIdInputChange("")}
                  className="absolute right-9 text-slate-400 hover:text-slate-700 p-1 rounded-md transition cursor-pointer"
                  title="আইডি মুছে নতুন আইডি লিখুন"
                >
                  <X size={14} />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setStudents(loadAllStudents(liftedAdmissions));
                  setApplications(loadAllApplications(liftedApplications));
                  setIsIdDropdownOpen(!isIdDropdownOpen);
                }}
                className="absolute right-2 text-slate-500 hover:text-emerald-700 p-1.5 rounded-lg transition cursor-pointer"
                title="আইডি তালিকা ড্রপডাউন খুলুন / বন্ধ করুন"
              >
                <ChevronDown
                  size={18}
                  className={`transition-transform duration-200 ${
                    isIdDropdownOpen ? "rotate-180 text-emerald-700" : ""
                  }`}
                />
              </button>
            </div>

            {/* ব্রাউজার ডাটালিস্ট (HTML5 Fallback & Interactive Autocomplete) */}
            <datalist id="student-id-datalist">
              {availableIdRecords.map((item: any, idx: number) => (
                <option key={`${item.recordType}-${item.displayId}-${idx}`} value={item.displayId}>
                  {item.displayName} ({item.displayCourse})
                </option>
              ))}
            </datalist>

            {/* কাস্টম স্ক্রোলেবল হাইব্রিড ড্রপডাউন মেনু */}
            {isIdDropdownOpen && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-300 rounded-2xl shadow-2xl z-40 max-h-72 overflow-y-auto divide-y divide-slate-100 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="p-2.5 bg-slate-50 sticky top-0 border-b border-slate-200 flex items-center justify-between text-[11px] font-bold text-slate-700 z-10">
                  <span className="flex items-center gap-1.5">
                    <Search size={13} className="text-emerald-700" />
                    {idType === "temporary"
                      ? "সংরক্ষিত অস্থায়ী আবেদন আইডি তালিকা"
                      : "সংরক্ষিত স্থায়ী শিক্ষার্থী আইডি তালিকা"}
                  </span>
                  <span className="font-mono text-slate-950 bg-white border px-1.5 py-0.5 rounded text-[10px]">
                    {toBanglaNum(filteredStudentList.length)} টি পাওয়া গেছে
                  </span>
                </div>
                {filteredStudentList.length > 0 ? (
                  filteredStudentList.map((item: any, idx: number) => {
                    const id = item.displayId;
                    const name = item.displayName || "নাম উল্লেখ নেই";
                    const course = item.displayCourse || "";
                    const batch = item.displayBatch || "";
                    const mobile = item.displayMobile || "";
                    const isItemTemp = item.recordType === "temporary";
                    const contract = Math.max(0, parseSafeNumber(item.totalContractFee || item.totalFee || 0));
                    const isSelected = String(id).toLowerCase() === String(studentIdInput).toLowerCase();

                    return (
                      <div
                        key={`${item.recordType}-${id}-${idx}`}
                        onClick={() => handleSelectStudentOrApp(item)}
                        className={`p-3 hover:bg-emerald-50/80 cursor-pointer transition flex items-center justify-between gap-2 group ${
                          isSelected ? "bg-emerald-50 border-l-4 border-emerald-600" : ""
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`font-mono font-black text-xs sm:text-sm px-2 py-0.5 rounded border ${
                                isItemTemp
                                  ? "text-amber-900 bg-amber-100/80 border-amber-300"
                                  : "text-emerald-800 bg-emerald-100/70 border-emerald-200 group-hover:bg-emerald-200/80"
                              }`}
                            >
                              {id}
                            </span>
                            {item.secondaryId && (
                              <span className="font-mono text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                                {item.secondaryId}
                              </span>
                            )}
                            <span className="text-xs sm:text-sm font-black text-slate-900 truncate">
                              {name}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                            {course || "কোর্স নির্ধারিত নয়"} {batch ? `• ${batch}` : ""} {mobile ? `• ${mobile}` : ""}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          {!isItemTemp ? (
                            <>
                              <span className="text-xs sm:text-sm font-black font-mono text-emerald-700 block">
                                ৳{contract.toLocaleString()}
                              </span>
                              <span className="text-[10px] text-emerald-700 font-bold">স্থায়ী আইডি</span>
                            </>
                          ) : (
                            <span className="text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-md">
                              আবেদনকারী
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-4 text-center text-xs text-slate-600 space-y-2">
                    <p className="font-bold text-slate-800">
                      {studentIdInput
                        ? `"${studentIdInput}" ডাটাবেজে পাওয়া যায়নি`
                        : "এই ক্যাটাগরিতে এখনো কোনো সংরক্ষিত আইডি নেই"}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      কোনো বাধা ছাড়াই সরাসরি ম্যানুয়াল আইডি টাইপ করে নিচে নাম, কোর্স ও ফি এন্ট্রি করতে পারবেন।
                    </p>
                    {studentIdInput && (
                      <button
                        type="button"
                        onClick={() => setIsIdDropdownOpen(false)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] cursor-pointer transition"
                      >
                        ✎ "{studentIdInput}" ম্যানুয়াল আইডি হিসেবে ব্যবহার করুন
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ৩. স্ট্যাটাস ব্যাজ (Capture 70: ডাটাবেজ সংযুক্ত বনাম ম্যানুয়াল আইডি এন্ট্রি সক্রিয়) */}
          <div className="md:col-span-4">
            {isDbMatched ? (
              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-950 text-xs sm:text-sm font-bold flex items-center gap-2.5 shadow-2xs">
                <CheckCircle2 size={18} className="text-emerald-700 shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="block font-black text-emerald-900 text-xs sm:text-sm">
                    ✓ ডাটাবেজ থেকে তথ্য সংযুক্ত
                  </span>
                  <span className="block text-[11px] text-emerald-800 truncate">
                    <strong className="text-slate-950">{studentData.name || studentIdInput}</strong>
                    {studentData.course ? ` • ${studentData.course}` : ""}
                    {studentData.batch ? ` • ${studentData.batch}` : ""}
                    {studentData.mobile ? ` • ${studentData.mobile}` : ""}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-950 text-xs sm:text-sm font-bold flex items-center gap-2.5 shadow-2xs">
                <Edit size={17} className="text-amber-700 shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="block font-black text-amber-900 text-xs sm:text-sm">
                    ✎ ম্যানুয়াল আইডি এন্ট্রি সক্রিয়
                  </span>
                  <span className="block text-[11px] text-amber-800 truncate">
                    {studentIdInput
                      ? `আইডি "${studentIdInput}" — নিচে নাম, কোর্স ও ফি ম্যানুয়ালি লিখুন বা ড্রপডাউন থেকে বেছে নিন।`
                      : "ড্রপডাউন থেকে আইডি নির্বাচন করুন অথবা সরাসরি যেকোনো আইডি টাইপ করুন।"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ================= সম্পূর্ণ সক্রিয় মূল ফরম কনটেইনার (ডাটাবেজ ও ম্যানুয়াল উভয় মোডে আনলকড) ================= */}
        <div className="space-y-5 transition-all duration-300 opacity-100 pointer-events-auto">
          {/* ভাউচার মেটা */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-300">
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">আয়ের ভাউচার নং *</label>
              <input
                type="text"
                readOnly
                value={voucherNo}
                onChange={(e) => setVoucherNo(e.target.value)}
                className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold sm:text-base text-slate-950 outline-none shadow-2xs"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">বিল / চালান / রশিদ নং</label>
              <input
                type="text"
                placeholder="যেমন: INV-2026 বা রশিদ নং"
                value={receiptNo}
                onChange={(e) => setReceiptNo(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none focus:border-indigo-600 shadow-2xs"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">প্রাপ্তির মাধ্যম</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 outline-none cursor-pointer shadow-2xs"
              >
                <option>নগদ (Cash)</option>
                <option>ব্যাংক ডিপোজিট</option>
                <option>বিকাশ / নগদ (MFS)</option>
              </select>
            </div>
            <div className="w-full sm:w-44 min-w-[160px]">
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 whitespace-nowrap">জমার তারিখ</label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="dd-mm-yyyy"
                  value={formatStrictDDMMYYYY(paymentDate)}
                  onChange={(e) => {
                    const val = e.target.value.trim();
                    if (/^\d{2}-\d{2}-\d{4}$/.test(val)) {
                      const [d, m, y] = val.split("-");
                      setPaymentDate(`${y}-${m}-${d}`);
                    } else if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
                      setPaymentDate(val);
                    }
                  }}
                  className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3 py-2 pr-8 text-sm font-bold sm:text-base text-slate-950 outline-none font-mono shadow-2xs tracking-wider"
                  title="ফরম্যাট: dd-mm-yyyy (যেমন: 01-09-2026)"
                />
                <input
                  type="date"
                  value={toISODateString(paymentDate)}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="absolute right-1 w-6 h-6 opacity-0 cursor-pointer z-10"
                  title="ক্যালেন্ডার থেকে তারিখ নির্বাচন করুন"
                />
                <Calendar className="w-4 h-4 text-slate-500 absolute right-2.5 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* ================= ২. শিক্ষার্থীর তথ্যাবলি গ্রিড (Capture 02_2: শিক্ষাবর্ষ ও ভর্তির তারিখ সহ ২-সারির রেসপন্সিভ লেআউট) ================= */}
          <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-300 space-y-4">
            {/* Row 1: শিক্ষার্থীর আইডি নং * | শিক্ষার্থীর নাম | কোর্সের নাম | শিক্ষাবর্ষ | ভর্তির তারিখ | কোন বর্ষ / সেমিস্টার */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
              
              {/* ১. শিক্ষার্থীর আইডি নং * */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  শিক্ষার্থীর আইডি নং *
                </label>
                <input
                  type="text"
                  value={studentIdInput}
                  onChange={(e) => handleStudentIdInputChange(e.target.value)}
                  placeholder="আইডি নং লিখুন..."
                  className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3 py-2.5 text-sm font-bold font-mono text-slate-950 outline-none shadow-2xs"
                />
              </div>

              {/* ২. শিক্ষার্থীর নাম */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  শিক্ষার্থীর নাম
                </label>
                <input
                  type="text"
                  readOnly={isDbMatched && !isTemp}
                  value={studentData.name}
                  onChange={(e) => setStudentData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder={!isDbMatched || isTemp ? "শিক্ষার্থীর নাম লিখুন..." : ""}
                  className={`w-full border rounded-xl px-3 py-2.5 text-sm font-bold outline-none shadow-2xs ${
                    !isDbMatched || isTemp
                      ? "bg-white border-indigo-400 text-slate-950 placeholder:text-slate-500 focus:ring-1 focus:ring-indigo-500"
                      : "bg-slate-100 border-slate-300 text-slate-950"
                  }`}
                />
              </div>

              {/* ৩. কোর্সের নাম */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  কোর্সের নাম
                </label>
                <input
                  type="text"
                  readOnly={isDbMatched && !isTemp}
                  value={studentData.course}
                  onChange={(e) => setStudentData((prev) => ({ ...prev, course: e.target.value }))}
                  placeholder={!isDbMatched || isTemp ? "কোর্সের নাম লিখুন..." : ""}
                  className={`w-full border rounded-xl px-3 py-2.5 text-sm font-bold outline-none shadow-2xs ${
                    !isDbMatched || isTemp
                      ? "bg-white border-indigo-400 text-slate-950 placeholder:text-slate-500 focus:ring-1 focus:ring-indigo-500"
                      : "bg-slate-100 border-slate-300 text-slate-950"
                  }`}
                />
              </div>

              {/* ৪. শিক্ষাবর্ষ (অটো-সিঙ্ক ও রিড-অনলি - Capture 02_2) */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  শিক্ষাবর্ষ
                </label>
                <input
                  type="text"
                  readOnly={true}
                  value={isDbMatched ? (studentData.session || "") : ""}
                  placeholder="অটো-সিঙ্ক"
                  className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-400 outline-none shadow-2xs cursor-not-allowed"
                  title="ভর্তির ডাটাবেজ থেকে স্বয়ংক্রিয়ভাবে সিঙ্ককৃত শিক্ষাবর্ষ"
                />
              </div>

              {/* ৫. ভর্তির তারিখ (অটো-সিঙ্ক ও রিড-অনলি - Capture 02_2) */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  ভর্তির তারিখ
                </label>
                <input
                  type="text"
                  readOnly={true}
                  value={isDbMatched && studentData.admissionDate ? formatStrictDDMMYYYY(studentData.admissionDate) : ""}
                  placeholder="অটো-সিঙ্ক"
                  className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-bold font-mono text-slate-950 placeholder:text-slate-400 outline-none shadow-2xs cursor-not-allowed tracking-wider"
                  title="ভর্তির ডাটাবেজ থেকে স্বয়ংক্রিয়ভাবে সিঙ্ককৃত ভর্তির তারিখ"
                />
              </div>

              {/* ৬. কোন বর্ষ / সেমিস্টার (১০০% ম্যানুয়াল এডিটেবল ইনপুট) */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  কোন বর্ষ / সেমিস্টার
                </label>
                <input
                  type="text"
                  value={studentData.yearSemester}
                  onChange={(e) => setStudentData((prev) => ({ ...prev, yearSemester: e.target.value }))}
                  placeholder="যেমন: ১ম বর্ষ / ১ম সেমিস্টার..."
                  className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-950 outline-none shadow-2xs transition"
                />
              </div>
            </div>

            {/* Row 2: কত তম ব্যাচ | মোবাইল নম্বর | রেজিস্ট্রেশন নং | চুক্তি ফি / বর্তমান বকেয়া */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* কত তম ব্যাচ */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  কত তম ব্যাচ
                </label>
                <input
                  type="text"
                  readOnly={isDbMatched && !isTemp}
                  value={studentData.batch}
                  onChange={(e) => setStudentData((prev) => ({ ...prev, batch: e.target.value }))}
                  placeholder={!isDbMatched || isTemp ? "ব্যাচ লিখুন..." : ""}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base outline-none shadow-2xs ${
                    !isDbMatched || isTemp
                      ? "bg-white border-indigo-400 text-slate-950 placeholder:text-slate-500 focus:ring-1 focus:ring-indigo-500"
                      : "bg-slate-100 border-slate-300 text-slate-950"
                  }`}
                />
              </div>

              {/* মোবাইল নম্বর (অটো-ফিল ও ম্যানুয়াল এডিটেবল) */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  মোবাইল নম্বর
                </label>
                <input
                  type="text"
                  value={studentData.mobile || ""}
                  onChange={(e) => setStudentData((prev) => ({ ...prev, mobile: e.target.value }))}
                  placeholder="যেমন: 017XXXXXXXX"
                  className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                />
              </div>

              {/* রেজিস্ট্রেশন নং */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  রেজিস্ট্রেশন নং
                </label>
                {isTemp ? (
                  <div className="w-full bg-amber-50 border border-amber-300 text-amber-900 font-bold px-3.5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs">
                    <AlertTriangle size={15} className="shrink-0 text-amber-600" />
                    <span>আবেদনকারী (রেজি পেন্ডিং)</span>
                  </div>
                ) : (
                  <input
                    type="text"
                    readOnly={isDbMatched}
                    value={studentData.regNo}
                    onChange={(e) => setStudentData((prev) => ({ ...prev, regNo: e.target.value }))}
                    placeholder={!isDbMatched ? "রেজি নং (ঐচ্ছিক)..." : ""}
                    className={`w-full border rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs ${
                      !isDbMatched ? "bg-white border-indigo-400" : "bg-slate-100 border-slate-300"
                    }`}
                  />
                )}
              </div>

              {/* চার বছরের সর্বমোট চুক্তি ফি ও বর্তমান বকেয়া */}
              <div className="min-w-0">
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  চুক্তি ফি / বর্তমান বকেয়া
                </label>
                {isTemp ? (
                  <div className="w-full bg-amber-50 border border-amber-300 text-amber-900 font-bold px-3.5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs">
                    <AlertTriangle size={15} className="shrink-0 text-amber-600" />
                    <span>চুক্তি ফি অনির্ধারিত</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="bg-blue-50 border border-blue-200 rounded-xl px-2.5 py-2 text-xs sm:text-sm font-mono font-black text-slate-950 shadow-2xs truncate" title="চার বছরের সর্বমোট চুক্তি ফি">
                      ৳{fourYearContractFee.toLocaleString()}
                    </div>
                    <div className="bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-2 text-xs sm:text-sm font-mono font-black text-rose-900 shadow-2xs truncate" title="বর্তমান বকেয়া (রিকারিং)">
                      ৳{currentRecurringDueRealtime.toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

        {/* আয়ের খাতসমূহ ডুয়েল লজিক টেবিল */}
        <div className="space-y-3">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                <span className="text-emerald-700">❖</span> আয়ের খাতসমূহ (ডুয়েল লজিক টেবিল):
              </span>
              {/* ১. দুটি টগল / ট্যাব অপশন পাশাপাশি (Capture 19_3 & 02_3) */}
              <div className="inline-flex flex-wrap items-center p-1 bg-slate-200/80 rounded-xl border border-slate-300 shadow-2xs gap-1">
                <button
                  type="button"
                  disabled={fourYearExpiryInfo.isFourYearExpired}
                  onClick={() => {
                    if (fourYearExpiryInfo.isFourYearExpired) return;
                    setDualLogicActiveOption("four_year");
                  }}
                  title={
                    fourYearExpiryInfo.isFourYearExpired
                      ? `৪ বছরের চুক্তির মেয়াদ শেষ (${formatStrictDDMMYYYY(fourYearExpiryInfo.fourYearEndDate)}) — হিসাব স্বয়ংক্রিয়ভাবে অতিরিক্ত সেমিস্টার ফি ট্যাবে সিঙ্ক করা হয়েছে`
                      : "চার বছরের চুক্তির ফি ট্যাব চালু করুন"
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition flex items-center gap-1.5 ${
                    fourYearExpiryInfo.isFourYearExpired
                      ? "bg-slate-300/80 text-slate-500 border border-slate-400/70 cursor-not-allowed opacity-80"
                      : dualLogicActiveOption === "four_year"
                      ? "bg-emerald-600 text-white shadow-xs cursor-pointer"
                      : "text-slate-700 hover:text-slate-950 hover:bg-slate-100/70 cursor-pointer"
                  }`}
                >
                  <Lock size={12} className={fourYearExpiryInfo.isFourYearExpired ? "text-rose-600" : dualLogicActiveOption === "four_year" ? "text-white" : "text-slate-500"} />
                  <span>চার বছরের চুক্তির ফি</span>
                  {fourYearExpiryInfo.isFourYearExpired && (
                    <span className="ml-1 px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-black leading-none whitespace-nowrap">
                      মেয়াদ শেষ — ৪ বছর অতিক্রান্ত
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setDualLogicActiveOption("extra_semester")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
                    dualLogicActiveOption === "extra_semester"
                      ? "bg-amber-500 text-amber-950 shadow-xs border border-amber-600"
                      : "text-slate-700 hover:text-slate-950 hover:bg-slate-100/70"
                  }`}
                >
                  <Clock size={12} className={dualLogicActiveOption === "extra_semester" ? "text-amber-950" : "text-amber-600"} />
                  <span>অতিরিক্ত সেমিস্টার ফি</span>
                </button>
              </div>

              {fourYearExpiryInfo.hasDates && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border shadow-2xs ${
                    fourYearExpiryInfo.isFourYearExpired
                      ? "bg-rose-50 text-rose-900 border-rose-300"
                      : "bg-indigo-50 text-indigo-900 border-indigo-200"
                  }`}
                  title="১ম মাসের জমার তারিখ থেকে ঠিক ৪ বছর (৪৮ মাস) পর্যন্ত চুক্তির মেয়াদ"
                >
                  <span>
                    মেয়াদ: {formatStrictDDMMYYYY(fourYearExpiryInfo.firstMonthDate)} → {formatStrictDDMMYYYY(fourYearExpiryInfo.fourYearEndDate)}
                  </span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddRow}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition shadow-xs"
            >
              <Plus size={13} /> ++ খাত যোগ (Add Multi-Entry)
            </button>
          </div>

          {fourYearExpiryInfo.isFourYearExpired && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-400 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-amber-950 shadow-2xs">
              <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
              <div className="leading-snug">
                ৪ বছরের চুক্তির মেয়াদ শেষ হয়েছে ({formatStrictDDMMYYYY(fourYearExpiryInfo.fourYearEndDate)})। সকল অবশিষ্ট বকেয়া ও হিসাব স্বয়ংক্রিয়ভাবে &quot;অতিরিক্ত সেমিস্টার ফি&quot; ট্যাবে সিঙ্ক করা হয়েছে।
              </div>
            </div>
          )}

          <div className="space-y-3">
            {feeRows.map((row, index) => {
              // ডুয়েল লজিক অনুযায়ী বর্তমান বকেয়া: (চলতি বকেয়া টাকা - আদায়কৃত টাকা - আর্থিক মওকুফ)
              const rowCurrentDue = Math.max(0, (row.runningDue || 0) - (Number(row.paidAmount) || 0) - (Number(row.waiver) || 0));

              return (
                <div key={row.id} className="bg-slate-50/90 border border-slate-200 hover:border-slate-300 p-3.5 rounded-2xl space-y-3 transition shadow-xs">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-950 flex items-center justify-center font-black text-xs">{index + 1}</span>
                      <select
                        value={
                          studentContractHeadOptions.some((opt) => opt.value === row.category) ||
                          FIXED_SECTORS.includes(row.category)
                            ? row.category
                            : normalizeCategory(row.category)
                        }
                        onChange={(e) => handleRowChange(row.id, "category", e.target.value)}
                        className="bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base text-slate-950 outline-none cursor-pointer shadow-2xs"
                      >
                        <optgroup label="চার বছরের চুক্তির খাতসমূহ (ভর্তি ফরম অনুযায়ী)">
                          {studentContractHeadOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="এককালীন ফিক্সড খাতসমূহ (Type B)">
                          {FIXED_SECTORS.map((c) => (<option key={c} value={c}>{c}</option>))}
                        </optgroup>
                      </select>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-md border ${
                          !row.isRecurring
                            ? "bg-amber-50 text-amber-950 border-amber-300"
                            : row.dateType === "admission"
                            ? "bg-indigo-50 text-indigo-950 border-indigo-300"
                            : "bg-emerald-50 text-emerald-950 border-emerald-300"
                        }`}
                      >
                        {!row.isRecurring
                          ? "Type B: Manual Fixed Fee"
                          : row.dateType === "admission"
                          ? "১ম মাস: ৪ বছরের সর্বমোট চুক্তি ফি"
                          : "সর্বশেষ জমা: মাসিক ইনক্রিমেন্টাল"}
                      </span>
                      {Number(row.waiver) > 0 && (
                        <>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-md border bg-amber-100 text-amber-950 border-amber-300 flex items-center gap-1 shadow-2xs">
                            <Tag size={12} className="text-amber-700 shrink-0" />
                            আর্থিক মওকুফ: ৳{Number(row.waiver).toLocaleString()}
                          </span>
                          {(row.runningDue || 0) - (Number(row.waiver) || 0) <= 0 && (
                            <span className="text-xs font-bold px-2.5 py-1 rounded-md border bg-emerald-100 text-emerald-950 border-emerald-300 flex items-center gap-1 shadow-2xs">
                              ✓ সম্পূর্ণ মওকুফ
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    {feeRows.length > 1 && (
                      <button type="button" onClick={() => handleRemoveRow(row.id)} className="text-rose-600 hover:text-rose-800 p-1.5 cursor-pointer">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  {row.isRecurring ? (
                    <div className="space-y-4 pt-1">
                      {dualLogicActiveOption === "extra_semester" ? (
                        /* =========================================================================
                             TAB B: [অতিরিক্ত সেমিস্টার ফি] (Capture 13 — মোট মাস ও সেমিস্টারের মোট টাকা সহ ৫-কলাম লেআউট)
                           ========================================================================= */
                        (() => {
                          const effectiveStu = activeStudent || currentStudent;
                          const extraCalc = getExtraSemesterRowCalc(row);
                          const {
                            isEmptyId,
                            syncedLastPaidInfo,
                            totalContractMonths,
                            headContractTotal,
                            headPreviousDue,
                            extraMonths,
                            extraMonthly,
                            extraPeriodCharge,
                            totalPayableInExtraSemester
                          } = extraCalc;
                          const carryForwardDue = isEmptyId ? 0 : headPreviousDue;
                          const syncedLastDateDisplay = syncedLastPaidInfo.date
                            ? formatStrictDDMMYYYY(syncedLastPaidInfo.date)
                            : "";
                          const syncedLastDateBangla = syncedLastPaidInfo.date
                            ? formatToBanglaDate(syncedLastPaidInfo.date)
                            : "তারিখ নেই";
                          const paidAmt = Math.max(0, parseSafeNumber(row.paidAmount));
                          const waiverAmt = Math.max(0, parseSafeNumber(row.waiver));
                          const currentRemainingDue = Math.max(0, totalPayableInExtraSemester - paidAmt - waiverAmt);
                          const isFullyPaid = currentRemainingDue <= 0 && totalPayableInExtraSemester > 0;

                          return (
                            <div className="space-y-4">
                              {/* LINE 1 (৫-কলাম রেসপন্সিভ গ্রিড): অতিরিক্ত সেমিস্টার / বিবরণ | সর্বশেষ জমার তারিখ | বর্তমান জমার তারিখ | মোট মাস | সেমিস্টারের মোট টাকা */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end pb-3.5 border-b border-amber-200 dark:border-amber-800/60">
                                {/* ১. অতিরিক্ত সেমিস্টার / বিবরণ */}
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                                    <label className="text-xs sm:text-sm font-black text-amber-950 dark:text-amber-200 leading-snug">
                                      অতিরিক্ত সেমিস্টার / বিবরণ
                                    </label>
                                    <span className="text-[10px] font-bold bg-amber-200 dark:bg-amber-900/70 text-amber-950 dark:text-amber-100 border border-amber-400 dark:border-amber-700 px-1.5 py-0.5 rounded shrink-0">
                                      সেমিস্টার ভিত্তিক হিসাব
                                    </span>
                                  </div>
                                  <input
                                    type="text"
                                    placeholder={`যেমন: ${(effectiveStu?.currentSemester || 8) + 1}ম সেমিস্টার (বর্ধিত)`}
                                    value={row.note || ""}
                                    onChange={(e) => handleRowChange(row.id, "note", e.target.value)}
                                    className="w-full bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 focus:border-amber-600 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-slate-950 dark:text-white outline-none shadow-2xs"
                                  />
                                </div>

                                {/* ২. সর্বশেষ জমার তারিখ (৪ বছরের চুক্তির বকেয়া থেকে স্বয়ংক্রিয়ভাবে সিঙ্ক ও লকড - Capture 75) */}
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                                    <label className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 leading-snug">
                                      সর্বশেষ জমার তারিখ
                                    </label>
                                    <span className="text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/70 text-indigo-950 dark:text-indigo-200 border border-indigo-300 dark:border-indigo-700 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                                      <Lock size={10} className="text-indigo-700 dark:text-indigo-300" /> ৪-বছর চুক্তি সিঙ্ক
                                    </span>
                                  </div>
                                  <div
                                    className="w-full flex items-center justify-between gap-1.5 bg-slate-100 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 shadow-2xs cursor-not-allowed"
                                    title={
                                      syncedLastPaidInfo.date
                                        ? `৪ বছরের চুক্তি ইতিহাস থেকে স্বয়ংক্রিয়ভাবে সিঙ্ককৃত (${syncedLastPaidInfo.source === "first_month" ? "১ম মাসের জমার তারিখ" : "সর্বশেষ জমার তারিখ"}: ${syncedLastDateBangla})`
                                        : "শিক্ষার্থী আইডি নির্বাচন করলে ৪ বছরের সর্বশেষ জমার তারিখ স্বয়ংক্রিয়ভাবে দেখাবে"
                                    }
                                  >
                                    <input
                                      type="text"
                                      readOnly={true}
                                      value={syncedLastDateDisplay}
                                      placeholder="শিক্ষার্থী নির্বাচন করুন"
                                      className="min-w-0 flex-1 bg-transparent text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-slate-100 outline-none cursor-not-allowed tracking-wider"
                                    />
                                    {syncedLastPaidInfo.date && (
                                      <span className="text-[10px] font-bold text-indigo-900 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-1.5 py-0.5 rounded shrink-0 font-mono">
                                        {syncedLastDateBangla}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* ৩. বর্তমান জমার তারিখ */}
                                <div className="min-w-0">
                                  <label className="block text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 mb-1.5 leading-snug">
                                    বর্তমান জমার তারিখ
                                  </label>
                                  <div className="relative flex items-center">
                                    <input
                                      type="text"
                                      placeholder="dd-mm-yyyy"
                                      value={formatStrictDDMMYYYY(row.currentDate || paymentDate)}
                                      onChange={(e) => {
                                        const val = e.target.value.trim();
                                        let newDate = "";
                                        if (/^\d{2}-\d{2}-\d{4}$/.test(val)) {
                                          const [d, m, y] = val.split("-");
                                          newDate = `${y}-${m}-${d}`;
                                        } else if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
                                          newDate = val;
                                        }
                                        if (newDate) {
                                          const nextMonths = isEmptyId || !syncedLastPaidInfo.date
                                            ? 0
                                            : calculateStrictMonthDiff(syncedLastPaidInfo.date, newDate);
                                          const nextCharge = Math.round(nextMonths * extraMonthly);
                                          setFeeRows(
                                            feeRows.map((r) =>
                                              r.id === row.id
                                                ? {
                                                    ...r,
                                                    currentDate: newDate,
                                                    extraMonthsCount: nextMonths,
                                                    extraSemesterFee: nextCharge
                                                  }
                                                : r
                                            )
                                          );
                                        }
                                      }}
                                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-amber-600 rounded-xl px-2.5 py-2 pr-8 text-xs sm:text-sm font-bold font-mono text-slate-950 dark:text-white outline-none shadow-2xs tracking-wider"
                                    />
                                    <input
                                      type="date"
                                      value={toISODateString(row.currentDate || paymentDate)}
                                      onChange={(e) => {
                                        const newDate = e.target.value;
                                        if (newDate) {
                                          const nextMonths = isEmptyId || !syncedLastPaidInfo.date
                                            ? 0
                                            : calculateStrictMonthDiff(syncedLastPaidInfo.date, newDate);
                                          const nextCharge = Math.round(nextMonths * extraMonthly);
                                          setFeeRows(
                                            feeRows.map((r) =>
                                              r.id === row.id
                                                ? {
                                                    ...r,
                                                    currentDate: newDate,
                                                    extraMonthsCount: nextMonths,
                                                    extraSemesterFee: nextCharge
                                                  }
                                                : r
                                            )
                                          );
                                        }
                                      }}
                                      className="absolute right-1 w-6 h-6 opacity-0 cursor-pointer z-10"
                                      title="ক্যালেন্ডার থেকে তারিখ নির্বাচন করুন"
                                    />
                                    <Calendar className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 pointer-events-none" />
                                  </div>
                                </div>

                                {/* ৪. মোট মাস (দিন বাদে বছর ও মাসের ব্যবধান — Capture 11 স্টাইল) */}
                                <div className="min-w-0">
                                  <label className="block text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 mb-1.5 leading-snug">
                                    মোট মাস
                                  </label>
                                  <div className="relative flex items-center">
                                    <input
                                      type="number"
                                      min="0"
                                      disabled={isEmptyId}
                                      value={extraMonths}
                                      onChange={(e) => {
                                        if (isEmptyId) return;
                                        const nextMonths = Math.max(0, parseSafeNumber(e.target.value));
                                        const nextCharge = Math.round(nextMonths * extraMonthly);
                                        setFeeRows(
                                          feeRows.map((r) =>
                                            r.id === row.id
                                              ? {
                                                  ...r,
                                                  extraMonthsCount: nextMonths,
                                                  extraSemesterFee: nextCharge
                                                }
                                              : r
                                          )
                                        );
                                      }}
                                      className={`w-full rounded-xl px-2 py-2 pr-9 text-center font-bold sm:text-base text-sm shadow-2xs outline-none font-mono border ${
                                        isEmptyId
                                          ? "bg-slate-100 border-slate-300 text-slate-500 cursor-not-allowed"
                                          : "bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800 focus:border-indigo-600 text-slate-950 dark:text-white"
                                      }`}
                                      title="মোট মাস = (currentYear - lastYear) × 12 + (currentMonth - lastMonth)"
                                    />
                                    <span className="text-[10px] text-slate-500 font-bold absolute right-2 pointer-events-none">
                                      মাস
                                    </span>
                                  </div>
                                </div>

                                {/* ৫. সেমিস্টারের মোট টাকা (মোট মাস × ৪-বছরের চুক্তির মাসিক হার — অটো-ক্যালকুলেটেড ও রিড-অনলি) */}
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                                    <label className="text-xs sm:text-sm font-black text-amber-950 dark:text-amber-200 leading-snug">
                                      সেমিস্টারের মোট টাকা
                                    </label>
                                    <span className="text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0 font-mono">
                                      <Lock size={10} className="text-amber-700 dark:text-amber-300" /> অটো
                                    </span>
                                  </div>
                                  <div
                                    className={`w-full rounded-xl px-2.5 py-2 text-sm font-black sm:text-base font-mono text-center shadow-2xs border-2 cursor-not-allowed ${
                                      isEmptyId
                                        ? "bg-slate-100 border-slate-300 text-slate-500"
                                        : "bg-amber-50/90 dark:bg-amber-950/40 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-100"
                                    }`}
                                    title={
                                      headContractTotal > 0
                                        ? `সেমিস্টারের মোট টাকা = ${extraMonths} মাস × ৳${extraMonthly.toLocaleString()}/মাস (৳${headContractTotal.toLocaleString()} ÷ ${totalContractMonths}) = ৳${extraPeriodCharge.toLocaleString()}`
                                        : `সেমিস্টারের মোট টাকা = ${extraMonths} মাস × ৳${extraMonthly.toLocaleString()}/মাস = ৳${extraPeriodCharge.toLocaleString()}`
                                    }
                                  >
                                    ৳{extraPeriodCharge.toLocaleString()}
                                  </div>
                                </div>
                              </div>

                              {/* LINE 2 (৫টি রেসপন্সিভ কলাম): পূর্বের বকেয়া, মোট প্রদেয় বকেয়া, আদায়কৃত টাকা *, আর্থিক মওকুফ, বর্তমান বকেয়া */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end pt-2">
                                {/* বক্স ১: পূর্বের বকেয়া (নির্বাচিত খাতের ৪ বছরের চুক্তির অবশিষ্ট বকেয়া) */}
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                                    <label className="text-xs font-black text-slate-950 dark:text-slate-100 leading-snug">
                                      পূর্বের বকেয়া
                                    </label>
                                    <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 rounded flex items-center gap-1 font-mono shrink-0">
                                      <Lock size={10} className="text-slate-600 dark:text-slate-400" /> ৪-বছর
                                    </span>
                                  </div>
                                  <div
                                    className="w-full bg-slate-100/90 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 text-sm font-black sm:text-base font-mono text-slate-900 dark:text-slate-100 text-center shadow-2xs cursor-not-allowed"
                                    title={`${row.category} খাতের ৪ বছরের চুক্তির অবশিষ্ট বকেয়া (মোট চুক্তি: ৳${headContractTotal.toLocaleString()})`}
                                  >
                                    ৳{carryForwardDue.toLocaleString()}
                                  </div>
                                </div>

                                {/* বক্স ২: মোট প্রদেয় বকেয়া = carryForwardDue + extraPeriodCharge */}
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                                    <label className="text-xs font-black text-amber-950 dark:text-amber-200 leading-snug">
                                      মোট প্রদেয় বকেয়া
                                    </label>
                                    <span className="text-[10px] font-bold bg-amber-200 dark:bg-amber-900/70 text-amber-950 dark:text-amber-100 border border-amber-400 dark:border-amber-700 px-1.5 py-0.5 rounded font-mono shrink-0">
                                      +৳{extraPeriodCharge.toLocaleString()}
                                    </span>
                                  </div>
                                  <div
                                    className="w-full bg-amber-100/90 dark:bg-amber-950/50 border-2 border-amber-400 dark:border-amber-700 rounded-xl px-2.5 py-2 text-sm font-black sm:text-base font-mono text-amber-950 dark:text-amber-100 text-center shadow-2xs"
                                    title={`মোট প্রদেয় বকেয়া = ৳${carryForwardDue.toLocaleString()} + (${extraMonths} মাস × ৳${extraMonthly.toLocaleString()} = ৳${extraPeriodCharge.toLocaleString()}) = ৳${totalPayableInExtraSemester.toLocaleString()}`}
                                  >
                                    ৳{totalPayableInExtraSemester.toLocaleString()}
                                  </div>
                                </div>

                                {/* বক্স ৩: আদায়কৃত টাকা * */}
                                <div className="min-w-0">
                                  <label className="block text-xs font-black text-slate-950 dark:text-slate-100 mb-1.5 leading-snug">
                                    আদায়কৃত টাকা *
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    value={row.paidAmount === 0 ? "0" : (row.paidAmount || "")}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      const newPaid = val === "" ? 0 : Math.max(0, parseSafeNumber(val));
                                      setFeeRows(feeRows.map((r) => (r.id === row.id ? { ...r, paidAmount: newPaid } : r)));
                                    }}
                                    className="w-full bg-white dark:bg-slate-900 border-2 border-emerald-500 focus:border-emerald-600 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono text-slate-950 dark:text-white outline-none shadow-2xs text-center"
                                  />
                                </div>

                                {/* বক্স ৪: আর্থিক মওকুফ */}
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                                    <label className="text-xs font-black text-amber-950 dark:text-amber-300 leading-snug">
                                      আর্থিক মওকুফ
                                    </label>
                                    {waiverAmt > 0 && (
                                      <span className="text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 px-1 py-0.2 rounded border border-amber-300 dark:border-amber-700 shrink-0">
                                        মওকুফ
                                      </span>
                                    )}
                                  </div>
                                  <input
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    value={row.waiver === 0 || row.waiver === undefined ? "" : row.waiver}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      const newWaiver = val === "" ? 0 : Math.max(0, parseSafeNumber(val));
                                      setFeeRows(
                                        feeRows.map((r) => (r.id === row.id ? { ...r, waiver: newWaiver } : r))
                                      );
                                    }}
                                    className="w-full bg-amber-50/80 dark:bg-amber-950/30 border-2 border-amber-400 focus:border-amber-600 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono text-slate-950 dark:text-white outline-none shadow-2xs text-center"
                                    title="শিক্ষার্থী পরিশোধে অপারগ হলে আর্থিক মওকুফের টাকা লিখুন"
                                  />
                                </div>

                                {/* বক্স ৫: বর্তমান বকেয়া */}
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                                    <label className="text-xs font-black text-rose-950 dark:text-rose-200 leading-snug">
                                      বর্তমান বকেয়া
                                    </label>
                                    {isFullyPaid ? (
                                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1 py-0.2 rounded border border-emerald-300 shrink-0">
                                        পরিশোধ
                                      </span>
                                    ) : waiverAmt > 0 ? (
                                      <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-1 py-0.2 rounded border border-amber-300 shrink-0">
                                        মওকুফ সমন্বিত
                                      </span>
                                    ) : null}
                                  </div>
                                  <div
                                    className={`w-full border-2 rounded-xl px-2.5 py-2 text-center shadow-2xs ${
                                      isFullyPaid
                                        ? "bg-emerald-50 border-emerald-400 text-emerald-800 font-bold"
                                        : "bg-rose-50 dark:bg-rose-950/40 border-rose-400 dark:border-rose-700 text-rose-950 dark:text-rose-200 font-black"
                                    }`}
                                    title={`বর্তমান বকেয়া = ৳${totalPayableInExtraSemester.toLocaleString()} - ৳${paidAmt.toLocaleString()} - ৳${waiverAmt.toLocaleString()} = ৳${currentRemainingDue.toLocaleString()}`}
                                  >
                                    {isFullyPaid ? (
                                      <span className="text-xs font-bold text-emerald-800">✓ পরিশোধিত (৳০)</span>
                                    ) : (
                                      <span className="text-sm font-black sm:text-base font-mono">
                                        ৳{currentRemainingDue.toLocaleString()}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        /* =========================================================================
                             TAB A: [চার বছরের চুক্তির ফি] (LOCKED_DUAL_FEE_ENGINE_V2 — Capture 05_3)
                           ========================================================================= */
                        (() => {
                          const isStudentIdEmpty = !studentIdInput || !studentIdInput.trim();
                          const isTabALockedByExpiry = fourYearExpiryInfo.isFourYearExpired;
                          const effectiveStu = activeStudent || currentStudent;
                          const headContractAmount = isStudentIdEmpty ? 0 : getSectorContractAmount(effectiveStu, row.category);
                          const previousRemainingContract = isStudentIdEmpty ? 0 : getSectorRemainingContractBalance(effectiveStu, row.category);
                          const firstMonthInfo = getSectorFirstMonthDate(effectiveStu, row.category);
                          const firstMonthDisplayDate =
                            row.manualFirstMonthDate ||
                            (firstMonthInfo.isLocked
                              ? firstMonthInfo.date
                              : (row.firstMonthDate || firstMonthInfo.date));
                          const isAlreadyPaidBefore = !isStudentIdEmpty && hasPreviousPaymentForSector(effectiveStu, row.category);
                          const lastPaidDate = row.manualLastPaidDate || getSectorLastPaidDate(effectiveStu, row.category);
                          const isDateUnlocked = !isStudentIdEmpty && !isTabALockedByExpiry && Boolean(row.isRefDateUnlocked);
                          const activeType: "first" | "last" =
                            row.selectedDateType === "first" || row.selectedDateType === "last"
                              ? row.selectedDateType
                              : (isAlreadyPaidBefore ? "last" : "first");
                          const refDateDisplay = activeType === "first" ? firstMonthDisplayDate : lastPaidDate;
                          const formattedFirstDate = firstMonthDisplayDate ? formatToBanglaDate(firstMonthDisplayDate) : "তারিখ নেই";
                          const formattedLastDate = lastPaidDate ? formatToBanglaDate(lastPaidDate) : "তারিখ নেই";
                          const allowFirstPaymentManualEntry =
                            !isStudentIdEmpty &&
                            !isTabALockedByExpiry &&
                            !isAlreadyPaidBefore &&
                            !firstMonthInfo.isLocked &&
                            activeType === "first" &&
                            !toISODateString(firstMonthDisplayDate);

                          const monthsVal = isStudentIdEmpty ? 0 : Math.max(0, parseSafeNumber(row.monthsCount));
                          const monthlyVal = isStudentIdEmpty ? 0 : Math.max(0, parseSafeNumber(row.monthlyFee));
                          const currentPeriodDue = isStudentIdEmpty ? 0 : Math.round(monthsVal * monthlyVal);
                          const paidNow = Math.max(0, parseSafeNumber(row.paidAmount));
                          const waiverNow = Math.max(0, parseSafeNumber(row.waiver));
                          const syncedRemainingBalance = Math.max(0, previousRemainingContract - paidNow - waiverNow);
                          const isHeadCleared = headContractAmount > 0 && previousRemainingContract <= 0;
                          const isAfterPaymentCleared = headContractAmount > 0 && syncedRemainingBalance <= 0;

                          return (
                        <div className="space-y-4">
                          {/* LINE 1: সর্বশেষ জমার তারিখ, বর্তমান জমার তারিখ, মোট মাস, প্রতি মাসের ফি */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end pb-3.5 border-b border-slate-200 dark:border-slate-800">
                        {/* ১. সর্বশেষ জমার তারিখ (শিক্ষার্থী আইডি গার্ড + অ্যাডমিন পাসওয়ার্ড লক/আনলক - Capture 05_4 & 05_5) */}
                        <div className="flex flex-col justify-end min-w-0">
                          <div className="flex flex-wrap justify-between items-center gap-1.5 mb-1.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <label className={`text-xs sm:text-sm font-black leading-snug ${isStudentIdEmpty ? "text-rose-700 dark:text-rose-300" : "text-slate-900 dark:text-slate-100"}`}>
                                সর্বশেষ জমার তারিখ
                              </label>
                              <span
                                className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 border ${
                                  isStudentIdEmpty
                                    ? "text-rose-700 bg-rose-50/70 border-rose-400 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-700"
                                    : "text-indigo-950 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-800"
                                }`}
                              >
                                {isStudentIdEmpty ? "আইডি নেই" : formatToBanglaDate(refDateDisplay)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                            {isStudentIdEmpty ? (
                              <button
                                type="button"
                                disabled={true}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50/70 text-rose-700 border-2 border-rose-400 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-700 cursor-not-allowed shadow-2xs"
                                title="প্রথমে শিক্ষার্থীর আইডি নং নির্বাচন বা টাইপ করুন"
                              >
                                <Lock size={10} className="shrink-0" />
                                <span>লকড (আনলক করুন)</span>
                              </button>
                            ) : isTabALockedByExpiry ? (
                              <button
                                type="button"
                                disabled={true}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-300 cursor-not-allowed shadow-2xs"
                                title="৪ বছরের চুক্তির মেয়াদ শেষ হয়েছে"
                              >
                                <Lock size={10} className="shrink-0" />
                                <span>মেয়াদ শেষ — ৪ বছর অতিক্রান্ত</span>
                              </button>
                            ) : !isDateUnlocked ? (
                              <button
                                type="button"
                                onClick={() => openDateUnlockModal(row.id)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 dark:bg-amber-950/50 dark:hover:bg-amber-900/60 dark:text-amber-200 dark:border-amber-700 transition cursor-pointer shadow-2xs"
                                title="অ্যাডমিন পাসওয়ার্ড দিয়ে সর্বশেষ জমার তারিখ আনলক করুন"
                              >
                                <Lock size={10} className="shrink-0" />
                                <span>লকড (আনলক করুন)</span>
                              </button>
                            ) : (
                              <>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700">
                                  <Unlock size={10} className="shrink-0" />
                                  <span>আনলকড (ম্যানুয়াল এডিট সক্রিয়)</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRelockRowDate(row.id)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-600 transition cursor-pointer"
                                  title="তারিখ এডিট শেষে পুনরায় লক করুন"
                                >
                                  <Lock size={10} className="shrink-0" />
                                  <span>আবার লক করুন</span>
                                </button>
                              </>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <select
                              value={activeType}
                              disabled={isStudentIdEmpty || isTabALockedByExpiry}
                              onChange={(e) => {
                                if (isStudentIdEmpty || isTabALockedByExpiry) return;
                                const newType = e.target.value === "first" ? "first" : "last";
                                const effectiveDate = newType === "first" ? firstMonthDisplayDate : lastPaidDate;
                                const newMonthCount = calculateMonthCount(effectiveDate, row.currentDate);
                                const autoPaid = Math.min(previousRemainingContract, newMonthCount * monthlyVal);

                                const updatedRow: FeeRowItem = {
                                  ...row,
                                  selectedDateType: newType,
                                  dateType: newType === "first" ? "admission" : "lastPaid",
                                  firstMonthDate: firstMonthDisplayDate,
                                  lastDate: effectiveDate,
                                  monthsCount: newMonthCount,
                                  contractFee: previousRemainingContract,
                                  paidAmount: autoPaid
                                };
                                const dues = calculateRowDues(updatedRow, effectiveStu);
                                updatedRow.contractFee = dues.contractBalance;
                                updatedRow.runningDue = dues.runningDue;
                                updatedRow.currentDue = dues.currentDue;

                                setFeeRows(feeRows.map((r) => (r.id === row.id ? updatedRow : r)));
                              }}
                              className={`w-full rounded-xl px-2.5 py-2 text-xs sm:text-sm font-bold outline-none transition shadow-2xs ${
                                isStudentIdEmpty
                                  ? "border-2 border-rose-400 bg-rose-50/70 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-700 cursor-not-allowed"
                                  : isTabALockedByExpiry
                                  ? "border bg-slate-100 dark:bg-slate-800/90 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 cursor-not-allowed"
                                  : isDateUnlocked
                                  ? "border bg-white dark:bg-slate-900 border-emerald-500 focus:border-emerald-600 text-slate-950 dark:text-white cursor-pointer"
                                  : "border bg-white dark:bg-slate-900 border-indigo-300 dark:border-indigo-700 focus:border-indigo-500 text-slate-900 dark:text-slate-100 cursor-pointer"
                              }`}
                              title={
                                isStudentIdEmpty
                                  ? "প্রথমে শিক্ষার্থীর আইডি নং নির্বাচন বা টাইপ করুন!"
                                  : isTabALockedByExpiry
                                  ? "৪ বছরের চুক্তির মেয়াদ শেষ হয়েছে"
                                  : "১ম মাসের শুরুর তারিখ বা সর্বশেষ জমার তারিখ নির্বাচন করুন (মোট মাস ও চলতি বকেয়া তাৎক্ষণিকভাবে পুনর্গণনা হবে)"
                              }
                            >
                              <option value="first">
                                {isStudentIdEmpty
                                  ? "১ম মাসের শুরুর তারিখ (আইডি নেই)"
                                  : `১ম মাসের শুরুর তারিখ: ${formattedFirstDate}`}
                              </option>
                              <option value="last">
                                {isStudentIdEmpty
                                  ? "সর্বশেষ জমার তারিখ (আইডি নেই)"
                                  : `সর্বশেষ জমার তারিখ: ${formattedLastDate}`}
                              </option>
                            </select>

                            {isStudentIdEmpty ? (
                              <>
                                <input
                                  type="text"
                                  disabled={true}
                                  readOnly={true}
                                  value=""
                                  placeholder="প্রথমে আইডি নির্বাচন করুন"
                                  className="w-full border-2 border-rose-400 bg-rose-50/70 text-rose-700 placeholder:text-rose-500 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-700 rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none shadow-2xs cursor-not-allowed"
                                  title="প্রথমে শিক্ষার্থীর আইডি নং নির্বাচন বা টাইপ করুন!"
                                />
                                <p className="text-[11px] font-bold text-rose-700 dark:text-rose-300 leading-snug">
                                  ⚠ প্রথমে শিক্ষার্থীর আইডি নং নির্বাচন বা টাইপ করুন!
                                </p>
                              </>
                            ) : isDateUnlocked || allowFirstPaymentManualEntry ? (
                              <input
                                type="date"
                                value={toISODateString(refDateDisplay)}
                                onChange={(e) => {
                                  const newDate = e.target.value;
                                  if (!newDate) return;
                                  if (activeType === "first") {
                                    handleRowChange(row.id, "firstMonthDate", newDate);
                                  } else {
                                    handleRowChange(row.id, "manualLastPaidDate", newDate);
                                  }
                                }}
                                className="w-full bg-emerald-50/70 dark:bg-emerald-950/40 border-2 border-emerald-500 focus:border-emerald-600 rounded-xl px-2.5 py-1.5 text-xs font-bold font-mono text-slate-950 dark:text-white outline-none shadow-2xs cursor-pointer"
                                title={
                                  activeType === "first"
                                    ? "১ম মাসের শুরুর তারিখ ম্যানুয়ালি পরিবর্তন করুন (মোট মাস ও চলতি বকেয়া স্বয়ংক্রিয়ভাবে আপডেট হবে)"
                                    : "সর্বশেষ জমার তারিখ ম্যানুয়ালি পরিবর্তন করুন (মোট মাস ও চলতি বকেয়া স্বয়ংক্রিয়ভাবে আপডেট হবে)"
                                }
                              />
                            ) : (
                              <input
                                type="text"
                                readOnly={true}
                                value={formatStrictDDMMYYYY(refDateDisplay)}
                                className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold font-mono text-slate-700 dark:text-slate-300 outline-none shadow-2xs cursor-not-allowed tracking-wider"
                                title="এই তারিখটি সুরক্ষিত ও লক করা আছে। ম্যানুয়াল পরিবর্তনের জন্য অ্যাডমিন পাসওয়ার্ড দিয়ে আনলক করুন।"
                              />
                            )}
                          </div>
                        </div>

                        {/* ২. বর্তমান জমার তারিখ */}
                        <div className="min-w-0">
                          {(() => {
                            const shouldHide = isHeadCleared && !row.showCurrentDate;

                            if (shouldHide) {
                              return (
                                <div className="flex flex-col justify-end">
                                  <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100">
                                      বর্তমান জমার তারিখ
                                    </label>
                                    <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 px-1.5 py-0.5 rounded">
                                      ✓ পরিশোধ সম্পন্ন
                                    </span>
                                  </div>
                                  <div className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 flex items-center justify-between gap-1 shadow-2xs">
                                    <span className="text-xs sm:text-sm font-mono font-bold text-slate-700 dark:text-slate-300">
                                      {formatStrictDDMMYYYY(row.currentDate)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFeeRows(feeRows.map((r) => r.id === row.id ? { ...r, showCurrentDate: true } : r));
                                      }}
                                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 underline cursor-pointer"
                                      title="নতুন পেমেন্ট তারিখ নির্ধারণ করতে ক্লিক করুন"
                                    >
                                      তারিখ পরিবর্তন/নির্ধারণ করুন
                                    </button>
                                  </div>
                                </div>
                              );
                            }

                            return (
                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <label className="block text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100">
                                    বর্তমান জমার তারিখ
                                  </label>
                                  {isHeadCleared && row.showCurrentDate && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFeeRows(feeRows.map((r) => r.id === row.id ? { ...r, showCurrentDate: false } : r));
                                      }}
                                      className="text-[10px] text-slate-500 hover:text-slate-700 underline font-bold cursor-pointer"
                                    >
                                      লুকান
                                    </button>
                                  )}
                                </div>
                                <div className="relative flex items-center">
                                  <input
                                    type="text"
                                    placeholder="dd-mm-yyyy"
                                    value={formatStrictDDMMYYYY(row.currentDate)}
                                    onChange={(e) => {
                                      const val = e.target.value.trim();
                                      let newDate = "";
                                      if (/^\d{2}-\d{2}-\d{4}$/.test(val)) {
                                        const [d, m, y] = val.split("-");
                                        newDate = `${y}-${m}-${d}`;
                                      } else if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
                                        newDate = val;
                                      }
                                      if (newDate) {
                                        const updatedRow = { ...row, currentDate: newDate };
                                        updatedRow.monthsCount = calculateMonthCount(refDateDisplay, newDate);
                                        updatedRow.paidAmount = Math.min(previousRemainingContract, updatedRow.monthsCount * monthlyVal);

                                        const dues = calculateRowDues(updatedRow, effectiveStu);
                                        updatedRow.contractFee = dues.contractBalance;
                                        updatedRow.runningDue = dues.runningDue;
                                        updatedRow.currentDue = dues.currentDue;

                                        setFeeRows(feeRows.map((r) => (r.id === row.id ? updatedRow : r)));
                                      }
                                    }}
                                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 rounded-xl px-2.5 py-2 pr-8 text-xs sm:text-sm font-bold font-mono text-slate-950 dark:text-white outline-none shadow-2xs tracking-wider"
                                    title="ফরম্যাট: dd-mm-yyyy (যেমন: 01-09-2026)"
                                  />
                                  <input
                                    type="date"
                                    value={toISODateString(row.currentDate)}
                                    onChange={(e) => {
                                      const newDate = e.target.value;
                                      const updatedRow = { ...row, currentDate: newDate };
                                      updatedRow.monthsCount = calculateMonthCount(refDateDisplay, newDate);
                                      updatedRow.paidAmount = Math.min(previousRemainingContract, updatedRow.monthsCount * monthlyVal);

                                      const dues = calculateRowDues(updatedRow, effectiveStu);
                                      updatedRow.contractFee = dues.contractBalance;
                                      updatedRow.runningDue = dues.runningDue;
                                      updatedRow.currentDue = dues.currentDue;

                                      setFeeRows(feeRows.map((r) => (r.id === row.id ? updatedRow : r)));
                                    }}
                                    className="absolute right-1 w-6 h-6 opacity-0 cursor-pointer z-10"
                                    title="ক্যালেন্ডার থেকে তারিখ নির্বাচন করুন"
                                  />
                                  <Calendar className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 pointer-events-none" />
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        {/* ৩. মোট মাস */}
                        <div className="min-w-0">
                          <label className="block text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 mb-1.5">
                            মোট মাস
                          </label>
                          <div className="relative flex items-center">
                            <input
                              type="number"
                              min="0"
                              disabled={isStudentIdEmpty || isTabALockedByExpiry}
                              value={isStudentIdEmpty ? 0 : row.monthsCount}
                              onChange={(e) => {
                                if (isStudentIdEmpty || isTabALockedByExpiry) return;
                                const val = Math.max(0, parseSafeNumber(e.target.value));
                                const updatedRow = { ...row, monthsCount: val };
                                updatedRow.paidAmount = Math.min(previousRemainingContract, val * monthlyVal);
                                const dues = calculateRowDues(updatedRow, effectiveStu);
                                updatedRow.contractFee = dues.contractBalance;
                                updatedRow.runningDue = dues.runningDue;
                                updatedRow.currentDue = dues.currentDue;
                                setFeeRows(feeRows.map((r) => (r.id === row.id ? updatedRow : r)));
                              }}
                              className={`w-full rounded-xl px-2 py-2 pr-9 text-center font-bold sm:text-base text-sm shadow-2xs outline-none font-mono border ${
                                isStudentIdEmpty
                                  ? "bg-rose-50/70 border-rose-300 text-rose-700 cursor-not-allowed"
                                  : "bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800 focus:border-indigo-600 text-slate-950 dark:text-white"
                              }`}
                              title={isStudentIdEmpty ? "প্রথমে শিক্ষার্থীর আইডি নং নির্বাচন বা টাইপ করুন" : "মোট মাস (দিন ব্যতীত মাস-ভিত্তিক ব্যবধান)"}
                            />
                            <span className="text-[10px] text-slate-500 font-bold absolute right-2 pointer-events-none">মাস</span>
                          </div>
                        </div>

                        {/* ৪. প্রতি মাসের ফি */}
                        <div className="min-w-0">
                          <label className="block text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 mb-1.5">
                            প্রতি মাসের ফি
                          </label>
                          <input
                            type="number"
                            min="0"
                            disabled={isTabALockedByExpiry}
                            value={row.monthlyFee}
                            onChange={(e) => {
                              if (isTabALockedByExpiry) return;
                              const newMonthlyFee = Math.max(0, parseSafeNumber(e.target.value));
                              const updatedRow = { ...row, monthlyFee: newMonthlyFee };
                              updatedRow.paidAmount = Math.min(previousRemainingContract, monthsVal * newMonthlyFee);
                              const dues = calculateRowDues(updatedRow, effectiveStu);
                              updatedRow.contractFee = dues.contractBalance;
                              updatedRow.runningDue = dues.runningDue;
                              updatedRow.currentDue = dues.currentDue;
                              setFeeRows(feeRows.map((r) => (r.id === row.id ? updatedRow : r)));
                            }}
                            className={`w-full border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 text-sm font-bold sm:text-base font-mono outline-none shadow-2xs ${
                              isTabALockedByExpiry
                                ? "bg-slate-100 text-slate-500 cursor-not-allowed"
                                : "bg-white dark:bg-slate-900 text-slate-950 dark:text-white"
                            }`}
                          />
                        </div>
                      </div>

                      {/* =========================================================================
                           LINE 2 (Capture 05_3 — ৫-কলাম রেসপন্সিভ গ্রিড):
                           চলতি বকেয়া টাকা | চার বছরের চুক্তির অবশিষ্ট বকেয়া | আদায়কৃত টাকা * | আর্থিক মওকুফ | বর্তমান বকেয়া
                         ========================================================================= */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end pt-2">
                        {/* ১. চলতি বকেয়া টাকা = totalMonths * monthlyFee */}
                        <div className="min-w-0">
                          <label className="block text-xs font-black text-slate-900 dark:text-slate-100 mb-1.5 leading-snug">
                            চলতি বকেয়া টাকা
                          </label>
                          <div
                            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 dark:text-white text-center shadow-2xs"
                            title={`${monthsVal} মাস × ৳${monthlyVal.toLocaleString()} = ৳${currentPeriodDue.toLocaleString()}`}
                          >
                            ৳{currentPeriodDue.toLocaleString()}
                          </div>
                        </div>

                        {/* ২. চার বছরের চুক্তির অবশিষ্ট বকেয়া = Math.max(0, previousRemainingContract - paidNow - waiverNow) */}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                            <label className="text-xs font-black text-slate-900 dark:text-slate-100 leading-snug">
                              চার বছরের চুক্তির অবশিষ্ট বকেয়া
                            </label>
                            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                              <Lock size={10} className="text-slate-600 dark:text-slate-400" /> লকড
                            </span>
                          </div>
                          <input
                            type="number"
                            readOnly={true}
                            value={syncedRemainingBalance}
                            className="w-full bg-slate-100 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-900 dark:text-slate-200 outline-none shadow-2xs cursor-not-allowed text-center"
                            title={`পূর্বের অবশিষ্ট (৳${previousRemainingContract.toLocaleString()}) - আদায় (৳${paidNow.toLocaleString()}) - মওকুফ (৳${waiverNow.toLocaleString()}) = ৳${syncedRemainingBalance.toLocaleString()}`}
                          />
                        </div>

                        {/* ৩. আদায়কৃত টাকা * */}
                        <div className="min-w-0">
                          <label className="block text-xs font-black text-slate-900 dark:text-slate-100 mb-1.5 leading-snug">
                            আদায়কৃত টাকা *
                          </label>
                          <input
                            type="number"
                            min="0"
                            disabled={isTabALockedByExpiry}
                            placeholder="0"
                            value={row.paidAmount === 0 ? "0" : (row.paidAmount || "")}
                            onChange={(e) => {
                              if (isTabALockedByExpiry) return;
                              const val = e.target.value;
                              const newPaid = val === "" ? 0 : Math.max(0, parseSafeNumber(val));
                              const updatedRow = { ...row, paidAmount: newPaid };
                              const dues = calculateRowDues(updatedRow, effectiveStu);
                              updatedRow.contractFee = dues.contractBalance;
                              updatedRow.runningDue = dues.runningDue;
                              updatedRow.currentDue = dues.currentDue;
                              setFeeRows(feeRows.map((r) => (r.id === row.id ? updatedRow : r)));
                            }}
                            className={`w-full border-2 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono outline-none shadow-2xs text-center ${
                              isTabALockedByExpiry
                                ? "bg-slate-100 border-slate-300 text-slate-500 cursor-not-allowed"
                                : "bg-white dark:bg-slate-900 border-emerald-500 focus:border-emerald-600 text-slate-950 dark:text-white"
                            }`}
                          />
                        </div>

                        {/* ৪. আর্থিক মওকুফ */}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                            <label className="text-xs font-black text-amber-900 dark:text-amber-300 leading-snug">
                              আর্থিক মওকুফ
                            </label>
                            {waiverNow > 0 && (
                              <span className="text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 px-1 py-0.2 rounded border border-amber-300 dark:border-amber-700 shrink-0">
                                মওকুফ
                              </span>
                            )}
                          </div>
                          <input
                            type="number"
                            min="0"
                            disabled={isTabALockedByExpiry}
                            placeholder="0"
                            value={row.waiver === 0 || row.waiver === undefined ? "" : row.waiver}
                            onChange={(e) => {
                              if (isTabALockedByExpiry) return;
                              const val = e.target.value;
                              const newWaiver = val === "" ? 0 : Math.max(0, parseSafeNumber(val));
                              const updatedRow = { ...row, waiver: newWaiver };
                              const dues = calculateRowDues(updatedRow, effectiveStu);
                              updatedRow.contractFee = dues.contractBalance;
                              updatedRow.runningDue = dues.runningDue;
                              updatedRow.currentDue = dues.currentDue;
                              setFeeRows(feeRows.map((r) => (r.id === row.id ? updatedRow : r)));
                            }}
                            className={`w-full border-2 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono outline-none shadow-2xs text-center ${
                              isTabALockedByExpiry
                                ? "bg-slate-100 border-slate-300 text-slate-500 cursor-not-allowed"
                                : "bg-amber-50/80 dark:bg-amber-950/30 border-amber-400 focus:border-amber-600 text-slate-950 dark:text-white"
                            }`}
                            title="শিক্ষার্থী পরিশোধে অপারগ হলে আর্থিক মওকুফের টাকা লিখুন"
                          />
                        </div>

                        {/* ৫. বর্তমান বকেয়া = exact synchronized remaining balance (চার বছরের চুক্তির অবশিষ্ট বকেয়া) */}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                            <label className="text-xs font-black text-slate-900 dark:text-slate-100 leading-snug">
                              বর্তমান বকেয়া
                            </label>
                            {isAfterPaymentCleared ? (
                              <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 px-1 py-0.2 rounded border border-emerald-300 dark:border-emerald-700 shrink-0">
                                পরিশোধ
                              </span>
                            ) : waiverNow > 0 ? (
                              <span className="text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-300 px-1 py-0.2 rounded border border-amber-300 dark:border-amber-700 shrink-0">
                                মওকুফ সমন্বিত
                              </span>
                            ) : null}
                          </div>
                          <div
                            className={`w-full border rounded-xl px-2.5 py-2 text-center shadow-2xs ${
                              isAfterPaymentCleared
                                ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300"
                                : "bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-rose-700 dark:text-rose-400"
                            }`}
                            title={`৳${previousRemainingContract.toLocaleString()} - ৳${paidNow.toLocaleString()} - ৳${waiverNow.toLocaleString()} = ৳${syncedRemainingBalance.toLocaleString()}`}
                          >
                            {isAfterPaymentCleared ? (
                              <div className="flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
                                <span>✓ ৪ বছরের চুক্তি পরিশোধিত (৳০)</span>
                              </div>
                            ) : (
                              <span className="text-sm font-bold sm:text-base font-mono">
                                ৳{syncedRemainingBalance.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                        </div>
                          );
                        })()
                      )}
                </div>
              ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">শর্ত / বিবরণ</label>
                        <input
                          type="text"
                          placeholder="বিবরণ লিখুন..."
                          value={row.note || ""}
                          onChange={(e) => handleRowChange(row.id, "note", e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">আদায়কৃত টাকা (ম্যানুয়েল) *</label>
                        <input
                          type="number"
                          placeholder="0"
                          value={row.paidAmount || ""}
                          onChange={(e) => handleRowChange(row.id, "paidAmount", Number(e.target.value))}
                          className="w-full bg-white border-2 border-amber-500 focus:border-amber-600 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* সামারি ড্যাশবোর্ড */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="bg-amber-50/60 border border-amber-200 p-3.5 rounded-2xl">
            <span className="text-[10px] font-bold text-amber-800 block">মোট এককালীন ফি জমা:</span>
            <span className="text-base font-black font-mono text-amber-900 block">৳{totalFixedPaid.toLocaleString()}</span>
            <span className="text-[9.5px] text-amber-700 block">* ৪ বছরের চুক্তির বাইরের ফিক্সড ফি</span>
          </div>
          <div className="bg-emerald-50/60 border border-emerald-200 p-3.5 rounded-2xl">
            <span className="text-[10px] font-bold text-emerald-800 block">মোট রিকারিং আদায়:</span>
            <span className="text-base font-black font-mono text-emerald-900 block">৳{totalRecurringPaid.toLocaleString()}</span>
            <span className="text-[9.5px] text-emerald-700 block">চলতি অবশিষ্ট বকেয়া: ৳{calculatedCurrentDue.toLocaleString()}</span>
          </div>
          <div className="bg-emerald-700 text-white p-3.5 rounded-2xl shadow-sm">
            <span className="text-[10.5px] text-emerald-100 block font-bold">সর্বমোট আদায়কৃত টাকা:</span>
            <span className="text-lg font-black font-mono block">৳{grandTotalCollected.toLocaleString()}</span>
            <span className="text-[9.5px] text-emerald-200 block">এককালীন + রিকারিং সব জমার সমষ্টি</span>
          </div>
        </div>

        {/* ================= ফুটার অ্যাকশন বাটনসমূহ (সবগুলো সক্রিয়) ================= */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
          
          {/* বাম পাশের বাটন: সেভ ও এডিট */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSaveVoucherAndLedger(false)}
              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition shadow-2xs"
            >
              <Save size={14} className="text-emerald-700" />
              <span>শুধু লেজার আপডেট (Save Only)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                alert("আপনি এখন এন্ট্রি করা টাকা ও তারিখগুলো পরিবর্তন করতে পারবেন। পরিবর্তন শেষে পুনরায় 'সেভ' বাটনে ক্লিক করুন।");
              }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition shadow-2xs"
            >
              <Edit size={14} className="text-slate-600" />
              <span>এডিট</span>
            </button>
          </div>

          {/* ডান পাশের বাটন: পিডিএফ ও প্রিন্ট */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition shadow-sm"
            >
              <FileDown size={14} />
              <span>পিডিএফ (PDF)</span>
            </button>

            <button
              type="button"
              onClick={() => handleSaveVoucherAndLedger(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition shadow-md"
            >
              <Printer size={15} />
              <span>আয় ভাউচার নিশ্চিত ও প্রিন্ট করুন</span>
            </button>
          </div>

        </div>

      </div>

      </div>

      {/* ================= সংরক্ষিত আয় ভাউচার তালিকা ================= */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        
        {/* হেডার ও কাউন্টার ব্যাজ + সার্চ বার (ক্যাপচার ৪৪_২) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg font-bold">
              $
            </span>
            <h2 className="text-sm font-bold text-slate-900">
              সংরক্ষিত আয় ভাউচার তালিকা ({filteredVoucherTableList.length})
            </h2>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
              ডাটাবেজ সিঙ্ক সক্রিয়
            </span>
          </div>

          {/* হেডার সার্চ বার ও শিক্ষার্থী ডাটা পার্জ/ডিলিট বাটন (ক্যাপচার ৪৫_২) */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-72 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                type="text"
                value={tableSearchQuery}
                onChange={(e) => setTableSearchQuery(e.target.value)}
                placeholder="শিক্ষার্থীর আইডি নং বা নাম দিয়ে খুঁজুন..."
                className="w-full pl-8.5 pr-8 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition"
              />
              {tableSearchQuery && (
                <button
                  type="button"
                  onClick={() => setTableSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer p-0.5"
                  title="মুছে ফেলুন"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* ডেডিকেটেড অ্যাডমিনিস্ট্রেটিভ রেড বাটন: [শিক্ষার্থীর তথ্য মুছুন] */}
            <button
              type="button"
              onClick={handleOpenPurgeModal}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
              title="কোর্স সমাপনান্তে এই শিক্ষার্থীর সকল সংরক্ষিত ভাউচার ও লেজার ডাটাবেজ থেকে স্থায়ীভাবে মুছুন"
            >
              <Trash2 size={13} />
              <span>শিক্ষার্থীর তথ্য মুছুন</span>
            </button>
          </div>
        </div>

        {/* ভাউচার টেবিল */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-600 font-bold">
                <th className="py-2.5 px-3">ভাউচার নং</th>
                <th className="py-2.5 px-3">তারিখ</th>
                <th className="py-2.5 px-3">শিক্ষার্থী আইডি ও নাম</th>
                <th className="py-2.5 px-3">কোর্স / বিভাগ</th>
                <th className="py-2.5 px-3">মাধ্যম</th>
                <th className="py-2.5 px-3">আদায়কৃত টাকা</th>
                <th className="py-2.5 px-3 text-center">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVoucherTableList.map((item, index) => (
                <tr key={item.voucherNo || index} className="hover:bg-slate-50/60 transition">
                  <td className="py-2.5 px-3 font-mono">
                    <div className="font-bold text-emerald-800">{item.voucherNo}</div>
                    <div className="text-[10px] text-slate-400">রশিদ: {item.receiptNo || item.billNo || "MR-5296"}</div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-700">{item.date}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-slate-950">{item.studentName}</div>
                    <div className="text-[10px] font-mono text-slate-500">{item.studentId}</div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{item.course || item.courseName || "ডিপ্লোমা ইন ল্যাবরেটরী টেকনোলজি"}</td>
                  <td className="py-2.5 px-3">
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium">
                      {item.method || "নগদ (Cash)"}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">
                    {item.amount || `৳${Number(item.totalPaid || item.totalAmount || item.totalCollected || 10000).toLocaleString()}`}
                  </td>
                  
                  {/* অ্যাকশন বাটনসমূহ (Edit, Print, View) */}
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditVoucher(item)}
                        className="p-1 rounded text-amber-600 hover:bg-amber-50 border border-amber-200 cursor-pointer transition shadow-2xs"
                        title="এডিট / সংশোধন করুন"
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openReceiptPrintWindow(item, false)}
                        className="p-1 rounded text-emerald-700 hover:bg-emerald-50 border border-emerald-200 cursor-pointer transition shadow-2xs"
                        title="ভাউচার প্রিন্ট করুন"
                      >
                        <Printer size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openReceiptPrintWindow(item, true)}
                        className="p-1 rounded text-indigo-600 hover:bg-indigo-50 border border-indigo-200 cursor-pointer transition shadow-2xs"
                        title="পিডিএফ ভিউ / ডাউনলোড"
                      >
                        <FileText size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredVoucherTableList.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    কোনো সংরক্ষিত ভাউচার রেকর্ড পাওয়া যায়নি।
                  </td>
                </tr>
              )}

              {filteredVoucherTableList.length > 0 && (
                <tr className="bg-emerald-50/70 font-bold border-t-2 border-emerald-200 text-slate-800">
                  <td colSpan={5} className="py-2.5 px-3 text-right text-xs">
                    সর্বমোট আদায়কৃত অর্থ ({toBanglaNum(filteredVoucherTableList.length)} টি ভাউচার):
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-emerald-800 text-sm">
                    ৳{totalFilteredVouchersAmount.toLocaleString()}
                  </td>
                  <td></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ডেডিকেটেড বটম এক্সপোর্ট অ্যাকশন বার: [পিডিএফ মোডে সেভ করুন] ও [ভাউচার তালিকা প্রিন্ট করুন] (Capture 44_2) */}
        <div className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs mt-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                সংরক্ষিত আয় ভাউচার তালিকা এক্সপোর্ট
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি, লক্ষ্মীপুর • ভাউচার সংখ্যা: {toBanglaNum(filteredVoucherTableList.length)} টি • সর্বমোট আদায়: ৳{totalFilteredVouchersAmount.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {/* বাটন ১: [পিডিএফ মোডে সেভ করুন (Save as PDF)] */}
            <button
              type="button"
              disabled={isDownloadingSavedVouchersPdf}
              onClick={handleDirectDownloadSavedVouchersPdf}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 disabled:opacity-75 text-white text-xs font-bold rounded-xl shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
              title="প্রিন্টার ডায়ালগ ছাড়াই সরাসরি .pdf ফাইল ডাউনলোড করুন"
            >
              {isDownloadingSavedVouchersPdf ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>পিডিএফ তৈরি ও ডাউনলোড হচ্ছে...</span>
                </>
              ) : (
                <>
                  <FileDown size={15} />
                  <span>পিডিএফ মোডে সেভ করুন (Save as PDF)</span>
                </>
              )}
            </button>

            {/* বাটন ২: [ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)] */}
            <button
              type="button"
              onClick={handlePrintSavedVouchersTable}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
              title="হাই-কনট্রাস্ট বর্ডার ও জিরো ওয়াটারমার্কে ভাউচার তালিকা সরাসরি প্রিন্ট করুন"
            >
              <Printer size={15} />
              <span>ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
           ভাউচার নির্বাচন ও এডিট মডাল (Edit Voucher Modal)
         ========================================================================= */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Edit size={16} className="text-amber-600" />
                  সংরক্ষিত আয় ভাউচার নির্বাচন ও সংশোধন (Edit Voucher)
                </h3>
                <p className="text-[11px] text-slate-500">তালিকাবদ্ধ যেকোনো ভাউচার নির্বাচন করে ফর্মে লোড ও সংশোধন করুন</p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
              <input
                type="text"
                placeholder="ভাউচার নং বা শিক্ষার্থী আইডি/নাম দিয়ে খুঁজুন..."
                value={searchVoucherQuery}
                onChange={(e) => setSearchVoucherQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs outline-none focus:border-amber-500 focus:bg-white transition"
              />
            </div>

            <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
              {savedVouchers
                .filter((v) => {
                  if (!searchVoucherQuery.trim()) return true;
                  const q = searchVoucherQuery.toLowerCase();
                  return (
                    (v.voucherNo && v.voucherNo.toLowerCase().includes(q)) ||
                    (v.studentId && v.studentId.toLowerCase().includes(q)) ||
                    (v.studentName && v.studentName.toLowerCase().includes(q)) ||
                    (v.billNo && v.billNo.toLowerCase().includes(q))
                  );
                })
                .map((v) => (
                  <div
                    key={v.id || v.voucherNo}
                    className="p-3 bg-slate-50 hover:bg-amber-50/40 rounded-2xl border border-slate-200 hover:border-amber-300 transition flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-800 text-xs">{v.voucherNo}</span>
                        <span className="text-[10px] text-slate-400">• {v.date}</span>
                        <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-sans">
                          {v.method || "নগদ"}
                        </span>
                      </div>
                      <div className="font-bold text-slate-800 text-xs mt-0.5">
                        {v.studentName} ({v.studentId})
                      </div>
                      <div className="text-[11px] text-slate-500">
                        কোর্স: {v.courseName} • আদায়কৃত টাকা: <strong className="text-emerald-700 font-mono font-bold">৳{Number(v.totalPaid || v.totalAmount || 0).toLocaleString()}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleEditVoucher(v)}
                      className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition shrink-0 cursor-pointer shadow-xs"
                    >
                      <Edit size={13} /> ফর্মে লোড ও এডিট
                    </button>
                  </div>
                ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-4 py-1.5 rounded-xl text-xs cursor-pointer transition"
              >
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
           টোস্ট নোটিফিকেশন ব্যানার (Toast Notification)
         ========================================================================= */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-200 text-xs max-w-md">
          <CheckCircle size={16} className="text-emerald-400 shrink-0" />
          <span className="font-medium leading-relaxed">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white ml-2 p-1 shrink-0 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* =========================================================================
           খাতভিত্তিক হিস্ট্রি দেখার পপ-আপ মডাল
         ========================================================================= */}
      {showHistoryModal && targetStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 max-w-4xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800">
              {/* মডাল শীর্ষ হেডার (ডুপ্লিকেট প্রিন্ট বাটন সম্পূর্ণ অপসারিত) */}
              <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                    <UserCheck size={18} className="text-indigo-600 dark:text-indigo-400" />
                    <span>খাতভিত্তিক জমার হিস্ট্রি ও শিক্ষার্থী লেজার</span>
                    <span className="text-[10.5px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                      লাইভ ডাটাবেজ সিঙ্ক
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    আইডি এন্ট্রি করে শুরু থেকে শেষ পর্যন্ত প্রতিটি রিকারিং খাতের টাকা জমার আলাদা লেজার ও অডিট স্টেটমেন্ট দেখুন
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHistoryModal(false)}
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition"
                    title="মডাল বন্ধ করুন"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* লেজার প্রিন্ট ও পিডিএফ কন্টেইনার (useRef রেফারেন্সযুক্ত) */}
              <div
                ref={ledgerPrintRef}
                className="space-y-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 text-slate-900 shadow-xs"
                style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hind Siliguri", "Noto Sans Bengali", sans-serif' }}
              >
                {/* অফিশিয়াল লেটারহেড হেডার */}
                <div className="text-center border-b-2 border-indigo-950 pb-3 mb-2">
                  <h2 className="text-lg sm:text-xl font-black text-indigo-950 tracking-tight">
                    ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)
                  </h2>
                  <div className="text-xs font-bold text-indigo-700 tracking-wide mt-0.5">
                    BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5 font-medium">
                    বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ ও নার্সিং কাউন্সিল অনুমোদিত • লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ | ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮
                  </div>
                  <div className="inline-block bg-indigo-950 text-white font-bold text-xs px-4 py-1 rounded-full mt-2 shadow-xs">
                    খাতভিত্তিক জমার হিস্ট্রি ও শিক্ষার্থী লেজার স্টেটমেন্ট
                  </div>
                </div>

                {/* ডাইনামিক হেডার ইনফো বার (তারিখ, আইডি ইনপুট ও অটো-পপুলেটেড তথ্য) */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-3 text-slate-900">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                    {/* ১. লেজার প্রিন্টের তারিখ (ডিফল্ট বর্তমান তারিখ, পরিবর্তনযোগ্য) */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                        <Calendar size={12} className="text-indigo-600" />
                        <span>লেজার প্রিন্টের তারিখ</span>
                      </label>
                      <input
                        type="date"
                        value={modalPrintDate}
                        onChange={(e) => setModalPrintDate(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 font-mono font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-2xs"
                      />
                    </div>

                    {/* ২. শিক্ষার্থীর আইডি নং (ইনপুট দিলে তাৎক্ষণিক পুরো মডাল আপডেট হবে) */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                        <Search size={12} className="text-indigo-600" />
                        <span>শিক্ষার্থীর আইডি নং</span>
                      </label>
                      <input
                        type="text"
                        value={modalStudentId}
                        onChange={(e) => {
                          setModalStudentId(e.target.value);
                          if (isLedgerBlank && e.target.value.trim()) {
                            setIsLedgerBlank(false);
                          }
                        }}
                        placeholder="আইডি (যেমন: STU-26-D001)"
                        className="w-full bg-white border border-indigo-300 rounded-xl px-2.5 py-1.5 font-mono font-bold text-indigo-700 outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs placeholder:text-slate-400 placeholder:font-normal"
                      />
                    </div>

                    {/* ৩. কোর্সের নাম (স্বয়ংক্রিয় পপুলেট) */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-600 mb-1">
                        কোর্সের নাম
                      </label>
                      <div className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 font-bold text-slate-800 truncate shadow-2xs">
                        {targetStudent.course || "—"}
                      </div>
                    </div>

                    {/* ৪. বর্ষ / সেমিস্টার (স্বয়ংক্রিয় পপুলেট) */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-600 mb-1">
                        বর্ষ / সেমিস্টার
                      </label>
                      <div className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 font-bold text-slate-800 truncate shadow-2xs">
                        {targetStudent.yearSemester || `${toBanglaNum(targetStudent.currentYear || 1)}ম বর্ষ / ${toBanglaNum(targetStudent.currentSemester || 1)}ম সেমিস্টার`}
                      </div>
                    </div>

                    {/* ৫. রেজিস্ট্রেশন নম্বর (স্বয়ংক্রিয় পপুলেট) */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-600 mb-1">
                        রেজিস্ট্রেশন নম্বর
                      </label>
                      <div className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 font-mono font-bold text-slate-800 truncate shadow-2xs">
                        {targetStudent.regNo || "—"}
                      </div>
                    </div>
                  </div>

                  {/* শিক্ষার্থীর নাম, ব্যাচ, অ্যাকশন বাটন ও সর্বমোট চুক্তি ফি স্ট্রিপ (Capture 57_4 & 62) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-slate-500 font-semibold">শিক্ষার্থীর নাম:</span>
                      <span className="font-bold text-slate-900 bg-indigo-50 text-indigo-800 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                        {targetStudent.name || "—"}
                      </span>
                      {targetStudent.batch && targetStudent.batch !== "—" && (
                        <span className="text-slate-500 text-[11px]">
                          (ব্যাচ: <strong className="text-slate-700">{targetStudent.batch}</strong>)
                        </span>
                      )}

                      {/* বাটন ১: [✕ সার্চ মুছুন] (Capture 57_4 & 62) */}
                      <button
                        type="button"
                        onClick={handleQuickClearStudentSearch}
                        className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                        title="শিক্ষার্থী অনুসন্ধান মুছুন ও লেজার শূন্য করুন (পাসওয়ার্ড ছাড়া)"
                      >
                        <X size={12} className="text-slate-500" />
                        <span>সার্চ মুছুন</span>
                      </button>

                      {/* বাটন ২: [🔒 🗑️ তথ্য মুছুন (লক রিসেট)] (Capture 57_4 & 62) */}
                      <button
                        type="button"
                        onClick={openLedgerSecurityResetModal}
                        className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                        title="পাসওয়ার্ড-সুরক্ষিত ডাটা রিসেট বা লেজার ক্লিয়ার (Capture 57_4 & 62)"
                      >
                        <Lock size={12} className="text-rose-600" />
                        <Trash2 size={12} className="text-rose-600" />
                        <span>তথ্য মুছুন (লক রিসেট)</span>
                      </button>
                    </div>

                    <div className="text-[11px] text-slate-500">
                      সর্বমোট চুক্তি ফি (৪ বছর): <strong className="text-emerald-700 font-mono text-xs font-bold">৳{toBanglaNum((targetStudent.totalContractFee || 0).toLocaleString())}</strong>
                    </div>
                  </div>
                </div>

                {/* ৪ খাতের মোট সামারি কার্ডস */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-indigo-50/80 border border-indigo-200 p-3 rounded-2xl">
                    <div className="text-[11px] font-bold text-indigo-700">৪ খাতের মোট চুক্তি কোটা</div>
                    <div className="text-xl font-bold font-mono text-indigo-950 mt-0.5">
                      ৳{toBanglaNum(modalOverallContract.toLocaleString())}
                    </div>
                  </div>
                  <div className="bg-emerald-50/80 border border-emerald-200 p-3 rounded-2xl">
                    <div className="text-[11px] font-bold text-emerald-700">এ যাবৎ সর্বমোট আদায়কৃত</div>
                    <div className="text-xl font-bold font-mono text-emerald-950 mt-0.5">
                      ৳{toBanglaNum(modalOverallCollected.toLocaleString())}
                    </div>
                  </div>
                  <div className={`p-3 rounded-2xl border ${
                    modalOverallDue > 0
                      ? "bg-rose-50/80 border-rose-200 text-rose-950"
                      : "bg-teal-50/80 border-teal-200 text-teal-950"
                  }`}>
                    <div className="text-[11px] font-bold text-rose-700">অবশিষ্ট সর্বমোট বকেয়া</div>
                    <div className="text-xl font-bold font-mono mt-0.5">
                      ৳{toBanglaNum(modalOverallDue.toLocaleString())}
                    </div>
                  </div>
                </div>

                {/* ৪টি রিকারিং খাতের তালিকা (মাসিক বেতন, উন্নয়ন ফি, প্রেক্টিকেল ফি, হোস্টেল ফি) */}
                <div className="space-y-3.5">
                  {modalSectorLedgers.map((sec, idx) => (
                    <div key={sec.sectorName} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                      {/* খাত হেডার ও ৩টি সংখ্যা */}
                      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-200 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                          <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                            {toBanglaNum(idx + 1)}. {sec.sectorName}
                          </h4>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="bg-slate-200/80 text-slate-700 px-2.5 py-0.5 rounded-lg font-mono">
                            কোটা (৪ বছর): <strong>৳{toBanglaNum(sec.contractAmount.toLocaleString())}</strong>
                          </span>
                          <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-lg font-mono font-bold">
                            আদায়: ৳{toBanglaNum(sec.totalCollected.toLocaleString())}
                          </span>
                          {(sec.totalWaiver || 0) > 0 && (
                            <span className="bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-lg font-mono font-bold border border-amber-300 flex items-center gap-1 shadow-2xs">
                              <Tag size={11} className="text-amber-700 shrink-0" />
                              মওকুফ: ৳{toBanglaNum((sec.totalWaiver || 0).toLocaleString())}
                            </span>
                          )}
                          <span className={`px-2.5 py-0.5 rounded-lg font-mono font-bold ${
                            sec.remainingDue > 0
                              ? "bg-rose-100 text-rose-800"
                              : "bg-teal-100 text-teal-800"
                          }`}>
                            বকেয়া: ৳{toBanglaNum(sec.remainingDue.toLocaleString())}
                          </span>
                        </div>
                      </div>

                      {/* খাতভিত্তিক আইটেমাইজড টেবিল */}
                      {sec.records.length === 0 ? (
                        <div className="text-center py-3 bg-white rounded-xl border border-slate-200/60 text-slate-400 italic text-xs">
                          এই খাতে এখনও কোনো টাকা জমা হয়নি।
                        </div>
                      ) : (
                        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-100/80 text-slate-600 border-b border-slate-200">
                              <tr>
                                <th className="py-2 px-3">ভাউচার নং</th>
                                <th className="py-2 px-3">জমার তারিখ</th>
                                <th className="py-2 px-3">মাসের সংখ্যা / বিবরণ</th>
                                <th className="py-2 px-3 text-right">আদায়কৃত টাকা</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {sec.records.map((rec, rIdx) => (
                                <tr key={rIdx} className="hover:bg-slate-50">
                                  <td className="py-2 px-3 font-mono font-bold text-indigo-600">
                                    {rec.voucherNo}
                                  </td>
                                  <td className="py-2 px-3 font-mono text-slate-600">
                                    {formatToBanglaDate(rec.date)}
                                  </td>
                                  <td className="py-2 px-3 text-slate-700">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span>{rec.description}</span>
                                      {Number(rec.waiver) > 0 && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs">
                                          <Tag size={10} className="text-amber-700 shrink-0" />
                                          আর্থিক মওকুফ: ৳{toBanglaNum(Number(rec.waiver).toLocaleString())}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                    ৳{toBanglaNum(rec.amount.toLocaleString())}
                                  </td>
                                </tr>
                              ))}
                              <tr className="bg-slate-50/80 font-bold border-t border-slate-200">
                                <td colSpan={3} className="py-2 px-3 text-right text-slate-600">
                                  {sec.sectorName} খাতে সর্বমোট আদায়কৃত:
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-emerald-600">
                                  ৳{toBanglaNum(sec.totalCollected.toLocaleString())}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* অফিশিয়াল স্বাক্ষর ও প্রত্যয়ন সেকশন */}
                <div className="pt-6 border-t border-slate-200 mt-4 space-y-4">
                  <div className="grid grid-cols-4 gap-4 text-center text-xs">
                    <div className="border-t border-dashed border-slate-500 pt-1 font-bold text-slate-700">
                      শিক্ষার্থী / অভিভাবক
                    </div>
                    <div className="border-t border-dashed border-slate-500 pt-1 font-bold text-slate-700">
                      আদায়কারী / ক্যাশিয়ার
                    </div>
                    <div className="border-t border-dashed border-slate-500 pt-1 font-bold text-slate-700">
                      হিসাবরক্ষণ কর্মকর্তা
                    </div>
                    <div className="border-t border-dashed border-slate-500 pt-1 font-bold text-slate-700">
                      অধ্যক্ষ / পরিচালক
                    </div>
                  </div>
                  <div className="text-center text-[10px] text-slate-400">
                    এটি ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT) হিসাব শাখার স্বয়ংক্রিয় কম্পিউটারাইজড শিক্ষার্থী লেজার কপি।
                  </div>
                </div>
              </div>

              {/* মডাল ফুটার (২টি কার্যকর বাটন: 'পিডিএফ মোডে সেভ করুন' এবং 'প্রিন্ট লেজার হিস্ট্রি') */}
              <div className="flex flex-wrap justify-between items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  শিক্ষার্থী: <strong className="text-slate-800 dark:text-slate-200">{targetStudent.name}</strong> • আইডি: <span className="font-mono">{targetStudent.id}</span> • মোট চুক্তি ফি: <strong>৳{toBanglaNum((parseSafeNumber(targetStudent.totalContractFee) || 0).toLocaleString())}</strong>
                </span>
                <div className="flex items-center gap-2">
                  {/* বাটন ১: পিডিএফ মোডে সেভ করুন */}
                  <button
                    type="button"
                    onClick={() => handleExportLedgerAsPdf(targetStudent)}
                    disabled={isGeneratingPdf}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    title="সরাসরি ক্লায়েন্ট-সাইড পিডিএফ ফাইল ডাউনলোড করুন"
                  >
                    {isGeneratingPdf ? <RefreshCw size={14} className="animate-spin" /> : <FileDown size={14} />}
                    <span>{isGeneratingPdf ? "পিডিএফ প্রস্তুত হচ্ছে..." : "পিডিএফ মোডে সেভ করুন"}</span>
                  </button>

                  {/* বাটন ২: প্রিন্ট লেজার হিস্ট্রি */}
                  <button
                    type="button"
                    onClick={() => handlePrintSectorLedgerHistory(targetStudent, modalPrintDate, false)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer"
                    title="সরাসরি প্রিন্টার উইন্ডো চালু করে প্রিন্ট করুন"
                  >
                    <Printer size={14} />
                    <span>প্রিন্ট লেজার হিস্ট্রি</span>
                  </button>

                  {/* বন্ধ করার বাটন */}
                  <button
                    type="button"
                    onClick={() => setShowHistoryModal(false)}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer transition shadow-xs"
                  >
                    বন্ধ করুন
                  </button>
                </div>
              </div>
            </div>
          </div>
      )}

      {/* ================= অ্যাডমিন সিকিউরিটি লক - শিক্ষার্থী লেজার তথ্য মুছুন / রিসেট ইঞ্জিন (Capture 57_4 & 62) ================= */}
      {isLedgerResetModalOpen && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto">
            {/* Modal Header */}
            <div className="bg-slate-800/90 px-5 py-3.5 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-950/80 text-rose-400 border border-rose-800/80 flex items-center justify-center">
                  <Lock size={16} />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <span>অ্যাডমিন সিকিউরিটি লক - তথ্য মুছুন / রিসেট ইঞ্জিন</span>
                    <span className="text-[10px] bg-rose-900/60 text-rose-300 border border-rose-700/60 px-1.5 py-0.2 rounded font-mono">
                      Capture 62
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    মাস্টার অ্যাডমিন অথেন্টিকেশন ও শিক্ষার্থী লেজার নিরাপত্তা নিশ্চিতকরণ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLedgerResetModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
                title="বন্ধ করুন"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-4 text-xs">
              {/* PIN Input Section */}
              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                <label className="block text-xs font-bold text-slate-200">
                  মাস্টার অ্যাডমিন পিন কোড দিন <span className="text-rose-400">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showLedgerPinPassword ? "text" : "password"}
                      autoFocus
                      placeholder="বর্তমান অ্যাডমিন পাসওয়ার্ড লিখুন"
                      value={ledgerSecurityPin}
                      onChange={(e) => {
                        setLedgerSecurityPin(e.target.value);
                        if (ledgerPinError) setLedgerPinError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleVerifyLedgerPinOnly(e);
                        }
                      }}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 text-white font-mono font-bold text-xs rounded-xl px-3.5 py-2.5 outline-none transition"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyLedgerPinOnly}
                    className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <Check size={14} />
                    <span>{isLedgerPinVerified ? "যাচাইকৃত ✓" : "ভেরিফাই করুন"}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1 text-slate-300 font-mono">
                    🔑 অ্যাডমিন কনসোলে নির্ধারিত পাসওয়ার্ড ব্যবহার করুন
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLedgerPinPassword(!showLedgerPinPassword)}
                    className="text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    {showLedgerPinPassword ? "লুকান" : "দেখুন"}
                  </button>
                </div>

                {ledgerPinError && (
                  <div className="p-2 rounded-lg bg-rose-950/80 border border-rose-700 text-rose-300 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
                    <AlertTriangle size={13} className="shrink-0 text-rose-400" />
                    <span>{ledgerPinError}</span>
                  </div>
                )}

                {isLedgerPinVerified && (
                  <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-600 text-emerald-300 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
                    <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                    <span>মাস্টার অ্যাডমিন অনুমোদন সম্পন্ন! নিচের যে কোনো একটি অপশন প্রয়োগ করুন:</span>
                  </div>
                )}
              </div>

              {/* Action Options A & B */}
              <div className="space-y-3">
                {/* Option A */}
                <div className="p-3.5 rounded-xl border border-slate-700 bg-slate-800/40 hover:border-slate-600 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-white text-xs flex items-center gap-1.5">
                      <RotateCcw size={14} className="text-sky-400" />
                      <span>অপশন ক: সার্চ ও লেজার ভিউ ক্লিয়ার (Reset to Blank Ledger View)</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      সক্রিয় শিক্ষার্থী সার্চ কোয়েরি ({modalStudentId ? `"${modalStudentId}"` : "কোনো সার্চ নেই"}) খালি করে লেজার স্টেটমেন্টকে পরিষ্কার ব্ল্যাঙ্ক স্টেটে নিয়ে আসুন।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExecuteLedgerOptionA}
                    className="w-full sm:w-auto px-4 py-2 bg-sky-700 hover:bg-sky-600 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                  >
                    <RotateCcw size={13} />
                    <span>সার্চ মুছুন</span>
                  </button>
                </div>

                {/* Option B */}
                <div className="p-3.5 rounded-xl border-2 border-rose-500/50 bg-rose-950/20 hover:border-rose-400 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-rose-300 text-xs flex items-center gap-1.5">
                      <Trash2 size={14} className="text-rose-400" />
                      <span>অপশন খ: টেস্ট জমার ডাটা মুছে ০ রিসেট (Capture 62 State)</span>
                    </div>
                    <p className="text-[11px] text-rose-300/80 leading-normal">
                      লোকাল ডাটাবেজ থেকে শিক্ষার্থীর টেস্ট ডিপোজিট ও জমার রেকর্ড নিরাপদভাবে মুছে ০ (শূন্য) করুন। চুক্তি ফি ও আদায়কৃত মোট টাকা ৳ ০ হবে। প্রতিষ্ঠান ও কোর্স সেটিংস ১০০% অক্ষত থাকবে।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExecuteLedgerOptionB}
                    className="w-full sm:w-auto px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-sm active:scale-95 whitespace-nowrap"
                  >
                    <Trash2 size={13} />
                    <span>জমা ডাটা মুছুন (০ রিসেট)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                BIMDT Secure Student Ledger Engine
              </span>
              <button
                type="button"
                onClick={() => setIsLedgerResetModalOpen(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                বাতিল করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ক্যাপচার ০৫_৪: সর্বশেষ জমার তারিখ আনলক অ্যাডমিন পাসওয়ার্ড মডাল ================= */}
      {dateUnlockModalRowId !== null && Boolean(studentIdInput && studentIdInput.trim()) && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="date-unlock-modal-title"
        >
          <form
            onSubmit={handleConfirmDateUnlock}
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden text-slate-100"
          >
            <div className="bg-slate-950/90 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-xl">
                  <Lock size={18} />
                </div>
                <div>
                  <h3 id="date-unlock-modal-title" className="text-sm font-black text-white">
                    সর্বশেষ জমার তারিখ আনলক করুন
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    ঐতিহাসিক তারিখ ম্যানুয়ালি পরিবর্তনের জন্য অ্যাডমিন পাসওয়ার্ড দিন
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDateUnlockModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
                title="বন্ধ করুন"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1.5">
                  অ্যাডমিন পাসওয়ার্ড <span className="text-rose-400">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showDateUnlockPassword ? "text" : "password"}
                    autoFocus
                    placeholder="অ্যাডমিন পাসওয়ার্ড লিখুন"
                    value={dateUnlockPassword}
                    onChange={(e) => {
                      setDateUnlockPassword(e.target.value);
                      if (dateUnlockError) setDateUnlockError("");
                    }}
                    className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white font-mono font-bold text-sm rounded-xl px-3.5 py-2.5 pr-10 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowDateUnlockPassword((prev) => !prev)}
                    className="absolute right-2.5 p-1 text-slate-400 hover:text-white cursor-pointer"
                    title={showDateUnlockPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  >
                    {showDateUnlockPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {dateUnlockError && (
                <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle size={14} className="shrink-0 text-rose-400" />
                  <span>{dateUnlockError}</span>
                </div>
              )}

              <p className="text-[11px] text-slate-400 leading-relaxed">
                আনলক করার পর আপনি <strong className="text-slate-200">১ম মাসের জমার তারিখ</strong> ও <strong className="text-slate-200">সর্বশেষ জমার তারিখ</strong>-এর মধ্যে পরিবর্তন করতে পারবেন এবং ম্যানুয়াল তারিখ দিলে <strong className="text-emerald-300">মোট মাস</strong> ও <strong className="text-emerald-300">চলতি বকেয়া টাকা</strong> তাৎক্ষণিকভাবে পুনর্গণনা হবে।
              </p>
            </div>

            <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeDateUnlockModal}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
              >
                <Unlock size={13} />
                <span>আনলক করুন</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= ক্যাপচার ৪৫_২: শিক্ষার্থী তথ্য পার্জ/মুছে ফেলার কনফার্মেশন মডাল ================= */}
      {showPurgeModal && purgeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-rose-200 overflow-hidden">
            {/* মডাল হেডার */}
            <div className="bg-rose-50 px-6 py-4 border-b border-rose-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-rose-100 text-rose-600 rounded-xl">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-rose-950">শিক্ষার্থীর তথ্য পার্জ / ডিলিট নিশ্চিতকরণ</h3>
                  <p className="text-[11px] text-rose-700">কোর্স সমাপনান্তে ডাটাবেজ থেকে স্থায়ীভাবে অপসারণ</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPurgeModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* মডাল বডি */}
            <div className="p-6 space-y-4 text-xs">
              <p className="text-slate-700 leading-relaxed font-medium">
                আপনি কি নিশ্চিতভাবে এই শিক্ষার্থীর (<strong className="text-slate-950">{purgeTarget.name}</strong> ও আইডি: <strong className="text-slate-950 font-mono">{purgeTarget.id}</strong>) সকল সংরক্ষিত আয় ভাউচার ও লেজার ডাটাবেজ থেকে স্থায়ীভাবে মুছে ফেলতে চান?
              </p>

              {/* টার্গেট স্টুডেন্ট কার্ড */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-[11px]">শিক্ষার্থীর নাম:</span>
                  <span className="font-bold text-slate-900 text-xs">{purgeTarget.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-[11px]">শিক্ষার্থী আইডি নং:</span>
                  <span className="font-mono font-bold text-emerald-800 text-xs">{purgeTarget.id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-[11px]">সংরক্ষিত মোট ভাউচার:</span>
                  <span className="font-bold text-rose-600 font-mono text-xs">{toBanglaNum(purgeTarget.count)} টি</span>
                </div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-start gap-2">
                <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>সতর্কতা:</strong> স্থায়ীভাবে মুছে ফেলার পর উক্ত শিক্ষার্থীর সকল ফি আদায় ভাউচার ও লেজার রেকর্ড মুছে যাবে এবং এটি ফিরিয়ে আনা যাবে না।
                </span>
              </div>
            </div>

            {/* মডাল ফুটার */}
            <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowPurgeModal(false)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={handleConfirmPurgeStudent}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-sm flex items-center gap-1.5 transition cursor-pointer active:scale-95"
              >
                <Trash2 size={13} />
                <span>হ্যাঁ, স্থায়ীভাবে মুছে ফেলুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ইউনিভার্সাল ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল (Capture 27_4) */}
      <ModuleRecycleBinModal
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        moduleKey="fee_collection"
        moduleTitle="ফি কালেকশন"
        onRestore={handleRestoreFeeVoucher}
      />
    </div>
  );
}

// নাম ও কম্পোনেন্ট কম্প্যাটিবিলিটি এক্সপোর্ট
export { StudentFeeAndClearanceModule as StudentFeeCollectionModule };
export { StudentFeeAndClearanceModule as StudentFeeCollectionSystem };
