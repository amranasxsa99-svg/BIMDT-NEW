import React, { useState, useMemo, useEffect } from "react";
import {
  Printer,
  FileDown,
  Save,
  Plus,
  Trash2,
  Lock,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Edit,
  Calendar,
  Tag,
  Clock
} from "lucide-react";
import { formatStrictDDMMYYYY, toISODateString, getSectorContractAmount, hasPreviousPaymentForSector, getSectorRemainingContractBalance, persistSectorRemainingContractBalance, getSectorLastPaidDate } from "./StudentFeeCollectionModule";
import { useDynamicInstituteSettings } from "../../utils/instituteSettings";
import { getStoredPrincipalProfile } from "../../utils/principalProfile";

// ১. রিকারিং খাতসমূহ (টাইপ-এ)
const RECURRING_SECTORS = [
  "মাসিক বেতন",
  "উন্নয়ন ফি",
  "প্রেক্টিক্যাল ফি",
  "হোস্টেল ফি"
];

// ২. এককালীন / ফিক্সড খাতসমূহ (টাইপ-বি)
const FIXED_SECTORS = [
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

export default function StudentFeeIncomeModule() {
  const dynamicInst = useDynamicInstituteSettings();
  // আইডি মোড: 'permanent' (স্থায়ী) অথবা 'temporary' (অস্থায়ী)
  const [idType, setIdType] = useState<"permanent" | "temporary">("permanent");
  const isTemp = idType === "temporary";

  // কেন্দ্রীয় শিক্ষার্থী ডাটাবেজ (bimdt_students_database) থেকে লোড
  const [admittedStudents, setAdmittedStudents] = useState<any[]>(() => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true"
      ) {
        return [];
      }
      const raw = localStorage.getItem("bimdt_students_database") || localStorage.getItem("bimdt_complete_admission_db");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [];
  });

  const [applicationList, setApplicationList] = useState<any[]>(() => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true"
      ) {
        return [];
      }
      const raw = localStorage.getItem("bimdt_applications_database");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [];
  });

  // শিক্ষার্থী আইডি ইনপুট স্টেট (সর্বশেষ শিক্ষার্থী বা ফাঁকা)
  const [studentIdInput, setStudentIdInput] = useState(() => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true"
      ) {
        return "";
      }
      const raw = localStorage.getItem("bimdt_students_database");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed[0]?.studentId || parsed[0]?.id || "";
        }
      }
    } catch {}
    return "";
  });

  const [tempStudentData, setTempStudentData] = useState({
    name: "",
    course: "",
    batch: ""
  });

  // লাইভ ডাটাবেজ সিঙ্ক ও ইভেন্ট লিসেনার
  useEffect(() => {
    const reload = (preferId?: string, preferType?: "permanent" | "temporary") => {
      try {
        const raw = localStorage.getItem("bimdt_students_database") || localStorage.getItem("bimdt_complete_admission_db");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setAdmittedStudents(parsed);
        }
      } catch {}

      try {
        const rawApp = localStorage.getItem("bimdt_applications_database");
        if (rawApp) {
          const parsedApp = JSON.parse(rawApp);
          if (Array.isArray(parsedApp)) setApplicationList(parsedApp);
        }
      } catch {}

      if (preferType === "temporary" || (preferId && (preferId.startsWith("TEMP") || preferId.startsWith("APP")))) {
        setIdType("temporary");
        if (preferId) setStudentIdInput(preferId);
      } else if (preferType === "permanent" || preferId) {
        setIdType("permanent");
        if (preferId) setStudentIdInput(preferId);
      }
    };

    const handleUpdate = (e: any) => {
      const detail = e?.detail;
      const newId = detail?.newId;
      const type = (detail?.type === "temporary" || detail?.type === "application") ? "temporary" : "permanent";
      reload(newId, type);
    };

    const handleStorage = () => reload();
    const handleFocus = () => reload();

    const handleFactoryReset = () => {
      setAdmittedStudents([]);
      setApplicationList([]);
      setStudentIdInput("");
      setTempStudentData({ name: "", course: "", batch: "" });
      setFeeRows((prev) =>
        prev.map((r) => ({
          ...r,
          monthsCount: 0,
          paidAmount: 0,
          waiver: 0
        }))
      );
      setLedgerRefreshKey((k) => k + 1);
    };

    window.addEventListener("bunc_clean_factory_reset", handleFactoryReset);
    window.addEventListener("bunc_factory_reset_triggered", handleFactoryReset);
    window.addEventListener("bunc_system_data_wiped", handleFactoryReset);
    window.addEventListener("erp_database_reset", handleFactoryReset);
    window.addEventListener("studentDatabaseUpdated", handleUpdate as EventListener);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("bunc_clean_factory_reset", handleFactoryReset);
      window.removeEventListener("bunc_factory_reset_triggered", handleFactoryReset);
      window.removeEventListener("bunc_system_data_wiped", handleFactoryReset);
      window.removeEventListener("erp_database_reset", handleFactoryReset);
      window.removeEventListener("studentDatabaseUpdated", handleUpdate as EventListener);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // মেটা তথ্য
  const [voucherNo, setVoucherNo] = useState("INC-4462");
  const [receiptNo, setReceiptNo] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("নগদ (Cash)");
  const [paymentDate, setPaymentDate] = useState("2026-09-24");
  const [ledgerRefreshKey, setLedgerRefreshKey] = useState(0);

  // বাংলা সংখ্যায় dd/mm/yyyy ফরম্যাটে প্রদর্শন ফাংশন
  const formatToBanglaDate = (dateStr: string) => {
    if (!dateStr) return "তারিখ নেই";
    try {
      const clean = String(dateStr).trim();
      const bnNums: { [key: string]: string } = {
        "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
        "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯"
      };

      if (/^\d{4}-\d{2}-\d{2}/.test(clean)) {
        const [year, month, dayPart] = clean.split("-");
        const day = dayPart.substring(0, 2);
        const engDate = `${day}/${month}/${year}`;
        return engDate.replace(/[0-9]/g, (w) => bnNums[w] || w);
      }

      if (/^\d{2}\/\d{2}\/\d{4}/.test(clean)) {
        return clean.replace(/[0-9]/g, (w) => bnNums[w] || w);
      }

      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      const engDate = `${day}/${month}/${year}`;
      return engDate.replace(/[0-9]/g, (w) => bnNums[w] || w);
    } catch {
      return dateStr;
    }
  };

  // দিন বাদে মাসের ব্যবধান গণনা
  const calculateMonthCount = (startDateStr: string, endDateStr: string) => {
    if (!startDateStr || !endDateStr) return 0;
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    return months > 0 ? months : 0;
  };

  // শিক্ষার্থী ডাটাবেজ থেকে ডাটা অনুসন্ধান (ডাইনামিক লেজার রিড)
  const currentStudent = useMemo(() => {
    if (!studentIdInput || !studentIdInput.trim()) return null;

    const cleanInput = studentIdInput.trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");

    // লোকাল স্টোরেজ থেকে শিক্ষার্থী খোঁজা
    let storedList: any[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        try {
          const item = JSON.parse(localStorage.getItem(key) || "");
          if (Array.isArray(item)) storedList = [...storedList, ...item];
          else if (item && typeof item === "object") storedList.push(item);
        } catch {}
      }
    }

    const matched = storedList.find((s: any) => {
      const sId = String(s.studentId || s.id || s.roll || "").toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
      return sId === cleanInput;
    });

    let localSavedDates: Record<string, string> = {};
    try {
      const rawMap = localStorage.getItem(`bimdt_last_payment_dates_${cleanInput}`);
      if (rawMap) localSavedDates = JSON.parse(rawMap) || {};
    } catch {}

    if (matched) {
      const mergedLastPaymentDates = {
        ...(matched.lastPaymentDates || {}),
        ...localSavedDates
      };

      const admDate = matched.admissionDate || matched.purchaseDate || matched.createdAt || "2026-01-01";
      const resolvedLastPaid = matched.lastPaidDate && matched.lastPaidDate !== "2026-04-15"
        ? matched.lastPaidDate
        : (localSavedDates["মাসিক বেতন"] || admDate);

      return {
        id: matched.studentId || matched.id,
        name: matched.studentNameBangla || matched.studentName || matched.nameBangla || matched.name,
        course: matched.courseName || matched.course,
        batch: matched.batchNo || matched.batch,
        yearSemester: matched.semester || matched.yearSemester || "১ম বর্ষ / ১ম সেমিস্টার",
        regNo: matched.regNo || matched.registrationNo || "REG-2026-6002",
        totalContractFee: Number(matched.totalFee || matched.totalContractFee || 344000),
        baseContractBalance: Number(matched.baseContractBalance || (matched.sectorRemainingBalances && matched.sectorRemainingBalances["মাসিক বেতন"]) || 36000),
        admissionDate: admDate,
        lastPaidDate: resolvedLastPaid,
        lastPaymentDates: mergedLastPaymentDates,
        sectorHistory: matched.sectorHistory || {},
        sectorContracts: matched.sectorContracts || { "মাসিক বেতন": 36000 }
      };
    }

    // ব্যাকআপ ডেমো শিক্ষার্থী (STU-2026-L002 - আদিবা সুলতানা)
    if (cleanInput.includes("2026l002") || cleanInput.includes("l002") || cleanInput.includes("adiba")) {
      return {
        id: "STU-2026-L002",
        studentId: "STU-2026-L002",
        name: "আদিবা সুলতানা",
        nameBn: "আদিবা সুলতানা",
        course: "ডিপ্লোমা ইন ল্যাবরেটরি",
        courseName: "ডিপ্লোমা ইন ল্যাবরেটরি",
        batch: "১৬তম",
        batchNo: "১৬তম",
        yearSemester: "১ম সেমিস্টার",
        regNo: "REG-2026-6002",
        totalContractFee: 344000,
        baseContractBalance: 36000,
        monthlyTuitionTotal: 36000,
        sectorContracts: { "মাসিক বেতন": 36000 },
        admissionDate: "2026-01-01",
        lastPaidDate: localSavedDates["মাসিক বেতন"] || "2026-01-01",
        lastPaymentDates: localSavedDates,
        sectorHistory: {}
      };
    }

    // ব্যাকআপ ডেমো শিক্ষার্থী (STU-26-D001)
    if (cleanInput.includes("26d001") || cleanInput.includes("stu26d001")) {
      return {
        id: "STU-26-D001",
        studentId: "STU-26-D001",
        name: "মোঃ এমরান হোসেন",
        course: "ডিপ্লোমা ইন ল্যাবরেটরী টেকনোলজি",
        batch: "৬৫তম (২০২৪-২০২৫)",
        yearSemester: "১ম বর্ষ / ১ম সেমিস্টার",
        regNo: "REG-2026-8801",
        totalContractFee: 344000,
        baseContractBalance: 36000,
        monthlyTuitionTotal: 36000,
        sectorContracts: { "মাসিক বেতন": 36000 },
        admissionDate: "2026-01-01",
        lastPaidDate: localSavedDates["মাসিক বেতন"] || "2026-01-01",
        lastPaymentDates: localSavedDates,
        sectorHistory: {}
      };
    }

    return null;
  }, [studentIdInput, ledgerRefreshKey]);

  // শিক্ষার্থী সঠিক আইডি পাওয়া গেলেই কেবল সম্পূর্ণ ফরম সক্রিয় (Active) হবে
  const isFormActive = isTemp
    ? Boolean(studentIdInput && studentIdInput.trim())
    : Boolean(currentStudent && currentStudent.name);

  // ম্যানুয়াল সেমিস্টার স্টেট (১০০% এডিটেবল)
  const [manualYearSemester, setManualYearSemester] = useState("১ম বর্ষ / ১ম সেমিস্টার");

  // কোর্স বর্ধিত মেয়াদ ও ইয়ার ড্রপ স্টেটসমূহ
  const [courseTenureStatus, setCourseTenureStatus] = useState<"regular" | "extended">("extended");
  const [extendedOngoingYear, setExtendedOngoingYear] = useState<string>("৬ষ্ঠ বর্ষ");
  const [extendedOverstayMonths, setExtendedOverstayMonths] = useState<number>(24);

  // ডুয়েল লজিক টেবিলের স্প্লিট অপশন: "four_year" (চার বছরের চুক্তির ফি) বনাম "extra_semester" (অতিরিক্ত সেমিস্টার ফি)
  const [dualLogicActiveOption, setDualLogicActiveOption] = useState<"four_year" | "extra_semester">("four_year");

  // আয়ের খাতের মাল্টিপল এন্ট্রি তালিকা
  const [feeRows, setFeeRows] = useState<any[]>([
    {
      id: 1,
      category: "মাসিক বেতন",
      isRecurring: true,
      selectedDateType: "first",
      lastDate: "2026-01-01",
      currentDate: paymentDate,
      monthsCount: 8,
      monthlyFee: 1000,
      contractFee: 36000,
      runningDue: 36000,
      extraMonthsPassed: 24,
      extendedMonthlyFee: 1000,
      paidAmount: 0,
      waiver: 0,
      showCurrentDate: false
    }
  ]);

  // শিক্ষার্থী পরিবর্তনের সাথে সাথে চার বছরের চুক্তির অবশিষ্ট বকেয়া, সেমিস্টার ও সর্বশেষ জমার তারিখ স্বয়ংক্রিয় সিঙ্ক
  useEffect(() => {
    if (currentStudent) {
      if (currentStudent.yearSemester) {
        setManualYearSemester(currentStudent.yearSemester);
      }
      setFeeRows((prevRows) =>
        prevRows.map((r) => {
          if (!r.isRecurring) return r;
          const contract = getSectorRemainingContractBalance(currentStudent, r.category);
          const monthly = Math.round(contract / 48) || r.monthlyFee || 2000;
          const hasPrev = hasPreviousPaymentForSector(currentStudent, r.category);
          const effectiveLastDate = hasPrev
            ? getSectorLastPaidDate(currentStudent, r.category)
            : (currentStudent.admissionDate || "2026-01-01");
          const selectedType = hasPrev ? "last" : (r.selectedDateType || "first");
          const months = calculateMonthCount(effectiveLastDate, r.currentDate || paymentDate);
          const running = selectedType === "first" ? contract : (months * monthly);
          const autoPaid = (months || 0) * monthly;
          return {
            ...r,
            selectedDateType: selectedType,
            lastDate: effectiveLastDate,
            monthsCount: months,
            contractFee: contract,
            monthlyFee: monthly,
            runningDue: running,
            paidAmount: Number(r.waiver) > 0 ? 0 : autoPaid
          };
        })
      );
    }
  }, [currentStudent]);

  // নতুন খাত যোগ করা
  const handleAddRow = () => {
    const defaultCat = "মাসিক বেতন";
    const contract = getSectorRemainingContractBalance(currentStudent, defaultCat);
    const monthly = Math.round(contract / 48) || 2000;
    const hasPrev = hasPreviousPaymentForSector(currentStudent, defaultCat);
    const effectiveLastDate = hasPrev
      ? getSectorLastPaidDate(currentStudent, defaultCat)
      : (currentStudent?.admissionDate || "2026-01-01");
    const selectedType = hasPrev ? "last" : "first";
    const months = calculateMonthCount(effectiveLastDate, paymentDate);

    setFeeRows([
      ...feeRows,
      {
        id: Date.now(),
        category: defaultCat,
        isRecurring: true,
        selectedDateType: selectedType,
        lastDate: effectiveLastDate,
        currentDate: paymentDate,
        monthsCount: months,
        monthlyFee: monthly,
        contractFee: contract,
        runningDue: selectedType === "first" ? contract : (months * monthly),
        extendedMonthlyFee: 1000,
        paidAmount: months * monthly,
        waiver: 0,
        showCurrentDate: false
      }
    ]);
  };

  // রো ডিলিট
  const handleRemoveRow = (id: number) => {
    if (feeRows.length === 1) return alert("কমপক্ষে একটি খাতের তথ্য থাকতে হবে!");
    setFeeRows(feeRows.filter((r) => r.id !== id));
  };

  // রো পরিবর্তন হ্যান্ডলার
  const handleRowChange = (id: number, field: string, val: any) => {
    setFeeRows(
      feeRows.map((row) => {
        if (row.id === id) {
          const updated: any = { ...row, [field]: val };

          if (field === "category") {
            const isRec = RECURRING_SECTORS.includes(val);
            updated.isRecurring = isRec;
            if (isRec) {
              const contract = getSectorRemainingContractBalance(currentStudent, val);
              const monthly = Math.round(contract / 48) || 2000;
              const hasPrev = hasPreviousPaymentForSector(currentStudent, val);
              const effectiveLastDate = hasPrev
                ? getSectorLastPaidDate(currentStudent, val)
                : (currentStudent?.admissionDate || "2026-01-01");
              const selectedType = hasPrev ? "last" : "first";
              const months = calculateMonthCount(effectiveLastDate, updated.currentDate || paymentDate);
              updated.contractFee = contract;
              updated.monthlyFee = monthly;
              updated.selectedDateType = selectedType;
              updated.lastDate = effectiveLastDate;
              updated.monthsCount = months;
              updated.runningDue = selectedType === "first" ? contract : (months * monthly);
              updated.extendedMonthlyFee = updated.extendedMonthlyFee ?? 1000;
              updated.paidAmount = months * monthly;
            }
          }

          if (field === "currentDate" && updated.isRecurring) {
            updated.monthsCount = calculateMonthCount(updated.lastDate, val);
            if (updated.selectedDateType !== "first") {
              updated.runningDue = updated.monthsCount * (Number(updated.monthlyFee) || 0);
            }
            updated.paidAmount = updated.monthsCount * (Number(updated.monthlyFee) || 0);
          }

          if (field === "monthlyFee" && updated.isRecurring) {
            if (updated.selectedDateType !== "first") {
              updated.runningDue = updated.monthsCount * (Number(val) || 0);
            }
            updated.paidAmount = updated.monthsCount * (Number(val) || 0);
          }

          if (field === "extendedMonthlyFee" && updated.isRecurring) {
            updated.extendedMonthlyFee = Number(val) || 0;
          }

          if (field === "waiver") {
            updated.waiver = Number(val) || 0;
          }

          return updated;
        }
        return row;
      })
    );
  };

  // হিসাবসমূহ
  const totalFixedPaid = feeRows
    .filter((r) => !r.isRecurring)
    .reduce((sum, r) => sum + (Number(r.paidAmount) || 0), 0);

  const totalRecurringPaid = feeRows
    .filter((r) => r.isRecurring)
    .reduce((sum, r) => sum + (Number(r.paidAmount) || 0), 0);

  const totalRecurringWaiver = feeRows
    .filter((r) => r.isRecurring)
    .reduce((sum, r) => sum + (Number(r.waiver) || 0), 0);

  const grandTotalCollected = totalFixedPaid + totalRecurringPaid;

  // বর্ধিত মেয়াদের অতিরিক্ত পাওনা যোগফল (যদি বর্ধিত মেয়াদ সক্রিয় থাকে)
  const totalExtraTenureDue = courseTenureStatus === "extended"
    ? feeRows
        .filter((r) => r.isRecurring)
        .reduce((sum, r) => {
          const extraMonths = Number(r.extraMonthsPassed !== undefined ? r.extraMonthsPassed : extendedOverstayMonths) || 0;
          const rate = Number(r.monthlyFee) || Number(r.extendedMonthlyFee) || 1000;
          return sum + (extraMonths * rate);
        }, 0)
    : 0;

  // বর্তমান বকেয়া = (চার বছরের চুক্তির বকেয়া + বর্ধিত মেয়াদের পাওনা) - বর্তমান আদায়কৃত রিকারিং টাকা - আর্থিক মওকুফ (অস্থায়ী মোডে ০)
  const currentRecurringDue = isTemp
    ? 0
    : Math.max(
        0,
        (Number(currentStudent?.baseContractBalance) || 36000) +
          totalExtraTenureDue -
          totalRecurringPaid -
          totalRecurringWaiver
      );

  // লেজার সংরক্ষণ ও চার বছরের চুক্তির অবশিষ্ট বকেয়া আপডেট হ্যান্ডলার
  const handleSaveLedger = (shouldPrint: boolean = false) => {
    if (!currentStudent || !currentStudent.id) {
      alert("অনুগ্রহ করে একজন তালিকাভুক্ত শিক্ষার্থী নির্বাচন করুন!");
      return;
    }

    const updatedRemainingMap: Record<string, number> = {};
    const newLastPaymentDates: Record<string, string> = { ...(currentStudent.lastPaymentDates || {}) };

    feeRows.forEach((row) => {
      if (row.isRecurring) {
        const contractRemaining = Number(row.contractFee ?? getSectorRemainingContractBalance(currentStudent, row.category)) || 0;
        const paid = Number(row.paidAmount) || 0;
        const waiver = Number(row.waiver) || 0;
        const newRemaining = Math.max(0, contractRemaining - paid - waiver);
        updatedRemainingMap[row.category] = newRemaining;
        persistSectorRemainingContractBalance(currentStudent.id, row.category, newRemaining);

        // জমার তারিখ রোল: এই খাতে লেনদেন সম্পন্ন হলে বর্তমান তারিখটি পরবর্তী এন্ট্রির জন্য "সর্বশেষ জমার তারিখ" হবে
        const effectiveDate = row.currentDate || paymentDate;
        newLastPaymentDates[row.category] = effectiveDate;
      }
    });

    const targetCleanId = String(currentStudent.id || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
    try {
      localStorage.setItem(`bimdt_last_payment_dates_${targetCleanId}`, JSON.stringify(newLastPaymentDates));
    } catch {}

    // শিক্ষার্থী ডাটাবেজে sectorRemainingBalances, lastPaidDate ও lastPaymentDates আপডেট
    const updateStorageList = (key: string) => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const list = JSON.parse(raw);
          if (Array.isArray(list)) {
            const updated = list.map((st: any) => {
              const sId = String(st.id || st.studentId || "").trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
              if (sId === targetCleanId) {
                return {
                  ...st,
                  lastPaidDate: paymentDate,
                  lastPaymentDates: {
                    ...(st.lastPaymentDates || {}),
                    ...newLastPaymentDates
                  },
                  sectorRemainingBalances: {
                    ...(st.sectorRemainingBalances || {}),
                    ...updatedRemainingMap
                  }
                };
              }
              return st;
            });
            localStorage.setItem(key, JSON.stringify(updated));
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    updateStorageList("bimdt_students_database");
    updateStorageList("bimdt_complete_admission_db");
    updateStorageList("admitted_students");
    updateStorageList("bimdt_student_records");
    updateStorageList("bunc_students_database");
    updateStorageList("students_database");

    // ভাউচার সংরক্ষণ
    const newVoucher = {
      id: `VCH-${Date.now()}`,
      voucherNo: voucherNo,
      billNo: receiptNo || `MR-${Date.now().toString().slice(-4)}`,
      studentId: currentStudent.id,
      studentName: currentStudent.name,
      courseName: currentStudent.course,
      yearSemester: manualYearSemester,
      courseTenureStatus: courseTenureStatus,
      extendedOngoingYear: courseTenureStatus === "extended" ? extendedOngoingYear : undefined,
      extendedOverstayMonths: courseTenureStatus === "extended" ? extendedOverstayMonths : 0,
      date: paymentDate,
      totalAmount: grandTotalCollected,
      rows: feeRows.map((r) => {
        const extraTenureDue = courseTenureStatus === "extended" && r.isRecurring
          ? (Number(extendedOverstayMonths) || 0) * (Number(r.extendedMonthlyFee ?? 1000) || 0)
          : 0;
        return {
          ...r,
          extraTenureDue,
          extendedMonthlyFee: r.extendedMonthlyFee,
          remainingDueAfter: updatedRemainingMap[r.category] !== undefined
            ? updatedRemainingMap[r.category] + extraTenureDue
            : r.currentDue
        };
      }),
      createdAt: new Date().toISOString()
    };

    try {
      const vRaw = localStorage.getItem("bimdt_income_vouchers") || "[]";
      const vList = JSON.parse(vRaw);
      localStorage.setItem("bimdt_income_vouchers", JSON.stringify([newVoucher, ...(Array.isArray(vList) ? vList : [])]));
      localStorage.setItem("bimdt_student_fee_vouchers", JSON.stringify([newVoucher, ...(Array.isArray(vList) ? vList : [])]));
    } catch {}

    // feeRows আপডেট করা: বর্তমান paymentDate তৎক্ষণাৎ নতুন "সর্বশেষ জমার তারিখ" হিসেবে রোল হয়ে যাবে
    setFeeRows((prevRows) =>
      prevRows.map((r) => {
        if (r.isRecurring) {
          const newBal = updatedRemainingMap[r.category] !== undefined ? updatedRemainingMap[r.category] : r.contractFee;
          const newMonthly = Math.round(newBal / 48) || r.monthlyFee;
          const rolledDate = newLastPaymentDates[r.category] || paymentDate;
          return {
            ...r,
            selectedDateType: "last",
            lastDate: rolledDate,
            contractFee: newBal,
            monthlyFee: newMonthly,
            runningDue: newBal,
            monthsCount: 0,
            paidAmount: 0,
            waiver: 0
          };
        }
        return r;
      })
    );

    setLedgerRefreshKey((k) => k + 1);

    window.dispatchEvent(new CustomEvent("studentDatabaseUpdated", { detail: { newId: currentStudent.id, student: currentStudent } }));
    window.dispatchEvent(new CustomEvent("bimdt_income_updated", { detail: newVoucher }));

    alert(`লেজার সফলভাবে সংরক্ষিত হয়েছে! চার বছরের চুক্তির অবশিষ্ট বকেয়া আপডেট করা হয়েছে।`);

    if (shouldPrint) {
      handlePrintMoneyReceipt(false, newVoucher);
    }
  };

  // মানি রিসিট ও শিক্ষার্থী লেজার প্রিন্ট হ্যান্ডলার (১০০% ক্লিন ও হাই-কনট্রাস্ট প্রিন্ট লেআউট)
  const handlePrintMoneyReceipt = (isPdf: boolean = false, explicitVoucher?: any) => {
    const v = explicitVoucher || {
      voucherNo: voucherNo || `VCH-${Date.now().toString().slice(-6)}`,
      billNo: receiptNo || `MR-${Date.now().toString().slice(-4)}`,
      studentId: currentStudent?.id || studentIdInput || "N/A",
      studentName: currentStudent?.name || (isTemp ? tempStudentData.name : "শিক্ষার্থী"),
      courseName: currentStudent?.course || (isTemp ? tempStudentData.course : "ডিপ্লোমা"),
      batch: currentStudent?.batch || (isTemp ? tempStudentData.batch : "চলমান"),
      date: paymentDate,
      method: "নগদ (Cash)",
      totalAmount: grandTotalCollected,
      totalContract: currentStudent?.totalContractFee || 344000,
      totalDue: currentRecurringDue,
      remainingContractBalance: currentRecurringDue,
      rows: feeRows
    };

    const isPaid = (Number(v.totalAmount) > 0);
    const isDue = (Number(v.totalAmount) === 0 && (Number(v.remainingContractBalance) > 0 || Number(v.totalDue) > 0));

    const printWin = window.open("", "_blank");
    if (!printWin) {
      window.print();
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>মানি রিসিট ও শিক্ষার্থী লেজার - ${v.voucherNo}</title>
        <style>
          @page { size: A4 portrait; margin: 10mm; }
          * { box-sizing: border-box; }
          body {
            font-family: 'Kalpurush', 'Nikosh', 'SolaimanLipi', sans-serif;
            color: #0f172a;
            margin: 0;
            padding: 10px;
            font-size: 10pt;
            background: #ffffff;
            line-height: 1.4;
          }
          .receipt-box {
            border: 2px solid #047857;
            border-radius: 12px;
            padding: 18px 22px;
            background: #ffffff;
            position: relative;
            z-index: 1;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #047857;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .header h1 {
            margin: 0;
            font-size: 19pt;
            color: #047857;
            font-weight: 900;
          }
          .header .en-title {
            font-size: 10pt;
            font-weight: bold;
            color: #1e3a8a;
            margin-top: 2px;
          }
          .header p {
            margin: 3px 0 0 0;
            font-size: 9pt;
            color: #334155;
          }
          .badge-row {
            text-align: center;
            margin: 10px 0 14px 0;
          }
          .badge-title {
            background: #047857;
            color: #ffffff;
            padding: 4px 24px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 11pt;
            display: inline-block;
            letter-spacing: 0.5px;
          }
          .meta-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
          }
          .meta-table td {
            padding: 4px 6px;
            font-size: 9.5pt;
            border: none;
          }
          .table-items {
            width: 100%;
            border-collapse: collapse;
            margin-top: 6px;
            margin-bottom: 14px;
          }
          .table-items th, .table-items td {
            border: 1px solid #475569;
            padding: 6px 8px;
            font-size: 9pt;
          }
          .table-items th {
            background: #ecfdf5;
            color: #065f46;
            font-weight: bold;
            text-align: center;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .text-bold { font-weight: bold; }
          .summary-card {
            background: #f8fafc;
            border: 1.5px solid #cbd5e1;
            border-radius: 8px;
            padding: 10px 14px;
            margin-top: 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 10pt;
          }
          .summary-collected {
            background: #ecfdf5;
            border: 1.5px solid #059669;
            color: #065f46;
            padding: 6px 14px;
            border-radius: 6px;
            font-weight: 900;
            font-size: 12pt;
          }
          .footer-signs {
            margin-top: 55px;
            display: flex;
            justify-content: space-between;
            text-align: center;
            font-size: 9pt;
          }
          .sign-line {
            border-top: 1.2px dashed #334155;
            width: 160px;
            padding-top: 4px;
            font-weight: bold;
          }
          .no-print-bar {
            background: #0f172a;
            color: #ffffff;
            padding: 10px 16px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 12px;
          }
          .print-btn {
            background: #059669;
            color: #ffffff;
            border: none;
            padding: 6px 16px;
            border-radius: 6px;
            font-weight: bold;
            cursor: pointer;
            font-size: 10pt;
          }
          @media print {
            .no-print-bar { display: none !important; }
            body { padding: 0 !important; }
            .receipt-box { border: 1.5px solid #047857 !important; }
          }
        </style>
      </head>
      <body>
        <div class="no-print-bar">
          <div>
            <strong>${isPdf ? "💡 পিডিএফ সংরক্ষণ ফরম্যাট" : "🖨️ মানি রিসিট ও শিক্ষার্থী লেজার প্রিন্ট"}</strong>
            <span style="font-size: 8.5pt; opacity: 0.8; margin-left: 8px;">(অফিসিয়াল লেটারহেড ও লেজার ভাউচার)</span>
          </div>
          <button class="print-btn" onclick="window.print()">
            ${isPdf ? "📥 PDF হিসেবে সেভ করুন / প্রিন্ট" : "🖨️ প্রিন্ট করুন"}
          </button>
        </div>

        <div class="receipt-box">
          <div class="header">
            <div style="display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 4px;">
              ${dynamicInst.logoUrl ? `<img src="${dynamicInst.logoUrl}" alt="Logo" style="height: 52px; max-width: 70px; object-fit: contain;" />` : ""}
              <div>
                <h1>${dynamicInst.instituteNameBn}</h1>
                ${dynamicInst.instituteNameEn ? `<div class="en-title">${dynamicInst.instituteNameEn}</div>` : ""}
              </div>
            </div>
            <p>${dynamicInst.address} | মোবাইল: ${dynamicInst.mobile} | ইমেইল: ${dynamicInst.email}</p>
            <p style="font-weight: bold; color: #047857; margin-top: 3px;">হিসাব ও অর্থ বিভাগ — শিক্ষার্থী লেজার ও অফিসিয়াল মানি রিসিট</p>
          </div>

          <div class="badge-row">
            <span class="badge-title">ফি আদায় রশিদ ও শিক্ষার্থী লেজার ভাউচার</span>
          </div>

          <table class="meta-table">
            <tr>
              <td width="50%"><strong>শিক্ষার্থী আইডি:</strong> <span style="font-family:monospace; font-weight:bold; color:#1e3a8a;">${v.studentId}</span></td>
              <td width="50%"><strong>ভাউচার নং:</strong> <span style="font-family:monospace; font-weight:bold; color:#047857;">${v.voucherNo}</span></td>
            </tr>
            <tr>
              <td><strong>শিক্ষার্থীর নাম:</strong> <strong>${v.studentName}</strong></td>
              <td><strong>বিল / চালান / রশিদ নং:</strong> <span style="font-family:monospace;">${v.billNo || "N/A"}</span></td>
            </tr>
            <tr>
              <td><strong>কোর্স / বিভাগ:</strong> ${v.courseName}</td>
              <td><strong>আদায়ের তারিখ:</strong> ${v.date}</td>
            </tr>
            <tr>
              <td><strong>ব্যাচ / শিক্ষাবর্ষ:</strong> ${v.batch}</td>
              <td><strong>আদায়ের মাধ্যম:</strong> ${v.method || "নগদ (Cash)"}</td>
            </tr>
          </table>

          <table class="table-items">
            <thead>
              <tr>
                <th style="width: 32px;">ক্র.</th>
                <th>ফি-এর খাত / বিবরণ</th>
                <th style="width: 105px;">৪ বছরের চুক্তি / ধার্য</th>
                <th style="width: 110px;">চলতি আদায় / জমা</th>
                <th style="width: 85px;">ওয়েভার / ছাড়</th>
                <th style="width: 115px;">অবশিষ্ট নিট বকেয়া</th>
              </tr>
            </thead>
            <tbody>
              ${(v.rows || [])
                .filter((r: any) => (Number(r.paidAmount) > 0 || Number(r.waiver) > 0 || Number(r.contractFee) > 0 || Number(r.currentDue) > 0))
                .map((r: any, idx: number) => `
                  <tr>
                    <td class="text-center">${idx + 1}</td>
                    <td>
                      <strong>${r.category}</strong>
                      ${r.remarks ? `<br/><span style="font-size:8pt; color:#64748b;">${r.remarks}</span>` : ""}
                    </td>
                    <td class="text-right">৳${(Number(r.contractFee) || 0).toLocaleString()}</td>
                    <td class="text-right text-bold" style="color: #047857;">৳${(Number(r.paidAmount) || 0).toLocaleString()}</td>
                    <td class="text-right" style="color: #64748b;">৳${(Number(r.waiver) || 0).toLocaleString()}</td>
                    <td class="text-right text-bold" style="color: #0f172a;">৳${(Number(r.remainingDueAfter ?? r.currentDue) || 0).toLocaleString()}</td>
                  </tr>
                `).join("")}
            </tbody>
          </table>

          <div class="summary-card">
            <div>
              <div><strong>৪ বছরের মোট চুক্তি/ধার্য:</strong> ৳${(Number(v.totalContract) || 0).toLocaleString()}</div>
              <div style="margin-top: 3px;"><strong>লেনদেন পরবর্তী অবশিষ্ট বকেয়া:</strong> <span style="color: #b91c1c; font-weight: bold;">৳${(Number(v.remainingContractBalance) || 0).toLocaleString()}</span></div>
            </div>
            <div class="summary-collected">
              সর্বমোট আদায়কৃত টাকা: ৳${(Number(v.totalAmount) || 0).toLocaleString()}
            </div>
          </div>

          <div class="footer-signs">
            <div><div class="sign-line">হিসাবরক্ষক / ক্যাশিয়ার</div></div>
            <div><div class="sign-line">শিক্ষার্থী / অভিভাবকের স্বাক্ষর</div></div>
            <div><div class="sign-line"><strong>${getStoredPrincipalProfile().name}</strong><br><span style="font-size: 8pt; font-weight: normal;">${getStoredPrincipalProfile().designation || 'অধ্যক্ষ / পরিচালক'}</span></div></div>
          </div>

          <div style="text-align: center; margin-top: 24px; font-size: 8pt; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 5px;">
            এই ভাউচারটি ${dynamicInst.instituteNameBn} সফটওয়্যার সিস্টেম হতে স্বয়ংক্রিয়ভাবে মুদ্রিত।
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
    `;

    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();
    printWin.focus();
  };

  return (
    <div className="max-w-6xl mx-auto p-4 bg-slate-100 min-h-screen font-sans text-xs text-slate-800 space-y-4 relative">
      <style>{`
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            background: #ffffff !important;
          }
          .no-print, button, datalist, select, input[type="file"] {
            display: none !important;
          }
          .max-w-6xl {
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #ffffff !important;
          }
        }
      `}</style>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
        
        {/* ================= হেডার ও স্ট্যাটাস ================= */}
        <div className="flex flex-wrap justify-between items-center border-b pb-3 gap-2">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isFormActive ? "bg-emerald-500" : "bg-amber-400 animate-pulse"}`}></span>
            <h2 className="text-base font-bold text-slate-900">নতুন আয় / প্রাপ্তি এন্ট্রি ও শিক্ষার্থী লেজার</h2>
          </div>
          {!isFormActive ? (
            <span className="bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs">
              <Lock size={13} /> শিক্ষার্থী আইডি প্রদান করুন (ফরম বর্তমানে সম্পূর্ণ লক)
            </span>
          ) : (
            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <CheckCircle size={13} /> সম্পূর্ণ ফরম সক্রিয়
            </span>
          )}
        </div>

        {/* ================= ১. আইডি টাইপ ড্রপডাউন ও আইডি ইনপুট বক্স ================= */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-50/70 p-4 rounded-2xl border border-slate-200">
          {/* ড্রপডাউন: আইডি টাইপ সিলেক্ট */}
          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              আইডির ধরন নির্বাচন করুন *
            </label>
            <select
              value={idType}
              onChange={(e) => {
                const val = e.target.value as "permanent" | "temporary";
                setIdType(val);
                if (val === "permanent") {
                  const targetId = admittedStudents[0]?.studentId || admittedStudents[0]?.id || "STU-26-D001";
                  setStudentIdInput(targetId);
                } else {
                  const targetApp = applicationList[0];
                  const tempId = targetApp?.formNo || targetApp?.id || "TEMP-2026-081";
                  setStudentIdInput(tempId);
                  setTempStudentData({
                    name: targetApp?.nameBn || targetApp?.name || "মোঃ তানজিম আহমেদ",
                    course: targetApp?.course || "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
                    batch: targetApp?.batch || targetApp?.batchNo || "৬৬তম (২০২৬-২০২৭)"
                  });
                }
              }}
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 outline-none cursor-pointer shadow-2xs"
            >
              <option value="permanent">স্থায়ী আইডি নং (ভর্তি সম্পন্ন)</option>
              <option value="temporary">অস্থায়ী আইডি নং (নতুন ভর্তি আবেদন)</option>
            </select>
          </div>

          {/* আইডি ইনপুট ফিল্ড */}
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              {isTemp ? "অস্থায়ী আবেদন আইডি *" : "শিক্ষার্থীর আইডি নং প্রদান করুন *"}
            </label>
            <input
              type="text"
              list={isTemp ? "temp-id-suggestions-income" : "perm-id-suggestions-income"}
              value={studentIdInput}
              onChange={(e) => {
                const val = e.target.value;
                setStudentIdInput(val);
                if (isTemp) {
                  const cleanVal = val.toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
                  const matchedApp = applicationList.find(
                    (a: any) =>
                      String(a.formNo || a.id || "").toLowerCase().replace(/[^a-zA-Z0-9]/g, "") === cleanVal
                  );
                  if (matchedApp) {
                    setTempStudentData({
                      name: matchedApp.nameBn || matchedApp.name || "",
                      course: matchedApp.course || "",
                      batch: matchedApp.batch || matchedApp.batchNo || "৬৬তম (২০২৬-২০২৭)"
                    });
                  }
                }
              }}
              placeholder={isTemp ? "TEMP-2026-..." : "STU-2026-..."}
              className="w-full bg-white border-2 border-indigo-400 focus:border-indigo-600 rounded-xl px-3.5 py-2 text-sm font-mono font-bold text-slate-950 outline-none shadow-2xs"
              autoFocus
            />
            <datalist id="perm-id-suggestions-income">
              {admittedStudents.map((stu) => {
                const sid = stu.studentId || stu.id;
                const sname = stu.nameBn || stu.nameBangla || stu.name || "";
                const scourse = stu.course || stu.courseName || "";
                return (
                  <option key={sid} value={sid}>
                    {sid} - {sname} ({scourse})
                  </option>
                );
              })}
            </datalist>
            <datalist id="temp-id-suggestions-income">
              {applicationList.map((app: any) => {
                const aid = app.formNo || app.id;
                const aname = app.nameBn || app.name || "নতুন আবেদনকারী";
                const acourse = app.course || "কোর্স";
                return (
                  <option key={aid} value={aid}>
                    {aid} - {aname} ({acourse})
                  </option>
                );
              })}
            </datalist>
          </div>

          {/* ডানপাশের নোটিফিকেশন বার */}
          <div className="md:col-span-5">
            {!isTemp ? (
              <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>শিক্ষার্থী চিহ্নিত হয়েছে: {currentStudent?.name || "..."} ({currentStudent?.course || "..."}) — যাবতীয় ঘর আনলক ও অটো-ফিল্ড।</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-bold">
                <AlertTriangle size={16} className="text-amber-600 shrink-0" />
                <span>অস্থায়ী আইডি মোড: মৌলিক তথ্য ম্যানুয়ালি এন্ট্রি করুন। রেজি, চুক্তি ফি ও বকেয়া লক থাকবে।</span>
              </div>
            )}
          </div>
        </div>

        {/* ================= সম্পূর্ণ লক/একটিভ মূল ফরম কনটেইনার ================= */}
        <div
          className={`space-y-5 transition-all duration-300 ${
            !isFormActive
              ? "opacity-40 grayscale pointer-events-none select-none filter blur-[0.3px]"
              : "opacity-100 grayscale-0 pointer-events-auto"
          }`}
        >
          {/* মেটা তথ্য */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-300">
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">আয়ের ভাউচার নং *</label>
              <input type="text" readOnly value={voucherNo} className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold sm:text-base text-slate-950 outline-none shadow-2xs" />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">বিল / চালান / রশিদ নং</label>
              <input type="text" placeholder="যেমন: INV-2026 বা রশিদ নং" value={receiptNo} onChange={(e) => setReceiptNo(e.target.value)} className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none focus:border-indigo-600 shadow-2xs" />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">প্রাপ্তির মাধ্যম</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 outline-none cursor-pointer shadow-2xs">
                <option>নগদ (Cash)</option>
                <option>ব্যাংক ডিপোজিট</option>
                <option>বিকাশ / নগদ (MFS)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">জমার তারিখ</label>
              <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base text-slate-950 outline-none font-mono shadow-2xs" />
            </div>
          </div>

          {/* ================= ২. শিক্ষার্থীর তথ্যাবলি গ্রিড ================= */}
          <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-300 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* শিক্ষার্থীর আইডি নং */}
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">শিক্ষার্থীর আইডি নং *</label>
                <input
                  type="text"
                  readOnly
                  value={studentIdInput}
                  className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                />
              </div>

              {/* শিক্ষার্থীর নাম */}
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">শিক্ষার্থীর নাম</label>
                <input
                  type="text"
                  readOnly={!isTemp}
                  value={isTemp ? tempStudentData.name : currentStudent?.name || ""}
                  onChange={(e) => isTemp && setTempStudentData({ ...tempStudentData, name: e.target.value })}
                  placeholder={isTemp ? "শিক্ষার্থীর নাম লিখুন..." : ""}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base outline-none shadow-2xs ${
                    isTemp ? "bg-white border-indigo-400 text-slate-950 placeholder:text-slate-500 focus:ring-1 focus:ring-indigo-500" : "bg-slate-100 border-slate-300 text-slate-950"
                  }`}
                />
              </div>

              {/* কোর্সের নাম */}
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">কোর্সের নাম</label>
                <input
                  type="text"
                  readOnly={!isTemp}
                  value={isTemp ? tempStudentData.course : currentStudent?.course || ""}
                  onChange={(e) => isTemp && setTempStudentData({ ...tempStudentData, course: e.target.value })}
                  placeholder={isTemp ? "কোর্সের নাম লিখুন..." : ""}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base outline-none shadow-2xs ${
                    isTemp ? "bg-white border-indigo-400 text-slate-950 placeholder:text-slate-500" : "bg-slate-100 border-slate-300 text-slate-950"
                  }`}
                />
              </div>

              {/* কোন বর্ষ / সেমিস্টার (১০০% ম্যানুয়াল এডিটেবল ইনপুট) */}
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
                  কোন বর্ষ / সেমিস্টার
                </label>
                <input
                  type="text"
                  value={manualYearSemester}
                  onChange={(e) => setManualYearSemester(e.target.value)}
                  placeholder="যেমন: ১ম বর্ষ / ১ম সেমিস্টার..."
                  className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 outline-none shadow-2xs transition"
                />
              </div>

              {/* কত তম ব্যাচ */}
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">কত তম ব্যাচ</label>
                <input
                  type="text"
                  readOnly={!isTemp}
                  value={isTemp ? tempStudentData.batch : currentStudent?.batch || ""}
                  onChange={(e) => isTemp && setTempStudentData({ ...tempStudentData, batch: e.target.value })}
                  placeholder={isTemp ? "ব্যাচ লিখুন..." : ""}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base outline-none shadow-2xs ${
                    isTemp ? "bg-white border-indigo-400 text-slate-950 placeholder:text-slate-500" : "bg-slate-100 border-slate-300 text-slate-950"
                  }`}
                />
              </div>

              {/* রেজিস্ট্রেশন নং (অস্থায়ী মোডে এরোর দেখাবে) */}
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">রেজিস্ট্রেশন নং</label>
                {isTemp ? (
                  <div className="w-full bg-rose-50 border border-rose-300 text-rose-800 font-bold px-3.5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs">
                    <AlertTriangle size={15} className="shrink-0 text-rose-600" />
                    <span>⚠️ রেজিস্ট্রেশন পেন্ডিং</span>
                  </div>
                ) : (
                  <input
                    type="text"
                    readOnly
                    value={currentStudent?.regNo || ""}
                    className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                  />
                )}
              </div>

              {/* চার বছরের সর্বমোট চুক্তি ফি (অপরিবর্তনযোগ্য লকড মান) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs sm:text-sm font-black text-slate-900">চার বছরের সর্বমোট চুক্তি ফি</label>
                  <span className="text-[10px] font-bold text-slate-700 bg-slate-200 border border-slate-300 px-1.5 py-0.5 rounded flex items-center gap-1">
                    <Lock size={10} className="text-slate-600" /> লকড
                  </span>
                </div>
                {isTemp ? (
                  <div className="w-full bg-rose-50 border border-rose-300 text-rose-800 font-bold px-3.5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs">
                    <AlertTriangle size={15} className="shrink-0 text-rose-600" />
                    <span>⚠️ চুক্তি ফি অনির্ধারিত</span>
                  </div>
                ) : (
                  <div className="w-full bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base font-mono font-black text-slate-950 shadow-2xs">
                    ৳{Number(currentStudent?.totalContractFee || 344000).toLocaleString()}
                  </div>
                )}
              </div>

              {/* চার বছরের চুক্তির অবশিষ্ট বকেয়া (স্বতন্ত্র ও অপরিবর্তনযোগ্য ৩৬,০০০) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs sm:text-sm font-black text-slate-900">চার বছরের চুক্তির অবশিষ্ট বকেয়া</label>
                  <span className="text-[10px] font-bold text-slate-700 bg-slate-200 border border-slate-300 px-1.5 py-0.5 rounded flex items-center gap-1">
                    <Lock size={10} className="text-slate-600" /> লকড
                  </span>
                </div>
                {isTemp ? (
                  <div className="w-full bg-rose-50 border border-rose-300 text-rose-800 font-bold px-3.5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs">
                    <AlertTriangle size={15} className="shrink-0 text-rose-600" />
                    <span>⚠️ রিকারিং প্রযোজ্য নয়</span>
                  </div>
                ) : (
                  <div className="w-full bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base font-mono font-black text-slate-950 shadow-2xs">
                    ৳{Number(currentStudent?.baseContractBalance || 36000).toLocaleString()}
                  </div>
                )}
              </div>

            </div>

            {/* কোর্স মেয়াদ অবস্থা ও বর্ধিত মেয়াদ সমন্বয় প্যানেল (Course Tenure & Extended Period Controls) */}
            <div className="pt-2 border-t border-slate-200">
              <div className="bg-slate-100/80 p-3.5 rounded-xl border border-slate-300 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 items-center">
                  
                  {/* শিক্ষার্থীর কোর্স মেয়াদ অবস্থা */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 mb-1.5 flex items-center gap-1.5">
                      <Clock size={14} className="text-indigo-600" />
                      শিক্ষার্থীর কোর্স মেয়াদ অবস্থা *
                    </label>
                    <select
                      value={courseTenureStatus}
                      onChange={(e) => setCourseTenureStatus(e.target.value as "regular" | "extended")}
                      className={`w-full border rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base outline-none cursor-pointer shadow-2xs transition ${
                        courseTenureStatus === "extended"
                          ? "bg-amber-50 border-amber-400 text-amber-950 ring-2 ring-amber-300 font-bold"
                          : "bg-white border-slate-300 text-slate-950 focus:border-indigo-600"
                      }`}
                    >
                      <option value="regular">নিয়মিত (৪ বছর / ৪৮ মাস)</option>
                      <option value="extended">বর্ধিত মেয়াদ (৫ম-৮ম বছর / ইয়ার ড্রপ)</option>
                    </select>
                  </div>

                  {/* যখন বর্ধিত মেয়াদ সিলেক্ট করা হবে: বর্তমান চলমান বর্ষ/সেশন */}
                  {courseTenureStatus === "extended" && (
                    <div className="animate-in fade-in">
                      <label className="block text-xs sm:text-sm font-black text-slate-950 mb-1.5">
                        বর্তমান চলমান বর্ষ/সেশন *
                      </label>
                      <select
                        value={extendedOngoingYear}
                        onChange={(e) => {
                          const yr = e.target.value;
                          setExtendedOngoingYear(yr);
                          let m = 12;
                          if (yr === "৫ম বর্ষ") m = 12;
                          else if (yr === "৬ষ্ঠ বর্ষ") m = 24;
                          else if (yr === "৭ম বর্ষ") m = 36;
                          else if (yr === "৮ম বর্ষ") m = 48;
                          setExtendedOverstayMonths(m);
                          setFeeRows((prev) => prev.map((r) => r.isRecurring ? { ...r, extraMonthsPassed: m } : r));
                        }}
                        className="w-full bg-white border border-amber-300 focus:border-amber-600 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 outline-none cursor-pointer shadow-2xs font-semibold"
                      >
                        <option value="৫ম বর্ষ">৫ম বর্ষ (অতিরিক্ত ১ বছর)</option>
                        <option value="৬ষ্ঠ বর্ষ">৬ষ্ঠ বর্ষ (অতিরিক্ত ২ বছর)</option>
                        <option value="৭ম বর্ষ">৭ম বর্ষ (অতিরিক্ত ৩ বছর)</option>
                        <option value="৮ম বর্ষ">৮ম বর্ষ (অতিরিক্ত ৪ বছর)</option>
                      </select>
                    </div>
                  )}

                  {/* যখন বর্ধিত মেয়াদ সিলেক্ট করা হবে: অতিরিক্ত অতিক্রান্ত মাস */}
                  {courseTenureStatus === "extended" && (
                    <div className="animate-in fade-in">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs sm:text-sm font-black text-slate-950">
                          অতিরিক্ত অতিক্রান্ত মাস *
                        </label>
                        <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded border border-amber-400">
                          ইয়ার ড্রপ
                        </span>
                      </div>
                      <div className="relative flex items-center">
                        <input
                          type="number"
                          min="1"
                          value={extendedOverstayMonths}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setExtendedOverstayMonths(val);
                            setFeeRows((prev) => prev.map((r) => r.isRecurring ? { ...r, extraMonthsPassed: val } : r));
                          }}
                          className="w-full bg-white border-2 border-amber-400 focus:border-amber-600 rounded-xl px-3.5 py-2.5 pr-12 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                          placeholder="যেমন: ১২ মাস, ২৪ মাস..."
                        />
                        <span className="text-xs font-bold text-slate-600 absolute right-3 pointer-events-none">
                          মাস
                        </span>
                      </div>
                    </div>
                  )}

                </div>

                {/* বর্ধিত মেয়াদের অ্যালার্ট ব্যানার */}
                {courseTenureStatus === "extended" && (
                  <div className="flex items-center gap-2 p-2.5 bg-amber-100/90 border border-amber-300 rounded-xl text-amber-950 text-xs font-bold animate-in fade-in">
                    <AlertTriangle size={16} className="text-amber-700 shrink-0" />
                    <span>
                      <strong>সতর্কতা:</strong> শিক্ষার্থী বর্ধিত মেয়াদে ({extendedOngoingYear}) অধ্যয়নরত। অতিরিক্ত অতিক্রান্ত সময়: <strong>{extendedOverstayMonths} মাস</strong>। আয়ের খাতের রিকারিং টেবিলে ৪ বছরের চুক্তির মূল বকেয়া অপরিবর্তিত রেখে অতিরিক্ত মেয়াদের পাওনা ও বর্তমান বকেয়া স্বয়ংক্রিয় সমন্বিত হবে।
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* আয়ের খাতসমূহ ডুয়েল-লজিক টেবিল */}
          <div className="space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                  <span className="text-emerald-700">❖</span> আয়ের খাতসমূহ (ডুয়েল লজিক টেবিল):
                </span>
                {/* ১. দুটি টগল / ট্যাব অপশন পাশাপাশি (Capture 19_3) */}
                <div className="inline-flex items-center p-1 bg-slate-200/80 rounded-xl border border-slate-300 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => {
                      setDualLogicActiveOption("four_year");
                      setCourseTenureStatus("regular");
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
                      dualLogicActiveOption === "four_year"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-slate-700 hover:text-slate-950 hover:bg-slate-100/70"
                    }`}
                  >
                    <Lock size={12} className={dualLogicActiveOption === "four_year" ? "text-white" : "text-slate-500"} />
                    <span>চার বছরের চুক্তির ফি</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDualLogicActiveOption("extra_semester");
                      setCourseTenureStatus("extended");
                    }}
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
              </div>

              <button
                type="button"
                onClick={handleAddRow}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition shadow-2xs"
              >
                <Plus size={13} /> ++ খাত যোগ (Add Multi-Entry)
              </button>
            </div>

            <div className="space-y-3">
              {feeRows.map((row, index) => (
                <div key={row.id} className="bg-slate-50/90 border border-slate-300 p-3.5 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-950 flex items-center justify-center font-black text-xs">{index + 1}</span>
                      <select
                        value={row.category}
                        onChange={(e) => handleRowChange(row.id, "category", e.target.value)}
                        className="bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base text-slate-950 outline-none cursor-pointer shadow-2xs"
                      >
                        {dualLogicActiveOption === "extra_semester" ? (
                          <optgroup label="অতিরিক্ত সেমিস্টার / বর্ধিত রিকারিং খাতসমূহ">
                            <option value="অতিরিক্ত সেমিস্টার / মাসিক বর্ধিত ফি">অতিরিক্ত সেমিস্টার / মাসিক বর্ধিত ফি</option>
                            <option value="মাসিক বেতন">মাসিক বেতন (বর্ধিত মেয়াদ)</option>
                            <option value="উন্নয়ন ফি">উন্নয়ন ফি (বর্ধিত)</option>
                            <option value="প্রেক্টিক্যাল ফি">প্রেক্টিক্যাল ফি (বর্ধিত)</option>
                            <option value="হোস্টেল ফি">হোস্টেল ফি (বর্ধিত)</option>
                          </optgroup>
                        ) : (
                          <>
                            <optgroup label="রিকারিং খাতসমূহ (Type A)">
                              {RECURRING_SECTORS.map((c) => (<option key={c} value={c}>{c}</option>))}
                            </optgroup>
                            <optgroup label="এককালীন ফিক্সড খাতসমূহ (Type B)">
                              {FIXED_SECTORS.map((c) => (<option key={c} value={c}>{c}</option>))}
                            </optgroup>
                          </>
                        )}
                      </select>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-md border ${
                        dualLogicActiveOption === "extra_semester"
                          ? "bg-amber-100 text-amber-950 border-amber-400"
                          : row.isRecurring
                          ? "bg-emerald-50 text-emerald-950 border-emerald-300"
                          : "bg-amber-50 text-amber-950 border-amber-300"
                      }`}>
                        {dualLogicActiveOption === "extra_semester"
                          ? "অতিরিক্ত সেমিস্টার / বর্ধিত মেয়াদ"
                          : row.isRecurring
                          ? "Type A: Chained Formula"
                          : "Type B: Manual Fixed Fee"}
                      </span>
                      {Number(row.waiver) > 0 && (
                        <span className="text-xs font-bold px-2.5 py-1 rounded-md border bg-amber-100 text-amber-950 border-amber-300 flex items-center gap-1 shadow-2xs">
                          <Tag size={12} className="text-amber-700 shrink-0" />
                          আর্থিক মওকুফ: ৳{Number(row.waiver).toLocaleString()}
                        </span>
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
                             OPTION 2: [অতিরিক্ত সেমিস্টার ফি] (Dedicated Over-Tenancy Structure)
                           ========================================================================= */
                        <div className="space-y-4">
                          {/* LINE 1: সর্বশেষ জমার তারিখ, বর্তমান জমার তারিখ, অতিরিক্ত মোট মাস / সেমিস্টার, প্রতি মাসের / সেমিস্টারের ফি */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end pb-3.5 border-b border-amber-200">
                            {/* ১. সর্বশেষ জমার তারিখ */}
                            <div className="flex flex-col justify-end">
                              <div className="flex justify-between items-center mb-1.5">
                                <label className="text-xs sm:text-sm font-black text-slate-900">
                                  সর্বশেষ জমার তারিখ
                                </label>
                                <span className="text-xs font-mono font-bold text-amber-950 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded">
                                  {formatToBanglaDate(row.lastDate || getSectorLastPaidDate(currentStudent, row.category) || "2026-01-01")}
                                </span>
                              </div>
                              <input
                                type="text"
                                readOnly
                                value={formatStrictDDMMYYYY(row.lastDate || getSectorLastPaidDate(currentStudent, row.category) || "2026-01-01")}
                                className="w-full bg-slate-100 border border-slate-300 rounded-xl px-2.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 text-center shadow-2xs cursor-not-allowed"
                                title="সর্বশেষ পরিশোধিত তারিখ"
                              />
                            </div>

                            {/* ২. বর্তমান জমার তারিখ */}
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs sm:text-sm font-black text-slate-900 whitespace-nowrap">
                                  বর্তমান জমার তারিখ
                                </label>
                              </div>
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
                                      setFeeRows(feeRows.map((r) => (r.id === row.id ? { ...r, currentDate: newDate } : r)));
                                    }
                                  }}
                                  className="w-full bg-white border border-slate-300 focus:border-amber-600 rounded-xl px-2.5 py-1.5 pr-8 text-xs sm:text-sm font-bold font-mono text-slate-950 outline-none shadow-2xs tracking-wider"
                                />
                                <input
                                  type="date"
                                  value={toISODateString(row.currentDate || paymentDate)}
                                  onChange={(e) => {
                                    const newDate = e.target.value;
                                    if (newDate) {
                                      setFeeRows(feeRows.map((r) => (r.id === row.id ? { ...r, currentDate: newDate } : r)));
                                    }
                                  }}
                                  className="absolute right-1 w-6 h-6 opacity-0 cursor-pointer z-10"
                                  title="ক্যালেন্ডার থেকে তারিখ নির্বাচন করুন"
                                />
                                <Calendar className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 pointer-events-none" />
                              </div>
                            </div>

                            {/* ৩. অতিরিক্ত অতিক্রান্ত মাস (৪৮ মাস পরবর্তী) */}
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs sm:text-sm font-black text-amber-950 whitespace-nowrap">
                                  অতিরিক্ত অতিক্রান্ত মাস (৪৮ মাস পরবর্তী) *
                                </label>
                                <span className="text-[10px] font-bold bg-amber-200 text-amber-950 border border-amber-400 px-1.5 py-0.2 rounded font-mono">
                                  বর্ধিত
                                </span>
                              </div>
                              <div className="relative flex items-center">
                                <input
                                  type="number"
                                  min="0"
                                  value={row.extraMonthsPassed !== undefined ? row.extraMonthsPassed : extendedOverstayMonths}
                                  onChange={(e) => {
                                    const val = Math.max(0, Number(e.target.value) || 0);
                                    setFeeRows(feeRows.map((r) => (r.id === row.id ? { ...r, extraMonthsPassed: val } : r)));
                                  }}
                                  className="w-full bg-amber-50/90 border-2 border-amber-400 focus:border-amber-600 rounded-xl px-2.5 py-1.5 pr-8 text-center font-bold sm:text-base text-slate-950 text-sm shadow-2xs outline-none font-mono"
                                  placeholder="যেমন: ২৪"
                                />
                                <span className="text-[10px] text-amber-950 font-bold absolute right-2 pointer-events-none">
                                  মাস
                                </span>
                              </div>
                            </div>

                            {/* ৪. প্রতি মাসের / সেমিস্টারের ফি */}
                            <div>
                              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 whitespace-nowrap">
                                প্রতি মাসের / সেমিস্টারের ফি *
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={row.monthlyFee ?? 1000}
                                onChange={(e) => {
                                  const val = Number(e.target.value) || 0;
                                  setFeeRows(feeRows.map((r) => (r.id === row.id ? { ...r, monthlyFee: val } : r)));
                                }}
                                className="w-full bg-white border border-slate-300 focus:border-amber-600 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs text-center"
                                placeholder="যেমন: ১০০০"
                              />
                            </div>
                          </div>

                          {/* LINE 2 (৫টি পৃথক ডেডিকেটেড বক্স): চার বছরের চুক্তির অবশিষ্ট বকেয়া, অতিরিক্ত মেয়াদের রিকারিং বকেয়া, আদায়কৃত টাকা *, আর্থিক মওকুফ, বর্তমান মোট বকেয়া */}
                          {(() => {
                            const extraMonths = Number(row.extraMonthsPassed !== undefined ? row.extraMonthsPassed : extendedOverstayMonths) || 0;
                            const feeRate = Number(row.monthlyFee) || 1000;
                            const extraRecurringDue = extraMonths * feeRate; // অতিরিক্ত মেয়াদের রিকারিং বকেয়া (২৪,০০০)
                            const baseContractBalance = Number(row.contractFee ?? (getSectorRemainingContractBalance(currentStudent, row.category) || 36000)); // চার বছরের মূল চুক্তির অবশিষ্ট বকেয়া (৩৬,০০০ অপরিবর্তিত)
                            const paidAmt = Number(row.paidAmount) || 0;
                            const waiverAmt = Number(row.waiver) || 0;
                            // সর্বমোট বকেয়া = (চার বছরের চুক্তির অবশিষ্ট বকেয়া) + (অতিরিক্ত মেয়াদের রিকারিং বকেয়া) [৩৬,০০০ + ২৪,০০০ = ৬০,০০০]
                            // বর্তমান মোট বকেয়া = সর্বমোট বকেয়া - আজকের আদায়কৃত টাকা - আর্থিক মওকুফ
                            const totalDueBeforePayment = baseContractBalance + extraRecurringDue;
                            const currentTotalOutstanding = Math.max(0, totalDueBeforePayment - paidAmt - waiverAmt);
                            const isFullyPaid = currentTotalOutstanding <= 0 && totalDueBeforePayment > 0;

                            return (
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 items-end pt-1">
                                {/* বক্স ১: চার বছরের চুক্তির অবশিষ্ট বকেয়া (৩৬,০০০ লকড ও সংরক্ষিত) */}
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs sm:text-sm font-black text-slate-950 whitespace-nowrap">
                                      চার বছরের চুক্তির অবশিষ্ট বকেয়া
                                    </label>
                                    <span className="text-[10px] font-bold text-slate-700 bg-slate-200 border border-slate-300 px-1.5 py-0.5 rounded flex items-center gap-1 font-mono">
                                      <Lock size={10} className="text-slate-600" /> অপরিবর্তিত
                                    </span>
                                  </div>
                                  <div
                                    className="w-full bg-slate-100/90 border-2 border-slate-300 rounded-xl px-2.5 py-2 text-sm font-black sm:text-base font-mono text-slate-900 text-center shadow-2xs cursor-not-allowed"
                                    title="৪ বছরের মূল চুক্তি ফি ও অবশিষ্ট বকেয়া সম্পূর্ণ অপরিবর্তিত ও সংরক্ষিত"
                                  >
                                    ৳{baseContractBalance.toLocaleString()}
                                  </div>
                                </div>

                                {/* বক্স ২: অতিরিক্ত মেয়াদের রিকারিং বকেয়া (অতিরিক্ত মাস × প্রতি মাসের ফি) */}
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs sm:text-sm font-black text-amber-950 whitespace-nowrap">
                                      অতিরিক্ত মেয়াদের রিকারিং বকেয়া
                                    </label>
                                    <span className="text-[10px] font-bold bg-amber-200 text-amber-950 border border-amber-400 px-1.5 py-0.5 rounded font-mono">
                                      {extraMonths} × ৳{feeRate.toLocaleString()}
                                    </span>
                                  </div>
                                  <div
                                    className="w-full bg-amber-100/90 border-2 border-amber-400 rounded-xl px-2.5 py-2 text-sm font-black sm:text-base font-mono text-amber-950 text-center shadow-2xs"
                                    title={`অতিরিক্ত মেয়াদের রিকারিং বকেয়া = (${extraMonths} মাস × ৳${feeRate}) = ৳${extraRecurringDue.toLocaleString()}`}
                                  >
                                    ৳{extraRecurringDue.toLocaleString()}
                                  </div>
                                </div>

                                {/* বক্স ৩: আদায়কৃত টাকা * */}
                                <div>
                                  <label className="block text-xs sm:text-sm font-black text-slate-950 mb-1.5 whitespace-nowrap">
                                    আদায়কৃত টাকা *
                                  </label>
                                  {Number(row.waiver) > 0 ? (
                                    <div className="w-full bg-rose-50 border border-rose-300 text-rose-700 rounded-xl px-1.5 py-2 text-center font-black text-[11px] sm:text-xs flex items-center justify-center gap-1 shadow-2xs whitespace-nowrap">
                                      <span>⚠️ প্রযোজ্য নহে</span>
                                    </div>
                                  ) : (
                                    <input
                                      type="number"
                                      min="0"
                                      placeholder="0"
                                      value={row.paidAmount === 0 ? "0" : (row.paidAmount || "")}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        const newPaid = val === "" ? 0 : Number(val);
                                        setFeeRows(feeRows.map((r) => (r.id === row.id ? { ...r, paidAmount: newPaid } : r)));
                                      }}
                                      className="w-full bg-white border-2 border-emerald-500 focus:border-emerald-600 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs text-center"
                                    />
                                  )}
                                </div>

                                {/* বক্স ৪: আর্থিক মওকুফ */}
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs sm:text-sm font-black text-amber-950 whitespace-nowrap">
                                      আর্থিক মওকুফ
                                    </label>
                                    {Number(row.waiver) > 0 && (
                                      <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-1 py-0.2 rounded border border-amber-300">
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
                                      const newWaiver = val === "" ? 0 : Math.max(0, Number(val));
                                      setFeeRows(
                                        feeRows.map((r) => {
                                          if (r.id !== row.id) return r;
                                          const updated = { ...r, waiver: newWaiver };
                                          if (newWaiver > 0) {
                                            updated.paidAmount = 0;
                                          }
                                          return updated;
                                        })
                                      );
                                    }}
                                    className="w-full bg-amber-50/80 border-2 border-amber-400 focus:border-amber-600 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs text-center"
                                    title="শিক্ষার্থী পরিশোধে অপারগ হলে আর্থিক মওকুফের টাকা লিখুন"
                                  />
                                </div>

                                {/* বক্স ৫: বর্তমান মোট বকেয়া = (৩৬,০০০ + ২৪,০০০) - আদায়কৃত টাকা - আর্থিক মওকুফ */}
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs sm:text-sm font-black text-rose-950 whitespace-nowrap">
                                      বর্তমান মোট বকেয়া
                                    </label>
                                    {isFullyPaid ? (
                                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1 py-0.2 rounded border border-emerald-300 whitespace-nowrap">
                                        পরিশোধ
                                      </span>
                                    ) : waiverAmt > 0 ? (
                                      <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-1 py-0.2 rounded border border-amber-300 whitespace-nowrap">
                                        মওকুফ সমন্বিত
                                      </span>
                                    ) : null}
                                  </div>
                                  <div
                                    className={`w-full border-2 rounded-xl px-2.5 py-2 text-center shadow-2xs ${
                                      isFullyPaid
                                        ? "bg-emerald-50 border-emerald-400 text-emerald-800 font-bold"
                                        : "bg-rose-50 border-rose-400 text-rose-950 font-black"
                                    }`}
                                    title={`বর্তমান মোট বকেয়া = (${baseContractBalance} + ${extraRecurringDue}) - ${paidAmt} - ${waiverAmt} = ৳${currentTotalOutstanding}`}
                                  >
                                    {isFullyPaid ? (
                                      <span className="text-xs font-bold text-emerald-800">✓ পরিশোধিত (৳০)</span>
                                    ) : (
                                      <span className="text-sm font-black sm:text-base font-mono">
                                        ৳{currentTotalOutstanding.toLocaleString()}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ) : (
                        /* =========================================================================
                             OPTION 1: [চার বছরের চুক্তির ফি] (Exact Capture 19_3 Structure)
                           ========================================================================= */
                        <div className="space-y-4">
                          {/* LINE 1: সর্বশেষ জমার তারিখ, বর্তমান জমার তারিখ, মোট মাস, প্রতি মাসের ফি */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end pb-3.5 border-b border-slate-200">
                            {/* ১. সর্বশেষ জমার তারিখ */}
                            <div className="flex flex-col justify-end">
                              <div className="flex justify-between items-center mb-1.5">
                                <label className="text-xs sm:text-sm font-black text-slate-900">
                                  সর্বশেষ জমার তারিখ
                                </label>
                                <span className="text-xs font-mono font-bold text-indigo-950 bg-indigo-50 border border-indigo-300 px-1.5 py-0.5 rounded">
                                  {formatToBanglaDate(
                                    (row.selectedDateType === "first" && !hasPreviousPaymentForSector(currentStudent, row.category))
                                      ? (currentStudent?.admissionDate || "2026-01-01")
                                      : getSectorLastPaidDate(currentStudent, row.category)
                                  )}
                                </span>
                              </div>

                              {(() => {
                                const isAlreadyPaidBefore = hasPreviousPaymentForSector(currentStudent, row.category);
                                const admissionDate = currentStudent?.admissionDate || "2026-01-01";
                                const lastPaidDate = getSectorLastPaidDate(currentStudent, row.category);
                                const activeType = isAlreadyPaidBefore ? "last" : (row.selectedDateType || "first");

                                return (
                                  <select
                                    value={activeType}
                                    disabled={isAlreadyPaidBefore}
                                    onChange={(e) => {
                                      const newType = e.target.value;
                                      const effectiveDate = newType === "first" ? admissionDate : lastPaidDate;
                                      const newMonthCount = calculateMonthCount(effectiveDate, row.currentDate);
                                      const contract = row.contractFee || getSectorContractAmount(currentStudent, row.category) || 36000;
                                      const runningDue = newType === "first" ? contract : (newMonthCount * (Number(row.monthlyFee) || 0));
                                      const autoPaid = newMonthCount * (Number(row.monthlyFee) || 0);

                                      setFeeRows(
                                        feeRows.map((r) =>
                                          r.id === row.id
                                            ? {
                                                ...r,
                                                selectedDateType: newType,
                                                lastDate: effectiveDate,
                                                monthsCount: newMonthCount,
                                                runningDue: runningDue,
                                                paidAmount: autoPaid
                                              }
                                            : r
                                        )
                                      );
                                    }}
                                    className={`w-full border rounded-xl px-2.5 py-2 text-sm font-bold sm:text-base outline-none cursor-pointer transition shadow-2xs ${
                                      isAlreadyPaidBefore
                                        ? "bg-slate-100 border-slate-300 text-slate-950 cursor-not-allowed"
                                        : "bg-white border-indigo-400 focus:border-indigo-600 text-slate-950"
                                    }`}
                                  >
                                    {!isAlreadyPaidBefore && (
                                      <option value="first">
                                        ১ম মাস: {formatToBanglaDate(admissionDate)}
                                      </option>
                                    )}
                                    <option value="last">
                                      সর্বশেষ: {formatToBanglaDate(lastPaidDate)}
                                    </option>
                                  </select>
                                );
                              })()}
                            </div>

                            {/* ২. বর্তমান জমার তারিখ */}
                            <div>
                              {(() => {
                                const isDuesZero = (row.runningDue === 0 || (currentStudent && currentStudent.currentDue === 0));
                                const shouldHide = isDuesZero && !row.showCurrentDate;

                                if (shouldHide) {
                                  return (
                                    <div className="flex flex-col justify-end">
                                      <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-xs sm:text-sm font-black text-slate-900 whitespace-nowrap">
                                          বর্তমান জমার তারিখ
                                        </label>
                                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 rounded">
                                          ✓ পরিশোধ সম্পন্ন
                                        </span>
                                      </div>
                                      <div className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-2 flex items-center justify-between gap-1 shadow-2xs">
                                        <span className="text-xs sm:text-sm font-mono font-bold text-slate-700">
                                          {formatStrictDDMMYYYY(row.currentDate)}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setFeeRows(feeRows.map((r) => r.id === row.id ? { ...r, showCurrentDate: true } : r));
                                          }}
                                          className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                                        >
                                          তারিখ পরিবর্তন
                                        </button>
                                      </div>
                                    </div>
                                  );
                                }

                                return (
                                  <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                      <label className="block text-xs sm:text-sm font-black text-slate-900 whitespace-nowrap">
                                        বর্তমান জমার তারিখ
                                      </label>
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
                                            const months = calculateMonthCount(row.lastDate, newDate);
                                            const monthly = Number(row.monthlyFee) || 0;
                                            setFeeRows(
                                              feeRows.map((r) =>
                                                r.id === row.id
                                                  ? {
                                                      ...r,
                                                      currentDate: newDate,
                                                      monthsCount: months,
                                                      paidAmount: Number(r.waiver) > 0 ? 0 : months * monthly,
                                                      runningDue: r.selectedDateType === "first" ? (r.contractFee || 36000) : (months * monthly)
                                                    }
                                                  : r
                                              )
                                            );
                                          }
                                        }}
                                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-2.5 py-1.5 pr-8 text-xs sm:text-sm font-bold font-mono text-slate-950 outline-none shadow-2xs tracking-wider"
                                      />
                                      <input
                                        type="date"
                                        value={toISODateString(row.currentDate)}
                                        onChange={(e) => {
                                          const newDate = e.target.value;
                                          const months = calculateMonthCount(row.lastDate, newDate);
                                          const monthly = Number(row.monthlyFee) || 0;
                                          setFeeRows(
                                            feeRows.map((r) =>
                                              r.id === row.id
                                                ? {
                                                    ...r,
                                                    currentDate: newDate,
                                                    monthsCount: months,
                                                    paidAmount: Number(r.waiver) > 0 ? 0 : months * monthly,
                                                    runningDue: r.selectedDateType === "first" ? (r.contractFee || 36000) : (months * monthly)
                                                  }
                                                : r
                                            )
                                          );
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
                            <div>
                              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 whitespace-nowrap">
                                মোট মাস
                              </label>
                              {Number(row.waiver) > 0 ? (
                                <div className="w-full bg-rose-50 border border-rose-300 text-rose-700 rounded-xl px-1.5 py-2 text-center font-black text-[11px] sm:text-xs flex items-center justify-center gap-1 shadow-2xs whitespace-nowrap">
                                  <span>⚠️ প্রযোজ্য নহে</span>
                                </div>
                              ) : (
                                <div className="relative flex items-center">
                                  <input
                                    type="number"
                                    min="0"
                                    value={row.monthsCount}
                                    onChange={(e) => {
                                      const val = Number(e.target.value) || 0;
                                      setFeeRows(
                                        feeRows.map((r) => {
                                          if (r.id !== row.id) return r;
                                          const updated = { ...r, monthsCount: val };
                                          if (!updated.waiver) {
                                            updated.paidAmount = val * (updated.monthlyFee || 0);
                                          }
                                          return updated;
                                        })
                                      );
                                    }}
                                    className="w-full bg-indigo-50/70 border border-indigo-200 focus:border-indigo-600 rounded-xl px-2 py-1.5 pr-6 text-center font-bold sm:text-base text-slate-950 text-sm shadow-2xs outline-none font-mono"
                                  />
                                  <span className="text-[10px] text-slate-500 font-bold absolute right-1.5 pointer-events-none">মাস</span>
                                </div>
                              )}
                            </div>

                            {/* ৪. প্রতি মাসের ফি */}
                            <div>
                              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5 whitespace-nowrap">
                                প্রতি মাসের ফি
                              </label>
                              {Number(row.waiver) > 0 ? (
                                <div className="w-full bg-rose-50 border border-rose-300 text-rose-700 rounded-xl px-1.5 py-2 text-center font-black text-[11px] sm:text-xs flex items-center justify-center gap-1 shadow-2xs whitespace-nowrap">
                                  <span>⚠️ প্রযোজ্য নহে</span>
                                </div>
                              ) : (
                                <input
                                  type="number"
                                  value={row.monthlyFee}
                                  onChange={(e) => {
                                    const newMonthlyFee = Number(e.target.value) || 0;
                                    setFeeRows(
                                      feeRows.map((r) => {
                                        if (r.id !== row.id) return r;
                                        const updated = { ...r, monthlyFee: newMonthlyFee };
                                        if (!updated.waiver) {
                                          updated.paidAmount = (updated.monthsCount || 0) * newMonthlyFee;
                                        }
                                        if (updated.selectedDateType !== "first") {
                                          updated.runningDue = (updated.monthsCount || 0) * newMonthlyFee;
                                        }
                                        return updated;
                                      })
                                    );
                                  }}
                                  className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                                />
                              )}
                            </div>
                          </div>

                          {/* LINE 2: চলতি বকেয়া টাকা, চার বছরের চুক্তির অবশিষ্ট বকেয়া, আদায়কৃত টাকা *, আর্থিক মওকুফ, বর্তমান বকেয়া */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 items-end pt-1">
                            {/* ১. চলতি বকেয়া টাকা */}
                            <div>
                              <label className="block text-xs sm:text-sm font-black text-slate-950 mb-1.5 whitespace-nowrap">
                                চলতি বকেয়া টাকা
                              </label>
                              {Number(row.waiver) > 0 ? (
                                <div className="w-full bg-rose-50 border border-rose-300 text-rose-700 rounded-xl px-1.5 py-2 text-center font-black text-[11px] sm:text-xs flex items-center justify-center gap-1 shadow-2xs whitespace-nowrap">
                                  <span>⚠️ প্রযোজ্য নহে</span>
                                </div>
                              ) : (
                                <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-2 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 text-center shadow-2xs">
                                  ৳{row.runningDue.toLocaleString()}
                                </div>
                              )}
                            </div>

                            {/* ২. চার বছরের চুক্তির অবশিষ্ট বকেয়া (লকড) */}
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label className="text-xs sm:text-sm font-black text-slate-950 whitespace-nowrap">
                                  চার বছরের চুক্তির অবশিষ্ট বকেয়া
                                </label>
                                <span className="text-[10px] font-bold text-slate-700 bg-slate-200 border border-slate-300 px-1.5 py-0.5 rounded flex items-center gap-1">
                                  <Lock size={10} className="text-slate-600" /> লকড
                                </span>
                              </div>
                              <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-2.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 text-center shadow-2xs cursor-not-allowed">
                                ৳{Number(row.contractFee ?? (getSectorRemainingContractBalance(currentStudent, row.category) || 36000)).toLocaleString()}
                              </div>
                            </div>

                            {/* ৩. আদায়কৃত টাকা * */}
                            <div>
                              <label className="block text-xs sm:text-sm font-black text-slate-950 mb-1.5 whitespace-nowrap">
                                আদায়কৃত টাকা *
                              </label>
                              {Number(row.waiver) > 0 ? (
                                <div className="w-full bg-rose-50 border border-rose-300 text-rose-700 rounded-xl px-1.5 py-2 text-center font-black text-[11px] sm:text-xs flex items-center justify-center gap-1 shadow-2xs whitespace-nowrap">
                                  <span>⚠️ প্রযোজ্য নহে</span>
                                </div>
                              ) : (
                                <input
                                  type="number"
                                  min="0"
                                  value={row.paidAmount === 0 ? "0" : (row.paidAmount || "")}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    const newPaid = val === "" ? 0 : Number(val);
                                    setFeeRows(feeRows.map((r) => (r.id === row.id ? { ...r, paidAmount: newPaid } : r)));
                                  }}
                                  className="w-full bg-white border-2 border-emerald-500 focus:border-emerald-600 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs text-center"
                                />
                              )}
                            </div>

                            {/* ৪. আর্থিক মওকুফ */}
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label className="text-xs sm:text-sm font-black text-amber-950 whitespace-nowrap">
                                  আর্থিক মওকুফ
                                </label>
                                {Number(row.waiver) > 0 && (
                                  <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-1 py-0.2 rounded border border-amber-300">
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
                                  const newWaiver = val === "" ? 0 : Math.max(0, Number(val));
                                  setFeeRows(
                                    feeRows.map((r) => {
                                      if (r.id !== row.id) return r;
                                      const updated = { ...r, waiver: newWaiver };
                                      if (newWaiver > 0) {
                                        updated.paidAmount = 0;
                                      } else {
                                        updated.paidAmount = (updated.monthsCount || 0) * (updated.monthlyFee || 0);
                                      }
                                      return updated;
                                    })
                                  );
                                }}
                                className="w-full bg-amber-50/80 border-2 border-amber-400 focus:border-amber-600 rounded-xl px-2.5 py-1.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs text-center"
                              />
                            </div>

                            {/* ৫. বর্তমান বকেয়া */}
                            {(() => {
                              const contractRemaining = Number(row.contractFee ?? (getSectorRemainingContractBalance(currentStudent, row.category) || 36000));
                              const waiverAmt = Number(row.waiver) || 0;
                              const paidAmt = Number(row.paidAmount) || 0;
                              const calculatedDue = waiverAmt > 0
                                ? Math.max(0, contractRemaining - waiverAmt)
                                : Math.max(0, contractRemaining - paidAmt);
                              const isFullyPaid = calculatedDue <= 0;

                              return (
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs sm:text-sm font-black text-slate-950 whitespace-nowrap">
                                      বর্তমান বকেয়া
                                    </label>
                                    {isFullyPaid ? (
                                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1 py-0.2 rounded border border-emerald-300 whitespace-nowrap">
                                        পরিশোধ
                                      </span>
                                    ) : waiverAmt > 0 ? (
                                      <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-1 py-0.2 rounded border border-amber-300 whitespace-nowrap">
                                        মওকুফ সমন্বিত
                                      </span>
                                    ) : null}
                                  </div>
                                  <div
                                    className={`w-full border-2 rounded-xl px-2.5 py-2 text-center shadow-2xs ${
                                      isFullyPaid
                                        ? "bg-emerald-50 border-emerald-400 text-emerald-800"
                                        : "bg-rose-50 border-rose-400 text-slate-950"
                                    }`}
                                  >
                                    {isFullyPaid ? (
                                      <div className="flex items-center justify-center gap-1 text-xs font-bold text-emerald-800">
                                        <span>✓ পরিশোধিত (৳০)</span>
                                      </div>
                                    ) : (
                                      <span className="text-sm font-black sm:text-base font-mono">
                                        ৳{calculatedDue.toLocaleString()}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">শর্ত / বিবরণ</label>
                        <input type="text" placeholder="বিবরণ লিখুন..." className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs" />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">আদায়কৃত টাকা (ম্যানুয়েল) *</label>
                        <input
                          type="number"
                          value={row.paidAmount || ""}
                          onChange={(e) => setFeeRows(feeRows.map(r => r.id === row.id ? { ...r, paidAmount: Number(e.target.value) || 0 } : r))}
                          className="w-full bg-white border-2 border-amber-500 focus:border-amber-600 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* সামারি ড্যাশবোর্ড কার্ডসমূহ */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-amber-50/60 border border-amber-200 p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-amber-800 block">মোট এককালীন ফি জমা:</span>
              <span className="text-base font-black font-mono text-amber-900 block">৳{totalFixedPaid.toLocaleString()}</span>
            </div>
            <div className="bg-emerald-50/60 border border-emerald-200 p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-emerald-800 block">মোট রিকারিং আদায়:</span>
              <span className="text-base font-black font-mono text-emerald-900 block">৳{totalRecurringPaid.toLocaleString()}</span>
            </div>
            <div className="bg-emerald-700 text-white p-3.5 rounded-2xl">
              <span className="text-[10.5px] text-emerald-100 block font-bold">সর্বমোট আদায়কৃত টাকা:</span>
              <span className="text-lg font-black font-mono block">৳{grandTotalCollected.toLocaleString()}</span>
            </div>
          </div>

          {/* অ্যাকশন বাটনসমূহ */}
          <div className="flex flex-wrap justify-between items-center pt-3 border-t gap-2 no-print">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSaveLedger(false)}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Save size={14} /> শুধু লেজার আপডেট (Save Only)
              </button>
              <button
                type="button"
                onClick={() => alert("এডিট অপশন সক্রিয়")}
                className="bg-slate-100 text-slate-700 border border-slate-300 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer"
              >
                <Edit size={14} /> এডিট
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handlePrintMoneyReceipt(true)}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition"
              >
                <FileDown size={14} /> পিডিএফ (PDF)
              </button>
              <button
                type="button"
                onClick={() => handlePrintMoneyReceipt(false)}
                className="bg-teal-700 hover:bg-teal-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition"
              >
                <Printer size={14} /> লেজার ও মানি রিসিট প্রিন্ট
              </button>
              <button
                type="button"
                onClick={() => handleSaveLedger(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-md transition"
              >
                <Printer size={15} /> আয় ভাউচার নিশ্চিত ও প্রিন্ট করুন
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export { StudentIncomeAndSeparateRecurringLedger } from "./StudentIncomeAndSeparateRecurringLedger";
export { DualOptionIncomeLedgerForm } from "./DualOptionIncomeLedgerForm";
