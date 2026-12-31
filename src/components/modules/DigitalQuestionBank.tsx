import React, { useState, useEffect, useMemo } from "react";
import { saveAs } from "file-saver";
import {
  Folder,
  FolderPlus,
  FileText,
  FileCode,
  Eye,
  FileDown,
  Printer,
  Trash2,
  Pencil,
  AlertTriangle,
  Upload,
  Plus,
  Search,
  BookOpen,
  X,
  Save,
  CheckCircle2,
  Building2,
  Layers,
  GraduationCap,
  Calendar,
  Filter,
  CheckSquare
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ModuleTrashButton } from "../common/ModuleTrashButton";
import { ModuleRecycleBinModal } from "../common/ModuleRecycleBinModal";
import { addToTrash, TrashRecord } from "../../utils/recycleBinStorage";
import { PERMANENT_KEYS, hasPermanentData, isFactoryResetModeActive } from "../../utils/globalPersistence";

// ==========================================
// ১. কারিকুলাম ও বিষয় ডাটাবেজ
// ==========================================
export const CURRICULUM_SUBJECTS_DATA: Record<string, Record<string, { code: string; name: string }[]>> = {
  "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি": {
    "১ম বর্ষ": [
      { code: "67111", name: "Dental Anatomy & Physiology" },
      { code: "67112", name: "Oral Histology & Embryology" },
      { code: "67113", name: "Dental Materials Science" },
      { code: "67114", name: "General Anatomy & Physiology" }
    ],
    "২য় বর্ষ": [
      { code: "67211", name: "Prosthodontics Technology I" },
      { code: "67212", name: "Conservative Dentistry" },
      { code: "67213", name: "Oral Pathology & Microbiology" },
      { code: "67214", name: "Dental Pharmacology" }
    ],
    "৩য় বর্ষ": [
      { code: "67311", name: "Prosthodontics Technology II (Crown & Bridge)" },
      { code: "67312", name: "Orthodontic Technology" },
      { code: "67313", name: "Oral & Maxillofacial Surgery Basics" },
      { code: "67314", name: "Periodontology & Dental Hygiene" }
    ],
    "৪র্থ বর্ষ": [
      { code: "67411", name: "Advanced Complete & Partial Denture" },
      { code: "67412", name: "Maxillofacial Prosthetics & Implants" },
      { code: "67413", name: "Dental Ethics, Jurisprudence & Practice" },
      { code: "67414", name: "Hospital Internship & Comprehensive Clinical Work" }
    ]
  },
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাব)": {
    "১ম বর্ষ": [
      { code: "65111", name: "Human Anatomy & Physiology" },
      { code: "65112", name: "Clinical Biochemistry I" },
      { code: "65113", name: "Laboratory Instruments & Safety" },
      { code: "65114", name: "Community Medicine & First Aid" }
    ],
    "২য় বর্ষ": [
      { code: "65211", name: "Clinical Hematology I" },
      { code: "65212", name: "General Microbiology & Immunology" },
      { code: "65213", name: "Clinical Biochemistry II" },
      { code: "65214", name: "Parasitology & Medical Entomology" }
    ],
    "৩য় বর্ষ": [
      { code: "65311", name: "Blood Banking & Transfusion Medicine" },
      { code: "65312", name: "Systematic Bacteriology & Mycology" },
      { code: "65313", name: "Histopathology & Cytopathology" },
      { code: "65314", name: "Clinical Pathology & Urine Analysis" }
    ],
    "৪র্থ বর্ষ": [
      { code: "65411", name: "Advanced Molecular Diagnostics & Virology" },
      { code: "65412", name: "Clinical Enzymology & Endocrinology" },
      { code: "65413", name: "Lab Management, Quality Control & Ethics" },
      { code: "65414", name: "Hospital Clinical Internship" }
    ]
  }
};

export interface QuestionBankItem {
  id: string;
  course: string;
  year: string;
  subjectCode: string;
  subjectName: string;
  examType: string;
  examYear: string;
  inputType: "file" | "editor";
  title: string;
  contentHtml?: string;
  fileName?: string;
  fileData?: string | null;
  fileType?: string;
  uploadedBy?: string;
  uploadDate?: string;
}

export const DigitalQuestionBank: React.FC = () => {
  const { currentUser, questionBank, setQuestionBank } = useApp();

  // প্রতিষ্ঠান তথ্য
  const [institution] = useState(() => {
    try {
      const saved = localStorage.getItem("erp_institution_info");
      return saved
        ? JSON.parse(saved)
        : {
            nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
            nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
            address: "ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
            emailWebsite: "info@bimdt.edu.bd | www.bimdt.edu.bd",
            logo: ""
          };
    } catch {
      return {
        nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
        nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
        address: "ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
        emailWebsite: "info@bimdt.edu.bd | www.bimdt.edu.bd",
        logo: ""
      };
    }
  });

  // ফিল্টার স্টেট
  const [selectedCourseQB, setSelectedCourseQB] = useState("ডিপ্লোমা ইন ডেন্টাল টেকনোলজি");
  const [selectedYearQB, setSelectedYearQB] = useState("১ম বর্ষ");
  const [selectedSubjectQB, setSelectedSubjectQB] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  // প্রশ্ন ব্যাংক রিপোজিটরি তালিকা (AppContext ও Global Persistence-এ লিফটেড)
  const questionBankList = questionBank as QuestionBankItem[];
  const setQuestionBankList = setQuestionBank as React.Dispatch<React.SetStateAction<QuestionBankItem[]>>;

  useEffect(() => {
    if (
      questionBankList.length === 0 &&
      !hasPermanentData(PERMANENT_KEYS.QUESTION_BANK) &&
      !isFactoryResetModeActive()
    ) {
      setQuestionBankList([
        {
          id: "QB-2026-001",
          course: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
          year: "১ম বর্ষ",
          subjectCode: "67111",
          subjectName: "Dental Anatomy & Physiology",
          examType: "বোর্ড ফাইনাল পরীক্ষা",
          examYear: "২০২৫",
          inputType: "editor",
          title: "ডেন্টাল অ্যানাটমি ও ফিজিওলজি ফাইনাল প্রশ্নপত্র ২০২৫",
          contentHtml:
            "১. চোয়ালের স্থায়ী দাঁত ও দুধ দাঁতের প্রধান পার্থক্যগুলো আলোচনা কর।\n২. এনামেল, ডেন্টিন ও পাল্পের হিস্টোলজিক্যাল বিবরণ দাও।\n৩. টিকা লিখ:\n   ক) ম্যাক্সিলারি ক্যানাইন\n   খ) ক্রাউন ও রুট অনুপাত\n   গ) সিমেন্টাম ও ডেন্টিনাল টিউবিউল\n৪. মোলার দাঁতের কুস্প প্যাটার্ন চিত্রসহ বর্ণনা কর।",
          fileData: null,
          fileName: "",
          fileType: "",
          uploadedBy: "ডা. মোস্তাফিজুর রহমান",
          uploadDate: "2026-09-14"
        },
        {
          id: "QB-2026-002",
          course: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
          year: "১ম বর্ষ",
          subjectCode: "67112",
          subjectName: "Oral Histology & Embryology",
          examType: "মিড-টার্ম পরীক্ষা",
          examYear: "২০২৬",
          inputType: "editor",
          title: "ওরাল হিস্টোলজি মিড-টার্ম পরীক্ষা ২০২৬",
          contentHtml:
            "১. অ্যামেলোজেনেসিস প্রক্রিয়া সংক্ষেপে বর্ণনা কর।\n২. পেরিওডন্টাল লিগামেন্টের গঠন, ফাইবার গ্রুপ ও প্রধান কাজসমূহ লিখ।\n৩. হার্টউইগস এপিথেলিয়াল রুট শিথ (HERS) এর কাজ ব্যাখ্যা কর।",
          fileData: null,
          fileName: "",
          fileType: "",
          uploadedBy: "ইঞ্জি. মো: কামরুল হাসান",
          uploadDate: "2026-09-14"
        },
        {
          id: "QB-2026-003",
          course: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাব)",
          year: "১ম বর্ষ",
          subjectCode: "65112",
          subjectName: "Clinical Biochemistry I",
          examType: "বোর্ড ফাইনাল পরীক্ষা",
          examYear: "২০২৫",
          inputType: "editor",
          title: "ক্লিনিক্যাল বায়োকেমিস্ট্রি-১ বোর্ড ফাইনাল ২০২৫",
          contentHtml:
            "১. ব্লাড গ্লুকোজ পরিমাপের GOD-POD মেথডের মূলনীতি ও প্রসিডিউর আলোচনা কর।\n২. সিরাম বিলিরুবিন (টোটাল ও ডিরেক্ট) নির্ণয়ের ডায়াজো মেথড ব্যাখ্যা কর।\n৩. রেনাল ফাংশন টেস্টের উপাদানসমূহ লিখ এবং সিরাম ক্রিয়েটিনিনের ক্লিনিক্যাল গুরুত্ব ব্যাখ্যা কর।",
          fileData: null,
          fileName: "",
          fileType: "",
          uploadedBy: "মো: রফিকুল ইসলাম",
          uploadDate: "2026-09-14"
        }
      ]);
    }
  }, []);

  // কোর্স কারিকুলাম অপশন তালিকা (ক্যাপচার ২৬ ম্যানুয়াল ইনপুট ও সাজেশন)
  const availableCourseOptions = useMemo(() => {
    const list = Object.keys(CURRICULUM_SUBJECTS_DATA);
    try {
      const stored = localStorage.getItem("bimdt_curriculum_courses");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          parsed.forEach((c: any) => {
            if (c.title && !list.includes(c.title)) list.push(c.title);
          });
        }
      }
    } catch {
      // ignore
    }
    const standardInstitutes = [
      "কম্পিউটার সায়েন্স (CSE)",
      "ডিপ্লোমা ইন ফার্মেসী (D.Pharm)",
      "মেডিকেল এসিস্ট্যান্ট ট্রেনিং (MATS)",
      "ডিপ্লোমা ইন ফিজিওথেরাপি (DPT)",
      "ডিপ্লোমা ইন রেডিওলজি ও ইমেজিং (DRT)",
      "বি.এস.সি ইন মেডিকেল ল্যাব টেকনোলজি",
      "ডিপ্লোমা ইন নার্সিং সায়েন্স",
      "বিজনেস স্কুল (MBA)"
    ];
    standardInstitutes.forEach((crs) => {
      if (!list.includes(crs)) list.push(crs);
    });
    // প্রশ্ন ব্যাংক তালিকা থেকে কোনো কাস্টম কোর্স থাকলে তাও যুক্ত করা
    questionBankList.forEach((q) => {
      if (q.course && !list.includes(q.course)) list.push(q.course);
    });
    return list;
  }, [questionBankList]);

  // মোডাল স্টেটস
  const [isAddQuestionModalOpen, setIsAddQuestionModalOpen] = useState(false);
  const [newQuestionInputType, setNewQuestionInputType] = useState<"file" | "editor">("file");
  const [previewQuestionModal, setPreviewQuestionModal] = useState<QuestionBankItem | null>(null);

  // এডিট এবং ডিলিট নিশ্চিতকরণ মোডাল স্টেটস (ক্যাপচার ২৬)
  const [questionToEdit, setQuestionToEdit] = useState<QuestionBankItem | null>(null);
  const [questionToDelete, setQuestionToDelete] = useState<QuestionBankItem | null>(null);

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল স্টেট (Capture 27_4)
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  // কারিকুলাম অনুযায়ী বিষয় তালিকা (ম্যানুয়াল বা কাস্টম কোর্সের জন্যও রিয়্যাক্টিভ)
  const currentAvailableSubjects = useMemo(() => {
    const subjects: { code: string; name: string }[] = [];
    const seen = new Set<string>();

    if (CURRICULUM_SUBJECTS_DATA[selectedCourseQB] && CURRICULUM_SUBJECTS_DATA[selectedCourseQB][selectedYearQB]) {
      CURRICULUM_SUBJECTS_DATA[selectedCourseQB][selectedYearQB].forEach((s) => {
        seen.add(s.code);
        subjects.push(s);
      });
    }

    // কাস্টম বা ম্যানুয়াল কোর্সের সংরক্ষিত প্রশ্নপত্রসমূহ থেকেও বিষয় সংগ্রহ
    questionBankList.forEach((q) => {
      const matchCrs =
        !selectedCourseQB.trim() ||
        selectedCourseQB === "সকল কোর্স" ||
        q.course.toLowerCase().includes(selectedCourseQB.trim().toLowerCase());
      const matchYr = !selectedYearQB || q.year === selectedYearQB;
      if (matchCrs && matchYr && q.subjectCode && q.subjectName && !seen.has(q.subjectCode)) {
        seen.add(q.subjectCode);
        subjects.push({ code: q.subjectCode, name: q.subjectName });
      }
    });

    return subjects;
  }, [selectedCourseQB, selectedYearQB, questionBankList]);

  // নতুন প্রশ্ন ফর্ম
  const [newQuestionForm, setNewQuestionForm] = useState({
    course: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
    year: "১ম বর্ষ",
    subjectCode: "67111",
    subjectName: "Dental Anatomy & Physiology",
    examType: "বোর্ড ফাইনাল পরীক্ষা",
    examYear: "২০২৬",
    title: "",
    contentHtml: "",
    fileName: "",
    fileData: null as string | null,
    fileType: ""
  });

  // ফাইল আপলোড হ্যান্ডলার (MS Word বা PDF)
  const handleQuestionFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewQuestionForm((prev) => ({
          ...prev,
          fileName: file.name,
          fileType:
            file.type ||
            (file.name.endsWith(".docx")
              ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              : file.name.endsWith(".doc")
              ? "application/msword"
              : "application/pdf"),
          fileData: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // নতুন প্রশ্ন সেভ
  const handleSaveNewQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionForm.title.trim()) {
      alert("অনুগ্রহ করে প্রশ্নের শিরোনাম বা নাম লিখুন");
      return;
    }

    const newQBItem: QuestionBankItem = {
      ...newQuestionForm,
      id: `QB-${Date.now().toString().slice(-4)}`,
      inputType: newQuestionInputType,
      uploadedBy: currentUser?.name || "অ্যাডমিন",
      uploadDate: new Date().toISOString().split("T")[0]
    };

    setQuestionBankList([newQBItem, ...questionBankList]);
    showNotify("প্রশ্নটি সফলভাবে প্রশ্ন ব্যাংকে সংরক্ষিত হয়েছে!");
    setIsAddQuestionModalOpen(false);
    setNewQuestionForm({
      course: selectedCourseQB,
      year: selectedYearQB,
      subjectCode: currentAvailableSubjects[0]?.code || "67111",
      subjectName: currentAvailableSubjects[0]?.name || "Dental Anatomy & Physiology",
      examType: "বোর্ড ফাইনাল পরীক্ষা",
      examYear: "২০২৬",
      title: "",
      contentHtml: "",
      fileName: "",
      fileData: null,
      fileType: ""
    });
  };

  // প্রশ্ন মুছে ফেলা ট্রিগার (ক্যাপচার ২৬: ইন-অ্যাপ কনফার্মেশন মোডাল)
  const handleDeleteQuestion = (id: string) => {
    const item = questionBankList.find((q) => q.id === id);
    if (item) {
      setQuestionToDelete(item);
    }
  };

  // ডিলিট নিশ্চিতকরণ ও লোকাল স্টোরেজ সিঙ্ক
  const confirmDeleteQuestion = () => {
    if (!questionToDelete) return;
    const updated = questionBankList.filter((q) => q.id !== questionToDelete.id);
    setQuestionBankList(updated);

    // ট্র্যাশ ফোল্ডারে পাঠানো (Capture 27_4)
    addToTrash('question_bank', {
      id: questionToDelete.id,
      title: questionToDelete.title,
      subtitle: `${questionToDelete.curriculum || questionToDelete.course} | বিষয়: ${questionToDelete.subjectName} (${questionToDelete.subjectCode}) | বর্ষ: ${questionToDelete.year}`,
      category: questionToDelete.examType || 'ডিজিটাল প্রশ্ন ব্যাংক',
      badge: questionToDelete.subjectCode,
      originalData: questionToDelete,
    });

    localStorage.setItem("bimdt_question_bank_items", JSON.stringify(updated));
    localStorage.setItem("erp_question_bank_items", JSON.stringify(updated));
    showNotify(`প্রশ্নপত্র "${questionToDelete.title}" ট্র্যাশ ফোল্ডারে পাঠানো হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)!`);
    setQuestionToDelete(null);
  };

  // ট্র্যাশ ফোল্ডার থেকে রিস্টোর হ্যান্ডলার (Capture 27_4)
  const handleRestoreQuestion = (record: TrashRecord) => {
    try {
      const q = record.originalData as QuestionBankItem;
      const updated = [q, ...questionBankList.filter((item) => item.id !== q.id)];
      setQuestionBankList(updated);
      localStorage.setItem("bimdt_question_bank_items", JSON.stringify(updated));
      localStorage.setItem("erp_question_bank_items", JSON.stringify(updated));
      showNotify(`প্রশ্নপত্র "${record.title}" সফলভাবে আর্কাইভে রিস্টোর করা হয়েছে!`);
      return true;
    } catch (e) {
      console.error("Failed to restore question:", e);
      return false;
    }
  };

  // প্রশ্নপত্র এডিট সংরক্ষণ হ্যান্ডলার (ক্যাপচার ২৬)
  const handleSaveEditedQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionToEdit) return;
    if (!questionToEdit.title.trim() || !questionToEdit.subjectCode.trim() || !questionToEdit.subjectName.trim()) {
      alert("অনুগ্রহ করে আবশ্যক ঘরসমূহ পূরণ করুন।");
      return;
    }
    const updated = questionBankList.map((q) =>
      q.id === questionToEdit.id ? questionToEdit : q
    );
    setQuestionBankList(updated);
    localStorage.setItem("bimdt_question_bank_items", JSON.stringify(updated));
    localStorage.setItem("erp_question_bank_items", JSON.stringify(updated));
    showNotify(`প্রশ্নপত্র "${questionToEdit.title}" সফলভাবে আপডেট করা হয়েছে!`);
    setQuestionToEdit(null);
  };

  // MS Word (.DOC) এক্সপোর্ট
  const handleDownloadQuestionWord = (item: QuestionBankItem) => {
    if (item.fileData && item.fileName && (item.fileName.endsWith(".docx") || item.fileName.endsWith(".doc"))) {
      const link = document.createElement("a");
      link.href = item.fileData;
      link.download = item.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotify("ওয়ার্ড ফাইল ডাউনলোড শুরু হয়েছে!");
      return;
    }

    // নির্ভুল WordML জেনারেশন
    const docHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <title>${item.title}</title>
        <!--[if gte mso 9]>
        <xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml>
        <![endif]-->
        <style>
          @page { size: A4 portrait; margin: 1.5cm; }
          body { font-family: 'Nikosh', 'Kalpurush', 'SolaimanLipi', Arial, sans-serif; font-size: 11pt; color: #000; line-height: 1.5; }
          .header-title { text-align: center; font-size: 18pt; font-weight: bold; color: #1e3a8a; }
          .header-sub { text-align: center; font-size: 12pt; font-weight: bold; }
          .header-meta { text-align: center; font-size: 10pt; color: #4b5563; border-bottom: 2px solid #000; padding-bottom: 5px; margin-bottom: 15px; }
          .exam-box { border: 1px solid #999; padding: 10px; margin-bottom: 20px; background-color: #f8fafc; }
          .question-content { white-space: pre-wrap; font-size: 12pt; margin-top: 15px; line-height: 1.8; }
        </style>
      </head>
      <body>
        <div class="header-title">${institution.nameBn}</div>
        <div class="header-sub">${institution.nameEn}</div>
        <div class="header-meta">${institution.address} | ডিজিটাল প্রশ্ন ব্যাংক আর্কাইভ</div>

        <div class="exam-box">
          <table style="width: 100%; border: none;">
            <tr>
              <td><strong>কোর্স:</strong> ${item.course}</td>
              <td style="text-align: right;"><strong>শিক্ষাবর্ষ:</strong> ${item.examYear}</td>
            </tr>
            <tr>
              <td><strong>বর্ষ:</strong> ${item.year}</td>
              <td style="text-align: right;"><strong>পরীক্ষার ধরণ:</strong> ${item.examType}</td>
            </tr>
            <tr>
              <td><strong>বিষয়:</strong> ${item.subjectName}</td>
              <td style="text-align: right;"><strong>বিষয় কোড:</strong> ${item.subjectCode}</td>
            </tr>
          </table>
        </div>

        <h3 style="text-align: center; text-decoration: underline;">${item.title}</h3>
        <div class="question-content">${item.contentHtml || "সংযুক্ত ফাইলের মূল কপি সিস্টেমে সংরক্ষিত আছে।"}</div>
      </body>
      </html>
    `;

    const blob = new Blob(["\ufeff", docHtml], { type: "application/msword;charset=utf-8" });
    saveAs(blob, `${item.subjectCode}_${item.examYear}_Question.doc`);
    showNotify("এমএস ওয়ার্ড (.DOC) প্রশ্ন ডাউনলোড হয়েছে!");
  };

  // PDF প্রিন্ট ও সেভ
  const handlePrintOrPdfQuestion = (item: QuestionBankItem) => {
    if (item.fileData && item.fileType?.includes("pdf")) {
      const win = window.open(item.fileData, "_blank");
      win?.focus();
      return;
    }

    const printWin = window.open("", "_blank");
    if (!printWin) {
      window.print();
      return;
    }

    printWin.document.write(`
      <html>
        <head>
          <title>${item.title}</title>
          <style>
            @page { size: A4 portrait; margin: 15mm; }
            body { font-family: 'Kalpurush', 'Nikosh', Arial, sans-serif; font-size: 12pt; color: #111; line-height: 1.6; margin: 0; padding: 10px; }
            .header-title { text-align: center; font-size: 18pt; font-weight: bold; color: #1e3a8a; }
            .header-sub { text-align: center; font-size: 11pt; font-weight: bold; }
            .header-meta { text-align: center; font-size: 9.5pt; color: #555; border-bottom: 2px solid #222; padding-bottom: 6px; margin-bottom: 15px; }
            .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; background-color: #f9f9f9; border: 1px solid #ddd; }
            .meta-table td { padding: 6px 10px; font-size: 11pt; }
            .content { white-space: pre-wrap; margin-top: 15px; font-size: 12pt; }
          </style>
        </head>
        <body>
          <div class="header-title">${institution.nameBn}</div>
          <div class="header-sub">${institution.nameEn}</div>
          <div class="header-meta">${institution.address} | ডিজিটাল প্রশ্ন ব্যাংক</div>
          <table class="meta-table">
            <tr>
              <td><strong>কোর্স:</strong> ${item.course}</td>
              <td style="text-align: right;"><strong>সাল:</strong> ${item.examYear}</td>
            </tr>
            <tr>
              <td><strong>বর্ষ:</strong> ${item.year}</td>
              <td style="text-align: right;"><strong>পরীক্ষা:</strong> ${item.examType}</td>
            </tr>
            <tr>
              <td><strong>বিষয়:</strong> ${item.subjectName}</td>
              <td style="text-align: right;"><strong>কোড:</strong> ${item.subjectCode}</td>
            </tr>
          </table>
          <h3 style="text-align: center; text-decoration: underline;">${item.title}</h3>
          <div class="content">${item.contentHtml || "স্ক্যান করা ডকুমেন্ট সরাসরি দেখার জন্য ওপেন করুন।"}</div>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  // ফিল্টার করা তালিকা (ম্যানুয়াল কোর্স নাম ও কাস্টম সার্চে রিয়্যাক্টিভ)
  const filteredQuestionBank = useMemo(() => {
    return questionBankList.filter((q) => {
      const trimmedCourse = (selectedCourseQB || "").trim().toLowerCase();
      const matchCourse =
        !trimmedCourse ||
        trimmedCourse === "সকল কোর্স" ||
        trimmedCourse === "all" ||
        q.course.toLowerCase().includes(trimmedCourse);
      const matchYear = !selectedYearQB || selectedYearQB === "সকল বর্ষ" || q.year === selectedYearQB;
      const matchSubject = !selectedSubjectQB || q.subjectCode === selectedSubjectQB;
      const matchSearch =
        !searchQuery ||
        q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.subjectCode.includes(searchQuery) ||
        q.examYear.includes(searchQuery) ||
        q.examType.toLowerCase().includes(searchQuery.toLowerCase());

      return matchCourse && matchYear && matchSubject && matchSearch;
    });
  }, [questionBankList, selectedCourseQB, selectedYearQB, selectedSubjectQB, searchQuery]);

  return (
    <div className="space-y-6">
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* শীর্ষ কন্ট্রোল ও ফিল্টার বার */}
      <div className="bg-white dark:bg-[#0F172A] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
              <FolderPlus size={22} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                বিষয়ভিত্তিক ডিজিটাল প্রশ্ন ব্যাংক ও ফোল্ডার আর্কাইভ
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                সকল বর্ষের বিগত বোর্ড ও সেমিস্টার প্রশ্নপত্রসমূহ MS Word (.DOCX) এবং PDF মোডে সংরক্ষিত
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            {/* Dedicated Folder button: [📁 ট্র্যাশ ফোল্ডার (রিস্টোর বিন)] (Capture 27_4) */}
            <ModuleTrashButton
              moduleKey="question_bank"
              onClick={() => setIsTrashOpen(true)}
            />
            <button
              onClick={() => {
                setNewQuestionInputType("file");
                setIsAddQuestionModalOpen(true);
              }}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow transition cursor-pointer"
            >
              <Upload size={14} /> স্ক্যান PDF / ওয়ার্ড ফাইল আপলোড
            </button>
            <button
              onClick={() => {
                setNewQuestionInputType("editor");
                setIsAddQuestionModalOpen(true);
              }}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow transition cursor-pointer"
            >
              <Plus size={14} /> সরাসরি প্রশ্ন টাইপ করুন
            </button>
          </div>
        </div>

        {/* সার্চ বার */}
        <div className="relative">
          <input
            type="text"
            placeholder="প্রশ্ন, বিষয় কোড বা বছর অনুসন্ধান করুন (যেমন: Dental Anatomy, 67111, ২০২৫)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-700 pl-9 pr-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
        </div>

        {/* হায়ারার্কিক্যাল ফিল্টার: কোর্স -> বর্ষ -> বিষয় */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          {/* ১. ম্যানুয়াল কোর্স কারিকুলাম সিলেক্টর (ক্যাপচার ২৬) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block font-bold text-slate-700 dark:text-slate-300 text-xs">
                কোর্স কারিকুলাম নির্বাচন
              </label>
              {selectedCourseQB && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCourseQB("");
                    setSelectedSubjectQB("");
                  }}
                  className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer font-semibold"
                >
                  সকল কোর্স
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type="text"
                value={selectedCourseQB}
                onChange={(e) => {
                  setSelectedCourseQB(e.target.value);
                  setSelectedSubjectQB("");
                }}
                list="qb-curriculum-datalist"
                placeholder="কোর্স টাইপ করুন বা তালিকা থেকে বাছুন..."
                className="w-full border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs outline-none font-bold text-indigo-600 dark:text-indigo-400 focus:ring-1 focus:ring-indigo-500 shadow-xs transition"
              />
              <datalist id="qb-curriculum-datalist">
                <option value="সকল কোর্স" />
                {availableCourseOptions.map((crs) => (
                  <option key={crs} value={crs} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-300 text-xs mb-1">
              বর্ষ / ইয়ার নির্বাচন
            </label>
            <div className="grid grid-cols-4 gap-1">
              {["১ম বর্ষ", "২য় বর্ষ", "৩য় বর্ষ", "৪র্থ বর্ষ"].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setSelectedYearQB(yr);
                    setSelectedSubjectQB("");
                  }}
                  className={`py-1.5 rounded-lg font-bold text-center text-xs transition cursor-pointer ${
                    selectedYearQB === yr
                      ? "bg-indigo-600 text-white shadow"
                      : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-300 text-xs mb-1">
              বিষয় নির্বাচন (ফোল্ডার অনুযায়ী)
            </label>
            <select
              value={selectedSubjectQB}
              onChange={(e) => setSelectedSubjectQB(e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs outline-none cursor-pointer font-medium"
            >
              <option value="">-- সকল বিষয় ({currentAvailableSubjects.length} টি) --</option>
              {currentAvailableSubjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code} - {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between md:justify-end md:text-right pt-2 md:pt-0">
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">সংরক্ষিত প্রশ্ন সংখ্যা</span>
              <strong className="text-lg text-indigo-600 dark:text-indigo-400 font-black">
                {filteredQuestionBank.length} টি প্রশ্নপত্র
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* প্রশ্ন ফাইল ও কার্ড গ্রিড */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredQuestionBank.map((item) => {
          const isPdf = item.fileType?.includes("pdf") || item.fileName?.endsWith(".pdf");
          return (
            <div
              key={item.id}
              className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition space-y-3 relative group"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-xs ${
                      isPdf ? "bg-rose-600" : "bg-blue-600"
                    }`}
                  >
                    {isPdf ? <FileText size={20} /> : <FileCode size={20} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-mono font-bold">
                        {item.subjectCode}
                      </span>
                      <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded font-bold">
                        {item.examYear}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-xs mt-1 line-clamp-1">
                      {item.title}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setQuestionToEdit({ ...item })}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-lg transition cursor-pointer"
                    title="প্রশ্নপত্র তথ্য এডিট করুন"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg transition cursor-pointer"
                    title="আর্কাইভ থেকে মুছে ফেলুন"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl space-y-1 border border-slate-100 dark:border-slate-800/80">
                <p>
                  <strong className="text-slate-700 dark:text-slate-300">বিষয়:</strong> {item.subjectName}
                </p>
                <p>
                  <strong className="text-slate-700 dark:text-slate-300">পরীক্ষা:</strong> {item.examType} ({item.year})
                </p>
                <p>
                  <strong className="text-slate-700 dark:text-slate-300">সংরক্ষণ:</strong>{" "}
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {item.fileName ? `${item.fileName} (আপলোডকৃত ফাইল)` : "সরাসরি টাইপকৃত"}
                  </span>
                </p>
                {item.uploadedBy && (
                  <p className="text-[10px] text-slate-400">
                    আপলোডকারী: {item.uploadedBy} • {item.uploadDate}
                  </p>
                )}
              </div>

              {/* অ্যাকশন বাটনসমূহ: প্রিভিউ, ওয়ার্ড (.DOC) এবং PDF */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <button
                  onClick={() => setPreviewQuestionModal(item)}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 py-1.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Eye size={12} /> দেখুন
                </button>
                <button
                  onClick={() => handleDownloadQuestionWord(item)}
                  className="bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 py-1.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <FileDown size={12} /> MS Word
                </button>
                <button
                  onClick={() => handlePrintOrPdfQuestion(item)}
                  className="bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 py-1.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Printer size={12} /> PDF
                </button>
              </div>
            </div>
          );
        })}

        {filteredQuestionBank.length === 0 && (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-12 bg-white dark:bg-[#0F172A] border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl text-slate-400 space-y-2">
            <FolderPlus size={36} className="mx-auto text-slate-300 dark:text-slate-600" />
            <p className="font-bold text-sm">এই বিষয় বা শিক্ষাবর্ষে এখনো কোনো প্রশ্নপত্র সংরক্ষণ করা হয়নি!</p>
            <button
              onClick={() => setIsAddQuestionModalOpen(true)}
              className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline text-xs cursor-pointer"
            >
              + নতুন প্রশ্ন আপলোড করুন
            </button>
          </div>
        )}
      </div>

      {/* ====================================================
          মোডাল ১: নতুন প্রশ্ন আপলোড বা টাইপ করার উইন্ডো
      ==================================================== */}
      {isAddQuestionModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <FolderPlus className="text-amber-500" size={18} /> প্রশ্ন ব্যাংকে নতুন প্রশ্ন সংযোজন
                </h3>
                <p className="text-[11px] text-slate-400">
                  স্ক্যান করা PDF / MS Word (.docx) ফাইল আপলোড অথবা সরাসরি প্রশ্ন টাইপ করুন
                </p>
              </div>
              <button
                onClick={() => setIsAddQuestionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveNewQuestion} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">
                    কোর্স কারিকুলাম *
                  </label>
                  <select
                    value={newQuestionForm.course}
                    onChange={(e) => {
                      const crs = e.target.value;
                      const subs = CURRICULUM_SUBJECTS_DATA[crs]?.[newQuestionForm.year] || [];
                      setNewQuestionForm({
                        ...newQuestionForm,
                        course: crs,
                        subjectCode: subs[0]?.code || "",
                        subjectName: subs[0]?.name || ""
                      });
                    }}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none cursor-pointer font-semibold"
                  >
                    <option>ডিপ্লোমা ইন ডেন্টাল টেকনোলজি</option>
                    <option>ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাব)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">
                    বর্ষ / ইয়ার *
                  </label>
                  <select
                    value={newQuestionForm.year}
                    onChange={(e) => {
                      const yr = e.target.value;
                      const subs = CURRICULUM_SUBJECTS_DATA[newQuestionForm.course]?.[yr] || [];
                      setNewQuestionForm({
                        ...newQuestionForm,
                        year: yr,
                        subjectCode: subs[0]?.code || "",
                        subjectName: subs[0]?.name || ""
                      });
                    }}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none cursor-pointer font-semibold"
                  >
                    <option>১ম বর্ষ</option>
                    <option>২য় বর্ষ</option>
                    <option>৩য় বর্ষ</option>
                    <option>৪র্থ বর্ষ</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">
                    বিষয় নির্বাচন (ফোল্ডার অনুযায়ী) *
                  </label>
                  <select
                    value={newQuestionForm.subjectCode}
                    onChange={(e) => {
                      const code = e.target.value;
                      const subs = CURRICULUM_SUBJECTS_DATA[newQuestionForm.course]?.[newQuestionForm.year] || [];
                      const found = subs.find((s) => s.code === code);
                      setNewQuestionForm({
                        ...newQuestionForm,
                        subjectCode: code,
                        subjectName: found ? found.name : ""
                      });
                    }}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 outline-none cursor-pointer font-bold text-indigo-600 dark:text-indigo-400"
                  >
                    {(CURRICULUM_SUBJECTS_DATA[newQuestionForm.course]?.[newQuestionForm.year] || []).map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">
                    পরীক্ষার সাল / শিক্ষাবর্ষ *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ২০২৬ বা ২০২৫"
                    value={newQuestionForm.examYear}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, examYear: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">
                    পরীক্ষার ধরণ *
                  </label>
                  <select
                    value={newQuestionForm.examType}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, examType: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none"
                  >
                    <option>বোর্ড ফাইনাল পরীক্ষা</option>
                    <option>মিড-টার্ম পরীক্ষা</option>
                    <option>সেমিস্টার ফাইনাল পরীক্ষা</option>
                    <option>ক্লাস টেস্ট ও মডেল টেস্ট</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">
                    প্রশ্নের শিরোনাম / টাইটেল *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ডেন্টাল অ্যানাটমি বোর্ড ফাইনাল প্রশ্ন ২০২৫"
                    value={newQuestionForm.title}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, title: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none"
                  />
                </div>
              </div>

              {/* ইনপুট মেথড সুইচ: ফাইল আপলোড বা সরাসরি টাইপ */}
              <div className="border border-slate-200 dark:border-slate-800 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">সংরক্ষণের মোড নির্বাচন করুন:</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setNewQuestionInputType("file")}
                      className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                        newQuestionInputType === "file"
                          ? "bg-indigo-600 text-white shadow"
                          : "bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      📁 ফাইল আপলোড (PDF / MS Word)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewQuestionInputType("editor")}
                      className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                        newQuestionInputType === "editor"
                          ? "bg-indigo-600 text-white shadow"
                          : "bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      ✍️ সরাসরি প্রশ্ন টাইপ বা পেস্ট
                    </button>
                  </div>
                </div>

                {newQuestionInputType === "file" ? (
                  <div className="space-y-1.5 p-3 bg-white dark:bg-slate-900 rounded-lg border border-dashed border-indigo-300 dark:border-indigo-700">
                    <label className="block font-bold text-indigo-900 dark:text-indigo-300">
                      ডিভাইস হতে স্ক্যানকৃত PDF অথবা MS Word (.docx / .doc) ফাইল নির্বাচন করুন:
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleQuestionFileUpload}
                      className="text-xs text-slate-600 dark:text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-50 dark:file:bg-indigo-950 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 cursor-pointer"
                    />
                    {newQuestionForm.fileName && (
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                        ✓ নির্বাচিত ফাইল: {newQuestionForm.fileName}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="block font-bold text-slate-700 dark:text-slate-300">
                      প্রশ্নের বিবরণ (বাংলায় টাইপ বা কপি পেস্ট করুন):
                    </label>
                    <textarea
                      rows={5}
                      placeholder="১. দাঁতের প্রধান গঠনগুলো কী কী?&#10;২. রুট ক্যানাল ট্রিটমেন্টের মূল ধাপসমূহ লিখুন..."
                      value={newQuestionForm.contentHtml}
                      onChange={(e) => setNewQuestionForm({ ...newQuestionForm, contentHtml: e.target.value })}
                      className="w-full border border-slate-300 dark:border-slate-700 p-2.5 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddQuestionModalOpen(false)}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSaveNewQuestion(e as any);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow cursor-pointer"
                >
                  <Save size={14} /> প্রশ্ন ব্যাংকে সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================
          মোডাল ২: সংরক্ষিত প্রশ্ন প্রিভিউ উইন্ডো
      ==================================================== */}
      {previewQuestionModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {previewQuestionModal.title}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {previewQuestionModal.course} • {previewQuestionModal.year} • {previewQuestionModal.subjectName} ({previewQuestionModal.examYear})
                </p>
              </div>
              <button
                onClick={() => setPreviewQuestionModal(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              {previewQuestionModal.fileData && previewQuestionModal.fileType?.includes("pdf") ? (
                <iframe
                  src={previewQuestionModal.fileData}
                  className="w-full h-96 rounded-lg border border-slate-200 dark:border-slate-700"
                  title="PDF Preview"
                />
              ) : (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-3">
                    <h4 className="font-bold text-base text-indigo-900 dark:text-indigo-400">
                      {institution.nameBn}
                    </h4>
                    <p className="font-bold text-xs text-slate-700 dark:text-slate-300">
                      {previewQuestionModal.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      বিষয় কোড: {previewQuestionModal.subjectCode} | সাল: {previewQuestionModal.examYear}
                    </p>
                  </div>
                  <div className="whitespace-pre-wrap font-sans text-slate-800 dark:text-slate-200 leading-relaxed text-sm">
                    {previewQuestionModal.contentHtml ||
                      "সংযুক্ত এমএস ওয়ার্ড ফাইলটি ডাউনলোড করে সম্পূর্ণ প্রশ্ন দেখুন।"}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => handleDownloadQuestionWord(previewQuestionModal)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow cursor-pointer"
              >
                <FileDown size={14} /> MS Word ডাউনলোড
              </button>
              <button
                onClick={() => handlePrintOrPdfQuestion(previewQuestionModal)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Printer size={14} /> PDF প্রিন্ট / সংরক্ষণ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
          মোডাল ৩: প্রশ্নপত্র তথ্য এডিট উইন্ডো (ক্যাপচার ২৬)
      ==================================================== */}
      {questionToEdit && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  <Pencil size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    প্রশ্নপত্রের তথ্য এডিট করুন
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    আইডি: {questionToEdit.id} • কারিকুলাম ও পরীক্ষার তথ্য সংশোধন
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuestionToEdit(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEditedQuestion} className="space-y-3.5 flex-1 overflow-y-auto pr-1">
              {/* প্রশ্নপত্রের শিরোনাম */}
              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                  প্রশ্নপত্রের পূর্ণ শিরোনাম *
                </label>
                <input
                  type="text"
                  value={questionToEdit.title}
                  onChange={(e) => setQuestionToEdit({ ...questionToEdit, title: e.target.value })}
                  placeholder="যেমন: ডেন্টাল অ্যানাটমি ও ফিজিওলজি ফাইনাল প্রশ্নপত্র ২০২৫"
                  className="w-full border border-slate-300 dark:border-slate-700 p-2.5 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 font-semibold text-xs"
                  required
                />
              </div>

              {/* বিষয় ও বিষয় কোড */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                    বিষয়ের নাম *
                  </label>
                  <input
                    type="text"
                    value={questionToEdit.subjectName}
                    onChange={(e) => setQuestionToEdit({ ...questionToEdit, subjectName: e.target.value })}
                    placeholder="যেমন: Dental Anatomy & Physiology"
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 font-semibold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                    বিষয় কোড *
                  </label>
                  <input
                    type="text"
                    value={questionToEdit.subjectCode}
                    onChange={(e) => setQuestionToEdit({ ...questionToEdit, subjectCode: e.target.value })}
                    placeholder="যেমন: 67111"
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono outline-none focus:border-indigo-500 font-bold"
                    required
                  />
                </div>
              </div>

              {/* কোর্স কারিকুলাম ও বর্ষ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                    কোর্স কারিকুলাম *
                  </label>
                  <input
                    type="text"
                    list="edit-qb-courses-datalist"
                    value={questionToEdit.course}
                    onChange={(e) => setQuestionToEdit({ ...questionToEdit, course: e.target.value })}
                    placeholder="কোর্সের নাম লিখুন বা বাছুন..."
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 font-semibold"
                    required
                  />
                  <datalist id="edit-qb-courses-datalist">
                    {availableCourseOptions.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                    বর্ষ / ইয়ার *
                  </label>
                  <select
                    value={questionToEdit.year}
                    onChange={(e) => setQuestionToEdit({ ...questionToEdit, year: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 font-semibold cursor-pointer"
                  >
                    <option>১ম বর্ষ</option>
                    <option>২য় বর্ষ</option>
                    <option>৩য় বর্ষ</option>
                    <option>৪র্থ বর্ষ</option>
                  </select>
                </div>
              </div>

              {/* পরীক্ষার ধরন ও বছর */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                    পরীক্ষার ধরন *
                  </label>
                  <select
                    value={questionToEdit.examType}
                    onChange={(e) => setQuestionToEdit({ ...questionToEdit, examType: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 font-semibold cursor-pointer"
                  >
                    <option>বোর্ড ফাইনাল পরীক্ষা</option>
                    <option>মিড-টার্ম পরীক্ষা</option>
                    <option>টার্ম ফাইনাল পরীক্ষা</option>
                    <option>মডেল টেস্ট / প্রি-টেস্ট</option>
                    <option>সাপ্লিমেন্টারি পরীক্ষা</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                    পরীক্ষার সাল / বছর *
                  </label>
                  <input
                    type="text"
                    value={questionToEdit.examYear}
                    onChange={(e) => setQuestionToEdit({ ...questionToEdit, examYear: e.target.value })}
                    placeholder="যেমন: ২০২৫ বা ২০২৬"
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 font-semibold"
                    required
                  />
                </div>
              </div>

              {/* উৎস ও আপলোডকারী */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                    উৎস / আপলোডকারী শিক্ষক
                  </label>
                  <input
                    type="text"
                    value={questionToEdit.uploadedBy || ""}
                    onChange={(e) => setQuestionToEdit({ ...questionToEdit, uploadedBy: e.target.value })}
                    placeholder="যেমন: ডা. মোস্তাফিজুর রহমান"
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                    সংযুক্ত ফাইলের নাম (যদি থাকে)
                  </label>
                  <input
                    type="text"
                    value={questionToEdit.fileName || ""}
                    onChange={(e) => setQuestionToEdit({ ...questionToEdit, fileName: e.target.value })}
                    placeholder="যেমন: Dental_Anatomy_2025.docx"
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* প্রশ্ন কনটেন্ট */}
              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                  প্রশ্নের বিস্তারিত বিবরণ বা টেক্সট
                </label>
                <textarea
                  rows={4}
                  value={questionToEdit.contentHtml || ""}
                  onChange={(e) => setQuestionToEdit({ ...questionToEdit, contentHtml: e.target.value })}
                  placeholder="প্রশ্নের ধারা ও নম্বরসমূহ এখানে টাইপ করুন..."
                  className="w-full border border-slate-300 dark:border-slate-700 p-2.5 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans leading-relaxed outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setQuestionToEdit(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSaveEditedQuestion(e as any);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-600/30 cursor-pointer"
                >
                  <Save size={14} /> পরিবর্তন সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================
          মোডাল ৪: প্রশ্নপত্র মুছে ফেলা নিশ্চিতকরণ (ক্যাপচার ২৬)
      ==================================================== */}
      {questionToDelete && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 rounded-xl text-rose-600 dark:text-rose-400">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  প্রশ্নপত্র মুছে ফেলা নিশ্চিতকরণ
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  আপনি কি নিশ্চিতভাবে এই প্রশ্নপত্রটি আর্কাইভ থেকে মুছে ফেলতে চান?
                </p>
              </div>
            </div>

            {/* প্রশ্নের সারসংক্ষেপ কার্ড */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">শিরোনাম:</span>
                <span className="font-bold text-slate-900 dark:text-white text-right max-w-[210px] truncate">
                  {questionToDelete.title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">কোর্স:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {questionToDelete.course}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">বর্ষ ও বিষয়:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {questionToDelete.year} • {questionToDelete.subjectCode} ({questionToDelete.subjectName})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">পরীক্ষা ও সাল:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {questionToDelete.examType} ({questionToDelete.examYear})
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-[11px] flex items-center gap-2 border border-rose-200 dark:border-rose-800/50">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-500" />
              <span>
                সতর্কতা: মুছে ফেলা হলে এই প্রশ্নপত্রটি আর্কাইভ থেকে স্থায়ীভাবে মুছে যাবে এবং মোট সংরক্ষিত প্রশ্ন সংখ্যা তৎক্ষণাৎ হ্রাস পাবে।
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setQuestionToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDeleteQuestion}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-rose-600/20 cursor-pointer"
              >
                হ্যাঁ, মুছে ফেলুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ইউনিভার্সাল ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল (Capture 27_4) */}
      <ModuleRecycleBinModal
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        moduleKey="question_bank"
        moduleTitle="ডিজিটাল প্রশ্ন ব্যাংক"
        onRestore={handleRestoreQuestion}
      />
    </div>
  );
};

export default DigitalQuestionBank;
