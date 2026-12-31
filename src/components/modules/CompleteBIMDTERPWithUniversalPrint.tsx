import React, { useState, useEffect, useMemo, useRef } from "react";
import { saveAs } from "file-saver";
import {
  Users,
  UserPlus,
  CreditCard,
  Printer,
  FileDown,
  Trash2,
  BookOpen,
  Building2,
  Wallet,
  FileSpreadsheet,
  CheckCircle2,
  Camera,
  GraduationCap,
  Briefcase,
  Database,
  Download,
  Upload,
  Search,
  ChevronDown,
  LayoutDashboard,
  Calendar,
  Award,
  LogOut,
  Save,
  Plus,
  Folder,
  FileText,
  FileCode,
  Eye,
  X,
  Sparkles,
  RefreshCw,
  Cpu,
  RotateCcw,
  BookMarked,
  Sliders,
  Settings,
  Edit3,
  Check,
  DollarSign
} from "lucide-react";
import FeeCollectionModule from "./FeeCollectionModule";
import { getStoredPrincipalProfile } from "../../utils/principalProfile";
import ExpenseManagementModule from "./ExpenseManagementModule";
import CurriculumArchive from "./CurriculumArchive";

// =========================================================================
// ১. আইএইচটি ও বিএসসি কোর্স এবং অফিসিয়াল সিলেবাস ডাটাবেজ
// =========================================================================
interface SubjectItem {
  code: string;
  name: string;
  sem: string;
  credit: number;
  type: string;
}

interface UploadedDocFile {
  id: string;
  course: string;
  year: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  dataUrl: string;
  uploadDate: string;
}

interface StudentItem {
  id: string;
  nameBn: string;
  nameEn: string;
  courseName: string;
  batch: string;
  session: string;
  admissionDate?: string;
  dob?: string;
  fatherNameBn: string;
  motherNameBn: string;
  studentPhone: string;
  guardianPhone?: string;
  bloodGroup?: string;
  religion?: string;
  presentAddress?: string;
  permanentAddress?: string;
  photo?: string;
  address?: string;
}

interface VoucherItem {
  id: string;
  category: string;
  amount: number;
  spentBy: string;
  designation: string;
  method: string;
  date: string;
  time: string;
  description: string;
}

const MASTER_IHT_SYLLABUS: Record<string, Record<string, SubjectItem[]>> = {
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)": {
    "১ম বর্ষ": [
      { code: "67111", name: "ডেন্টাল অ্যানাটমি ও ফিজিওলজি (Dental Anatomy & Physiology)", sem: "১ম পর্ব", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67112", name: "ওরাল হিস্টোলজি এন্ড এমব্রায়োলজি (Oral Histology & Embryology)", sem: "২য় পর্ব", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67113", name: "ডেন্টাল ম্যাটেরিয়ালস সায়েন্স (Dental Materials Science)", sem: "১ম পর্ব", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67114", name: "জেনারেল অ্যানাটমি ও ফিজিওলজি (General Anatomy & Physiology)", sem: "১ম পর্ব", credit: 3, type: "সাধারণ" }
    ],
    "২য় বর্ষ": [
      { code: "67211", name: "প্রস্থোডন্টিক টেকনোলজি ১ (Complete Denture Prosthetics)", sem: "৩য় পর্ব", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67212", name: "কনজারভেটিভ ডেন্টিস্ট্রি ও এন্ডোডন্টিক্স (Conservative Dentistry)", sem: "৪র্থ পর্ব", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67213", name: "ওরাল প্যাথলজি ও মাইক্রোবায়োলজি (Oral Pathology)", sem: "৩য় পর্ব", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "৩য় বর্ষ": [
      { code: "67311", name: "ক্রাউন ও ব্রিজ টেকনোলজি (Crown & Bridge Technology)", sem: "৫ম পর্ব", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67312", name: "অর্থোডন্টিক অ্যাপ্লায়েন্স টেকনোলজি (Orthodontic Technology)", sem: "৬ষ্ঠ পর্ব", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "৪র্থ বর্ষ": [
      { code: "67411", name: "ম্যাক্সিলোফেসিয়াল প্রস্থেটিক্স ও ডেন্টাল ইমপ্লান্ট (Maxillofacial Implants)", sem: "৭ম পর্ব", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67412", name: "হাসপাতাল ইন্টার্নশিপ ও প্রফেশনাল ভাইভা (Clinical Residency)", sem: "৮ম পর্ব", credit: 6, type: "ব্যবহারিক" }
    ]
  },
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)": {
    "১ম বর্ষ": [
      { code: "65111", name: "হিউম্যান অ্যানাটমি ও ফিজিওলজি (Human Anatomy & Physiology)", sem: "১ম পর্ব", credit: 4, type: "বাধ্যতামূলক" },
      { code: "65112", name: "বেসিক মাইক্রোবায়োলজি ও প্যারাসাইটোলজি (Microbiology & Parasitology)", sem: "২য় পর্ব", credit: 3, type: "বাধ্যতামূলক" },
      { code: "65113", name: "ক্লিনিক্যাল বায়োকেমিস্ট্রি ১ (Clinical Biochemistry I)", sem: "১ম পর্ব", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "২য় বর্ষ": [
      { code: "65211", name: "ক্লিনিক্যাল হেমাটোলজি ১ (Clinical Hematology I)", sem: "৩য় পর্ব", credit: 4, type: "বাধ্যতামূলক" },
      { code: "65212", name: "সিস্টেমেটিক ব্যাক্টেরিওলজি ও মাইকোলজি (Bacteriology)", sem: "৪র্থ পর্ব", credit: 3, type: "বাধ্যতামূলক" },
      { code: "65213", name: "ক্লিনিক্যাল প্যাথলজি ও ইউরিন অ্যানালাইসিস (Routine Analysis)", sem: "৩য় পর্ব", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "৩য় বর্ষ": [
      { code: "65311", name: "ব্লাড ব্যাংকিং ও ট্রান্সফিউশন মেডিসিন (Blood Banking & Transfusion)", sem: "৫ম পর্ব", credit: 4, type: "বাধ্যতামূলক" },
      { code: "65312", name: "হিস্টোপ্যাথলজি ও সাইটোপ্যাথলজি টেকনিক (Histopathology)", sem: "৬ষ্ঠ পর্ব", credit: 4, type: "বাধ্যতামূলক" }
    ],
    "৪র্থ বর্ষ": [
      { code: "65411", name: "মলিকিউলার ডায়াগনস্টিকস ও ভাইরোলজি (Molecular Diagnostics)", sem: "৭ম পর্ব", credit: 4, type: "বাধ্যতামূলক" },
      { code: "65412", name: "হাসপাতাল ক্লিনিক্যাল ইন্টার্নশিপ (Hospital Clinical Internship)", sem: "৮ম পর্ব", credit: 6, type: "ব্যবহারিক" }
    ]
  },
  "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং": {
    "১ম বর্ষ": [
      { code: "68111", name: "রেডিওলজিক্যাল অ্যানাটমি ও ফিজিওলজি (Radiological Anatomy)", sem: "১ম পর্ব", credit: 4, type: "বাধ্যতামূলক" },
      { code: "68112", name: "রেডিয়েশন ফিজিক্স ও রেডিও-বায়োলজি (Radiation Physics)", sem: "২য় পর্ব", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "২য় বর্ষ": [
      { code: "68211", name: "কনভেনশনাল রেডিওগ্রাফিক পজিশনিং (Radiographic Positioning)", sem: "৩য় পর্ব", credit: 4, type: "বাধ্যতামূলক" }
    ],
    "৩য় বর্ষ": [
      { code: "68311", name: "সিটি স্ক্যান ও এমআরআই টেকনোলজি (CT Scan & MRI)", sem: "৫ম পর্ব", credit: 4, type: "বাধ্যতামূলক" }
    ],
    "৪র্থ বর্ষ": [
      { code: "68411", name: "হাসপাতাল রেডিওলজি রেসিডেন্সি ও ইন্টার্নশিপ (Clinical Internship)", sem: "৭ম পর্ব", credit: 6, type: "ব্যবহারিক" }
    ]
  }
};

const IHT_COURSES_LIST = Object.keys(MASTER_IHT_SYLLABUS);

export default function CompleteBIMDTERPWithUniversalPrint() {
  const [activeTab, setActiveTab] = useState<string>("curriculum"); // 'curriculum' | 'students' | 'vouchers' | 'admit_card'
  const [notification, setNotification] = useState<string>("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // প্রতিষ্ঠানের তথ্য
  const [institution, setInstitution] = useState(() => {
    const saved = localStorage.getItem("erp_institution_info");
    return saved
      ? JSON.parse(saved)
      : {
          nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
          nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
          address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
          emailWebsite: "info.bimdt@gmail.com | www.bimdt.edu.bd"
        };
  });

  // কারিকুলাম ও আপলোড ফাইল স্টেট
  const [curriculumData, setCurriculumData] = useState<Record<string, Record<string, SubjectItem[]>>>(() => {
    const saved = localStorage.getItem("erp_curriculum_database");
    return saved ? JSON.parse(saved) : MASTER_IHT_SYLLABUS;
  });

  const [curriculumFiles, setCurriculumFiles] = useState<UploadedDocFile[]>(() => {
    const saved = localStorage.getItem("erp_curriculum_uploaded_files");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // fallback
      }
    }
    return [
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

  const [selectedCourse, setSelectedCourse] = useState<string>(IHT_COURSES_LIST[0]);
  const [selectedYear, setSelectedYear] = useState<string>("১ম বর্ষ");

  // শিক্ষার্থী, ভাউচার ও পরীক্ষার ডাটা
  const [studentsList, setStudentsList] = useState<StudentItem[]>(() => {
    const saved = localStorage.getItem("erp_students_list");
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

  // ভিউ/প্রিন্ট মোডাল স্টেট (ভর্তি ফরম ও প্রশংসাপত্র)
  const [activeStudentModal, setActiveStudentModal] = useState<StudentItem | null>(null);
  const [modalSubTab, setModalSubTab] = useState<"profile" | "testimonial">("profile");

  // প্রিন্ট লেআউট সেটিংস স্টেট
  const [printLayout, setPrintLayout] = useState({
    size: "A4",            // 'A4' | 'legal' | 'letter'
    orientation: "portrait", // 'portrait' | 'landscape'
    margin: "15mm"         // '15mm' | '10mm' | '20mm' | '5mm'
  });

  const [vouchersList] = useState<VoucherItem[]>(() => {
    const saved = localStorage.getItem("erp_expenses_list");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "EXP-802",
            category: "অফিস স্টেশনারি ও কাগজ",
            amount: 1850,
            spentBy: "মো: আরিফুল ইসলাম",
            designation: "অফিস সহকারী",
            method: "ক্যাশ (নগদ)",
            date: "2026-09-14",
            time: "03:15 PM",
            description: "ভর্তি ফরম ও পরীক্ষার খাতা প্রিন্টিং কাগজ ক্রয়"
          }
        ];
  });

  // ভিউয়ার ও মোডাল স্টেটস
  const [activeViewingFile, setActiveViewingFile] = useState<UploadedDocFile | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [editedCourseName, setEditedCourseName] = useState<string>("");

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

  // =========================================================
  // নিরাপদ ও কম্প্রেসড ইমেজ আপলোডার (ক্র্যাশ প্রতিরোধক)
  // =========================================================
  const processAndCompressImage = (file: File, callback: (dataUrl: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 300; // সাইজ সীমাবদ্ধ রাখা হচ্ছে যেন মেমোরি ও লোকালস্টোরেজ ক্র্যাশ না করে
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          // অপ্টিমাইজড লাইটওয়েট ইমেজ ডাটা
          const optimizedDataUrl = canvas.toDataURL("image/jpeg", 0.8);
          callback(optimizedDataUrl);
        }
      };
      if (e.target?.result) {
        img.src = e.target.result as string;
      }
    };
    reader.readAsDataURL(file);
  };

  // প্রতিষ্ঠানের অফিসিয়াল লোগো আপলোড হ্যান্ডলার
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processAndCompressImage(file, (optimizedImg) => {
        const updatedInst = { ...institution, logo: optimizedImg };
        setInstitution(updatedInst);
        try {
          localStorage.setItem("erp_institution_info", JSON.stringify(updatedInst));
        } catch (err) {}
        showNotify("প্রতিষ্ঠানের লোগো সফলভাবে আপলোড ও সেভ হয়েছে!");
      });
    }
  };

  // শিক্ষার্থীর ব্যক্তিগত ছবি আপলোড হ্যান্ডলার
  const handleStudentPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeStudentModal) {
      processAndCompressImage(file, (optimizedImg) => {
        const updatedModal = { ...activeStudentModal, photo: optimizedImg };
        setActiveStudentModal(updatedModal);
        setStudentsList((prevStudents) => {
          const updated = prevStudents.map((s) =>
            s.id === activeStudentModal.id ? { ...s, photo: optimizedImg } : s
          );
          try {
            localStorage.setItem("erp_students_list", JSON.stringify(updated));
          } catch (err) {}
          return updated;
        });
        showNotify("শিক্ষার্থীর ছবি সফলভাবে আপলোড ও সেভ হয়েছে!");
      });
    }
  };

  // =========================================================================
  // ২. ইউনিভার্সাল অফিশিয়াল প্রিন্ট ইঞ্জিন (সকল ফিচারের জন্য ১০০% কার্যকরী)
  // =========================================================================
  const executeUniversalPrint = (elementId: string, documentTitle = "অফিসিয়াল ডকুমেন্ট") => {
    const targetElement = document.getElementById(elementId);
    if (!targetElement) {
      alert("প্রিন্ট করার জন্য কোনো কনটেন্ট পাওয়া যায়নি!");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("ব্রাউজারের পপ-আপ ব্লক করা আছে! অনুগ্রহ করে পপ-আপ আনব্লক করুন।");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${documentTitle} - ${institution.nameBn}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm 15mm 15mm 15mm;
          }
          * {
            box-sizing: border-box;
          }
          body {
            font-family: 'Kalpurush', 'Nikosh', Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            padding: 0;
            line-height: 1.5;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print, .no-print * {
            display: none !important;
          }
          .official-print-header {
            text-align: center;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 8px;
            margin-bottom: 16px;
          }
          .official-print-header h1 {
            font-size: 18pt;
            font-weight: bold;
            color: #1e3a8a;
            margin: 0 0 2px 0;
          }
          .official-print-header p {
            font-size: 10pt;
            color: #475569;
            margin: 1px 0;
          }
          .doc-badge-title {
            display: inline-block;
            font-size: 12pt;
            font-weight: bold;
            color: #047857;
            border-bottom: 1.5px solid #047857;
            padding-bottom: 2px;
            margin-top: 5px;
            text-transform: uppercase;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            margin-bottom: 15px;
          }
          th, td {
            border: 1px solid #64748b;
            padding: 6px 10px;
            font-size: 10.5pt;
            text-align: left;
          }
          th {
            background-color: #f1f5f9 !important;
            font-weight: bold;
            color: #0f172a;
          }
          .signature-section {
            margin-top: 60px;
            page-break-inside: avoid;
          }
          .signature-section table {
            border: none;
          }
          .signature-section td {
            border: none;
            text-align: center;
            font-size: 10pt;
            vertical-align: bottom;
          }
          .signature-line {
            border-top: 1px dashed #475569;
            width: 75%;
            margin: 0 auto;
            padding-top: 4px;
          }
        </style>
      </head>
      <body>
        <div class="official-print-header">
          <h1>${institution.nameBn}</h1>
          <p>${institution.nameEn}</p>
          <p>${institution.address} | ${institution.emailWebsite}</p>
          <div class="doc-badge-title">${documentTitle}</div>
        </div>

        <div class="print-body-content">
          ${targetElement.innerHTML}
        </div>

        <div class="signature-section">
          <table>
            <tr>
              <td><div class="signature-line">প্রস্তুতকারীর স্বাক্ষর</div></td>
              <td><div class="signature-line">বিভাগীয় প্রধান / হিসাবরক্ষক</div></td>
              <td>
                <div class="signature-line">
                  <strong>${getStoredPrincipalProfile().name}</strong><br>
                  <span style="font-size: 8pt; font-weight: normal;">${getStoredPrincipalProfile().designation || 'অধ্যক্ষ ও প্রধান প্রশাসক'}</span>
                </div>
              </td>
            </tr>
          </table>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 350);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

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
          <div class="sign-col">
            <strong>${getStoredPrincipalProfile().name}</strong><br>
            <span style="font-size: 8pt; font-weight: normal;">${getStoredPrincipalProfile().designation || 'অধ্যক্ষ ও প্রধান প্রশাসক'}</span>
          </div>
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

  // স্বয়ংক্রিয় সিলেবাস সিঙ্ক
  const handleAutoSyncOfficialSyllabus = () => {
    if (MASTER_IHT_SYLLABUS[selectedCourse]) {
      const updated = { ...curriculumData };
      updated[selectedCourse] = JSON.parse(JSON.stringify(MASTER_IHT_SYLLABUS[selectedCourse]));
      setCurriculumData(updated);
      showNotify(`"${selectedCourse}" এর চার বছরের অফিশিয়াল বিষয়সমূহ সফলভাবে লোড হয়েছে!`);
    }
  };

  // ফাইল আপলোড
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (!files.length) return;

    files.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const isDoc = file.name.endsWith(".docx") || file.name.endsWith(".doc");
        const newFileRecord: UploadedDocFile = {
          id: `DOC-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          course: selectedCourse,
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

  // ডাউনলোড হ্যান্ডলার (file-saver সহ)
  const handleDownloadFile = (file: UploadedDocFile) => {
    try {
      if (file.dataUrl.startsWith("data:")) {
        saveAs(file.dataUrl, file.fileName);
      } else {
        const link = document.createElement("a");
        link.href = file.dataUrl;
        link.download = file.fileName;
        link.click();
      }
    } catch {
      window.open(file.dataUrl, "_blank");
    }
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
  const handleDeleteFile = (target: string | UploadedDocFile) => {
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

  const handleStartEdit = (file: UploadedDocFile) => {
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

  return (
    <div className="flex h-screen bg-slate-100 text-slate-800 font-sans overflow-hidden">
      {/* ফ্লোটিং নোটিফিকেশন */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* সাইডবার মেনু */}
      <aside className="w-60 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-indigo-300">BIMDT ইআরপি প্রশাসন</h2>
          <p className="text-[10px] text-slate-400">মেডিকেল টেকনোলজি অটোমেশন</p>
        </div>

        <nav className="p-3 space-y-1.5 text-xs font-semibold flex-1">
          {[
            { id: "curriculum", label: "কারিকুলাম ও বইয়ের তালিকা", icon: BookOpen },
            { id: "students", label: "শিক্ষার্থী ডাটাবেজ ও প্রশংসাপত্র", icon: Users },
            { id: "fee_collection", label: "ফি আদায় ও মানি রিসিট", icon: DollarSign },
            { id: "vouchers", label: "ব্যয় ভাউচার ও রসিদ", icon: Wallet },
            { id: "admit_card", label: "পরীক্ষা অ্যাডমিট কার্ড", icon: Award }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition text-left cursor-pointer ${
                  activeTab === item.id ? "bg-indigo-600 text-white font-bold shadow" : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Icon size={15} /> <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 bg-slate-950/80 text-[10px] text-slate-400 text-center">
          প্রিন্ট ইঞ্জিন v2.0 • রেডি
        </div>
      </aside>

      {/* মূল কার্যক্ষেত্র */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <div className="p-6 flex-1 space-y-5">
          {/* =========================================================================
              মডিউল ১: কারিকুলাম ও বইয়ের তালিকা (১০০% নিখুঁত প্রিন্ট সহ)
          ========================================================================= */}
          {activeTab === "curriculum" && (
            <div className="space-y-5">
              <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                  <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <BookOpen className="text-indigo-600" size={20} /> ৪-বছরের কারিকুলাম ও বইয়ের তালিকা
                  </h2>
                  <p className="text-[11px] text-slate-400">স্বাস্থ্য শিক্ষা অধিদপ্তর ও SMF অনুমোদিত বিষয়াবলি</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAutoSyncOfficialSyllabus}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Sparkles size={14} className="text-amber-500" /> অফিশিয়াল বিষয় অটো-লোড
                  </button>
                  <button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                  >
                    <Upload size={14} /> ফাইল/ফোল্ডার ইনপুট
                  </button>
                </div>
              </div>

              {/* ফিল্টার এবং প্রিন্ট বাটন বার */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center text-xs">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700">কোর্স:</span>
                    <select
                      value={selectedCourse}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                      className="border border-slate-300 p-1.5 rounded-lg bg-white font-bold text-indigo-700 outline-none cursor-pointer"
                    >
                      {IHT_COURSES_LIST.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700">বর্ষ নির্বাচন:</span>
                    <div className="flex gap-1">
                      {["১ম বর্ষ", "২য় বর্ষ", "৩য় বর্ষ", "৪র্থ বর্ষ"].map((y) => (
                        <button
                          key={y}
                          onClick={() => setSelectedYear(y)}
                          className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                            selectedYear === y ? "bg-indigo-600 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {y}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* কারিকুলাম প্রিন্ট বাটন */}
                <button
                  onClick={() => executeUniversalPrint("curriculum-print-sheet", `${selectedCourse} - ${selectedYear} কারিকুলাম`)}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                >
                  <Printer size={15} /> কারিকুলাম প্রিন্ট করুন
                </button>
              </div>

              {/* কারিকুলাম প্রিন্ট কন্টেইনার */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="curriculum-print-sheet">
                <div className="text-center pb-2 border-b border-slate-200">
                  <span className="text-xs font-bold text-indigo-800 uppercase tracking-wider">
                    {selectedCourse} • {selectedYear} এর অনুমোদিত বিষয়তালিকা
                  </span>
                </div>

                <table className="w-full text-left text-xs border border-slate-300 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100 text-slate-700 border-b border-slate-300 font-bold">
                    <tr>
                      <th className="p-3 w-28">কোড</th>
                      <th className="p-3">বিষয়ের নাম</th>
                      <th className="p-3 w-40">বর্ষ ও পর্ব</th>
                      <th className="p-3 w-20 text-center">ক্রেডিট</th>
                      <th className="p-3 w-28">ধরন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {currentSubjectList.map((sub) => (
                      <tr key={sub.code} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-indigo-700">{sub.code}</td>
                        <td className="p-3 font-semibold text-slate-800">{sub.name}</td>
                        <td className="p-3 text-slate-600">{sub.sem}</td>
                        <td className="p-3 text-center font-bold text-slate-700">{sub.credit}</td>
                        <td className="p-3 font-semibold text-emerald-700">{sub.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* কোর্স কারিকুলাম ফাইল ও ফোল্ডার সংগ্রহশালা (বর্ষের ব্যাজ ছাড়া ও সরাসরি এডিট সুবিধা সহ) */}
              <CurriculumArchive />
            </div>
          )}

          {/* =========================================================================
              মডিউল ২: শিক্ষার্থী প্রোফাইল ও অফিশিয়াল প্রিন্টার হাব (ভর্তি ফরম ও প্রশংসাপত্র)
          ========================================================================= */}
          {activeTab === "students" && (
            <div className="space-y-5">
              <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                  <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <Users className="text-indigo-600" size={20} /> শিক্ষার্থী প্রোফাইল ও অফিশিয়াল প্রিন্টার হাব
                  </h2>
                  <p className="text-[11px] text-slate-400">ভর্তি ফরম, বিস্তারিত প্রোফাইল ও প্রশংসাপত্র প্রিন্ট করুন</p>
                </div>
                <button
                  onClick={() => executeUniversalPrint("student-report-print-sheet", "শিক্ষার্থী ভর্তি রেজিস্টার")}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
                >
                  <Printer size={15} /> শিক্ষার্থী রেজিস্টার প্রিন্ট
                </button>
              </div>

              {/* শিক্ষার্থী তালিকা টেবিল */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm" id="student-report-print-sheet">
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
          )}

          {/* =========================================================================
              মডিউল ৩: ব্যয় ভাউচার ও রসিদ (মাল্টিপল খাত ও সমন্বিত ডেবিট ভাউচার প্রিন্ট সহ)
          ========================================================================= */}
          {activeTab === "vouchers" && (
            <div className="space-y-5">
              <ExpenseManagementModule />
            </div>
          )}

          {/* =========================================================================
              মডিউল ৪: পরীক্ষা অ্যাডমিট কার্ড (১০০% নিখুঁত প্রিন্ট সহ)
          ========================================================================= */}
          {activeTab === "admit_card" && (
            <div className="space-y-5">
              <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                  <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <Award className="text-emerald-600" size={20} /> অফিসিয়াল পরীক্ষা প্রবেশপত্র / অ্যাডমিট কার্ড
                  </h2>
                  <p className="text-[11px] text-slate-400">পরীক্ষার্থীদের প্রবেশপত্র প্রিন্ট ও সেভ</p>
                </div>
                <button
                  onClick={() => executeUniversalPrint("admit-card-official-sheet", "অফিসিয়াল পরীক্ষা প্রবেশপত্র (Admit Card)")}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
                >
                  <Printer size={15} /> অ্যাডমিট কার্ড প্রিন্ট করুন
                </button>
              </div>

              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-w-3xl mx-auto" id="admit-card-official-sheet">
                <table style={{ border: "none", width: "100%" }}>
                  <tbody>
                    <tr style={{ border: "none" }}>
                      <td style={{ border: "none", width: "70%" }}>
                        <p><strong>শিক্ষার্থীর নাম:</strong> মো: রাকিবুল হাসান (Rakibul Hasan)</p>
                        <p><strong>শিক্ষার্থী আইডি:</strong> STU-2026-1001</p>
                        <p><strong>কোর্স:</strong> ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)</p>
                        <p><strong>পরীক্ষা:</strong> ১ম বর্ষ ফাইনাল পরীক্ষা ২০২৬</p>
                      </td>
                      <td style={{ border: "none", width: "30%", textAlign: "right" }}>
                        <div style={{ border: "1px dashed #64748b", width: "90px", height: "100px", textAlign: "center", paddingTop: "35px", marginLeft: "auto", fontSize: "10px" }}>
                          ছবি সংযুক্ত
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>

                <h4 style={{ margin: "10px 0 5px 0", fontSize: "11pt", fontWeight: "bold" }}>পরীক্ষার সময়সূচী ও কক্ষ নম্বর:</h4>
                <table className="w-full text-xs">
                  <thead>
                    <tr>
                      <th>কোড</th>
                      <th>বিষয়ের নাম</th>
                      <th>তারিখ</th>
                      <th>সময়</th>
                      <th>কক্ষ নম্বর</th>
                      <th>স্বাক্ষর</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ fontWeight: "bold", fontFamily: "monospace" }}>67111</td>
                      <td>ডেন্টাল অ্যানাটমি ও ফিজিওলজি</td>
                      <td>12/10/2026</td>
                      <td>10:00 AM</td>
                      <td>Hall A</td>
                      <td>---------</td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: "bold", fontFamily: "monospace" }}>67112</td>
                      <td>ওরাল হিস্টোলজি এন্ড এমব্রায়োলজি</td>
                      <td>14/10/2026</td>
                      <td>10:00 AM</td>
                      <td>Hall B</td>
                      <td>---------</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ৫. ফি আদায় ও মানি রিসিট মডিউল */}
          {activeTab === "fee_collection" && (
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                  <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <DollarSign className="text-emerald-600" size={20} /> ছাত্র-ছাত্রীদের ফি আদায় ও মানি রিসিট ব্যবস্থাপনা
                  </h2>
                  <p className="text-[11px] text-slate-400">মাল্টিপল ফি এন্ট্রি, লেনদেনের হিস্ট্রি ও তাৎক্ষণিক মানি রিসিট প্রিন্ট</p>
                </div>
              </div>

              <FeeCollectionModule institution={institution} studentsList={studentsList} />
            </div>
          )}
        </div>
      </main>

      {/* মডাল: কারিকুলাম ডকুমেন্ট ভিউয়ার */}
      {activeViewingFile && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full h-[90vh] p-6 border shadow-2xl flex flex-col text-xs space-y-4">
            <div className="flex justify-between items-center border-b pb-3 shrink-0">
              <div>
                <h3 className="text-sm font-bold text-slate-800">{activeViewingFile.fileName}</h3>
                <p className="text-[11px] text-slate-500">{activeViewingFile.course} ({activeViewingFile.year})</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => executeUniversalPrint("active-view-file-area", activeViewingFile.fileName)}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 shadow cursor-pointer"
                >
                  <Printer size={13} /> প্রিন্ট করুন
                </button>
                <button
                  onClick={() => setActiveViewingFile(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 p-2" id="active-view-file-area">
              {activeViewingFile.fileType === "PDF" ? (
                <iframe src={activeViewingFile.dataUrl} className="w-full h-full rounded-lg bg-white border-0" title="PDF Reader" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-white rounded-lg p-6 text-center space-y-3">
                  <FileCode size={48} className="text-blue-600" />
                  <h4 className="font-bold text-sm text-slate-800">মাইক্রোসফট ওয়ার্ড ফাইল (.DOCX / .DOC)</h4>
                  <p className="text-slate-500 max-w-md text-[11px]">ওয়ার্ড ফাইলটি সরাসরি ওপেন করতে নিচের বাটনে চাপ দিন।</p>
                  <button
                    onClick={() => handleDownloadFile(activeViewingFile)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Download size={14} /> এমএস ওয়ার্ডে ডাউনলোড করুন
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* মডাল: ফাইল আপলোড */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Upload size={16} className="text-emerald-600" /> কারিকুলাম ডকুমেন্ট আপলোড
              </h3>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 text-center">
              <div className="border-2 border-dashed border-indigo-200 rounded-xl p-6 bg-indigo-50/30 space-y-2">
                <FileText size={36} className="mx-auto text-indigo-500" />
                <h4 className="font-bold text-slate-800">স্ক্যানকৃত PDF অথবা Word (.docx) ফাইল বাছুন</h4>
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
      {/* =========================================================================
          স্ক্রিনশটের হুবহু মোডাল: ভর্তি ফরম ও প্রোফাইল / প্রশংসাপত্র ও ডায়নামিক প্রিন্ট কন্ট্রোল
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
                    "printable-student-card-area",
                    modalSubTab === "profile" ? "শিক্ষার্থী ভর্তি বিবরণী" : "প্রশংসাপত্র (Testimonial)"
                  )
                }
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-2 shadow-md transition cursor-pointer"
              >
                <Printer size={15} /> প্রিন্ট করুন
              </button>
            </div>

            {/* প্রিন্টযোগ্য মূল কার্ড (লোগো ও ছবি আপলোড অপশন সহ) */}
            <div
              id="printable-student-card-area"
              className="bg-white p-8 rounded-2xl border border-slate-300 shadow-sm space-y-6 relative overflow-hidden"
            >
              {/* ১. অফিসিয়াল লেটারহেড ও প্রতিষ্ঠানের লোগো ইনপুট */}
              <div className="text-center space-y-1 pb-4 border-b-2 border-slate-900">
                <div className="flex items-center justify-center gap-3">
                  {/* লোগো আপলোড বাটন ও প্রিভিউ */}
                  <div className="relative group shrink-0">
                    <label
                      htmlFor="institute-logo-input"
                      className="w-14 h-14 rounded-xl border-2 border-dashed border-emerald-600 flex items-center justify-center cursor-pointer overflow-hidden bg-slate-50 hover:bg-emerald-50 transition shadow-sm"
                      title="ক্লিক করে প্রতিষ্ঠানের লোগো আপলোড করুন"
                    >
                      {institution.logo ? (
                        <img src={institution.logo} alt="Logo" className="w-full h-full object-contain p-1" />
                      ) : (
                        <div className="w-full h-full bg-emerald-700 flex items-center justify-center text-white font-bold text-2xl">
                          B
                        </div>
                      )}
                      {/* মাউস হোভার করলে ক্যামেরা আইকন আসবে (প্রিন্টে আসবে না) */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition no-print">
                        <Camera size={16} />
                      </div>
                    </label>
                    <input
                      id="institute-logo-input"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </div>

                  <div>
                    <h2 className="text-lg font-black text-slate-900 leading-tight">{institution.nameBn}</h2>
                    <p className="text-[11px] font-bold text-slate-700 tracking-wider font-sans">{institution.nameEn}</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600">{institution.address}</p>
                <p className="text-[10px] text-slate-500 font-mono">{institution.emailWebsite}</p>
              </div>

              {/* টাইটেল */}
              <div className="text-center">
                <span className="text-xs font-bold text-emerald-800 border-b-2 border-emerald-800 pb-0.5 uppercase tracking-wide">
                  {modalSubTab === "profile" ? "শিক্ষার্থী ভর্তি বিবরণী" : "প্রশংসাপত্র ও চরিত্র সনদ"}
                </span>
              </div>

              {/* ২. শিক্ষার্থীর ছবি আপলোড ও বিস্তারিত তথ্য */}
              {modalSubTab === "profile" && (
                <div className="space-y-6 text-xs">
                  <div className="flex justify-between items-start border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-4">
                      {/* শিক্ষার্থীর ছবি আপলোড বক্স */}
                      <div className="relative group shrink-0">
                        <label
                          htmlFor="student-photo-input"
                          className="w-24 h-28 border-2 border-dashed border-slate-400 rounded-xl bg-slate-100 overflow-hidden flex flex-col items-center justify-center cursor-pointer hover:border-indigo-600 transition shadow-inner"
                          title="ক্লিক করে শিক্ষার্থীর ছবি আপলোড করুন"
                        >
                          {activeStudentModal.photo ? (
                            <img
                              src={activeStudentModal.photo}
                              alt={activeStudentModal.nameBn}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-slate-400 space-y-1">
                              <Camera size={24} className="text-slate-400" />
                              <span className="text-[9px] font-bold">ছবি যুক্ত করুন</span>
                            </div>
                          )}
                          {/* হোভার ওভারলে (প্রিন্টে হাইড থাকবে) */}
                          <div className="absolute inset-0 bg-indigo-900/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[10px] font-bold transition no-print">
                            <Camera size={18} />
                            <span>পরিবর্তন</span>
                          </div>
                        </label>
                        <input
                          id="student-photo-input"
                          type="file"
                          accept="image/*"
                          onChange={handleStudentPhotoUpload}
                          className="hidden"
                        />
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-slate-900">{activeStudentModal.nameBn}</h3>
                        <p className="text-xs font-mono font-bold text-slate-600 uppercase">{activeStudentModal.nameEn}</p>
                        <p className="text-xs font-mono font-bold text-indigo-700">আইডি: {activeStudentModal.id}</p>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <p>
                        <strong>কোর্স:</strong>{" "}
                        <span className="text-indigo-900 font-bold">{activeStudentModal.courseName}</span>
                      </p>
                      <p>
                        <strong>ব্যাচ:</strong> {activeStudentModal.batch} | <strong>সেশন:</strong>{" "}
                        {activeStudentModal.session}
                      </p>
                      <p>
                        <strong>ভর্তির তারিখ:</strong> {activeStudentModal.admissionDate}
                      </p>
                    </div>
                  </div>

                  {/* ব্যক্তিগত ও ঠিকানা গ্রিড */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/50">
                      <h4 className="font-bold text-slate-800 border-b pb-1 text-xs text-indigo-900">
                        ব্যক্তিগত ও পারিবারিক তথ্য
                      </h4>
                      <p><strong>জন্ম তারিখ:</strong> {activeStudentModal.dob}</p>
                      <p><strong>পিতার নাম:</strong> {activeStudentModal.fatherNameBn}</p>
                      <p><strong>মাতার নাম:</strong> {activeStudentModal.motherNameBn}</p>
                      <p><strong>মোবাইল নম্বর:</strong> {activeStudentModal.studentPhone}</p>
                      <p>
                        <strong>রক্তের গ্রুপ:</strong> {activeStudentModal.bloodGroup} |{" "}
                        <strong>ধর্ম:</strong> {activeStudentModal.religion}
                      </p>
                    </div>

                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/50">
                      <h4 className="font-bold text-slate-800 border-b pb-1 text-xs text-indigo-900">
                        ঠিকানা ও অভিভাবক
                      </h4>
                      <p><strong>বর্তমান ঠিকানা:</strong> {activeStudentModal.presentAddress}</p>
                      <p><strong>স্থায়ী ঠিকানা:</strong> {activeStudentModal.permanentAddress}</p>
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
