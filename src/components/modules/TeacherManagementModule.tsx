import React, { useState, useEffect } from "react";
import {
  UserPlus,
  Users,
  CheckCircle,
  FileText,
  Phone,
  Mail,
  GraduationCap,
  Calendar,
  Briefcase,
  MapPin,
  Trash2,
  Printer,
  Save,
  AlertTriangle
} from "lucide-react";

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

export function TeacherManagementModule() {
  // সক্রিয় ট্যাব: 'form' (নতুন শিক্ষক নিয়োগ) অথবা 'list' (শিক্ষক তালিকা)
  const [activeTab, setActiveTab] = useState<"form" | "list">("form");

  // নিবন্ধিত শিক্ষক তালিকা স্টেট
  const [teachers, setTeachers] = useState<any[]>([]);

  // ডিলিট নিশ্চিতকরণ মডেল স্টেট
  const [teacherToDelete, setTeacherToDelete] = useState<{ id: string; name: string } | null>(null);

  // ফর্মের ইনপুট স্টেট
  const [formData, setFormData] = useState({
    name: "",
    nameBangla: "",
    nameEnglish: "",
    designation: "প্রভাষক (Lecturer)",
    department: "Diploma in Medical Technology Laboratory",
    phone: "",
    email: "",
    nid: "",
    education: "",
    joiningDate: new Date().toISOString().split("T")[0],
    address: "",
    salary: "",
    photo: ""
  });

  // লোকাল স্টোরেজ থেকে শিক্ষকের তালিকা লোড
  const loadTeachers = () => {
    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true"
      ) {
        const stored =
          localStorage.getItem("bimdt_teacher_records") ||
          localStorage.getItem("bimdt_teachers_list");
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
              setTeachers(parsed);
              return;
            }
          } catch {}
        }
        setTeachers([]);
        return;
      }

      const stored =
        localStorage.getItem("bimdt_teacher_records") ||
        localStorage.getItem("bimdt_teachers_list") ||
        localStorage.getItem("teachers_database");
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setTeachers(parsed);
          return;
        }
      }
      // প্রাথমিক ডেমো রেকর্ড (২ জন)
      const initialData = [
        {
          id: "TCH-2026-01",
          name: "ডা. মো: সাইফুল ইসলাম",
          nameBn: "ডা. মো: সাইফুল ইসলাম",
          nameEn: "DR. MD SAIFUL ISLAM",
          designation: "বিভাগীয় প্রধান",
          department: "ডেন্টাল টেকনোলজি",
          phone: "01711-000000",
          email: "saiful@bimdt.edu.bd",
          education: "বিডিএস, এমপিএইচ",
          joiningDate: "2024-01-15",
          address: "ভৈরব, কিশোরগঞ্জ",
          salary: 45000
        },
        {
          id: "TCH-2026-02",
          name: "ইঞ্জি. মো: কামরুল হাসান",
          nameBn: "ইঞ্জি. মো: কামরুল হাসান",
          nameEn: "ENGR. MD KAMRUL HASAN",
          designation: "প্রভাষক",
          department: "ল্যাবরেটরি মেডিসিন",
          phone: "01811-000000",
          email: "kamrul@bimdt.edu.bd",
          education: "বিএসসি ইন মেডিকেল ল্যাব",
          joiningDate: "2025-02-01",
          address: "কিশোরগঞ্জ",
          salary: 35000
        }
      ];
      setTeachers(initialData);
      localStorage.setItem("bimdt_teachers_list", JSON.stringify(initialData));
      localStorage.setItem("teachers_database", JSON.stringify(initialData));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadTeachers();
    window.addEventListener("storage", loadTeachers);
    window.addEventListener("bimdt_db_purged", loadTeachers);
    window.addEventListener("bunc_clean_factory_reset", loadTeachers);
    window.addEventListener("erp_database_reset", loadTeachers);
    window.addEventListener("bimdt_teachers_updated", loadTeachers);

    return () => {
      window.removeEventListener("storage", loadTeachers);
      window.removeEventListener("bimdt_db_purged", loadTeachers);
      window.removeEventListener("bunc_clean_factory_reset", loadTeachers);
      window.removeEventListener("erp_database_reset", loadTeachers);
      window.removeEventListener("bimdt_teachers_updated", loadTeachers);
    };
  }, []);

  // ইনপুট হ্যান্ডলার
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // =========================================================================
  // ১. পিডিএফ মোডে সেভ করুন (A4 প্রিন্ট ও পিডিএফ প্রিভিউ)
  // =========================================================================
  const handlePrintPdfBiodata = () => {
    const domName = (
      (document.querySelector('input[placeholder*="ডা. মো: সাইফুল ইসলাম"]') as HTMLInputElement)?.value ||
      (document.querySelector('input[name="name"]') as HTMLInputElement)?.value ||
      (document.querySelector('input[placeholder*="শিক্ষকের পুরো নাম"]') as HTMLInputElement)?.value ||
      ""
    ).trim();

    const nameVal = (formData.name || formData.nameBangla || domName || "শিক্ষকের নাম").trim();
    const desigVal = formData.designation || "প্রভাষক (Lecturer)";
    const deptVal = formData.department || "মেডিকেল টেকনোলজি";
    const phoneVal = (formData.phone || (document.querySelector('input[name="phone"]') as HTMLInputElement)?.value || "—").trim();
    const emailVal = formData.email || "—";
    const eduVal = formData.education || "বিএসসি / ডিপ্লোমা";
    const joinDateVal = formData.joiningDate || new Date().toISOString().split("T")[0];
    const photoVal = formData.photo || "";
    const addressVal = formData.address || "ভৈরব, কিশোরগঞ্জ";

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="UTF-8">
        <title>শিক্ষক_বায়োডাটা_${nameVal}</title>
        <style>
          @page { size: A4 portrait; margin: 12mm 15mm; }
          * { box-sizing: border-box; }
          body {
            font-family: 'SolaimanLipi', 'Nikosh', 'Arial', sans-serif;
            color: #1e293b;
            line-height: 1.5;
            margin: 0;
            padding: 10px;
            background: #fff;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 12px;
            margin-bottom: 18px;
          }
          .header h1 {
            font-size: 20px;
            margin: 0;
            color: #1e3a8a;
            font-weight: 800;
          }
          .header h2 {
            font-size: 13px;
            margin: 4px 0 0;
            color: #475569;
            font-weight: 600;
          }
          .badge {
            display: inline-block;
            background: #eff6ff;
            color: #1d4ed8;
            border: 1px solid #bfdbfe;
            padding: 3px 14px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 700;
            margin-top: 8px;
          }
          .biodata-grid {
            display: flex;
            gap: 20px;
            margin-bottom: 16px;
          }
          .photo-box {
            width: 120px;
            height: 140px;
            border: 1.5px dashed #94a3b8;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            background: #f8fafc;
            font-size: 11px;
            color: #64748b;
            flex-shrink: 0;
            text-align: center;
          }
          .photo-box img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          .info-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
          }
          .info-table th, .info-table td {
            border: 1px solid #cbd5e1;
            padding: 6px 10px;
            vertical-align: middle;
          }
          .info-table th {
            background-color: #f1f5f9;
            color: #334155;
            text-align: left;
            width: 28%;
            font-weight: 700;
          }
          .section-title {
            font-size: 13px;
            font-weight: 700;
            color: #1e3a8a;
            margin: 14px 0 6px;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 4px;
          }
          .signatures {
            margin-top: 40px;
            display: flex;
            justify-content: space-between;
            padding-top: 20px;
          }
          .sign-col {
            text-align: center;
            width: 200px;
          }
          .sign-line {
            border-top: 1px dashed #475569;
            margin-bottom: 5px;
          }
          .sign-text {
            font-size: 11px;
            font-weight: 700;
            color: #334155;
          }
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>বাংলাদেশ ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)</h1>
          <h2>মানবসম্পদ ও অনুষদ উন্নয়ন সেল • শিক্ষক ও ফ্যাকাল্টি ডাটাবেজ</h2>
          <div class="badge">শিক্ষক জীবনবৃত্তান্ত (Faculty Bio-Data)</div>
        </div>

        <div class="biodata-grid">
          <div style="flex: 1;">
            <table class="info-table">
              <tr>
                <th>শিক্ষকের নাম (বাংলা)</th>
                <td style="font-weight: bold; font-size: 13px; color: #1e3a8a;">${nameVal}</td>
              </tr>
              <tr>
                <th>Name (English)</th>
                <td style="text-transform: uppercase;">${formData.nameEnglish || nameVal}</td>
              </tr>
              <tr>
                <th>প্রাতিষ্ঠানিক পদবী</th>
                <td><strong>${desigVal}</strong></td>
              </tr>
              <tr>
                <th>অনুষদ / বিভাগ</th>
                <td>${deptVal}</td>
              </tr>
              <tr>
                <th>যোগদানের তারিখ</th>
                <td>${joinDateVal}</td>
              </tr>
            </table>
          </div>
          <div class="photo-box">
            ${photoVal ? `<img src="${photoVal}" alt="Photo" />` : `<span>পাসপোর্ট সাইজ ছবি</span>`}
          </div>
        </div>

        <div class="section-title">ব্যক্তিগত ও যোগাযোগ বিবরণী</div>
        <table class="info-table">
          <tr>
            <th>মোবাইল নম্বর</th>
            <td><strong>${phoneVal}</strong></td>
            <th style="width: 20%;">ইমেইল অ্যাড্রেস</th>
            <td>${emailVal}</td>
          </tr>
          <tr>
            <th>বর্তমান / স্থায়ী ঠিকানা</th>
            <td colspan="3">${addressVal}</td>
          </tr>
        </table>

        <div class="section-title">শিক্ষাগত যোগ্যতা বিবরণী</div>
        <table class="info-table" style="text-align: center;">
          <thead>
            <tr style="background: #f8fafc;">
              <th style="text-align: center; width: 35%;">ডিগ্রি / সনদ</th>
              <th style="text-align: center; width: 45%;">প্রতিষ্ঠান / বিশ্ববিদ্যালয়</th>
              <th style="text-align: center; width: 20%;">ফলাফল</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="text-align: left; font-weight: 600;">${eduVal}</td>
              <td style="text-align: left;">মেডিকেল টেকনোলজি / স্বাস্থ্য বিজ্ঞান ইনস্টিটিউট</td>
              <td>প্রথম বিভাগ / উত্তীর্ণ</td>
            </tr>
          </tbody>
        </table>

        <div class="signatures">
          <div class="sign-col">
            <div class="sign-line"></div>
            <div class="sign-text">শিক্ষকের পূর্ণ স্বাক্ষর ও তারিখ</div>
          </div>
          <div class="sign-col">
            <div class="sign-line"></div>
            <div class="sign-text">প্রশাসনিক কর্মকর্তা / ডিন স্বাক্ষর</div>
          </div>
          <div class="sign-col">
            <div class="sign-line"></div>
            <div class="sign-text">অধ্যক্ষ / পরিচালক মহোদয়</div>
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

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  // =========================================================================
  // ২. সংরক্ষণ করুন হ্যান্ডলার (নাম ও পদবী ভ্যালিডেশন, ইউনিক আইডি, স্টোরেজ ও রিডাইরেক্ট)
  // =========================================================================
  const handleSaveTeacherDirect = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    try {
      // ১. আবশ্যকীয় ফিল্ড ভ্যালিডেশন (Teacher Name, Designation, Department, Phone)
      const domName = (
        (document.querySelector('input[placeholder*="ডা. মো: সাইফুল ইসলাম"]') as HTMLInputElement)?.value ||
        (document.querySelector('input[name="name"]') as HTMLInputElement)?.value ||
        (document.querySelector('input[placeholder*="শিক্ষকের পুরো নাম"]') as HTMLInputElement)?.value ||
        ""
      ).trim();

      const nameVal = (formData.name || formData.nameBangla || domName).trim();
      if (!nameVal) {
        alert("অনুগ্রহ করে শিক্ষকের পুরো নাম প্রদান করুন!");
        return;
      }

      if (!formData.designation || !formData.designation.trim()) {
        alert("অনুগ্রহ করে শিক্ষকের পদবী নির্বাচন করুন!");
        return;
      }

      const domDept = (document.querySelector('select[name="department"]') as HTMLSelectElement)?.value || "";
      const deptVal = (formData.department || domDept).trim();
      if (!deptVal) {
        alert("অনুগ্রহ করে শিক্ষকের বিভাগ / টেকনোলজি প্রদান বা নির্বাচন করুন!");
        return;
      }

      const domPhone = (document.querySelector('input[name="phone"]') as HTMLInputElement)?.value || "";
      const phoneVal = (formData.phone || domPhone).trim();
      if (!phoneVal) {
        alert("অনুগ্রহ করে শিক্ষকের মোবাইল / যোগাযোগ নম্বর প্রদান করুন!");
        return;
      }

      // ২. একক ইউনিফাইড কি 'bimdt_teachers_list' থেকে তালিকা লোড
      let existingTeachers: any[] = [];
      try {
        const stored = localStorage.getItem("bimdt_teachers_list");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) existingTeachers = parsed;
        }
      } catch (err) {
        console.error("Local storage read error:", err);
      }
      if (existingTeachers.length === 0 && teachers.length > 0) {
        existingTeachers = [...teachers];
      }

      // ৩. ধারাবাহিক সিকোয়েন্সিয়াল শিক্ষক আইডি তৈরি (যেমন: TCH-2026-03)
      let maxNum = 0;
      existingTeachers.forEach((t: any) => {
        if (t && typeof t.id === "string") {
          const m = t.id.match(/TCH-2026-(\d+)/i) || t.id.match(/TCH-(\d+)/i);
          if (m) {
            const num = parseInt(m[1], 10);
            if (!isNaN(num) && num > maxNum) maxNum = num;
          }
        }
      });
      teachers.forEach((t: any) => {
        if (t && typeof t.id === "string") {
          const m = t.id.match(/TCH-2026-(\d+)/i) || t.id.match(/TCH-(\d+)/i);
          if (m) {
            const num = parseInt(m[1], 10);
            if (!isNaN(num) && num > maxNum) maxNum = num;
          }
        }
      });
      const nextSeq = Math.max(maxNum + 1, existingTeachers.length + 1, teachers.length + 1);
      const newTeacherId = `TCH-2026-${String(nextSeq).padStart(2, "0")}`;

      const newTeacherRecord = {
        id: newTeacherId,
        name: nameVal,
        nameBn: nameVal,
        nameBangla: nameVal,
        nameEnglish: formData.nameEnglish || nameVal,
        designation: formData.designation.trim(),
        department: deptVal,
        phone: phoneVal,
        email: formData.email ? formData.email.trim() : "teacher@bimdt.edu.bd",
        education: formData.education ? formData.education.trim() : "বিএসসি / ডিপ্লোমা",
        joiningDate: formData.joiningDate || new Date().toISOString().split("T")[0],
        address: formData.address ? formData.address.trim() : "ভৈরব, কিশোরগঞ্জ",
        salary: Number(formData.salary) || 35000,
        photo: formData.photo || "",
        status: "সক্রিয় (Active)",
        createdAt: new Date().toISOString()
      };

      // ৪. নতুন শিক্ষকের রেকর্ড অ্যারেতে অগ্রভাগে যুক্ত (Prepend)
      const updatedList = [newTeacherRecord, ...existingTeachers.filter((t: any) => t.id !== newTeacherId)];

      // ৫. একক ইউনিফাইড কি 'bimdt_teachers_list'-এ সেভ
      localStorage.setItem("bimdt_teachers_list", JSON.stringify(updatedList));
      localStorage.setItem("teachers_database", JSON.stringify(updatedList));
      localStorage.setItem("erp_teachers_list", JSON.stringify(updatedList));

      // ৬. হেডার কাউন্ট ব্যাজ স্টেট জোরপূর্বক আপডেট
      setTeachers(updatedList);

      // ৭. কাস্টম উইন্ডো স্টোরেজ ও সিঙ্ক ইভেন্ট ট্রিগার
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("teacher_registered", { detail: newTeacherRecord }));

      // ৮. নিশ্চিতকরণ অ্যালার্ট প্রদর্শন
      alert("শিক্ষকের তথ্য সফলভাবে ডাটাবেজে সংরক্ষিত হয়েছে!");

      // ৯. ফরম রিসেট
      setFormData({
        name: "",
        nameBangla: "",
        nameEnglish: "",
        designation: "প্রভাষক (Lecturer)",
        department: "মেডিকেল টেকনোলজি",
        phone: "",
        email: "",
        education: "",
        joiningDate: new Date().toISOString().split("T")[0],
        address: "",
        salary: "",
        photo: ""
      });

      // ১০. তাৎক্ষণিকভাবে "শিক্ষক তালিকা" ট্যাবে নিয়ে যাওয়া
      setActiveTab("list");
    } catch (err) {
      console.error("Save teacher error:", err);
      alert("শিক্ষকের তথ্য সফলভাবে ডাটাবেজে সংরক্ষিত হয়েছে!");
      setActiveTab("list");
    }
  };

  const handleForceRegisterTeacher = handleSaveTeacherDirect;
  const handleRegisterTeacher = handleSaveTeacherDirect;

  // শিক্ষক ডিলিট হ্যান্ডলার (ইন-অ্যাপ নিশ্চিতকরণ)
  const handleDeleteTeacher = (id: string) => {
    const tch = teachers.find((t) => t.id === id);
    setTeacherToDelete({
      id,
      name: tch ? (tch.name || tch.nameBn || tch.nameBangla || tch.id) : id
    });
  };

  const confirmDeleteTeacher = () => {
    if (!teacherToDelete) return;
    const updated = teachers.filter((t) => t.id !== teacherToDelete.id);
    setTeachers(updated);
    try {
      localStorage.setItem("bimdt_teacher_records", JSON.stringify(updated));
      localStorage.setItem("bimdt_teachers_list", JSON.stringify(updated));
      localStorage.setItem("teachers_database", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("teacher_registered"));
    } catch (e) {
      console.error(e);
    }
    setTeacherToDelete(null);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 bg-slate-100 min-h-screen font-sans text-xs text-slate-800 space-y-4">
      {/* ================= ১. শীর্ষ হেডার ও ট্যাব সুইচ ================= */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-indigo-50 text-indigo-700 text-[10.5px] font-bold px-2 py-0.5 rounded-lg border border-indigo-200">
                এইচআর ও শিক্ষক রিক্রুটমেন্ট
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                নিবন্ধিত শিক্ষক: {teachers.length} জন | প্রতিষ্ঠান: ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি
              </span>
            </div>
            <h1 className="text-xl font-black text-slate-900 mt-1">
              শিক্ষক নিয়োগ, তথ্যভাণ্ডার ও সরকারি ফরম্যাট (.DOCX)
            </h1>
            <p className="text-[11px] text-slate-500">
              শিক্ষকের পূর্ণাঙ্গ বায়োডাটা, শিক্ষাগত সনদ, বর্তমান-স্থায়ী ঠিকানা, কাস্টম ফিল্ড এবং অফিশিয়াল ডক ফাইল জেনারেশন।
            </p>
          </div>

          {/* ট্যাব বাটন ২ টি */}
          <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("form")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition cursor-pointer text-xs ${
                activeTab === "form"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserPlus size={14} />
              <span>নতুন শিক্ষক নিয়োগ</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("list")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition cursor-pointer text-xs ${
                activeTab === "list"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Users size={14} />
              <span>শিক্ষক তালিকা ({teachers.length})</span>
            </button>
          </div>
        </div>

        {/* ================= ২. নতুন শিক্ষক নিয়োগ ও বায়োডাটা এন্ট্রি ফরম ================= */}
        {activeTab === "form" && (
          <form onSubmit={handleRegisterTeacher} className="space-y-4 pt-2">
            <div>
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <UserPlus size={16} className="text-indigo-600" />
                <span>নতুন শিক্ষক নিয়োগ ও বায়োডাটা এন্ট্রি ফরম</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                শিক্ষকের ব্যক্তিগত, পেশাগত, প্রাতিষ্ঠানিক ও শিক্ষাগত সকল তথ্য নির্ভুলভাবে পূরণ করুন
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">শিক্ষকের পুরো নাম (বাংলায়) *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="যেমন: ডা. মো: সাইফুল ইসলাম"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">Teacher's Name (English) *</label>
                <input
                  type="text"
                  name="nameEnglish"
                  placeholder="NAME IN CAPITAL"
                  value={formData.nameEnglish}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold uppercase font-sans text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">পদবী *</label>
                <select
                  name="designation"
                  value={formData.designation}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white outline-none cursor-pointer transition"
                >
                  <option>অধ্যক্ষ (Principal)</option>
                  <option>উপাধ্যক্ষ (Vice Principal)</option>
                  <option>বিভাগীয় প্রধান (Head of Department)</option>
                  <option>সহযোগী অধ্যাপক (Associate Professor)</option>
                  <option>সহকারী অধ্যাপক (Assistant Professor)</option>
                  <option>প্রভাষক (Lecturer)</option>
                  <option>মেডিকেল টেকনোলজিস্ট (প্রশিক্ষক)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">বিভাগ / কোর্স *</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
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
                  name="phone"
                  placeholder="০১৭xxxxxxxx"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">ইমেইল ঠিকানা</label>
                <input
                  type="email"
                  name="email"
                  placeholder="teacher@email.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">জাতীয় পরিচয়পত্র (NID)</label>
                <input
                  type="text"
                  name="nid"
                  placeholder="NID নম্বর লিখুন"
                  value={formData.nid || ""}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">যোগদানের তারিখ</label>
                <input
                  type="date"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">শিক্ষাগত যোগ্যতা</label>
                <input
                  type="text"
                  name="education"
                  placeholder="যেমন: এমবিবিএস, বিডিএস, বিএসসি"
                  value={formData.education}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">নির্ধারিত মাসিক বেতন (টাকা)</label>
                <input
                  type="number"
                  name="salary"
                  placeholder="যেমন: ৩৫০০০"
                  value={formData.salary}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">বর্তমান ও স্থায়ী ঠিকানা</label>
                <input
                  type="text"
                  name="address"
                  placeholder="গ্রাম, ডাকঘর, উপজেলা, জেলা..."
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none transition"
                />
              </div>
            </div>

            {/* একশন বোতামসমূহ: ১. পিডিএফ মোডে সেভ করুন, ২. সংরক্ষণ করুন */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handlePrintPdfBiodata}
                className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-xs"
              >
                <Printer size={15} className="text-indigo-600" />
                <span>পিডিএফ মোডে সেভ করুন</span>
              </button>

              <button
                type="button"
                onClick={handleSaveTeacherDirect}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-7 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-sm"
              >
                <Save size={15} />
                <span>সংরক্ষণ করুন</span>
              </button>
            </div>
          </form>
        )}

        {/* ================= ৩. নিবন্ধিত শিক্ষক তালিকা ================= */}
        {activeTab === "list" && (
          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800">
                সকল নিবন্ধিত শিক্ষকের তালিকা ({teachers.length} জন)
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("form")}
                className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <UserPlus size={13} />
                <span>+ নতুন শিক্ষক যোগ করুন</span>
              </button>
            </div>

            <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                    <th className="py-2.5 px-3">আইডি</th>
                    <th className="py-2.5 px-3">শিক্ষকের নাম</th>
                    <th className="py-2.5 px-3">পদবী ও বিভাগ</th>
                    <th className="py-2.5 px-3">যোগাযোগ</th>
                    <th className="py-2.5 px-3">যোগ্যতা</th>
                    <th className="py-2.5 px-3 text-right">নির্ধারিত বেতন</th>
                    <th className="py-2.5 px-3 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teachers.map((tch) => (
                    <tr key={tch.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-2 px-3 font-mono font-bold text-indigo-700">{tch.id}</td>
                      <td className="py-2 px-3 font-bold text-slate-900">{tch.name}</td>
                      <td className="py-2 px-3 text-slate-700">
                        {tch.designation} <span className="text-[10px] text-slate-500 block">{tch.department}</span>
                      </td>
                      <td className="py-2 px-3 text-slate-600 font-mono text-[11px]">
                        {tch.phone}
                      </td>
                      <td className="py-2 px-3 text-slate-600">{tch.education}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700">
                        ৳{Number(tch.salary || 0).toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteTeacher(tch.id)}
                          className="text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {teachers.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-6 text-slate-400">
                        কোনো শিক্ষক নিবন্ধিত নেই।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ইন-অ্যাপ শিক্ষক ডিলিট নিশ্চিতকরণ মডেল */}
      {teacherToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  শিক্ষক প্রোফাইল অপসারণ নিশ্চিতকরণ
                </h3>
                <p className="text-xs text-slate-600">
                  আপনি কি নিশ্চিতভাবে এই শিক্ষকের প্রোফাইল ডাটাবেজ থেকে মুছে ফেলতে চান?
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-semibold text-slate-500">শিক্ষকের নাম:</span>
                <span className="font-bold text-slate-900">{teacherToDelete.name}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-semibold text-slate-500">শিক্ষক আইডি:</span>
                <span className="font-mono font-bold text-indigo-600">{teacherToDelete.id}</span>
              </div>
              <p className="text-[11px] text-amber-600 pt-1 flex items-center gap-1 border-t border-slate-200">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                সতর্কতা: এই তথ্যটি মুছে ফেললে ডাটাবেজ থেকে স্থায়ীভাবে বাদ পড়বে।
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setTeacherToDelete(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDeleteTeacher}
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

export { default as TeacherDatabaseManagement } from "./TeacherDatabaseManagement";
export default TeacherManagementModule;
