import React, { useState, useEffect, useMemo } from "react";
import {
  Clock,
  Printer,
  Edit3,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  FileText,
  Ban,
  RotateCcw,
  GraduationCap,
  Briefcase,
  Search,
  Save,
  ShieldCheck,
  Building2,
  X,
  User,
  ShieldAlert,
  AlertCircle,
  FileCheck,
  Check,
  Plus,
  Trash2,
  Download,
  FileDown,
  Eye,
  CalendarDays,
  UserX,
  FileWarning,
  BadgeAlert
} from "lucide-react";
import { ModuleTrashButton } from "../common/ModuleTrashButton";
import { ModuleRecycleBinModal } from "../common/ModuleRecycleBinModal";
import { addToTrash, TrashRecord } from "../../utils/recycleBinStorage";
import { useApp } from "../../context/AppContext";
import {
  PERMANENT_KEYS,
  hasPermanentData,
  isFactoryResetModeActive
} from "../../utils/globalPersistence";

// =========================================================================
// ১. টাইপ ডেফিনিশন ও প্রমিত ইন্টারফেস
// =========================================================================
export interface PersonProfile {
  id: string;
  name: string;
  designation: string;
  department: string;
  roleType: "teacher" | "staff";
  roleBadgeText: string;
}

export interface LeaveRecordItem {
  id: number | string;
  personId?: string;
  empId: string;
  name: string;
  role?: string;
  personType?: "teacher" | "staff";
  designation: string;
  department: string;
  category: string;
  duration: string;
  startDate?: string;
  endDate?: string;
  days: number;
  quota?: string;
  remaining?: string;
  extra?: string;
  annualElectiveLeave?: number | string;
  remainingLeave?: number | string;
  excessLeave?: string;
  "বাৎসরিক ঐচ্ছিক ছুটি"?: string | number;
  "অবশিষ্ট পাওনা ছুটি"?: string | number;
  "অতিরিক্ত ছুটি"?: string | number;
  note?: string;
  status: string;
  statusType?: string;
  statusColor?: string;
  statusCode?: "APPROVED" | "CANCELLED" | "PENALTY" | "PENDING" | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DisciplinaryRecordItem {
  id: string;
  memoNo: string;
  empId: string;
  name: string;
  designation: string;
  department: string;
  violationType: string;
  incidentDate: string;
  noticeDate: string;
  replyDeadline: string;
  actionTaken: string;
  fineAmount: number;
  status: "ISSUED" | "REPLIED" | "RESOLVED" | "PENALIZED";
  details: string;
  issuedBy: string;
  createdAt: string;
}

// বাংলা সংখ্যা কনভার্টার হেল্পার
export const toBengaliNumber = (num: number | string): string => {
  if (num === undefined || num === null) return "০";
  const str = String(num);
  const bnDigits: { [key: string]: string } = {
    "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
    "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯"
  };
  return str.replace(/[0-9]/g, (w) => bnDigits[w] || w);
};

// =========================================================================
// ২. প্রাথমিক ডাটাবেজ ও ডিরেক্টরি
// =========================================================================
export const getAllRegisteredPeople = (): PersonProfile[] => {
  const list: PersonProfile[] = [];
  const seenIds = new Set<string>();

  const teacherKeys = ["bimdt_teachers_list", "teachers_database", "erp_teachers_list"];
  for (const key of teacherKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            const id = (item?.id || "").trim();
            if (id && !seenIds.has(id.toUpperCase())) {
              seenIds.add(id.toUpperCase());
              list.push({
                id,
                name: item?.nameBangla || item?.nameBn || item?.name || "সম্মানিত শিক্ষক",
                designation: item?.designation || "প্রভাষক (Lecturer)",
                department: item?.department || "মেডিকেল টেকনোলজি বিভাগ",
                roleType: "teacher",
                roleBadgeText: "শিক্ষক (Faculty / Teacher)"
              });
            }
          }
        }
      }
    } catch {
      // safe fallback
    }
  }

  const staffKeys = ["bimdt_staff_list", "employees_database", "erp_staff_list"];
  for (const key of staffKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            const id = (item?.id || "").trim();
            if (id && !seenIds.has(id.toUpperCase())) {
              seenIds.add(id.toUpperCase());
              const isOfficer = item?.employeeType === "কর্মকর্তা";
              list.push({
                id,
                name: item?.nameBn || item?.name || item?.nameBangla || "কর্মী / কর্মকর্তা",
                designation: item?.designation || (isOfficer ? "প্রশাসনিক কর্মকর্তা" : "অফিস সহকারী"),
                department: item?.department || "প্রশাসন ও হিসাব শাখা",
                roleType: "staff",
                roleBadgeText: isOfficer ? "কর্মকর্তা (Officer)" : "কর্মচারী (Staff)"
              });
            }
          }
        }
      }
    } catch {
      // safe fallback
    }
  }

  // ডিফল্ট প্রতিষ্ঠানিক ফ্যাকাল্টি ও স্টাফ
  const defaultPeople: PersonProfile[] = [
    {
      id: "EMP-101",
      name: "ডা. মোস্তাফিজুর রহমান",
      designation: "অধ্যক্ষ ও প্রধান প্রশাসক",
      department: "মেডিকেল ও ডেন্টাল প্রশাসন",
      roleType: "staff",
      roleBadgeText: "অধ্যক্ষ (Principal)"
    },
    {
      id: "TCH-2026-01",
      name: "ইঞ্জি. মো: তানভীর আহমেদ",
      designation: "বিভাগীয় প্রধান",
      department: "Diploma in Medical Technology Laboratory",
      roleType: "teacher",
      roleBadgeText: "শিক্ষক (Faculty / Teacher)"
    },
    {
      id: "TCH-2026-02",
      name: "মোছা: নাজমুন নাহার",
      designation: "প্রভাষক (Lecturer)",
      department: "Diploma in Medical Technology Dental",
      roleType: "teacher",
      roleBadgeText: "শিক্ষক (Faculty / Teacher)"
    },
    {
      id: "TCH-2026-03",
      name: "মীম আক্তার",
      designation: "প্রভাষক / ইন্সট্রাক্টর",
      department: "Radiology & Imaging",
      roleType: "teacher",
      roleBadgeText: "শিক্ষক (Faculty / Teacher)"
    },
    {
      id: "STF-2026-187",
      name: "সাব্বির আহমেদ",
      designation: "অফিস সহায়ক (MLSS / Staff)",
      department: "প্রশাসন ও হিসাব শাখা",
      roleType: "staff",
      roleBadgeText: "কর্মচারী (Staff)"
    },
    {
      id: "EMP-102",
      name: "মো: আরিফুল ইসলাম",
      designation: "অফিস সহকারী",
      department: "সাধারণ প্রশাসন",
      roleType: "staff",
      roleBadgeText: "কর্মচারী (Staff)"
    }
  ];

  for (const def of defaultPeople) {
    if (!seenIds.has(def.id.toUpperCase())) {
      seenIds.add(def.id.toUpperCase());
      list.push(def);
    }
  }

  return list;
};

// প্রাথমিক ছুটির ডেমো রেকর্ডসমূহ
export const INITIAL_LEAVE_RECORDS: LeaveRecordItem[] = [
  {
    id: "REC-01",
    personId: "STF-2026-187",
    empId: "STF-2026-187",
    name: "সাব্বির আহমেদ",
    role: "কর্মী",
    personType: "staff",
    designation: "অফিস সহায়ক / পিয়ন (MLSS / Peon)",
    department: "প্রশাসন ও হিসাব শাখা",
    quota: "২০ দিন",
    remaining: "১৮ দিন",
    extra: "০ দিন",
    category: "নৈমিত্তিক ছুটি (Casual Leave)",
    duration: "২ দিন (2026-10-10 হতে 2026-10-11)",
    startDate: "2026-10-10",
    endDate: "2026-10-11",
    days: 2,
    annualElectiveLeave: 20,
    remainingLeave: 18,
    excessLeave: "০ দিন",
    "বাৎসরিক ঐচ্ছিক ছুটি": "২০ দিন",
    "অবশিষ্ট পাওনা ছুটি": "১৮ দিন",
    "অতিরিক্ত ছুটি": "০ দিন",
    note: "পারিবারিক প্রয়োজনে জরুরি ছুটি",
    status: "অনুমোদিত",
    statusType: "approved",
    statusCode: "APPROVED"
  },
  {
    id: "REC-02",
    personId: "TCH-2026-03",
    empId: "TCH-2026-03",
    name: "মীম আক্তার",
    role: "শিক্ষক",
    personType: "teacher",
    designation: "প্রভাষক / ইন্সট্রাক্টর",
    department: "Diploma in Medical Technology Dental",
    quota: "২০ দিন",
    remaining: "১৯ দিন",
    extra: "০ দিন",
    category: "চিকিৎসা ছুটি (Medical Leave)",
    duration: "১ দিন (2026-10-05)",
    startDate: "2026-10-05",
    endDate: "2026-10-05",
    days: 1,
    annualElectiveLeave: 20,
    remainingLeave: 19,
    excessLeave: "০ দিন",
    "বাৎসরিক ঐচ্ছিক ছুটি": "২০ দিন",
    "অবশিষ্ট পাওনা ছুটি": "১৯ দিন",
    "অতিরিক্ত ছুটি": "০ দিন",
    note: "অসুস্থতাজনিত চিকিৎসা ছুটি",
    status: "অনুমোদিত",
    statusType: "approved",
    statusCode: "APPROVED"
  },
  {
    id: "REC-03",
    personId: "EMP-101",
    empId: "EMP-101",
    name: "ডা. মোস্তাফিজুর রহমান",
    role: "অধ্যক্ষ",
    personType: "staff",
    designation: "অধ্যক্ষ ও প্রধান প্রশাসক",
    department: "মেডিকেল ও ডেন্টাল প্রশাসন",
    quota: "২০ দিন",
    remaining: "১৮ দিন",
    extra: "০ দিন",
    category: "অর্জিত ছুটি (Earned Leave)",
    duration: "২ দিন (2026-09-22 হতে 2026-09-23)",
    startDate: "2026-09-22",
    endDate: "2026-09-23",
    days: 2,
    annualElectiveLeave: 20,
    remainingLeave: 18,
    excessLeave: "০ দিন",
    "বাৎসরিক ঐচ্ছিক ছুটি": "২০ দিন",
    "অবশিষ্ট পাওনা ছুটি": "১৮ দিন",
    "অতিরিক্ত ছুটি": "০ দিন",
    note: "প্রশাসনিক কর্মশালা ও উচ্চতর কনফারেন্স",
    status: "অনুমোদিত",
    statusType: "approved",
    statusCode: "APPROVED"
  }
];

// প্রাথমিক শৃঙ্খলাভঙ্গ ও শোকজ রেকর্ডসমূহ
export const INITIAL_DISCIPLINARY_RECORDS: DisciplinaryRecordItem[] = [
  {
    id: "DISC-01",
    memoNo: "BIMDT/HR/SC-2026/041",
    empId: "EMP-102",
    name: "মো: আরিফুল ইসলাম",
    designation: "অফিস সহকারী",
    department: "সাধারণ প্রশাসন",
    violationType: "বিনা অনুমতিতে কর্মস্থলে অনুপস্থিতি",
    incidentDate: "2026-10-12",
    noticeDate: "2026-10-13",
    replyDeadline: "2026-10-18",
    actionTaken: "একদিনের বেতন কর্তন (৳500) ও লিখিত শোকজ",
    fineAmount: 500,
    status: "PENALIZED",
    details: "কর্তৃপক্ষের পূর্বানুমতি ব্যতিরেকে গত ১২-১০-২০২৬ তারিখে সম্পূর্ণ কর্মদিবস কর্মস্থলে অনুপস্থিত ছিলেন।",
    issuedBy: "প্রশাসন ও এইচআর শাখা",
    createdAt: "2026-10-13T10:00:00Z"
  },
  {
    id: "DISC-02",
    memoNo: "BIMDT/HR/WRN-2026/019",
    empId: "STF-2026-187",
    name: "সাব্বির আহমেদ",
    designation: "অফিস সহায়ক (MLSS)",
    department: "প্রশাসন ও হিসাব শাখা",
    violationType: "দেরিতে কর্মস্থলে আগমন",
    incidentDate: "2026-10-15",
    noticeDate: "2026-10-15",
    replyDeadline: "2026-10-19",
    actionTaken: "প্রথম সতর্কীকরণ পত্র জারি",
    fineAmount: 0,
    status: "ISSUED",
    details: "ধারাবাহিকভাবে ৩ দিন অফিস নির্ধারিত সময়ের ১ ঘণ্টা বিলম্বে প্রবেশ করার প্রেক্ষিতে সতর্কীকরণ।",
    issuedBy: "অধ্যক্ষ মহোদয়ের দপ্তর",
    createdAt: "2026-10-15T11:30:00Z"
  }
];

// =========================================================================
// ৩. মূল কম্পোনেন্ট: LeaveDisciplineModule
// =========================================================================
export default function LeaveDisciplineModule() {
  const {
    leaveRecords: records,
    setLeaveRecords: setRecords,
    disciplinaryRecords,
    setDisciplinaryRecords
  } = useApp();

  // প্রতিষ্ঠান তথ্য
  const institution = {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: 01333-365590",
    email: "info@bimdt.edu.bd"
  };

  // প্রধান সাব-মডিউল / ডুয়েল ট্যাব স্টেট (Capture 29)
  const [activeTab, setActiveTab] = useState<"leave_tracker" | "disciplinary_register">("leave_tracker");

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল স্টেট (Capture 27_4)
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  // ফ্লোটিং নোটিফিকেশন স্টেট
  const [notification, setNotification] = useState<string | null>(null);
  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // শিক্ষক ও কর্মী প্রোফাইল তালিকা
  const [peopleList, setPeopleList] = useState<PersonProfile[]>(() => getAllRegisteredPeople());

  useEffect(() => {
    const refreshList = () => {
      setPeopleList(getAllRegisteredPeople());
    };
    window.addEventListener("storage", refreshList);
    window.addEventListener("teacher_registered", refreshList);
    window.addEventListener("staff_registered", refreshList);
    return () => {
      window.removeEventListener("storage", refreshList);
      window.removeEventListener("teacher_registered", refreshList);
      window.removeEventListener("staff_registered", refreshList);
    };
  }, []);

  // =========================================================================
  // ট্যাব ১ স্টেট: ছুটি আবেদন ও কোটা ট্র্যাকার
  // =========================================================================
  const [empId, setEmpId] = useState("");
  const [empName, setEmpName] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");
  const [personType, setPersonType] = useState<"teacher" | "staff" | null>(null);
  const [roleBadgeText, setRoleBadgeText] = useState("");
  const [isMatched, setIsMatched] = useState(false);
  const [showIdError, setShowIdError] = useState(false);

  const [leaveCategory, setLeaveCategory] = useState("নৈমিত্তিক ছুটি (Casual Leave)");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);
  const [leaveReason, setLeaveReason] = useState("");

  // বাৎসরিক ঐচ্ছিক কোটা (default 20, persisted)
  const [annualQuota, setAnnualQuota] = useState<number | string>(() => {
    try {
      const saved = localStorage.getItem("bimdt_annual_leave_quota");
      return saved !== null && saved !== "" ? saved : "20";
    } catch {
      return "20";
    }
  });

  const [extraDays, setExtraDays] = useState<number | string>(0);
  const [editingRecordId, setEditingRecordId] = useState<string | number | null>(null);

  // ছুটির রেকর্ড স্টেট গ্লোবাল AppContext থেকে সিঙ্ক করা হয়েছে

  // সার্চ কোয়েরি স্টেট
  const [searchQuery, setSearchQuery] = useState("");

  // মোট দিন হিসাব (স্বয়ংক্রিয়)
  const totalDays = useMemo(() => {
    if (!startDate || !endDate) return 1;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = end.getTime() - start.getTime();
    if (diffTime < 0) return 1;
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return days > 0 ? days : 1;
  }, [startDate, endDate]);

  // কোটা লাইভ হিসাব:
  // অবশিষ্ট পাওনা ছুটি = (বাৎসরিক ঐচ্ছিক কোটা + অতিরিক্ত ছুটি) - মোট দিন
  const totalQuota = (Number(annualQuota) || 0) + (Number(extraDays) || 0);
  const remainingLeave = Math.max(0, totalQuota - totalDays);

  // ৩টি নির্দিষ্ট কোটার লাইভ স্ট্যাটাস ক্যালকুলেশন
  const quotaStats = useMemo(() => {
    const activeLeaves = records.filter(
      (r) => r.statusCode !== "CANCELLED" && r.status !== "বাতিলকৃত"
    );

    // নৈমিত্তিক ছুটি (Casual Leave - 14 Days)
    const clTaken = activeLeaves
      .filter((r) => r.category?.includes("নৈমিত্তিক"))
      .reduce((sum, r) => sum + (Number(r.days) || 1), 0);
    const clRemaining = Math.max(0, 14 - clTaken);

    // অর্জিত ছুটি (Earned Leave - 18 Days)
    const elTaken = activeLeaves
      .filter((r) => r.category?.includes("অর্জিত"))
      .reduce((sum, r) => sum + (Number(r.days) || 1), 0);
    const elRemaining = Math.max(0, 18 - elTaken);

    // চিকিৎসা ছুটি (Medical Leave - 14 Days)
    const mlTaken = activeLeaves
      .filter((r) => r.category?.includes("চিকিৎসা"))
      .reduce((sum, r) => sum + (Number(r.days) || 1), 0);
    const mlRemaining = Math.max(0, 14 - mlTaken);

    return {
      casual: { total: 14, taken: clTaken, remaining: clRemaining },
      earned: { total: 18, taken: elTaken, remaining: elRemaining },
      medical: { total: 14, taken: mlTaken, remaining: mlRemaining }
    };
  }, [records]);

  // আইডি অটো-ফিল হ্যান্ডলার
  const handleIdAutoFill = (inputVal: string) => {
    setEmpId(inputVal);
    const cleanId = (inputVal || "").trim().toUpperCase();

    if (!cleanId) {
      setEmpName("");
      setDesignation("");
      setDepartment("");
      setPersonType(null);
      setRoleBadgeText("");
      setShowIdError(false);
      setIsMatched(false);
      return;
    }

    const matched = peopleList.find((p) => (p?.id || "").trim().toUpperCase() === cleanId);
    if (matched) {
      setEmpName(matched.name || "");
      setDesignation(matched.designation || "");
      setDepartment(matched.department || "");
      setPersonType(matched.roleType);
      setRoleBadgeText(matched.roleBadgeText || "");
      setShowIdError(false);
      setIsMatched(true);
    } else {
      setIsMatched(false);
      setShowIdError(true);
    }
  };

  // ফর্ম সাবমিট হ্যান্ডলার (নতুন আবেদন অনুমোদন ও সংরক্ষণ)
  const handleLeaveFormSubmit = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    const cleanId = (empId || "").trim().toUpperCase();

    if (!cleanId) {
      showNotify("দয়া করে শিক্ষক বা কর্মকর্তার আইডি নম্বর লিখুন!");
      return;
    }
    if (!empName.trim()) {
      showNotify("দয়া করে নাম প্রদান করুন অথবা ড্রপডাউন থেকে সিলেক্ট করুন!");
      return;
    }

    const formattedDuration =
      startDate === endDate
        ? `${totalDays} দিন (${startDate})`
        : `${totalDays} দিন (${startDate} হতে ${endDate})`;

    const formattedExcess = `${toBengaliNumber(extraDays)} দিন`;

    if (editingRecordId !== null) {
      const updated = records.map((rec) => {
        if (rec.id === editingRecordId || String(rec.id) === String(editingRecordId)) {
          return {
            ...rec,
            personId: cleanId,
            empId: cleanId,
            name: empName.trim(),
            designation: designation.trim() || "পদবী নির্ধারিত নয়",
            department: department.trim() || "সাধারণ প্রশাসন",
            role: roleBadgeText || (personType === "teacher" ? "শিক্ষক" : "কর্মী"),
            personType: personType || "staff",
            category: leaveCategory,
            startDate,
            endDate,
            days: totalDays,
            duration: formattedDuration,
            annualElectiveLeave: Number(annualQuota) || 20,
            remainingLeave,
            excessLeave: formattedExcess,
            quota: `${toBengaliNumber(annualQuota)} দিন`,
            remaining: `${toBengaliNumber(remainingLeave)} দিন`,
            extra: formattedExcess,
            "বাৎসরিক ঐচ্ছিক ছুটি": `${annualQuota} দিন`,
            "অবশিষ্ট পাওনা ছুটি": `${remainingLeave} দিন`,
            "অতিরিক্ত ছুটি": formattedExcess,
            note: leaveReason.trim() || "ছুটি আবেদন",
            updatedAt: new Date().toISOString()
          };
        }
        return rec;
      });

      setRecords(updated);
      try {
        localStorage.setItem("bimdt_leave_records", JSON.stringify(updated));
        localStorage.setItem("erp_leave_records_v5", JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      showNotify("ছুটির রেকর্ডের তথ্য সফলভাবে আপডেট হয়েছে!");
      handleCancelEdit();
      return;
    }

    const newRecord: LeaveRecordItem = {
      id: `REC-${Date.now()}`,
      personId: cleanId,
      empId: cleanId,
      name: empName.trim(),
      designation: designation.trim() || "পদবী নির্ধারিত নয়",
      department: department.trim() || "সাধারণ প্রশাসন",
      role: roleBadgeText || (personType === "teacher" ? "শিক্ষক" : "কর্মী"),
      personType: personType || "staff",
      category: leaveCategory,
      startDate,
      endDate,
      days: totalDays,
      duration: formattedDuration,
      annualElectiveLeave: Number(annualQuota) || 20,
      remainingLeave,
      excessLeave: formattedExcess,
      quota: `${toBengaliNumber(annualQuota)} দিন`,
      remaining: `${toBengaliNumber(remainingLeave)} দিন`,
      extra: formattedExcess,
      "বাৎসরিক ঐচ্ছিক ছুটি": `${annualQuota} দিন`,
      "অবশিষ্ট পাওনা ছুটি": `${remainingLeave} দিন`,
      "অতিরিক্ত ছুটি": formattedExcess,
      note: leaveReason.trim() || "নিয়মিত ছুটি আবেদন",
      status: "অনুমোদিত",
      statusType: "approved",
      statusCode: "APPROVED",
      createdAt: new Date().toISOString()
    };

    const updated = [newRecord, ...records];
    setRecords(updated);
    try {
      localStorage.setItem("bimdt_leave_records", JSON.stringify(updated));
      localStorage.setItem("erp_leave_records_v5", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    showNotify("নতুন ছুটির আবেদন অনুমোদিত ও ডাটাবেজে সংরক্ষিত হয়েছে!");
    handleCancelEdit();
  };

  const handleEditRecord = (rec: LeaveRecordItem) => {
    setEditingRecordId(rec.id);
    setEmpId(rec.empId || rec.personId || "");
    setEmpName(rec.name || "");
    setDesignation(rec.designation || "");
    setDepartment(rec.department || "");
    setPersonType(rec.personType || "staff");
    setRoleBadgeText(rec.role || "");
    setIsMatched(true);
    setShowIdError(false);
    setLeaveCategory(rec.category || "নৈমিত্তিক ছুটি (Casual Leave)");
    if (rec.startDate) setStartDate(rec.startDate);
    if (rec.endDate) setEndDate(rec.endDate);
    setLeaveReason(rec.note || "");
    if (rec.annualElectiveLeave !== undefined) setAnnualQuota(rec.annualElectiveLeave);
    window.scrollTo({ top: 0, behavior: "smooth" });
    showNotify("ছুটির রেকর্ডের তথ্য ফর্মে লোড হয়েছে!");
  };

  const handleCancelEdit = () => {
    setEditingRecordId(null);
    setEmpId("");
    setEmpName("");
    setDesignation("");
    setDepartment("");
    setPersonType(null);
    setRoleBadgeText("");
    setIsMatched(false);
    setShowIdError(false);
    setLeaveReason("");
    setStartDate(new Date().toISOString().split("T")[0]);
    setEndDate(new Date().toISOString().split("T")[0]);
    setExtraDays(0);
  };

  const handleCancelLeave = (recordId: string | number) => {
    const updated = records.map((rec) => {
      if (rec.id === recordId || String(rec.id) === String(recordId)) {
        return {
          ...rec,
          status: "বাতিলকৃত",
          statusType: "cancelled",
          statusCode: "CANCELLED" as const
        };
      }
      return rec;
    });
    setRecords(updated);
    try {
      localStorage.setItem("bimdt_leave_records", JSON.stringify(updated));
      localStorage.setItem("erp_leave_records_v5", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    showNotify("ছুটির আবেদনটি বাতিল করা হয়েছে!");
  };

  const handleRestoreLeave = (recordId: string | number) => {
    const updated = records.map((rec) => {
      if (rec.id === recordId || String(rec.id) === String(recordId)) {
        return {
          ...rec,
          status: "অনুমোদিত",
          statusType: "approved",
          statusCode: "APPROVED" as const
        };
      }
      return rec;
    });
    setRecords(updated);
    try {
      localStorage.setItem("bimdt_leave_records", JSON.stringify(updated));
      localStorage.setItem("erp_leave_records_v5", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    showNotify("ছুটি পুনরায় কার্যকর ও অনুমোদিত হিসেবে বহাল করা হয়েছে।");
  };

  const handleDeleteLeave = (recordId: string | number) => {
    const target = records.find((rec) => rec.id === recordId || String(rec.id) === String(recordId));
    if (target) {
      addToTrash('leave_management', {
        id: String(target.id),
        title: `ছুটি আবেদন: ${target.name} (${target.empId})`,
        subtitle: `পদবী: ${target.designation} | বিভাগ: ${target.department} | ছুটি: ${target.category} (${target.days} দিন) | মেয়াদের তারিখ: ${target.duration}`,
        category: 'ছুটি ট্র্যাকার',
        badge: target.category,
        originalData: { type: 'leave', data: target },
      });
    }

    const updated = records.filter(
      (rec) => rec.id !== recordId && String(rec.id) !== String(recordId)
    );
    setRecords(updated);
    try {
      localStorage.setItem("bimdt_leave_records", JSON.stringify(updated));
      localStorage.setItem("erp_leave_records_v5", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    showNotify("ছুটির রেকর্ডটি ট্র্যাশ ফোল্ডারে পাঠানো হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)!");
  };

  // ফিল্টারকৃত ছুটির তালিকা
  const filteredLeaveRecords = useMemo(() => {
    const q = (searchQuery || "").trim().toUpperCase();
    if (!q) return records;
    return records.filter((r) => {
      const eId = (r.empId || r.personId || "").toUpperCase();
      const name = (r.name || "").toUpperCase();
      const desig = (r.designation || "").toUpperCase();
      const dept = (r.department || "").toUpperCase();
      const cat = (r.category || "").toUpperCase();
      return eId.includes(q) || name.includes(q) || desig.includes(q) || dept.includes(q) || cat.includes(q);
    });
  }, [records, searchQuery]);

  // প্রাথমিক স্যাম্পল ডাটা শুধু প্রথমবার (ডাটাবেজ খালি ও ফ্যাক্টরি রিসেট না থাকলে) লোড হবে
  useEffect(() => {
    if (
      records.length === 0 &&
      !hasPermanentData(PERMANENT_KEYS.LEAVE_RECORDS) &&
      !isFactoryResetModeActive()
    ) {
      setRecords(INITIAL_LEAVE_RECORDS);
    }
    if (
      disciplinaryRecords.length === 0 &&
      !hasPermanentData(PERMANENT_KEYS.DISCIPLINARY_RECORDS) &&
      !isFactoryResetModeActive()
    ) {
      setDisciplinaryRecords(INITIAL_DISCIPLINARY_RECORDS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [discEmpId, setDiscEmpId] = useState("");
  const [discName, setDiscName] = useState("");
  const [discDesignation, setDiscDesignation] = useState("");
  const [discDepartment, setDiscDepartment] = useState("");
  const [violationType, setViolationType] = useState("বিনা অনুমতিতে কর্মস্থলে অনুপস্থিতি");
  const [memoNo, setMemoNo] = useState(`BIMDT/HR/SC-2026/${Math.floor(100 + Math.random() * 900)}`);
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().split("T")[0]);
  const [noticeDate, setNoticeDate] = useState(new Date().toISOString().split("T")[0]);
  const [replyDeadline, setReplyDeadline] = useState(
    new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [actionTaken, setActionTaken] = useState("আনুষ্ঠানিক কারণ দর্শাও (শোকজ) নোটিশ জারি");
  const [fineAmount, setFineAmount] = useState<number | string>(0);
  const [violationDetails, setViolationDetails] = useState("");
  const [discSearch, setDiscSearch] = useState("");

  const handleDiscIdAutoFill = (val: string) => {
    setDiscEmpId(val);
    const cleanId = (val || "").trim().toUpperCase();
    if (!cleanId) {
      setDiscName("");
      setDiscDesignation("");
      setDiscDepartment("");
      return;
    }
    const matched = peopleList.find((p) => (p?.id || "").trim().toUpperCase() === cleanId);
    if (matched) {
      setDiscName(matched.name || "");
      setDiscDesignation(matched.designation || "");
      setDiscDepartment(matched.department || "");
    }
  };

  const handleDisciplinarySubmit = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    const cleanId = (discEmpId || "").trim().toUpperCase();

    if (!cleanId) {
      showNotify("দয়া করে কর্মচারী বা শিক্ষকের আইডি নম্বর লিখুন!");
      return;
    }
    if (!discName.trim()) {
      showNotify("দয়া করে নাম প্রদান করুন!");
      return;
    }

    const fineNum = Math.max(0, Number(fineAmount) || 0);

    const newDiscRecord: DisciplinaryRecordItem = {
      id: `DISC-${Date.now()}`,
      memoNo: memoNo.trim() || `BIMDT/HR/SC-2026/${Math.floor(100 + Math.random() * 900)}`,
      empId: cleanId,
      name: discName.trim(),
      designation: discDesignation.trim() || "পদবী নির্ধারিত নয়",
      department: discDepartment.trim() || "সাধারণ প্রশাসন",
      violationType,
      incidentDate,
      noticeDate,
      replyDeadline,
      actionTaken: fineNum > 0 ? `${actionTaken} (৳${fineNum.toLocaleString()} কর্তন)` : actionTaken,
      fineAmount: fineNum,
      status: fineNum > 0 ? "PENALIZED" : "ISSUED",
      details: violationDetails.trim() || "কর্তৃপক্ষের নির্দেশে শোকজ নোটিশ জারি করা হলো।",
      issuedBy: "প্রশাসন ও মানবসম্পদ শাখা",
      createdAt: new Date().toISOString()
    };

    const updated = [newDiscRecord, ...disciplinaryRecords];
    setDisciplinaryRecords(updated);
    try {
      localStorage.setItem("bimdt_disciplinary_records", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    showNotify("শোকজ ও শৃঙ্খলাভঙ্গ রেকর্ড সফলভাবে জারি ও সংরক্ষিত হয়েছে!");

    // ফর্ম রিসেট
    setDiscEmpId("");
    setDiscName("");
    setDiscDesignation("");
    setDiscDepartment("");
    setMemoNo(`BIMDT/HR/SC-2026/${Math.floor(100 + Math.random() * 900)}`);
    setFineAmount(0);
    setViolationDetails("");
  };

  const handleDeleteDisciplinary = (id: string) => {
    const target = disciplinaryRecords.find((d) => d.id === id);
    if (target) {
      addToTrash('leave_management', {
        id: target.id,
        title: `শৃঙ্খলাভঙ্গ/শোকজ: ${target.personName} (${target.personId})`,
        subtitle: `পদবী: ${target.designation} | বিভাগ: ${target.department} | কারণ: ${target.violationType} | জরিমানা: ৳${target.fineAmount || 0}`,
        category: 'শৃঙ্খলাভঙ্গ রেকর্ড',
        badge: target.violationType,
        originalData: { type: 'disciplinary', data: target },
      });
    }

    const updated = disciplinaryRecords.filter((d) => d.id !== id);
    setDisciplinaryRecords(updated);
    try {
      localStorage.setItem("bimdt_disciplinary_records", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    showNotify("শোকজ রেকর্ড ট্র্যাশ ফোল্ডারে পাঠানো হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)!");
  };

  // ট্র্যাশ ফোল্ডার থেকে রিস্টোর হ্যান্ডলার (Capture 27_4)
  const handleRestoreLeaveOrDisciplinary = (record: TrashRecord) => {
    try {
      if (record.originalData?.type === 'leave') {
        const item = record.originalData.data as LeaveRecordItem;
        const updated = [item, ...records.filter((r) => r.id !== item.id)];
        setRecords(updated);
        localStorage.setItem("bimdt_leave_records", JSON.stringify(updated));
        localStorage.setItem("erp_leave_records_v5", JSON.stringify(updated));
        showNotify(`ছুটির আবেদন "${record.title}" সফলভাবে রিস্টোর করা হয়েছে!`);
        return true;
      } else if (record.originalData?.type === 'disciplinary') {
        const item = record.originalData.data as DisciplinaryRecordItem;
        const updated = [item, ...disciplinaryRecords.filter((d) => d.id !== item.id)];
        setDisciplinaryRecords(updated);
        localStorage.setItem("bimdt_disciplinary_records", JSON.stringify(updated));
        showNotify(`শোকজ রেকর্ড "${record.title}" সফলভাবে রিস্টোর করা হয়েছে!`);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Failed to restore leave record:", e);
      return false;
    }
  };

  const handleUpdateDiscStatus = (id: string, newStatus: DisciplinaryRecordItem["status"]) => {
    const updated = disciplinaryRecords.map((d) => (d.id === id ? { ...d, status: newStatus } : d));
    setDisciplinaryRecords(updated);
    try {
      localStorage.setItem("bimdt_disciplinary_records", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    showNotify("শোকজ নোটিশের অবস্থা আপডেট করা হয়েছে!");
  };

  const filteredDisciplinary = useMemo(() => {
    const q = (discSearch || "").trim().toUpperCase();
    if (!q) return disciplinaryRecords;
    return disciplinaryRecords.filter((d) => {
      const eId = (d.empId || "").toUpperCase();
      const name = (d.name || "").toUpperCase();
      const memo = (d.memoNo || "").toUpperCase();
      const viol = (d.violationType || "").toUpperCase();
      return eId.includes(q) || name.includes(q) || memo.includes(q) || viol.includes(q);
    });
  }, [disciplinaryRecords, discSearch]);

  // প্রিন্ট প্রিভিউ স্লিপ (একক রেকর্ড প্রিন্টের জন্য)
  const [printModalData, setPrintModalData] = useState<{
    type: "leave" | "disciplinary";
    data: any;
  } | null>(null);

  // =========================================================================
  // ডেডিকেটেড ছুটি রেজিস্টার প্রিন্ট ও ল্যান্ডস্কেপ পিডিএফ জেনারেটর (Capture 28_2)
  // =========================================================================
  const generateLeaveRegisterDocument = (mode: "pdf" | "print") => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    const titleText =
      mode === "pdf"
        ? `BIMDT_Leave_Register_${new Date().toISOString().split("T")[0]}`
        : "ছুটি আবেদন রেজিস্টার ও ডাটাবেজ - বিআইএমডিটি";

    const totalApproved = filteredLeaveRecords.filter(
      (r) => r.status !== "বাতিলকৃত" && r.statusCode !== "CANCELLED"
    ).length;
    const totalCancelled = filteredLeaveRecords.filter(
      (r) => r.status === "বাতিলকৃত" || r.statusCode === "CANCELLED"
    ).length;

    const html = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8" />
        <title>${titleText}</title>
        <style>
          @page {
            size: A4 landscape;
            margin: 8mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, 'Kalpurush', 'Nikosh', 'SolaimanLipi', Arial, sans-serif;
            padding: 10px;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            font-size: 11px;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #065f46;
            padding-bottom: 6px;
            margin-bottom: 10px;
          }
          .inst-name {
            font-size: 20px;
            font-weight: 800;
            color: #065f46;
            margin: 0;
            letter-spacing: -0.2px;
          }
          .inst-sub {
            font-size: 11px;
            color: #475569;
            margin-top: 3px;
            font-weight: 600;
          }
          .meta-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 8px;
            font-size: 11px;
            font-weight: 600;
            background: #f0fdf4;
            border: 1px solid #bbf7d0;
            padding: 5px 12px;
            border-radius: 6px;
          }
          .badge {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 700;
          }
          .badge-approved {
            background: #dcfce7;
            color: #15803d;
            border: 1px solid #86efac;
          }
          .badge-cancelled {
            background: #fee2e2;
            color: #b91c1c;
            border: 1px solid #fca5a5;
          }
          .report-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 10.5px;
          }
          .report-table th, .report-table td {
            border: 1px solid #334155;
            padding: 6px 7px;
            vertical-align: top;
          }
          .report-table th {
            background-color: #f1f5f9;
            color: #0f172a;
            font-weight: 700;
            text-align: left;
            font-size: 10.5px;
          }
          .report-table tr:nth-child(even) {
            background-color: #f8fafc;
          }
          .emp-id {
            font-family: monospace;
            font-weight: 800;
            color: #1e3a8a;
          }
          .emp-name {
            font-weight: 700;
            color: #0f172a;
          }
          .footer-signatures {
            margin-top: 32px;
            display: flex;
            justify-content: space-between;
            padding: 0 35px;
            font-size: 11px;
            page-break-inside: avoid;
          }
          .sig-box {
            text-align: center;
            border-top: 1px dashed #475569;
            padding-top: 5px;
            width: 180px;
            font-weight: 600;
            color: #1e293b;
          }
          .print-notice {
            font-size: 9.5px;
            color: #64748b;
            text-align: center;
            margin-top: 12px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="inst-name">${institution.nameBn}</div>
          <div class="inst-sub">${institution.address} • ছুটি আবেদন রেজিস্টার ও ডাটাবেজ (bimdt_leave_records)</div>
          <div class="meta-bar">
            <span>সর্বমোট রেকর্ড: <strong>${filteredLeaveRecords.length} টি</strong></span>
            <span>অনুমোদিত: <strong>${totalApproved} টি</strong></span>
            <span>বাতিলকৃত: <strong>${totalCancelled} টি</strong></span>
            <span>রিপোর্ট প্রস্তুতের তারিখ: <strong>${new Date().toLocaleDateString("bn-BD")}</strong></span>
          </div>
        </div>

        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 35px; text-align: center;">ক্র.</th>
              <th style="width: 170px;">কর্মী / আইডি</th>
              <th style="width: 130px;">পদবী ও বিভাগ</th>
              <th style="width: 160px;">ছুটির ক্যাটাগরি ও কারণ</th>
              <th style="width: 130px;">ছুটির মেয়াদ / সময়কাল</th>
              <th style="width: 80px; text-align: center;">কোটা</th>
              <th style="width: 80px; text-align: center;">অবশিষ্ট</th>
              <th style="width: 85px; text-align: center;">অতিরিক্ত</th>
              <th style="width: 85px; text-align: center;">অবস্থা</th>
            </tr>
          </thead>
          <tbody>
            ${filteredLeaveRecords.map((rec, index) => {
              const isCancelled = rec.status === "বাতিলকৃত" || rec.statusCode === "CANCELLED";
              return `
                <tr>
                  <td style="text-align: center; font-weight: 700;">${index + 1}</td>
                  <td>
                    <div class="emp-name">${rec.name}</div>
                    <div class="emp-id">${rec.empId || rec.personId}</div>
                    <div style="font-size: 9.5px; color: #475569;">${rec.role || (rec.personType === "teacher" ? "শিক্ষক" : "কর্মী")}</div>
                  </td>
                  <td>
                    <div style="font-weight: 600;">${rec.designation}</div>
                    <div style="font-size: 9.5px; color: #475569;">${rec.department}</div>
                  </td>
                  <td>
                    <div style="font-weight: 700; color: #1e40af;">${rec.category}</div>
                    ${rec.note ? `<div style="font-size: 9.5px; color: #64748b; font-style: italic;">নোট: ${rec.note}</div>` : ""}
                  </td>
                  <td>
                    <div style="font-weight: 700; font-family: monospace;">${rec.duration}</div>
                  </td>
                  <td style="text-align: center; font-weight: 600;">${rec.quota || `${rec.annualElectiveLeave || 20} দিন`}</td>
                  <td style="text-align: center; font-weight: 700; color: #047857;">${rec.remaining || "১৮ দিন"}</td>
                  <td style="text-align: center; font-weight: 600; color: ${rec.extra && rec.extra !== "০ দিন" ? "#b91c1c" : "#475569"};">${rec.extra || "০ দিন"}</td>
                  <td style="text-align: center;">
                    <span class="badge ${isCancelled ? "badge-cancelled" : "badge-approved"}">
                      ${isCancelled ? "বাতিলকৃত" : "অনুমোদিত"}
                    </span>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>

        <div class="footer-signatures">
          <div class="sig-box">
            প্রস্তুতকারী কর্মকর্তা<br />
            <span style="font-size: 9.5px; color: #64748b;">প্রশাসন ও এইচআর শাখা</span>
          </div>
          <div class="sig-box">
            যাচাইকারী ও হিসাব শাখা<br />
            <span style="font-size: 9.5px; color: #64748b;">ছুটি ও শৃঙ্খলা রেজিস্টার নিরীক্ষা</span>
          </div>
          <div class="sig-box">
            অধ্যক্ষ / নির্বাহী পরিচালক<br />
            <span style="font-size: 9.5px; color: #64748b;">বিআইএমডিটি গভর্নিং বডি</span>
          </div>
        </div>

        <div class="print-notice">
          কম্পিউটার জেনারেটেড অফিসিয়াল রেজিস্টার কপি • ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT) ERP সিস্টেম
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  // =========================================================================
  // ডেডিকেটেড শোকজ রেজিস্টার প্রিন্ট ও ল্যান্ডস্কেপ পিডিএফ জেনারেটর (Capture 29_3)
  // =========================================================================
  const generateDisciplinaryRegisterDocument = (mode: "pdf" | "print") => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    const titleText =
      mode === "pdf"
        ? `BIMDT_Disciplinary_Register_${new Date().toISOString().split("T")[0]}`
        : "শৃঙ্খলাভঙ্গ ও শোকজ রেজিস্টার ডাটাবেজ - বিআইএমডিটি";

    const totalIssued = filteredDisciplinary.filter((d) => d.status === "ISSUED").length;
    const totalReplied = filteredDisciplinary.filter((d) => d.status === "REPLIED").length;
    const totalPenalized = filteredDisciplinary.filter((d) => d.status === "PENALIZED").length;
    const totalResolved = filteredDisciplinary.filter((d) => d.status === "RESOLVED").length;
    const totalFine = filteredDisciplinary.reduce(
      (sum, d) => sum + (Number(d.fineAmount) || 0),
      0
    );

    const getStatusBadge = (status: string) => {
      switch (status) {
        case "PENALIZED":
          return '<span class="badge badge-penalized">শাস্তি কার্যকর</span>';
        case "RESOLVED":
          return '<span class="badge badge-resolved">মীমাংসিত / নিষ্পত্তি</span>';
        case "REPLIED":
          return '<span class="badge badge-replied">জবাব দাখিল</span>';
        default:
          return '<span class="badge badge-issued">শোকজ জারি</span>';
      }
    };

    const html = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8" />
        <title>${titleText}</title>
        <style>
          @page {
            size: A4 landscape;
            margin: 8mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, 'Kalpurush', 'Nikosh', 'SolaimanLipi', Arial, sans-serif;
            padding: 10px;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            font-size: 11px;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #991b1b;
            padding-bottom: 6px;
            margin-bottom: 10px;
          }
          .inst-name {
            font-size: 20px;
            font-weight: 800;
            color: #991b1b;
            margin: 0;
            letter-spacing: -0.2px;
          }
          .inst-sub {
            font-size: 11px;
            color: #475569;
            margin-top: 3px;
            font-weight: 600;
          }
          .meta-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 8px;
            font-size: 11px;
            font-weight: 600;
            background: #fff1f2;
            border: 1px solid #fecdd3;
            padding: 5px 12px;
            border-radius: 6px;
          }
          .badge {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 700;
          }
          .badge-penalized {
            background: #fee2e2;
            color: #991b1b;
            border: 1px solid #fca5a5;
          }
          .badge-resolved {
            background: #dcfce7;
            color: #15803d;
            border: 1px solid #86efac;
          }
          .badge-replied {
            background: #fef3c7;
            color: #92400e;
            border: 1px solid #fde68a;
          }
          .badge-issued {
            background: #e0e7ff;
            color: #3730a3;
            border: 1px solid #c7d2fe;
          }
          .report-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 10.5px;
          }
          .report-table th, .report-table td {
            border: 1px solid #334155;
            padding: 6px 7px;
            vertical-align: top;
          }
          .report-table th {
            background-color: #f1f5f9;
            color: #0f172a;
            font-weight: 700;
            text-align: left;
            font-size: 10.5px;
          }
          .report-table tr:nth-child(even) {
            background-color: #f8fafc;
          }
          .memo-no {
            font-family: monospace;
            font-weight: 800;
            color: #991b1b;
          }
          .emp-id {
            font-family: monospace;
            font-weight: 800;
            color: #4338ca;
          }
          .emp-name {
            font-weight: 700;
            color: #0f172a;
          }
          .footer-signatures {
            margin-top: 32px;
            display: flex;
            justify-content: space-between;
            padding: 0 35px;
            font-size: 11px;
            page-break-inside: avoid;
          }
          .sig-box {
            text-align: center;
            border-top: 1px dashed #475569;
            padding-top: 5px;
            width: 180px;
            font-weight: 600;
            color: #1e293b;
          }
          .print-notice {
            font-size: 9.5px;
            color: #64748b;
            text-align: center;
            margin-top: 12px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="inst-name">${institution.nameBn}</div>
          <div class="inst-sub">${institution.address} • শৃঙ্খলাভঙ্গ ও শোকজ রেজিস্টার ডাটাবেজ (Disciplinary & Show-Cause)</div>
          <div class="meta-bar">
            <span>সর্বমোট রেকর্ড: <strong>${filteredDisciplinary.length} টি</strong></span>
            <span>শাস্তি কার্যকর: <strong>${totalPenalized} টি</strong></span>
            <span>জবাব দাখিল/প্রক্রিয়াধীন: <strong>${totalIssued + totalReplied} টি</strong></span>
            <span>নিষ্পত্তি: <strong>${totalResolved} টি</strong></span>
            <span>মোট জরিমানা কর্তন: <strong>৳${totalFine.toLocaleString()}</strong></span>
            <span>তারিখ: <strong>${new Date().toLocaleDateString("bn-BD")}</strong></span>
          </div>
        </div>

        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 35px; text-align: center;">ক্র.</th>
              <th style="width: 155px;">স্মারক নং ও তারিখ</th>
              <th style="width: 160px;">কর্মী ও পদবী</th>
              <th style="width: 200px;">শৃঙ্খলাভঙ্গের ধরন ও বিবরণ</th>
              <th style="width: 175px;">গৃহীত ব্যবস্থা ও জরিমানা কর্তন</th>
              <th style="width: 110px; text-align: center;">বর্তমান অবস্থা</th>
            </tr>
          </thead>
          <tbody>
            ${filteredDisciplinary.map((d, index) => {
              return `
                <tr>
                  <td style="text-align: center; font-weight: 700;">${index + 1}</td>
                  <td>
                    <div class="memo-no">${d.memoNo}</div>
                    <div style="font-size: 9.5px; color: #475569;">ইস্যু: ${d.noticeDate}</div>
                    <div style="font-size: 9.5px; color: #b45309; font-weight: 600;">জবাব: ${d.replyDeadline}</div>
                  </td>
                  <td>
                    <div class="emp-name">${d.name}</div>
                    <div class="emp-id">আইডি: ${d.empId}</div>
                    <div style="font-size: 9.5px; color: #475569;">${d.designation} • ${d.department}</div>
                  </td>
                  <td>
                    <div style="font-weight: 700; color: #991b1b;">${d.violationType}</div>
                    <div style="font-size: 9.5px; color: #475569; margin-top: 2px;">${d.details}</div>
                  </td>
                  <td>
                    <div style="font-weight: 600;">${d.actionTaken}</div>
                    ${d.fineAmount > 0 ? `<div style="font-weight: 700; color: #dc2626; font-size: 10px;">কর্তন: ৳${Number(d.fineAmount).toLocaleString()}</div>` : ""}
                  </td>
                  <td style="text-align: center;">
                    ${getStatusBadge(d.status)}
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>

        <div class="footer-signatures">
          <div class="sig-box">
            তদন্তকারী / প্রশাসন কর্মকর্তা<br />
            <span style="font-size: 9.5px; color: #64748b;">শোকজ ও নোটিশ বাস্তবায়ন শাখা</span>
          </div>
          <div class="sig-box">
            শৃঙ্খলা কমিটি প্রধান<br />
            <span style="font-size: 9.5px; color: #64748b;">বিআইএমডিটি অভ্যন্তরীণ শৃঙ্খলা পর্ষদ</span>
          </div>
          <div class="sig-box">
            অধ্যক্ষ / নির্বাহী পরিচালক<br />
            <span style="font-size: 9.5px; color: #64748b;">চূড়ান্ত অনুমোদনকারী কর্তৃপক্ষ</span>
          </div>
        </div>

        <div class="print-notice">
          কম্পিউটার জেনারেটেড অফিশিয়াল শৃঙ্খলাভঙ্গ ও শোকজ রেজিস্টার • ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT)
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <div className="w-full space-y-6 font-sans">
      {/* ফ্লোটিং নোটিফিকেশন */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 border border-indigo-500/50 text-xs font-bold animate-in fade-in">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* =========================================================================
                     মডিউল হেডার ও ডুয়েল সাব-ট্যাব সুইচিং (Capture 29)
         ========================================================================= */}
      <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 text-[11px] font-bold uppercase rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                মানবসম্পদ ও শৃঙ্খলা প্রশাসন
              </span>
              <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                স্থিতিশীল সংস্করণ: 14-10-2026
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
              <Clock className="text-indigo-600 dark:text-indigo-400 w-6 h-6" />
              <span>ছুটি ও শৃঙ্খলাভঙ্গ ব্যবস্থাপনা [কোটা ও শাস্তি]</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              শিক্ষক ও কর্মকর্তা-কর্মচারীদের ছুটির আবেদন অনুমোদন, কোটা হিসাব, শৃঙ্খলাভঙ্গ রেকর্ড ও শোকজ নোটিশ রেজিস্টার।
            </p>
          </div>

          {/* প্রাতিষ্ঠানিক কুইক ইনফো ও ট্র্যাশ ফোল্ডার বাটন */}
          <div className="flex items-center gap-3 self-start md:self-auto flex-wrap">
            <ModuleTrashButton
              moduleKey="leave_management"
              onClick={() => setIsTrashOpen(true)}
            />
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
              <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div>
                <div className="font-bold text-slate-800 dark:text-slate-200">{institution.nameBn}</div>
                <div className="text-[11px] text-slate-500 font-mono">{institution.address}</div>
              </div>
            </div>
          </div>
        </div>

        {/* ডুয়েল সাব-ট্যাব ন্যাভিগেশন বার (Capture 29) */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab("leave_tracker")}
            className={`flex items-center gap-2 px-5 py-3 border-b-2 text-sm font-black transition cursor-pointer ${
              activeTab === "leave_tracker"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30 rounded-t-xl"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-t-xl"
            }`}
          >
            <CalendarCheckIcon className="w-4 h-4" />
            <span>[ছুটি আবেদন ও কোটা ট্র্যাকার]</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-mono">
              {records.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("disciplinary_register")}
            className={`flex items-center gap-2 px-5 py-3 border-b-2 text-sm font-black transition cursor-pointer ${
              activeTab === "disciplinary_register"
                ? "border-rose-600 text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/30 rounded-t-xl"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-t-xl"
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>[শৃঙ্খলাভঙ্গ ও কারণ দর্শাও রেজিস্টার]</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300 font-mono">
              {disciplinaryRecords.length}
            </span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          TAB 1: [ছুটি আবেদন ও কোটা ট্র্যাকার] (Leave Tracker & Quota Balances)
         ========================================================================= */}
      {activeTab === "leave_tracker" && (
        <div className="space-y-6">
          {/* ১. প্রধান ৩টি কোটা ব্যালেন্স কার্ড (Casual, Earned, Medical & Annual Total) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* কোটা ১: নৈমিত্তিক ছুটি (Casual Leave - 14 Days) */}
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  নৈমিত্তিক ছুটি (Casual)
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  কোটা: ১৪ দিন
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-black text-indigo-700 dark:text-indigo-400 font-mono">
                    {toBengaliNumber(quotaStats.casual.remaining)}
                  </span>
                  <span className="text-xs text-slate-500 font-bold ml-1">দিন বাকি</span>
                </div>
                <div className="text-right text-xs text-slate-500">
                  কাটানো: <strong className="text-slate-800 dark:text-slate-200 font-mono">{toBengaliNumber(quotaStats.casual.taken)}</strong> দিন
                </div>
              </div>
              <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (quotaStats.casual.taken / 14) * 100)}%` }}
                />
              </div>
            </div>

            {/* কোটা ২: অর্জিত ছুটি (Earned Leave - 18 Days) */}
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  অর্জিত ছুটি (Earned)
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  কোটা: ১৮ দিন
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono">
                    {toBengaliNumber(quotaStats.earned.remaining)}
                  </span>
                  <span className="text-xs text-slate-500 font-bold ml-1">দিন বাকি</span>
                </div>
                <div className="text-right text-xs text-slate-500">
                  কাটানো: <strong className="text-slate-800 dark:text-slate-200 font-mono">{toBengaliNumber(quotaStats.earned.taken)}</strong> দিন
                </div>
              </div>
              <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                <div
                  className="bg-emerald-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (quotaStats.earned.taken / 18) * 100)}%` }}
                />
              </div>
            </div>

            {/* কোটা ৩: চিকিৎসা ছুটি (Medical Leave - 14 Days) */}
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  চিকিৎসা ছুটি (Medical)
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  কোটা: ১৪ দিন
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-black text-amber-700 dark:text-amber-400 font-mono">
                    {toBengaliNumber(quotaStats.medical.remaining)}
                  </span>
                  <span className="text-xs text-slate-500 font-bold ml-1">দিন বাকি</span>
                </div>
                <div className="text-right text-xs text-slate-500">
                  কাটানো: <strong className="text-slate-800 dark:text-slate-200 font-mono">{toBengaliNumber(quotaStats.medical.taken)}</strong> দিন
                </div>
              </div>
              <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                <div
                  className="bg-amber-500 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (quotaStats.medical.taken / 14) * 100)}%` }}
                />
              </div>
            </div>

            {/* কোটা ৪: সামগ্রিক ঐচ্ছিক কোটা (Annual Total Pool) */}
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  বাৎসরিক মোট ঐচ্ছিক কোটা
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                  ডিফল্ট ২০ দিন
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-black text-teal-700 dark:text-teal-400 font-mono">
                    {toBengaliNumber(annualQuota)}
                  </span>
                  <span className="text-xs text-slate-500 font-bold ml-1">দিন মোট</span>
                </div>
                <div className="text-right text-xs text-slate-500">
                  রেকর্ড: <strong className="text-slate-800 dark:text-slate-200 font-mono">{toBengaliNumber(records.length)}</strong> টি
                </div>
              </div>
              <div className="mt-3 text-[11px] text-teal-700 dark:text-teal-400 font-semibold truncate">
                ✓ সমন্বিত কোটা পুল কার্যকর
              </div>
            </div>
          </div>

          {/* ২. নতুন ছুটি আবেদন ও অনুমোদন ফর্ম */}
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>{editingRecordId ? "ছুটির আবেদন তথ্য সংশোধন ফরম" : "নতুন ছুটি আবেদন ও অনুমোদন ফরম"}</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  আইডি টাইপ বা নির্বাচন করুন; নাম, পদবী ও বিভাগ স্বয়ংক্রিয়ভাবে লোড হবে।
                </p>
              </div>
              {editingRecordId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <X size={14} /> বাতিল করুন
                </button>
              )}
            </div>

            <form onSubmit={handleLeaveFormSubmit} className="space-y-5">
              {/* রো ১: আইডি ও নাম */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                      আইডি নম্বর (Teacher / Staff ID) <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono font-bold">
                      যেমন: TCH-2026-01, EMP-101, STF-2026-187
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      list="faculty-staff-ids"
                      placeholder="আইডি নম্বর লিখুন বা নির্বাচন করুন..."
                      value={empId}
                      onChange={(e) => handleIdAutoFill(e.target.value)}
                      required
                      className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 focus:border-indigo-600 rounded-xl py-2.5 px-3.5 text-sm font-bold uppercase text-slate-950 dark:text-white outline-none transition"
                    />
                    <datalist id="faculty-staff-ids">
                      {peopleList.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} - {p.designation} ({p.department})
                        </option>
                      ))}
                    </datalist>
                  </div>

                  {isMatched && (
                    <div className="mt-2 p-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 size={15} className="text-emerald-600" />
                        প্রোফাইল সংযুক্ত ও ভেরিফাইড
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px]">
                        {roleBadgeText || (personType === "teacher" ? "শিক্ষক" : "কর্মকর্তা/কর্মী")}
                      </span>
                    </div>
                  )}

                  {showIdError && (
                    <div className="mt-2 p-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                      <AlertTriangle size={15} className="shrink-0" />
                      <span>ডাটাবেজে আইডি মেলেনি, নিচে নাম ও পদবী লিখে সাবমিট করুন।</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    কর্মকর্তা / শিক্ষকের নাম <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="নাম স্বয়ংক্রিয়ভাবে আসবে..."
                    value={empName}
                    onChange={(e) => setEmpName(e.target.value)}
                    required
                    readOnly={isMatched}
                    className={`w-full border-2 border-slate-300 dark:border-slate-700 ${
                      isMatched ? "bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-white" : "bg-white dark:bg-slate-900"
                    } rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none`}
                  />
                  <p className="text-[11px] text-slate-500 mt-1">প্রোফাইল ভেরিফাইড হলে নাম স্বয়ংক্রিয়ভাবে লক থাকবে।</p>
                </div>
              </div>

              {/* রো ২: পদবী, বিভাগ ও ছুটির ধরন */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    পদবী (Designation) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="পদবী লিখুন..."
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    required
                    readOnly={isMatched}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    বিভাগ / দপ্তর (Department)
                  </label>
                  <input
                    type="text"
                    placeholder="বিভাগ..."
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    readOnly={isMatched}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    ছুটির ধরন / ক্যাটাগরি <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={leaveCategory}
                    onChange={(e) => setLeaveCategory(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 focus:border-indigo-600 rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none cursor-pointer"
                  >
                    <option value="নৈমিত্তিক ছুটি (Casual Leave)">নৈমিত্তিক ছুটি (Casual Leave - 14 Days Quota)</option>
                    <option value="অর্জিত ছুটি (Earned Leave)">অর্জিত ছুটি (Earned Leave - 18 Days Quota)</option>
                    <option value="চিকিৎসা ছুটি (Medical Leave)">চিকিৎসা ছুটি (Medical Leave - 14 Days Quota)</option>
                    <option value="বাৎসরিক ঐচ্ছিক ছুটি (Annual Elective)">বাৎসরিক ঐচ্ছিক ছুটি (Annual Elective)</option>
                    <option value="মাতৃত্বকালীন ছুটি (Maternity Leave)">মাতৃত্বকালীন ছুটি (Maternity Leave - 180 Days)</option>
                    <option value="বিনা বেতনে ছুটি (Leave Without Pay)">বিনা বেতনে ছুটি (Leave Without Pay)</option>
                  </select>
                </div>
              </div>

              {/* রো ৩: কোটা সমন্বয় ও হিসাব বার (বাৎসরিক ঐচ্ছিক ছুটি, অবশিষ্ট পাওনা ছুটি, অতিরিক্ত ছুটি) */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/70 dark:bg-slate-900/60 space-y-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} className="text-indigo-600 dark:text-indigo-400" />
                    <span>ছুটির কোটা ও লাইভ ব্যালেন্স ক্যালকুলেটর (Leave Quota & Balances)</span>
                  </span>
                  <span className="text-[10px] bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 rounded font-bold">
                    স্বয়ংক্রিয় গাণিতিক হিসাব
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  {/* ১. বাৎসরিক ঐচ্ছিক ছুটি */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      বাৎসরিক ঐচ্ছিক কোটা *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        value={annualQuota}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAnnualQuota(val);
                          try {
                            localStorage.setItem("bimdt_annual_leave_quota", String(val));
                          } catch {}
                        }}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 rounded-xl px-3 py-2 text-sm font-black font-mono outline-none"
                      />
                      <span className="absolute right-3 top-2 text-xs font-bold text-slate-400">দিন</span>
                    </div>
                  </div>

                  {/* ২. অবশিষ্ট পাওনা ছুটি */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      অবশিষ্ট পাওনা ছুটি
                    </label>
                    <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 rounded-xl px-3.5 py-2 flex items-center justify-between">
                      <span className="text-sm font-black font-mono text-emerald-900 dark:text-emerald-300">
                        {toBengaliNumber(remainingLeave)} দিন ({remainingLeave} Days)
                      </span>
                      <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded">
                        বাকি কোটা
                      </span>
                    </div>
                  </div>

                  {/* ৩. অতিরিক্ত ছুটি */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      অতিরিক্ত ছুটি (ম্যানুয়াল এন্ট্রি)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        value={extraDays}
                        onChange={(e) => setExtraDays(e.target.value)}
                        placeholder="0"
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 rounded-xl px-3 py-2 text-sm font-black font-mono outline-none"
                      />
                      <span className="absolute right-3 top-2 text-xs font-bold text-slate-400">দিন</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* রো ৪: শুরুর তারিখ, শেষ তারিখ ও মোট দিন */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    ছুটি শুরুর তারিখ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3 text-sm font-bold font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    ছুটি শেষ তারিখ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3 text-sm font-bold font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    মোট ছুটি কাটানো দিন
                  </label>
                  <div className="bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3 text-sm font-black font-mono text-center text-slate-800 dark:text-slate-200">
                    {toBengaliNumber(totalDays)} দিন ({totalDays} Days)
                  </div>
                </div>
              </div>

              {/* রো ৫: কারণ ও বিবরণ */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  ছুটির সুনির্দিষ্ট কারণ / নোট:
                </label>
                <textarea
                  rows={2}
                  placeholder="ছুটির সুনির্দিষ্ট কারণ বা আবেদনপত্রের বিবরণ লিখুন..."
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 focus:border-indigo-600 rounded-xl p-3 text-sm font-medium outline-none"
                />
              </div>

              {/* সাবমিট বাটন */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleLeaveFormSubmit(e);
                  }}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-6 rounded-xl transition cursor-pointer text-sm shadow-sm flex items-center justify-center gap-2"
                >
                  <Save size={18} />
                  <span>{editingRecordId ? "ছুটির তথ্য সংরক্ষণ ও আপডেট করুন" : "ছুটি আবেদন অনুমোদন ও ডাটাবেজে সংরক্ষণ করুন"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* ৩. ছুটি রেজিস্টার ও ডেটাবেজ তালিকা */}
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>ছুটি আবেদন রেজিস্টার ও ডাটাবেজ</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  অনুমোদিত ও রেকর্ডকৃত সকল ছুটি বিবরণী ('bimdt_leave_records')
                </p>
              </div>

              {/* সার্চ ইনপুট */}
              <div className="flex items-center gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="আইডি, নাম বা পদবী দিয়ে সার্চ করুন..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <span className="text-xs bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-3 py-2 rounded-xl font-bold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                  মোট: {toBengaliNumber(filteredLeaveRecords.length)} টি
                </span>
              </div>
            </div>

            {/* রেজিস্টার টেবিল */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-950 dark:text-slate-200 font-extrabold">
                    <th className="py-3 px-3">নাম ও আইডি</th>
                    <th className="py-3 px-3">পদবী ও বিভাগ</th>
                    <th className="py-3 px-3">ছুটির কোটা ও হিসাব</th>
                    <th className="py-3 px-3">ক্যাটাগরি ও মেয়াদ</th>
                    <th className="py-3 px-3">অবস্থা</th>
                    <th className="py-3 px-3 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredLeaveRecords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                        কোনো ছুটির রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    filteredLeaveRecords.map((rec) => {
                      const isCancelled = rec.statusCode === "CANCELLED" || rec.status === "বাতিলকৃত";
                      return (
                        <tr
                          key={rec.id}
                          className={`hover:bg-slate-50 dark:hover:bg-slate-900/40 transition ${
                            isCancelled ? "bg-rose-50/30 dark:bg-rose-950/20 opacity-75" : ""
                          }`}
                        >
                          <td className="py-3 px-3 align-top">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {rec.name}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-1.5 py-0.2 rounded border border-indigo-200 dark:border-indigo-800">
                                {rec.empId || rec.personId}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {rec.role || (rec.personType === "teacher" ? "শিক্ষক" : "কর্মী")}
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-3 align-top">
                            <div className="font-bold text-slate-900 dark:text-slate-200 text-xs">
                              {rec.designation}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {rec.department}
                            </div>
                          </td>

                          <td className="py-3 px-3 align-top">
                            <div className="space-y-0.5 text-xs font-mono">
                              <div>কোটা: <strong className="text-indigo-600">{rec.quota || `${rec.annualElectiveLeave || 20} দিন`}</strong></div>
                              <div>অবশিষ্ট: <strong className="text-emerald-600">{rec.remaining || `${rec.remainingLeave || 0} দিন`}</strong></div>
                              {rec.extra && rec.extra !== "০ দিন" && (
                                <div className="text-rose-500 font-bold">অতিরিক্ত: {rec.extra}</div>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-3 align-top">
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              {rec.category}
                            </span>
                            <div className="text-xs font-mono font-bold mt-1 text-slate-800 dark:text-slate-200">
                              {rec.duration}
                            </div>
                            {rec.note && <div className="text-[11px] text-slate-500 italic mt-0.5">নোট: {rec.note}</div>}
                          </td>

                          <td className="py-3 px-3 align-top">
                            {isCancelled ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-300">
                                <Ban size={12} /> বাতিলকৃত
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300">
                                <CheckCircle2 size={12} /> অনুমোদিত
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-3 align-top text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* প্রিন্ট স্লিপ */}
                              <button
                                type="button"
                                onClick={() => setPrintModalData({ type: "leave", data: rec })}
                                className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 border border-indigo-200 transition cursor-pointer"
                                title="ছুটি স্লিপ প্রিন্ট"
                              >
                                <Printer size={14} />
                              </button>

                              {/* এডিট */}
                              <button
                                type="button"
                                onClick={() => handleEditRecord(rec)}
                                className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 border border-amber-200 transition cursor-pointer"
                                title="তথ্য সংশোধন / এডিট"
                              >
                                <Edit3 size={14} />
                              </button>

                              {/* বাতিল / রিস্টোর */}
                              {isCancelled ? (
                                <button
                                  type="button"
                                  onClick={() => handleRestoreLeave(rec.id)}
                                  className="p-1.5 rounded-lg text-teal-600 hover:bg-teal-50 border border-teal-200 transition cursor-pointer"
                                  title="পুনরায় সক্রিয় করুন"
                                >
                                  <RotateCcw size={14} />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleCancelLeave(rec.id)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 transition cursor-pointer"
                                  title="ছুটি বাতিল করুন"
                                >
                                  <Ban size={14} />
                                </button>
                              )}

                              {/* ডিলিট */}
                              <button
                                type="button"
                                onClick={() => handleDeleteLeave(rec.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                title="মুছে ফেলুন"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ডেডিকেটেড বটম অ্যাকশন বার: [পিডিএফ মোডে সেভ করুন] ও [ছুটি রেজিস্টার প্রিন্ট করুন] (Capture 28_2) */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  ছুটি আবেদন রেজিস্টার ও ডাটাবেজ এক্সপোর্ট
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি, লক্ষ্মীপুর • ল্যান্ডস্কেপ A4 পেপারে হাই-কনট্রাস্ট প্রিন্ট বা সরকারি ফরমেটে পিডিএফ ডাউনলোড।
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {/* [পিডিএফ মোডে সেভ করুন (Save as PDF)] */}
              <button
                type="button"
                onClick={() => generateLeaveRegisterDocument("pdf")}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
                title="ল্যান্ডস্কেপ A4 মোডে ছুটি রেজিস্টার পিডিএফ হিসেবে সেভ করুন"
              >
                <FileDown size={16} />
                <span>পিডিএফ মোডে সেভ করুন (Save as PDF)</span>
              </button>

              {/* [ছুটি রেজিস্টার প্রিন্ট করুন (Print Register)] */}
              <button
                type="button"
                onClick={() => generateLeaveRegisterDocument("print")}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
                title="হাই-কনট্রাস্ট ল্যান্ডস্কেপ ছুটি রেজিস্টার সরাসরি প্রিন্ট করুন"
              >
                <Printer size={16} />
                <span>ছুটি রেজিস্টার প্রিন্ট করুন (Print Register)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: [শৃঙ্খলাভঙ্গ ও কারণ দর্শাও রেজিস্টার] (Disciplinary & Show-Cause)
         ========================================================================= */}
      {activeTab === "disciplinary_register" && (
        <div className="space-y-6">
          {/* ১. শৃঙ্খলা ও শোকজ সামারি কার্ডস */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">মোট শোকজ জারি</span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-2xl font-black text-rose-600 font-mono">
                  {toBengaliNumber(disciplinaryRecords.length)}
                </span>
                <span className="text-xs text-rose-500 font-bold">নোটিশ</span>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">বেতন কর্তন ও শাস্তি</span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-2xl font-black text-amber-600 font-mono">
                  {toBengaliNumber(disciplinaryRecords.filter((d) => d.status === "PENALIZED").length)}
                </span>
                <span className="text-xs text-amber-500 font-bold">মামলা</span>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">মোট জরিমানা আদায়</span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  ৳{disciplinaryRecords.reduce((s, d) => s + (d.fineAmount || 0), 0).toLocaleString()}
                </span>
                <span className="text-xs text-emerald-500 font-bold">কর্তন</span>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">নিষ্পত্তি ও মীমাংসিত</span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-2xl font-black text-emerald-600 font-mono">
                  {toBengaliNumber(disciplinaryRecords.filter((d) => d.status === "RESOLVED").length)}
                </span>
                <span className="text-xs text-emerald-500 font-bold">কেস</span>
              </div>
            </div>
          </div>

          {/* ২. নতুন কারণ দর্শাও (শোকজ) নোটিশ ইস্যু ফরম */}
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-lg sm:text-xl font-black text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                <span>কারণ দর্শাও (শোকজ) নোটিশ ও শৃঙ্খলাভঙ্গ এন্ট্রি ফরম</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                বিনা অনুমতিতে অনুপস্থিতি, অসদাচরণ বা নিয়মভঙ্গের প্রেক্ষিতে আনুষ্ঠানিক নোটিশ জারি ও বেতন কর্তন রেকর্ড।
              </p>
            </div>

            <form onSubmit={handleDisciplinarySubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    কর্মকর্তা / শিক্ষকের আইডি <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    list="disc-staff-ids"
                    placeholder="আইডি নম্বর (যেমন: EMP-102, STF-2026-187)..."
                    value={discEmpId}
                    onChange={(e) => handleDiscIdAutoFill(e.target.value)}
                    required
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 focus:border-rose-600 rounded-xl py-2.5 px-3.5 text-sm font-bold uppercase outline-none"
                  />
                  <datalist id="disc-staff-ids">
                    {peopleList.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} - {p.designation} ({p.department})
                      </option>
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    নাম <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="নাম..."
                    value={discName}
                    onChange={(e) => setDiscName(e.target.value)}
                    required
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    পদবী ও বিভাগ
                  </label>
                  <input
                    type="text"
                    placeholder="পদবী ও বিভাগ..."
                    value={discDesignation ? `${discDesignation} (${discDepartment})` : ""}
                    onChange={(e) => setDiscDesignation(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    শৃঙ্খলাভঙ্গের ধরন <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={violationType}
                    onChange={(e) => setViolationType(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 focus:border-rose-600 rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none cursor-pointer"
                  >
                    <option value="বিনা অনুমতিতে কর্মস্থলে অনুপস্থিতি">বিনা অনুমতিতে কর্মস্থলে অনুপস্থিতি</option>
                    <option value="দেরিতে কর্মস্থলে আগমন ও অবহেলা">দেরিতে কর্মস্থলে আগমন ও অবহেলা</option>
                    <option value="দায়িত্ব পালনে গাফিলতি ও অনীহা">দায়িত্ব পালনে গাফিলতি ও অনীহা</option>
                    <option value="সহকর্মী বা শিক্ষার্থীর সাথে অসদাচরণ">সহকর্মী বা শিক্ষার্থীর সাথে অসদাচরণ</option>
                    <option value="পরীক্ষা বা প্রাতিষ্ঠানিক নীতি লঙ্ঘন">পরীক্ষা বা প্রাতিষ্ঠানিক নীতি লঙ্ঘন</option>
                    <option value="আর্থিক অনিয়ম বা ভুয়া বিল দাখিল">আর্থিক অনিয়ম বা ভুয়া বিল দাখিল</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    শোকজ মেমো নম্বর <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={memoNo}
                    onChange={(e) => setMemoNo(e.target.value)}
                    required
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 font-mono rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    ঘটনার তারিখ
                  </label>
                  <input
                    type="date"
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3 text-sm font-bold font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    নোটিশ ইস্যুর তারিখ
                  </label>
                  <input
                    type="date"
                    value={noticeDate}
                    onChange={(e) => setNoticeDate(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3 text-sm font-bold font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    জবাব দাখিলের শেষ তারিখ (ডেডলাইন)
                  </label>
                  <input
                    type="date"
                    value={replyDeadline}
                    onChange={(e) => setReplyDeadline(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl py-2.5 px-3 text-sm font-bold font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    গৃহীত পদক্ষেপ / শাস্তিমূলক ব্যবস্থা <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={actionTaken}
                    onChange={(e) => setActionTaken(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 focus:border-rose-600 rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none cursor-pointer"
                  >
                    <option value="আনুষ্ঠানিক কারণ দর্শাও (শোকজ) নোটিশ জারি">আনুষ্ঠানিক কারণ দর্শাও (শোকজ) নোটিশ জারি</option>
                    <option value="প্রথম লিখিত সতর্কীকরণ পত্র জারি">প্রথম লিখিত সতর্কীকরণ পত্র জারি</option>
                    <option value="একদিনের বেতন কর্তন (৳500)">একদিনের বেতন কর্তন (৳500)</option>
                    <option value="তিনদিনের বেতন কর্তন (৳1500)">তিনদিনের বেতন কর্তন (৳1500)</option>
                    <option value="বার্ষিক ইনক্রিমেন্ট স্থগিতকরণ">বার্ষিক ইনক্রিমেন্ট স্থগিতকরণ</option>
                    <option value="সাময়িক বরখাস্ত (Suspension)">সাময়িক বরখাস্ত (Suspension)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                    জরিমানা / বেতন কর্তনের পরিমাণ (টাকা)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={fineAmount === 0 ? "" : fineAmount}
                    onChange={(e) => setFineAmount(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 font-mono rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  অভিযোগের সুনির্দিষ্ট বিবরণ / শোকজ নোটিশ পাঠ্য:
                </label>
                <textarea
                  rows={2}
                  placeholder="অভিযোগের বিস্তারিত এবং কারণ দর্শানোর নির্দেশাবলি লিখুন..."
                  value={violationDetails}
                  onChange={(e) => setViolationDetails(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 focus:border-rose-600 rounded-xl p-3 text-sm font-medium outline-none"
                />
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleDisciplinarySubmit(e);
                }}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-3.5 px-6 rounded-xl transition cursor-pointer text-sm shadow-sm flex items-center justify-center gap-2"
              >
                <ShieldAlert size={18} />
                <span>শোকজ নোটিশ জারি ও শৃঙ্খলাভঙ্গ রেজিস্টারে সংরক্ষণ করুন</span>
              </button>
            </form>
          </div>

          {/* ৩. শৃঙ্খলাভঙ্গ ও শোকজ রেজিস্টার তালিকা */}
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                  <span>শৃঙ্খলাভঙ্গ ও শোকজ রেজিস্টার ডাটাবেজ</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  জারিকৃত সকল কারণ দর্শাও নোটিশ, বেতন কর্তন ও সতর্কীকরণ মেমো।
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="মেমো নং, আইডি বা নাম দিয়ে খুঁজুন..."
                    value={discSearch}
                    onChange={(e) => setDiscSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold outline-none"
                  />
                  {discSearch && (
                    <button
                      type="button"
                      onClick={() => setDiscSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <span className="text-xs bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3 py-2 rounded-xl font-bold text-rose-700 dark:text-rose-300 whitespace-nowrap">
                  মোট: {toBengaliNumber(filteredDisciplinary.length)} টি
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-950 dark:text-slate-200 font-extrabold">
                    <th className="py-3 px-3">মেমো নং ও তারিখ</th>
                    <th className="py-3 px-3">কর্মচারী ও আইডি</th>
                    <th className="py-3 px-3">শৃঙ্খলাভঙ্গের ধরন</th>
                    <th className="py-3 px-3">গৃহীত ব্যবস্থা / জরিমানা</th>
                    <th className="py-3 px-3">বর্তমান অবস্থা</th>
                    <th className="py-3 px-3 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredDisciplinary.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                        কোনো শোকজ বা শৃঙ্খলাভঙ্গের রেকর্ড নেই।
                      </td>
                    </tr>
                  ) : (
                    filteredDisciplinary.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition">
                        <td className="py-3 px-3 align-top font-mono">
                          <div className="font-bold text-rose-600 dark:text-rose-400 text-xs">{d.memoNo}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">ইস্যু: {d.noticeDate}</div>
                          <div className="text-[10px] text-amber-600 font-bold">জবাব: {d.replyDeadline}</div>
                        </td>

                        <td className="py-3 px-3 align-top">
                          <div className="font-bold text-slate-900 dark:text-white">{d.name}</div>
                          <div className="text-[11px] font-mono text-indigo-600 font-bold">{d.empId}</div>
                          <div className="text-[11px] text-slate-500">{d.designation}</div>
                        </td>

                        <td className="py-3 px-3 align-top">
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800 inline-block">
                            {d.violationType}
                          </span>
                          <div className="text-[11px] text-slate-500 mt-1 line-clamp-2 italic">
                            "{d.details}"
                          </div>
                        </td>

                        <td className="py-3 px-3 align-top">
                          <div className="font-bold text-slate-900 dark:text-white text-xs">{d.actionTaken}</div>
                          {d.fineAmount > 0 && (
                            <span className="text-[11px] text-rose-600 font-bold font-mono">
                              কর্তন: ৳{d.fineAmount.toLocaleString()}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 align-top">
                          <select
                            value={d.status}
                            onChange={(e) => handleUpdateDiscStatus(d.id, e.target.value as any)}
                            className={`text-xs font-bold rounded-lg px-2 py-1 border outline-none cursor-pointer ${
                              d.status === "PENALIZED"
                                ? "bg-rose-50 text-rose-700 border-rose-300"
                                : d.status === "RESOLVED"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                : "bg-amber-50 text-amber-700 border-amber-300"
                            }`}
                          >
                            <option value="ISSUED">শোকজ জারি</option>
                            <option value="REPLIED">জবাব দাখিল</option>
                            <option value="PENALIZED">শাস্তি কার্যকর</option>
                            <option value="RESOLVED">মীমাংসিত / নিষ্পত্তি</option>
                          </select>
                        </td>

                        <td className="py-3 px-3 align-top text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* শোকজ নোটিশ প্রিন্ট */}
                            <button
                              type="button"
                              onClick={() => setPrintModalData({ type: "disciplinary", data: d })}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 transition cursor-pointer"
                              title="শোকজ নোটিশ পত্র প্রিন্ট"
                            >
                              <Printer size={14} />
                            </button>

                            {/* ডিলিট */}
                            <button
                              type="button"
                              onClick={() => handleDeleteDisciplinary(d.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ডেডিকেটেড বটম অ্যাকশন বার: [শোকজ রেজিস্টার PDF সেভ] ও [শোকজ রেজিস্টার প্রিন্ট করুন] (Capture 29_3) */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 rounded-xl text-rose-600 dark:text-rose-400">
                <ShieldAlert size={22} />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  শৃঙ্খলাভঙ্গ ও শোকজ রেজিস্টার ডাটাবেজ এক্সপোর্ট
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি, লক্ষ্মীপুর • স্মারক নম্বর, জরিমানা কর্তন ও শুনানির বিস্তারিতসহ হাই-কনট্রাস্ট রিপোর্ট।
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {/* [শোকজ রেজিস্টার PDF সেভ] */}
              <button
                type="button"
                onClick={() => generateDisciplinaryRegisterDocument("pdf")}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm shadow-rose-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
                title="ল্যান্ডস্কেপ A4 মোডে শোকজ রেজিস্টার পিডিএফ হিসেবে সেভ করুন"
              >
                <FileDown size={16} />
                <span>শোকজ রেজিস্টার PDF সেভ</span>
              </button>

              {/* [শোকজ রেজিস্টার প্রিন্ট করুন] */}
              <button
                type="button"
                onClick={() => generateDisciplinaryRegisterDocument("print")}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
                title="হাই-কনট্রাস্ট ল্যান্ডস্কেপ শোকজ রেজিস্টার সরাসরি প্রিন্ট করুন"
              >
                <Printer size={16} />
                <span>শোকজ রেজিস্টার প্রিন্ট করুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
                     অফিশিয়াল প্রিন্ট প্রিভিউ মডাল (ইন-অ্যাপ সেফ প্রিভিউ)
         ========================================================================= */}
      {printModalData && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] text-slate-900 font-sans">
            {/* মডাল হেডার */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Printer size={18} className="text-indigo-400" />
                <span className="font-bold text-sm">
                  {printModalData.type === "leave" ? "ছুটির অনুমোদন স্লিপ প্রিন্ট" : "কারণ দর্শাও (শোকজ) নোটিশ পত্র"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPrintModalData(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* প্রিন্ট পেপার কনটেন্ট */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-sm" id="printable-leave-area">
              {/* প্রাতিষ্ঠানিক হেডার */}
              <div className="text-center border-b-2 border-slate-900 pb-3 space-y-0.5">
                <h2 className="text-lg sm:text-xl font-black text-indigo-950">{institution.nameBn}</h2>
                <p className="text-xs text-slate-600 font-medium">{institution.address}</p>
                <p className="text-xs text-slate-500 font-mono">ইমেইল: {institution.email}</p>
              </div>

              {printModalData.type === "leave" ? (
                <>
                  <div className="text-center my-3">
                    <span className="bg-indigo-600 text-white text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider">
                      ছুটি অনুমোদন ও কোটা বিবরণী স্লিপ
                    </span>
                  </div>

                  <table className="w-full border-collapse border border-slate-300 text-xs sm:text-sm">
                    <tbody>
                      <tr className="border-b border-slate-300">
                        <td className="p-2.5 font-bold bg-slate-50 w-1/3">আইডি ও নাম</td>
                        <td className="p-2.5 font-bold">{printModalData.data.name} ({printModalData.data.empId})</td>
                      </tr>
                      <tr className="border-b border-slate-300">
                        <td className="p-2.5 font-bold bg-slate-50">পদবী ও বিভাগ</td>
                        <td className="p-2.5">{printModalData.data.designation} • {printModalData.data.department}</td>
                      </tr>
                      <tr className="border-b border-slate-300">
                        <td className="p-2.5 font-bold bg-slate-50">ছুটির ধরন</td>
                        <td className="p-2.5 font-bold text-indigo-700">{printModalData.data.category}</td>
                      </tr>
                      <tr className="border-b border-slate-300">
                        <td className="p-2.5 font-bold bg-slate-50">ছুটির মেয়াদ</td>
                        <td className="p-2.5 font-mono font-bold">{printModalData.data.duration}</td>
                      </tr>
                      <tr className="border-b border-slate-300">
                        <td className="p-2.5 font-bold bg-slate-50">কোটা ও অবশিষ্ট দিন</td>
                        <td className="p-2.5 font-mono">
                          কোটা: {printModalData.data.quota || "২০ দিন"} | অবশিষ্ট: <strong>{printModalData.data.remaining || "১৮ দিন"}</strong>
                        </td>
                      </tr>
                      <tr className="border-b border-slate-300">
                        <td className="p-2.5 font-bold bg-slate-50">ছুটির কারণ</td>
                        <td className="p-2.5 italic">{printModalData.data.note || "পারিবারিক প্রয়োজনে"}</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-bold bg-slate-50">অনুমোদনের অবস্থা</td>
                        <td className="p-2.5 font-bold text-emerald-700">✓ অনুমোদিত ও রেকর্ডকৃত</td>
                      </tr>
                    </tbody>
                  </table>
                </>
              ) : (
                <>
                  <div className="flex justify-between items-center text-xs font-mono border-b pb-2">
                    <span>স্মারক নং: <strong>{printModalData.data.memoNo}</strong></span>
                    <span>তারিখ: <strong>{printModalData.data.noticeDate}</strong></span>
                  </div>

                  <div className="text-center my-3">
                    <span className="bg-rose-600 text-white text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider">
                      কারণ দর্শাও (শোকজ) নোটিশ
                    </span>
                  </div>

                  <div className="space-y-3 text-xs sm:text-sm">
                    <div>
                      <strong>প্রাপক:</strong> {printModalData.data.name}<br />
                      <strong>পদবী:</strong> {printModalData.data.designation}<br />
                      <strong>আইডি নং:</strong> {printModalData.data.empId}
                    </div>

                    <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl">
                      <strong>বিষয়: {printModalData.data.violationType} প্রসঙ্গে কারণ দর্শাও নোটিশ।</strong>
                    </div>

                    <p className="text-justify leading-relaxed">
                      এতদ্বারা আপনাকে জানানো যাচ্ছে যে, কর্তৃপক্ষের গোচরীভূত হয়েছে আপনি গত {printModalData.data.incidentDate} তারিখে "{printModalData.data.violationType}" সংক্রান্ত আচরণবিধির ব্যত্যয় ঘটিয়েছেন। বিবরণ: {printModalData.data.details}
                    </p>

                    <p className="text-justify leading-relaxed font-bold text-rose-700">
                      অতএব, উক্ত বিষয়ে আপনার বিরুদ্ধে কেন শাস্তিমূলক ব্যবস্থা গ্রহণ করা হবে না, তা আগামী {printModalData.data.replyDeadline} তারিখের মধ্যে নিম্নস্বাক্ষরকারীর নিকট লিখিতভাবে ব্যাখ্যা প্রদানের নির্দেশ দেওয়া হলো।
                    </p>
                  </div>
                </>
              )}

              {/* স্বাক্ষর সেকশন */}
              <div className="pt-12 grid grid-cols-3 text-center text-xs text-slate-700 font-bold">
                <div>
                  <div className="border-t border-slate-400 w-32 mx-auto pt-1">শিক্ষক / আবেদনকারী</div>
                </div>
                <div>
                  <div className="border-t border-slate-400 w-32 mx-auto pt-1">এইচআর ও প্রশাসন শাখা</div>
                </div>
                <div>
                  <div className="border-t border-slate-400 w-32 mx-auto pt-1">অধ্যক্ষ / পরিচালক</div>
                </div>
              </div>
            </div>

            {/* মডাল ফুটার বাটন */}
            <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPrintModalData(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-200 transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer size={14} /> প্রিন্ট সম্পন্ন করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ইউনিভার্সাল ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল (Capture 27_4) */}
      <ModuleRecycleBinModal
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        moduleKey="leave_management"
        moduleTitle="ছুটি ও শৃঙ্খলাভঙ্গ ব্যবস্থাপনা"
        onRestore={handleRestoreLeaveOrDisciplinary}
      />
    </div>
  );
}

// নেমড এক্সপোর্টও বহাল রাখা হলো যাতে যেকোনো ইমপোর্টেই ক্র্যাশ না করে
export { LeaveDisciplineModule };

function CalendarCheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
      <path d="m9 16 2 2 4-4" />
    </svg>
  );
}
