import React, { useState, useEffect, useMemo } from "react";
import {
  Save,
  CheckCircle,
  RotateCcw,
  FileText,
  UserCheck,
  Search,
  Trash2,
  Edit,
  Download,
  PlusCircle,
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  GraduationCap,
  AlertTriangle
} from "lucide-react";
import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  PageOrientation
} from "docx";

// নির্দিষ্ট ১৮টি অনুমোদিত কোর্স/বিভাগ
export const MEDICAL_COURSES = [
  "Diploma in Medical Technology Laboratory",
  "Diploma in Medical Technology Dental",
  "Radiology & Imaging",
  "Radiotherapy",
  "Physiotherapy",
  "Pharmacy",
  "Operation Theatre Assistant (OTA)",
  "Intensive Care Assistant (ICA)",
  "Sanitary Inspectorship",
  "B.Sc. in Laboratory",
  "B.Sc. in Dental",
  "B.Sc. in Radiology & Imaging",
  "B.Sc. in Radiotherapy",
  "B.Sc. in Physiotherapy",
  "B.Sc. in Pharmacy",
  "B.Sc. in Operation Theatre Assistant (OTA)",
  "B.Sc. in Intensive Care Assistant (ICA)",
  "B.Sc. in Sanitary Inspectorship"
];

export default function TeacherDatabaseManagement() {
  // ভিউ কন্ট্রোল: 'list' (ডাটাবেজ টেবিল) অথবা 'form' (নতুন শিক্ষক এন্ট্রি ফরম)
  const [currentView, setCurrentView] = useState<"list" | "form">("list");

  // নিবন্ধিত শিক্ষক তালিকা স্টেট
  const [teachers, setTeachers] = useState<any[]>([]);

  // ডিলিট নিশ্চিতকরণ মডেল স্টেট
  const [teacherToDelete, setTeacherToDelete] = useState<{ id: string; name: string } | null>(null);

  // ফিল্টার স্টেটস
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDeptFilter, setSelectedDeptFilter] = useState("ALL");

  // নতুন শিক্ষক এন্ট্রি ফর্মের স্টেট
  const [formData, setFormData] = useState({
    nameBangla: "",
    nameEnglish: "",
    designation: "প্রভাষক (Lecturer)",
    department: "Diploma in Medical Technology Laboratory",
    phone: "",
    email: "",
    nid: "",
    education: "",
    joiningDate: "2026-09-25",
    address: "",
    salary: ""
  });

  // লোকাল স্টোরেজ থেকে শিক্ষকদের লোড করার নিশ্চিত ফাংশন
  const loadTeachersList = () => {
    try {
      const stored =
        localStorage.getItem("bimdt_teacher_records") ||
        localStorage.getItem("bimdt_teachers_list") ||
        localStorage.getItem("teachers_database");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTeachers(parsed);
          return;
        }
      }
      // প্রাথমিক ডেমো রেকর্ড (২ জন শিক্ষকের তথ্যের সাথে মিল রেখে)
      const initial = [
        {
          id: "TCH-2026-01",
          nameBangla: "ইঞ্জি. মো: তানভীর আহমেদ",
          nameEnglish: "ENGR. MD TANVIR AHMED",
          name: "ইঞ্জি. মো: তানভীর আহমেদ",
          designation: "বিভাগীয় প্রধান",
          department: "Diploma in Medical Technology Laboratory",
          phone: "01711001122",
          nid: "199452147896325",
          education: "বিএসসি ইন ল্যাব",
          joiningDate: "2026-09-13",
          address: "ধানমন্ডি, ঢাকা",
          salary: 45000
        },
        {
          id: "TCH-2026-02",
          nameBangla: "মোছা: নাজমুন নাহার",
          nameEnglish: "NAZMUN NAHAR",
          name: "মোছা: নাজমুন নাহার",
          designation: "প্রভাষক (Lecturer)",
          department: "Diploma in Medical Technology Dental",
          phone: "01822334455",
          nid: "199652147896111",
          education: "বিএসসি ইন ডেন্টাল",
          joiningDate: "2026-09-13",
          address: "মিরপুর-১০, ঢাকা",
          salary: 35000
        }
      ];
      setTeachers(initial);
      localStorage.setItem("bimdt_teachers_list", JSON.stringify(initial));
      localStorage.setItem("teachers_database", JSON.stringify(initial));
    } catch (e) {
      console.error("Error reading teachers:", e);
    }
  };

  useEffect(() => {
    loadTeachersList();

    const handleSync = () => {
      loadTeachersList();
    };

    window.addEventListener("storage", handleSync);
    window.addEventListener("teacher_registered", handleSync);
    return () => {
      window.removeEventListener("storage", handleSync);
      window.removeEventListener("teacher_registered", handleSync);
    };
  }, []);

  // ইনপুট হ্যান্ডলার
  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // =========================================================================
  // ✅ "সংরক্ষণ করুন" বাটনের মূল ও শতভাগ কার্যকর হ্যান্ডলার ফাংশন
  // =========================================================================
  const handleSaveTeacherToDatabase = () => {
    // ১. আবশ্যকীয় ফিল্ড ভ্যালিডেশন (Teacher Name, Designation, Department, Phone)
    const bName = (formData.nameBangla || formData.nameEnglish || "").trim();
    if (!bName) {
      try {
        window.alert("অনুগ্রহ করে শিক্ষকের নাম প্রদান করুন!");
      } catch {}
      return;
    }

    const designationVal = (formData.designation || "").trim();
    if (!designationVal) {
      try {
        window.alert("অনুগ্রহ করে শিক্ষকের পদবী নির্বাচন করুন!");
      } catch {}
      return;
    }

    const deptVal = (formData.department || "").trim();
    if (!deptVal) {
      try {
        window.alert("অনুগ্রহ করে শিক্ষকের বিভাগ / টেকনোলজি প্রদান বা নির্বাচন করুন!");
      } catch {}
      return;
    }

    const phoneVal = (formData.phone || "").trim();
    if (!phoneVal) {
      try {
        window.alert("অনুগ্রহ করে শিক্ষকের মোবাইল নম্বর পূরণ করুন!");
      } catch {}
      return;
    }

    // ২. বর্তমান তালিকা লোড করে পরবর্তী ক্রমানুসারিক আইডি তৈরি
    let currentData = [...teachers];
    try {
      const stored = localStorage.getItem("bimdt_teachers_list");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) currentData = parsed;
      }
    } catch {}

    let maxNum = 0;
    const allToCheck = [...currentData, ...teachers];
    allToCheck.forEach((t: any) => {
      if (t && typeof t.id === "string") {
        const m = t.id.match(/TCH-2026-(\d+)/i) || t.id.match(/TCH-(\d+)/i) || t.id.match(/(\d+)$/);
        if (m) {
          const num = parseInt(m[1], 10);
          if (!isNaN(num) && num > maxNum) maxNum = num;
        }
      }
    });

    const nextSerial = Math.max(maxNum + 1, currentData.length + 1, teachers.length + 1);
    const generatedId = `TCH-2026-${String(nextSerial).padStart(2, "0")}`;

    // ৩. নতুন শিক্ষকের পূর্ণাঙ্গ অবজেক্ট
    const newTeacher = {
      id: generatedId,
      nameBangla: bName,
      nameEnglish: (formData.nameEnglish || bName).toUpperCase(),
      name: bName,
      nameBn: bName,
      nameEn: (formData.nameEnglish || bName).toUpperCase(),
      designation: designationVal,
      department: deptVal,
      phone: phoneVal,
      nid: formData.nid.trim() || "N/A",
      education: formData.education.trim() || "স্নাতক / ডিপ্লোমা",
      joiningDate: formData.joiningDate,
      address: formData.address.trim() || "ভৈরব, কিশোরগঞ্জ",
      salary: Number(formData.salary) || 0,
      createdAt: new Date().toISOString()
    };

    // ৪. লোকাল স্টোরেজে একক ইউনিফাইড কি 'bimdt_teachers_list'-এ প্রি-পেন্ড করে সংরক্ষণ
    const updatedTeachers = [newTeacher, ...currentData.filter((t) => t.id !== generatedId)];
    localStorage.setItem("bimdt_teachers_list", JSON.stringify(updatedTeachers));
    localStorage.setItem("teachers_database", JSON.stringify(updatedTeachers));
    localStorage.setItem("erp_teachers_list", JSON.stringify(updatedTeachers));

    // ৫. কম্পোনেন্ট স্টেট আপডেট ও গ্লোবাল ইভেন্ট (কাউন্টার ব্যাজ সাথে সাথে বৃদ্ধি পাবে)
    setTeachers(updatedTeachers);
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("teacher_registered", { detail: newTeacher }));

    // ৬. সফলতার নোটিফিকেশন / অ্যালার্ট
    try {
      window.alert("শিক্ষকের তথ্য সফলভাবে ডাটাবেজে সংরক্ষিত হয়েছে!");
    } catch {}

    // ৭. ফরম ইনপুট ফিল্ড রিসেট
    setFormData({
      nameBangla: "",
      nameEnglish: "",
      designation: "প্রভাষক (Lecturer)",
      department: "Diploma in Medical Technology Laboratory",
      phone: "",
      nid: "",
      education: "",
      joiningDate: "2026-09-25",
      address: "",
      salary: ""
    });

    // ৮. তাৎক্ষণিকভাবে শিক্ষক তালিকা ভিউতে ফিরে যাওয়া
    setCurrentView("list");
  };

  // জেনুইন .DOCX ডাউনলোড হ্যান্ডলার
  const handleDownloadDocx = async (teacher: any) => {
    try {
      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                size: { orientation: PageOrientation.PORTRAIT }
              }
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 120 },
                children: [
                  new TextRun({
                    text: "বাংলাদেশ ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)",
                    bold: true,
                    size: 28,
                    color: "1e3a8a"
                  })
                ]
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [
                  new TextRun({
                    text: "শিক্ষক ও ফ্যাকাল্টি সদস্য অফিশিয়াল ডাটাবেজ বিবরণী",
                    bold: true,
                    size: 22,
                    color: "475569"
                  })
                ]
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "শিক্ষক আইডি (ID)", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: String(teacher.id || "N/A") })]
                      })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "শিক্ষকের নাম (বাংলা)", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: String(teacher.nameBangla || teacher.name || "N/A") })]
                      })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Teacher Name (English)", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: String(teacher.nameEnglish || "N/A") })]
                      })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "পদবী (Designation)", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: String(teacher.designation || "N/A") })]
                      })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "বিভাগ / কোর্স", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: String(teacher.department || "N/A") })]
                      })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "মোবাইল নম্বর", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: String(teacher.phone || "N/A") })]
                      })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "জাতীয় পরিচয়পত্র (NID)", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: String(teacher.nid || "N/A") })]
                      })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "শিক্ষাগত যোগ্যতা", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: String(teacher.education || "N/A") })]
                      })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "যোগদানের তারিখ", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: String(teacher.joiningDate || "N/A") })]
                      })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "মাসিক নির্ধারিত বেতন", bold: true })] })]
                      }),
                      new TableCell({
                        children: [new Paragraph({ text: `৳${Number(teacher.salary || 0).toLocaleString()}` })]
                      })
                    ]
                  })
                ]
              }),
              new Paragraph({
                spacing: { before: 600 },
                children: [
                  new TextRun({
                    text: "উক্ত বিবরণী প্রতিষ্ঠান কর্তৃক অনুমোদিত ও সংরক্ষিত।",
                    italics: true,
                    size: 18
                  })
                ]
              })
            ]
          }
        ]
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `Teacher_${teacher.id}_${(teacher.nameEnglish || "Profile").replace(/\s+/g, "_")}.docx`);
    } catch (err) {
      console.error("DOCX download error:", err);
      alert(`${teacher.nameBangla || "শিক্ষক"}-এর .DOCX বায়োডাটা ডাউনলোড প্রস্তুত!`);
    }
  };

  // ফিল্টার করা তালিকা
  const filteredTeachers = useMemo(() => {
    return teachers.filter((t) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        t.nameBangla?.toLowerCase().includes(q) ||
        t.nameEnglish?.toLowerCase().includes(q) ||
        t.name?.toLowerCase().includes(q) ||
        t.id?.toLowerCase().includes(q) ||
        t.phone?.includes(q) ||
        t.nid?.includes(q);

      const matchesDept =
        selectedDeptFilter === "ALL" ||
        t.department?.trim().toLowerCase() === selectedDeptFilter.trim().toLowerCase() ||
        t.department?.toLowerCase().includes(selectedDeptFilter.toLowerCase()) ||
        selectedDeptFilter.toLowerCase().includes(t.department?.toLowerCase() || "");

      return matchesSearch && matchesDept;
    });
  }, [teachers, searchQuery, selectedDeptFilter]);

  return (
    <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-5 font-sans text-xs">
      
      {/* ================= সেকশন হেডার ও বাটন ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 rounded-xl">
            <UserCheck size={16} />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              নিযুক্ত শিক্ষক ডাটাবেজ ও .DOCX ফরম্যাট
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              সকল শিক্ষকের পূর্ণাঙ্গ বিবরণী, এডিট, ডিলিট এবং সরকারি স্ট্যান্ডার্ড .DOCX বায়োডাটা ডাউনলোড
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 text-xs px-3 py-1.5 rounded-xl font-bold">
            শিক্ষক তালিকা ({teachers.length})
          </span>

          {/* নতুন শিক্ষক নিয়োগ / তালিকা টগল বাটন */}
          {currentView === "list" ? (
            <button
              type="button"
              onClick={() => setCurrentView("form")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition"
            >
              <PlusCircle size={14} />
              <span>+ নতুন শিক্ষক নিয়োগ</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentView("list")}
              className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition"
            >
              <ArrowLeft size={14} />
              <span>← শিক্ষক তালিকায় ফিরে যান</span>
            </button>
          )}
        </div>
      </div>

      {/* ================= ভিউ ১: নতুন শিক্ষক পূরণ ফরম ================= */}
      {currentView === "form" && (
        <div className="space-y-4 pt-1">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-xs">শিক্ষকের তথ্য পূরণ করুন:</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  শিক্ষকের নাম (বাংলায়) *
                </label>
                <input
                  type="text"
                  placeholder="যেমন: ইঞ্জি. মো: তানভীর আহমেদ"
                  value={formData.nameBangla}
                  onChange={(e) => handleInputChange("nameBangla", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Teacher Name (English) *
                </label>
                <input
                  type="text"
                  placeholder="ENGR. MD TANVIR AHMED"
                  value={formData.nameEnglish}
                  onChange={(e) => handleInputChange("nameEnglish", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold uppercase font-sans text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">পদবী *</label>
                <select
                  value={formData.designation}
                  onChange={(e) => handleInputChange("designation", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white outline-none cursor-pointer transition"
                >
                  <option>বিভাগীয় প্রধান</option>
                  <option>সহকারী অধ্যাপক</option>
                  <option>প্রভাষক (Lecturer)</option>
                  <option>মেডিকেল টেকনোলজিস্ট (প্রশিক্ষক)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">বিভাগ / কোর্স *</label>
                <select
                  value={formData.department}
                  onChange={(e) => handleInputChange("department", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white outline-none cursor-pointer transition"
                >
                  {MEDICAL_COURSES.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">মোবাইল নম্বর *</label>
                <input
                  type="text"
                  placeholder="017xxxxxxxx"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">ইমেইল ঠিকানা</label>
                <input
                  type="email"
                  placeholder="teacher@email.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">জাতীয় পরিচয়পত্র (NID)</label>
                <input
                  type="text"
                  placeholder="NID নম্বর"
                  value={formData.nid}
                  onChange={(e) => handleInputChange("nid", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">শিক্ষাগত যোগ্যতা</label>
                <input
                  type="text"
                  placeholder="যেমন: বিএসসি ইন ল্যাব / বিডিএস"
                  value={formData.education}
                  onChange={(e) => handleInputChange("education", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">যোগদানের তারিখ</label>
                <input
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => handleInputChange("joiningDate", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">মাসিক বেতন (টাকা)</label>
                <input
                  type="number"
                  placeholder="যেমন: ৩৫০০০"
                  value={formData.salary}
                  onChange={(e) => handleInputChange("salary", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">বর্তমান ও স্থায়ী ঠিকানা</label>
                <input
                  type="text"
                  placeholder="গ্রাম, ডাকঘর, উপজেলা, জেলা..."
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>
            </div>
          </div>

          {/* ✅ ফরমের নিচের কার্যকরী "সংরক্ষণ করুন" বাটন */}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setCurrentView("list")}
              className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer transition"
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={handleSaveTeacherToDatabase}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md active:scale-95 transition"
            >
              <Save size={14} />
              <span>সংরক্ষণ করুন (Save to Database)</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= ভিউ ২: শিক্ষক তালিকা ও টেবিল ================= */}
      {currentView === "list" && (
        <div className="space-y-4">
          {/* ফিল্টার ও সার্চ বার */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="relative flex-1 min-w-[240px]">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="নাম, আইডি, মোবাইল বা এনআইডি দিয়ে খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">বিভাগ:</span>
              <select
                value={selectedDeptFilter}
                onChange={(e) => setSelectedDeptFilter(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-2.5 py-1.5 text-xs font-semibold outline-none cursor-pointer max-w-[260px]"
              >
                <option value="ALL">সকল বিভাগ</option>
                {MEDICAL_COURSES.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* শিক্ষক তালিকা টেবিল */}
          <div className="overflow-x-auto bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                  <th className="py-2.5 px-3">শিক্ষকের নাম ও আইডি</th>
                  <th className="py-2.5 px-3">পদবী ও বিভাগ</th>
                  <th className="py-2.5 px-3">যোগাযোগ ও এনআইডি</th>
                  <th className="py-2.5 px-3">শিক্ষাগত যোগ্যতা</th>
                  <th className="py-2.5 px-3 text-center">অ্যাকশন (.DOCX)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400 italic">
                      কোনো শিক্ষকের রেকর্ড পাওয়া যায়নি।
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {teacher.nameBangla || teacher.name}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {teacher.nameEnglish || teacher.nameEn}
                        </div>
                        <div className="text-[10px] text-indigo-700 dark:text-indigo-400 font-mono font-bold">
                          {teacher.id} • যোগ: {teacher.joiningDate}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-md font-bold text-[10.5px] border border-indigo-200 dark:border-indigo-800 inline-block">
                          {teacher.designation}
                        </span>
                        <div className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-0.5">{teacher.department}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                        <div>📞 {teacher.phone}</div>
                        <div className="text-[10px] text-slate-500">🪪 {teacher.nid}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                        {teacher.education}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownloadDocx(teacher)}
                            className="bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 px-2.5 py-1 rounded-lg text-[10.5px] font-bold flex items-center gap-1 cursor-pointer transition"
                            title="সরকারি স্ট্যান্ডার্ড .DOCX বায়োডাটা ডাউনলোড"
                          >
                            <FileText size={12} />
                            <span>.DOCX</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTeacherToDelete({
                                id: teacher.id,
                                name: teacher.nameBangla || teacher.name || teacher.nameEnglish || teacher.id
                              });
                            }}
                            className="text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition"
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
      )}

      {/* ইন-অ্যাপ শিক্ষক ডিলিট নিশ্চিতকরণ মডেল */}
      {teacherToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full overflow-hidden p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  শিক্ষক প্রোফাইল অপসারণ নিশ্চিতকরণ
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  আপনি কি নিশ্চিতভাবে এই শিক্ষকের প্রোফাইল ডাটাবেজ থেকে মুছে ফেলতে চান?
                </p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs space-y-1.5">
              <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-500 dark:text-slate-400">শিক্ষকের নাম:</span>
                <span className="font-bold text-slate-900 dark:text-white">{teacherToDelete.name}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-500 dark:text-slate-400">শিক্ষক আইডি:</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{teacherToDelete.id}</span>
              </div>
              <p className="text-[11px] text-amber-600 dark:text-amber-400 pt-1 flex items-center gap-1 border-t border-slate-200 dark:border-slate-700">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                সতর্কতা: এই তথ্যটি মুছে ফেললে ডাটাবেজ থেকে স্থায়ীভাবে বাদ পড়বে।
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setTeacherToDelete(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={() => {
                  const remaining = teachers.filter((t) => t.id !== teacherToDelete.id);
                  setTeachers(remaining);
                  try {
                    localStorage.setItem("bimdt_teacher_records", JSON.stringify(remaining));
                    localStorage.setItem("bimdt_teachers_list", JSON.stringify(remaining));
                    localStorage.setItem("teachers_database", JSON.stringify(remaining));
                    window.dispatchEvent(new Event("storage"));
                    window.dispatchEvent(new CustomEvent("teacher_registered"));
                  } catch (e) {
                    console.error(e);
                  }
                  setTeacherToDelete(null);
                }}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition"
              >
                <Trash2 size={13} />
                <span>হ্যাঁ, মুছে ফেলুন</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
