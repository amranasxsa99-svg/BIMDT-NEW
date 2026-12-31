import React, { useState, useEffect, useMemo } from "react";
import {
  Users,
  UserPlus,
  CreditCard,
  Printer,
  Trash2,
  BookOpen,
  Building2,
  Wallet,
  FileSpreadsheet,
  CheckCircle2,
  Plus,
  TrendingUp,
  TrendingDown,
  LayoutDashboard,
  Clock,
  BookMarked,
  GraduationCap,
  Boxes,
  Filter,
  Search,
  Edit3,
  Save,
  RotateCcw,
  X
} from "lucide-react";
import StoreInventoryModule from "./StoreInventoryModule";
import AccountsManagementModule from "./AccountsManagementModule";
import AccountsIncomeExpenseModule from "./AccountsIncomeExpenseModule";
import LeaveDisciplineModule from "./LeaveDisciplineModule";

export interface StudentRecord {
  id: string;
  nameBn: string;
  course: string;
  batch: string;
  session: string;
  admissionDate: string;
  phone: string;
  status?: string;
}

export default function CompleteBIMDTERPMaster() {
  // মূল সাইডবার স্টেট
  const [activeTab, setActiveTab] = useState<string>("students");
  // ভেতরের একাডেমিক সাব-সাইডবার স্টেট (ডিফল্ট শিক্ষার্থী ডাটাবেজ)
  const [activeSubTab, setActiveSubTab] = useState<string>("students");
  const [notification, setNotification] = useState<string>("");

  // ১. গ্লোবাল সেশন স্টেট (ডিফল্ট ২০২৬-২০২৭, ব্যবহারকারী যেকোনো সেশন টাইপ করতে পারবেন)
  const [globalSession, setGlobalSession] = useState<string>(() => {
    return localStorage.getItem("erp_active_global_session") || "2026-2027";
  });

  // শিক্ষাবর্ষ ফিল্টারের জন্য স্টেট
  const [filterSessionInput, setFilterSessionInput] = useState<string>("");

  // ব্রাউজারের পুরোনো ক্যাশ মেমোরি থেকে কারিকুলাম বা ফি কালেকশন থাকলে তা স্বয়ংক্রিয়ভাবে মুছে দেওয়া
  useEffect(() => {
    if (activeSubTab === "curriculum" || activeSubTab === "fees") {
      setActiveSubTab("students");
    }
  }, [activeSubTab]);

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // প্রতিষ্ঠান তথ্য
  const institution = {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
    nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
    emailWebsite: "info.bimdt@gmail.com | www.bimdt.edu.bd"
  };

  // শিক্ষার্থী তালিকা
  const [studentsList, setStudentsList] = useState<StudentRecord[]>(() => {
    try {
      const saved = localStorage.getItem("bimdt_students_db");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: any, idx: number) => ({
            id: s.id || s.rollNo || `STU-2026-${1001 + idx}`,
            nameBn: s.nameBn || s.name || "রাকিবুল হাসান",
            course: s.course || s.courseName || "ডিপ্লোমা ইন কম্পিউটার টেকনোলজি",
            batch: s.batch || s.batchNo || "১৬তম",
            session: s.session || "2025-2026",
            admissionDate: s.admissionDate || "2026-09-17",
            phone: s.phone || s.studentPhone || "01711223344",
            status: s.status || "নিয়মিত"
          }));
        }
      }
    } catch {
      // fallback
    }
    return [
      {
        id: "STU-2026-1001",
        nameBn: "রাকিবুল হাসান",
        course: "ডিপ্লোমা ইন কম্পিউটার টেকনোলজি",
        batch: "১৬তম",
        session: "2025-2026",
        admissionDate: "2026-09-17",
        phone: "01711223344",
        status: "নিয়মিত"
      },
      {
        id: "STU-2026-1002",
        nameBn: "মো: আরিফুল ইসলাম",
        course: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
        batch: "১৭তম",
        session: "2026-2027",
        admissionDate: "2026-09-18",
        phone: "01811223355",
        status: "নিয়মিত"
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("bimdt_students_db", JSON.stringify(studentsList));
  }, [studentsList]);

  // ফিল্টারকৃত শিক্ষার্থী তালিকা (ম্যানুয়াল সেশন সার্চ অনুযায়ী)
  const filteredStudents = useMemo(() => {
    return studentsList.filter((stu) => {
      const matchSession = filterSessionInput
        ? stu.session.toLowerCase().includes(filterSessionInput.trim().toLowerCase())
        : true;
      return matchSession;
    });
  }, [studentsList, filterSessionInput]);

  // ভর্তি ফরম / শিক্ষার্থী সম্পাদনা স্টেট
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [studentNameBn, setStudentNameBn] = useState<string>("");
  const [studentCourse, setStudentCourse] = useState<string>("ডিপ্লোমা ইন কম্পিউটার টেকনোলজি");
  const [studentBatch, setStudentBatch] = useState<string>("১৭তম");
  const [studentSession, setStudentSession] = useState<string>(() => {
    return localStorage.getItem("erp_active_global_session") || "2026-2027";
  });
  const [studentPhone, setStudentPhone] = useState<string>("");
  const [studentStatus, setStudentStatus] = useState<string>("নিয়মিত");
  const [studentAdmissionDate, setStudentAdmissionDate] = useState<string>("2026-09-19");

  // এডিট শুরু করার হ্যান্ডলার
  const handleStartEdit = (stu: StudentRecord) => {
    setEditingStudentId(stu.id);
    setStudentNameBn(stu.nameBn);
    setStudentCourse(stu.course);
    setStudentBatch(stu.batch);
    setStudentSession(stu.session);
    setStudentPhone(stu.phone);
    setStudentStatus(stu.status || "নিয়মিত");
    setStudentAdmissionDate(stu.admissionDate || "2026-09-19");
    setActiveSubTab("admission");
  };

  // ফর্ম রিসেট
  const handleResetForm = () => {
    setEditingStudentId(null);
    setStudentNameBn("");
    setStudentCourse("ডিপ্লোমা ইন কম্পিউটার টেকনোলজি");
    setStudentBatch("১৭তম");
    setStudentSession(globalSession || "2026-2027");
    setStudentPhone("");
    setStudentStatus("নিয়মিত");
    setStudentAdmissionDate("2026-09-19");
  };

  // ভর্তি / সম্পাদনা ফর্ম সাবমিট
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentNameBn.trim()) {
      alert("শিক্ষার্থীর নাম প্রদান করুন");
      return;
    }
    if (!studentSession.trim()) {
      alert("শিক্ষাবর্ষ / সেশন প্রদান করুন");
      return;
    }

    if (editingStudentId) {
      setStudentsList((prev) =>
        prev.map((s) =>
          s.id === editingStudentId
            ? {
                ...s,
                nameBn: studentNameBn,
                course: studentCourse,
                batch: studentBatch,
                session: studentSession,
                phone: studentPhone,
                status: studentStatus,
                admissionDate: studentAdmissionDate
              }
            : s
        )
      );
      setNotification(`শিক্ষার্থী "${studentNameBn}" এর তথ্য সফলভাবে আপডেট হয়েছে!`);
      handleResetForm();
      setActiveSubTab("students");
    } else {
      const yearPrefix = studentSession.split("-")[0]?.trim() || "2026";
      const newId = `STU-${yearPrefix}-${1001 + studentsList.length}`;
      const newStu: StudentRecord = {
        id: newId,
        nameBn: studentNameBn,
        course: studentCourse,
        batch: studentBatch,
        session: studentSession,
        phone: studentPhone,
        status: studentStatus,
        admissionDate: studentAdmissionDate
      };
      setStudentsList((prev) => [newStu, ...prev]);
      setNotification(`নতুন শিক্ষার্থী "${studentNameBn}" সফলভাবে ভর্তি করা হয়েছে! (আইডি: ${newId})`);
      handleResetForm();
      setActiveSubTab("students");
    }
    setTimeout(() => setNotification(""), 4000);
  };

  return (
    <div className="flex h-screen bg-slate-100 text-slate-800 font-sans overflow-hidden">
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* প্রধান সাইডবার */}
      <aside className="w-64 bg-[#0b0f19] text-slate-200 flex flex-col shrink-0 border-r border-slate-800 h-screen select-none">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-indigo-400 flex items-center gap-1.5">
            <LayoutDashboard size={16} /> BIMDT ইআরপি
          </h2>
          <p className="text-[10px] text-slate-400">একাডেমিক ও অর্থ প্রশাসন</p>
        </div>

        <nav className="p-3 space-y-1.5 flex-1 overflow-y-auto">
          <button
            onClick={() => {
              setActiveTab("students");
              setActiveSubTab("students");
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition ${
              activeTab === "students" ? "bg-indigo-600 text-white font-bold" : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Users size={15} /> <span>শিক্ষার্থী ডাটাবেজ</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("accounts");
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition ${
              activeTab === "accounts" ? "bg-indigo-600 text-white font-bold" : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <FileSpreadsheet size={15} /> <span>হিসাবরক্ষণ ও সমন্বিত আয়-ব্যয়</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("store_inventory");
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition ${
              activeTab === "store_inventory" ? "bg-indigo-600 text-white font-bold" : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Boxes size={15} /> <span>স্টোর ও ইনভেনটরি</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("leave");
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition ${
              activeTab === "leave" ? "bg-indigo-600 text-white font-bold" : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Clock size={15} /> <span>ছুটি ও শৃঙ্খলাভঙ্গ ব্যবস্থাপনা</span>
          </button>
        </nav>
      </aside>

      {/* মূল কার্যক্ষেত্র */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* শীর্ষ সার্বজনীন হেডারবার (ম্যানুয়াল সেশন ইনপুটসহ) */}
        <header className="bg-white border-b border-slate-200 px-6 py-2.5 flex justify-between items-center shrink-0">
          <div>
            <h1 className="text-sm font-bold text-slate-900">ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি</h1>
            <p className="text-[10px] text-slate-500">অফিসিয়াল ক্লাউড ইআরপি সিস্টেম</p>
          </div>

          {/* যে কোনো সেশন টাইপ করার গ্লোবাল বক্স */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 px-3 py-1 rounded-xl">
            <span className="text-[11px] font-bold text-slate-600">শিক্ষাবর্ষ / সেশন:</span>
            <input
              type="text"
              value={globalSession}
              onChange={(e) => {
                setGlobalSession(e.target.value);
                localStorage.setItem("erp_active_global_session", e.target.value);
              }}
              placeholder="যেমন: 2026-2027"
              className="w-24 bg-white border border-slate-300 px-2 py-0.5 rounded font-mono font-bold text-xs text-indigo-700 outline-none"
            />
          </div>
        </header>

        {/* কনটেন্ট এরিয়া */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* শিক্ষার্থী ডাটাবেজ ভিউ */}
          {activeTab === "students" && activeSubTab === "students" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Users size={16} className="text-indigo-600" /> শিক্ষার্থী ডাটাবেজ তালিকা
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    বর্তমান সক্রিয় সেশন: <strong className="text-indigo-700 font-mono">{globalSession}</strong>
                  </p>
                </div>

                {/* সেশন অনুযায়ী ফিল্টার করার ম্যানুয়াল সার্চ বক্স ও নতুন ভর্তি বাটন */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 px-3 py-1.5 rounded-xl">
                    <Filter size={13} className="text-slate-400" />
                    <span className="text-[11px] text-slate-500 font-bold">সেশন দিয়ে ফিল্টার:</span>
                    <input
                      type="text"
                      placeholder="সেশন লিখুন (যেমন: 2025-2026)"
                      value={filterSessionInput}
                      onChange={(e) => setFilterSessionInput(e.target.value)}
                      className="bg-white border border-slate-300 px-2 py-0.5 rounded outline-none w-36 font-mono text-xs"
                    />
                    {filterSessionInput && (
                      <button
                        onClick={() => setFilterSessionInput("")}
                        className="text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      handleResetForm();
                      setActiveSubTab("admission");
                    }}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                  >
                    <UserPlus size={14} /> <span>নতুন ভর্তি</span>
                  </button>
                </div>
              </div>

              {/* শিক্ষার্থী টেবিল */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border border-slate-200 rounded-xl overflow-hidden text-xs">
                  <thead className="bg-slate-50 border-b font-bold text-slate-600">
                    <tr>
                      <th className="p-3">আইডি ও নাম</th>
                      <th className="p-3">কোর্স ও ব্যাচ</th>
                      <th className="p-3">শিক্ষাবর্ষ / সেশন</th>
                      <th className="p-3">মোবাইল</th>
                      <th className="p-3 text-center">স্ট্যাটাস</th>
                      <th className="p-3 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((stu) => (
                      <tr key={stu.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <strong className="text-slate-900 block">{stu.nameBn}</strong>
                          <span className="text-[10px] text-slate-400 font-mono">{stu.id}</span>
                        </td>
                        <td className="p-3">
                          <span className="text-slate-800 font-medium">{stu.course}</span>
                          <span className="text-[10px] text-slate-500 block">{stu.batch} ব্যাচ</span>
                        </td>
                        <td className="p-3">
                          <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-2.5 py-0.5 rounded-md font-mono font-bold">
                            {stu.session}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-slate-600">{stu.phone}</td>
                        <td className="p-3 text-center">
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                            {stu.status || "নিয়মিত"}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => handleStartEdit(stu)}
                            className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer"
                            title="শিক্ষার্থীর তথ্য সম্পাদনা করুন"
                          >
                            <Edit3 size={12} /> <span>সম্পাদনা</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredStudents.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400">
                          এই সেশনের কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* নতুন ভর্তি ফরম ও শিক্ষার্থী সম্পাদনা ভিউ */}
          {activeTab === "students" && activeSubTab === "admission" && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-200 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <UserPlus className="text-indigo-600" size={20} />
                    <span>{editingStudentId ? "শিক্ষার্থী তথ্য সম্পাদনা (Edit Student)" : "নতুন শিক্ষার্থী ভর্তি ফরম (Admission Form)"}</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingStudentId
                      ? `আইডি: ${editingStudentId} এর একাডেমিক ও ব্যক্তিগত তথ্য সংশোধন করুন`
                      : "শিক্ষার্থীর সঠিক তথ্য প্রদান করে ডাটাবেজে অন্তর্ভুক্ত করুন"}
                  </p>
                </div>
                {editingStudentId && (
                  <span className="bg-amber-50 text-amber-700 border border-amber-200 text-xs px-3 py-1 rounded-full font-bold">
                    তথ্য সম্পাদনা মোড
                  </span>
                )}
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* শিক্ষার্থীর নাম */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      শিক্ষার্থীর নাম (বাংলায়) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: তানভীর হাসান বা রাকিবুল হাসান"
                      value={studentNameBn}
                      onChange={(e) => setStudentNameBn(e.target.value)}
                      className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none transition shadow-sm"
                    />
                  </div>

                  {/* কোর্সের নাম */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      কোর্স / টেকনোলজি নির্বাচন *
                    </label>
                    <select
                      value={studentCourse}
                      onChange={(e) => setStudentCourse(e.target.value)}
                      className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 outline-none transition shadow-sm"
                    >
                      <option value="ডিপ্লোমা ইন কম্পিউটার টেকনোলজি">ডিপ্লোমা ইন কম্পিউটার টেকনোলজি</option>
                      <option value="ডিপ্লোমা ইন ডেন্টাল টেকনোলজি">ডিপ্লোমা ইন ডেন্টাল টেকনোলজি</option>
                      <option value="ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)">ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)</option>
                      <option value="ডিপ্লোমা ইন ফার্মেসি টেকনোলজি">ডিপ্লোমা ইন ফার্মেসি টেকনোলজি</option>
                      <option value="ডিপ্লোমা ইন ফিজিওথেরাপী">ডিপ্লোমা ইন ফিজিওথেরাপী</option>
                      <option value="ডিপ্লোমা ইন নার্সিং সায়েন্স ও মিডওয়াইফারি">ডিপ্লোমা ইন নার্সিং সায়েন্স ও মিডওয়াইফারি</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* ব্যাচ নং */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      ব্যাচ নম্বর (Batch) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: ১৬তম বা ১৭তম"
                      value={studentBatch}
                      onChange={(e) => setStudentBatch(e.target.value)}
                      className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 outline-none transition shadow-sm"
                    />
                  </div>

                  {/* ভর্তি ফরম / শিক্ষার্থী সম্পাদনায় শিক্ষাবর্ষের ম্যানুয়াল ইনপুট বক্স */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      শিক্ষাবর্ষ / সেশন (Session) *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="যেমন: 2025-2026 বা 2026-2027"
                        value={studentSession}
                        onChange={(e) => setStudentSession(e.target.value)}
                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 outline-none transition shadow-sm"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400">যে কোনো অতীত বা ভবিষ্যৎ সেশন টাইপ করা যাবে</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* মোবাইল নম্বর */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      মোবাইল নম্বর
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: 01711223344"
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 outline-none transition shadow-sm"
                    />
                  </div>

                  {/* ভর্তির তারিখ */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      ভর্তির তারিখ
                    </label>
                    <input
                      type="date"
                      value={studentAdmissionDate}
                      onChange={(e) => setStudentAdmissionDate(e.target.value)}
                      className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none transition shadow-sm"
                    />
                  </div>

                  {/* স্ট্যাটাস */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">
                      শিক্ষার্থীর স্ট্যাটাস
                    </label>
                    <select
                      value={studentStatus}
                      onChange={(e) => setStudentStatus(e.target.value)}
                      className="w-full bg-white border border-slate-300 focus:border-indigo-600 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 outline-none transition shadow-sm"
                    >
                      <option value="নিয়মিত">নিয়মিত (Regular)</option>
                      <option value="অনিয়মিত">অনিয়মিত (Irregular)</option>
                      <option value="উত্তীর্ণ">উত্তীর্ণ (Completed)</option>
                      <option value="স্থগিত">স্থগিত (Hold)</option>
                    </select>
                  </div>
                </div>

                {/* বাটন গ্রুপ */}
                <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
                  <button
                    type="submit"
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow cursor-pointer"
                  >
                    <Save size={15} />
                    <span>{editingStudentId ? "তথ্য আপডেট করুন" : "ভর্তি সম্পন্ন করুন"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleResetForm();
                      setActiveSubTab("students");
                    }}
                    className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    <X size={15} /> <span>বাতিল</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* হিসাবরক্ষণ ও সমন্বিত আয়-ব্যয় মডিউল */}
          {activeTab === "accounts" && <AccountsIncomeExpenseModule />}

          {/* স্টোর ও ইনভেনটরি মডিউল */}
          {activeTab === "store_inventory" && <StoreInventoryModule />}

          {/* ছুটি ও শৃঙ্খলাভঙ্গ ব্যবস্থাপনা মডিউল */}
          {activeTab === "leave" && <LeaveDisciplineModule />}
        </main>
      </div>
    </div>
  );
}
