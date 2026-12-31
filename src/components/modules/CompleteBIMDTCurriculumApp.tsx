import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Users,
  UserPlus,
  CreditCard,
  Printer,
  FileDown,
  Trash2,
  BookOpen,
  CheckCircle2,
  Download,
  Upload,
  Plus,
  FileText,
  FileCode,
  Eye,
  X,
  Check,
  Edit3
} from "lucide-react";
import CurriculumArchive from "./CurriculumArchive";

// আইএইচটি ও বিএসসি কোর্স তালিকা
const IHT_COURSES = [
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)",
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)",
  "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং",
  "ডিপ্লোমা ইন রেডিওথেরাপি",
  "ডিপ্লোমা ইন ফিজিওথেরাপী",
  "ডিপ্লোমা ইন ফার্মেসী",
  "ডিপ্লোমা ইন ওটিএ (OTA)",
  "ডিপ্লোমা ইন আইসিএ (ICA)",
  "ডিপ্লোমা ইন স্যানিটারি ইন্সপেক্টরশিপ",
  "বি.এস.সি ইন ল্যাবরেটরি টেকনোলজি",
  "বি.এস.সি ইন ডেন্টাল টেকনোলজি",
  "বি.এস.সি ইন ফিজিওথেরাপী",
  "বি.এস.সি ইন ফার্মেসী"
];

interface SubjectItem {
  code: string;
  name: string;
  sem: string;
  credit: number;
  type: string;
}

type CurriculumDatabase = Record<string, Record<string, SubjectItem[]>>;

interface CurriculumFile {
  id: string;
  course: string;
  year: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  uploadDate: string;
  dataUrl: string;
}

// প্রাথমিক কারিকুলাম ডাটা
const INITIAL_CURRICULUM: CurriculumDatabase = {
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)": {
    "১ম বর্ষ": [
      { code: "67111", name: "ডেন্টাল অ্যানাটমি ও ফিজিওলজি", sem: "১ম বর্ষ (১ম সেমিস্টার)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67112", name: "ওরাল হিস্টোলজি এন্ড এমব্রায়োলজি", sem: "১ম বর্ষ (২য় সেমিস্টার)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67113", name: "ডেন্টাল ম্যাটেরিয়ালস সায়েন্স", sem: "১ম বর্ষ (১ম সেমিস্টার)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "২য় বর্ষ": [
      { code: "67211", name: "প্রস্থোডন্টিক টেকনোলজি ১", sem: "২য় বর্ষ (৩য় সেমিস্টার)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67212", name: "কনজারভেティブ ডেন্টিস্ট্রি", sem: "২য় বর্ষ (৪র্থ সেমিস্টার)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "৩য় বর্ষ": [
      { code: "67311", name: "ক্রাউন ও ব্রিজ টেকনোলজি", sem: "৩য় বর্ষ (৫ম সেমিস্টার)", credit: 4, type: "বাধ্যতামূলক" }
    ],
    "৪র্থ বর্ষ": [
      { code: "67411", name: "ম্যাক্সিলোফেসিয়াল প্রস্থেটিক্স ও ইমপ্লান্ট", sem: "৪র্থ বর্ষ (৭ম সেমিস্টার)", credit: 4, type: "বাধ্যতামূলক" }
    ]
  }
};

export default function CompleteBIMDTErpApp() {
  const [activeSubTab, setActiveSubTab] = useState("students");
  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // প্রতিষ্ঠান তথ্য
  const [institution] = useState(() => {
    const saved = localStorage.getItem("erp_institution_info");
    return saved
      ? JSON.parse(saved)
      : {
          nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
          nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
          address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ।",
          emailWebsite: "info.bimdt@gmail.com | www.bimdt.edu.bd"
        };
  });

  // কারিকুলাম সিলেবাস ডাটা
  const [curriculumData, setCurriculumData] = useState<CurriculumDatabase>(() => {
    const saved = localStorage.getItem("erp_curriculum_database");
    return saved ? JSON.parse(saved) : INITIAL_CURRICULUM;
  });

  // আপলোড করা কারিকুলাম ফাইল আর্কাইভ (স্ক্রিনশটে থাকা ৪টি ফাইলের ডিফল্ট ডাটা সহ)
  const [curriculumFiles, setCurriculumFiles] = useState<CurriculumFile[]>(() => {
    const saved = localStorage.getItem("erp_curriculum_uploaded_files");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "FILE-101",
            course: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি (DDT)",
            year: "১ম বর্ষ",
            fileName: "Curriculum for Diploma In Dental Technology (DDT) .pdf",
            fileSize: "574.1 KB",
            fileType: "PDF",
            uploadDate: "১৮/৯/২০২৬",
            dataUrl: ""
          },
          {
            id: "FILE-102",
            course: "ডিপ্লোমা ইন মেডিকেল ল্যাবরেটরি টেকনোলজি (DMLT)",
            year: "১ম বর্ষ",
            fileName: "Curriculum for Diploma In Medical Laboratory Technology (DMLT) .pdf",
            fileSize: "1360.3 KB",
            fileType: "PDF",
            uploadDate: "১৮/৯/২০২৬",
            dataUrl: ""
          },
          {
            id: "FILE-103",
            course: "বি.এস.সি ইন ডেন্টাল টেকনোলজি",
            year: "১ম বর্ষ",
            fileName: "BSc In Dental_Syllabus.doc",
            fileSize: "159.0 KB",
            fileType: "WORD",
            uploadDate: "১৭/৯/২০২৬",
            dataUrl: ""
          },
          {
            id: "FILE-104",
            course: "বি.এস.সি ইন ল্যাবরেটরি টেকনোলজি",
            year: "১ম বর্ষ",
            fileName: "BSc In Lab Syllabus.doc",
            fileSize: "142.0 KB",
            fileType: "WORD",
            uploadDate: "১৭/৯/২০২৬",
            dataUrl: ""
          }
        ];
  });

  // =========================================================================
  // বেগুনী ঘরের নাম সরাসরি টাইপ করে পরিবর্তন করার স্টেট
  // =========================================================================
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [editedCourseName, setEditedCourseName] = useState<string>("");

  const handleStartEdit = (file: CurriculumFile) => {
    setEditingFileId(file.id);
    setEditedCourseName(file.course || "");
  };

  const handleSaveCourseName = (fileId: string) => {
    if (!editedCourseName.trim()) {
      alert("কোর্সের নাম ফাঁকা রাখা যাবে না!");
      return;
    }
    const updated = curriculumFiles.map((f) =>
      f.id === fileId ? { ...f, course: editedCourseName.trim() } : f
    );
    setCurriculumFiles(updated);
    localStorage.setItem("erp_curriculum_uploaded_files", JSON.stringify(updated));
    setEditingFileId(null);
    showNotify("কোর্স কারিকুলামের নাম সফলভাবে আপডেট ও সেভ হয়েছে!");
  };

  // ফিল্টার ও সেটিংস স্টেট
  const [selectedCourse, setSelectedCourse] = useState("ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)");
  const [selectedYear, setSelectedYear] = useState("১ম বর্ষ");
  const [printLayout] = useState({ size: "A4", orientation: "portrait", margin: "15mm" });

  // মোডাল ও ভিউয়ার স্টেট
  const [isInputModalOpen, setIsInputModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [activeViewingFile, setActiveViewingFile] = useState<CurriculumFile | null>(null);
  const [newSubject, setNewSubject] = useState<SubjectItem>({ code: "", name: "", sem: "১ম বর্ষ (১ম সেমিস্টার)", credit: 3, type: "বাধ্যতামূলক" });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem("erp_curriculum_database", JSON.stringify(curriculumData));
  }, [curriculumData]);

  useEffect(() => {
    localStorage.setItem("erp_curriculum_uploaded_files", JSON.stringify(curriculumFiles));
  }, [curriculumFiles]);

  const currentSubjectList = useMemo(() => {
    if (curriculumData[selectedCourse] && curriculumData[selectedCourse][selectedYear]) {
      return curriculumData[selectedCourse][selectedYear];
    }
    return [];
  }, [curriculumData, selectedCourse, selectedYear]);

  // নতুন বিষয় সেভ
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.code || !newSubject.name) return alert("বিষয় কোড ও নাম পূরণ করুন!");

    const updated = { ...curriculumData };
    if (!updated[selectedCourse]) updated[selectedCourse] = { "১ম বর্ষ": [], "২য় বর্ষ": [], "৩য় বর্ষ": [], "৪র্থ বর্ষ": [] };
    if (!updated[selectedCourse][selectedYear]) updated[selectedCourse][selectedYear] = [];

    updated[selectedCourse][selectedYear].push({ ...newSubject });
    setCurriculumData(updated);
    showNotify("নতুন বিষয় সফলভাবে কারিকুলামে সংরক্ষিত হয়েছে!");
    setNewSubject({ code: "", name: "", sem: `${selectedYear} (১ম পর্ব)`, credit: 3, type: "বাধ্যতামূলক" });
    setIsInputModalOpen(false);
  };

  const handleDeleteSubject = (code: string) => {
    if (window.confirm("আপনি কি এই বিষয়টি মুছে ফেলতে চান?")) {
      const updated = { ...curriculumData };
      updated[selectedCourse][selectedYear] = updated[selectedCourse][selectedYear].filter((s) => s.code !== code);
      setCurriculumData(updated);
      showNotify("বিষয়টি মুছে ফেলা হয়েছে!");
    }
  };

  // নতুন ফাইল আপলোড
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) return;

    files.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const isDoc = file.name.endsWith(".docx") || file.name.endsWith(".doc");
        // ফাইলের নাম থেকে স্বয়ংক্রিয়ভাবে ক্লিন কোর্সের নাম তৈরি
        let autoName = selectedCourse;
        if (file.name.toLowerCase().includes("dental")) autoName = "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি (DDT)";
        else if (file.name.toLowerCase().includes("lab")) autoName = "ডিপ্লোমা ইন ল্যাবরেটরি টেকনোলজি (DMLT)";

        const newFileRecord: CurriculumFile = {
          id: `FILE-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          course: autoName,
          year: selectedYear,
          fileName: file.name,
          fileSize: (file.size / 1024).toFixed(1) + " KB",
          fileType: file.name.endsWith(".pdf") ? "PDF" : (isDoc ? "WORD" : "OTHER"),
          dataUrl: (reader.result || "") as string,
          uploadDate: new Date().toLocaleDateString("bn-BD")
        };
        setCurriculumFiles((prev) => [newFileRecord, ...prev]);
      };
      reader.readAsDataURL(file);
    });

    showNotify("কারিকুলাম ফাইল সফলভাবে ইনপুট হয়েছে!");
    setIsUploadModalOpen(false);
  };

  // কোনো পপ-আপ ছাড়া ইনস্ট্যান্ট এবং নিশ্চিত ডিলিট ফাংশন
  const handleForceDeleteFile = (fileIndex: number) => {
    setCurriculumFiles((prevFiles) => {
      const updated = prevFiles.filter((_, i) => i !== fileIndex);
      // সরাসরি লোকাল স্টোরেজে নতুন লিস্ট সেভ
      localStorage.setItem("erp_curriculum_uploaded_files", JSON.stringify(updated));
      return updated;
    });

    // যদি ওপেন করা ভিউয়ারে এই ফাইলটি থাকে তবে সেটি বন্ধ হবে
    setActiveViewingFile(null);
    showNotify("ফাইলটি সফলভাবে মুছে ফেলা হয়েছে!");
  };

  // ডিলিট হ্যান্ডলার
  const handleDeleteFile = (target: string | CurriculumFile) => {
    const fileId = typeof target === "string" ? target : target.id;
    const targetFile = curriculumFiles.find((f) => f.id === fileId);
    const fileName = targetFile?.fileName || "ফাইলটি";
    if (window.confirm(`আপনি কি নিশ্চিতভাবে "${fileName}" মুছে ফেলতে চান?`)) {
      const updatedFiles = curriculumFiles.filter((f) => f.id !== fileId);
      localStorage.setItem("erp_curriculum_uploaded_files", JSON.stringify(updatedFiles));
      setCurriculumFiles(updatedFiles);
      if (activeViewingFile?.id === fileId) {
        setActiveViewingFile(null);
      }
      showNotify("ফাইলটি সফলভাবে মুছে ফেলা হয়েছে!");
    }
  };

  // প্রিন্ট ইঞ্জিন
  const executePrint = (elementId: string, docTitle: string) => {
    const el = document.getElementById(elementId);
    if (!el) return;

    const printWin = window.open("", "_blank");
    if (!printWin) return;
    printWin.document.write(`
      <html>
        <head>
          <title>${docTitle} - ${institution.nameBn}</title>
          <style>
            @page { size: ${printLayout.size} ${printLayout.orientation}; margin: ${printLayout.margin}; }
            body { font-family: 'Nikosh', 'Kalpurush', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            th, td { border: 1px solid #64748b; padding: 6px 10px; font-size: 11pt; text-align: left; }
            th { background-color: #f1f5f9; }
            .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 15px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2 style="margin:0; color:#1e3a8a;">${institution.nameBn}</h2>
            <p style="margin:2px 0;">${institution.address} | ${institution.emailWebsite}</p>
            <h3 style="margin:4px 0; color:#047857;">${docTitle}</h3>
          </div>
          ${el.innerHTML}
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div className="flex h-screen bg-slate-100 text-slate-800 font-sans overflow-hidden">
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* সাইডবার মেনু */}
      <aside className="w-60 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-indigo-300">একাডেমিক ইআরপি</h2>
          <p className="text-[10px] text-slate-400">অফিসিয়াল লেটারহেড ও জলছাপ সিস্টেম</p>
        </div>

        <nav className="p-3 space-y-1.5 text-xs font-semibold flex-1">
          <button
            onClick={() => setActiveSubTab("students")}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-slate-300 hover:bg-slate-800 transition text-left cursor-pointer"
          >
            <Users size={15} /> <span>শিক্ষার্থী ডাটাবেজ</span>
          </button>
          <button
            onClick={() => setActiveSubTab("curriculum")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition text-left cursor-pointer ${
              activeSubTab === "curriculum" ? "bg-indigo-600 text-white font-bold shadow" : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <BookOpen size={15} /> <span>কারিকুলাম ও বইয়ের তালিকা</span>
          </button>
        </nav>
      </aside>

      {/* মূল ওয়ার্কস্পেস */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <div className="p-6 flex-1 space-y-5">
          {/* হেডার টাইটেল ও অ্যাকশন কন্ট্রোল */}
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <BookOpen className="text-indigo-600" size={20} /> ৪-বছরের কারিকুলাম ও বইয়ের তালিকা
              </h2>
              <p className="text-[11px] text-slate-400">প্রতিটি কোর্সের কারিকুলাম ফাইল ও ফোল্ডার সংরক্ষণাগার</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
              >
                <Upload size={14} /> কারিকুলাম ফাইল/ফোল্ডার ইনপুট
              </button>
              <button
                onClick={() => setIsInputModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
              >
                <Plus size={14} /> নতুন বিষয় যুক্ত করুন
              </button>
            </div>
          </div>

          {/* ফিল্টার কন্ট্রোল বার */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap justify-between items-center gap-4 text-xs">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">কোর্স:</span>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="border border-slate-300 p-1.5 rounded-lg bg-white font-bold text-indigo-700 outline-none cursor-pointer max-w-xs"
                >
                  {IHT_COURSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">বর্ষ নির্বাচন:</span>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="border border-slate-300 p-1.5 rounded-lg bg-white font-bold text-slate-700 outline-none cursor-pointer"
                >
                  {["১ম বর্ষ", "২য় বর্ষ", "৩য় বর্ষ", "৪র্থ বর্ষ"].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => executePrint("curriculum-print-sheet", `${selectedCourse} (${selectedYear}) কারিকুলাম`)}
              className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Printer size={14} /> প্রিন্ট করুন
            </button>
          </div>

          {/* কারিকুলাম সিলেবাস টেবিল ভিউ */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6" id="curriculum-print-sheet">
            <div className="text-center space-y-1 pb-4 border-b border-slate-200">
              <div className="flex items-center justify-center gap-3">
                <div className="w-11 h-11 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow">
                  B
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">{institution.nameBn}</h3>
                  <p className="text-[10px] font-bold text-slate-600 tracking-wider font-sans">{institution.nameEn}</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">{institution.address}</p>
              <div className="pt-2">
                <span className="text-xs font-bold text-indigo-700 border-b-2 border-indigo-700 pb-0.5 uppercase tracking-wide">
                  অনুমোদিত একাডেমিক সিলেবাস • {selectedCourse} ({selectedYear})
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-300 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-300 font-bold">
                  <tr>
                    <th className="p-3 w-28">কোড</th>
                    <th className="p-3">বিষয়ের নাম</th>
                    <th className="p-3 w-48">বর্ষ ও সেমিস্টার</th>
                    <th className="p-3 w-20 text-center">ক্রেডিট</th>
                    <th className="p-3 w-28">ধরন</th>
                    <th className="p-3 w-16 text-center no-print">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {currentSubjectList.map((sub) => (
                    <tr key={sub.code} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-indigo-700">{sub.code}</td>
                      <td className="p-3 font-semibold text-slate-800">{sub.name}</td>
                      <td className="p-3 text-slate-600">{sub.sem}</td>
                      <td className="p-3 text-center font-bold text-slate-700">{sub.credit}</td>
                      <td className="p-3">
                        <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-200">
                          {sub.type}
                        </span>
                      </td>
                      <td className="p-3 text-center no-print">
                        <button
                          onClick={() => handleDeleteSubject(sub.code)}
                          className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {currentSubjectList.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-400 font-medium">
                        এই বর্ষের জন্য কোনো বিষয় তালিকাভুক্ত নেই। ওপরের "নতুন বিষয় যুক্ত করুন" বাটনে চাপ দিয়ে যোগ করুন।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* কোর্স কারিকুলাম ফাইল ও ফোল্ডার সংগ্রহশালা (বর্ষের ব্যাজ ছাড়া ও সরাসরি এডিট সুবিধা সহ) */}
          <CurriculumArchive />
        </div>
      </main>

      {/* ফাইল ভিউয়ার মোডাল */}
      {activeViewingFile && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-5xl w-full h-[90vh] p-6 border shadow-2xl flex flex-col text-xs space-y-4">
            <div className="flex justify-between items-center border-b pb-3 shrink-0">
              <div>
                <h3 className="text-sm font-bold text-slate-800">{activeViewingFile.fileName}</h3>
                <p className="text-[11px] text-slate-500">{activeViewingFile.course} ({activeViewingFile.year})</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveViewingFile(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 p-2">
              {activeViewingFile.dataUrl ? (
                <iframe src={activeViewingFile.dataUrl} className="w-full h-full rounded-lg bg-white border-0" title="Reader" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-white rounded-lg p-6 text-center space-y-3">
                  <FileText size={48} className="text-indigo-600" />
                  <h4 className="font-bold text-sm text-slate-800">{activeViewingFile.fileName}</h4>
                  <p className="text-slate-500 max-w-md text-[11px]">
                    কোর্স: {activeViewingFile.course} | বর্ষ: {activeViewingFile.year}
                  </p>
                  <div className="p-3 bg-slate-50 border rounded-lg text-slate-600 text-[11px]">
                    ফাইলটি লোকাল প্রজেক্ট ডিরেক্টরি থেকে সংযুক্ত। আপনি সরাসরি অফলাইন ফাইল এক্সপ্লোরার থেকেও এটি ওপেন করতে পারেন।
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ফাইল আপলোড মোডাল */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Upload size={16} className="text-emerald-600" /> কারিকুলাম ডকুমেন্ট ইনপুট
              </h3>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 text-center">
              <div className="border-2 border-dashed border-indigo-200 rounded-xl p-6 bg-indigo-50/30 space-y-2">
                <FileText size={36} className="mx-auto text-indigo-500" />
                <h4 className="font-bold text-slate-800">স্ক্যানকৃত PDF অথবা Word (.docx) ফাইল নির্বাচন করুন</h4>
                <input
                  type="file"
                  ref={fileInputRef}
                  multiple
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow cursor-pointer inline-flex items-center gap-1.5"
                >
                  <FileDown size={14} /> ফাইল নির্বাচন করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* নতুন বিষয় এন্ট্রি মোডাল */}
      {isInputModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Plus size={16} className="text-indigo-600" /> নতুন বিষয় যুক্ত করুন
              </h3>
              <button onClick={() => setIsInputModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="space-y-3">
              <div>
                <label className="block font-bold mb-1 text-slate-600">বিষয় কোড *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: 67111"
                  value={newSubject.code}
                  onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                  className="w-full border p-2 rounded-lg font-mono font-bold text-indigo-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-600">বিষয়ের নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: ডেন্টাল অ্যানাটমি ও ফিজিওলজি"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                  className="w-full border p-2 rounded-lg outline-none font-semibold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-600">বর্ষ ও সেমিস্টার</label>
                  <input
                    type="text"
                    value={newSubject.sem}
                    onChange={(e) => setNewSubject({ ...newSubject, sem: e.target.value })}
                    className="w-full border p-2 rounded-lg outline-none text-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-slate-600">ক্রেডিট</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newSubject.credit}
                    onChange={(e) => setNewSubject({ ...newSubject, credit: Number(e.target.value) })}
                    className="w-full border p-2 rounded-lg font-mono outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsInputModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl font-bold shadow cursor-pointer flex items-center gap-1.5"
                >
                  <Plus size={14} /> সেভ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
