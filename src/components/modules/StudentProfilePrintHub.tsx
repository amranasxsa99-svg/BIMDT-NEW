import React, { useState } from "react";
import {
  Users,
  Printer,
  CheckCircle2,
  X,
  Sliders,
} from "lucide-react";

// আইএইচটি ও বিএসসি কোর্স ডাটাবেজ
export const IHT_COURSES = [
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)",
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)",
  "ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং",
  "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং",
  "ডিপ্লোমা ইন ফিজিওথেরাপী",
  "ডিপ্লোমা ইন ফার্মেসী",
  "বি.এস.সি ইন ডেন্টাল টেকনোলজি",
  "বি.এস.সি ইন ল্যাবরেটরি টেকনোলজি"
];

export interface StudentProfileItem {
  id: string;
  nameBn: string;
  nameEn: string;
  courseName: string;
  batch: string;
  session: string;
  admissionDate: string;
  dob: string;
  fatherNameBn: string;
  motherNameBn: string;
  studentPhone: string;
  guardianPhone: string;
  bloodGroup: string;
  religion: string;
  presentAddress: string;
  permanentAddress: string;
  photo?: string;
}

export default function StudentProfilePrintHub() {
  const [activeTab, setActiveTab] = useState("students");
  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // প্রতিষ্ঠানের অফিশিয়াল প্যাড ও তথ্য
  const [institution] = useState(() => {
    const saved = localStorage.getItem("erp_institution_info");
    return saved
      ? JSON.parse(saved)
      : {
          nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
          nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
          address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ।",
          emailWebsite: "info.bimdt@gmail.com",
          logo: ""
        };
  });

  // শিক্ষার্থী তালিকা
  const [studentsList] = useState<StudentProfileItem[]>(() => {
    const saved = localStorage.getItem("erp_students_list_hub");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "STU-2026-1001",
            nameBn: "রাকিবুল হাসান",
            nameEn: "RAKIBUL HASAN",
            courseName: "ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং",
            batch: "১৬তম",
            session: "২০২৫-২০২৬",
            admissionDate: "2026-09-17",
            dob: "2006-05-14",
            fatherNameBn: "মো: রফিকুল ইসলাম",
            motherNameBn: "মোসা: রোকেয়া বেগম",
            studentPhone: "01711223344",
            guardianPhone: "01811556677",
            bloodGroup: "A+",
            religion: "ইসলাম",
            presentAddress: "শান্তিনগর, পল্টন, ঢাকা",
            permanentAddress: "কমলপুর, ভৈরব, কিশোরগঞ্জ",
            photo: ""
          },
          {
            id: "STU-2026-1002",
            nameBn: "তানজিলা আক্তার",
            nameEn: "TANZILA AKTER",
            courseName: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)",
            batch: "১৫তম",
            session: "২০২৪-২০২৫",
            admissionDate: "2025-01-10",
            dob: "2005-11-20",
            fatherNameBn: "মো: মোখলেছুর রহমান",
            motherNameBn: "মোসা: শাহানাজ বেগম",
            studentPhone: "01822334455",
            guardianPhone: "01722889900",
            bloodGroup: "B+",
            religion: "ইসলাম",
            presentAddress: "লক্ষ্মীপুর, ভৈরব",
            permanentAddress: "বাজিতপুর, কিশোরগঞ্জ",
            photo: ""
          },
          {
            id: "STU-2026-1003",
            nameBn: "মো: আরিফুল ইসলাম",
            nameEn: "MD. ARIFUL ISLAM",
            courseName: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)",
            batch: "১৬তম",
            session: "২০২৫-২০২৬",
            admissionDate: "2026-08-20",
            dob: "2006-02-18",
            fatherNameBn: "মো: জহিরুল হক",
            motherNameBn: "মোসা: ফরিদা ইয়াসমিন",
            studentPhone: "01933445566",
            guardianPhone: "01611224455",
            bloodGroup: "O+",
            religion: "ইসলাম",
            presentAddress: "চণ্ডীবের, ভৈরব",
            permanentAddress: "কুলিয়ারচর, কিশোরগঞ্জ",
            photo: ""
          }
        ];
  });

  // ভিউ/প্রিন্ট মোডাল স্টেট
  const [activeStudentModal, setActiveStudentModal] = useState<StudentProfileItem | null>(null);
  const [modalSubTab, setModalSubTab] = useState<"profile" | "testimonial">("profile");

  // প্রিন্ট লেআউট সেটিংস স্টেট
  const [printLayout, setPrintLayout] = useState({
    size: "A4",            // 'A4' | 'legal' | 'letter'
    orientation: "portrait", // 'portrait' | 'landscape'
    margin: "15mm"         // '15mm' | '10mm' | '20mm' | '5mm'
  });

  // =========================================================================
  // ডায়নামিক প্রিন্ট ইঞ্জিন (সাইজ, ওরিয়েন্টেশন ও মার্জিন স্বয়ংক্রিয় প্রসেসর)
  // =========================================================================
  const executeDynamicPrint = (elementId: string, docTitle = "ডকুমেন্ট") => {
    const targetElement = document.getElementById(elementId);
    if (!targetElement) {
      alert("প্রিন্ট করার কনটেন্ট পাওয়া যায়নি!");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("ব্রাউজারের পপ-আপ ব্লক করা আছে! অনুগ্রহ করে পপ-আপ আনব্লক করুন।");
      return;
    }

    const cssSize = printLayout.size;
    const cssOrientation = printLayout.orientation;
    const cssMargin = printLayout.margin;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${docTitle} - ${institution.nameBn}</title>
        <style>
          @page {
            size: ${cssSize} ${cssOrientation};
            margin: ${cssMargin};
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Kalpurush', 'Nikosh', Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            padding: 0;
            line-height: 1.5;
            font-size: 11pt;
          }
          .no-print {
            display: none !important;
          }
          .print-header {
            text-align: center;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 8px;
            margin-bottom: 15px;
          }
          .print-header h1 {
            font-size: 17pt;
            font-weight: bold;
            color: #1e3a8a;
            margin: 0;
          }
          .print-header h2 {
            font-size: 10.5pt;
            font-weight: bold;
            color: #334155;
            margin: 2px 0;
            font-family: sans-serif;
          }
          .print-header p {
            font-size: 9.5pt;
            color: #64748b;
            margin: 1px 0;
          }
          .doc-badge {
            text-align: center;
            margin: 10px 0 15px 0;
          }
          .doc-badge span {
            font-size: 12pt;
            font-weight: bold;
            color: #047857;
            border-bottom: 2px solid #047857;
            padding-bottom: 2px;
            text-transform: uppercase;
          }
          .watermark-container {
            position: relative;
          }
          .watermark-bg {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            opacity: 0.06;
            width: 280px;
            pointer-events: none;
            z-index: 0;
          }
          .content-layer {
            position: relative;
            z-index: 1;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            margin-bottom: 12px;
          }
          th, td {
            border: 1px solid #94a3b8;
            padding: 6px 10px;
            font-size: 10.5pt;
          }
          th {
            background-color: #f8fafc !important;
            font-weight: bold;
          }
          .signature-box {
            margin-top: 60px;
            display: flex;
            justify-content: space-between;
            page-break-inside: avoid;
          }
          .sign-col {
            text-align: center;
            width: 28%;
            border-top: 1px dashed #64748b;
            padding-top: 5px;
            font-size: 10pt;
          }
        </style>
      </head>
      <body>
        <div class="print-header">
          <h1>${institution.nameBn}</h1>
          <h2>${institution.nameEn}</h2>
          <p>${institution.address} | ${institution.emailWebsite}</p>
        </div>

        <div class="doc-badge">
          <span>${docTitle}</span>
        </div>

        <div class="watermark-container">
          <div class="content-layer">
            ${targetElement.innerHTML}
          </div>
        </div>

        <div class="signature-box">
          <div class="sign-col">শিক্ষার্থী / অভিভাবকের স্বাক্ষর</div>
          <div class="sign-col">যাচাইকারীর স্বাক্ষর</div>
          <div class="sign-col">অধ্যক্ষ / পরিচালক</div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 300);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="flex h-full min-h-[600px] bg-slate-100 text-slate-800 font-sans overflow-hidden rounded-2xl border border-slate-200">
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* সাইডবার */}
      <aside className="w-60 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-indigo-300">একাডেমিক ইআরপি</h2>
          <p className="text-[10px] text-slate-400">অফিসিয়াল লেটারহেড ও প্রিন্ট সিস্টেম</p>
        </div>

        <nav className="p-3 space-y-1.5 text-xs font-semibold flex-1">
          <button
            onClick={() => setActiveTab("students")}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-indigo-600 text-white font-bold shadow text-left cursor-pointer"
          >
            <Users size={16} /> <span>শিক্ষার্থী ডাটাবেজ ও প্রোফাইল</span>
          </button>
        </nav>

        <div className="p-3 border-t border-slate-800 text-[10px] text-slate-400 text-center">
          প্রিন্ট ড্রাইভার v3.0 সক্রিয়
        </div>
      </aside>

      {/* মূল ওয়ার্কস্পেস */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <div className="p-6 flex-1 space-y-5">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Users className="text-indigo-600" size={20} /> শিক্ষার্থী প্রোফাইল ও অফিশিয়াল প্রিন্টার হাব
              </h2>
              <p className="text-[11px] text-slate-400">ভর্তি ফরম, বিস্তারিত প্রোফাইল ও প্রশংসাপত্র প্রিন্ট করুন</p>
            </div>
            <button
              onClick={() => showNotify("সকল শিক্ষার্থীর রেজিস্টার আপডেট হয়েছে")}
              className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow"
            >
              <Users size={14} /> মোট {studentsList.length} জন শিক্ষার্থী
            </button>
          </div>

          {/* শিক্ষার্থী তালিকা টেবিল */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 border-b font-bold text-slate-600">
                <tr>
                  <th className="p-3">আইডি ও নাম</th>
                  <th className="p-3">কোর্স ও ব্যাচ</th>
                  <th className="p-3">মোবাইল</th>
                  <th className="p-3">পিতার নাম</th>
                  <th className="p-3 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentsList.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-indigo-700">
                      {stu.nameBn} <span className="font-mono text-slate-400 font-normal">({stu.id})</span>
                    </td>
                    <td className="p-3">{stu.courseName} - {stu.batch}</td>
                    <td className="p-3 font-mono">{stu.studentPhone}</td>
                    <td className="p-3">{stu.fatherNameBn}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          setActiveStudentModal(stu);
                          setModalSubTab("profile");
                        }}
                        className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition"
                      >
                        <Printer size={14} /> ভর্তি ফরম ও প্রশংসাপত্র
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* =========================================================================
          মোডাল: ভর্তি ফরম ও প্রোফাইল / প্রশংসাপত্র ও ডায়নামিক প্রিন্ট কন্ট্রোল
      ========================================================================= */}
      {activeStudentModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full border border-slate-300 shadow-2xl p-6 space-y-4 my-auto">
            {/* শীর্ষ ট্যাব ও ক্লোজ বাটন */}
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setModalSubTab("profile")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    modalSubTab === "profile"
                      ? "bg-indigo-600 text-white shadow-md"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  ভর্তি ফরম ও প্রোফাইল
                </button>
                <button
                  onClick={() => setModalSubTab("testimonial")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    modalSubTab === "testimonial"
                      ? "bg-indigo-600 text-white shadow-md"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  প্রশংসাপত্র
                </button>
              </div>

              <button
                onClick={() => setActiveStudentModal(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* প্রিন্ট লেআউট সেটিংস ও প্রিন্ট বাটন বার */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-3 text-xs">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-bold text-indigo-900 flex items-center gap-1.5">
                  <Sliders size={14} /> প্রিন্ট লেআউট সেটিংস:
                </span>

                {/* পেপার সাইজ */}
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-600 font-medium">সাইজ:</span>
                  <select
                    value={printLayout.size}
                    onChange={(e) => setPrintLayout({ ...printLayout, size: e.target.value })}
                    className="border border-slate-300 p-1.5 rounded-lg bg-white font-bold outline-none cursor-pointer"
                  >
                    <option value="A4">A4 (পেপার)</option>
                    <option value="legal">Legal (লিগ্যাল)</option>
                    <option value="letter">Letter (লেটার)</option>
                  </select>
                </div>

                {/* ওরিয়েন্টেশন */}
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-600 font-medium">ওরিয়েন্টেশন:</span>
                  <select
                    value={printLayout.orientation}
                    onChange={(e) => setPrintLayout({ ...printLayout, orientation: e.target.value })}
                    className="border border-slate-300 p-1.5 rounded-lg bg-white font-bold outline-none cursor-pointer"
                  >
                    <option value="portrait">পোর্ট্রেট (Portrait)</option>
                    <option value="landscape">ল্যান্ডস্কেপ (Landscape)</option>
                  </select>
                </div>

                {/* মার্জিন */}
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-600 font-medium">মার্জিন:</span>
                  <select
                    value={printLayout.margin}
                    onChange={(e) => setPrintLayout({ ...printLayout, margin: e.target.value })}
                    className="border border-slate-300 p-1.5 rounded-lg bg-white font-bold outline-none cursor-pointer"
                  >
                    <option value="15mm">নরমাল (15mm)</option>
                    <option value="10mm">ন্যারো (10mm)</option>
                    <option value="20mm">ওয়াইড (20mm)</option>
                    <option value="5mm">ন্যূনতম (5mm)</option>
                  </select>
                </div>
              </div>

              {/* সরাসরি প্রিন্ট করুন বাটন */}
              <button
                onClick={() =>
                  executeDynamicPrint(
                    "printable-student-card-area-hub",
                    modalSubTab === "profile" ? "শিক্ষার্থী ভর্তি বিবরণী" : "প্রশংসাপত্র (Testimonial)"
                  )
                }
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-2 shadow-md transition cursor-pointer"
              >
                <Printer size={15} /> প্রিন্ট করুন
              </button>
            </div>

            {/* প্রিন্টযোগ্য মূল কার্ড */}
            <div
              id="printable-student-card-area-hub"
              className="bg-white p-8 rounded-2xl border border-slate-300 shadow-sm space-y-6 relative overflow-hidden"
            >
              {/* লেটারহেড */}
              <div className="text-center space-y-1 pb-4 border-b-2 border-slate-900">
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 bg-emerald-700 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow">
                    B
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900 leading-tight">{institution.nameBn}</h2>
                    <p className="text-[11px] font-bold text-slate-700 tracking-wider font-sans">{institution.nameEn}</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600">{institution.address}</p>
                <p className="text-[10px] text-slate-500 font-mono">{institution.emailWebsite}</p>
              </div>

              {/* ওয়াটারমার্ক ও টাইটেল */}
              <div className="text-center">
                <span className="text-xs font-bold text-emerald-800 border-b-2 border-emerald-800 pb-0.5 uppercase tracking-wide">
                  {modalSubTab === "profile" ? "শিক্ষার্থী ভর্তি বিবরণী" : "প্রশংসাপত্র ও চরিত্র সনদ"}
                </span>
              </div>

              {/* ট্যাব ১: ভর্তি ফরম ও প্রোফাইল ভিউ */}
              {modalSubTab === "profile" && (
                <div className="space-y-6 text-xs">
                  {/* ফটো ও মূল কোর্স তথ্য গ্রিড */}
                  <div className="flex justify-between items-start border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-24 border-2 border-slate-300 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                        {activeStudentModal.photo ? (
                          <img src={activeStudentModal.photo} alt="Photo" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl">👨‍🎓</span>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <h3 className="text-base font-bold text-slate-900">{activeStudentModal.nameBn}</h3>
                        <p className="text-xs font-mono font-bold text-slate-600 uppercase">{activeStudentModal.nameEn}</p>
                        <p className="text-xs font-mono font-bold text-indigo-700">আইডি: {activeStudentModal.id}</p>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <p><strong>কোর্স:</strong> <span className="text-indigo-900 font-bold">{activeStudentModal.courseName}</span></p>
                      <p><strong>ব্যাচ:</strong> {activeStudentModal.batch} | <strong>সেশন:</strong> {activeStudentModal.session}</p>
                      <p><strong>ভর্তির তারিখ:</strong> {activeStudentModal.admissionDate}</p>
                    </div>
                  </div>

                  {/* বিস্তারিত ব্যক্তিগত ও ঠিকানা টেবিল */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/50">
                      <h4 className="font-bold text-slate-800 border-b pb-1 text-xs text-indigo-900">ব্যক্তিগত ও পারিবারিক তথ্য</h4>
                      <p><strong>জন্ম তারিখ:</strong> {activeStudentModal.dob}</p>
                      <p><strong>পিতার নাম:</strong> {activeStudentModal.fatherNameBn}</p>
                      <p><strong>মাতার নাম:</strong> {activeStudentModal.motherNameBn}</p>
                      <p><strong>মোবাইল নম্বর:</strong> {activeStudentModal.studentPhone}</p>
                      <p><strong>রক্তের গ্রুপ:</strong> {activeStudentModal.bloodGroup} | <strong>ধর্ম:</strong> {activeStudentModal.religion}</p>
                    </div>

                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/50">
                      <h4 className="font-bold text-slate-800 border-b pb-1 text-xs text-indigo-900">ঠিকানা ও অভিভাবক</h4>
                      <p><strong>বর্তমান ঠিকানা:</strong> {activeStudentModal.presentAddress}</p>
                      <p><strong>স্থায়ী ঠিকানা:</strong> {activeStudentModal.permanentAddress}</p>
                      <p><strong>অভিভাবকের মোবাইল:</strong> {activeStudentModal.guardianPhone}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* ট্যাব ২: প্রশংসাপত্র ভিউ */}
              {modalSubTab === "testimonial" && (
                <div className="space-y-6 text-xs py-4 leading-relaxed">
                  <div className="p-6 border border-slate-200 rounded-xl bg-slate-50/40 space-y-4">
                    <p className="text-sm text-justify leading-loose">
                      এই মর্মে প্রত্যয়ন করা যাইতেছে যে, <strong>{activeStudentModal.nameBn}</strong> (English: <strong>{activeStudentModal.nameEn}</strong>), 
                      পিতা: <strong>{activeStudentModal.fatherNameBn}</strong>, মাতা: <strong>{activeStudentModal.motherNameBn}</strong>, 
                      অত্র প্রতিষ্ঠানের <strong>{activeStudentModal.courseName}</strong> কোর্সের <strong>{activeStudentModal.batch}</strong> ব্যাচের 
                      (শিক্ষাবর্ষ: <strong>{activeStudentModal.session}</strong>) একজন নিয়মিত ও মনোযোগী শিক্ষার্থী ছিলেন। তাহার শিক্ষার্থী আইডি নম্বর <strong>{activeStudentModal.id}</strong>।
                    </p>
                    <p className="text-sm text-justify leading-loose">
                      অধ্যয়নকালীন সময়ে সে প্রতিষ্ঠানের সকল নিয়ম-শৃঙ্খলা মানিয়া চলিয়াছে এবং তাহার নৈতিক চরিত্র ও স্বভাব সন্তোষজনক ছিল। আমার জানামতে সে রাষ্ট্র বা প্রতিষ্ঠানবিরোধী কোনো কার্যকলাপে জড়িত ছিল না।
                    </p>
                    <p className="text-sm font-semibold pt-2">
                      আমি তাহার জীবনের সর্বাঙ্গীন উন্নতি ও ভবিষ্যৎ উজ্জ্বল সাফল্য কামনা করি।
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
