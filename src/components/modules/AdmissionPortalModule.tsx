import React, { useState, useEffect } from "react";
import {
  UserCheck,
  Database,
  Award,
  Settings,
  Lock,
  Plus,
  RotateCcw,
  Maximize2,
  Save,
  CheckCircle2,
  Trash2,
  Search
} from "lucide-react";

// সম্পূর্ণ সুরক্ষিত ও ইউনিক স্টোরেজ কি (Primary Secure Keys & Backwards Compatibility)
export const APP_STORAGE_KEY = "BIMDT_SECURE_APPLICATIONS_FINAL_V1";
export const ADM_STORAGE_KEY = "BIMDT_SECURE_ADMISSIONS_FINAL_V1";

// বিকল্প / কম্প্যাটিবিলিটি কি-সমূহ
const FALLBACK_APP_KEYS = [
  "BIMDT_PERMANENT_APPLICATIONS_V3",
  "bimdt_applications_database_v2",
  "bimdt_applications_database",
  "bimdt_student_applications"
];

const FALLBACK_ADM_KEYS = [
  "BIMDT_PERMANENT_ADMISSIONS_V3",
  "bimdt_student_profiles_v2",
  "bimdt_student_profiles",
  "bimdt_students_database",
  "bimdt_complete_admission_db",
  "bimdt_student_records",
  "admitted_students"
];

// ব্রাউজারের লোকাল স্টোরেজ থেকে নিরাপদ রিড ফাংশন
export const readSafeDB = (key: string): any[] => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }

    // ফলব্যাক কি চেক করা
    const fallbacks = key === APP_STORAGE_KEY ? FALLBACK_APP_KEYS : FALLBACK_ADM_KEYS;
    for (const fbKey of fallbacks) {
      const fbRaw = localStorage.getItem(fbKey);
      if (fbRaw) {
        const parsed = JSON.parse(fbRaw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    }
    return [];
  } catch (err) {
    console.error("Storage Read Error:", err);
    return [];
  }
};

// লোকাল স্টোরেজে নিরাপদ ও স্থায়ী রাইট ফাংশন (সমস্ত লিগ্যাসি কি-তে একযোগে সংরক্ষণ)
export const writeSafeDB = (key: string, data: any[]): boolean => {
  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem(key, serialized);

    // সিস্টেমের অন্যান্য মডিউল যাতে ইনস্ট্যান্ট ডাটা পায় সেজন্য ব্যাকওয়ার্ড কি সিঙ্ক
    const fallbacks = key === APP_STORAGE_KEY ? FALLBACK_APP_KEYS : FALLBACK_ADM_KEYS;
    fallbacks.forEach((fbKey) => {
      try {
        localStorage.setItem(fbKey, serialized);
      } catch {}
    });

    // ইভেন্ট ব্রডকাস্ট
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new Event("bimdt_student_database_updated"));
    return true;
  } catch (err) {
    console.error("Storage Write Error:", err);
    return false;
  }
};

export function AdmissionPortalSystem() {
  const [activeSubTab, setActiveSubTab] = useState<"form" | "database" | "certificate" | "settings">("form");
  const [dualMode, setDualMode] = useState<"application" | "admission">("application");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dbSearch, setDbSearch] = useState("");

  // ১. মেমোরি স্টেট (যা লোকাল স্টোরেজের সাথে ১০০% সিঙ্ক থাকবে)
  const [applicationsList, setApplicationsList] = useState<any[]>(() => readSafeDB(APP_STORAGE_KEY));
  const [admissionsList, setAdmissionsList] = useState<any[]>(() => readSafeDB(ADM_STORAGE_KEY));

  // রিয়েল-টাইম ডাটাবেজ সিঙ্ক লিসেনার (অন্যান্য ট্যাব বা মডিউলে পরিবর্তন হলে অটো-আপডেট)
  useEffect(() => {
    const handleSync = () => {
      setApplicationsList(readSafeDB(APP_STORAGE_KEY));
      setAdmissionsList(readSafeDB(ADM_STORAGE_KEY));
    };

    window.addEventListener("bimdt_student_database_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("bimdt_student_database_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // কোর্স কোড প্রিফিক্স ডিকশনারি
  const courseCodeMap: Record<string, string> = {
    "ডিপ্লোমা ইন ল্যাবরেটরী": "DL",
    "ডিপ্লোমা ইন ডেন্টাল": "DD",
    "ডিপ্লোমা ইন ফিজিওথেরাপী": "DPHY",
    "ডিপ্লোমা ইন ফার্মেসী": "DPH",
    "বিএসসি ইন ল্যাবরেটরী": "BL",
    "বিএসসি ইন ডেন্টাল": "BD",
    "বিএসসি ইন ফিজিওথেরাপী": "BPHY"
  };

  // স্মার্ট শিক্ষার্থী আইডি জেনারেটর (কোর্স ও সালের ওপর ভিত্তি করে)
  const generateStudentId = (course: string, dateStr: string, currentList: any[]) => {
    let year = "2026";
    const yearMatch = (dateStr || "").match(/\d{4}/);
    if (yearMatch) year = yearMatch[0];

    const coursePrefix = courseCodeMap[course] || "GEN";
    const existingMatches = currentList.filter(
      (s: any) =>
        (s.courseName === course || s.course === course) &&
        s.studentId &&
        s.studentId.startsWith(`${year}-${coursePrefix}-`)
    );
    const nextSerial = String(existingMatches.length + 1).padStart(2, "0");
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
    mobile: "",
    dob: "",
    address: ""
  });

  // সিরিয়াল নম্বর ও অটো আইডি লাইভ ক্যালকুলেশন
  useEffect(() => {
    if (dualMode === "application") {
      const currentApps = readSafeDB(APP_STORAGE_KEY);
      let maxApp = currentApps.length;
      currentApps.forEach((a: any) => {
        const match = (a.serialNo || a.formNo || a.id || "").match(/APP-2026-(\d+)/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxApp) maxApp = num;
        }
      });
      const nextNum = String(maxApp + 1).padStart(4, "0");
      setFormData((prev) => ({
        ...prev,
        serialNo: `APP-2026-${nextNum}`,
        studentId: "ভর্তি নিশ্চিতের পর প্রযোজ্য"
      }));
    } else {
      const currentAdms = readSafeDB(ADM_STORAGE_KEY);
      let maxAdm = currentAdms.length;
      currentAdms.forEach((s: any) => {
        const match = (s.serialNo || s.formSerialNo || s.formNo || "").match(/ADM-2026-(\d+)/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxAdm) maxAdm = num;
        }
      });
      const nextNum = String(maxAdm + 1).padStart(4, "0");
      const autoId = generateStudentId(formData.courseName, formData.date, currentAdms);
      setFormData((prev) => ({
        ...prev,
        serialNo: `ADM-2026-${nextNum}`,
        studentId: autoId
      }));
    }
  }, [dualMode, applicationsList.length, admissionsList.length, formData.courseName, formData.date]);

  // কোর্স পরিবর্তন হ্যান্ডলার
  const handleCourseChange = (course: string) => {
    let nextId = formData.studentId;
    if (dualMode === "admission") {
      nextId = generateStudentId(course, formData.date, readSafeDB(ADM_STORAGE_KEY));
    }
    setFormData((prev) => ({
      ...prev,
      courseName: course,
      studentId: nextId
    }));
  };

  // =========================================================================
  // স্থায়ী সংরক্ষণ ফাংশন (ডাটা আর কখনোই নিজে থেকে মুছবে না)
  // =========================================================================
  const handleSaveRecord = (e?: React.MouseEvent<HTMLButtonElement> | React.FormEvent) => {
    // যেকোনো প্রকার ব্রাউজার রিলোড/রিফ্রেশ ব্লক করা
    if (e) {
      if ("preventDefault" in e && typeof e.preventDefault === "function") {
        e.preventDefault();
      }
      if ("stopPropagation" in e && typeof e.stopPropagation === "function") {
        e.stopPropagation();
      }
    }

    if (!formData.studentNameBn.trim()) {
      setToastMessage("⚠️ অনুগ্রহ করে শিক্ষার্থীর নাম (বাংলায়) প্রদান করুন!");
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }

    const uniqueId = `rec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newRecord = {
      id: uniqueId,
      mode: dualMode,
      serialNo: formData.serialNo,
      formNo: formData.serialNo,
      formSerialNo: formData.serialNo,
      studentId: dualMode === "admission" ? formData.studentId : "N/A",
      date: formData.date,
      admissionDate: formData.date,
      purchaseDate: formData.date,
      batchNo: formData.batchNo,
      batch: formData.batchNo,
      session: formData.session,
      sessionYear: formData.session,
      courseName: formData.courseName,
      course: formData.courseName,
      appliedInstitute: formData.appliedInstitute,
      currentInstituteName: formData.appliedInstitute,
      studentNameBn: formData.studentNameBn.trim(),
      nameBn: formData.studentNameBn.trim(),
      nameBangla: formData.studentNameBn.trim(),
      studentNameEn: formData.studentNameEn.trim(),
      nameEn: formData.studentNameEn.trim(),
      fatherNameBn: formData.fatherNameBn.trim(),
      mobile: formData.mobile.trim(),
      phone: formData.mobile.trim(),
      dob: formData.dob.trim(),
      birthDate: formData.dob.trim(),
      address: formData.address.trim(),
      savedAt: new Date().toLocaleString("bn-BD"),
      createdAt: new Date().toISOString().split("T")[0]
    };

    if (dualMode === "application") {
      // লোকাল স্টোরেজ থেকে ফ্রেশ ডাটা আনা এবং নতুন ডাটা উপরে যোগ করা
      const currentApps = readSafeDB(APP_STORAGE_KEY);
      const updated = [
        newRecord,
        ...currentApps.filter((item: any) => item.serialNo !== newRecord.serialNo && item.id !== newRecord.id)
      ];
      writeSafeDB(APP_STORAGE_KEY, updated);
      setApplicationsList(updated);
      setToastMessage(`✓ আবেদন ফরম [${newRecord.serialNo} - ${newRecord.studentNameBn}] স্থায়ীভাবে সংরক্ষিত হয়েছে!`);
    } else {
      const currentAdms = readSafeDB(ADM_STORAGE_KEY);
      const updated = [
        newRecord,
        ...currentAdms.filter((item: any) => item.studentId !== newRecord.studentId && item.id !== newRecord.id)
      ];
      writeSafeDB(ADM_STORAGE_KEY, updated);
      setAdmissionsList(updated);
      setToastMessage(`✓ শিক্ষার্থীর ভর্তির তথ্য [আইডি: ${newRecord.studentId} - ${newRecord.studentNameBn}] স্থায়ীভাবে সংরক্ষিত হয়েছে!`);
    }

    // ইনপুট ফিল্ড ক্লিয়ার (সিরিয়াল পরবর্তী ধাপে যাবে)
    setFormData((prev) => ({
      ...prev,
      studentNameBn: "",
      studentNameEn: "",
      fatherNameBn: "",
      mobile: "",
      dob: "",
      address: ""
    }));

    setTimeout(() => setToastMessage(null), 3500);
  };

  // ম্যানুয়াল ডিলিট হ্যান্ডলার
  const handleDeleteRecord = (id: string, type: "application" | "admission") => {
    if (type === "application") {
      const updated = applicationsList.filter((item) => item.id !== id && item.serialNo !== id);
      writeSafeDB(APP_STORAGE_KEY, updated);
      setApplicationsList(updated);
    } else {
      const updated = admissionsList.filter((item) => item.id !== id && item.studentId !== id);
      writeSafeDB(ADM_STORAGE_KEY, updated);
      setAdmissionsList(updated);
    }
    setToastMessage("রেকর্ডটি সফলভাবে মুছে ফেলা হয়েছে।");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const totalDatabaseCount = applicationsList.length + admissionsList.length;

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
            // ট্যাবে প্রবেশের সাথে সাথে রিফ্রেশ ডাটা রিলোড
            setApplicationsList(readSafeDB(APP_STORAGE_KEY));
            setAdmissionsList(readSafeDB(ADM_STORAGE_KEY));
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
            {totalDatabaseCount}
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

      {/* =========================================================================
          ট্যাব ১: ভর্তি ও আবেদন ফরম
      ========================================================================= */}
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
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-xs font-black text-slate-900 block">
                  🛡️ ১. ইনস্টিটিউট রেকর্ড
                </span>
                <button
                  type="button"
                  className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 border border-indigo-200 font-bold px-3 py-1 rounded-lg text-xs flex items-center gap-1"
                >
                  <Plus size={12} />
                  <span>+ নতুন তথ্য ঘর যোগ করুন</span>
                </button>
              </div>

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
              <span className="text-xs font-black text-slate-900 block border-b pb-2">
                ২. ব্যক্তিগত বিবরণ ও যোগাযোগ
              </span>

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
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none focus:border-indigo-600"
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

            {/* ✅ সেভ একশন বাটন (form ট্যাগের বাইরে স্বাধীন বোতাম হিসেবে কাজ করবে) */}
            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={handleSaveRecord}
                className="bg-[#059669] hover:bg-[#047857] text-white px-8 py-3.5 rounded-2xl text-sm font-black flex items-center gap-2 shadow-lg shadow-emerald-950/20 active:scale-95 transition cursor-pointer"
              >
                <Save size={16} />
                <span>
                  {dualMode === "application"
                    ? "আবেদন ফরম সংরক্ষণ করুন"
                    : "ভর্তির তথ্য সংরক্ষণ করুন"}
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          ট্যাব ২: শিক্ষার্থী ও আবেদন ডাটাবেজ (যেখানে ডাটা স্থায়ীভাবে দৃশ্যমান থাকবে)
      ========================================================================= */}
      {activeSubTab === "database" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-900">শিক্ষার্থী ও আবেদন ডাটাবেজ রেজিস্ট্রি</h3>
              <p className="text-xs text-slate-500">সংরক্ষণকৃত সমস্ত ভর্তি ও আবেদনপত্রের স্থায়ী ডাটাবেজ ভিউ</p>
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
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                <span>📋 আবেদনকৃত শিক্ষার্থীদের তালিকা ({applicationsList.length} টি)</span>
              </h4>
              <span className="text-[10px] bg-amber-100 text-amber-950 px-2 py-0.5 rounded font-bold">স্থায়ী মেমোরি সুরক্ষিত</span>
            </div>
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
                      .filter((a) => (a.studentNameBn || a.nameBn || "").includes(dbSearch) || (a.serialNo || a.formNo || "").includes(dbSearch))
                      .map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-bold text-amber-700">{row.serialNo || row.formNo}</td>
                          <td className="p-3 font-mono">{row.date || row.purchaseDate}</td>
                          <td className="p-3 font-black text-slate-950">{row.studentNameBn || row.nameBn}</td>
                          <td className="p-3">{row.courseName || row.course}</td>
                          <td className="p-3 font-mono">{row.mobile || row.phone}</td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteRecord(row.id, "application")}
                              className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition cursor-pointer"
                              title="মুছে ফেলুন"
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

          {/* ভর্তি সম্পন্ন শিক্ষার্থীদের তালিকা */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-emerald-900 flex items-center gap-1.5">
                <span>🎓 ভর্তি নিশ্চিতকৃত শিক্ষার্থীদের তালিকা ({admissionsList.length} টি)</span>
              </h4>
              <span className="text-[10px] bg-emerald-100 text-emerald-950 px-2 py-0.5 rounded font-bold">স্থায়ী মেমোরি সুরক্ষিত</span>
            </div>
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
                        এখনো কোনো শিক্ষার্থী ভর্তির রেকর্ড সংরক্ষণ করা হয়নি।
                      </td>
                    </tr>
                  ) : (
                    admissionsList
                      .filter((a) => (a.studentNameBn || a.nameBn || "").includes(dbSearch) || (a.studentId || "").includes(dbSearch))
                      .map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-black text-emerald-700">{row.studentId}</td>
                          <td className="p-3 font-mono text-slate-500">{row.serialNo || row.formSerialNo}</td>
                          <td className="p-3 font-black text-slate-950">{row.studentNameBn || row.nameBn}</td>
                          <td className="p-3">{row.courseName || row.course} ({row.batchNo || row.batch})</td>
                          <td className="p-3 font-mono">{row.mobile || row.phone}</td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteRecord(row.id, "admission")}
                              className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition cursor-pointer"
                              title="মুছে ফেলুন"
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

      {/* প্রশংসাপত্র ও সেটিংস ট্যাব */}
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

import AdmissionPortalWithIndexedDB, {
  openBimdtDB,
  dbSaveRecord,
  dbGetAllRecords,
  dbDeleteRecord,
  STORE_APPLICATIONS,
  STORE_ADMISSIONS,
  DB_NAME
} from "./AdmissionPortalWithIndexedDB";

import AdmissionPortalGuaranteed, {
  APP_STORAGE_MASTER,
  ADM_STORAGE_MASTER,
  getMasterData,
  setMasterData
} from "./AdmissionPortalGuaranteed";

export {
  AdmissionPortalGuaranteed,
  AdmissionPortalGuaranteed as AdmissionPortalModule,
  AdmissionPortalWithIndexedDB,
  openBimdtDB,
  dbSaveRecord,
  dbGetAllRecords,
  dbDeleteRecord,
  STORE_APPLICATIONS,
  STORE_ADMISSIONS,
  DB_NAME,
  APP_STORAGE_MASTER,
  ADM_STORAGE_MASTER,
  getMasterData,
  setMasterData
};

export default AdmissionPortalGuaranteed;
