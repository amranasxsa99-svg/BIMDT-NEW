import React, { useState, useEffect } from "react";
import {
  FileText,
  FileCode,
  Eye,
  Download,
  Trash2,
  Edit2,
  Check,
  X,
  Plus,
  BookOpen
} from "lucide-react";

export interface CurriculumFileItem {
  id: string | number;
  courseName: string;
  course?: string;
  fileName: string;
  fileSize: string;
  uploadDate: string;
  fileType: "pdf" | "doc" | "PDF" | "DOC" | string;
  dataUrl?: string;
}

const DEFAULT_FILES: CurriculumFileItem[] = [
  {
    id: 1,
    courseName: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি (DDT)",
    course: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি (DDT)",
    fileName: "Curriculum for Diploma in Dental Technology (DDT) .pdf",
    fileSize: "574.1 KB",
    uploadDate: "১৮/৯/২০২৬",
    fileType: "pdf",
    dataUrl: ""
  },
  {
    id: 2,
    courseName: "ডিপ্লোমা ইন মেডিকেল ল্যাবরেটরি টেকনোলজি (DMLT)",
    course: "ডিপ্লোমা ইন মেডিকেল ল্যাবরেটরি টেকনোলজি (DMLT)",
    fileName: "Curriculum for Diploma In Medical Laboratory Technology (DMLT) .pdf",
    fileSize: "1360.3 KB",
    uploadDate: "১৮/৯/২০২৬",
    fileType: "pdf",
    dataUrl: ""
  },
  {
    id: 3,
    courseName: "বি.এস.সি ইন ডেন্টাল টেকনোলজি",
    course: "বি.এস.সি ইন ডেন্টাল টেকনোলজি",
    fileName: "BSc In Dental_Syllabus.doc",
    fileSize: "159.0 KB",
    uploadDate: "১৭/৯/২০২৬",
    fileType: "doc",
    dataUrl: ""
  },
  {
    id: 4,
    courseName: "বি.এস.সি ইন ল্যাবরেটরি টেকনোলজি",
    course: "বি.এস.সি ইন ল্যাবরেটরি টেকনোলজি",
    fileName: "BSc In Lab Syllabus.doc",
    fileSize: "142.0 KB",
    uploadDate: "১৭/৯/২০২৬",
    fileType: "doc",
    dataUrl: ""
  }
];

export default function CurriculumArchive({ className = "" }: { className?: string }) {
  // কারিকুলাম ফাইল ও কোর্সের নাম স্টেট (localStorage সহ)
  const [curriculumFiles, setCurriculumFiles] = useState<CurriculumFileItem[]>(() => {
    try {
      const savedArchive = localStorage.getItem("bimdt_curriculum_archive");
      if (savedArchive) {
        const parsed = JSON.parse(savedArchive);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) => ({
            ...item,
            courseName: item.courseName || item.course || "কোর্স কারিকুলাম",
            course: item.course || item.courseName || "কোর্স কারিকুলাম"
          }));
        }
      }

      const savedErp = localStorage.getItem("erp_curriculum_uploaded_files");
      if (savedErp) {
        const parsed = JSON.parse(savedErp);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) => ({
            ...item,
            courseName: item.course || item.courseName || "কোর্স কারিকুলাম",
            course: item.course || item.courseName || "কোর্স কারিকুলাম"
          }));
        }
      }
    } catch (e) {
      console.error("Error loading curriculum archive from storage:", e);
    }
    return DEFAULT_FILES;
  });

  // লোকাল স্টোরেজে স্থায়ী সংরক্ষণ (bimdt_curriculum_archive এবং erp_curriculum_uploaded_files উভয় কীতে)
  useEffect(() => {
    try {
      localStorage.setItem("bimdt_curriculum_archive", JSON.stringify(curriculumFiles));
      localStorage.setItem("erp_curriculum_uploaded_files", JSON.stringify(curriculumFiles));
    } catch (e) {
      console.error("Error saving curriculum archive:", e);
    }
  }, [curriculumFiles]);

  // এডিট স্টেট
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editingCourseName, setEditingCourseName] = useState("");

  // ফাইল প্রিভিউ মোডাল স্টেট
  const [previewFile, setPreviewFile] = useState<CurriculumFileItem | null>(null);

  const handleStartEdit = (item: CurriculumFileItem) => {
    setEditingId(item.id);
    setEditingCourseName(item.courseName || item.course || "");
  };

  const handleSaveCourseName = (id: string | number) => {
    if (!editingCourseName.trim()) return;
    const updated = curriculumFiles.map((item) =>
      item.id === id
        ? {
            ...item,
            courseName: editingCourseName.trim(),
            course: editingCourseName.trim()
          }
        : item
    );
    setCurriculumFiles(updated);
    setEditingId(null);
  };

  const handleDelete = (id: string | number, title: string) => {
    if (window.confirm(`আপনি কি "${title}" ফাইলটি মুছে ফেলতে চান?`)) {
      const updated = curriculumFiles.filter((item) => item.id !== id);
      setCurriculumFiles(updated);
    }
  };

  const handleOpenFile = (item: CurriculumFileItem) => {
    setPreviewFile(item);
  };

  const handleDownload = (item: CurriculumFileItem) => {
    if (item.dataUrl && item.dataUrl.length > 10 && item.dataUrl !== "#") {
      const a = document.createElement("a");
      a.href = item.dataUrl;
      a.download = item.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      // Create a mock downloadable text file
      const content = `বাংলাদেশ ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)\n\nকোর্স: ${item.courseName}\nফাইলের নাম: ${item.fileName}\nসাইজ: ${item.fileSize}\nআপলোড তারিখ: ${item.uploadDate}\n\nঅফিসিয়াল অনুমোদিত কারিকুলাম ও পাঠ্যপুস্তকের তালিকা।`;
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.fileName.replace(/\.(pdf|doc|docx)$/i, "") + "_Curriculum.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className={`bg-[#111827] text-white p-5 rounded-2xl border border-slate-800 space-y-4 shadow-xl ${className}`}>
      {/* হেডার */}
      <div className="flex flex-wrap justify-between items-center border-b border-slate-800 pb-3 gap-2">
        <h3 className="text-sm font-bold flex items-center gap-2 text-slate-100">
          <span className="w-3 h-3 bg-indigo-500 rounded-sm inline-block"></span>
          কোর্স কারিকুলাম ফাইল ও ফোল্ডার সংগ্রহশালা ({curriculumFiles.length}টি)
        </h3>
        <span className="text-[11px] text-slate-400">
          সরাসরি পড়তে "পড়ুন / ওপেন করুন" বাটনে ক্লিক করুন
        </span>
      </div>

      {/* কারিকুলাম কার্ড গ্রিড (২ কলাম) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {curriculumFiles.map((item) => {
          const isPdf =
            item.fileType?.toLowerCase() === "pdf" ||
            item.fileName?.toLowerCase().endsWith(".pdf");

          return (
            <div
              key={item.id}
              className="bg-[#1e293b]/90 border border-slate-700/80 rounded-2xl p-4 flex flex-col justify-between space-y-4 hover:border-indigo-500/50 transition shadow-md"
            >
              {/* শীর্ষ অংশ: আইকন ও কোর্সের নাম (বর্ষ সম্পূর্ণ বাদ দেওয়া হয়েছে এবং এডিট অপশন যোগ করা হয়েছে) */}
              <div className="flex items-start gap-3">
                <div
                  className={`p-3 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                    isPdf
                      ? "bg-rose-600/20 text-rose-500 border border-rose-500/30"
                      : "bg-blue-600/20 text-blue-500 border border-blue-500/30"
                  }`}
                >
                  {isPdf ? <FileText size={24} /> : <FileCode size={24} />}
                </div>

                <div className="flex-1 min-w-0">
                  {/* এডিট স্টেট বনাম ডিসপ্লে স্টেট */}
                  {editingId === item.id ? (
                    <div className="flex items-center gap-2 mb-2 w-full bg-[#0b0f19] p-1.5 rounded-xl border border-indigo-500 shadow-inner">
                      <input
                        type="text"
                        value={editingCourseName}
                        onChange={(e) => setEditingCourseName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveCourseName(item.id);
                          else if (e.key === "Escape") setEditingId(null);
                        }}
                        className="bg-transparent text-white rounded-lg px-2 py-1 text-xs outline-none w-full font-bold focus:ring-1 focus:ring-indigo-400"
                        autoFocus
                        placeholder="কোর্সের নাম লিখুন..."
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveCourseName(item.id)}
                        className="text-emerald-300 hover:text-white p-1.5 bg-emerald-700 hover:bg-emerald-600 rounded-lg border border-emerald-500/50 cursor-pointer transition shrink-0"
                        title="সংরক্ষণ করুন"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-slate-300 hover:text-white p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 cursor-pointer transition shrink-0"
                        title="বাতিল"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="bg-indigo-900/70 text-indigo-200 border border-indigo-700/60 px-2.5 py-0.5 rounded-md font-bold text-[11px]">
                        {item.courseName || item.course}
                      </span>
                      {/* কোর্সের নাম এডিট বাটন */}
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        className="text-amber-400 hover:text-amber-300 bg-amber-950/40 hover:bg-amber-900/60 border border-amber-500/30 px-2 py-0.5 rounded text-[10.5px] font-bold flex items-center gap-1 cursor-pointer transition"
                        title="কোর্সের নাম পরিবর্তন / এডিট করুন"
                      >
                        <Edit2 size={11} />
                        <span>এডিট</span>
                      </button>
                    </div>
                  )}

                  <p className="text-xs font-semibold text-slate-200 truncate pt-0.5" title={item.fileName}>
                    {item.fileName}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                    সাইজ: {item.fileSize} • আপলোড: {item.uploadDate}
                  </p>
                </div>
              </div>

              {/* অ্যাকশন বাটনসমূহ */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => handleOpenFile(item)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition shadow-xs"
                >
                  <Eye size={13} />
                  <span>পড়ুন / ওপেন করুন</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownload(item)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-xl transition cursor-pointer border border-slate-700 hover:text-white"
                  title="ডাউনলোড করুন"
                >
                  <Download size={13} />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.courseName || item.course || "")}
                  className="bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 p-2 rounded-xl transition cursor-pointer border border-slate-700"
                  title="মুছে ফেলুন"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {curriculumFiles.length === 0 && (
        <div className="text-center py-8 text-slate-400 border border-dashed border-slate-800 rounded-xl">
          এখনো কোনো কারিকুলাম ফাইল নেই।
        </div>
      )}

      {/* ফাইল রিডার / ওপেন মোডাল */}
      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#0f172a] border border-slate-700 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-[#1e293b]">
              <div className="flex items-center gap-2">
                <FileText className="text-indigo-400" size={18} />
                <div>
                  <h4 className="text-sm font-bold text-white leading-none">
                    {previewFile.courseName || previewFile.course}
                  </h4>
                  <span className="text-[11px] text-slate-400">{previewFile.fileName}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-300 leading-relaxed bg-[#0b0f19]">
              <div className="bg-indigo-950/40 border border-indigo-500/30 p-4 rounded-xl text-center">
                <p className="text-indigo-300 font-bold text-sm">
                  বাংলাদেশ ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  অনুমোদিত একাডেমিক সিলেবাস ও ৪ বছরের পাঠ্যক্রম নথি
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">কোর্সের নাম:</span>
                  <span className="font-bold text-white">{previewFile.courseName || previewFile.course}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">ফাইলের ধরন:</span>
                  <span className="font-bold uppercase text-indigo-400">{previewFile.fileType}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">ফাইলের আকার:</span>
                  <span className="font-mono text-emerald-400">{previewFile.fileSize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">আপলোডের তারিখ:</span>
                  <span className="text-slate-300">{previewFile.uploadDate}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <h5 className="font-bold text-slate-200 mb-2">সিলেবাস সারসংক্ষেপ ও নির্দেশিকা:</h5>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  <li>বাংলাদেশ স্টেট মেডিকেল ফ্যাকাল্টি ও নার্সিং কাউন্সিলের প্রমিত কারিকুলাম অনুসারে প্রস্তুত।</li>
                  <li>তত্ত্বীয় (Theory) এবং ব্যবহারিক (Practical/Clinical) ক্লাসের সমন্বিত সিলেবাস।</li>
                  <li>প্রতি শিক্ষাবর্ষের ক্রেডিট বণ্টন ও অভ্যন্তরীণ মূল্যায়নের পরিশিষ্ট সংযুক্ত।</li>
                </ul>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-[#1e293b] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownload(previewFile)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download size={14} />
                <span>ডাউনলোড করুন</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
