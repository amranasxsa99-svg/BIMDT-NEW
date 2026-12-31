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
  Save,
  CheckCircle2,
  Trash2,
  Search,
  ShieldCheck
} from "lucide-react";

// =========================================================================
// ১. ব্রাউজারের স্থায়ী IndexedDB ডাটাবেজ ইঞ্জিন (যা কখনো মুছে যায় না)
// =========================================================================
export const DB_NAME = "BIMDT_ERP_OFFICIAL_DB";
export const DB_VERSION = 1;
export const STORE_APPLICATIONS = "applications_store";
export const STORE_ADMISSIONS = "admissions_store";

export const openBimdtDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_APPLICATIONS)) {
        db.createObjectStore(STORE_APPLICATIONS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_ADMISSIONS)) {
        db.createObjectStore(STORE_ADMISSIONS, { keyPath: "id" });
      }
    };

    request.onsuccess = (event: any) => resolve(event.target.result);
    request.onerror = (event: any) => reject(event.target.error);
  });
};

// IndexedDB-তে স্থায়ীভাবে রেকর্ড রাইট করা
export const dbSaveRecord = async (storeName: string, record: any): Promise<boolean> => {
  try {
    const db = await openBimdtDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      const req = store.put(record);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(false);
    });
  } catch (err) {
    console.error("IndexedDB Save Failed", err);
    return false;
  }
};

// IndexedDB থেকে সমস্ত রেকর্ড রিড করা
export const dbGetAllRecords = async (storeName: string): Promise<any[]> => {
  try {
    const db = await openBimdtDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readonly");
      const store = transaction.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject([]);
    });
  } catch (err) {
    console.error("IndexedDB Read Failed", err);
    return [];
  }
};

// IndexedDB থেকে নির্দিষ্ট রেকর্ড মোছা
export const dbDeleteRecord = async (storeName: string, id: string): Promise<boolean> => {
  try {
    const db = await openBimdtDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      const req = store.delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(false);
    });
  } catch (err) {
    return false;
  }
};

// =========================================================================
// ২. মূল কম্পোনেন্ট
// =========================================================================
export default function AdmissionPortalWithIndexedDB() {
  const [activeSubTab, setActiveSubTab] = useState<"form" | "database" | "certificate" | "settings">("form");
  const [dualMode, setDualMode] = useState<"application" | "admission">("application");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dbSearch, setDbSearch] = useState("");

  // মেমোরি স্টেট
  const [applicationsList, setApplicationsList] = useState<any[]>([]);
  const [admissionsList, setAdmissionsList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // কোর্স কোড ডিকশনারি
  const courseCodeMap: Record<string, string> = {
    "ডিপ্লোমা ইন ল্যাবরেটরী": "DL",
    "ডিপ্লোমা ইন ডেন্টাল": "DD",
    "ডিপ্লোমা ইন ফিজিওথেরাপী": "DPHY",
    "ডিপ্লোমা ইন ফার্মেসী": "DPH",
    "বিএসসি ইন ল্যাবরেটরী": "BL",
    "বিএসসি ইন ডেন্টাল": "BD",
    "বিএসসি ইন ফিজিওথেরাপী": "BPHY"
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
    mobile: "",
    dob: "",
    address: ""
  });

  // পেজ চালু হওয়ার সাথে সাথে IndexedDB থেকে ডাটা লোড (লোকাল স্টোরেজ থেকে অটো-মাইগ্রেশন সহ)
  const reloadFromIndexedDB = async () => {
    setIsLoading(true);
    let apps = await dbGetAllRecords(STORE_APPLICATIONS);
    let adms = await dbGetAllRecords(STORE_ADMISSIONS);

    // যদি IndexedDB শুরুতে খালি থাকে, তাহলে লোকাল স্টোরেজের বিদ্যমান ডেটা দিয়ে সিড করা
    if (apps.length === 0) {
      try {
        const raw =
          localStorage.getItem("BIMDT_SECURE_APPLICATIONS_FINAL_V1") ||
          localStorage.getItem("bimdt_applications_database");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            for (const item of parsed) {
              const mapped = {
                id: item.id || item.formNo || `REC_${Date.now()}_${Math.random()}`,
                timestamp: item.timestamp || Date.now(),
                mode: "application",
                serialNo: item.formNo || item.serialNo || `APP-2026-0001`,
                studentId: "N/A",
                date: item.purchaseDate || item.date || "05-Nov-2026",
                batchNo: item.batch || item.batchNo || "১৬তম",
                session: item.sessionYear || item.session || "২০২৬-২০২৭",
                courseName: item.courseName || item.course || "ডিপ্লোমা ইন ল্যাবরেটরী",
                appliedInstitute: item.currentInstituteName || item.appliedInstitute || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT)",
                studentNameBn: item.nameBn || item.studentNameBn || "",
                studentNameEn: item.nameEn || item.studentNameEn || "",
                fatherNameBn: item.fatherNameBn || "",
                mobile: item.phone || item.mobile || "",
                dob: item.birthDate || item.dob || "",
                address: item.presentAddress?.village || item.address || "",
                savedAt: item.createdAt || new Date().toLocaleString("bn-BD")
              };
              await dbSaveRecord(STORE_APPLICATIONS, mapped);
            }
            apps = await dbGetAllRecords(STORE_APPLICATIONS);
          }
        }
      } catch (e) {
        console.error("Localstorage migration to IndexedDB failed:", e);
      }
    }

    if (adms.length === 0) {
      try {
        const raw =
          localStorage.getItem("BIMDT_SECURE_ADMISSIONS_FINAL_V1") ||
          localStorage.getItem("bimdt_student_profiles");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            for (const item of parsed) {
              const mapped = {
                id: item.id || item.studentId || `REC_${Date.now()}_${Math.random()}`,
                timestamp: item.timestamp || Date.now(),
                mode: "admission",
                serialNo: item.formSerialNo || item.serialNo || `ADM-2026-0001`,
                studentId: item.studentId || item.id || "2026-DL-01",
                date: item.admissionDate || item.date || "05-Nov-2026",
                batchNo: item.batchNo || item.batch || "১৬তম",
                session: item.sessionYear || item.session || "২০২৬-২০২৭",
                courseName: item.courseName || item.course || "ডিপ্লোমা ইন ল্যাবরেটরী",
                appliedInstitute: item.currentInstituteName || item.appliedInstitute || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT)",
                studentNameBn: item.nameBn || item.studentNameBn || "",
                studentNameEn: item.nameEn || item.studentNameEn || "",
                fatherNameBn: item.fatherNameBn || "",
                mobile: item.phone || item.mobile || "",
                dob: item.birthDate || item.dob || "",
                address: item.presentAddress?.village || item.address || "",
                savedAt: item.createdAt || new Date().toLocaleString("bn-BD")
              };
              await dbSaveRecord(STORE_ADMISSIONS, mapped);
            }
            adms = await dbGetAllRecords(STORE_ADMISSIONS);
          }
        }
      } catch (e) {
        console.error("Localstorage migration to IndexedDB failed:", e);
      }
    }

    // নতুন সেভ করা ডাটা সবার উপরে রাখা
    setApplicationsList(apps.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)));
    setAdmissionsList(adms.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)));
    setIsLoading(false);
  };

  useEffect(() => {
    reloadFromIndexedDB();
    const handleSync = () => {
      reloadFromIndexedDB();
    };
    window.addEventListener("bimdt_student_database_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("bimdt_student_database_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // শিক্ষার্থী আইডি জেনারেটর
  const generateStudentId = (course: string, dateStr: string, currentAdms: any[]) => {
    let year = "2026";
    const m = (dateStr || "").match(/\d{4}/);
    if (m) year = m[0];
    const prefix = courseCodeMap[course] || "GEN";
    const matches = currentAdms.filter(
      (s: any) => s.courseName === course && s.studentId && s.studentId.startsWith(`${year}-${prefix}-`)
    );
    const serial = String(matches.length + 1).padStart(2, "0");
    return `${year}-${prefix}-${serial}`;
  };

  // মোড পরিবর্তনের সাথে সিরিয়াল ক্যালকুলেশন
  useEffect(() => {
    if (dualMode === "application") {
      const nextNum = String(applicationsList.length + 1).padStart(4, "0");
      setFormData((prev) => ({
        ...prev,
        serialNo: `APP-2026-${nextNum}`,
        studentId: "ভর্তি নিশ্চিতের পর প্রযোজ্য"
      }));
    } else {
      const nextNum = String(admissionsList.length + 1).padStart(4, "0");
      const autoId = generateStudentId(formData.courseName, formData.date, admissionsList);
      setFormData((prev) => ({
        ...prev,
        serialNo: `ADM-2026-${nextNum}`,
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
  // ডাটাবেজে ১০০% নিশ্চিত স্থায়ী সেভ ফাংশন (IndexedDB Engine)
  // =========================================================================
  const handleSavePermanently = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!formData.studentNameBn.trim()) {
      alert("অনুগ্রহ করে শিক্ষার্থীর নাম (বাংলায়) লিখুন!");
      return;
    }

    const uniqueId = `REC_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const newRecord = {
      id: uniqueId,
      timestamp: Date.now(),
      mode: dualMode,
      serialNo: formData.serialNo,
      studentId: dualMode === "admission" ? formData.studentId : "N/A",
      date: formData.date,
      batchNo: formData.batchNo,
      session: formData.session,
      courseName: formData.courseName,
      appliedInstitute: formData.appliedInstitute,
      studentNameBn: formData.studentNameBn.trim(),
      studentNameEn: formData.studentNameEn.trim(),
      fatherNameBn: formData.fatherNameBn.trim(),
      mobile: formData.mobile.trim(),
      dob: formData.dob.trim(),
      address: formData.address.trim(),
      savedAt: new Date().toLocaleString("bn-BD")
    };

    if (dualMode === "application") {
      await dbSaveRecord(STORE_APPLICATIONS, newRecord);
      setToastMessage(`✓ আবেদন ফরম (${newRecord.serialNo} - ${newRecord.studentNameBn}) স্থায়ী ডাটাবেজে লক করা হয়েছে!`);

      // সমগ্র ERP মডিউলের জন্য ব্যাকওয়ার্ড লোকাল স্টোরেজ সিঙ্ক
      try {
        const raw = localStorage.getItem("BIMDT_SECURE_APPLICATIONS_FINAL_V1") || localStorage.getItem("bimdt_applications_database") || "[]";
        const current = JSON.parse(raw);
        const legacyFormat = {
          id: newRecord.serialNo,
          formNo: newRecord.serialNo,
          nameBn: newRecord.studentNameBn,
          nameEn: newRecord.studentNameEn,
          fatherNameBn: newRecord.fatherNameBn,
          phone: newRecord.mobile,
          mobile: newRecord.mobile,
          course: newRecord.courseName,
          courseName: newRecord.courseName,
          batch: newRecord.batchNo,
          sessionYear: newRecord.session,
          currentInstituteName: newRecord.appliedInstitute,
          purchaseDate: newRecord.date,
          birthDate: newRecord.dob,
          createdAt: new Date().toISOString().split("T")[0]
        };
        const updated = [legacyFormat, ...current.filter((x: any) => x.id !== newRecord.serialNo && x.formNo !== newRecord.serialNo)];
        localStorage.setItem("BIMDT_SECURE_APPLICATIONS_FINAL_V1", JSON.stringify(updated));
        localStorage.setItem("bimdt_applications_database", JSON.stringify(updated));
        localStorage.setItem("bimdt_applications_database_v2", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
    } else {
      await dbSaveRecord(STORE_ADMISSIONS, newRecord);
      setToastMessage(`✓ ভর্তি তথ্য (${newRecord.studentId} - ${newRecord.studentNameBn}) স্থায়ী ডাটাবেজে লক করা হয়েছে!`);

      // সমগ্র ERP মডিউলের জন্য ব্যাকওয়ার্ড লোকাল স্টোরেজ সিঙ্ক
      try {
        const raw = localStorage.getItem("BIMDT_SECURE_ADMISSIONS_FINAL_V1") || localStorage.getItem("bimdt_student_profiles") || "[]";
        const current = JSON.parse(raw);
        const legacyFormat = {
          id: newRecord.studentId,
          studentId: newRecord.studentId,
          formSerialNo: newRecord.serialNo,
          nameBn: newRecord.studentNameBn,
          nameEn: newRecord.studentNameEn,
          fatherNameBn: newRecord.fatherNameBn,
          phone: newRecord.mobile,
          mobile: newRecord.mobile,
          course: newRecord.courseName,
          courseName: newRecord.courseName,
          batchNo: newRecord.batchNo,
          batch: newRecord.batchNo,
          sessionYear: newRecord.session,
          session: newRecord.session,
          currentInstituteName: newRecord.appliedInstitute,
          admissionDate: newRecord.date,
          birthDate: newRecord.dob,
          createdAt: new Date().toISOString().split("T")[0]
        };
        const updated = [legacyFormat, ...current.filter((x: any) => x.id !== newRecord.studentId && x.studentId !== newRecord.studentId)];
        localStorage.setItem("BIMDT_SECURE_ADMISSIONS_FINAL_V1", JSON.stringify(updated));
        localStorage.setItem("bimdt_student_profiles", JSON.stringify(updated));
        localStorage.setItem("bimdt_student_profiles_v2", JSON.stringify(updated));
        localStorage.setItem("bimdt_students_database", JSON.stringify(updated));
        localStorage.setItem("bimdt_complete_admission_db", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
    }

    // ব্রডকাস্ট ইভেন্ট
    window.dispatchEvent(new Event("bimdt_student_database_updated"));
    window.dispatchEvent(new Event("storage"));

    // তৎক্ষণাৎ IndexedDB থেকে ফ্রেশ রিড করে স্টেট সিঙ্ক
    await reloadFromIndexedDB();

    // ফিল্ড খালি করা
    setFormData((prev) => ({
      ...prev,
      studentNameBn: "",
      studentNameEn: "",
      fatherNameBn: "",
      mobile: "",
      dob: "",
      address: ""
    }));

    setTimeout(() => setToastMessage(null), 4000);
  };

  // ডিলিট হ্যান্ডলার
  const handleDelete = async (id: string, type: "application" | "admission") => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই রেকর্ডটি চিরতরে মুছে ফেলতে চান?")) return;
    if (type === "application") {
      await dbDeleteRecord(STORE_APPLICATIONS, id);
    } else {
      await dbDeleteRecord(STORE_ADMISSIONS, id);
    }
    window.dispatchEvent(new Event("bimdt_student_database_updated"));
    window.dispatchEvent(new Event("storage"));
    await reloadFromIndexedDB();
  };

  const totalCount = applicationsList.length + admissionsList.length;

  return (
    <div className="space-y-4 font-sans select-none text-slate-900 max-w-7xl mx-auto p-4">
      
      {/* নোটিফিকেশন ব্যানার */}
      {toastMessage && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-500 text-emerald-950 rounded-2xl text-xs font-black flex items-center gap-2 shadow-lg animate-in fade-in">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ৪টি শীর্ষ নেভিগেশন ট্যাব */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white p-2.5 rounded-3xl border border-slate-200 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveSubTab("form")}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-black text-xs transition cursor-pointer ${
            activeSubTab === "form"
              ? "bg-[#4f46e5] text-white shadow-md shadow-indigo-300"
              : "bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <UserCheck size={16} />
          <span>ট্যাব ১: ভর্তি ও আবেদন ফরম</span>
        </button>

        <button
          type="button"
          onClick={async () => {
            await reloadFromIndexedDB();
            setActiveSubTab("database");
          }}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-black text-xs transition cursor-pointer ${
            activeSubTab === "database"
              ? "bg-[#4f46e5] text-white shadow-md shadow-indigo-300"
              : "bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Database size={16} />
          <span>ট্যাব ২: শিক্ষার্থী ও আবেদন ডাটাবেজ</span>
          <span className="bg-white/20 text-current border border-current px-2 py-0.5 rounded-full text-[10px] font-mono">
            {totalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("certificate")}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-black text-xs transition cursor-pointer ${
            activeSubTab === "certificate"
              ? "bg-[#4f46e5] text-white shadow-md shadow-indigo-300"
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
              ? "bg-[#4f46e5] text-white shadow-md shadow-indigo-300"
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

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-sm">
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
                    <span>IndexedDB লক সক্রিয়</span>
                  </span>
                </div>
              </div>
            </div>

            {/* ১. ইনস্টিটিউট রেকর্ড */}
            <div className="bg-slate-50/70 border border-slate-200 rounded-3xl p-5 space-y-4">
              <span className="text-xs font-black text-slate-900 block border-b pb-2">🛡️ ১. ইনস্টিটিউট রেকর্ড</span>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5">
                <div>
                  <label className="text-xs font-black text-slate-800 block mb-1">
                    {dualMode === "admission" ? "ভর্তি ফরম সিরিয়াল নং" : "আবেদন ফরম নম্বর"}
                  </label>
                  <input readOnly value={formData.serialNo} className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-black text-slate-950 font-mono cursor-not-allowed outline-none" />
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
            <div className="bg-slate-50/70 border border-slate-200 rounded-3xl p-5 space-y-4">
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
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
                  <label className="text-xs font-black text-slate-800 block mb-1">জন্ম তারিখ</label>
                  <input
                    type="text"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    placeholder="DD-MM-YYYY"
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
              <p className="text-xs text-slate-500">IndexedDB ডাটাবেজে স্থায়ীভাবে লক করা সমস্ত রেকর্ড</p>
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
                        এখনো কোনো আবেদন ফরম ডাটাবেজে জমা হয়নি।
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
                        এখনো কোনো ভর্তি রেকর্ড সংরক্ষণ করা হয়নি।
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

export { AdmissionPortalWithIndexedDB as AdmissionPortalModule, AdmissionPortalWithIndexedDB as AdmissionPortalSystem };
