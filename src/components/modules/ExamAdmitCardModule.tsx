import React, { useState } from "react";
import { saveAs } from "file-saver";
import {
  Printer,
  Download,
  Settings,
  Camera,
  Save,
  CheckCircle2,
  FileDown,
  Building2,
  QrCode,
  X,
  GraduationCap,
  UserCheck
} from "lucide-react";

export interface ExamAdmitCardStudent {
  id?: string;
  nameBn?: string;
  nameEn?: string;
  department?: string;
  semesterBatch?: string;
  attendanceRate?: string;
  photo?: string;
  firstName?: string;
  lastName?: string;
  enrollmentNo?: string;
  semester?: number | string;
  batch?: string;
  attendancePercent?: number;
  avatarUrl?: string;
}

export interface ExamAdmitCardModuleProps {
  selectedStudent?: ExamAdmitCardStudent | null;
  onSelectStudent?: (studentId: string) => void;
  studentList?: ExamAdmitCardStudent[];
}

export function ExamAdmitCardModule({
  selectedStudent,
  onSelectStudent,
  studentList
}: ExamAdmitCardModuleProps) {
  // প্রতিষ্ঠান ও অ্যাডমিট সেটিংস স্টেট (লোকাল স্টোরেজে সংরক্ষিত)
  const [admitSettings, setAdmitSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("erp_admit_settings");
      const inst = localStorage.getItem("erp_institution_info");
      const instData = inst ? JSON.parse(inst) : {};

      return saved
        ? JSON.parse(saved)
        : {
            instNameBn: instData.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
            instNameEn: instData.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
            examTitle: "স্বায়ত্তশাসিত পরীক্ষা বোর্ড • ১ম সেমিস্টার ফাইনাল পরীক্ষা ২০২৬",
            addressPhone: instData.address || "ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
            logo: instData.logo || ""
          };
    } catch {
      return {
        instNameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
        instNameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
        examTitle: "স্বায়ত্তশাসিত পরীক্ষা বোর্ড • ১ম সেমিস্টার ফাইনাল পরীক্ষা ২০২৬",
        addressPhone: "ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
        logo: ""
      };
    }
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState("word"); // 'word' | 'pdf'
  const [notifyMsg, setNotifyMsg] = useState("");

  // ডিফল্ট শিক্ষার্থী ডাটা (যদি প্রপস থেকে না আসে বা খাপ খাইয়ে নেওয়া)
  const student = {
    id: selectedStudent?.enrollmentNo || selectedStudent?.id || "STU-2026-8841",
    nameBn: selectedStudent?.nameBn || selectedStudent?.firstName || "রাকিবুল হাসান",
    nameEn: selectedStudent?.nameEn || (selectedStudent?.firstName ? `${selectedStudent.firstName} ${selectedStudent.lastName || ''}`.trim() : "Liam Harrison"),
    department: selectedStudent?.department || "Computer Science & Medical Technology",
    semesterBatch: selectedStudent?.semesterBatch || (selectedStudent?.semester ? `সেমিস্টার ${selectedStudent.semester} • ${selectedStudent.batch || '২০২৪-২০২৮'}` : "সেমিস্টার ৬ • ২০২৪-২০২৮"),
    attendanceRate: selectedStudent?.attendanceRate || (selectedStudent?.attendancePercent !== undefined ? `${selectedStudent.attendancePercent}% (পরীক্ষায় বসার যোগ্য)` : "৯৪.৫% (পরীক্ষায় বসার যোগ্য)"),
    photo: selectedStudent?.photo || selectedStudent?.avatarUrl || ""
  };

  // পরীক্ষার সময়সূচী ডাটা
  const examRoutines = [
    { code: "CS-401", name: "Distributed Systems & Cloud Computing", date: "2026-10-12", time: "10:00 AM - 01:00 PM", hall: "Main Exam Hall A" },
    { code: "CS-402", name: "Advanced Machine Learning & Neural Nets", date: "2026-10-14", time: "10:00 AM - 01:00 PM", hall: "Main Exam Hall B" },
    { code: "CS-403", name: "Compiler Design & Formal Languages", date: "2026-10-16", time: "02:00 PM - 05:00 PM", hall: "Auditorium North" },
    { code: "CS-404", name: "Cybersecurity & Cryptographic Protocols", date: "2026-10-19", time: "10:00 AM - 01:00 PM", hall: "Main Exam Hall A" }
  ];

  // লোগো আপলোড হ্যান্ডলার
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAdmitSettings((prev) => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // সেটিংস সংরক্ষণ
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("erp_admit_settings", JSON.stringify(admitSettings));
    setIsSettingsOpen(false);
    setNotifyMsg("অ্যাডমিট কার্ডের প্রতিষ্ঠান ও পরীক্ষার তথ্য সফলভাবে সংরক্ষিত হয়েছে!");
    setTimeout(() => setNotifyMsg(""), 3500);
  };

  // ১. সব কম্পিউটারে ওপেনযোগ্য মাইক্রোসফট ওয়ার্ড (.DOC) এক্সপোর্ট
  const handleDownloadWord = () => {
    const tableRowsHtml = examRoutines.map(r => `
      <tr>
        <td style="border: 1px solid #777; padding: 6px; font-weight: bold; font-family: monospace;">${r.code}</td>
        <td style="border: 1px solid #777; padding: 6px;">${r.name}</td>
        <td style="border: 1px solid #777; padding: 6px; text-align: center;">${r.date}</td>
        <td style="border: 1px solid #777; padding: 6px; text-align: center;">${r.time}</td>
        <td style="border: 1px solid #777; padding: 6px; text-align: center;">${r.hall}</td>
        <td style="border: 1px solid #777; padding: 6px; text-align: center;">---------------</td>
      </tr>
    `).join("");

    const wordContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <title>Admit Card - ${student.id}</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          @page { size: A4 portrait; margin: 1.2cm; }
          body { font-family: 'Nikosh', 'Kalpurush', 'Calibri', sans-serif; font-size: 11pt; color: #000; }
          .inst-head { text-align: center; font-size: 18pt; font-weight: bold; color: #1e3a8a; }
          .inst-sub { text-align: center; font-size: 11pt; font-weight: bold; }
          .inst-exam { text-align: center; font-size: 13pt; font-weight: bold; color: #047857; margin: 5px 0; }
          .inst-addr { text-align: center; font-size: 9pt; color: #4b5563; border-bottom: 2px solid #000; padding-bottom: 5px; margin-bottom: 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          .meta-box { border: 1px solid #999; padding: 10px; margin-bottom: 15px; }
        </style>
      </head>
      <body>
        <div class="inst-head">${admitSettings.instNameBn}</div>
        <div class="inst-sub">${admitSettings.instNameEn}</div>
        <div class="inst-exam">অফিসিয়াল পরীক্ষা প্রবেশপত্র / অ্যাডমিট কার্ড (${admitSettings.examTitle})</div>
        <div class="inst-addr">${admitSettings.addressPhone}</div>

        <div class="meta-box">
          <table style="border: none; width: 100%;">
            <tr>
              <td style="width: 70%; vertical-align: top;">
                <p><strong>শিক্ষার্থীর নাম:</strong> ${student.nameBn} (${student.nameEn})</p>
                <p><strong>শিক্ষার্থী আইডি:</strong> ${student.id}</p>
                <p><strong>অনুষদ / বিভাগ:</strong> ${student.department}</p>
                <p><strong>সেমিস্টার ও শিক্ষাবর্ষ:</strong> ${student.semesterBatch}</p>
                <p><strong>উপস্থিতির হার:</strong> ${student.attendanceRate}</p>
              </td>
              <td style="width: 30%; text-align: right; vertical-align: top;">
                <div style="border: 1px dashed #444; width: 100px; height: 110px; text-align: center; padding-top: 35px; margin-left: auto;">
                  ছবি সংযুক্ত
                </div>
              </td>
            </tr>
          </table>
        </div>

        <h4 style="margin-bottom: 4px; border-bottom: 1px solid #ccc; padding-bottom: 3px;">অনুমোদিত পরীক্ষার সময়সূচী ও কক্ষ বিবরণী:</h4>
        <table>
          <tr style="background-color: #f3f4f6; font-weight: bold; text-align: center;">
            <td style="border: 1px solid #777; padding: 6px;">কোর্স কোড</td>
            <td style="border: 1px solid #777; padding: 6px;">বিষয়ের নাম</td>
            <td style="border: 1px solid #777; padding: 6px;">তারিখ</td>
            <td style="border: 1px solid #777; padding: 6px;">সময় ও সেশন</td>
            <td style="border: 1px solid #777; padding: 6px;">পরীক্ষা হল</td>
            <td style="border: 1px solid #777; padding: 6px;">নিরীক্ষকের স্বাক্ষর</td>
          </tr>
          ${tableRowsHtml}
        </table>

        <table style="margin-top: 60px; border: none; width: 100%;">
          <tr>
            <td style="width: 33%; text-align: center;">--------------------------<br>শিক্ষার্থীর স্বাক্ষর</td>
            <td style="width: 33%; text-align: center;">--------------------------<br>পরীক্ষা নিয়ন্ত্রক</td>
            <td style="width: 33%; text-align: center;">--------------------------<br>অধ্যক্ষ / পরিচালক</td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(["\ufeff", wordContent], { type: "application/msword;charset=utf-8" });
    saveAs(blob, `Admit_Card_${student.id}.doc`);
    setNotifyMsg("অ্যাডমিট কার্ডের এমএস ওয়ার্ড (.DOC) ফাইল সফলভাবে ডাউনলোড হয়েছে!");
    setTimeout(() => setNotifyMsg(""), 3500);
  };

  // ২. সরাসরি ব্রাউজার প্রিন্ট ও পিডিএফ সেভ
  const handlePrintOrPdf = () => {
    const printContent = document.getElementById("admit-card-printable-area");
    if (!printContent) {
      window.print();
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Admit Card - ${student.id}</title>
          <style>
            @page { size: A4 portrait; margin: 12mm; }
            body { font-family: 'Kalpurush', 'Nikosh', Arial, sans-serif; color: #111; margin: 0; padding: 0; background: #fff; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #cbd5e1; padding: 6px 8px; font-size: 11px; }
            th { background-color: #f8fafc; }
            .no-border td { border: none; padding: 4px 0; }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
          <script>
            window.onload = function() {
              window.print();
              window.close();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-4">
      {notifyMsg && (
        <div className="bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 animate-bounce">
          <CheckCircle2 size={16} /> {notifyMsg}
        </div>
      )}

      {/* অ্যাকশন বাটন বার */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/90 text-white p-4 rounded-2xl border border-slate-800 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-lg">
            🎫
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">অফিসিয়াল পরীক্ষা প্রবেশপত্র / অ্যাডমিট কার্ড</h3>
            <p className="text-[11px] text-slate-400">{admitSettings.examTitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
          {/* যদি স্টুডেন্ট লিস্ট দেওয়া থাকে, স্টুডেন্ট সিলেক্টর */}
          {studentList && studentList.length > 0 && onSelectStudent && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-400 font-medium">শিক্ষার্থী:</span>
              <select
                value={student.id}
                onChange={(e) => onSelectStudent(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-200 px-2 py-1.5 rounded-xl text-xs outline-none cursor-pointer font-semibold max-w-[150px] truncate"
              >
                {studentList.map((s) => (
                  <option key={s.id || s.enrollmentNo} value={s.id || s.enrollmentNo}>
                    {s.firstName || s.nameEn || s.id} ({s.enrollmentNo || s.id})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* হেডার পরিবর্তন বাটন */}
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Settings size={14} /> নাম ও লোগো পরিবর্তন
          </button>

          {/* ফরম্যাট ড্রপডাউন */}
          <select
            value={downloadFormat}
            onChange={(e) => setDownloadFormat(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 px-2 py-1.5 rounded-xl text-xs outline-none cursor-pointer font-semibold"
          >
            <option value="word">📄 ওয়ার্ড (.DOC)</option>
            <option value="pdf">📑 পিডিএফ (.PDF)</option>
          </select>

          {/* ডাউনলোড বাটন */}
          <button
            type="button"
            onClick={downloadFormat === "word" ? handleDownloadWord : handlePrintOrPdf}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
          >
            <Download size={14} /> অ্যাডমিট ডাউনলোড
          </button>

          {/* প্রিন্ট বাটন */}
          <button
            type="button"
            onClick={handlePrintOrPdf}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
          >
            <Printer size={14} /> প্রিন্ট করুন
          </button>
        </div>
      </div>

      {/* অ্যাডমিট কার্ড লাইভ প্রিভিউ কার্ড (যা প্রিন্ট ও ফাইলে যাবে) */}
      <div id="admit-card-printable-area" className="bg-slate-900 border border-slate-800 text-slate-100 p-6 rounded-2xl shadow-xl space-y-5">
        {/* প্রতিষ্ঠানের হেডার সেকশন */}
        <div className="text-center space-y-1 border-b border-slate-800 pb-4">
          <div className="flex items-center justify-center gap-3">
            {admitSettings.logo ? (
              <img src={admitSettings.logo} alt="Logo" className="w-12 h-12 object-contain rounded" />
            ) : (
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                B
              </div>
            )}
            <div>
              <h2 className="text-lg font-black text-indigo-300">{admitSettings.instNameBn}</h2>
              <p className="text-[11px] font-bold text-slate-300 font-sans tracking-wider">{admitSettings.instNameEn}</p>
            </div>
          </div>
          <p className="text-xs font-bold text-emerald-400 mt-1">{admitSettings.examTitle}</p>
          <p className="text-[10px] text-slate-400">{admitSettings.addressPhone}</p>
        </div>

        {/* শিক্ষার্থীর তথ্য ও ছবি */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div className="col-span-1 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl border border-slate-700 bg-slate-800 overflow-hidden flex items-center justify-center shrink-0">
              {student.photo ? (
                <img src={student.photo} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xl">👨‍🎓</span>
              )}
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">পরীক্ষার্থীর নাম</span>
              <h4 className="font-bold text-sm text-slate-100">{student.nameEn}</h4>
              <span className="text-[11px] text-indigo-400 font-mono font-bold">{student.id}</span>
            </div>
          </div>

          <div className="col-span-2 text-xs space-y-1 md:border-l border-slate-800 md:pl-4">
            <p><span className="text-slate-400">বিভাগ:</span> <strong className="text-slate-200">{student.department}</strong></p>
            <p><span className="text-slate-400">সেমিস্টার ও ব্যাচ:</span> <strong className="text-slate-200">{student.semesterBatch}</strong></p>
            <p><span className="text-slate-400">উপস্থিতির হার:</span> <strong className="text-emerald-400">{student.attendanceRate}</strong></p>
          </div>

          <div className="col-span-1 text-center md:border-l border-slate-800 md:pl-2">
            <span className="text-[10px] text-slate-400 block mb-1">ডিজিটাল ভেরিফিকেশন QR</span>
            <div className="w-16 h-16 bg-slate-800 border border-slate-700 rounded-lg flex items-center justify-center mx-auto text-[10px] font-mono text-slate-300">
              [QR SEAL]
            </div>
          </div>
        </div>

        {/* সময়সূচী টেবিল */}
        <div className="overflow-x-auto border border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-bold">
              <tr>
                <th className="p-3">কোর্স কোড</th>
                <th className="p-3">বিষয়ের নাম</th>
                <th className="p-3">তারিখ</th>
                <th className="p-3">সময় ও সেশন</th>
                <th className="p-3">পরীক্ষা হল</th>
                <th className="p-3 text-center">নিরীক্ষকের স্বাক্ষর</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900">
              {examRoutines.map((r, i) => (
                <tr key={i} className="hover:bg-slate-800/40">
                  <td className="p-3 font-mono font-bold text-emerald-400">{r.code}</td>
                  <td className="p-3 font-semibold text-slate-200">{r.name}</td>
                  <td className="p-3 font-mono text-slate-300">{r.date}</td>
                  <td className="p-3 text-slate-300">{r.time}</td>
                  <td className="p-3 text-slate-300">{r.hall}</td>
                  <td className="p-3 text-center text-slate-500 font-mono">----------------</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ====================================================
          প্রতিষ্ঠান ও অ্যাডমিট সেটিংস পরিবর্তন মোডাল
      ==================================================== */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 text-slate-100 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-indigo-300 flex items-center gap-2">
                <Settings size={16} /> অ্যাডমিট কার্ড হেডার ও প্রতিষ্ঠান সেটিংস
              </h3>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">প্রতিষ্ঠানের নাম (বাংলায়)</label>
                <input
                  type="text"
                  required
                  value={admitSettings.instNameBn}
                  onChange={(e) => setAdmitSettings({ ...admitSettings, instNameBn: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 p-2 rounded-lg text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Institution Name (English)</label>
                <input
                  type="text"
                  required
                  value={admitSettings.instNameEn}
                  onChange={(e) => setAdmitSettings({ ...admitSettings, instNameEn: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 p-2 rounded-lg text-slate-100 font-sans outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">পরীক্ষার নাম ও টাইটেল</label>
                <input
                  type="text"
                  required
                  value={admitSettings.examTitle}
                  onChange={(e) => setAdmitSettings({ ...admitSettings, examTitle: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 p-2 rounded-lg text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">ঠিকানা ও মোবাইল নম্বর</label>
                <input
                  type="text"
                  required
                  value={admitSettings.addressPhone}
                  onChange={(e) => setAdmitSettings({ ...admitSettings, addressPhone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 p-2 rounded-lg text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">লোগো পরিবর্তন করুন</label>
                <div className="flex items-center gap-3 p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="w-12 h-12 rounded bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                    {admitSettings.logo ? (
                      <img src={admitSettings.logo} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <Camera size={18} className="text-slate-500" />
                    )}
                  </div>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="text-[11px] text-slate-400" />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-bold flex items-center gap-1.5 shadow cursor-pointer"
                >
                  <Save size={14} /> সেটিংস সেভ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExamAdmitCardModule;
