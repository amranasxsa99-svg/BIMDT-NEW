import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { verifyAdminPassword } from "../../utils/adminAuth";
import {
  Wallet,
  Plus,
  Trash2,
  Edit3,
  Printer,
  Save,
  CheckCircle2,
  Calendar,
  Clock,
  User,
  Briefcase,
  Layers,
  FileText,
  Search,
  RotateCcw,
  Receipt,
  Building2,
  TrendingUp,
  History,
  FileDown,
  Filter,
  X,
  Lock,
  AlertTriangle,
  Check
} from "lucide-react";
import { useApp } from "../../context/AppContext";

// নিবন্ধিত শিক্ষক ও কর্মকর্তা-কর্মচারীদের ডাটা টাইপ
export interface RegisteredPerson {
  id: string;
  name: string;
  designation: string;
  department?: string;
  roleType?: string;
}

// লোকালস্টোরেজ থেকে সকল নিবন্ধিত শিক্ষক ও কর্মকর্তা-কর্মচারীদের ডাটাবেজ একীভূতকরণ
export function loadAllRegisteredPersons(): RegisteredPerson[] {
  const seenIds = new Set<string>();
  const list: RegisteredPerson[] = [];

  // ১. শিক্ষকদের ডাটাবেজ স্ক্যান ("bimdt_teachers_list", "teachers_database", "erp_teachers_list")
  const teacherKeys = ["bimdt_teachers_list", "teachers_database", "erp_teachers_list"];
  for (const key of teacherKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            const id = (item.id || item.teacherId || "").trim();
            if (id && !seenIds.has(id.toUpperCase())) {
              seenIds.add(id.toUpperCase());
              list.push({
                id,
                name: item.nameBangla || item.nameBn || item.name || "সম্মানিত শিক্ষক",
                designation: item.designation || "প্রভাষক (Lecturer)",
                department: item.department || "মেডিকেল টেকনোলজি বিভাগ",
                roleType: "শিক্ষক"
              });
            }
          }
        }
      }
    } catch {
      // ignore parsing error
    }
  }

  // ২. কর্মকর্তা ও কর্মচারীদের ডাটাবেজ স্ক্যান ("bimdt_staff_list", "employees_database", "erp_staff_list")
  const staffKeys = ["bimdt_staff_list", "employees_database", "erp_staff_list"];
  for (const key of staffKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            const id = (item.id || item.employeeId || "").trim();
            if (id && !seenIds.has(id.toUpperCase())) {
              seenIds.add(id.toUpperCase());
              const isOfficer = item.employeeType === "কর্মকর্তা";
              list.push({
                id,
                name: item.nameBn || item.name || item.nameBangla || "কর্মী / কর্মকর্তা",
                designation: item.designation || (isOfficer ? "প্রশাসনিক কর্মকর্তা" : "অফিস সহকারী"),
                department: item.department || "প্রশাসন ও হিসাব শাখা",
                roleType: isOfficer ? "কর্মকর্তা" : "কর্মচারী"
              });
            }
          }
        }
      }
    } catch {
      // ignore parsing error
    }
  }

  // ৩. প্রাথমিক ডিফল্ট শিক্ষক ও স্টাফ ডাটাবেজ (যদি লোকাল স্টোরেজ শুরুতে ফাঁকা থাকে)
  const defaultPeople: RegisteredPerson[] = [
    { id: "EMP-101", name: "ড. মোস্তাফিজুর রহমান", designation: "অধ্যক্ষ", department: "প্রশাসন", roleType: "অধ্যক্ষ" },
    { id: "EMP-102", name: "মো: আরিফুল ইসলাম", designation: "অফিস সহকারী", department: "অফিস", roleType: "কর্মচারী" },
    { id: "EMP-103", name: "ইঞ্জি. মো: কামরুল হাসান", designation: "ল্যাব ইন-চার্জ", department: "ল্যাব", roleType: "কর্মকর্তা" },
    { id: "EMP-104", name: "ফারহানা সুলতানা", designation: "অ্যাকাউন্টিং অফিসার", department: "হিসাব শাখা", roleType: "কর্মকর্তা" },
    { id: "EMP-105", name: "জাফরুল হক", designation: "অফিস সহায়ক (পিয়ন)", department: "প্রশাসন", roleType: "কর্মচারী" },
    { id: "TCH-2026-01", name: "ইঞ্জি. মো: তানভীর আহমেদ", designation: "বিভাগীয় প্রধান", department: "Diploma in Medical Technology", roleType: "শিক্ষক" },
    { id: "TCH-2026-02", name: "মোছা: নাজমুন নাহার", designation: "প্রভাষক", department: "Pharmacy Department", roleType: "শিক্ষক" },
    { id: "TCH-2026-03", name: "মো: হাসিবুর রহমান", designation: "প্রদর্শক / ইনস্ট্রাক্টর", department: "Dental Technology", roleType: "শিক্ষক" },
    { id: "STF-2026-187", name: "মোঃ রফিকুল ইসলাম", designation: "হিসাবরক্ষক (Accountant)", department: "হিসাব ও অর্থ শাখা", roleType: "কর্মকর্তা" }
  ];

  for (const person of defaultPeople) {
    if (!seenIds.has(person.id.toUpperCase())) {
      seenIds.add(person.id.toUpperCase());
      list.push(person);
    }
  }

  return list;
}

export interface ExpenseSectorItem {
  id: number;
  sectorName: string;
  amount: string | number;
  description: string;
}

export interface IntegratedExpenseVoucher {
  id: number;
  voucherNo: string;
  billNo: string;
  empId: string;
  personName: string;
  designation: string;
  paymentMethod: string;
  expenseDate: string;
  expenseTime: string;
  generalNote: string;
  totalAmount: number;
  sectors: ExpenseSectorItem[];
}

export interface NormalizedExpenseRecord {
  key: string;
  voucherId: string | number;
  voucherNo: string;
  billNo: string;
  date: string;
  personName: string;
  designation: string;
  empId: string;
  sectorName: string;
  amount: number;
  description: string;
  paymentMethod?: string;
}

interface IntegratedAccountsExpenseModuleProps {
  onSwitchToIncome?: () => void;
}

export default function IntegratedAccountsExpenseModule({ onSwitchToIncome }: IntegratedAccountsExpenseModuleProps) {
  const { expenseVouchers: liftedVouchers, setExpenseVouchers: setLiftedVouchers } = useApp();
  // প্রতিষ্ঠান তথ্য
  const institution = {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
    email: "info.bimdt@gmail.com"
  };

  const [notification, setNotification] = useState("");
  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // এডিটিং মোড স্টেট
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // ১. ফর্ম স্টেটসমূহ
  const [voucherNo, setVoucherNo] = useState("EXP-2026-101");
  const [billNo, setBillNo] = useState("");
  const [empId, setEmpId] = useState("");
  const [personName, setPersonName] = useState("");
  const [designation, setDesignation] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("ক্যাশ (নগদ)");
  const [expenseDate, setExpenseDate] = useState("2026-09-20");
  const [expenseTime, setExpenseTime] = useState("11:30 AM");
  const [generalNote, setGeneralNote] = useState("");

  // শিক্ষক ও কর্মকর্তা-কর্মচারীদের ডাটাবেজ স্টেট
  const [registeredPersons, setRegisteredPersons] = useState<RegisteredPerson[]>(() => loadAllRegisteredPersons());

  useEffect(() => {
    const handleStorageUpdate = () => {
      setRegisteredPersons(loadAllRegisteredPersons());
    };
    window.addEventListener("storage", handleStorageUpdate);
    return () => window.removeEventListener("storage", handleStorageUpdate);
  }, []);

  // ২. ডায়নামিক মাল্টিপল খাত তালিকা
  const [expenseSectors, setExpenseSectors] = useState<ExpenseSectorItem[]>([
    { id: 1, sectorName: "", amount: "", description: "" }
  ]);

  // ৩. ভাউচার হিস্ট্রি স্টেট (AppContext ও Global Persistence-এ লিফটেড)
  const voucherList = liftedVouchers as IntegratedExpenseVoucher[];
  const setVoucherList = setLiftedVouchers as React.Dispatch<React.SetStateAction<IntegratedExpenseVoucher[]>>;

  // =========================================================================
  // খাতভিত্তিক ব্যয়ের হিস্ট্রি ও অডিট মডাল স্টেট
  // =========================================================================
  const [showSectorModal, setShowSectorModal] = useState(false);
  const [periodType, setPeriodType] = useState<"daily" | "monthly" | "yearly" | "range" | "all">("monthly");
  const [selectedDate, setSelectedDate] = useState("2026-09-24");
  const [selectedMonth, setSelectedMonth] = useState("2026-09");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [fromDate, setFromDate] = useState("2026-09-01");
  const [toDate, setToDate] = useState("2026-09-24");
  const [selectedSector, setSelectedSector] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // পাসওয়ার্ড-লকড "তথ্য মুছুন (লক রিসেট)" ও অডিট স্টেটমেন্ট ক্লিয়ার স্টেট (Capture 57_3 & 61)
  const [isSecurityResetModalOpen, setIsSecurityResetModalOpen] = useState(false);
  const [securityPin, setSecurityPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [isPinVerified, setIsPinVerified] = useState(false);
  const [showPinPassword, setShowPinPassword] = useState(false);

  // তাৎক্ষণিক "সার্চ মুছুন" কুইক অ্যাকশন হ্যান্ডলার (পাসওয়ার্ড ছাড়া সরাসরি কার্যকর)
  const handleQuickClearSearch = () => {
    setSearchQuery("");
    if (searchInputRef.current) {
      searchInputRef.current.value = "";
    }
  };

  // সিকিউরিটি রিসেট মডাল ওপেন
  const openSecurityResetModal = () => {
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
    setIsSecurityResetModalOpen(true);
  };

  // মাস্টার অ্যাডমিন পাসওয়ার্ড ভেরিফিকেশন (একক উৎস adminAuth.ts)
  const verifyAdminPin = (pin: string) => {
    return verifyAdminPassword(pin);
  };

  const handleVerifyPinOnly = (e?: React.FormEvent | React.MouseEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if (verifyAdminPin(securityPin)) {
      setIsPinVerified(true);
      setPinError("");
    } else {
      setPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
    }
  };

  // অপশন ক: সার্চ ও ফিল্টার ক্লিয়ার (Restore Audit View)
  const handleExecuteOptionA = () => {
    if (!isPinVerified && !verifyAdminPin(securityPin)) {
      setPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
      return;
    }
    setSearchQuery("");
    if (searchInputRef.current) searchInputRef.current.value = "";
    setSelectedSector("all");
    showNotify("সার্চ ও ব্যয়ের খাত ফিল্টার মুছে সম্পূর্ণ অডিট বিবরণী তালিকা পুনঃস্থাপন করা হয়েছে!");
    setIsSecurityResetModalOpen(false);
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
  };

  // অপশন খ: টেস্ট ভাউচার ও ব্যয় ডাটা মুছে ০ করুন (Capture 61 State)
  const handleExecuteOptionB = () => {
    if (!isPinVerified && !verifyAdminPin(securityPin)) {
      setPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
      return;
    }

    // ১. সার্চ ও ফিল্টার রিসেট
    setSearchQuery("");
    if (searchInputRef.current) searchInputRef.current.value = "";
    setSelectedSector("all");

    // ২. টেস্ট ভাউচার ও ব্যয়ের ডাটা লোকালস্টোরেজ থেকে মুছুন (Capture 61 স্টেট)
    try {
      localStorage.setItem("bimdt_expense_vouchers", "[]");
      localStorage.setItem("expense_records", "[]");
      localStorage.setItem("erp_expense_vouchers_list", "[]");
      localStorage.setItem("erp_integrated_expense_vouchers", "[]");
      localStorage.setItem("erp_expense_records", "[]");
      localStorage.setItem("debit_vouchers", "[]");
      localStorage.setItem("erp_modern_expense_db", "[]");
    } catch (e) {
      console.error("Storage error:", e);
    }

    // ৩. কম্পোনেন্ট স্টেট শূন্য করা
    setAllExpenses([]);

    // ৪. ইভেন্ট ব্রডকাস্ট করে সকল মডিউলে সিঙ্ক
    try {
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("bimdt_expenses_updated"));
      window.dispatchEvent(new Event("bimdt_vouchers_updated"));
      window.dispatchEvent(new Event("bimdt_db_purged"));
    } catch (e) {
      console.error("Dispatch error:", e);
    }

    showNotify("টেস্ট ব্যয় ভাউচার ও অডিট স্টেটমেন্ট সফলভাবে মুছে ০ (শূন্য) করা হয়েছে! (Capture 61)");
    setIsSecurityResetModalOpen(false);
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
  };

  const [allExpenses, setAllExpenses] = useState<NormalizedExpenseRecord[]>([]);

  // লোকাল স্টোরেজ থেকে ব্যয় ডেবিট ভাউচার অটো-সিঙ্ক
  const syncExpenseStorage = useCallback(() => {
    const keys = [
      "bimdt_expense_vouchers",
      "expense_records",
      "erp_integrated_expense_vouchers",
      "erp_expense_records",
      "debit_vouchers"
    ];
    let rawList: any[] = [];
    keys.forEach((key) => {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed)) {
            rawList = [...rawList, ...parsed];
          }
        } catch (e) {
          console.error("Error reading localStorage key", key, e);
        }
      }
    });

    if (voucherList && voucherList.length > 0) {
      rawList = [...rawList, ...voucherList];
    }

    const normalized: NormalizedExpenseRecord[] = [];
    const seenKeys = new Set<string>();

    rawList.forEach((item, vIdx) => {
      if (!item) return;
      const vNo = item.voucherNo || item.voucher_no || `EXP-${vIdx + 1}`;
      const bNo = item.billNo || item.invoiceNo || item.memoNo || "N/A";
      const dt = item.expenseDate || item.date || item.paymentDate || "2026-09-24";
      const pName = item.personName || item.payee || item.recipient || item.name || "সাধারণ খরচকারী";
      const desig = item.designation || item.role || "কর্মকর্তা";
      const eId = item.empId || item.employeeId || "";
      const pMethod = item.paymentMethod || "নগদ (ক্যাশ)";

      if (Array.isArray(item.sectors) && item.sectors.length > 0) {
        item.sectors.forEach((sec: any, sIdx: number) => {
          const sName = (
            typeof sec === "object"
              ? (sec.sectorName || sec.sector || sec.name || sec.category || sec.title || "অন্যান্য খরচ")
              : String(sec || "অন্যান্য খরচ")
          ).trim();
          const amt = Number(sec.amount || 0);
          const desc = sec.description || sec.note || item.generalNote || "";
          const uKey = `${vNo}_${dt}_${sName}_${amt}_${sIdx}`;
          if (!seenKeys.has(uKey)) {
            seenKeys.add(uKey);
            normalized.push({
              key: uKey,
              voucherId: item.id || vNo,
              voucherNo: vNo,
              billNo: bNo,
              date: dt,
              personName: pName,
              designation: desig,
              empId: eId,
              sectorName: sName,
              amount: amt,
              description: desc,
              paymentMethod: pMethod
            });
          }
        });
      } else {
        const sName = (item.sector || item.sectorName || item.category || item.expenseSector || item.expenseCategory || "সাধারণ ব্যয়").trim();
        const amt = Number(item.amount || item.totalAmount || 0);
        const desc = item.note || item.description || item.remarks || "";
        const uKey = `${vNo}_${dt}_${sName}_${amt}`;
        if (!seenKeys.has(uKey)) {
          seenKeys.add(uKey);
          normalized.push({
            key: uKey,
            voucherId: item.id || vNo,
            voucherNo: vNo,
            billNo: bNo,
            date: dt,
            personName: pName,
            designation: desig,
            empId: eId,
            sectorName: sName,
            amount: amt,
            description: desc,
            paymentMethod: pMethod
          });
        }
      }
    });

    setAllExpenses(normalized);
  }, [voucherList]);

  useEffect(() => {
    syncExpenseStorage();
    window.addEventListener("storage", syncExpenseStorage);
    window.addEventListener("focus", syncExpenseStorage);
    return () => {
      window.removeEventListener("storage", syncExpenseStorage);
      window.removeEventListener("focus", syncExpenseStorage);
    };
  }, [syncExpenseStorage]);

  // ফিল্টার ড্রপডাউনের জন্য ডায়নামিক ব্যয়ের খাতের তালিকা (লোকাল স্টোরেজের সকল ভাউচার থেকে সংগৃহীত)
  const availableSectors = useMemo(() => {
    const sectorSet = new Set<string>();

    // ১. allExpenses থেকে সংগৃহীত খাত
    allExpenses.forEach((item) => {
      const s = (item.sectorName || "").trim();
      if (s) sectorSet.add(s);
    });

    // ২. লোকাল স্টোরেজ 'bimdt_expense_vouchers' ও 'expense_records' সরাসরি স্ক্যান
    const storageKeys = [
      "bimdt_expense_vouchers",
      "expense_records",
      "erp_integrated_expense_vouchers"
    ];

    storageKeys.forEach((key) => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach((voucher: any) => {
              if (!voucher || typeof voucher !== "object") return;
              // চেক sectors অ্যারে
              if (Array.isArray(voucher.sectors)) {
                voucher.sectors.forEach((sec: any) => {
                  const s = (
                    typeof sec === "object"
                      ? (sec.sectorName || sec.sector || sec.name || sec.category || "")
                      : String(sec || "")
                  ).trim();
                  if (s) sectorSet.add(s);
                });
              }
              // চেক items অ্যারে
              if (Array.isArray(voucher.items)) {
                voucher.items.forEach((sec: any) => {
                  const s = (
                    typeof sec === "object"
                      ? (sec.sectorName || sec.sector || sec.name || sec.category || "")
                      : String(sec || "")
                  ).trim();
                  if (s) sectorSet.add(s);
                });
              }
              // চেক ডিরেক্ট ফিল্ড
              const directSec = (
                voucher.sectorName ||
                voucher.sector ||
                voucher.category ||
                voucher.expenseSector ||
                voucher.expenseCategory ||
                ""
              ).trim();
              if (directSec) sectorSet.add(directSec);
            });
          }
        }
      } catch (e) {
        console.error(`Error reading sectors from ${key}:`, e);
      }
    });

    // ৩. বাংলা বর্ণানুক্রমিকভাবে সাজানো (Alphabetical sorting)
    return Array.from(sectorSet).sort((a, b) => a.localeCompare(b, "bn"));
  }, [allExpenses]);

  // ফিল্টার করা ডেটা
  const filteredExpenses = useMemo(() => {
    return allExpenses.filter((item) => {
      if (selectedSector !== "all" && item.sectorName !== selectedSector) {
        return false;
      }

      const itemDate = item.date || "";
      if (periodType === "daily") {
        if (itemDate !== selectedDate) return false;
      } else if (periodType === "monthly") {
        if (!itemDate.startsWith(selectedMonth)) return false;
      } else if (periodType === "yearly") {
        if (!itemDate.startsWith(selectedYear)) return false;
      } else if (periodType === "range") {
        if (fromDate && itemDate < fromDate) return false;
        if (toDate && itemDate > toDate) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const vNo = String(item?.voucherNo || "");
        const pName = String(item?.personName || "");
        const desig = String(item?.designation || "");
        const sName = String(item?.sectorName || "");
        const desc = String(item?.description || "");
        const bNo = String(item?.billNo || "");
        const match =
          vNo.toLowerCase().includes(q) ||
          pName.toLowerCase().includes(q) ||
          desig.toLowerCase().includes(q) ||
          sName.toLowerCase().includes(q) ||
          desc.toLowerCase().includes(q) ||
          bNo.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [allExpenses, selectedSector, periodType, selectedDate, selectedMonth, selectedYear, fromDate, toDate, searchQuery]);

  // সামারি কার্ড মেট্রিক্স
  const totalExpenseAmount = useMemo(() => {
    return (filteredExpenses || []).reduce((sum, item) => sum + (Number(item?.amount) || 0), 0);
  }, [filteredExpenses]);

  const uniqueVouchersCount = useMemo(() => {
    return new Set((filteredExpenses || []).map((item) => item?.voucherNo || "")).size;
  }, [filteredExpenses]);

  const activeSectorsCount = useMemo(() => {
    return new Set((filteredExpenses || []).map((item) => item?.sectorName || "")).size;
  }, [filteredExpenses]);

  // খাত অনুযায়ী গ্রুপ করা ডাটা
  const groupedBySector = useMemo(() => {
    const groups: Record<string, { sectorName: string; totalAmount: number; items: NormalizedExpenseRecord[] }> = {};

    filteredExpenses.forEach((item) => {
      if (!groups[item.sectorName]) {
        groups[item.sectorName] = {
          sectorName: item.sectorName,
          totalAmount: 0,
          items: []
        };
      }
      groups[item.sectorName].totalAmount += item.amount;
      groups[item.sectorName].items.push(item);
    });

    return Object.values(groups).sort((a, b) => b.totalAmount - a.totalAmount);
  }, [filteredExpenses]);

  // প্রিন্ট এবং পিডিএফ হ্যান্ডলার
  const handlePrintOrPdfSectorHistory = (isPdfMode: boolean) => {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন!");
      return;
    }

    let filterDesc = "";
    if (periodType === "daily") filterDesc = `নির্দিষ্ট দিন: ${selectedDate}`;
    else if (periodType === "monthly") filterDesc = `মাসিক: ${selectedMonth}`;
    else if (periodType === "yearly") filterDesc = `বাৎসরিক: ${selectedYear}`;
    else if (periodType === "range") filterDesc = `তারিখ পরিসীমা: ${fromDate} হতে ${toDate}`;
    else filterDesc = "সকল সময়";

    const sectorDesc = selectedSector === "all" ? "সকল ব্যয়ের খাত" : selectedSector;

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${isPdfMode ? "পিডিএফ সেভ - খাতভিত্তিক ব্যয়ের হিস্ট্রি স্টেটমেন্ট" : "প্রিন্ট - খাতভিত্তিক ব্যয়ের হিস্ট্রি স্টেটমেন্ট"}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          * { box-sizing: border-box; }
          body {
            font-family: 'Kalpurush', sans-serif, Arial;
            color: #0f172a;
            margin: 0;
            padding: 8px;
            font-size: 10pt;
            line-height: 1.4;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .header h1 {
            margin: 0;
            color: #0f766e;
            font-size: 16pt;
            font-weight: bold;
          }
          .header p {
            margin: 3px 0;
            font-size: 9.5pt;
            color: #475569;
          }
          .doc-badge {
            text-align: center;
            margin: 10px 0;
          }
          .doc-badge span {
            background: #0f766e;
            color: #ffffff;
            padding: 5px 22px;
            border-radius: 6px;
            font-weight: bold;
            font-size: 11pt;
            letter-spacing: 0.5px;
          }
          .meta-strip {
            display: flex;
            justify-content: space-between;
            background: #f1f5f9;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 6px 12px;
            margin-bottom: 14px;
            font-size: 9.5pt;
          }
          .summary-grid {
            display: flex;
            gap: 12px;
            margin-bottom: 16px;
          }
          .summary-box {
            flex: 1;
            padding: 8px 12px;
            border-radius: 6px;
            border: 1px solid #cbd5e1;
            text-align: center;
          }
          .summary-title {
            font-size: 8.5pt;
            color: #64748b;
            font-weight: bold;
            margin-bottom: 4px;
          }
          .summary-value {
            font-size: 13pt;
            font-weight: bold;
            color: #0f172a;
          }
          .card-exp { background: #fff1f2; border-color: #fecdd3; }
          .card-vouch { background: #f0fdfa; border-color: #99f6e4; }
          .card-sec { background: #eef2ff; border-color: #c7d2fe; }
          .sector-section {
            margin-bottom: 16px;
            page-break-inside: avoid;
          }
          .sector-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #f8fafc;
            border: 1px solid #94a3b8;
            border-bottom: none;
            padding: 6px 10px;
            border-top-left-radius: 5px;
            border-top-right-radius: 5px;
          }
          .sector-name {
            font-size: 10.5pt;
            font-weight: bold;
            color: #0f766e;
          }
          .sector-total-badge {
            font-size: 9.5pt;
            font-weight: bold;
            color: #b91c1c;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 9pt;
          }
          th, td {
            border: 1px solid #94a3b8;
            padding: 5px 8px;
            text-align: left;
          }
          th {
            background: #e2e8f0;
            font-weight: bold;
            color: #1e293b;
          }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .font-mono { font-family: monospace, Courier; font-size: 9.5pt; }
          .subtotal-row {
            background: #f8fafc;
            font-weight: bold;
          }
          .grand-total-box {
            margin-top: 14px;
            padding: 8px 12px;
            background: #0f766e;
            color: #fff;
            border-radius: 6px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 11pt;
            font-weight: bold;
          }
          .signs {
            margin-top: 55px;
            display: flex;
            justify-content: space-between;
            text-align: center;
            font-size: 9pt;
            page-break-inside: avoid;
          }
          .sign-line {
            border-top: 1px dashed #475569;
            width: 140px;
            padding-top: 4px;
          }
          .pdf-hint {
            display: none;
          }
          @media screen {
            .pdf-hint {
              display: block;
              background: #fef08a;
              color: #854d0e;
              padding: 8px;
              text-align: center;
              font-size: 11px;
              font-weight: bold;
              margin-bottom: 10px;
              border-radius: 4px;
            }
          }
        </style>
      </head>
      <body>
        ${isPdfMode ? '<div class="pdf-hint">💡 ব্রাউজারের প্রিন্ট ডায়ালগ ওপেন হলে Destination থেকে <strong>"Save as PDF"</strong> নির্বাচন করুন।</div>' : ''}
        <div class="header">
          <h1>${institution.nameBn}</h1>
          <p>${institution.address} | ${institution.email}</p>
        </div>

        <div class="doc-badge">
          <span>খাতভিত্তিক ব্যয় ও হিসাব নিরীক্ষণ অডিট হিস্ট্রি</span>
        </div>

        <div class="meta-strip">
          <div><strong>সময়সীমা:</strong> ${filterDesc}</div>
          <div><strong>খাত:</strong> ${sectorDesc}</div>
          <div><strong>প্রতিবেদন তারিখ:</strong> ${new Date().toLocaleDateString('bn-BD')}</div>
        </div>

        <div class="summary-grid">
          <div class="summary-box card-exp">
            <div class="summary-title">মোট ব্যয়ের পরিমাণ</div>
            <div class="summary-value" style="color: #b91c1c;">৳${totalExpenseAmount.toLocaleString()}</div>
          </div>
          <div class="summary-box card-vouch">
            <div class="summary-title">সর্বমোট ভাউচার সংখ্যা</div>
            <div class="summary-value" style="color: #0f766e;">${uniqueVouchersCount} টি</div>
          </div>
          <div class="summary-box card-sec">
            <div class="summary-title">সক্রিয় খাতের সংখ্যা</div>
            <div class="summary-value" style="color: #4338ca;">${activeSectorsCount} টি</div>
          </div>
        </div>

        ${groupedBySector.length === 0 ? `
          <div style="text-align: center; padding: 30px; border: 1px dashed #cbd5e1; border-radius: 6px; color: #64748b;">
            নির্বাচিত সময়সীমা বা খাতে কোনো ব্যয়ের রেকর্ড পাওয়া যায়নি।
          </div>
        ` : groupedBySector.map((group) => `
          <div class="sector-section">
            <div class="sector-header">
              <span class="sector-name">খাত: ${group.sectorName} (${group.items.length} টি ভাউচার)</span>
              <span class="sector-total-badge">খাত মোট ব্যয়: ৳${group.totalAmount.toLocaleString()}</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th class="text-center" style="width: 30px;">ক্র.</th>
                  <th style="width: 110px;">ভাউচার নং</th>
                  <th style="width: 85px;">তারিখ</th>
                  <th>খরচকারী ও পদবী</th>
                  <th>বিবরণ / স্পেসিফিকেশন</th>
                  <th class="text-right" style="width: 95px;">পরিমাণ (৳)</th>
                </tr>
              </thead>
              <tbody>
                ${group.items.map((item, idx) => `
                  <tr>
                    <td class="text-center font-mono">${idx + 1}</td>
                    <td>
                      <strong>${item.voucherNo}</strong>
                      ${item.billNo && item.billNo !== 'N/A' ? `<br><small style="color: #64748b;">বিল: ${item.billNo}</small>` : ''}
                    </td>
                    <td>${item.date}</td>
                    <td>${item.personName} ${item.designation ? `(${item.designation})` : ''}</td>
                    <td>${item.description || '-'}</td>
                    <td class="text-right font-mono font-bold">৳${item.amount.toLocaleString()}</td>
                  </tr>
                `).join('')}
                <tr class="subtotal-row">
                  <td colspan="5" class="text-right">খাত মোট (${group.sectorName}):</td>
                  <td class="text-right font-mono font-bold">৳${group.totalAmount.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        `).join('')}

        ${groupedBySector.length > 0 ? `
          <div class="grand-total-box">
            <span>সর্বমোট ব্যয়ের পরিমাণ (Grand Total)</span>
            <span class="font-mono">৳${totalExpenseAmount.toLocaleString()}</span>
          </div>
        ` : ''}

        <div class="signs">
          <div><div class="sign-line">খরচকারী / প্রস্তাবক</div></div>
          <div><div class="sign-line">হিসাবরক্ষক</div></div>
          <div><div class="sign-line">নিরীক্ষক (Audit)</div></div>
          <div><div class="sign-line">অধ্যক্ষ / পরিচালক</div></div>
        </div>

        <script>
          window.onload = function() {
            window.focus();
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  // ৪. খরচকারীর আইডি নং অনুযায়ী নাম ও পদবী অটো-ফিল হওয়া
  const handleEmpIdChange = (idVal: string) => {
    setEmpId(idVal);
    const clean = idVal.trim().toUpperCase();
    if (!clean) return;

    // আইডি, অথবা অপশন টেক্সট, অথবা নাম অনুযায়ী ম্যাচিং
    const foundPerson = registeredPersons.find(
      (p) =>
        p.id.toUpperCase() === clean ||
        clean.startsWith(p.id.toUpperCase()) ||
        `${p.id} - ${p.name}`.toUpperCase().includes(clean) ||
        p.name.toLowerCase() === idVal.trim().toLowerCase()
    );
    if (foundPerson) {
      setEmpId(foundPerson.id);
      setPersonName(foundPerson.name);
      setDesignation(foundPerson.designation);
    }
  };

  // ৫. ডায়নামিক খাতের রো যোগ ও বাদ
  const handleAddSectorRow = () => {
    setExpenseSectors([
      ...expenseSectors,
      { id: Date.now(), sectorName: "", amount: "", description: "" }
    ]);
  };

  const handleRemoveSectorRow = (id: number) => {
    if (expenseSectors.length === 1) return alert("কমপক্ষে একটি খাতের ঘর থাকা বাধ্যতামূলক!");
    setExpenseSectors(expenseSectors.filter((s) => s.id !== id));
  };

  const handleSectorChange = (id: number, field: keyof ExpenseSectorItem, value: string) => {
    setExpenseSectors(
      expenseSectors.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  // লাইভ মোট খরচের হিসাব
  const grandTotal = useMemo(() => {
    return expenseSectors.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [expenseSectors]);

  // ফর্ম রিসেট
  const resetForm = () => {
    setVoucherNo(`EXP-2026-${Math.floor(100 + Math.random() * 900)}`);
    setBillNo("");
    setEmpId("");
    setPersonName("");
    setDesignation("");
    setGeneralNote("");
    setIsEditing(false);
    setEditingId(null);
    setExpenseSectors([{ id: Date.now(), sectorName: "", amount: "", description: "" }]);
  };

  // ৬. সেভ / আপডেট হ্যান্ডলার (Save Only)
  const handleSaveVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) return alert("দয়া করে খরচকারীর নাম সঠিকভাবে প্রদান করুন!");
    if (grandTotal <= 0) return alert("কমপক্ষে একটি খাতে টাকার পরিমাণ সঠিকভাবে প্রদান করুন!");

    for (const s of expenseSectors) {
      if (!s.sectorName.trim()) return alert("প্রতিটি ব্যয়ের খাতের নাম লিখুন!");
    }

    if (isEditing && editingId !== null) {
      // আপডেট করা
      const updatedList = voucherList.map((item) =>
        item.id === editingId
          ? {
              ...item,
              voucherNo,
              billNo: billNo.trim() || "N/A",
              empId: empId.trim() || "EMP-N/A",
              personName: personName.trim(),
              designation: designation.trim() || "কর্মকর্তা",
              paymentMethod,
              expenseDate,
              expenseTime,
              generalNote: generalNote.trim(),
              totalAmount: grandTotal,
              sectors: [...expenseSectors]
            }
          : item
      );
      setVoucherList(updatedList);
      localStorage.setItem("erp_integrated_expense_vouchers", JSON.stringify(updatedList));
        localStorage.setItem("bimdt_expense_vouchers", JSON.stringify(updatedList));
        localStorage.setItem("expense_records", JSON.stringify(updatedList));
        window.dispatchEvent(new Event("storage"));
        syncExpenseStorage();
        showNotify("ব্যয় ভাউচার সফলভাবে আপডেট করা হয়েছে!");
    } else {
      // নতুন ভাউচার সেভ করা
      const newVoucher: IntegratedExpenseVoucher = {
        id: Date.now(),
        voucherNo,
        billNo: billNo.trim() || "N/A",
        empId: empId.trim() || "EMP-N/A",
        personName: personName.trim(),
        designation: designation.trim() || "কর্মকর্তা",
        paymentMethod,
        expenseDate,
        expenseTime,
        generalNote: generalNote.trim(),
        totalAmount: grandTotal,
        sectors: [...expenseSectors]
      };
      const updatedList = [newVoucher, ...voucherList];
      setVoucherList(updatedList);
      localStorage.setItem("erp_integrated_expense_vouchers", JSON.stringify(updatedList));
      localStorage.setItem("bimdt_expense_vouchers", JSON.stringify(updatedList));
      localStorage.setItem("expense_records", JSON.stringify(updatedList));
      window.dispatchEvent(new Event("storage"));
      syncExpenseStorage();
      showNotify("নতুন ব্যয় ভাউচার সফলভাবে ডাটাবেজে সংরক্ষিত হয়েছে!");
    }

    resetForm();
  };

  // ৭. এডিট বাটন হ্যান্ডলার
  const handleStartEdit = (voucher: IntegratedExpenseVoucher) => {
    setIsEditing(true);
    setEditingId(voucher.id);
    setVoucherNo(voucher.voucherNo);
    setBillNo(voucher.billNo === "N/A" ? "" : voucher.billNo);
    setEmpId(voucher.empId === "EMP-N/A" ? "" : voucher.empId);
    setPersonName(voucher.personName);
    setDesignation(voucher.designation);
    setPaymentMethod(voucher.paymentMethod);
    setExpenseDate(voucher.expenseDate);
    setExpenseTime(voucher.expenseTime || "");
    setGeneralNote(voucher.generalNote || "");
    setExpenseSectors(voucher.sectors.map((s, idx) => ({ ...s, id: idx + 1 })));
    window.scrollTo({ top: 0, behavior: "smooth" });
    showNotify(`ভাউচার "${voucher.voucherNo}" সম্পাদনার জন্য লোড করা হয়েছে!`);
  };

  // ৮. অফিশিয়াল প্রিন্ট বাটন হ্যান্ডলার (Print Only)
  const handlePrintVoucher = (data: IntegratedExpenseVoucher | null = null) => {
    const vData = data || {
      voucherNo,
      billNo: billNo || "N/A",
      empId: empId || "EMP-N/A",
      personName: personName || "সাধারণ খরচকারী",
      designation: designation || "কর্মকর্তা",
      paymentMethod,
      expenseDate,
      expenseTime,
      generalNote,
      totalAmount: grandTotal,
      sectors: expenseSectors.filter((s) => s.sectorName.trim())
    };

    if (!data && grandTotal <= 0) return alert("প্রিন্ট করার জন্য খাত ও টাকার পরিমাণ পূরণ করুন!");

    const printWin = window.open("", "_blank");
    if (!printWin) return alert("ব্রাউজারের পপ-আপ আনব্লক করুন!");

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>ডেবিট ভাউচার - ${vData.voucherNo}</title>
        <style>
          @page { size: A4 portrait; margin: 12mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', sans-serif; color: #0f172a; margin: 0; padding: 12px; font-size: 11pt; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 6px; }
          .header h2 { margin: 0; color: #1e3a8a; font-size: 16pt; }
          .header p { margin: 3px 0; font-size: 9.5pt; color: #475569; }
          .badge { text-align: center; margin: 12px 0; }
          .badge span { background: #0d9488; color: #fff; padding: 4px 22px; border-radius: 6px; font-weight: bold; font-size: 12pt; }
          .meta-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10.5pt; }
          .meta-table td { padding: 4px 6px; }
          table.items { width: 100%; border-collapse: collapse; margin-top: 14px; }
          table.items th, table.items td { border: 1px solid #475569; padding: 7px 10px; text-align: left; font-size: 10pt; }
          table.items th { background: #f1f5f9; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .note-box { margin-top: 14px; padding: 8px 12px; border: 1px dashed #94a3b8; border-radius: 6px; font-size: 9.5pt; background: #fafafa; }
          .signs { margin-top: 65px; display: flex; justify-content: space-between; text-align: center; font-size: 9.5pt; }
          .sign-line { border-top: 1px dashed #334155; width: 160px; padding-top: 4px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>${institution.nameBn}</h2>
          <p>${institution.address} | ${institution.email}</p>
        </div>
        <div class="badge"><span>অফিসিয়াল ব্যয় / ডেবিট ভাউচার</span></div>

        <table class="meta-table">
          <tr>
            <td><strong>ভাউচার নং:</strong> ${vData.voucherNo}</td>
            <td class="text-right"><strong>খরচের তারিখ:</strong> ${vData.expenseDate} ${vData.expenseTime || ""}</td>
          </tr>
          <tr>
            <td><strong>বিল / চালান নং:</strong> ${vData.billNo}</td>
            <td class="text-right"><strong>পেমেন্ট মাধ্যম:</strong> ${vData.paymentMethod}</td>
          </tr>
          <tr>
            <td colspan="2">
              <strong>খরচকারীর আইডি ও নাম:</strong> [${vData.empId}] ${vData.personName} (${vData.designation})
            </td>
          </tr>
        </table>

        <table class="items">
          <thead>
            <tr>
              <th class="text-center" style="width: 35px;">ক্র.</th>
              <th>ব্যয়ের খাতসমূহ</th>
              <th>সুনির্দিষ্ট কাজের বিবরণ / স্পেসিফিকেশন</th>
              <th class="text-right">টাকার পরিমাণ (৳)</th>
            </tr>
          </thead>
          <tbody>
            ${vData.sectors
              .map(
                (sec, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td><strong>${sec.sectorName}</strong></td>
                <td>${sec.description || "-"}</td>
                <td class="text-right font-mono">৳${Number(sec.amount).toLocaleString()}</td>
              </tr>
            `
              )
              .join("")}
            <tr style="font-weight: bold; background: #f8fafc;">
              <td colspan="3" class="text-right">সর্বমোট ব্যয়:</td>
              <td class="text-right font-mono">৳${vData.totalAmount.toLocaleString()}</td>
            </tr>
          </tbody>
        </table>

        ${vData.generalNote ? `<div class="note-box"><strong>সাধারণ নোট / মন্তব্য:</strong> ${vData.generalNote}</div>` : ""}

        <div class="signs">
          <div><div class="sign-line">খরচকারী / প্রাপক</div></div>
          <div><div class="sign-line">হিসাবরক্ষক</div></div>
          <div><div class="sign-line">অধ্যক্ষ / পরিচালক</div></div>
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
  };

  return (
    <div className="space-y-6 text-xs text-slate-800 font-sans">
      {/* ফ্লোটিং নোটিফিকেশন */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-[#0f172a] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-teal-500/50 text-xs font-bold animate-in fade-in">
          <CheckCircle2 size={16} className="text-teal-400" />
          {notification}
        </div>
      )}

      {/* শীর্ষ সমন্বিত মেনুবার (আয় ব্যবস্থাপনা এবং নতুন পেস্ট রঙের ব্যয় ব্যবস্থাপনা বাটন) */}
      <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2.5">
          {/* পেস্ট রঙের আয় ব্যবস্থাপনা বাটন */}
          <button
            type="button"
            onClick={() => onSwitchToIncome && onSwitchToIncome()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
          >
            <TrendingUp size={15} className="text-teal-600" />
            <span>আয় ব্যবস্থাপনা</span>
          </button>

          {/* নতুন যুক্ত হওয়া পেস্ট রঙের ব্যয় ব্যবস্থাপনা বাটন (সক্রিয়) */}
          <button
            type="button"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-teal-600 text-white shadow-md shadow-teal-600/30 transition cursor-pointer"
          >
            <Wallet size={15} />
            <span>ব্যয় ব্যবস্থাপনা (সমন্বিত ডেবিট ভাউচার)</span>
          </button>
        </div>

        <span className="hidden sm:inline-block text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
          আইডি অটো-ডিটেকশন ও মাল্টি-খাত সক্রিয়
        </span>
      </div>

      {/* মূল কার্যক্ষেত্র: সম্পূর্ণ উল্লম্ব স্ট্যাক লেআউট */}
      <div className="w-full flex flex-col space-y-6" style={{ display: "flex", flexDirection: "column", width: "100%", gap: "24px" }}>
        {/* ৪. উপরে: নতুন ব্যয় ব্যবস্থাপনা ভাউচার */}
        <div className="w-full" style={{ width: "100%", display: "block" }}>
          <div className="w-full bg-white rounded-3xl border border-teal-100 shadow-xl shadow-slate-100 overflow-hidden">
            {/* ফরম হেডার */}
          <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-700 p-5 text-white flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                <Wallet size={18} className="text-teal-100" />
              </div>
              <div>
                <h3 className="text-sm font-black tracking-tight">
                  {isEditing ? "ব্যয় ভাউচার সম্পাদনা (Edit Mode)" : "নতুন ব্যয় ব্যবস্থাপনা ভাউচার"}
                </h3>
                <p className="text-[11px] text-teal-100/80">আইডি দিয়ে নাম-পদবী অটো-ফিল ও একাধিক খাত এন্ট্রি</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isEditing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-white/20 hover:bg-white/30 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  <RotateCcw size={12} /> এডিট বাতিল
                </button>
              )}

              {/* খাতভিত্তিক ব্যয়ের হিস্ট্রি বাটন */}
              <button
                type="button"
                onClick={() => {
                  syncExpenseStorage();
                  setShowSectorModal(true);
                }}
                className="bg-white text-teal-900 hover:bg-teal-50 border border-white/40 px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition shadow-xs text-xs"
              >
                <History size={14} className="text-teal-700" />
                <span>খাতভিত্তিক ব্যয়ের হিস্ট্রি</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveVoucher} className="p-6 space-y-4">
            {/* সারি ১: ভাউচার নং ও বিল/চালান নং */}
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  ব্যয়ের ভাউচার নং *
                </label>
                <input
                  type="text"
                  required
                  value={voucherNo}
                  onChange={(e) => setVoucherNo(e.target.value)}
                  className="w-full bg-teal-50/50 border border-teal-200 focus:border-teal-500 rounded-xl px-3 py-2 font-mono font-bold text-xs text-teal-900 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  ব্যয়ের ভাউচার নং *
                </label>
                <input
                  type="text"
                  readOnly
                  value={voucherNo}
                  onChange={(e) => setVoucherNo(e.target.value)}
                  className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono font-bold text-sm sm:text-base text-slate-950 outline-none shadow-2xs"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  বিল / চালান / রশিদ নং
                </label>
                <input
                  type="text"
                  placeholder="যেমন: INV-2026 বা মেমো নং"
                  value={billNo}
                  onChange={(e) => setBillNo(e.target.value)}
                  className="w-full bg-white border border-slate-300 focus:border-teal-500 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs transition"
                />
              </div>
            </div>

            {/* সারি ২: খরচকারীর আইডি নং (অটো-ফিল ট্রিকার), নাম ও পদবী */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-300 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <label className="block text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1">
                  <User size={14} className="text-teal-700" /> খরচকারীর আইডি নং (টাইপ বা ড্রপডাউন সিলেক্ট করলে নাম-পদবী অটো আসবে) *
                </label>
                <span className="text-xs font-mono font-bold text-slate-950 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded-md">
                  যেমন: EMP-101
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* আইডি নং ইনপুট বা ড্রপডাউন সিলেক্ট */}
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">খরচকারীর আইডি নং *</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: EMP-101 বা TCH..."
                    value={empId}
                    onChange={(e) => handleEmpIdChange(e.target.value)}
                    className="w-full bg-white border-2 border-slate-300 focus:border-teal-500 rounded-xl px-3.5 py-2.5 font-mono font-bold text-sm sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                    list="teacher_staff_datalist"
                  />
                  <datalist id="teacher_staff_datalist">
                    {registeredPersons.map((person) => (
                      <option key={person.id} value={person.id}>
                        {person.id} - {person.name} ({person.designation})
                      </option>
                    ))}
                  </datalist>
                </div>

                {/* খরচকারীর নাম (স্বয়ংক্রিয় বা ম্যানুয়াল) */}
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">খরচকারীর নাম *</label>
                  <input
                    type="text"
                    required
                    placeholder="খরচকারীর নাম"
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    className="w-full text-sm font-bold sm:text-base text-slate-950 bg-slate-100 border border-slate-300 focus:border-teal-500 rounded-xl px-3.5 py-2.5 placeholder:text-slate-500 outline-none shadow-2xs"
                  />
                </div>

                {/* পদবী (স্বয়ংক্রিয় বা ম্যানুয়াল) */}
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">পদবী</label>
                  <input
                    type="text"
                    placeholder="পদবী"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full text-sm font-bold sm:text-base text-slate-950 bg-slate-100 border border-slate-300 focus:border-teal-500 rounded-xl px-3.5 py-2.5 placeholder:text-slate-500 outline-none shadow-2xs"
                  />
                </div>
              </div>
            </div>

            {/* সারি ৩: পেমেন্ট মাধ্যম, খরচের তারিখ ও সময় */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">পেমেন্টের মাধ্যম:</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 outline-none cursor-pointer shadow-2xs"
                >
                  <option>ক্যাশ (নগদ)</option>
                  <option>ব্যাংক অ্যাকাউন্ট</option>
                  <option>বিকাশ</option>
                  <option>নগদ</option>
                  <option>চেক</option>
                </select>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">খরচের তারিখ:</label>
                <input
                  type="date"
                  required
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">সময়:</label>
                <input
                  type="text"
                  value={expenseTime}
                  onChange={(e) => setExpenseTime(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                />
              </div>
            </div>

            {/* সারি ৪: ব্যয়ের খাতসমূহ ও বিবরণ (ডায়নামিক মাল্টিপল খাত সংযোজন) */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center">
                <span className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                  <Layers size={14} className="text-teal-600" /> ব্যয়ের খাতসমূহ ও বিবরণ:
                </span>
                <button
                  type="button"
                  onClick={handleAddSectorRow}
                  className="bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold px-3 py-1.5 rounded-xl border border-teal-300 text-xs flex items-center gap-1 transition cursor-pointer shadow-2xs"
                >
                  <Plus size={13} /> + আরও ব্যয়ের খাত যোগ করুন
                </button>
              </div>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {expenseSectors.map((row, idx) => (
                  <div
                    key={row.id}
                    className="bg-slate-50 border border-slate-300 p-3.5 rounded-2xl space-y-2 shadow-2xs transition"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-teal-100 text-teal-900 flex items-center justify-center font-black text-xs shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        placeholder="ব্যয়ের খাতের নাম (যেমন: শিক্ষক বেতন, ল্যাব মেরামত, আপ্যায়ন)..."
                        value={row.sectorName}
                        onChange={(e) => handleSectorChange(row.id, "sectorName", e.target.value)}
                        className="flex-1 bg-white border border-slate-300 focus:border-teal-500 px-3.5 py-2 rounded-xl text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                      />
                      <div className="relative w-36 sm:w-44 shrink-0">
                        <span className="absolute left-3 top-2 text-sm font-bold sm:text-base text-slate-950">৳</span>
                        <input
                          type="number"
                          placeholder="টাকা"
                          value={row.amount}
                          onChange={(e) => handleSectorChange(row.id, "amount", e.target.value)}
                          className="w-full bg-white border border-slate-300 focus:border-teal-500 pl-8 pr-3 py-2 rounded-xl text-sm font-bold sm:text-base font-mono text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                        />
                      </div>
                      {expenseSectors.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSectorRow(row.id)}
                          className="text-rose-500 hover:text-rose-700 p-1.5 cursor-pointer"
                          title="এই খাতটি বাদ দিন"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="এই খাতের সুনির্দিষ্ট কাজের বিবরণ বা নোট..."
                      value={row.description}
                      onChange={(e) => handleSectorChange(row.id, "description", e.target.value)}
                      className="w-full bg-white border border-slate-300 px-3.5 py-2 rounded-xl text-sm font-bold text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* সারি ৫: সাধারণ নোট / মন্তব্য */}
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                সাধারণ নোট / মন্তব্য:
              </label>
              <textarea
                rows={2}
                placeholder="ভাউচারের অতিরিক্ত কোনো বিশেষ মন্তব্য বা অনুমোদন বিবরণ..."
                value={generalNote}
                onChange={(e) => setGeneralNote(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-teal-500 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs transition"
              ></textarea>
            </div>

            {/* লাইভ টোটাল কাউন্টার বক্স */}
            <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200 p-3.5 rounded-2xl flex justify-between items-center">
              <div>
                <span className="text-xs font-bold text-teal-900 block">সর্বমোট খরচের পরিমাণ:</span>
                <span className="text-[10px] text-teal-600">খাতভিত্তিক মোট হিসাবকৃত টাকা</span>
              </div>
              <span className="text-xl font-black text-teal-800 font-mono">
                ৳{grandTotal.toLocaleString()}
              </span>
            </div>

            {/* সেভ ও প্রিন্ট অ্যাকশন বাটন দুটি সম্পূর্ণ আলাদা */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleSaveVoucher(e as any);
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-2xl shadow flex items-center justify-center gap-2 cursor-pointer transition text-xs"
              >
                <Save size={15} className="text-teal-400" />
                <span>{isEditing ? "আপডেট সংরক্ষণ করুন" : "শুধু সেভ করুন (Save Only)"}</span>
              </button>

              <button
                type="button"
                onClick={() => handlePrintVoucher()}
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-2xl shadow flex items-center justify-center gap-2 cursor-pointer transition text-xs"
              >
                <Printer size={15} />
                <span>শুধু প্রিন্ট করুন (Print Only)</span>
              </button>
            </div>
          </form>
          </div>
        </div>

        {/* ৫. নীচে: সর্বশেষ ব্যয়ের ভাউচারসমূহ */}
        <div className="w-full" style={{ width: "100%", display: "block" }}>
          <div className="w-full bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-100 p-6 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">সর্বশেষ ব্যয়ের ভাউচারসমূহ</h3>
              <p className="text-[11px] text-slate-400">প্রতিটি ভাউচারের প্রিন্ট ও এডিট অপশন</p>
            </div>
            <span className="bg-teal-50 text-teal-700 border border-teal-200 px-3 py-1 rounded-full font-mono font-bold text-[11px]">
              মোট: {voucherList.length} টি
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold text-[11px]">
                  <th className="pb-2.5">ভাউচার নং</th>
                  <th className="pb-2.5">খাত ও বিবরণ</th>
                  <th className="pb-2.5">খরচকারী ও আইডি</th>
                  <th className="pb-2.5 text-right">পরিমাণ</th>
                  <th className="pb-2.5 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(voucherList || []).map((item, index) => {
                  const safeSectors = Array.isArray(item?.sectors) && item.sectors.length > 0
                    ? item.sectors
                    : Array.isArray((item as any)?.items) && (item as any).items.length > 0
                    ? (item as any).items.map((it: any) => ({
                        sectorName: it?.category || it?.sectorName || "ব্যয়",
                        description: it?.description || "",
                        amount: Number(it?.amount || 0)
                      }))
                    : [{ sectorName: (item as any)?.category || "ব্যয়", description: "", amount: Number(item?.totalAmount || 0) }];

                  return (
                    <tr key={item?.id || index} className="hover:bg-slate-50/80 transition">
                      <td className="py-3">
                        <strong className="font-mono text-teal-700 block">{item?.voucherNo}</strong>
                        <span className="text-[10px] text-slate-400">{item?.expenseDate}</span>
                      </td>
                      <td className="py-3">
                        <strong className="text-slate-800 block">{safeSectors[0]?.sectorName}</strong>
                        <span className="text-[10px] text-slate-400 block truncate w-28">
                          {safeSectors[0]?.description || (safeSectors.length > 1 ? `+আরও ${safeSectors.length - 1}টি খাত` : "-")}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="font-bold text-slate-800 block">{item?.personName}</span>
                        <span className="text-[10px] text-teal-600 font-mono font-semibold block">{item?.empId}</span>
                      </td>
                      <td className="py-3 text-right font-mono font-bold text-teal-700">
                        ৳{Number(item?.totalAmount || 0).toLocaleString()}
                      </td>
                      <td className="py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* প্রিন্ট বাটন */}
                          <button
                            type="button"
                            onClick={() => handlePrintVoucher(item)}
                            className="text-slate-500 hover:text-teal-700 p-1.5 rounded-lg hover:bg-teal-50 transition cursor-pointer"
                            title="ভাউচার প্রিন্ট করুন"
                          >
                            <Printer size={14} />
                          </button>

                        {/* এডিট বাটন */}
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="text-slate-500 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-indigo-50 transition cursor-pointer"
                          title="সম্পাদনা / এডিট"
                        >
                          <Edit3 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              </tbody>
            </table>
          </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          খাতভিত্তিক ব্যয়ের হিস্ট্রি ও অডিট মডাল
      ========================================================================= */}
      {showSectorModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in">
          <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] my-auto">
            {/* মডাল হেডার */}
            <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-700 px-6 py-4.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <History size={18} className="text-teal-100" />
                </div>
                <div>
                  <h3 className="text-base font-bold tracking-tight">খাতভিত্তিক ব্যয়ের হিস্ট্রি ও অডিট স্টেটমেন্ট</h3>
                  <p className="text-[11px] text-teal-100/80">
                    ইনস্টিটিউটের বিভিন্ন ব্যয়ের খাতের ভাউচারভিত্তিক হিসাব ও ক্যাটাগরি বিশ্লেষণ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSectorModal(false)}
                className="text-white/80 hover:text-white p-2 rounded-xl hover:bg-white/10 transition cursor-pointer"
                title="বন্ধ করুন"
              >
                <X size={20} />
              </button>
            </div>

            {/* মডাল স্ক্রলযোগ্য বডি */}
            <div className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-1 bg-slate-50/50">
              {/* ১. ফিল্টার বার */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                {/* সময়কাল নির্বাচন ও সংশ্লিষ্ট ডেট পিকার */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-600 mr-1 flex items-center gap-1">
                      <Calendar size={13} className="text-teal-600" /> সময়কাল:
                    </span>
                    {[
                      { id: "daily", label: "নির্দিষ্ট দিন" },
                      { id: "monthly", label: "মাসিক" },
                      { id: "yearly", label: "বাৎসরিক" },
                      { id: "range", label: "তারিখ পরিসীমা (From - To)" },
                      { id: "all", label: "সকল রেকর্ড" }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPeriodType(tab.id as any)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                          periodType === tab.id
                            ? "bg-teal-600 text-white shadow-xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* সময়কাল অনুযায়ী ডায়নামিক ইনপুট */}
                  <div className="flex items-center gap-2">
                    {periodType === "daily" && (
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="bg-teal-50/40 border border-teal-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-teal-500 font-mono"
                      />
                    )}
                    {periodType === "monthly" && (
                      <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="bg-teal-50/40 border border-teal-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-teal-500 font-mono"
                      />
                    )}
                    {periodType === "yearly" && (
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="bg-teal-50/40 border border-teal-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-teal-500 font-mono"
                      >
                        <option value="2026">২০২৬ সাল</option>
                        <option value="2025">২০২৫ সাল</option>
                        <option value="2024">২০২৪ সাল</option>
                        <option value="2027">২০২৭ সাল</option>
                      </select>
                    )}
                    {periodType === "range" && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-500 font-bold">হতে:</span>
                        <input
                          type="date"
                          value={fromDate}
                          onChange={(e) => setFromDate(e.target.value)}
                          className="bg-teal-50/40 border border-teal-200 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-800 outline-none font-mono"
                        />
                        <span className="text-[11px] text-slate-500 font-bold">পর্যন্ত:</span>
                        <input
                          type="date"
                          value={toDate}
                          onChange={(e) => setToDate(e.target.value)}
                          className="bg-teal-50/40 border border-teal-200 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-800 outline-none font-mono"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* খাত নির্বাচন এবং সার্চ ইনপুট */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-slate-100 items-center">
                  <div className="sm:col-span-5 flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-700 whitespace-nowrap flex items-center gap-1 shrink-0">
                      <Filter size={13} className="text-teal-600" /> ব্যয়ের খাত:
                    </label>
                    <select
                      value={selectedSector}
                      onChange={(e) => setSelectedSector(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-teal-500 focus:bg-white cursor-pointer"
                    >
                      <option value="all">সকল ব্যয়ের খাত (All Expense Sectors)</option>
                      {availableSectors.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-7 flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="ভাউচার নং / খরচকারীর নাম / বিবরণ দিয়ে ফিল্টার..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-800 outline-none focus:border-teal-500 focus:bg-white font-medium"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={handleQuickClearSearch}
                          className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                          title="সার্চ ফিল্টার মুছুন"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    {/* বাটন ১: [✕ সার্চ মুছুন] (Capture 57_3) */}
                    <button
                      type="button"
                      onClick={handleQuickClearSearch}
                      className="flex items-center gap-1 px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap shrink-0"
                      title="সার্চ ফিল্টার অবিলম্বে মুছুন (পাসওয়ার্ড ছাড়া)"
                    >
                      <X size={13} className="text-slate-500" />
                      <span>সার্চ মুছুন</span>
                    </button>

                    {/* বাটন ২: [🔒 🗑️ তথ্য মুছুন (লক রিসেট)] (Capture 57_3) */}
                    <button
                      type="button"
                      onClick={openSecurityResetModal}
                      className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap shrink-0"
                      title="পাসওয়ার্ড-সুরক্ষিত ডাটা রিসেট বা অডিট স্টেটমেন্ট ক্লিয়ার (Capture 57_3 / 61)"
                    >
                      <Lock size={13} className="text-rose-600" />
                      <Trash2 size={13} className="text-rose-600" />
                      <span>তথ্য মুছুন (লক রিসেট)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* ২. সামারি কার্ডসমূহ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* কার্ড ১: মোট ব্যয়ের পরিমাণ */}
                <div className="bg-gradient-to-br from-rose-50 to-rose-100/50 p-4 rounded-2xl border border-rose-200 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-rose-800">মোট ব্যয়ের পরিমাণ</span>
                    <div className="w-8 h-8 rounded-xl bg-rose-200/60 flex items-center justify-center text-rose-700">
                      <Wallet size={16} />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-rose-700 tracking-tight font-mono">
                    ৳ {totalExpenseAmount.toLocaleString()}
                  </div>
                  <p className="text-[11px] text-rose-600/80 mt-1">নির্বাচিত ফিল্টারের সর্বমোট খরচ</p>
                </div>

                {/* কার্ড ২: সর্বমোট ভাউচার সংখ্যা */}
                <div className="bg-gradient-to-br from-teal-50 to-teal-100/50 p-4 rounded-2xl border border-teal-200 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-teal-800">সর্বমোট ভাউচার সংখ্যা</span>
                    <div className="w-8 h-8 rounded-xl bg-teal-200/60 flex items-center justify-center text-teal-700">
                      <Receipt size={16} />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-teal-700 tracking-tight font-mono">
                    {uniqueVouchersCount} <span className="text-sm font-bold text-teal-600">টি</span>
                  </div>
                  <p className="text-[11px] text-teal-600/80 mt-1">মোট {filteredExpenses.length} টি খাতভিত্তিক লেনদেন</p>
                </div>

                {/* কার্ড ৩: সক্রিয় খাতের সংখ্যা */}
                <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 p-4 rounded-2xl border border-indigo-200 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-800">সক্রিয় খাতের সংখ্যা</span>
                    <div className="w-8 h-8 rounded-xl bg-indigo-200/60 flex items-center justify-center text-indigo-700">
                      <Layers size={16} />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-indigo-700 tracking-tight font-mono">
                    {activeSectorsCount} <span className="text-sm font-bold text-indigo-600">টি</span>
                  </div>
                  <p className="text-[11px] text-indigo-600/80 mt-1">হিসাবভুক্ত বিভিন্ন প্রাতিষ্ঠানিক খাত</p>
                </div>
              </div>

              {/* ৩. খাতভিত্তিক ব্যয়ের বিস্তারিত বিবরণী (Grouped Breakdown) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h4 className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-2">
                    <Layers size={15} className="text-teal-600" /> খাতভিত্তিক ব্যয়ের বিস্তারিত বিবরণী
                  </h4>
                  <span className="text-xs text-slate-500 font-medium">
                    মোট <strong className="text-teal-700 font-mono">{groupedBySector.length}</strong> টি খাত সক্রিয়
                  </span>
                </div>

                {groupedBySector.length === 0 ? (
                  <div className="text-center py-12 px-4 bg-white rounded-2xl border border-dashed border-slate-300 text-slate-500 space-y-2">
                    <FileText size={36} className="mx-auto text-slate-400" />
                    <p className="font-bold text-sm text-slate-700">
                      নির্বাচিত সময়সীমা বা খাতে কোনো ব্যয়ের রেকর্ড পাওয়া যায়নি।
                    </p>
                    <p className="text-xs text-slate-500">
                      ফিল্টার পরিবর্তন করে পুনরায় অনুসন্ধান করুন অথবা নতুন ব্যয় ভাউচার এন্ট্রি করুন।
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {groupedBySector.map((group) => (
                      <div
                        key={group.sectorName}
                        className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
                      >
                        {/* খাত শিরোনাম ও সংক্ষেপণ */}
                        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full bg-teal-600"></div>
                            <h5 className="font-bold text-slate-800 text-xs sm:text-sm">
                              খাত: {group.sectorName}
                            </h5>
                            <span className="text-[11px] font-bold text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded-md">
                              {group.items.length} টি ভাউচার
                            </span>
                          </div>
                          <div className="text-xs font-black text-rose-700 font-mono">
                            খাত মোট: ৳ {group.totalAmount.toLocaleString()}
                          </div>
                        </div>

                        {/* টেবিল */}
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-100/60 border-b border-slate-200 text-slate-600 font-bold text-[11px]">
                                <th className="py-2.5 px-3 text-center w-10">ক্র.</th>
                                <th className="py-2.5 px-3">ভাউচার নং</th>
                                <th className="py-2.5 px-3">তারিখ</th>
                                <th className="py-2.5 px-3">খরচকারী ও পদবী</th>
                                <th className="py-2.5 px-3">বিবরণ / স্পেসিফিকেশন</th>
                                <th className="py-2.5 px-3 text-right">পরিমাণ (৳)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {group.items.map((item, idx) => (
                                <tr key={item.key || idx} className="hover:bg-slate-50/80 transition">
                                  <td className="py-2.5 px-3 text-center text-slate-500 font-mono">{idx + 1}</td>
                                  <td className="py-2.5 px-3 font-bold text-teal-800 font-mono">
                                    {item.voucherNo}
                                    {item.billNo && item.billNo !== "N/A" && (
                                      <span className="block text-[10px] text-slate-400 font-normal font-sans">
                                        বিল: {item.billNo}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap font-mono">{item.date}</td>
                                  <td className="py-2.5 px-3 text-slate-800 font-medium">
                                    {item.personName}
                                    {item.designation && (
                                      <span className="text-slate-500 text-[11px] block">{item.designation}</span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-600 max-w-xs">{item.description || "-"}</td>
                                  <td className="py-2.5 px-3 text-right font-bold font-mono text-rose-700">
                                    ৳ {item.amount.toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot>
                              <tr className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                                <td colSpan={5} className="py-2 px-3 text-right text-[11px]">
                                  খাত মোট ({group.sectorName}):
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-rose-700">
                                  ৳ {group.totalAmount.toLocaleString()}
                                </td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </div>
                    ))}

                    {/* সার্বিক মোট ব্যয়ের বার */}
                    <div className="bg-teal-700 text-white p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-sm">
                      <div className="flex items-center gap-2">
                        <Wallet size={16} />
                        <span className="font-bold text-xs sm:text-sm">সর্বমোট ব্যয়ের পরিমাণ (Grand Total):</span>
                      </div>
                      <span className="text-base sm:text-lg font-black font-mono">
                        ৳ {totalExpenseAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ৪. মডাল ফুটার একশন বার */}
            <div className="bg-white p-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500 font-medium">
                <span>পৃষ্ঠা সাইজ: <strong>A4 Portrait</strong></span>
                <span className="mx-2">•</span>
                <span>অফিসিয়াল নিরীক্ষা ও অডিট ভিউ</span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowSectorModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>

                {/* বাটন ১: পিডিএফ মোডে সেভ করুন */}
                <button
                  type="button"
                  onClick={() => handlePrintOrPdfSectorHistory(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition cursor-pointer shadow-xs"
                >
                  <FileDown size={14} />
                  <span>পিডিএফ মোডে সেভ করুন</span>
                </button>

                {/* বাটন ২: প্রিন্ট ব্যয় হিস্ট্রি */}
                <button
                  type="button"
                  onClick={() => handlePrintOrPdfSectorHistory(false)}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-600/20 transition cursor-pointer"
                >
                  <Printer size={14} />
                  <span>প্রিন্ট ব্যয় হিস্ট্রি</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= ৪. অ্যাডমিন সিকিউরিটি লক ও ডাটা রিসেট ডায়ালগ (Capture 57_3 & 61) ================= */}
      {isSecurityResetModalOpen && (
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
                      Capture 61
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    মাস্টার অ্যাডমিন অথেন্টিকেশন ও অডিট স্টেটমেন্ট নিরাপত্তা নিয়ন্ত্রণ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSecurityResetModalOpen(false)}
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
                      type={showPinPassword ? "text" : "password"}
                      autoFocus
                      placeholder="বর্তমান অ্যাডমিন পাসওয়ার্ড লিখুন"
                      value={securityPin}
                      onChange={(e) => {
                        setSecurityPin(e.target.value);
                        if (pinError) setPinError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleVerifyPinOnly(e);
                        }
                      }}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 text-white font-mono font-bold text-xs rounded-xl px-3.5 py-2.5 outline-none transition"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyPinOnly}
                    className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <Check size={14} />
                    <span>{isPinVerified ? "যাচাইকৃত ✓" : "ভেরিফাই করুন"}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1 text-slate-300 font-mono">
                    🔑 অ্যাডমিন কনসোলে নির্ধারিত পাসওয়ার্ড ব্যবহার করুন
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPinPassword(!showPinPassword)}
                    className="text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    {showPinPassword ? "লুকান" : "দেখুন"}
                  </button>
                </div>

                {pinError && (
                  <div className="p-2 rounded-lg bg-rose-950/80 border border-rose-700 text-rose-300 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
                    <AlertTriangle size={13} className="shrink-0 text-rose-400" />
                    <span>{pinError}</span>
                  </div>
                )}

                {isPinVerified && (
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
                      <span>অপশন ক: সার্চ ও ফিল্টার ক্লিয়ার (Restore Audit View)</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      সক্রিয় সার্চ কোয়েরি ({searchQuery ? `"${searchQuery}"` : "কোনো সার্চ নেই"}) এবং ব্যয়ের খাত ফিল্টার খালি করে সকল খরচের অডিট হিস্ট্রি পুনরায় দৃশ্যমান করুন।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExecuteOptionA}
                    className="w-full sm:w-auto px-4 py-2 bg-sky-700 hover:bg-sky-600 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                  >
                    <RotateCcw size={13} />
                    <span>ফিল্টার মুছুন</span>
                  </button>
                </div>

                {/* Option B */}
                <div className="p-3.5 rounded-xl border-2 border-rose-500/50 bg-rose-950/20 hover:border-rose-400 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-rose-300 text-xs flex items-center gap-1.5">
                      <Trash2 size={14} className="text-rose-400" />
                      <span>অপশন খ: টেস্ট ভাউচার ও ব্যয় ডাটা মুছে ০ করুন (Capture 61 State)</span>
                    </div>
                    <p className="text-[11px] text-rose-300/80 leading-normal">
                      লোকাল ডাটাবেজ থেকে সমস্ত টেস্ট ব্যয় ভাউচার স্থায়ীভাবে মুছে ০ (শূন্য) করুন। মোট ব্যয়: ৳ ০, ভাউচার সংখ্যা: ০ টি এবং সক্রিয় খাত: ০ টি হবে। প্রতিষ্ঠান ও কোর্স সেটিংস ১০০% অক্ষত থাকবে।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExecuteOptionB}
                    className="w-full sm:w-auto px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-sm active:scale-95 whitespace-nowrap"
                  >
                    <Trash2 size={13} />
                    <span>ব্যয় ডাটা মুছুন (০ রিসেট)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                BIMDT Secure Audit & Expense Engine
              </span>
              <button
                type="button"
                onClick={() => setIsSecurityResetModalOpen(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                বাতিল করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
