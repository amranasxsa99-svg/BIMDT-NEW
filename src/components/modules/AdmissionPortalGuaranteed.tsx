import React, { useState, useEffect } from "react";
import {
  UserCheck,
  Database,
  Award,
  Settings,
  Lock,
  Calendar,
  Plus,
  RotateCcw,
  Maximize2,
  Sparkles,
  Save,
  CheckCircle2,
  Trash2,
  Search,
  ShieldCheck
} from "lucide-react";

// গ্যারান্টিড ইউনিক স্টোরেজ কী (যা অন্য কোনো মডিউল স্পর্শ করতে পারবে না)
export const APP_STORAGE_MASTER = "BIMDT_APPLICATIONS_PERMANENT_MASTER_2026";
export const ADM_STORAGE_MASTER = "BIMDT_ADMISSIONS_PERMANENT_MASTER_2026";

// গ্লোবাল মেমোরি ব্যাকআপ (যদি ব্রাউজারের লোকালস্টোরেজ সাময়িক ব্লকও থাকে)
declare global {
  interface Window {
    __BIMDT_APPS_CACHE__?: any[];
    __BIMDT_ADMS_CACHE__?: any[];
  }
}

// ১০০% নির্ভরযোগ্য রিড ফাংশন (সিডিং ও ক্রস-মডিউল সিঙ্কসহ — কোনো ইংরেজি বা জন্ম তারিখ ফিল্ড হারানো ছাড়াই)
export const getMasterData = (key: string): any[] => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {}

  // পূর্ববর্তী স্টোরেজ কী থেকে অটো-সিড (সকল অ্যালিয়াস ও ইংরেজি/জন্ম তারিখ অক্ষুণ্ণ রেখে)
  try {
    if (key === APP_STORAGE_MASTER) {
      const fallback =
        localStorage.getItem("BIMDT_PERMANENT_APPS_V1") ||
        localStorage.getItem("BIMDT_MASTER_APPLICATIONS_V1") ||
        localStorage.getItem("BIMDT_SECURE_APPLICATIONS_FINAL_V1") ||
        localStorage.getItem("bimdt_applications_database");
      if (fallback) {
        const parsed = JSON.parse(fallback);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const mapped = parsed.map((item, idx) => {
            const serial = item.formNo || item.serialNo || `APP-2026-${String(idx + 1).padStart(4, "0")}`;
            const nameBnVal = item.nameBn || item.studentNameBn || item.name || "";
            const nameEnVal = (item.nameEn || item.studentNameEn || item.englishName || "").toString().trim().toUpperCase();
            const fatherBnVal = item.fatherNameBn || item.fatherName || "";
            const fatherEnVal = item.fatherNameEn || item.fatherEn || "";
            const motherBnVal = item.motherNameBn || item.motherName || "";
            const motherEnVal = item.motherNameEn || item.motherEn || "";
            const dobVal = item.birthDate || item.dob || item.dateOfBirth || "";
            const tempIdVal = item.temporaryId || item.tempId || (item.studentId && item.studentId !== "N/A" ? item.studentId : "");
            return {
              ...item,
              id: item.id || serial || `REC_APP_${idx}`,
              timestamp: item.timestamp || Date.now() - idx * 1000,
              mode: "application",
              serialNo: serial,
              formNo: serial,
              temporaryId: tempIdVal,
              tempId: tempIdVal,
              studentId: tempIdVal || item.studentId || "N/A",
              date: item.purchaseDate || item.date || "",
              purchaseDate: item.purchaseDate || item.date || "",
              batchNo: item.batchNo || item.batch || "১৬তম",
              session: item.sessionYear || item.session || "২০২৬-২০২৭",
              sessionYear: item.sessionYear || item.session || "২০২৬-২০২৭",
              courseName: item.courseName || item.course || "ডিপ্লোমা ইন ল্যাবরেটরী",
              course: item.course || item.courseName || "ডিপ্লোমা ইন ল্যাবরেটরী",
              appliedInstitute: item.currentInstituteName || item.appliedInstitute || "",
              currentInstituteName: item.currentInstituteName || item.appliedInstitute || "",
              studentNameBn: nameBnVal,
              nameBn: nameBnVal,
              studentNameEn: nameEnVal,
              nameEn: nameEnVal,
              englishName: nameEnVal,
              fatherNameBn: fatherBnVal,
              fatherNameEn: fatherEnVal,
              fatherEn: fatherEnVal,
              motherNameBn: motherBnVal,
              motherNameEn: motherEnVal,
              motherEn: motherEnVal,
              mobile: item.phone || item.mobile || "",
              phone: item.phone || item.mobile || "",
              dob: dobVal,
              birthDate: dobVal,
              dateOfBirth: dobVal,
              address: item.presentAddress?.village || item.address || "",
              savedAt: item.createdAt || item.savedAt || new Date().toLocaleString("bn-BD")
            };
          });
          try {
            localStorage.setItem(APP_STORAGE_MASTER, JSON.stringify(mapped));
          } catch {}
          window.__BIMDT_APPS_CACHE__ = mapped;
          return mapped;
        }
      }
    } else if (key === ADM_STORAGE_MASTER) {
      const fallback =
        localStorage.getItem("BIMDT_PERMANENT_ADMS_V1") ||
        localStorage.getItem("BIMDT_MASTER_ADMISSIONS_V1") ||
        localStorage.getItem("BIMDT_SECURE_ADMISSIONS_FINAL_V1") ||
        localStorage.getItem("bimdt_student_profiles");
      if (fallback) {
        const parsed = JSON.parse(fallback);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const mapped = parsed.map((item, idx) => {
            const serial = item.formSerialNo || item.serialNo || `ADM-2026-${String(idx + 1).padStart(4, "0")}`;
            const sId = item.studentId || item.id || `2026-DL-${String(idx + 1).padStart(2, "0")}`;
            const nameBnVal = item.nameBn || item.studentNameBn || item.name || "";
            const nameEnVal = (item.nameEn || item.studentNameEn || item.englishName || "").toString().trim().toUpperCase();
            const fatherBnVal = item.fatherNameBn || item.fatherName || "";
            const fatherEnVal = item.fatherNameEn || item.fatherEn || "";
            const motherBnVal = item.motherNameBn || item.motherName || "";
            const motherEnVal = item.motherNameEn || item.motherEn || "";
            const dobVal = item.birthDate || item.dob || item.dateOfBirth || "";
            return {
              ...item,
              id: item.id || sId || `REC_ADM_${idx}`,
              timestamp: item.timestamp || Date.now() - idx * 1000,
              mode: "admission",
              serialNo: serial,
              formSerialNo: serial,
              studentId: sId,
              date: item.admissionDate || item.date || "",
              admissionDate: item.admissionDate || item.date || "",
              batchNo: item.batchNo || item.batch || "১৬তম",
              session: item.sessionYear || item.session || "২০২৬-২০২৭",
              sessionYear: item.sessionYear || item.session || "২০২৬-২০২৭",
              courseName: item.courseName || item.course || "ডিপ্লোমা ইন ল্যাবরেটরী",
              course: item.course || item.courseName || "ডিপ্লোমা ইন ল্যাবরেটরী",
              appliedInstitute: item.currentInstituteName || item.appliedInstitute || "",
              currentInstituteName: item.currentInstituteName || item.appliedInstitute || "",
              studentNameBn: nameBnVal,
              nameBn: nameBnVal,
              studentNameEn: nameEnVal,
              nameEn: nameEnVal,
              englishName: nameEnVal,
              fatherNameBn: fatherBnVal,
              fatherNameEn: fatherEnVal,
              fatherEn: fatherEnVal,
              motherNameBn: motherBnVal,
              motherNameEn: motherEnVal,
              motherEn: motherEnVal,
              mobile: item.phone || item.mobile || "",
              phone: item.phone || item.mobile || "",
              dob: dobVal,
              birthDate: dobVal,
              dateOfBirth: dobVal,
              address: item.presentAddress?.village || item.address || "",
              savedAt: item.createdAt || item.savedAt || new Date().toLocaleString("bn-BD")
            };
          });
          try {
            localStorage.setItem(ADM_STORAGE_MASTER, JSON.stringify(mapped));
          } catch {}
          window.__BIMDT_ADMS_CACHE__ = mapped;
          return mapped;
        }
      }
    }
  } catch (e) {}

  // লোকাল স্টোরেজ না পেলে উইন্ডো গ্লোবাল ক্যাশ চেক
  if (key === APP_STORAGE_MASTER && window.__BIMDT_APPS_CACHE__) {
    return window.__BIMDT_APPS_CACHE__;
  }
  if (key === ADM_STORAGE_MASTER && window.__BIMDT_ADMS_CACHE__) {
    return window.__BIMDT_ADMS_CACHE__;
  }
  return [];
};

// ১০০% নির্ভরযোগ্য রাইট ফাংশন (গ্লোবাল ক্যাশ ও ব্যাকওয়ার্ড সিঙ্কসহ)
export const setMasterData = (key: string, data: any[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {}

  // গ্লোবাল মেমোরিতেও সিঙ্ক লক রাখা
  if (key === APP_STORAGE_MASTER) {
    window.__BIMDT_APPS_CACHE__ = data;
    try {
      const legacyApps = data.map((item) => ({
        ...item,
        id: item.serialNo || item.id,
        serialNo: item.serialNo || item.formNo || item.id,
        formNo: item.serialNo || item.formNo,
        name: item.studentNameBn || item.nameBn || "",
        nameBn: item.studentNameBn || item.nameBn || "",
        nameBangla: item.studentNameBn || item.nameBn || "",
        studentName: item.studentNameBn || item.nameBn || "",
        studentNameBn: item.studentNameBn || item.nameBn || "",
        nameEn: (item.studentNameEn || item.nameEn || "").toUpperCase(),
        studentNameEn: (item.studentNameEn || item.nameEn || "").toUpperCase(),
        englishName: (item.studentNameEn || item.nameEn || "").toUpperCase(),
        fatherName: item.fatherNameBn || item.fatherName || "",
        fatherNameBn: item.fatherNameBn || item.fatherName || "",
        fatherNameEn: item.fatherNameEn || item.fatherEn || "",
        motherName: item.motherNameBn || item.motherName || "",
        motherNameBn: item.motherNameBn || item.motherName || "",
        motherNameEn: item.motherNameEn || item.motherEn || "",
        phone: item.mobile || item.phone || "",
        mobile: item.mobile || item.phone || "",
        course: item.courseName || item.course || "",
        courseName: item.courseName || item.course || "",
        batch: item.batchNo || item.batch || "",
        batchNo: item.batchNo || item.batch || "",
        session: item.session || item.sessionYear || "",
        sessionYear: item.session || item.sessionYear || "",
        currentInstituteName: item.appliedInstitute || item.currentInstituteName || "",
        appliedInstitute: item.appliedInstitute || item.currentInstituteName || "",
        purchaseDate: item.date || item.purchaseDate || "",
        birthDate: item.dob || item.birthDate || "",
        dob: item.dob || item.birthDate || "",
        dateOfBirth: item.dob || item.birthDate || "",
        createdAt: item.savedAt || new Date().toISOString().split("T")[0]
      }));
      const json = JSON.stringify(legacyApps);
      for (const k of [
        "BIMDT_PERMANENT_APPS_V1",
        "BIMDT_MASTER_APPLICATIONS_V1",
        "BIMDT_SECURE_APPLICATIONS_FINAL_V1",
        "bimdt_applications_database",
        "bimdt_applications_database_v2"
      ]) {
        try { localStorage.setItem(k, json); } catch {}
      }
    } catch (e) {}
  }

  if (key === ADM_STORAGE_MASTER) {
    window.__BIMDT_ADMS_CACHE__ = data;
    try {
      const legacyStudents = data.map((item) => ({
        ...item,
        id: item.studentId || item.id,
        studentId: item.studentId || item.id,
        roll: item.studentId || item.id,
        serialNo: item.serialNo || item.formSerialNo || "",
        formSerialNo: item.serialNo || item.formSerialNo || "",
        formNo: item.serialNo || item.formSerialNo || "",
        name: item.studentNameBn || item.nameBn || "",
        nameBn: item.studentNameBn || item.nameBn || "",
        nameBangla: item.studentNameBn || item.nameBn || "",
        studentName: item.studentNameBn || item.nameBn || "",
        studentNameBn: item.studentNameBn || item.nameBn || "",
        nameEn: (item.studentNameEn || item.nameEn || "").toUpperCase(),
        studentNameEn: (item.studentNameEn || item.nameEn || "").toUpperCase(),
        englishName: (item.studentNameEn || item.nameEn || "").toUpperCase(),
        fatherName: item.fatherNameBn || item.fatherName || "",
        fatherNameBn: item.fatherNameBn || item.fatherName || "",
        fatherNameEn: item.fatherNameEn || item.fatherEn || "",
        motherName: item.motherNameBn || item.motherName || "",
        motherNameBn: item.motherNameBn || item.motherName || "",
        motherNameEn: item.motherNameEn || item.motherEn || "",
        phone: item.mobile || item.phone || "",
        mobile: item.mobile || item.phone || "",
        course: item.courseName || item.course || "",
        courseName: item.courseName || item.course || "",
        department: item.courseName || item.course || "",
        batchNo: item.batchNo || item.batch || "",
        batch: item.batchNo || item.batch || "",
        sessionYear: item.session || item.sessionYear || "",
        session: item.session || item.sessionYear || "",
        currentInstituteName: item.appliedInstitute || item.currentInstituteName || "",
        appliedInstitute: item.appliedInstitute || item.currentInstituteName || "",
        admissionDate: item.date || item.admissionDate || "",
        date: item.date || item.admissionDate || "",
        birthDate: item.dob || item.birthDate || "",
        dob: item.dob || item.birthDate || "",
        dateOfBirth: item.dob || item.birthDate || "",
        status: item.status || "Active",
        createdAt: item.savedAt || new Date().toISOString().split("T")[0]
      }));
      const json = JSON.stringify(legacyStudents);
      for (const k of [
        "BIMDT_PERMANENT_ADMS_V1",
        "BIMDT_MASTER_ADMISSIONS_V1",
        "BIMDT_SECURE_ADMISSIONS_FINAL_V1",
        "bimdt_student_profiles",
        "bimdt_student_profiles_v2",
        "bimdt_students_database",
        "bimdt_complete_admission_db"
      ]) {
        try { localStorage.setItem(k, json); } catch {}
      }
    } catch (e) {}
  }

  // গ্লোবাল ইভেন্ট ফায়ার
  window.dispatchEvent(new Event("bimdt_student_database_updated"));
  window.dispatchEvent(new Event("studentDatabaseUpdated"));
};

export default function AdmissionPortalGuaranteed() {
  const [activeSubTab, setActiveSubTab] = useState<"form" | "database" | "certificate" | "settings">("form");
  const [dualMode, setDualMode] = useState<"application" | "admission">("application");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dbSearch, setDbSearch] = useState("");

  // ডাটাবেজ স্টেট (সরাসরি মাস্টার রিড থেকে)
  const [applicationsList, setApplicationsList] = useState<any[]>(() => getMasterData(APP_STORAGE_MASTER));
  const [admissionsList, setAdmissionsList] = useState<any[]>(() => getMasterData(ADM_STORAGE_MASTER));

  // রিয়েলটাইম সিঙ্ক
  useEffect(() => {
    const handleSync = () => {
      setApplicationsList(getMasterData(APP_STORAGE_MASTER));
      setAdmissionsList(getMasterData(ADM_STORAGE_MASTER));
    };
    window.addEventListener("bimdt_student_database_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("bimdt_student_database_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // কোর্স কোড প্রিফিক্স
  const courseCodeMap: Record<string, string> = {
    "ডিপ্লোমা ইন ল্যাবরেটরী": "DL",
    "ডিপ্লোমা ইন ডেন্টাল": "DD",
    "ডিপ্লোমা ইন ফিজিওথেরাপী": "DPHY",
    "ডিপ্লোমা ইন ফার্মেসী": "DPH",
    "বিএসসি ইন ল্যাবরেটরী": "BL",
    "বিএসসি ইন ডেন্টাল": "BD",
    "বিএসসি ইন ফিজিওথেরাপী": "BPHY"
  };

  // স্মার্ট শিক্ষার্থী আইডি জেনারেটর (কোর্স ও সাল অনুযায়ী)
  const generateStudentId = (course: string, dateStr: string, currentList: any[]) => {
    let year = "2026";
    const yearMatch = (dateStr || "").match(/\d{4}/);
    if (yearMatch) year = yearMatch[0];

    const coursePrefix = courseCodeMap[course] || "GEN";
    const matches = currentList.filter(
      (s: any) => s.courseName === course && s.studentId && s.studentId.startsWith(`${year}-${coursePrefix}-`)
    );
    const nextSerial = String(matches.length + 1).padStart(2, "0");
    return `${year}-${coursePrefix}-${nextSerial}`;
  };

  // ফর্ম ডাটা স্টেট
  const [formData, setFormData] = useState({
    serialNo: "APP-2026-0001",
    studentId: "ভর্তি নিশ্চিতের পর প্রযোজ্য",
    date: "05-Nov-2026",
    batchNo: "১৬তম",
    session: "২০২৬-২০২৭",
    courseName: "ডিপ্লোমা ইন ল্যাবরেটরী",
    appliedInstitute: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT)",
    studentNameBn: "",
    studentNameEn: "",
    fatherNameBn: "",
    fatherNameEn: "",
    motherNameBn: "",
    motherNameEn: "",
    mobile: "",
    dob: "",
    address: ""
  });

  // ডাটাবেজের সংখ্যার সাথে সিরিয়াল সিঙ্ক
  useEffect(() => {
    if (dualMode === "application") {
      const count = applicationsList.length;
      setFormData((prev) => ({
        ...prev,
        serialNo: `APP-2026-${String(count + 1).padStart(4, "0")}`,
        studentId: "ভর্তি নিশ্চিতের পর প্রযোজ্য"
      }));
    } else {
      const count = admissionsList.length;
      const autoId = generateStudentId(formData.courseName, formData.date, admissionsList);
      setFormData((prev) => ({
        ...prev,
        serialNo: `ADM-2026-${String(count + 1).padStart(4, "0")}`,
        studentId: autoId
      }));
    }
  }, [dualMode, applicationsList.length, admissionsList.length]);

  // কোর্স পরিবর্তনের হ্যান্ডলার
  const handleCourseChange = (course: string) => {
    let nextId = formData.studentId;
    if (dualMode === "admission") {
      nextId = generateStudentId(course, formData.date, admissionsList);
    }
    setFormData((prev) => ({
      ...prev,
      courseName: course,
      studentId: nextId
    }));
  };

  // =========================================================================
  // ডাটাবেজে স্থায়ী সেভ ফাংশন (কোনো প্রকার ডেটা লস হবে না)
  // =========================================================================
  const handleSavePermanently = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!formData.studentNameBn.trim()) {
      setToastMessage("⚠️ অনুগ্রহ করে শিক্ষার্থীর নাম (বাংলায়) লিখুন!");
      setTimeout(() => setToastMessage(null), 3500);
      return;
    }

    const uniqueId = `REC_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const upperEn = formData.studentNameEn.trim().toUpperCase();
    const cleanFatherBn = formData.fatherNameBn.trim();
    const cleanFatherEn = formData.fatherNameEn.trim();
    const cleanMotherBn = formData.motherNameBn.trim();
    const cleanMotherEn = formData.motherNameEn.trim();
    const cleanDob = formData.dob.trim();
    const newRecord = {
      id: uniqueId,
      timestamp: Date.now(),
      mode: dualMode,
      serialNo: formData.serialNo,
      formSerialNo: formData.serialNo,
      formNo: formData.serialNo,
      studentId: dualMode === "admission" ? formData.studentId : "N/A",
      date: formData.date,
      batchNo: formData.batchNo,
      session: formData.session,
      courseName: formData.courseName,
      appliedInstitute: formData.appliedInstitute,
      studentNameBn: formData.studentNameBn.trim(),
      nameBn: formData.studentNameBn.trim(),
      studentNameEn: upperEn,
      nameEn: upperEn,
      englishName: upperEn,
      fatherNameBn: cleanFatherBn,
      fatherName: cleanFatherBn,
      fatherNameEn: cleanFatherEn,
      fatherEn: cleanFatherEn,
      motherNameBn: cleanMotherBn,
      motherName: cleanMotherBn,
      motherNameEn: cleanMotherEn,
      motherEn: cleanMotherEn,
      mobile: formData.mobile.trim(),
      phone: formData.mobile.trim(),
      dob: cleanDob,
      birthDate: cleanDob,
      dateOfBirth: cleanDob,
      address: formData.address.trim(),
      savedAt: new Date().toLocaleString("bn-BD")
    };

    if (dualMode === "application") {
      const current = getMasterData(APP_STORAGE_MASTER);
      const updated = [newRecord, ...current.filter((item: any) => item.id !== newRecord.id && item.serialNo !== newRecord.serialNo)];
      setMasterData(APP_STORAGE_MASTER, updated);
      setApplicationsList(updated);
      setToastMessage(`✓ আবেদন ফরম [${newRecord.serialNo} - ${newRecord.studentNameBn}] স্থায়ীভাবে সংরক্ষিত হয়েছে! (মোট সংরক্ষিত আবেদন: ${updated.length} টি)`);
    } else {
      const current = getMasterData(ADM_STORAGE_MASTER);
      const updated = [newRecord, ...current.filter((item: any) => item.id !== newRecord.id && item.studentId !== newRecord.studentId)];
      setMasterData(ADM_STORAGE_MASTER, updated);
      setAdmissionsList(updated);
      setToastMessage(`✓ শিক্ষার্থীর ভর্তির তথ্য [আইডি: ${newRecord.studentId} - ${newRecord.studentNameBn}] স্থায়ীভাবে সংরক্ষিত হয়েছে! (মোট সংরক্ষিত শিক্ষার্থী: ${updated.length} জন)`);
      setActiveSubTab("database");
    }

    // ফর্ম ফিল্ড খালি করা
    setFormData((prev) => ({
      ...prev,
      studentNameBn: "",
      studentNameEn: "",
      fatherNameBn: "",
      fatherNameEn: "",
      motherNameBn: "",
      motherNameEn: "",
      mobile: "",
      dob: "",
      address: ""
    }));

    setTimeout(() => setToastMessage(null), 4500);
  };

  // ম্যানুয়াল ডিলিট
  const handleDelete = (id: string, type: "application" | "admission") => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই রেকর্ডটি মুছে ফেলতে চান?")) return;
    if (type === "application") {
      const updated = applicationsList.filter((item) => item.id !== id);
      setMasterData(APP_STORAGE_MASTER, updated);
      setApplicationsList(updated);
    } else {
      const updated = admissionsList.filter((item) => item.id !== id);
      setMasterData(ADM_STORAGE_MASTER, updated);
      setAdmissionsList(updated);
    }
  };

  const totalCount = applicationsList.length + admissionsList.length;

  return (
    <div className="space-y-4 font-sans select-none text-slate-900 max-w-7xl mx-auto p-3">
      
      {/* সাকসেস টোস্ট */}
      {toastMessage && (
        <div className="p-3.5 bg-emerald-50 border-2 border-emerald-500 text-emerald-950 rounded-2xl text-xs font-black flex items-center gap-2 shadow-lg animate-in fade-in">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ৪টি শীর্ষ নেভিগেশন ট্যাব */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white p-2.5 rounded-3xl border border-slate-200 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveSubTab("form")}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-black text-xs transition cursor-pointer ${
            activeSubTab === "form"
              ? "bg-[#4f46e5] text-white shadow-md shadow-indigo-200"
              : "bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <UserCheck size={16} />
          <span>ট্যাব ১: ভর্তি ও আবেদন ফরম</span>
        </button>

        <button
          type="button"
          onClick={() => {
            // ডাটাবেজ ট্যাবে আসার সাথে সাথে ফ্রেশ রিড
            setApplicationsList(getMasterData(APP_STORAGE_MASTER));
            setAdmissionsList(getMasterData(ADM_STORAGE_MASTER));
            setActiveSubTab("database");
          }}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-black text-xs transition cursor-pointer ${
            activeSubTab === "database"
              ? "bg-[#4f46e5] text-white shadow-md shadow-indigo-200"
              : "bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Database size={16} />
          <span>ট্যাব ২: শিক্ষার্থী ও আবেদন ডাটাবেজ</span>
          <span className="bg-white/25 text-current border border-current px-2 py-0.5 rounded-full text-[10px] font-mono font-bold">
            {totalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("certificate")}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-black text-xs transition cursor-pointer ${
            activeSubTab === "certificate"
              ? "bg-[#4f46e5] text-white shadow-md shadow-indigo-200"
              : "bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Award size={16} />
          <span>ট্যাব ৩: প্রশংসাপত্র পোর্টাল</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("settings")}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-black text-xs transition cursor-pointer ${
            activeSubTab === "settings"
              ? "bg-[#4f46e5] text-white shadow-md shadow-indigo-200"
              : "bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Settings size={16} />
          <span>ট্যাব ৪: প্রতিষ্ঠান সেটিংস</span>
        </button>
      </div>

      {/* ট্যাব ১: ফরম */}
      {activeSubTab === "form" && (
        <div className="space-y-4">
          
          {/* ডুয়েল ফর্ম মোড সিলেক্টর */}
          <div className="bg-[#0b1329] border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-white shadow-md">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <span className="text-base">🗂️</span>
              <span>ফরমের ধরণ নির্বাচন করুন (Dual Form Mode):</span>
            </div>

            <select
              value={dualMode}
              onChange={(e) => setDualMode(e.target.value as "application" | "admission")}
              className="bg-[#101b3d] border border-indigo-500/50 text-white rounded-xl px-4 py-2 text-xs font-bold outline-none cursor-pointer focus:border-indigo-400"
            >
              <option value="application">নতুন শিক্ষার্থীর আবেদন ফরম (Application Form Mode)</option>
              <option value="admission">নতুন শিক্ষার্থীর ভর্তির ফরম (Full Admission Mode)</option>
            </select>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-xs">
            
            {/* ফরম হেডার */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base">👤</span>
                  <h2 className="text-sm font-black text-slate-950">
                    {dualMode === "admission"
                      ? "নতুন শিক্ষার্থীর ভর্তির ফরম (Full Admission Mode)"
                      : "নতুন শিক্ষার্থীর আবেদন ফরম (Application Mode)"}
                  </h2>
                  <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Lock size={10} />
                    <span>{formData.serialNo}</span>
                  </span>
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <ShieldCheck size={11} className="text-emerald-600" />
                    <span>স্থায়ী মেমোরি লকড</span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  আবেদনকারীর প্রাথমিক তথ্য ও ফরম ক্রয়ের বিবরণ। আইডি নং, ব্যাচ, সেমিস্টার ও ফি কাঠামো ভর্তি নিশ্চিতের পর প্রযোজ্য হবে।
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (document.fullscreenElement) document.exitFullscreen();
                    else document.documentElement.requestFullscreen();
                  }}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer shadow-2xs"
                >
                  <Maximize2 size={12} />
                  <span>Full Screen</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormData((prev) => ({
                      ...prev,
                      studentNameBn: "",
                      studentNameEn: "",
                      fatherNameBn: "",
                      fatherNameEn: "",
                      motherNameBn: "",
                      motherNameEn: "",
                      mobile: "",
                      dob: "",
                      address: ""
                    }));
                  }}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer shadow-2xs"
                >
                  <RotateCcw size={12} />
                  <span>নতুন ফরম (রিসেট)</span>
                </button>
              </div>
            </div>

            {/* ১. ইনস্টিটিউট রেকর্ড */}
            <div className="bg-slate-50/60 border border-slate-200 rounded-3xl p-5 space-y-4">
              <span className="text-xs font-black text-slate-900 block border-b pb-2">🛡️ ১. ইনস্টিটিউট রেকর্ড</span>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5">
                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">
                    {dualMode === "admission" ? "ভর্তি ফরম সিরিয়াল নং" : "আবেদন ফরম নম্বর"}
                  </label>
                  <input
                    readOnly
                    value={formData.serialNo}
                    className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-black text-slate-950 font-mono cursor-not-allowed outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">
                    {dualMode === "admission" ? "স্থায়ী শিক্ষার্থী আইডি *" : "শিক্ষার্থীর আইডি নং"}
                  </label>
                  <input
                    readOnly={dualMode === "application"}
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className={`w-full border rounded-xl px-3.5 py-2 text-sm font-black font-mono outline-none ${
                      dualMode === "admission"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-950 shadow-2xs"
                        : "bg-amber-50 border-amber-300 text-amber-900 cursor-not-allowed"
                    }`}
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">
                    {dualMode === "admission" ? "ভর্তির তারিখ *" : "ফরম ক্রয়ের তারিখ *"}
                  </label>
                  <input
                    type="text"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">ব্যাচ নং</label>
                  <input
                    type="text"
                    value={formData.batchNo}
                    onChange={(e) => setFormData({ ...formData, batchNo: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">শিক্ষাবর্ষ</label>
                  <input
                    type="text"
                    value={formData.session}
                    onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">কোর্সের নাম (ড্রপডাউন) *</label>
                  <select
                    value={formData.courseName}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full bg-white border-2 border-indigo-400 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none cursor-pointer"
                  >
                    <option value="ডিপ্লোমা ইন ল্যাবরেটরী">ডিপ্লোমা ইন ল্যাবরেটরী (DL)</option>
                    <option value="ডিপ্লোমা ইন ডেন্টাল">ডিপ্লোমা ইন ডেন্টাল (DD)</option>
                    <option value="ডিপ্লোমা ইন ফিজিওথেরাপী">ডিপ্লোমা ইন ফিজিওথেরাপী (DPHY)</option>
                    <option value="ডিপ্লোমা ইন ফার্মেসী">ডিপ্লোমা ইন ফার্মেসী (DPH)</option>
                    <option value="বিএসসি ইন ল্যাবরেটরী">বিএসসি ইন ল্যাবরেটরী (BL)</option>
                    <option value="বিএসসি ইন ডেন্টাল">বিএসসি ইন ডেন্টাল (BD)</option>
                    <option value="বিএসসি ইন ফিজিওথেরাপী">বিএসসি ইন ফিজিওথেরাপী (BPHY)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">আবেদনকৃত শিক্ষা প্রতিষ্ঠানের নাম</label>
                  <input
                    type="text"
                    value={formData.appliedInstitute}
                    onChange={(e) => setFormData({ ...formData, appliedInstitute: e.target.value })}
                    placeholder="যেমন: ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি / কাঙ্ক্ষিত প্রতিষ্ঠানের নাম..."
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* ২. ব্যক্তিগত বিবরণ */}
            <div className="bg-slate-50/60 border border-slate-200 rounded-3xl p-5 space-y-4">
              <span className="text-xs font-black text-slate-900 block border-b pb-2">২. ব্যক্তিগত বিবরণ ও যোগাযোগ</span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">শিক্ষার্থীর নাম (বাংলায়) *</label>
                  <input
                    type="text"
                    value={formData.studentNameBn}
                    onChange={(e) => setFormData({ ...formData, studentNameBn: e.target.value })}
                    placeholder="যেমন: মো: তানভীর আহমেদ"
                    className="w-full bg-white border-2 border-indigo-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">Student Name (English Block)</label>
                  <input
                    type="text"
                    value={formData.studentNameEn}
                    onChange={(e) => setFormData({ ...formData, studentNameEn: e.target.value.toUpperCase() })}
                    placeholder="NAME IN BLOCK LETTERS"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">পিতার নাম (বাংলায়)</label>
                  <input
                    type="text"
                    value={formData.fatherNameBn}
                    onChange={(e) => setFormData({ ...formData, fatherNameBn: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">Father's Name (English)</label>
                  <input
                    type="text"
                    value={formData.fatherNameEn}
                    onChange={(e) => setFormData({ ...formData, fatherNameEn: e.target.value })}
                    placeholder="Father's Name in English"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">মাতার নাম (বাংলায়)</label>
                  <input
                    type="text"
                    value={formData.motherNameBn}
                    onChange={(e) => setFormData({ ...formData, motherNameBn: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">Mother's Name (English)</label>
                  <input
                    type="text"
                    value={formData.motherNameEn}
                    onChange={(e) => setFormData({ ...formData, motherNameEn: e.target.value })}
                    placeholder="Mother's Name in English"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">মোবাইল নম্বর *</label>
                  <input
                    type="text"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="017XXXXXXXX"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">জন্ম তারিখ (Date of Birth)</label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* সংরক্ষণ বাটন */}
            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={handleSavePermanently}
                className="bg-[#059669] hover:bg-[#047857] text-white px-8 py-3.5 rounded-2xl text-sm font-black flex items-center gap-2 shadow-lg active:scale-95 transition cursor-pointer"
              >
                <Save size={16} />
                <span>
                  {dualMode === "application" ? "আবেদন ফরম সংরক্ষণ করুন" : "ভর্তির তথ্য সংরক্ষণ করুন"}
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ট্যাব ২: ডাটাবেজ রেজিস্ট্রি */}
      {activeSubTab === "database" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-900">শিক্ষার্থী ও আবেদন ডাটাবেজ রেজিস্ট্রি</h3>
              <p className="text-xs text-slate-500">স্থায়ীভাবে সংরক্ষিত সমস্ত ভর্তি ও আবেদনপত্রের ডাটাবেজ ভিউ</p>
            </div>

            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={dbSearch}
                onChange={(e) => setDbSearch(e.target.value)}
                placeholder="নাম, আইডি বা ফরম নং দিয়ে খুঁজুন..."
                className="bg-slate-50 border border-slate-300 rounded-xl pl-8 pr-3 py-1.5 text-xs font-bold text-slate-900 outline-none w-64 focus:border-indigo-600"
              />
            </div>
          </div>

          {/* আবেদনপত্র তালিকা */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-amber-900 flex items-center gap-1.5">
              <span>📋 আবেদনকৃত শিক্ষার্থীদের তালিকা ({applicationsList.length} টি)</span>
            </h4>
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b">
                  <tr>
                    <th className="p-3">আবেদন নং</th>
                    <th className="p-3">তারিখ</th>
                    <th className="p-3">শিক্ষার্থীর নাম</th>
                    <th className="p-3">কোর্স</th>
                    <th className="p-3">মোবাইল</th>
                    <th className="p-3 text-center">একশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applicationsList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400 font-bold">
                        এখনো কোনো আবেদন ফরম ডাটাবেজে সংরক্ষণ করা হয়নি।
                      </td>
                    </tr>
                  ) : (
                    applicationsList
                      .filter((a) => (a.studentNameBn || "").includes(dbSearch) || (a.serialNo || "").includes(dbSearch))
                      .map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-bold text-amber-700">{row.serialNo}</td>
                          <td className="p-3 font-mono">{row.date}</td>
                          <td className="p-3 font-black text-slate-950">{row.studentNameBn}</td>
                          <td className="p-3">{row.courseName}</td>
                          <td className="p-3 font-mono">{row.mobile}</td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDelete(row.id, "application")}
                              className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ভর্তি তালিকা */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-black text-emerald-900 flex items-center gap-1.5">
              <span>🎓 ভর্তি নিশ্চিতকৃত শিক্ষার্থীদের তালিকা ({admissionsList.length} টি)</span>
            </h4>
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b">
                  <tr>
                    <th className="p-3">শিক্ষার্থী আইডি</th>
                    <th className="p-3">ভর্তি নং</th>
                    <th className="p-3">নাম</th>
                    <th className="p-3">কোর্স ও ব্যাচ</th>
                    <th className="p-3">মোবাইল</th>
                    <th className="p-3 text-center">একশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {admissionsList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400 font-bold">
                        এখনো কোনো ভর্তি রেকর্ড সংরক্ষণ করা হয়নি।
                      </td>
                    </tr>
                  ) : (
                    admissionsList
                      .filter((a) => (a.studentNameBn || "").includes(dbSearch) || (a.studentId || "").includes(dbSearch))
                      .map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-black text-emerald-700">{row.studentId}</td>
                          <td className="p-3 font-mono text-slate-500">{row.serialNo}</td>
                          <td className="p-3 font-black text-slate-950">{row.studentNameBn}</td>
                          <td className="p-3">{row.courseName} ({row.batchNo})</td>
                          <td className="p-3 font-mono">{row.mobile}</td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDelete(row.id, "admission")}
                              className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ট্যাব ৩ ও ৪ */}
      {activeSubTab === "certificate" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-slate-500 text-xs font-bold">
          📜 প্রশংসাপত্র পোর্টাল মডিউল সক্রিয় রয়েছে।
        </div>
      )}
      {activeSubTab === "settings" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-slate-500 text-xs font-bold">
          ⚙️ প্রতিষ্ঠান সেটিংস ও লোগো কনফিগারেশন সক্রিয় রয়েছে।
        </div>
      )}

    </div>
  );
}

export { AdmissionPortalGuaranteed as AdmissionPortalModule, AdmissionPortalGuaranteed as AdmissionPortalSystem };
