import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Search,
  Plus,
  Trash2,
  Printer,
  Download,
  Save,
  Edit3,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  CreditCard,
  User,
  BookOpen,
  Layers,
  ArrowUpRight,
  Hash,
  Clock,
  Check,
  X,
  RefreshCw,
  Building2,
  ChevronDown,
  Edit,
  FileDown,
  Tag
} from "lucide-react";
import {
  generatePrintWatermarkCSS
} from "../../utils/printWatermark";
import { getDynamicInstituteSettings } from "../../utils/instituteSettings";
import { getStoredPrincipalProfile } from "../../utils/principalProfile";
import { formatToBanglaDate, formatDDMMYYYY, formatStrictDDMMYYYY, toISODateString, hasPreviousPaymentForSector, hasSectorPaymentHistory, getSectorLastPaidDate } from "./StudentFeeCollectionModule";

// =========================================================================
// টাইপ ও ইন্টারফেসসমূহ
// =========================================================================

export type FeeCategoryType = "TYPE_A_RECURRING" | "TYPE_B_FIXED";

export interface StudentProfile {
  id: string;
  studentId: string;
  nameBn: string;
  nameEn?: string;
  courseName: string;
  yearSemester: string;
  batchNo: string;
  regNo: string;
  totalContractFee: number; // ৪ বছরের সর্বমোট চুক্তিভিত্তিক ফি
  admissionDate?: string;
  phone?: string;
  photo?: string;
}

export interface FeeRowItem {
  id: string | number;
  categoryType: FeeCategoryType;
  sectorName: string;
  // টাইপ-এ এর ফিল্ডসমূহ (মাসিক রিকারিং)
  dateType?: "admission" | "lastPaid";
  lastPaidDate: string;    // সর্বশেষ জমার তারিখ (পূর্ববর্তী ভাউচার থেকে স্বয়ংক্রিয়)
  currentPaidDate: string; // বর্তমান জমার তারিখ (ডিফল্ট: আজকের তারিখ)
  monthCount: number;      // মোট মাস (দিন বাদে স্বয়ংক্রিয় সূত্র)
  monthlyFee: number;      // প্রতি মাসের ফি (চুক্তি ফি ÷ ৪৮ মাস)
  currentDue: number;      // চলতি বকেয়া টাকা (মাস × প্রতি মাসের ফি)
  amountPaid: number;      // আদায়কৃত টাকা (ম্যানুয়াল টাইপ)
  waiver?: number;         // আর্থিক মওকুফ (Financial Waiver)
  // টাইপ-বি এর ফিল্ডসমূহ (এককালীন ফিক্সড)
  description?: string;    // সংক্ষিপ্ত বিবরণ বা নোট
}

export interface SavedFeeVoucher {
  id: string | number;
  voucherNo: string;
  billNo: string;
  method: string;
  date: string;
  time: string;
  studentId: string;
  studentName: string;
  courseName: string;
  yearSemester: string;
  batchNo: string;
  regNo: string;
  totalContractFee: number;
  previousDue: number;
  rows: FeeRowItem[];
  totalFixedPaid: number;
  totalRecurringPaid: number;
  totalCollected: number;
  netClosingDue: number;
  createdAt: string;
}

// ডিফল্ট ক্যাটাগরি তালিকা
export const RECURRING_SECTOR_OPTIONS = [
  "মাসিক বেতন",
  "উন্নয়ন ফি",
  "প্রেক্টিক্যাল ফি",
  "হোস্টেল ফি"
];

export const FIXED_SECTOR_OPTIONS = [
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

// ডিফল্ট শিক্ষার্থী ডাটাবেজ (নো ডামি ডাটা)
const DEFAULT_STUDENTS: StudentProfile[] = [];

// বাংলা সংখ্যা কনভার্টার
export const toBnNum = (n: number | string): string => {
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(n).replace(/\d/g, (d) => bnDigits[Number(d)] || d);
};

// কথায় প্রকাশ (টাকা)
export const convertNumberToBnWords = (num: number): string => {
  if (num === 0) return "শূন্য টাকা মাত্র";
  if (!num || isNaN(num)) return "শূন্য টাকা";

  const units = ["", "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়", "দশ",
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

// =========================================================================
// মূল কম্পোনেন্ট: DualLogicStudentFeeLedgerModule
// =========================================================================
export default function DualLogicStudentFeeLedgerModule({
  className = "",
  onVoucherSaved
}: {
  className?: string;
  onVoucherSaved?: (voucher: SavedFeeVoucher) => void;
}) {
  // প্রাতিষ্ঠানিক তথ্য (localStorage থেকে)
  const [institution] = useState(() => {
    try {
      const saved = localStorage.getItem("erp_institution_info");
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
      nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
      address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
      emailWebsite: "info@bimdt.edu.bd | www.bimdt.edu.bd",
      logo: ""
    };
  });

  // আজকের তারিখ ও সময়
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const currentTimeStr = useMemo(() => {
    const d = new Date();
    return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  }, []);

  // নোটিফিকেশন স্টেট
  const [toastMessage, setToastMessage] = useState<string>("");
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  // =========================================================================
  // ১. শিক্ষার্থী ডাটাবেজ ও সার্চেবল লোডার
  // =========================================================================
  const [allStudents, setAllStudents] = useState<StudentProfile[]>(() => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true"
      ) {
        return [];
      }
      const mergedMap: Record<string, StudentProfile> = {};

      // bimdt_complete_admission_db থেকে
      const savedAdmission = localStorage.getItem("bimdt_complete_admission_db");
      if (savedAdmission) {
        const parsed = JSON.parse(savedAdmission);
        if (Array.isArray(parsed)) {
          parsed.forEach((stu: any) => {
            const sid = (stu.studentId || stu.id || "").toString().trim().toUpperCase();
            if (sid) {
              mergedMap[sid] = {
                id: sid,
                studentId: sid,
                nameBn: stu.nameBn || stu.nameEn || "শিক্ষার্থী",
                nameEn: stu.nameEn || "",
                courseName: stu.course || stu.courseName || "ডিপ্লোমা কোর্স",
                yearSemester: stu.semester || stu.sessionYear || "১ম বর্ষ",
                batchNo: stu.batchNo || "১৬তম",
                regNo: stu.regNo || `REG-${sid}`,
                totalContractFee: Number(stu.totalContractFee) || 120000,
                admissionDate: stu.admissionDate || "2026-01-01",
                phone: stu.phone || ""
              };
            }
          });
        }
      }

      // erp_students_list থেকে
      const savedErp = localStorage.getItem("erp_students_list");
      if (savedErp) {
        const parsed = JSON.parse(savedErp);
        if (Array.isArray(parsed)) {
          parsed.forEach((stu: any) => {
            const sid = (stu.id || stu.studentId || "").toString().trim().toUpperCase();
            if (sid && !mergedMap[sid]) {
              mergedMap[sid] = {
                id: sid,
                studentId: sid,
                nameBn: stu.nameBn || stu.nameEn || "শিক্ষার্থী",
                nameEn: stu.nameEn || "",
                courseName: stu.courseName || "মেডিকেল টেকনোলজি",
                yearSemester: stu.batch || "১ম বর্ষ",
                batchNo: stu.batch || "১৬তম",
                regNo: stu.regNo || `REG-${sid}`,
                totalContractFee: 144000,
                admissionDate: stu.admissionDate || "2026-01-01",
                phone: stu.studentPhone || ""
              };
            }
          });
        }
      }

      // অন্যান্য শিক্ষার্থী স্টোরেজ কি থেকে রিড
      const extraKeys = ['bimdt_student_profiles', 'admitted_students', 'bimdt_admitted_students', 'students_database', 'bimdt_student_records', 'students', 'bimdt_student_accounts_db'];
      extraKeys.forEach((k) => {
        const raw = localStorage.getItem(k);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              parsed.forEach((stu: any) => {
                const sid = (stu.studentId || stu.id || stu.roll || "").toString().trim().toUpperCase();
                if (sid && !mergedMap[sid]) {
                  mergedMap[sid] = {
                    id: sid,
                    studentId: sid,
                    nameBn: stu.studentName || stu.name || stu.nameBangla || stu.nameBn || "শিক্ষার্থী",
                    nameEn: stu.nameEn || "",
                    courseName: stu.courseName || stu.course || "ডিপ্লোমা ইন ল্যাবরেটরী টেকনোলজি",
                    yearSemester: stu.academicYear || stu.session || stu.yearSemester || stu.semester || "১ম বর্ষ",
                    batchNo: stu.batchNo || stu.batch || "১৬তম",
                    regNo: stu.regNo || stu.registrationNo || `REG-${sid}`,
                    totalContractFee: Number(stu.totalFee || stu.totalContractFee || stu.contractAmount || stu.fourYearContractFee || 344000),
                    admissionDate: stu.lastPaidDate || stu.admissionDate || "2026-01-01",
                    phone: stu.phone || stu.studentPhone || ""
                  };
                }
              });
            }
          } catch {}
        }
      });

      return Object.values(mergedMap);
    } catch {
      return [];
    }
  });

  // রিকারিং লেজার শেষ বকেয়া ম্যাপ (studentId -> closingDue)
  const [ledgerBalances, setLedgerBalances] = useState<Record<string, number>>(() => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true"
      ) {
        return {};
      }
      const saved = localStorage.getItem("bimdt_student_ledger_balances");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // রিকারিং লেজার শেষ পরিশোধ তারিখ ম্যাপ (studentId -> lastPaidDate)
  const [ledgerLastPaidDates, setLedgerLastPaidDates] = useState<Record<string, string>>(() => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true"
      ) {
        return {};
      }
      const saved = localStorage.getItem("bimdt_student_ledger_dates");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // =========================================================================
  // ২. ফরম ফিল্ড স্টেট
  // =========================================================================
  const generateVoucherNo = () => `VOC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const [voucherNo, setVoucherNo] = useState<string>(() => generateVoucherNo());
  const [billNo, setBillNo] = useState<string>("MR-2026-801");
  const [paymentMethod, setPaymentMethod] = useState<string>("নগদ (Cash)");
  const [depositDate, setDepositDate] = useState<string>(todayStr);
  const [depositTime, setDepositTime] = useState<string>(currentTimeStr);

  // শিক্ষার্থী ফিল্ডস
  const [searchStudentInput, setSearchStudentInput] = useState<string>("");
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
    return allStudents[0]?.id || "";
  });
  const [studentName, setStudentName] = useState<string>(() => {
    return allStudents[0]?.nameBn || "";
  });
  const [courseName, setCourseName] = useState<string>(() => {
    return allStudents[0]?.courseName || "";
  });
  const [yearSemester, setYearSemester] = useState<string>(() => {
    return allStudents[0]?.yearSemester || "";
  });
  const [batchNo, setBatchNo] = useState<string>(() => {
    return allStudents[0]?.batchNo || "";
  });
  const [regNo, setRegNo] = useState<string>(() => {
    return allStudents[0]?.regNo || "";
  });
  const [totalContractFee, setTotalContractFee] = useState<number>(() => {
    return allStudents[0]?.totalContractFee || 0;
  });
  const [previousDue, setPreviousDue] = useState<number>(0);
  const [studentAdmissionDate, setStudentAdmissionDate] = useState<string>(() => {
    return allStudents[0]?.admissionDate || todayStr;
  });

  // এডিটিং স্টেট
  const [editingVoucherId, setEditingVoucherId] = useState<string | number | null>(null);

  // =========================================================================
  // ৩. খাতের ডায়নামিক রো স্টেট (Multi-Entry)
  // =========================================================================
  // মাসের ব্যবধান গণনার বিশুদ্ধ সূত্র: (বর্তমান_বছর - পূর্বের_বছর) * ১২ + (বর্তমান_মাস - পূর্বের_মাস) (দিন বাদে)
  const calculateMonthDiff = (lastDateStr: string, currDateStr: string): number => {
    try {
      if (!lastDateStr || !currDateStr) return 1;
      const last = new Date(lastDateStr);
      const curr = new Date(currDateStr);
      if (isNaN(last.getTime()) || isNaN(curr.getTime())) return 1;

      const yDiff = curr.getFullYear() - last.getFullYear();
      const mDiff = curr.getMonth() - last.getMonth();
      const totalMonths = yDiff * 12 + mDiff;
      return totalMonths <= 0 ? 1 : totalMonths;
    } catch {
      return 1;
    }
  };

  // ডিফল্ট ইনিশিয়াল রো তৈরি
  const createDefaultRows = (contractFee: number, lastDate: string, currDate: string): FeeRowItem[] => {
    const monthlyAmt = Math.round(contractFee / 48) || 3000;
    const months = calculateMonthDiff(lastDate, currDate);
    return [
      {
        id: "ROW-1",
        categoryType: "TYPE_A_RECURRING",
        sectorName: "মাসিক বেতন",
        lastPaidDate: lastDate,
        currentPaidDate: currDate,
        monthCount: months,
        monthlyFee: monthlyAmt,
        currentDue: months * monthlyAmt,
        amountPaid: monthlyAmt * months,
        description: "নিয়মিত মাসিক বেতন ফি"
      }
    ];
  };

  const [feeRows, setFeeRows] = useState<FeeRowItem[]>(() =>
    createDefaultRows(144000, "2026-05-15", todayStr)
  );

  // শিক্ষার্থী সিলেক্ট বা আইডি পরিবর্তনের ইফেক্ট
  const handleSelectStudent = (stu: StudentProfile) => {
    setSelectedStudentId(stu.studentId);
    setSearchStudentInput(stu.studentId);
    setStudentName(stu.nameBn);
    setCourseName(stu.courseName);
    setYearSemester(stu.yearSemester);
    setBatchNo(stu.batchNo);
    setRegNo(stu.regNo);
    setTotalContractFee(stu.totalContractFee || 144000);
    setStudentAdmissionDate(stu.admissionDate || "2026-01-01");

    // পূর্বের চলমান বর্তমান বকেয়া (রিকারিং লেজার থেকে পূর্বের হিসাবকৃত শেষ বকেয়া)
    const prevClosing = ledgerBalances[stu.studentId] !== undefined ? ledgerBalances[stu.studentId] : 0;
    setPreviousDue(prevClosing);

    // সর্বশেষ জমার তারিখ (পূর্ববর্তী ভাউচার থেকে অথবা ভর্তি তারিখ)
    const lastDate = ledgerLastPaidDates[stu.studentId] || stu.admissionDate || "2026-05-15";

    // রো গুলোর মাসিক রেট আপডেট
    const monthlyAmt = Math.round((stu.totalContractFee || 144000) / 48);
    setFeeRows((prevRows) =>
      prevRows.map((row) => {
        if (row.categoryType === "TYPE_A_RECURRING") {
          const chosenDate = row.dateType === "admission" ? (stu.admissionDate || "2026-01-01") : lastDate;
          const months = calculateMonthDiff(chosenDate, row.currentPaidDate || depositDate);
          const due = months * monthlyAmt;
          return {
            ...row,
            lastPaidDate: chosenDate,
            monthCount: months,
            monthlyFee: monthlyAmt,
            currentDue: due,
            amountPaid: due
          };
        }
        return row;
      })
    );

    setIsDropdownOpen(false);
  };

  // মাউন্ট হলে প্রথম শিক্ষার্থী স্বয়ংক্রিয় লোড
  useEffect(() => {
    if (allStudents.length > 0 && !studentName) {
      handleSelectStudent(allStudents[0]);
    }
  }, [allStudents]);

  // ড্রপডাউন বাইরে ক্লিক করলে বন্ধ করা
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // রো পরিবর্তন হ্যান্ডলার (টাইপ-এ ও টাইপ-বি ডুয়েল লজিক)
  const handleUpdateRow = (id: string | number, field: keyof FeeRowItem, val: any) => {
    setFeeRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;

        const updated = { ...row, [field]: val };

        // যদি ক্যাটাগরি বদলানো হয়
        if (field === "sectorName") {
          const isRecurring = RECURRING_SECTOR_OPTIONS.includes(val);
          if (isRecurring) {
            updated.categoryType = "TYPE_A_RECURRING";
            const lastDate = updated.dateType === "admission"
              ? (studentAdmissionDate || "2026-01-01")
              : (ledgerLastPaidDates[selectedStudentId] || updated.lastPaidDate || "2026-04-15");
            const currDate = updated.currentPaidDate || depositDate;
            const months = calculateMonthDiff(lastDate, currDate);
            const mFee = updated.monthlyFee || Math.round(totalContractFee / 48) || 3000;
            updated.lastPaidDate = lastDate;
            updated.currentPaidDate = currDate;
            updated.monthCount = months;
            updated.monthlyFee = mFee;
            updated.currentDue = months * mFee;
            if (updated.amountPaid === 0 || !updated.amountPaid) {
              updated.amountPaid = months * mFee;
            }
          } else {
            updated.categoryType = "TYPE_B_FIXED";
          }
        }

        // যদি "সর্বশেষ জমার তারিখ" নির্বাচন ড্রপডাউন পরিবর্তন করা হয় (১ম মাসের তারিখ বনাম সর্বশেষ জমার তারিখ)
        if (field === "dateType") {
          const chosen = val as "admission" | "lastPaid";
          updated.dateType = chosen;
          const targetDate = chosen === "admission"
            ? (studentAdmissionDate || "2026-01-01")
            : (ledgerLastPaidDates[selectedStudentId] || "2026-04-15");
          updated.lastPaidDate = targetDate;
          const months = calculateMonthDiff(targetDate, updated.currentPaidDate || depositDate);
          updated.monthCount = months;
          updated.currentDue = months * (updated.monthlyFee || 0);
          if (updated.amountPaid === 0 || !updated.amountPaid) {
            updated.amountPaid = months * (updated.monthlyFee || 0);
          }
        }

        // যদি জমার তারিখ বা মাস পরিবর্তন হয়
        if (field === "currentPaidDate") {
          const months = calculateMonthDiff(updated.lastPaidDate, val);
          updated.monthCount = months;
          updated.currentDue = months * (updated.monthlyFee || 0);
        }

        if (field === "monthCount") {
          const count = Number(val) || 0;
          updated.monthCount = count;
          updated.currentDue = count * (updated.monthlyFee || 0);
        }

        if (field === "monthlyFee") {
          const fee = Number(val) || 0;
          updated.monthlyFee = fee;
          updated.currentDue = (updated.monthCount || 0) * fee;
        }

        if (field === "amountPaid") {
          updated.amountPaid = Number(val) || 0;
        }

        if (field === "waiver") {
          const w = Number(val) || 0;
          updated.waiver = w;
          if (w > 0) {
            updated.amountPaid = 0;
          } else {
            updated.amountPaid = (updated.monthCount || 0) * (updated.monthlyFee || 0);
          }
        }

        return updated;
      })
    );
  };

  // নতুন রো যোগ (+ খাত যোগ)
  const handleAddRow = (type: FeeCategoryType = "TYPE_A_RECURRING") => {
    const newId = `ROW-${Date.now()}`;
    const lastDate = ledgerLastPaidDates[selectedStudentId] || "2026-05-15";
    const currDate = depositDate;
    const months = calculateMonthDiff(lastDate, currDate);
    const mFee = Math.round(totalContractFee / 48) || 3000;

    if (type === "TYPE_A_RECURRING") {
      setFeeRows((prev) => [
        ...prev,
        {
          id: newId,
          categoryType: "TYPE_A_RECURRING",
          sectorName: RECURRING_SECTOR_OPTIONS[0],
          lastPaidDate: lastDate,
          currentPaidDate: currDate,
          monthCount: months,
          monthlyFee: mFee,
          currentDue: months * mFee,
          amountPaid: months * mFee,
          description: ""
        }
      ]);
    } else {
      setFeeRows((prev) => [
        ...prev,
        {
          id: newId,
          categoryType: "TYPE_B_FIXED",
          sectorName: FIXED_SECTOR_OPTIONS[0],
          lastPaidDate: "",
          currentPaidDate: currDate,
          monthCount: 0,
          monthlyFee: 0,
          currentDue: 0,
          amountPaid: 1000,
          description: ""
        }
      ]);
    }
  };

  // রো ডিলিট
  const handleRemoveRow = (id: string | number) => {
    if (feeRows.length === 1) {
      alert("কমপক্ষে একটি খাতের তথ্য থাকা আবশ্যক!");
      return;
    }
    setFeeRows((prev) => prev.filter((r) => r.id !== id));
  };

  // =========================================================================
  // ৪. গাণিতিক সূত্র ও সামগ্রিক লেজার হিসাব (Real-time Calculations)
  // =========================================================================
  // ১. মোট এককালীন / ফিক্সড ফি জমা (টাইপ-বি এর খাতের মোট যোগফল - চুক্তি থেকে বাদ যাবে না)
  const totalFixedPaid = useMemo(() => {
    return feeRows
      .filter((r) => r.categoryType === "TYPE_B_FIXED")
      .reduce((sum, r) => sum + (Number(r.amountPaid) || 0), 0);
  }, [feeRows]);

  // ২. মোট রিকারিং আদায় (টাইপ-এ এর জমা হওয়া মোট টাকা)
  const totalRecurringPaid = useMemo(() => {
    return feeRows
      .filter((r) => r.categoryType === "TYPE_A_RECURRING")
      .reduce((sum, r) => sum + (Number(r.amountPaid) || 0), 0);
  }, [feeRows]);

  // ৩. চলতি রিকারিং বকেয়া দাবি (মোট মাস × প্রতি মাসের ফি এর সমষ্টি)
  const totalRecurringDemand = useMemo(() => {
    return feeRows
      .filter((r) => r.categoryType === "TYPE_A_RECURRING")
      .reduce((sum, r) => sum + (Number(r.currentDue) || 0), 0);
  }, [feeRows]);

  // ৪. সর্বমোট আদায়কৃত টাকা (Cash/Bank Total) = (এককালীন জমা + রিকারিং আদায়)
  const totalCollected = useMemo(() => {
    return totalFixedPaid + totalRecurringPaid;
  }, [totalFixedPaid, totalRecurringPaid]);

  // ৫. বর্তমান বকেয়া (Current Net Due)
  // সূত্র: পূর্বের চলমান বর্তমান বকেয়া + চলতি বকেয়া টাকা - বর্তমান আদায়কৃত টাকা
  const netClosingDue = useMemo(() => {
    return previousDue + totalRecurringDemand - totalRecurringPaid;
  }, [previousDue, totalRecurringDemand, totalRecurringPaid]);

  // =========================================================================
  // ৫. ভাউচার ইতিহাস ও লোকাল স্টোরেজ ডাটাবেজ
  // =========================================================================
  const [voucherHistory, setVoucherHistory] = useState<SavedFeeVoucher[]>(() => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true"
      ) {
        return [];
      }
      const saved =
        localStorage.getItem("erp_modern_income_db") ||
        localStorage.getItem("bimdt_student_fee_vouchers_db") ||
        localStorage.getItem("bimdt_student_ledger_vouchers");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [];
  });

  // ফ্যাক্টরি রিসেট রিয়্যাক্টিভ লিসেনার
  useEffect(() => {
    const handleFactoryReset = () => {
      setVoucherHistory([]);
      setAllStudents([]);
      setLedgerBalances({});
      setLedgerLastPaidDates({});
      setSelectedStudentId("");
      setStudentName("");
      setCourseName("");
      setYearSemester("");
      setBatchNo("");
      setRegNo("");
      setTotalContractFee(0);
      setPreviousDue(0);
      setEditingVoucherId(null);
    };

    window.addEventListener("bunc_clean_factory_reset", handleFactoryReset);
    window.addEventListener("bimdt_db_purged", handleFactoryReset);
    window.addEventListener("bimdt_vouchers_updated", handleFactoryReset);
    window.addEventListener("bunc_erp_complete_reset", handleFactoryReset);
    window.addEventListener("bunc_factory_reset_triggered", handleFactoryReset);
    window.addEventListener("bunc_system_data_wiped", handleFactoryReset);
    window.addEventListener("erp_database_reset", handleFactoryReset);

    return () => {
      window.removeEventListener("bunc_clean_factory_reset", handleFactoryReset);
      window.removeEventListener("bimdt_db_purged", handleFactoryReset);
      window.removeEventListener("bimdt_vouchers_updated", handleFactoryReset);
      window.removeEventListener("bunc_erp_complete_reset", handleFactoryReset);
      window.removeEventListener("bunc_factory_reset_triggered", handleFactoryReset);
      window.removeEventListener("bunc_system_data_wiped", handleFactoryReset);
      window.removeEventListener("erp_database_reset", handleFactoryReset);
    };
  }, []);

  // হিস্ট্রি লোকাল স্টোরেজে সিঙ্ক
  useEffect(() => {
    try {
      localStorage.setItem("erp_modern_income_db", JSON.stringify(voucherHistory));
      localStorage.setItem("bimdt_student_fee_vouchers_db", JSON.stringify(voucherHistory));
      localStorage.setItem("bimdt_income_records", JSON.stringify(voucherHistory));
      localStorage.setItem("bimdt_income_vouchers", JSON.stringify(voucherHistory));
      localStorage.setItem("income_records", JSON.stringify(voucherHistory));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("bimdt_income_updated"));
    } catch (e) {
      console.error("Storage error:", e);
    }
  }, [voucherHistory]);

  // লেজার ব্যালেন্স লোকাল স্টোরেজে সিঙ্ক
  useEffect(() => {
    try {
      localStorage.setItem("bimdt_student_ledger_balances", JSON.stringify(ledgerBalances));
      localStorage.setItem("bimdt_student_ledger_dates", JSON.stringify(ledgerLastPaidDates));
    } catch (e) {
      console.error("Ledger storage error:", e);
    }
  }, [ledgerBalances, ledgerLastPaidDates]);

  // =========================================================================
  // ৬. অ্যাকশন হ্যান্ডলারসমূহ (Save Only, Print, PDF, Edit, Reset)
  // =========================================================================
  // ডাটাবেজ ও লেজার সেভ লজিক
  const executeSaveVoucher = (): SavedFeeVoucher | null => {
    if (!studentName.trim()) {
      alert("শিক্ষার্থীর নাম বা আইডি সিলেক্ট করুন!");
      return null;
    }
    if (totalCollected <= 0 && totalRecurringDemand <= 0) {
      alert("কমপক্ষে একটি খাতের টাকার পরিমাণ এন্ট্রি দিন!");
      return null;
    }

    const newVoucher: SavedFeeVoucher = {
      id: editingVoucherId || Date.now(),
      voucherNo,
      billNo: billNo || "N/A",
      method: paymentMethod,
      date: depositDate,
      time: depositTime,
      studentId: selectedStudentId,
      studentName,
      courseName,
      yearSemester,
      batchNo,
      regNo,
      totalContractFee,
      previousDue,
      rows: feeRows,
      totalFixedPaid,
      totalRecurringPaid,
      totalCollected,
      netClosingDue,
      createdAt: new Date().toISOString()
    };

    // ১. ভাউচার হিস্ট্রিতে সেভ/আপডেট
    if (editingVoucherId) {
      setVoucherHistory((prev) =>
        prev.map((v) => (v.id === editingVoucherId ? newVoucher : v))
      );
      setEditingVoucherId(null);
    } else {
      setVoucherHistory((prev) => [newVoucher, ...prev]);
    }

    // ২. শিক্ষার্থীর লেজার ব্যালেন্স ও শেষ তারিখ আপডেট
    // পরবর্তী ভাউচারে শিক্ষার্থীর আইডি সিলেক্ট করলে স্বয়ংক্রিয়ভাবে "পূর্বের চলমান বর্তমান বকেয়া" হিসেবে চলে আসবে
    setLedgerBalances((prev) => ({
      ...prev,
      [selectedStudentId]: netClosingDue
    }));

    setLedgerLastPaidDates((prev) => ({
      ...prev,
      [selectedStudentId]: depositDate
    }));

    if (onVoucherSaved) {
      onVoucherSaved(newVoucher);
    }

    return newVoucher;
  };

  // বাটনের কাজ: "শুধু লেজার আপডেট (Save Only)"
  const handleSaveOnly = () => {
    const saved = executeSaveVoucher();
    if (saved) {
      showToast(`ভাউচার ${saved.voucherNo} সংরক্ষিত হয়েছে এবং শিক্ষার্থীর বকেয়া লেজার আপডেট হয়েছে!`);
      // ফর্ম রিফ্রেশ নতুন ভাউচারের জন্য
      setVoucherNo(generateVoucherNo());
      setPreviousDue(saved.netClosingDue);
    }
  };

  // বাটনের কাজ: "আয় ভাউচার নিশ্চিত ও প্রিন্ট করুন" (A4 Money Receipt Popup)
  const handleConfirmAndPrint = () => {
    const voucher = executeSaveVoucher();
    if (!voucher) return;

    showToast("ভাউচার প্রিন্ট প্রিভিউ প্রস্তুত হচ্ছে...");
    openPrintWindow(voucher);

    // পরবর্তী এন্ট্রির জন্য ভাউচার নং আপডেট
    setVoucherNo(generateVoucherNo());
    setPreviousDue(voucher.netClosingDue);
  };

  // বাটনের কাজ: "পিডিএফ ডাউনলোড (Download PDF)"
  const handleDownloadPdf = () => {
    const voucher = executeSaveVoucher();
    if (!voucher) return;
    openPrintWindow(voucher, true);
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

  // বাটনের কাজ: "এডিট (Edit)" - ভাউচার লোড
  const handleEditVoucher = (v: SavedFeeVoucher) => {
    setEditingVoucherId(v.id);
    setVoucherNo(v.voucherNo);
    setBillNo(v.billNo);
    setPaymentMethod(v.method);
    setDepositDate(v.date);
    setDepositTime(v.time || currentTimeStr);
    setSelectedStudentId(v.studentId);
    setSearchStudentInput(v.studentId);
    setStudentName(v.studentName);
    setCourseName(v.courseName);
    setYearSemester(v.yearSemester);
    setBatchNo(v.batchNo);
    setRegNo(v.regNo);
    setTotalContractFee(v.totalContractFee);
    setPreviousDue(v.previousDue);
    setFeeRows(v.rows);

    showToast(`ভাউচার নং ${v.voucherNo} এডিটের জন্য ফর্মে লোড হয়েছে।`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ভাউচার হিস্ট্রি থেকে মুছে ফেলা
  const handleDeleteVoucher = (id: string | number) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই ভাউচারটি ডিলিট করতে চান?")) {
      setVoucherHistory((prev) => prev.filter((v) => v.id !== id));
      showToast("ভাউচারটি সফলভাবে মুছে ফেলা হয়েছে!");
    }
  };

  // ফর্ম রিসেট
  const handleResetForm = () => {
    setEditingVoucherId(null);
    setVoucherNo(generateVoucherNo());
    setBillNo(`MR-2026-${Math.floor(100 + Math.random() * 900)}`);
    setDepositDate(todayStr);
    setDepositTime(currentTimeStr);
    if (allStudents.length > 0) {
      handleSelectStudent(allStudents[0]);
    }
    showToast("ফরমটি নতুন ভাউচারের জন্য প্রস্তুত করা হয়েছে।");
  };

  // =========================================================================
  // ৭. অফিসিয়াল মানি রসিদ প্রিন্ট উইন্ডো জেনারেটর (A4 Size)
  // =========================================================================
  const openPrintWindow = (voucher: SavedFeeVoucher, autoDownload: boolean = false) => {
    try {
      const printWin = window.open("", "_blank");
      if (!printWin) {
        alert("ব্রাউজারের পপ-আপ আনব্লক করুন!");
        window.print();
        return;
      }

      const recurringRows = voucher.rows.filter((r) => r.categoryType === "TYPE_A_RECURRING");
      const fixedRows = voucher.rows.filter((r) => r.categoryType === "TYPE_B_FIXED");
      const inWords = convertNumberToBnWords(voucher.totalCollected);

      printWin.document.write(`
        <!DOCTYPE html>
        <html lang="bn">
        <head>
          <meta charset="utf-8">
          <title>অফিসিয়াল মানি রসিদ - ${voucher.voucherNo}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 12mm 15mm;
            }
            * { box-sizing: border-box; }
            body {
              font-family: 'Kalpurush', 'SolaimanLipi', sans-serif;
              color: #0f172a;
              background: #fff;
              margin: 0;
              padding: 0;
              font-size: 10.5pt;
              line-height: 1.4;
            }
            .receipt-container {
              max-width: 800px;
              margin: 0 auto;
              border: 1.5px solid #1e3a8a;
              padding: 24px;
              border-radius: 8px;
              position: relative;
            }
            .header-table {
              width: 100%;
              border-bottom: 2px solid #1e3a8a;
              padding-bottom: 10px;
              margin-bottom: 12px;
            }
            .inst-title {
              font-size: 17pt;
              font-weight: bold;
              color: #1e3a8a;
              margin: 0;
              text-align: center;
            }
            .inst-eng {
              font-size: 8.5pt;
              color: #475569;
              text-align: center;
              letter-spacing: 0.5px;
              font-weight: 600;
              margin: 2px 0;
            }
            .inst-sub {
              font-size: 9.5pt;
              color: #334155;
              text-align: center;
              margin: 2px 0;
            }
            .voucher-badge {
              text-align: center;
              margin: 12px 0 14px 0;
            }
            .voucher-badge span {
              background: #047857;
              color: #fff;
              font-size: 11pt;
              font-weight: bold;
              padding: 4px 24px;
              border-radius: 20px;
              display: inline-block;
              border: 1px solid #065f46;
            }
            .meta-grid {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 14px;
              background: #f8fafc;
              border: 1px solid #cbd5e1;
            }
            .meta-grid td {
              padding: 6px 10px;
              font-size: 9.5pt;
              border: 1px solid #e2e8f0;
            }
            .meta-grid strong {
              color: #0f172a;
            }
            .data-table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              margin-bottom: 12px;
            }
            .data-table th, .data-table td {
              border: 1px solid #94a3b8;
              padding: 6px 8px;
              font-size: 9.5pt;
            }
            .data-table th {
              background: #f1f5f9;
              font-weight: bold;
              text-align: center;
              color: #1e293b;
            }
            .sec-title {
              font-size: 10.5pt;
              font-weight: bold;
              color: #1e3a8a;
              border-left: 4px solid #047857;
              padding-left: 8px;
              margin: 12px 0 6px 0;
            }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .summary-box {
              width: 100%;
              border-collapse: collapse;
              margin-top: 14px;
              background: #fdfefe;
              border: 1.5px solid #047857;
            }
            .summary-box td {
              padding: 6px 12px;
              font-size: 10pt;
              border: 1px solid #e2e8f0;
            }
            .highlight-row {
              background: #ecfdf5;
              font-weight: bold;
              color: #065f46;
              font-size: 11pt;
            }
            .due-row {
              background: #fef2f2;
              font-weight: bold;
              color: #991b1b;
              font-size: 10.5pt;
            }
            .words-box {
              margin-top: 10px;
              padding: 8px 12px;
              background: #f8fafc;
              border: 1px dashed #64748b;
              font-size: 9.5pt;
              border-radius: 4px;
            }
            .signatures {
              margin-top: 65px;
              display: flex;
              justify-content: space-between;
              text-align: center;
              font-size: 9pt;
            }
            .sign-col {
              width: 180px;
            }
            .sign-line {
              border-top: 1.5px dashed #475569;
              padding-top: 4px;
              font-weight: bold;
              color: #1e293b;
            }
            ${generatePrintWatermarkCSS()}
            @media print {
              .no-print { display: none !important; }
              body { padding: 0; background: #fff !important; }
              .receipt-container { border: 1.5px solid #1e3a8a; }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="background: #1e293b; color: #fff; padding: 10px 15px; text-align: center; margin-bottom: 15px; border-radius: 6px;">
            <button onclick="window.print()" style="background: #047857; color: white; border: none; padding: 8px 20px; font-weight: bold; font-size: 14px; border-radius: 6px; cursor: pointer; margin-right: 10px;">
              🖨️ এখনই প্রিন্ট করুন
            </button>
            <span style="font-size: 12px; opacity: 0.9;">(A4 পেপারে এক ক্লিকে প্রিন্ট হবে)</span>
          </div>

          <div class="receipt-container" style="background: transparent; position: relative;">

            <!-- হেডার -->
            <table class="header-table">
              <tr>
                <td style="text-align: center;">
                  ${getDynamicInstituteSettings().logoUrl ? `<img src="${getDynamicInstituteSettings().logoUrl}" alt="Logo" style="height: 52px; max-width: 70px; object-fit: contain; margin-bottom: 4px;" />` : ""}
                  <h1 class="inst-title">${getDynamicInstituteSettings().instituteNameBn || institution.nameBn}</h1>
                  <p class="inst-eng">${getDynamicInstituteSettings().instituteNameEn || institution.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY"}</p>
                  <p class="inst-sub">${getDynamicInstituteSettings().address || institution.address}</p>
                </td>
              </tr>
            </table>

            <!-- ভাউচার রসিদ ব্যাজ -->
            <div class="voucher-badge">
              <span>অফিসিয়াল ফি আদায় রসিদ (MONEY RECEIPT)</span>
            </div>

            <!-- শীর্ষ মেটাডাটা টেবিল -->
            <table class="meta-grid">
              <tr>
                <td><strong>ভাউচার নং:</strong> ${voucher.voucherNo}</td>
                <td><strong>বিল / রসিদ নং:</strong> ${voucher.billNo}</td>
                <td class="text-right"><strong>তারিখ:</strong> ${voucher.date} ${voucher.time ? `(${voucher.time})` : ""}</td>
              </tr>
              <tr>
                <td><strong>শিক্ষার্থীর আইডি:</strong> <span style="font-family: monospace; font-weight: bold; color: #1e3a8a;">${voucher.studentId}</span></td>
                <td colspan="2"><strong>শিক্ষার্থীর নাম:</strong> ${voucher.studentName}</td>
              </tr>
              <tr>
                <td><strong>কোর্স:</strong> ${voucher.courseName}</td>
                <td><strong>বর্ষ / সেমিস্টার:</strong> ${voucher.yearSemester}</td>
                <td class="text-right"><strong>ব্যাচ:</strong> ${voucher.batchNo} | <strong>রেজি:</strong> ${voucher.regNo}</td>
              </tr>
              <tr>
                <td><strong>৪ বছরের চুক্তি ফি:</strong> ৳${voucher.totalContractFee.toLocaleString()}</td>
                <td><strong>পেমেন্ট মাধ্যম:</strong> ${voucher.method}</td>
                <td class="text-right"><strong>পূর্বের চলমান বকেয়া:</strong> ৳${voucher.previousDue.toLocaleString()}</td>
              </tr>
            </table>

            ${recurringRows.length > 0 ? `
              <div class="sec-title">১. মাসিক রিকারিং ফি ও বকেয়া হিসাব বিবরণী (Type-A)</div>
              <table class="data-table">
                <thead>
                  <tr>
                    <th style="width: 30px;">ক্র.</th>
                    <th>খাতের নাম</th>
                    <th>পূর্বের জমার তারিখ</th>
                    <th>বর্তমান তারিখ</th>
                    <th style="width: 55px;">মোট মাস</th>
                    <th class="text-right">প্রতি মাসের ফি</th>
                    <th class="text-right">চলতি বকেয়া দাবি</th>
                    <th class="text-right">আদায়কৃত টাকা</th>
                  </tr>
                </thead>
                <tbody>
                  ${recurringRows.map((r, i) => `
                    <tr>
                      <td class="text-center">${i + 1}</td>
                      <td><strong>${r.sectorName}</strong></td>
                      <td class="text-center">${r.lastPaidDate || "-"}</td>
                      <td class="text-center">${r.currentPaidDate}</td>
                      <td class="text-center font-bold">${r.monthCount} মাস</td>
                      <td class="text-right">৳${Number(r.monthlyFee).toLocaleString()}</td>
                      <td class="text-right">৳${Number(r.currentDue).toLocaleString()}</td>
                      <td class="text-right" style="font-weight: bold; color: #047857;">৳${Number(r.amountPaid).toLocaleString()}</td>
                    </tr>
                  `).join("")}
                  <tr style="background: #f8fafc; font-weight: bold;">
                    <td colspan="6" class="text-right">মোট রিকারিং আদায়:</td>
                    <td class="text-right">৳${recurringRows.reduce((s, r) => s + (Number(r.currentDue) || 0), 0).toLocaleString()}</td>
                    <td class="text-right" style="color: #047857;">৳${voucher.totalRecurringPaid.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            ` : ""}

            ${fixedRows.length > 0 ? `
              <div class="sec-title">২. এককালীন / ফিক্সড ফি বিবরণী (Type-B)</div>
              <table class="data-table">
                <thead>
                  <tr>
                    <th style="width: 30px;">ক্র.</th>
                    <th>খাতের নাম</th>
                    <th>বিবরণ / নোট</th>
                    <th class="text-right" style="width: 140px;">আদায়কৃত টাকা (৳)</th>
                  </tr>
                </thead>
                <tbody>
                  ${fixedRows.map((r, i) => `
                    <tr>
                      <td class="text-center">${i + 1}</td>
                      <td><strong>${r.sectorName}</strong></td>
                      <td>${r.description || "এককালীন প্রাতিষ্ঠানিক চার্জ"}</td>
                      <td class="text-right" style="font-weight: bold; color: #047857;">৳${Number(r.amountPaid).toLocaleString()}</td>
                    </tr>
                  `).join("")}
                  <tr style="background: #f8fafc; font-weight: bold;">
                    <td colspan="3" class="text-right">মোট এককালীন আদায়:</td>
                    <td class="text-right" style="color: #047857;">৳${voucher.totalFixedPaid.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            ` : ""}

            <!-- চূড়ান্ত লেজার খতিয়ান সামারি -->
            <table class="summary-box">
              <tr>
                <td style="width: 50%;"><strong>পূর্বের চলমান বকেয়া ব্যালেন্স:</strong></td>
                <td class="text-right" style="width: 50%;">৳${voucher.previousDue.toLocaleString()}</td>
              </tr>
              <tr>
                <td><strong>চলতি রিকারিং বকেয়া দাবি:</strong></td>
                <td class="text-right">৳${recurringRows.reduce((s, r) => s + (Number(r.currentDue) || 0), 0).toLocaleString()}</td>
              </tr>
              <tr>
                <td><strong>মোট এককালীন ফি আদায়:</strong></td>
                <td class="text-right">৳${voucher.totalFixedPaid.toLocaleString()}</td>
              </tr>
              <tr>
                <td><strong>মোট রিকারিং ফি আদায়:</strong></td>
                <td class="text-right">৳${voucher.totalRecurringPaid.toLocaleString()}</td>
              </tr>
              <tr class="highlight-row">
                <td><strong>সর্বমোট আদায়কৃত নগদ/ব্যাংক টাকা:</strong></td>
                <td class="text-right">৳${voucher.totalCollected.toLocaleString()}</td>
              </tr>
              <tr class="due-row">
                <td><strong>বর্তমান অবশিষ্ট সমাপনী বকেয়া:</strong></td>
                <td class="text-right">৳${voucher.netClosingDue.toLocaleString()}</td>
              </tr>
            </table>

            <div class="words-box">
              <strong>কথায় (In Words):</strong> ${inWords}
            </div>

            <!-- স্বাক্ষর সেকশন -->
            <div class="signatures">
              <div class="sign-col">
                <div class="sign-line">আদায়কারী / ক্যাশিয়ার</div>
              </div>
              <div class="sign-col">
                <div class="sign-line">হিসাব কর্মকর্তা / একাউন্টেন্ট</div>
              </div>
              <div class="sign-col">
                <div class="sign-line">
                  <strong>${getStoredPrincipalProfile().name}</strong><br>
                  <span style="font-size: 8pt; font-weight: normal;">${getStoredPrincipalProfile().designation || 'অধ্যক্ষ ও প্রধান প্রশাসক'}</span>
                </div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `);

      printWin.document.close();
      printWin.focus();

      if (autoDownload) {
        setTimeout(() => {
          printWin.print();
        }, 500);
      }
    } catch (err) {
      console.error("Print error:", err);
      window.print();
    }
  };

  // সার্চ ফিল্টার করা শিক্ষার্থী তালিকা
  const filteredStudents = useMemo(() => {
    if (!searchStudentInput.trim()) return allStudents.slice(0, 8);
    const q = searchStudentInput.toLowerCase();
    return allStudents.filter(
      (s) =>
        s.studentId.toLowerCase().includes(q) ||
        s.nameBn.toLowerCase().includes(q) ||
        (s.nameEn && s.nameEn.toLowerCase().includes(q))
    ).slice(0, 10);
  }, [allStudents, searchStudentInput]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* টোস্ট নোটিফিকেশন */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-800 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-emerald-600 animate-in fade-in duration-200">
          <CheckCircle2 size={18} className="text-emerald-300 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          মডিউল হেডার ও শীর্ষ ইন্ট্রো
      ========================================================================= */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-indigo-950 p-6 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-full bg-emerald-500/10 blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-3 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase">
                DUAL-LOGIC LEDGER SYSTEM
              </span>
              <span className="bg-white/10 text-slate-200 px-2.5 py-0.5 rounded-full text-[10px] font-mono">
                ভাউচার নং: {voucherNo}
              </span>
            </div>
            <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2 pt-1">
              <span className="text-emerald-400">💵</span> ডুয়েল-লজিক শিক্ষার্থী ফি আদায় ও স্বয়ংক্রিয় বকেয়া হিসাব ব্যবস্থা
            </h2>
            <p className="text-xs text-emerald-100/80">
              মাসিক রিকারিং ফি ও এককালীন ফিক্সড ফি এর সমন্বিত হিসাব, রিয়েলটাইম চেইন্ড ফর্মুলা এবং লেজার খতিয়ান
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetForm}
              className="bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-white/20 cursor-pointer shadow-sm"
              title="নতুন ভাউচার ফরম"
            >
              <RotateCcw size={14} /> নতুন ফরম
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          ১. শীর্ষ হেডার ও শিক্ষার্থী অটো-ফিল্ড সেকশন (Student Profile Integration)
      ========================================================================= */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-lg space-y-5">
        <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <User size={16} className="text-emerald-600" />
            ১. শিক্ষার্থী প্রোফাইল ও ভাউচার মেটাডাটা
          </h3>
          <span className="text-[11px] text-slate-400">
            শিক্ষার্থী আইডি ইনপুট দিলে ভর্তি ডাটাবেজ থেকে তথ্য স্বয়ংক্রিয় লোড হবে
          </span>
        </div>

        {/* ভাউচার ও ট্রানজেকশন কন্ট্রোল রো */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
              <Hash size={12} className="text-emerald-600" /> ভাউচার নং (Auto)
            </label>
            <input
              type="text"
              value={voucherNo}
              onChange={(e) => setVoucherNo(e.target.value)}
              className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 font-mono font-bold text-xs text-emerald-800 outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
              <FileText size={12} className="text-slate-400" /> বিল / রশিদ নং (MR No)
            </label>
            <input
              type="text"
              value={billNo}
              onChange={(e) => setBillNo(e.target.value)}
              placeholder="যেমন: MR-2026-801"
              className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-semibold outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
              <CreditCard size={12} className="text-slate-400" /> প্রাপ্তির মাধ্যম
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold outline-none cursor-pointer text-slate-700"
            >
              <option>নগদ (Cash)</option>
              <option>ব্যাংক একাউন্ট</option>
              <option>বিকাশ (bKash)</option>
              <option>নগদ (Nagad)</option>
              <option>রকেট (Rocket)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 flex items-center gap-1">
              <Calendar size={14} className="text-emerald-700" /> জমার তারিখ
            </label>
            <input
              type="date"
              value={depositDate}
              onChange={(e) => setDepositDate(e.target.value)}
              className="w-full bg-white border border-slate-300 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
            />
          </div>
        </div>

        {/* সার্চেবল স্টুডেন্ট আইডি ও প্রোফাইল ইনটিগ্রেশন */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* সার্চ ড্রপডাউন কলাম */}
          <div className="md:col-span-4 relative" ref={dropdownRef}>
            <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Search size={14} className="text-indigo-700" /> শিক্ষার্থীর আইডি (Search/Select) *
              </span>
              <span className="text-xs text-indigo-950 font-mono font-bold">
                {allStudents.length} জন শিক্ষার্থী
              </span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchStudentInput}
                onChange={(e) => {
                  setSearchStudentInput(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                placeholder="আইডি টাইপ বা সিলেক্ট করুন (যেমন: STD-2026-001)..."
                className="w-full bg-indigo-50/50 border-2 border-indigo-400 focus:border-indigo-600 focus:bg-white rounded-xl pl-3.5 pr-8 py-2.5 text-sm font-mono font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none transition shadow-2xs"
              />
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="absolute right-2.5 top-3 text-slate-500 hover:text-indigo-600 cursor-pointer"
              >
                <ChevronDown size={18} />
              </button>
            </div>

            {/* ড্রপডাউন রেজাল্ট */}
            {isDropdownOpen && (
              <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-2xl shadow-2xl z-30 max-h-64 overflow-y-auto divide-y divide-slate-100">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((stu) => (
                    <div
                      key={stu.studentId}
                      onClick={() => handleSelectStudent(stu)}
                      className="p-3 hover:bg-indigo-50 cursor-pointer transition flex items-center justify-between group"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs sm:text-sm text-indigo-900 group-hover:text-indigo-950">
                            {stu.studentId}
                          </span>
                          <span className="text-xs sm:text-sm font-black text-slate-950">
                            {stu.nameBn}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-1 font-medium">
                          {stu.courseName} • {stu.batchNo} • রেজি: {stu.regNo}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs sm:text-sm font-black text-emerald-800 block">
                          ৳{stu.totalContractFee.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-600 font-bold">চুক্তি ফি</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-center text-xs text-slate-500 font-bold">
                    কোনো শিক্ষার্থী পাওয়া যায়নি
                  </div>
                )}
              </div>
            )}
          </div>

          {/* অটো-লোডেড শিক্ষার্থী কার্ড */}
          <div className="md:col-span-8 bg-gradient-to-br from-indigo-50/70 via-slate-50 to-white p-4 rounded-2xl border border-indigo-200 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs shadow-2xs">
            <div>
              <span className="text-xs font-black text-slate-900 block mb-1">শিক্ষার্থীর নাম:</span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="শিক্ষার্থীর নাম"
                className="font-bold sm:text-base text-slate-950 bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 w-full outline-none text-sm placeholder:text-slate-500 focus:border-indigo-500 shadow-2xs"
              />
            </div>

            <div>
              <span className="text-xs font-black text-slate-900 block mb-1">কোর্সের নাম:</span>
              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="কোর্সের নাম"
                className="font-bold sm:text-base text-slate-950 bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 w-full outline-none text-sm placeholder:text-slate-500 focus:border-indigo-500 shadow-2xs"
              />
            </div>

            <div>
              <span className="text-xs font-black text-slate-900 block mb-1">বর্ষ / সেমিস্টার:</span>
              <input
                type="text"
                value={yearSemester}
                onChange={(e) => setYearSemester(e.target.value)}
                placeholder="১ম বর্ষ / ১ম পর্ব"
                className="font-bold sm:text-base text-slate-950 bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 w-full outline-none text-sm placeholder:text-slate-500 focus:border-indigo-500 shadow-2xs"
              />
            </div>

            <div>
              <span className="text-xs font-black text-slate-900 block mb-1">ব্যাচ ও রেজি: নং:</span>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={batchNo}
                  onChange={(e) => setBatchNo(e.target.value)}
                  placeholder="ব্যাচ"
                  className="font-bold sm:text-base text-slate-950 bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 w-1/2 outline-none text-sm placeholder:text-slate-500 focus:border-indigo-500 shadow-2xs"
                />
                <input
                  type="text"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  placeholder="রেজি: নং"
                  className="font-mono font-bold sm:text-base text-slate-950 bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 w-1/2 outline-none text-sm placeholder:text-slate-500 focus:border-indigo-500 shadow-2xs"
                />
              </div>
            </div>

            {/* চার বছরের সর্বমোট চুক্তি ফি */}
            <div className="bg-emerald-100/70 p-3 rounded-xl border border-emerald-300 shadow-2xs">
              <span className="text-xs font-black text-emerald-950 block mb-1">
                ৪ বছরের মোট চুক্তি ফি:
              </span>
              <div className="flex items-center gap-1">
                <span className="text-emerald-950 font-bold text-sm sm:text-base">৳</span>
                <input
                  type="number"
                  value={totalContractFee}
                  onChange={(e) => setTotalContractFee(Number(e.target.value) || 0)}
                  className="w-full bg-transparent font-black text-slate-950 font-mono outline-none text-sm sm:text-base"
                />
              </div>
            </div>

            {/* পূর্বের চলমান বর্তমান বকেয়া */}
            <div className="bg-rose-100/70 p-3 rounded-xl border border-rose-300 shadow-2xs">
              <span className="text-xs font-black text-rose-950 block mb-1">
                পূর্বের চলমান বকেয়া:
              </span>
              <div className="flex items-center gap-1">
                <span className="text-rose-950 font-bold text-sm sm:text-base">৳</span>
                <input
                  type="number"
                  value={previousDue}
                  onChange={(e) => setPreviousDue(Number(e.target.value) || 0)}
                  className="w-full bg-transparent font-black text-slate-950 font-mono outline-none text-sm sm:text-base"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          ২. খাতের ধরন অনুযায়ী ডুয়েল-লজিক ইঞ্জিন (Dual-Logic Category System)
      ========================================================================= */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-lg space-y-4">
        <div className="flex flex-wrap justify-between items-center border-b border-slate-100 pb-3 gap-2">
          <div>
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <Layers size={16} className="text-indigo-600" />
              ২. ডুয়েল-লজিক ফি আদায়ের খাত ও স্বয়ংক্রিয় ফর্মুলা টেবিল
            </h3>
            <span className="text-[11px] text-slate-400">
              [টাইপ-এ: চেইন্ড মাসিক রিকারিং হিসাব] এবং [টাইপ-বি: এককালীন ফিক্সড ফি]
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddRow("TYPE_A_RECURRING")}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition active:scale-95"
            >
              <Plus size={13} /> + রিকারিং খাত যোগ (Type-A)
            </button>
            <button
              type="button"
              onClick={() => handleAddRow("TYPE_B_FIXED")}
              className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition active:scale-95"
            >
              <Plus size={13} /> + এককালীন খাত যোগ (Type-B)
            </button>
          </div>
        </div>

        {/* খাতের ডায়নামিক টেবিল */}
        <div className="space-y-3">
          {feeRows.map((row, idx) => {
            const isRecurring = row.categoryType === "TYPE_A_RECURRING";

            return (
              <div
                key={row.id}
                className={`p-4 rounded-2xl border transition shadow-sm ${
                  isRecurring
                    ? "bg-indigo-50/40 border-indigo-200/90 hover:border-indigo-400"
                    : "bg-amber-50/40 border-amber-200/90 hover:border-amber-400"
                }`}
              >
                {/* খাতের হেডার বার */}
                <div className="flex justify-between items-center mb-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                        isRecurring
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-amber-600 text-white shadow-sm"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span
                      className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${
                        isRecurring
                          ? "bg-indigo-100 text-indigo-900 border-indigo-300"
                          : "bg-amber-100 text-amber-900 border-amber-300"
                      }`}
                    >
                      {isRecurring
                        ? "টাইপ-এ: মাসিক রিকারিং ফি (Chained Formula)"
                        : "টাইপ-বি: এককালীন / ফিক্সড ফি (Fixed One-Time)"}
                    </span>
                  </div>

                  {feeRows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      title="খাতটি মুছে ফেলুন"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                {/* কন্টেন্ট: টাইপ-এ বনাম টাইপ-বি */}
                {isRecurring ? (
                  /* ================= [টাইপ-এ: মাসিক রিকারিং ফি] ================= */
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-end text-xs">
                    {/* ১. আয়ের খাত */}
                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">
                        ১. আয়ের খাত (Dropdown):
                      </label>
                      <select
                        value={row.sectorName}
                        onChange={(e) => handleUpdateRow(row.id, "sectorName", e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-xl px-2.5 py-2 font-bold text-slate-800 outline-none cursor-pointer"
                      >
                        <optgroup label="রিকারিং খাতসমূহ">
                          {RECURRING_SECTOR_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="অন্যান্য এককালীন খাত">
                          {FIXED_SECTOR_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    {/* ২. সর্বশেষ জমার তারিখ (ডাইনামিক ড্রপডাউন: ১ম মাসের তারিখ বনাম সর্বশেষ জমার তারিখ - ওয়ান টাইম নীতি) */}
                    <div className="md:col-span-2 min-w-[170px]">
                      {(() => {
                        const currentStu = allStudents.find((s) => s.studentId === selectedStudentId || s.id === selectedStudentId);
                        const hasPrior = hasSectorPaymentHistory(currentStu, row.sectorName);
                        const firstMonthDate = studentAdmissionDate || currentStu?.admissionDate || "2026-01-01";
                        const lastPaidDate = getSectorLastPaidDate(currentStu, row.sectorName) || ledgerLastPaidDates[selectedStudentId] || row.lastPaidDate || "2026-04-15";
                        const activeVal = hasPrior ? "lastPaid" : (row.dateType || "admission");
                        const activeDateFormatted = activeVal === "admission" 
                          ? formatToBanglaDate(firstMonthDate) 
                          : formatToBanglaDate(lastPaidDate);
                        const activeBadgeText = activeVal === "admission" 
                          ? `১ম মাস: ${activeDateFormatted}` 
                          : `শেষ জমা: ${activeDateFormatted}`;

                        return (
                          <>
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <label className="block text-[10px] font-bold text-slate-700 whitespace-nowrap">
                                ২. শেষ জমার তারিখ:
                              </label>
                              <div className="flex items-center gap-1">
                                <span
                                  className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded border whitespace-nowrap ${
                                    activeVal === "admission"
                                      ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                                      : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  }`}
                                >
                                  {activeBadgeText}
                                </span>
                                {hasPrior && (
                                  <span className="text-[8px] bg-amber-100 text-amber-800 font-semibold px-1 rounded border border-amber-200" title="এই খাতে পূর্বে জমার রেকর্ড থাকায় ১ম মাসের তারিখ লকড">
                                    লকড
                                  </span>
                                )}
                              </div>
                            </div>
                            <select
                              value={activeVal}
                              disabled={hasPrior}
                              onChange={(e) => handleUpdateRow(row.id, "dateType", e.target.value)}
                              className={`w-full bg-white border ${
                                hasPrior 
                                  ? "border-amber-300 bg-amber-50/50 cursor-not-allowed text-slate-800" 
                                  : "border-indigo-300 focus:border-indigo-600 cursor-pointer text-indigo-950"
                              } rounded-xl px-2 py-1.5 font-bold text-[11px] outline-none`}
                              title={hasPrior ? "এই খাতে পূর্বে জমার ইতিহাস থাকায় সর্বশেষ জমার তারিখ লক করা হয়েছে" : "গণনার শুরুর তারিখ নির্ধারণ করুন"}
                            >
                              {!hasPrior && (
                                <option value="admission">
                                  ১ম মাসের তারিখ ({formatToBanglaDate(firstMonthDate)})
                                </option>
                              )}
                              <option value="lastPaid">
                                সর্বশেষ জমার তারিখ ({formatToBanglaDate(lastPaidDate)})
                              </option>
                            </select>
                          </>
                        );
                      })()}
                    </div>

                    {/* ৩. বর্তমান জমার তারিখ (Strictly dd-mm-yyyy, w-40 min-w-[160px]) */}
                    <div className="md:col-span-2 w-40 min-w-[160px]">
                      <label className="block text-[10px] font-bold text-slate-600 mb-1 whitespace-nowrap">
                        ৩. বর্তমান জমার তারিখ:
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          placeholder="dd-mm-yyyy"
                          value={formatStrictDDMMYYYY(row.currentPaidDate)}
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
                              handleUpdateRow(row.id, "currentPaidDate", newDate);
                            }
                          }}
                          className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-xl px-2 py-2 pr-7 font-mono text-[11px] font-bold text-indigo-900 outline-none tracking-wider shadow-2xs"
                          title="ফরম্যাট: dd-mm-yyyy (যেমন: 01-09-2026)"
                        />
                        <input
                          type="date"
                          value={toISODateString(row.currentPaidDate)}
                          onChange={(e) => handleUpdateRow(row.id, "currentPaidDate", e.target.value)}
                          className="absolute right-1 w-6 h-6 opacity-0 cursor-pointer z-10"
                          title="ক্যালেন্ডার থেকে তারিখ নির্বাচন করুন"
                        />
                        <Calendar className="w-3.5 h-3.5 text-slate-500 absolute right-2 pointer-events-none" />
                      </div>
                    </div>

                    {/* ৪. মোট মাস (দিন বাদে) */}
                    <div className="md:col-span-1">
                      <label className="block text-[10px] font-bold text-slate-600 mb-1 text-center">
                        ৪. মাস:
                      </label>
                      {Number(row.waiver) > 0 ? (
                        <div className="w-full bg-rose-50 border border-rose-300 text-rose-700 rounded-xl px-1 py-2 text-center font-black text-[10px] flex items-center justify-center gap-0.5 shadow-2xs whitespace-nowrap" title="আর্থিক মওকুফ থাকায় মোট মাস প্রযোজ্য নহে">
                          <span>⚠️ প্রযোজ্য নহে</span>
                        </div>
                      ) : (
                        <input
                          type="number"
                          min="1"
                          value={row.monthCount}
                          onChange={(e) => handleUpdateRow(row.id, "monthCount", e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-xl px-1.5 py-2 font-bold text-center text-xs font-mono outline-none text-indigo-950"
                          title="সূত্র: (বর্তমান বছর - পূর্বের বছর) * ১২ + (বর্তমান মাস - পূর্বের মাস)"
                        />
                      )}
                    </div>

                    {/* ৫. প্রতি মাসের ফি */}
                    <div className="md:col-span-1">
                      <label className="block text-[10px] font-bold text-slate-600 mb-1 text-right">
                        ৫. মাসিক ফি:
                      </label>
                      {Number(row.waiver) > 0 ? (
                        <div className="w-full bg-rose-50 border border-rose-300 text-rose-700 rounded-xl px-1 py-2 text-center font-black text-[10px] flex items-center justify-center gap-0.5 shadow-2xs whitespace-nowrap" title="আর্থিক মওকুফ থাকায় প্রতি মাসের ফি প্রযোজ্য নহে">
                          <span>⚠️ প্রযোজ্য নহে</span>
                        </div>
                      ) : (
                        <input
                          type="number"
                          value={row.monthlyFee}
                          onChange={(e) => handleUpdateRow(row.id, "monthlyFee", e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-xl px-2 py-2 text-right text-xs font-mono font-bold outline-none"
                          title="সূত্র: ৪ বছরের চুক্তি ফি ÷ ৪৮ মাস (এডিটেবল)"
                        />
                      )}
                    </div>

                    {/* ৬. চলতি বকেয়া টাকা */}
                    <div className="md:col-span-1">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 text-right">
                        ৬. দাবি:
                      </label>
                      {Number(row.waiver) > 0 ? (
                        <div className="w-full bg-rose-50 border border-rose-300 text-rose-700 rounded-xl px-1 py-2 text-center font-black text-[10px] flex items-center justify-center gap-0.5 shadow-2xs whitespace-nowrap" title="আর্থিক মওকুফ থাকায় চলতি বকেয়া প্রযোজ্য নহে">
                          <span>⚠️ প্রযোজ্য নহে</span>
                        </div>
                      ) : (
                        <div className="bg-slate-100 border border-slate-200 rounded-xl px-2 py-2 text-right font-mono font-bold text-slate-700 text-xs">
                          ৳{row.currentDue.toLocaleString()}
                        </div>
                      )}
                    </div>

                    {/* ৭. আদায়কৃত টাকা (Amount Paid) */}
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-bold text-emerald-800 mb-1 flex items-center justify-between">
                        <span>৭. আদায়কৃত টাকা *</span>
                        <span className="text-[9px] text-emerald-600 font-normal">নগদ/জমা</span>
                      </label>
                      {Number(row.waiver) > 0 ? (
                        <div className="w-full bg-rose-50 border border-rose-300 text-rose-700 rounded-xl px-1 py-2 text-center font-black text-[10px] flex items-center justify-center gap-0.5 shadow-2xs whitespace-nowrap" title="আর্থিক মওকুফ থাকায় আদায়কৃত টাকা প্রযোজ্য নহে">
                          <span>⚠️ প্রযোজ্য নহে</span>
                        </div>
                      ) : (
                        <div className="relative">
                          <span className="absolute left-2.5 top-2 text-emerald-600 font-bold">৳</span>
                          <input
                            type="number"
                            value={row.amountPaid}
                            onChange={(e) => handleUpdateRow(row.id, "amountPaid", e.target.value)}
                            placeholder="০"
                            className="w-full bg-emerald-50 border border-emerald-300 focus:border-emerald-600 focus:bg-white rounded-xl pl-6 pr-2 py-2 font-mono font-black text-emerald-800 text-xs outline-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* ৮. আর্থিক মওকুফ (Financial Waiver) */}
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-bold text-amber-900 mb-1 flex items-center justify-between">
                        <span>৮. আর্থিক মওকুফ</span>
                        {Number(row.waiver) > 0 && (
                          <span className="text-[9px] bg-amber-100 text-amber-900 px-1 py-0.2 rounded border border-amber-300 font-bold">
                            মওকুফ
                          </span>
                        )}
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-2 text-amber-600 font-bold">৳</span>
                        <input
                          type="number"
                          value={row.waiver === 0 || row.waiver === undefined ? "" : row.waiver}
                          onChange={(e) => handleUpdateRow(row.id, "waiver", Math.max(0, Number(e.target.value) || 0))}
                          placeholder="০"
                          className="w-full bg-amber-50/80 border border-amber-300 focus:border-amber-600 focus:bg-white rounded-xl pl-6 pr-2 py-2 font-mono font-bold text-amber-900 text-xs outline-none"
                          title="শিক্ষার্থী পরিশোধে অপারগ হলে আর্থিক মওকুফের টাকা লিখুন"
                        />
                      </div>
                    </div>

                    {/* ৯. বর্তমান বকেয়া */}
                    {(() => {
                      const hasWaiver = Number(row.waiver) > 0;
                      const running = Number(row.currentDue) || 0;
                      const waiverAmt = Number(row.waiver) || 0;
                      const paidAmt = Number(row.amountPaid) || 0;
                      const calculatedDue = hasWaiver
                        ? Math.max(0, running - waiverAmt)
                        : Math.max(0, running - paidAmt);
                      const isFullyWaived = hasWaiver && (running - waiverAmt <= 0);

                      return (
                        <div className="md:col-span-1">
                          <label className="block text-[10px] font-bold text-rose-800 mb-1 text-right whitespace-nowrap">
                            ৯. বকেয়া:
                          </label>
                          <div
                            className={`border rounded-xl px-1.5 py-2 text-right font-mono font-black text-xs ${
                              isFullyWaived
                                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                                : "bg-rose-50 border-rose-200 text-rose-900"
                            }`}
                          >
                            {isFullyWaived ? (
                              <div className="flex items-center justify-end gap-1">
                                <span>৳০</span>
                                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 py-0.2 rounded font-bold border border-emerald-300">
                                  ✓ সম্পূর্ণ মওকুফ
                                </span>
                              </div>
                            ) : (
                              `৳${calculatedDue.toLocaleString()}`
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  /* ================= [টাইপ-বি: এককালীন / ফিক্সড ফি] ================= */
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end text-xs">
                    {/* খাতের নাম */}
                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">
                        এককালীন খাতের নাম:
                      </label>
                      <select
                        value={row.sectorName}
                        onChange={(e) => handleUpdateRow(row.id, "sectorName", e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-amber-500 rounded-xl px-2.5 py-2 font-bold text-slate-800 outline-none cursor-pointer"
                      >
                        <optgroup label="এককালীন / ফিক্সড খাতসমূহ">
                          {FIXED_SECTOR_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="রিকারিং খাতসমূহ">
                          {RECURRING_SECTOR_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    {/* কাজের বিবরণ বা নোট */}
                    <div className="sm:col-span-5">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">
                        সংক্ষিপ্ত বিবরণ বা নোট:
                      </label>
                      <input
                        type="text"
                        value={row.description || ""}
                        onChange={(e) => handleUpdateRow(row.id, "description", e.target.value)}
                        placeholder="যেমন: ভর্তি ফরম বিক্রয়, আইডি কার্ড রিনিউয়াল ইত্যাদি..."
                        className="w-full bg-white border border-slate-200 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none"
                      />
                    </div>

                    {/* আদায়কৃত টাকার পরিমাণ */}
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold text-amber-800 mb-1 flex items-center justify-between">
                        <span>আদায়কৃত টাকার পরিমাণ *</span>
                        <span className="text-[9px] text-amber-600 font-normal">এককালীন</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-2 text-amber-600 font-bold">৳</span>
                        <input
                          type="number"
                          value={row.amountPaid}
                          onChange={(e) => handleUpdateRow(row.id, "amountPaid", e.target.value)}
                          placeholder="০"
                          className="w-full bg-amber-50 border border-amber-300 focus:border-amber-600 focus:bg-white rounded-xl pl-6 pr-2 py-2 font-mono font-black text-amber-900 text-xs outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          ৩. সামারি ড্যাশবোর্ড ও ফুটার অ্যানালিটিক্স কার্ডসমূহ (Highlighted Cards)
      ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* কার্ড ১: মোট এককালীন / ফিক্সড ফি জমা */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 p-5 rounded-3xl border border-amber-200 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider bg-amber-200/60 px-2 py-0.5 rounded-full inline-block">
              TYPE-B FIXED TOTAL
            </span>
            <h4 className="text-xs font-bold text-slate-700">১. মোট এককালীন / ফিক্সড ফি জমা</h4>
            <p className="text-[10.5px] text-amber-900/80">
              * নোট: এই টাকা ৪ বছরের চুক্তি থেকে বাদ যাবে না
            </p>
          </div>
          <div className="pt-3">
            <span className="text-2xl font-black text-amber-800 font-mono">
              ৳{totalFixedPaid.toLocaleString()}
            </span>
          </div>
        </div>

        {/* কার্ড ২: মোট রিকারিং আদায় */}
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50/60 p-5 rounded-3xl border border-indigo-200 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-wider bg-indigo-200/60 px-2 py-0.5 rounded-full inline-block">
              TYPE-A RECURRING TOTAL
            </span>
            <h4 className="text-xs font-bold text-slate-700">২. মোট রিকারিং আদায়</h4>
            <p className="text-[10.5px] text-indigo-900/80">
              মাসিক বেতন, উন্নয়ন ও প্র্যাক্টিক্যাল ফি বাবদ
            </p>
          </div>
          <div className="pt-3">
            <span className="text-2xl font-black text-indigo-800 font-mono">
              ৳{totalRecurringPaid.toLocaleString()}
            </span>
          </div>
        </div>

        {/* কার্ড ৩: সর্বমোট আদায়কৃত টাকা (Cash/Bank Total) */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-5 rounded-3xl text-white shadow-xl relative overflow-hidden flex flex-col justify-between border border-emerald-500">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider bg-white/10 px-2 py-0.5 rounded-full inline-block border border-white/20">
              GRAND CASH/BANK TOTAL
            </span>
            <h4 className="text-xs font-bold text-emerald-100">৩. সর্বমোট আদায়কৃত টাকা</h4>
            <p className="text-[10.5px] text-emerald-100/80">
              (এককালীন জমা + রিকারিং আদায় এর সমষ্টি)
            </p>
          </div>
          <div className="pt-3 flex items-baseline justify-between">
            <span className="text-3xl font-black text-white font-mono tracking-tight">
              ৳{totalCollected.toLocaleString()}
            </span>
            <span className="text-[11px] text-emerald-200 font-medium">
              কথায়: {convertNumberToBnWords(totalCollected)}
            </span>
          </div>
        </div>
      </div>

      {/* লেজার ব্যালেন্স হাইলাইট বার (পূর্বের বকেয়া বনাম সমাপনী বকেয়া) */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs shadow-md border border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse"></span>
          <span className="text-slate-300 font-medium">শিক্ষার্থীর সমাপনী লেজার খতিয়ান:</span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px] flex-wrap">
          <div>
            <span className="text-slate-400">পূর্বের চলমান বকেয়া:</span>{" "}
            <span className="text-rose-400 font-bold">৳{previousDue.toLocaleString()}</span>
          </div>
          <span className="text-slate-600">+</span>
          <div>
            <span className="text-slate-400">চলতি রিকারিং দাবি:</span>{" "}
            <span className="text-amber-400 font-bold">৳{totalRecurringDemand.toLocaleString()}</span>
          </div>
          <span className="text-slate-600">-</span>
          <div>
            <span className="text-slate-400">রিকারিং আদায়:</span>{" "}
            <span className="text-emerald-400 font-bold">৳{totalRecurringPaid.toLocaleString()}</span>
          </div>
          <span className="text-slate-600">=</span>
          <div className="bg-rose-950/80 border border-rose-600/50 px-3 py-1 rounded-xl">
            <span className="text-rose-300 font-bold">বর্তমান অবশিষ্ট বকেয়া:</span>{" "}
            <span className="text-rose-200 font-black text-xs">৳{netClosingDue.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          ৪. অ্যাকশন কন্ট্রোল ও প্রিন্ট/পিডিএফ প্রিভিউ
      ========================================================================= */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-md">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            {editingVoucherId ? (
              <span className="text-amber-600 font-bold flex items-center gap-1">
                <Edit3 size={13} /> আপনি ভাউচার #{voucherNo} সংশোধন করছেন
              </span>
            ) : (
              <span>যাচাই করে নিচের যেকোনো বাটনে ক্লিক করে ভাউচার সংরক্ষণ ও রসিদ সংগ্রহ করুন</span>
            )}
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

      {/* =========================================================================
          ৫. সংরক্ষিত ভাউচার ইতিহাস ও অনুসন্ধান তালিকা (Recent Voucher History)
      ========================================================================= */}
      {voucherHistory.length > 0 && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-lg space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <FileText size={16} className="text-indigo-600" />
                সংরক্ষিত আয় ভাউচার ইতিহাস ({voucherHistory.length}টি)
              </h3>
              <span className="text-[11px] text-slate-400">
                যেকোনো ভাউচারের রসিদ পুনঃমুদ্রণ বা সংশোধনের জন্য একশনে ক্লিক করুন
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="py-2.5 px-3">ভাউচার নং</th>
                  <th className="py-2.5 px-3">তারিখ</th>
                  <th className="py-2.5 px-3">শিক্ষার্থীর নাম ও আইডি</th>
                  <th className="py-2.5 px-3">কোর্স ও ব্যাচ</th>
                  <th className="py-2.5 px-3 text-right">আদায়কৃত টাকা</th>
                  <th className="py-2.5 px-3 text-right">সমাপনী বকেয়া</th>
                  <th className="py-2.5 px-3 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {voucherHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-3 font-mono font-bold text-indigo-700">
                      {item.voucherNo}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        রশিদ: {item.billNo}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-mono text-[11px]">
                      {item.date}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-800 block">{item.studentName}</span>
                      <span className="text-[10px] font-mono text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                        {item.studentId}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      <span className="block">{item.courseName}</span>
                      <span className="text-[10px] text-slate-400">{item.yearSemester}</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-black text-emerald-700">
                      ৳{item.totalCollected.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-rose-600">
                      ৳{item.netClosingDue.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openPrintWindow(item)}
                          className="text-slate-600 hover:text-emerald-700 p-1.5 rounded-lg hover:bg-emerald-50 transition cursor-pointer"
                          title="মানি রসিদ প্রিন্ট"
                        >
                          <Printer size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditVoucher(item)}
                          className="text-slate-600 hover:text-indigo-700 p-1.5 rounded-lg hover:bg-indigo-50 transition cursor-pointer"
                          title="ভাউচার সংশোধন / এডিট"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteVoucher(item.id)}
                          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                          title="ভাউচার মুছুন"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
