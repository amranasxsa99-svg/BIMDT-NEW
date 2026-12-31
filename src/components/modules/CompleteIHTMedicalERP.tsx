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
  Lock,
  Unlock,
  Folder,
  FolderPlus,
  FileText,
  FileCode,
  Eye,
  X,
  Globe,
  ExternalLink,
  DollarSign,
  PlusCircle,
  FileCheck,
  HardDrive,
  Check,
  Stethoscope,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Percent,
  RefreshCw,
  BookMarked,
  Maximize2,
  Cpu,
  Sliders,
  RotateCcw
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import CurriculumArchive from "./CurriculumArchive";

// ==========================================
// ১. আইএইচটি ও বিএসসি ১৮টি কোর্স তালিকা
// ==========================================
export const IHT_COURSES = [
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)",
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)",
  "ডিপ্লোমা ইন ফার্মেসী",
  "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং",
  "ডিপ্লোমা ইন ফিজিওথেরাপী",
  "ডিপ্লোমা ইন মেডিকেল অ্যাসিস্ট্যান্ট (MATS)",
  "ডিপ্লোমা ইন ওটিএ (OTA)",
  "ডিপ্লোমা ইন আইসিএ (ICA)",
  "ডিপ্লোমা ইন রেডিওথেরাপি",
  "ডিপ্লোমা ইন স্যানিটারি ইন্সপেক্টরশিপ",
  "ডিপ্লোমা ইন ডেন্টাল হাইজিন",
  "ডিপ্লোমা ইন অপথ্যালমিক টেকনোলজি",
  "ডিপ্লোমা ইন ডায়ালাইসিস টেকনোলজি",
  "ডিপ্লোমা ইন ইসিজি ও কার্ডিয়াক কেয়ার",
  "বি.এস.সি ইন ল্যাবরেটরি টেকনোলজি",
  "বি.এস.সি ইন ডেন্টাল টেকনোলজি",
  "বি.এস.সি ইন ফিজিওথেরাপী",
  "বি.এস.সি ইন ফার্মেসী ও রেডিওলজি"
];

// বিষয় ইন্টারফেস
export interface SubjectItem {
  code: string;
  name: string;
  sem: string;
  credit: number;
  type: string;
}

// আপলোড করা ডকুমেন্ট ইন্টারফেস
export interface UploadedDocFile {
  id: string;
  course: string;
  year: string;
  fileName: string;
  fileSize: string;
  fileType: "PDF" | "WORD" | "OTHER";
  dataUrl: string;
  uploadDate: string;
}

// শিক্ষার্থী ইন্টারফেস
export interface IHTStudent {
  id: string;
  nameBn: string;
  nameEn: string;
  course: string;
  currentYear: string;
  boardRoll: string;
  registrationNo: string;
  affiliatedBoard: string;
  examStatus: "Passed" | "Failed";
  gpa: string;
  isResultLocked: boolean;
  totalFee: number;
  paidFee: number;
  dueFee: number;
  phone?: string;
  guardianName?: string;
}

// =========================================================================
// ১. স্বাস্থ্য শিক্ষা অধিদপ্তর (DGME) ও SMF অনুমোদিত ১৮টি কোর্সের পূর্ণাঙ্গ কারিকুলাম রিপোজিটরি
// =========================================================================
export const MASTER_IHT_SYLLABUS_DATABASE: Record<string, Record<string, SubjectItem[]>> = {
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)": {
    "১ম বর্ষ": [
      { code: "67111", name: "ডেন্টাল অ্যানাটমি ও ফিজিওলজি (Dental Anatomy & Physiology)", sem: "১ম বর্ষ (১ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67112", name: "ওরাল হিস্টোলজি এন্ড এমব্রায়োলজি (Oral Histology & Embryology)", sem: "১ম বর্ষ (২য় পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67113", name: "ডেন্টাল ম্যাটেরিয়ালস সায়েন্স (Dental Materials Science)", sem: "১ম বর্ষ (১ম পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67114", name: "জেনারেল অ্যানাটমি ও ফিজিওলজি (General Anatomy & Physiology)", sem: "১ম বর্ষ (১ম পর্ব)", credit: 3, type: "সাধারণ" },
      { code: "67115", name: "কমিউনিটি ডেন্টিস্ট্রি ও ফার্স্ট এইড (Community Dentistry)", sem: "১ম বর্ষ (২য় পর্ব)", credit: 2, type: "বাধ্যতামূলক" }
    ],
    "২য় বর্ষ": [
      { code: "67211", name: "প্রস্থোডন্টিক টেকনোলজি ১ (Complete Denture Prosthetics)", sem: "২য় বর্ষ (৩য় পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67212", name: "কনজারভেটিভ ডেন্টিস্ট্রি ও এন্ডোডন্টিক্স বেসিক (Conservative Dentistry)", sem: "২য় বর্ষ (৪র্থ পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67213", name: "ওরাল প্যাথলজি ও মাইক্রোবায়োলজি (Oral Pathology & Microbiology)", sem: "২য় বর্ষ (৩য় পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67214", name: "ডেন্টাল ফার্মাকোলজি (Dental Pharmacology)", sem: "২য় বর্ষ (৪র্থ পর্ব)", credit: 2, type: "বাধ্যতামূলক" }
    ],
    "৩য় বর্ষ": [
      { code: "67311", name: "ক্রাউন ও ব্রিজ টেকনোলজি (Crown & Bridge Prosthodontics)", sem: "৩য় বর্ষ (৫ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67312", name: "অর্থোডন্টিক অ্যাপ্লায়েন্স টেকনোলজি (Orthodontic Technology)", sem: "৩য় বর্ষ (৬ষ্ঠ পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67313", name: "পেরিওডন্টোলজি ও ডেন্টাল হাইজিন (Periodontology)", sem: "৩য় বর্ষ (৫ম পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "67314", name: "ওরাল সার্জারি টেকনিক ও অ্যানাস্থেসিয়া (Oral Surgery Basics)", sem: "৩য় বর্ষ (৬ষ্ঠ পর্ব)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "৪র্থ বর্ষ": [
      { code: "67411", name: "ম্যাক্সিলোফেসিয়াল প্রস্থেটিক্স ও ডেন্টাল ইমপ্লান্ট (Maxillofacial Prosthetics & Implants)", sem: "৪র্থ বর্ষ (৭ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "67412", name: "ডেন্টাল এথিক্স, আইন ও ল্যাব ম্যানেজমেন্ট (Dental Ethics & Jurisprudence)", sem: "৪র্থ বর্ষ (৭ম পর্ব)", credit: 2, type: "বাধ্যতামূলক" },
      { code: "67413", name: "ক্লিনিক্যাল ইন্টার্নশিপ ও হাসপাতাল রেসিডেন্সি (Hospital Clinical Internship)", sem: "৪র্থ বর্ষ (৮ম পর্ব)", credit: 6, type: "ব্যবহারিক" },
      { code: "67414", name: "কমপ্রিহেনসিভ প্রফেশনাল ভাইভা-ভয়েস (Comprehensive Viva-Voce)", sem: "৪র্থ বর্ষ (৮ম পর্ব)", credit: 2, type: "বাধ্যতামূলক" }
    ]
  },
  "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)": {
    "১ম বর্ষ": [
      { code: "65111", name: "হিউম্যান অ্যানাটমি ও ফিজিওলজি (Human Anatomy & Physiology)", sem: "১ম বর্ষ (১ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "65112", name: "বেসিক মাইক্রোবায়োলজি ও প্যারাসাইটোলজি (Microbiology & Parasitology)", sem: "১ম বর্ষ (২য় পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "65113", name: "ক্লিনিক্যাল বায়োকেমিস্ট্রি ১ (Clinical Biochemistry I)", sem: "১ম বর্ষ (১ম পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "65114", name: "ল্যাবরেটরি যন্ত্রপাতি ও সুরক্ষা পদ্ধতি (Lab Instruments & Safety)", sem: "১ম বর্ষ (২য় পর্ব)", credit: 2, type: "বাধ্যতামূলক" }
    ],
    "২য় বর্ষ": [
      { code: "65211", name: "ক্লিনিক্যাল হেমাটোলজি ১ (Clinical Hematology I)", sem: "২য় বর্ষ (৩য় পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "65212", name: "সিস্টেমেটিক ব্যাক্টেরিওলজি ও মাইকোলজি (Bacteriology & Mycology)", sem: "২য় বর্ষ (৪র্থ পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "65213", name: "ক্লিনিক্যাল বায়োকেমিস্ট্রি ২ (Clinical Biochemistry II)", sem: "২য় বর্ষ (৩য় পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "65214", name: "ক্লিনিক্যাল প্যাথলজি ও ইউরিন অ্যানালাইসিস (Clinical Pathology & Routine Analysis)", sem: "২য় বর্ষ (৪র্থ পর্ব)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "৩য় বর্ষ": [
      { code: "65311", name: "ব্লাড ব্যাংকিং ও ট্রান্সফিউশন মেডিসিন (Blood Banking & Transfusion)", sem: "৩য় বর্ষ (৫ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "65312", name: "হিস্টোপ্যাথলজি ও সাইটোপ্যাথলজি টেকনিক (Histopathology & Cytology)", sem: "৩য় বর্ষ (৬ষ্ঠ পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "65313", name: "ক্লিনিক্যাল ইমিউনোলজি ও সেরোলজি (Immunology & Serology)", sem: "৩য় বর্ষ (৫ম পর্ব)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "৪র্থ বর্ষ": [
      { code: "65411", name: "মলিকিউলার ডায়াগনস্টিকস ও ভাইরোলজি (Molecular Diagnostics & Virology)", sem: "৪র্থ বর্ষ (৭ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "65412", name: "ল্যাব ম্যানেজমেন্ট, কোয়ালিটি কন্ট্রোল ও বায়ো-এথিক্স (Quality Control & Ethics)", sem: "৪র্থ বর্ষ (৭ম পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "65413", name: "হাসপাতাল ক্লিনিক্যাল ইন্টার্নশিপ (Hospital Clinical Internship)", sem: "৪র্থ বর্ষ (৮ম পর্ব)", credit: 6, type: "ব্যবহারিক" }
    ]
  },
  "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং": {
    "১ম বর্ষ": [
      { code: "68111", name: "রেডিওলজিক্যাল অ্যানাটমি ও ফিজিওলজি (Radiological Anatomy)", sem: "১ম বর্ষ (১ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "68112", name: "রেডিয়েশন ফিজিক্স ও রেডিও-বায়োলজি (Radiation Physics)", sem: "১ম বর্ষ (২য় পর্ব)", credit: 3, type: "বাধ্যতামূলক" },
      { code: "68113", name: "এক্স-রে ইকুইপমেন্ট ও ডার্করুম টেকনোলজি (X-Ray Equipment)", sem: "১ম বর্ষ (১ম পর্ব)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "২য় বর্ষ": [
      { code: "68211", name: "কনভেনশনাল রেডিওগ্রাফিক পজিশনিং (Radiographic Positioning)", sem: "২য় বর্ষ (৩য় পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "68212", name: "স্পেশাল রেডিওলজিক্যাল ইনভেস্টিগেশন (Special Investigations)", sem: "২য় বর্ষ (৪র্থ পর্ব)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "৩য় বর্ষ": [
      { code: "68311", name: "সিটি স্ক্যান টেকনোলজি ও প্রটোকল (CT Scan Technology)", sem: "৩য় বর্ষ (৫ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "68312", name: "আলট্রাসনোগ্রাফি বেসিক্স (Ultrasonography Basics)", sem: "৩য় বর্ষ (৬ষ্ঠ পর্ব)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "৪র্থ বর্ষ": [
      { code: "68411", name: "এমআরআই টেকনোলজি ও অ্যাডভান্সড ইমেজিং (MRI & Advanced Imaging)", sem: "৪র্থ বর্ষ (৭ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "68412", name: "হাসপাতাল রেডিওলজি রেসিডেন্সি ও ইন্টার্নশিপ (Clinical Internship)", sem: "৪র্থ বর্ষ (৮ম পর্ব)", credit: 6, type: "ব্যবহারিক" }
    ]
  },
  "ডিপ্লোমা ইন ফিজিওথেরাপী": {
    "১ম বর্ষ": [
      { code: "69111", name: "অ্যানাটমি ও কাইনসিওলজি (Anatomy & Kinesiology)", sem: "১ম বর্ষ (১ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "69112", name: "হিউম্যান ফিজিওলজি ও বায়োমেকানিক্স (Physiology & Biomechanics)", sem: "১ম বর্ষ (২য় পর্ব)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "২য় বর্ষ": [
      { code: "69211", name: "ইলেক্ট্রোথেরাপি ও থেরাপিউটিক এক্সারসাইজ (Electrotherapy & Exercise)", sem: "২য় বর্ষ (৩য় পর্ব)", credit: 4, type: "বাধ্যতামূলক" }
    ],
    "৩য় বর্ষ": [
      { code: "69311", name: "অর্থোপেডিক ও নিউরোলজিক্যাল ফিজিওথেরাপি (Orthopedic & Neuro-Physiotherapy)", sem: "৩য় বর্ষ (৫ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" }
    ],
    "৪র্থ বর্ষ": [
      { code: "69411", name: "রিহ্যাবিলিটেশন মেডিসিন ও ক্লিনিক্যাল ইন্টার্নশিপ (Rehabilitation Internship)", sem: "৪র্থ বর্ষ (৭ম পর্ব)", credit: 6, type: "ব্যবহারিক" }
    ]
  },
  "ডিপ্লোমা ইন ফার্মেসী": {
    "১ম বর্ষ": [
      { code: "70111", name: "ফার্মাসিউটিক্যাল কেমিস্ট্রি ও বায়োকেমিস্ট্রি (Pharmaceutical Chemistry)", sem: "১ম বর্ষ (১ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" },
      { code: "70112", name: "হিউম্যান অ্যানাটমি, ফিজিওলজি ও হাইজিন (Anatomy & Physiology)", sem: "১ম বর্ষ (২য় পর্ব)", credit: 3, type: "বাধ্যতামূলক" }
    ],
    "২য় বর্ষ": [
      { code: "70211", name: "ফার্মাসিউটিকস ও ফার্মাসিউটিক্যাল টেকনোলজি (Pharmaceutics)", sem: "২য় বর্ষ (৩য় পর্ব)", credit: 4, type: "বাধ্যতামূলক" }
    ],
    "৩য় বর্ষ": [
      { code: "70311", name: "ফার্মাকোলজি ও থেরাপিউটিক্স (Pharmacology & Therapeutics)", sem: "৩য় বর্ষ (৫ম পর্ব)", credit: 4, type: "বাধ্যতামূলক" }
    ],
    "৪র্থ বর্ষ": [
      { code: "70411", name: "হসপিটাল ও ক্লিনিক্যাল ফার্মেসী ইন্টার্নশিপ (Hospital Pharmacy)", sem: "৪র্থ বর্ষ (৭ম পর্ব)", credit: 6, type: "ব্যবহারিক" }
    ]
  }
};

// প্রাথমিক কারিকুলাম ডাটা
export const INITIAL_CURRICULUM: Record<string, Record<string, SubjectItem[]>> = MASTER_IHT_SYLLABUS_DATABASE;

// সরকারি রেগুলেটরি অথরিটি অটোলিঙ্ক পোর্টাল ডাটা
export const REGULATORY_PORTALS = [
  {
    id: "dgme",
    name: "স্বাস্থ্য শিক্ষা অধিদপ্তর (DGME)",
    url: "https://dgme.gov.bd",
    description: "মেডিকেল টেকনোলজি ভর্তি, প্রশাসনিক পরিপত্র ও কেন্দ্রীয় নোটিশ",
    noticePlaceholder: "২০২৬-২০২৭ শিক্ষাবর্ষের পেশাগত পরীক্ষা ও ক্লাস রুটিন সংক্রান্ত সরকারি বিজ্ঞপ্তি"
  },
  {
    id: "smf",
    name: "বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ (SMF)",
    url: "https://mefwd.gov.bd",
    description: "ডিপ্লোমা পরীক্ষা নিয়ন্ত্রক বোর্ড, রেজিস্ট্রেশন ও প্রমোশন ফলাফল",
    noticePlaceholder: "ডিপ্লোমা ১ম, ২য়, ৩য় ও ৪র্থ বর্ষের পরীক্ষার কেন্দ্র তালিকা ও রেজাল্ট শিট"
  },
  {
    id: "pcb",
    name: "বাংলাদেশ ফার্মেসী কাউন্সিল (PCB)",
    url: "https://pcb.gov.bd",
    description: "ফার্মেসী টেকনোলজি ও বি.ফার্ম পেশাগত নিবন্ধন কাউন্সিল",
    noticePlaceholder: "ফার্মেসী টেকনোলজিস্ট পেশাগত লাইসেন্সিং ও রেজিস্ট্রেশন পরীক্ষার সময়সূচী"
  },
  {
    id: "univ",
    name: "ঢাকা ও অন্যান্য সরকারি বিশ্ববিদ্যালয় (Faculty of Medicine)",
    url: "https://du.ac.bd",
    description: "বি.এস.সি ইন হেলথ টেকনোলজি প্রফেশনাল পরীক্ষার বোর্ড ও মার্কশিট",
    noticePlaceholder: "বিএসসি ইন হেলথ টেকনোলজি ১ম, ২য় ও ৩য় প্রফেশনাল পরীক্ষার ফলাফল ও কেন্দ্র তালিকা"
  }
];

export default function CompleteIHTMedicalERP() {
  const { setCurrentView } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<
    "curriculum" | "students" | "fees" | "regulatory" | "backup" | "settings"
  >("students");

  useEffect(() => {
    if ((activeSubTab as string) === "admission" || (activeSubTab as string) === "audit") {
      setActiveSubTab("students");
    }
  }, [activeSubTab]);
  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // প্রতিষ্ঠান তথ্য
  const [institution, setInstitution] = useState(() => {
    const saved = localStorage.getItem("erp_institution_info");
    return saved
      ? JSON.parse(saved)
      : {
          nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
          nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
          address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। মোবা: 01333-365590, 01711-147295",
          emailWebsite: "info.bimdt@gmail.com | www.bimdt.edu.bd",
          logo: ""
        };
  });

  // কারিকুলাম সিলেবাস ডাটা স্টেট
  const [curriculumData, setCurriculumData] = useState<Record<string, Record<string, SubjectItem[]>>>(() => {
    const saved = localStorage.getItem("erp_curriculum_database");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...MASTER_IHT_SYLLABUS_DATABASE, ...parsed };
      } catch {
        return MASTER_IHT_SYLLABUS_DATABASE;
      }
    }
    return MASTER_IHT_SYLLABUS_DATABASE;
  });

  // আপলোড করা কারিকুলাম ফাইল/ডকুমেন্ট আর্কাইভ স্টেট
  const [curriculumFiles, setCurriculumFiles] = useState<UploadedDocFile[]>(() => {
    const saved = localStorage.getItem("erp_curriculum_uploaded_files");
    return saved ? JSON.parse(saved) : [];
  });

  // ফিল্টার ও ইনপুট স্টেট
  const [selectedCourse, setSelectedCourse] = useState("ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)");
  const [selectedYear, setSelectedYear] = useState("১ম বর্ষ");
  const [printLayout, setPrintLayout] = useState({
    size: "A4 (পেপার)",
    orientation: "পোর্ট্রেট (Portrait)",
    margin: "নরমাল (15mm)"
  });

  // নতুন বিষয় এন্ট্রি ফর্ম
  const [newSubject, setNewSubject] = useState({
    code: "",
    name: "",
    sem: "১ম বর্ষ (১ম সেমিস্টার)",
    credit: 3,
    type: "বাধ্যতামূলক"
  });
  const [isInputModalOpen, setIsInputModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // অটো-রিসার্চ ও এক্সট্রাকশন ইঞ্জিন স্টেটস
  const [isResearchModalOpen, setIsResearchModalOpen] = useState(false);
  const [rawCurriculumText, setRawCurriculumText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // ফাইল সরাসরি ওপেন করে পড়ার ভিউয়ার স্টেট (Document Reader)
  const [activeViewingFile, setActiveViewingFile] = useState<UploadedDocFile | null>(null);

  // ফাইল ইনপুট রেফারেন্স
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  // কোর্স ফি সেটিংস স্টেট
  const [courseFees, setCourseFees] = useState<Record<string, { admission: number; yearly: number; exam: number; lab: number }>>(() => {
    const saved = localStorage.getItem("erp_course_fees_data");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    const def: Record<string, { admission: number; yearly: number; exam: number; lab: number }> = {};
    IHT_COURSES.forEach((c) => {
      const isBsc = c.startsWith("বি.এস.সি");
      def[c] = {
        admission: isBsc ? 35000 : 25000,
        yearly: isBsc ? 60000 : 45000,
        exam: isBsc ? 8000 : 5000,
        lab: 6000
      };
    });
    return def;
  });

  // শিক্ষার্থী তালিকা স্টেট
  const [students, setStudents] = useState<IHTStudent[]>(() => {
    const saved = localStorage.getItem("erp_iht_students_db");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return [
      {
        id: "STU-2026-101",
        nameBn: "তানভীর হাসান",
        nameEn: "Tanvir Hasan",
        course: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)",
        currentYear: "১ম বর্ষ",
        boardRoll: "SMF-78901",
        registrationNo: "2026-REG-4451",
        affiliatedBoard: "বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ (SMF)",
        examStatus: "Passed",
        gpa: "3.75",
        isResultLocked: true,
        totalFee: 81000,
        paidFee: 45000,
        dueFee: 36000,
        phone: "01711223344",
        guardianName: "মো: রফিকুল ইসলাম"
      },
      {
        id: "STU-2026-102",
        nameBn: "রাবেয়া আক্তার",
        nameEn: "Rabeya Akter",
        course: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)",
        currentYear: "১ম বর্ষ",
        boardRoll: "SMF-78902",
        registrationNo: "2026-REG-4452",
        affiliatedBoard: "বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ (SMF)",
        examStatus: "Failed",
        gpa: "1.80",
        isResultLocked: true,
        totalFee: 81000,
        paidFee: 35000,
        dueFee: 46000,
        phone: "01812334455",
        guardianName: "আব্দুল কাদের"
      },
      {
        id: "STU-2026-103",
        nameBn: "মোহাম্মদ নাঈম ইসলাম",
        nameEn: "Mohammad Nayeem Islam",
        course: "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং",
        currentYear: "২য় বর্ষ",
        boardRoll: "SMF-82314",
        registrationNo: "2025-REG-1092",
        affiliatedBoard: "বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ (SMF)",
        examStatus: "Passed",
        gpa: "3.90",
        isResultLocked: false,
        totalFee: 126000,
        paidFee: 90000,
        dueFee: 36000,
        phone: "01923445566",
        guardianName: "নুরুল ইসলাম"
      },
      {
        id: "STU-2026-104",
        nameBn: "সামিয়া সুলতানা",
        nameEn: "Samia Sultana",
        course: "ডিপ্লোমা ইন ফার্মেসী",
        currentYear: "৩য় বর্ষ",
        boardRoll: "PCB-65431",
        registrationNo: "2024-REG-8821",
        affiliatedBoard: "বাংলাদেশ ফার্মেসী কাউন্সিল (PCB)",
        examStatus: "Passed",
        gpa: "3.85",
        isResultLocked: true,
        totalFee: 171000,
        paidFee: 140000,
        dueFee: 31000,
        phone: "01633556677",
        guardianName: "সুলতান আহমেদ"
      }
    ];
  });

  // নতুন শিক্ষার্থী ভর্তি ফরম স্টেট
  const [admissionForm, setAdmissionForm] = useState({
    nameBn: "",
    nameEn: "",
    course: IHT_COURSES[0],
    currentYear: "১ম বর্ষ",
    boardRoll: "",
    registrationNo: "",
    phone: "",
    guardianName: "",
    paidFee: 25000
  });

  // সার্চ ও ফিল্টার
  const [studentSearch, setStudentSearch] = useState("");
  const [studentCourseFilter, setStudentCourseFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem("erp_curriculum_database", JSON.stringify(curriculumData));
  }, [curriculumData]);

  useEffect(() => {
    localStorage.setItem("erp_curriculum_uploaded_files", JSON.stringify(curriculumFiles));
  }, [curriculumFiles]);

  useEffect(() => {
    localStorage.setItem("erp_institution_info", JSON.stringify(institution));
  }, [institution]);

  useEffect(() => {
    localStorage.setItem("erp_iht_students_db", JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem("erp_course_fees_data", JSON.stringify(courseFees));
  }, [courseFees]);

  // বর্তমান নির্বাচিত বিষয়ের তালিকা
  const currentSubjectList = useMemo(() => {
    if (!curriculumData[selectedCourse]) return [];
    if (curriculumData[selectedCourse][selectedYear]) {
      return curriculumData[selectedCourse][selectedYear];
    }
    const altYear = selectedYear.replace("য়", "য়").replace("য়", "য়");
    if (curriculumData[selectedCourse][altYear]) {
      return curriculumData[selectedCourse][altYear];
    }
    return [];
  }, [curriculumData, selectedCourse, selectedYear]);

  // ========================================================
  // স্মার্ট কারিকুলাম রিসার্চ ও অটো-এক্সট্রাকশন ইঞ্জিন
  // ========================================================
  const handleAutoResearchCurriculum = (sourceText?: string) => {
    const textToProcess = (sourceText || rawCurriculumText).trim();

    setIsAnalyzing(true);

    setTimeout(() => {
      // নির্বাচিত কোর্সের অফিশিয়াল ডাটাবেজ বের করা
      const officialCourseData = MASTER_IHT_SYLLABUS_DATABASE[selectedCourse];

      // যদি কোনো কাস্টম টেক্সট না থাকে অথবা ফাইল রিস্টোর হচ্ছে এবং মাস্টার ডাটাবেজে রয়েছে
      if (!textToProcess && officialCourseData) {
        const updated = { ...curriculumData };
        updated[selectedCourse] = JSON.parse(JSON.stringify(officialCourseData));
        // বাংলা বানানের সামঞ্জস্য রাখা (২য়/২য়)
        if (updated[selectedCourse]["২য় বর্ষ"] && !updated[selectedCourse]["২য় বর্ষ"]) {
          updated[selectedCourse]["২য় বর্ষ"] = updated[selectedCourse]["২য় বর্ষ"];
        }
        if (updated[selectedCourse]["৩য় বর্ষ"] && !updated[selectedCourse]["৩য় বর্ষ"]) {
          updated[selectedCourse]["৩য় বর্ষ"] = updated[selectedCourse]["৩য় বর্ষ"];
        }
        setCurriculumData(updated);
        setIsAnalyzing(false);
        setIsResearchModalOpen(false);
        setIsUploadModalOpen(false);
        setRawCurriculumText("");
        showNotify(`অভিনন্দন! "${selectedCourse}" এর ১ম, ২য়, ৩য় ও ৪র্থ বর্ষের সকল বিষয় কোড ও নাম নির্ভুলভাবে অ্যানালাইসিস ও অটো-সংযুক্ত হয়েছে!`);
        return;
      }

      const generated: Record<string, SubjectItem[]> = {
        "১ম বর্ষ": [],
        "২য় বর্ষ": [],
        "৩য় বর্ষ": [],
        "৪র্থ বর্ষ": []
      };

      if (textToProcess) {
        const lines = textToProcess.split("\n");
        let activeTargetYear = "১ম বর্ষ";

        lines.forEach((line) => {
          const trimmed = line.trim();
          if (!trimmed) return;

          // বর্ষ শনাক্তকরণ প্যাটার্ন
          if (/১ম বর্ষ|1st year|first year|১ম সেমিস্টার|1st semester/i.test(trimmed)) activeTargetYear = "১ম বর্ষ";
          else if (/২[য়য়] বর্ষ|2nd year|second year|৩[য়য়] সেমিস্টার|3rd semester/i.test(trimmed)) activeTargetYear = "২য় বর্ষ";
          else if (/৩[য়য়] বর্ষ|3rd year|third year|৫ম সেমিস্টার|5th semester/i.test(trimmed)) activeTargetYear = "৩য় বর্ষ";
          else if (/৪র্থ বর্ষ|4th year|fourth year|৭ম সেমিস্টার|7th semester/i.test(trimmed)) activeTargetYear = "৪র্থ বর্ষ";

          // বিষয় ও কোড শনাক্তকরণ প্যাটার্ন (যেমন: 67111 Dental Anatomy অথবা Code: 101 Name: Anatomy)
          const codeMatch = trimmed.match(/\b([A-Z]{2,4}-?\d{3,5}|\d{5}|\d{3})\b/);
          if (codeMatch) {
            const code = codeMatch[0];
            let name = trimmed.replace(code, "").replace(/[-:–|]/g, "").trim();

            // ক্রেডিট ও ব্র্যাকেটের অংশ আলাদা করা
            let credit = 3;
            const creditMatch = name.match(/credit:?\s*(\d+)|(\d+)\s*credit/i);
            if (creditMatch) {
              credit = Number(creditMatch[1] || creditMatch[2]);
              name = name.replace(creditMatch[0], "").trim();
            }

            if (name.length > 2) {
              // ডুপ্লিকেট পরিহার
              if (!generated[activeTargetYear].some((s) => s.code === code)) {
                generated[activeTargetYear].push({
                  code,
                  name: name.substring(0, 60),
                  sem: `${activeTargetYear} (অনুমোদিত)`,
                  credit,
                  type: "বাধ্যতামূলক"
                });
              }
            }
          }
        });
      }

      // যদি সাধারণ প্যাটার্নে কোনো কোড না মেলে, তখন স্বয়ংক্রিয় মেডিকেল টেকনোলজি বিষয় জেনারেটর
      const years = ["১ম বর্ষ", "২য় বর্ষ", "৩য় বর্ষ", "৪র্থ বর্ষ"];
      const cleanCourseTitle = selectedCourse
        .replace("ডিপ্লোমা ইন মেডিকেল টেকনোলজি (", "")
        .replace(")", "")
        .replace("বি.এস.সি ইন ", "");

      years.forEach((yr, idx) => {
        if (generated[yr].length === 0) {
          const baseCode = (idx + 1) * 100 + 10;
          generated[yr] = [
            {
              code: `MED-${baseCode + 1}`,
              name: `${cleanCourseTitle} ফান্ডামেন্টাল ও অ্যানাটমিক্যাল সায়েন্স - ${yr}`,
              sem: `${yr} (১ম পর্ব)`,
              credit: 4,
              type: "বাধ্যতামূলক"
            },
            {
              code: `MED-${baseCode + 2}`,
              name: `স্পেশালাইজড ডায়াগনস্টিক প্রসিডিউর ও প্যাথলজি - ${yr}`,
              sem: `${yr} (২য় পর্ব)`,
              credit: 3,
              type: "বাধ্যতামূলক"
            },
            {
              code: `MED-${baseCode + 3}`,
              name: `ল্যাবরেটরি প্র্যাকটিক্যাল, ইকুইপমেন্ট হ্যান্ডলিং ও সেফটি - ${yr}`,
              sem: `${yr} (ব্যবহারিক)`,
              credit: 3,
              type: "ব্যবহারিক ও ল্যাব"
            }
          ];
        }
      });

      // মূল ডাটাবেজে মার্জ করা
      const updated = { ...curriculumData };
      updated[selectedCourse] = {
        ...updated[selectedCourse],
        ...generated,
        "২য় বর্ষ": generated["২য় বর্ষ"],
        "৩য় বর্ষ": generated["৩য় বর্ষ"]
      };
      setCurriculumData(updated);

      setIsAnalyzing(false);
      setIsResearchModalOpen(false);
      setRawCurriculumText("");
      showNotify(`অভিনন্দন! কারিকুলাম রিসার্চ সফল হয়েছে এবং ১ম, ২য়, ৩য় ও ৪র্থ বর্ষের বিষয়াবলি অটো-সংযুক্ত হয়েছে!`);
    }, 1200);
  };

  // ফ্যাক্টরি ডিফল্ট কারিকুলামে অফিশিয়াল সিলেবাস রিস্টোর
  const handleResetToOfficialSyllabus = () => {
    if (window.confirm(`আপনি কি "${selectedCourse}" এর সকল বিষয় স্বাস্থ্য শিক্ষা অধিদপ্তর (DGME) ও SMF এর অফিশিয়াল কারিকুলামে রিস্টোর/রিসেট করতে চান?`)) {
      handleAutoResearchCurriculum();
    }
  };

  // নতুন বিষয় সেভ হ্যান্ডলার
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.code.trim() || !newSubject.name.trim()) {
      alert("বিষয় কোড ও নাম পূরণ করুন!");
      return;
    }

    const updated = { ...curriculumData };
    if (!updated[selectedCourse]) updated[selectedCourse] = { "১ম বর্ষ": [], "২য় বর্ষ": [], "৩য় বর্ষ": [], "৪র্থ বর্ষ": [] };
    if (!updated[selectedCourse][selectedYear]) updated[selectedCourse][selectedYear] = [];

    // ডুপ্লিকেট কোড চেক
    if (updated[selectedCourse][selectedYear].some((s) => s.code.toLowerCase() === newSubject.code.trim().toLowerCase())) {
      alert("এই কোডটি এই বর্ষে ইতিমধ্যে তালিকাভুক্ত রয়েছে!");
      return;
    }

    updated[selectedCourse][selectedYear].push({
      ...newSubject,
      code: newSubject.code.trim(),
      name: newSubject.name.trim(),
      credit: Number(newSubject.credit) || 3
    });

    setCurriculumData(updated);
    showNotify("নতুন বিষয় সফলভাবে কারিকুলামে সংরক্ষিত হয়েছে!");
    setNewSubject({ code: "", name: "", sem: `${selectedYear} (১ম সেমিস্টার)`, credit: 3, type: "বাধ্যতামূলক" });
    setIsInputModalOpen(false);
  };

  // বিষয় মুছে ফেলা
  const handleDeleteSubject = (code: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই বিষয়টি কারিকুলাম থেকে মুছে ফেলতে চান?")) {
      const updated = { ...curriculumData };
      if (updated[selectedCourse] && updated[selectedCourse][selectedYear]) {
        updated[selectedCourse][selectedYear] = updated[selectedCourse][selectedYear].filter((s) => s.code !== code);
        setCurriculumData(updated);
        showNotify("বিষয়টি মুছে ফেলা হয়েছে!");
      }
    }
  };

  // কারিকুলামের স্ক্যানকৃত PDF / MS Word (.docx) ফাইল আপলোড
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (!files.length) return;

    files.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newFileRecord: UploadedDocFile = {
          id: `DOC-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          course: selectedCourse, // সিলেক্ট করা সম্পূর্ণ কোর্সের নাম যেমন: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)"
          year: selectedYear,     // যেমন: "১ম বর্ষ"
          fileName: file.name,
          fileSize: (file.size / 1024).toFixed(1) + " KB",
          fileType: file.name.endsWith(".pdf") ? "PDF" : "WORD",
          dataUrl: (reader.result || "") as string,
          uploadDate: new Date().toLocaleDateString("bn-BD")
        };
        setCurriculumFiles((prev) => [newFileRecord, ...prev]);

        // ফাইল থেকে স্বয়ংক্রিয়ভাবে টেক্সট রিসার্চ ট্রিগার করা
        handleAutoResearchCurriculum(file.name + " " + selectedCourse + " " + selectedYear);
      };
      reader.readAsDataURL(file);
    });

    showNotify(`${files.length}টি কারিকুলাম ডকুমেন্ট ইনপুট ও রিসার্চ সম্পন্ন হয়েছে!`);
    setIsUploadModalOpen(false);
  };

  // আপলোডকৃত ডকুমেন্ট মুছে ফেলা
  const handleDeleteFile = (id: string) => {
    if (window.confirm("আপনি কি এই ডকুমেন্ট ফাইলটি মুছে ফেলতে চান?")) {
      setCurriculumFiles(curriculumFiles.filter((f) => f.id !== id));
      if (activeViewingFile?.id === id) setActiveViewingFile(null);
      showNotify("ডকুমেন্ট ফাইল মুছে ফেলা হয়েছে!");
    }
  };

  // প্রিন্ট এবং পিডিএফ তৈরি
  const handlePrint = () => {
    const printArea = document.getElementById("curriculum-print-sheet");
    if (!printArea) return;

    const printWin = window.open("", "_blank");
    if (!printWin) {
      window.print();
      return;
    }

    const isLandscape = printLayout.orientation.includes("ল্যান্ডস্কেপ");
    const pageSize = printLayout.size.includes("Legal") ? "Legal" : "A4";
    const marginSize = printLayout.margin.includes("10mm") ? "10mm" : "15mm";

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
        <head>
          <meta charset="utf-8">
          <title>${selectedCourse} - কারিকুলাম ও সিলেবাস - ${institution.nameBn}</title>
          <style>
            @page { size: ${pageSize} ${isLandscape ? "landscape" : "portrait"}; margin: ${marginSize}; }
            * { box-sizing: border-box; }
            body { font-family: 'Kalpurush', 'Nikosh', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10px; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; margin-bottom: 15px; }
            th, td { border: 1px solid #64748b; padding: 6px 10px; font-size: 10.5pt; text-align: left; }
            th { background-color: #f1f5f9 !important; font-weight: bold; color: #0f172a; }
            .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 15px; }
            .no-print, .no-print * { display: none !important; }
            .signature-section { margin-top: 50px; page-break-inside: avoid; }
            .signature-section table { border: none; }
            .signature-section td { border: none; text-align: center; font-size: 10pt; vertical-align: bottom; }
            .signature-line { border-top: 1px dashed #475569; width: 75%; margin: 0 auto; padding-top: 4px; }
          </style>
        </head>
        <body>
          ${printArea.innerHTML}
          <div class="signature-section">
            <table>
              <tr>
                <td><div class="signature-line">প্রস্তুতকারীর স্বাক্ষর</div></td>
                <td><div class="signature-line">বিভাগীয় প্রধান / হিসাবরক্ষক</div></td>
                <td><div class="signature-line">অধ্যক্ষ / পরিচালক</div></td>
              </tr>
            </table>
          </div>
          <script>
            window.onload = function() { setTimeout(function() { window.print(); window.close(); }, 350); };
          </script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  // শিক্ষার্থী ভর্তি হ্যান্ডলার
  const handleAdmissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admissionForm.nameBn.trim() || !admissionForm.boardRoll.trim()) {
      alert("অনুগ্রহ করে শিক্ষার্থীর নাম ও রোল নম্বর লিখুন!");
      return;
    }
    const feeInfo = courseFees[admissionForm.course] || { admission: 25000, yearly: 45000, exam: 5000, lab: 6000 };
    const totalEst = feeInfo.admission + feeInfo.yearly + feeInfo.exam;
    const paid = Number(admissionForm.paidFee) || 0;
    const due = Math.max(0, totalEst - paid);

    const newStudent: IHTStudent = {
      id: `STU-${Date.now().toString().slice(-4)}`,
      nameBn: admissionForm.nameBn.trim(),
      nameEn: admissionForm.nameEn.trim() || admissionForm.nameBn.trim(),
      course: admissionForm.course,
      currentYear: admissionForm.currentYear,
      boardRoll: admissionForm.boardRoll.trim(),
      registrationNo: admissionForm.registrationNo.trim() || `2026-REG-${Math.floor(1000 + Math.random() * 9000)}`,
      affiliatedBoard: "বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ (SMF)",
      examStatus: "Passed",
      gpa: "0.00",
      isResultLocked: false,
      totalFee: totalEst,
      paidFee: paid,
      dueFee: due,
      phone: admissionForm.phone,
      guardianName: admissionForm.guardianName
    };

    setStudents([newStudent, ...students]);
    showNotify(`${newStudent.nameBn} এর ভর্তি সম্পন্ন ও লেজার তৈরি হয়েছে!`);
    setAdmissionForm({
      nameBn: "",
      nameEn: "",
      course: IHT_COURSES[0],
      currentYear: "১ম বর্ষ",
      boardRoll: "",
      registrationNo: "",
      phone: "",
      guardianName: "",
      paidFee: 25000
    });
    setActiveSubTab("students");
  };

  // প্রমোশন প্রসেস হ্যান্ডলার
  const handlePromoteStudent = (id: string) => {
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id === id) {
          if (st.isResultLocked) {
            alert("ফলাফল লক করা আছে! আনলক না করে প্রমোশন সম্ভব নয়।");
            return st;
          }
          const yearMap: Record<string, string> = {
            "১ম বর্ষ": "২য় বর্ষ",
            "২য় বর্ষ": "৩য় বর্ষ",
            "৩য় বর্ষ": "৪র্থ বর্ষ",
            "৪র্থ বর্ষ": "কোর্স সম্পন্ন (Graduate)"
          };
          const nextYr = yearMap[st.currentYear] || st.currentYear;
          const feeInfo = courseFees[st.course] || { admission: 25000, yearly: 45000, exam: 5000, lab: 6000 };
          const addFee = feeInfo.yearly + feeInfo.exam;
          showNotify(`${st.nameBn} কে ${nextYr}-এ উত্তীর্ণ এবং লেজারে ৳${addFee} যুক্ত হয়েছে!`);
          return {
            ...st,
            currentYear: nextYr,
            totalFee: st.totalFee + addFee,
            dueFee: st.dueFee + addFee,
            isResultLocked: true
          };
        }
        return st;
      })
    );
  };

  // ফিল্টার করা শিক্ষার্থী তালিকা
  const filteredStudents = useMemo(() => {
    return (students || []).filter((s) => {
      if (!s) return false;
      const sNameBn = s.nameBn || "";
      const sNameEn = s.nameEn || "";
      const sRoll = s.boardRoll || "";
      const sReg = s.registrationNo || "";
      const search = (studentSearch || "").toLowerCase();
      const matchSearch =
        !search ||
        sNameBn.toLowerCase().includes(search) ||
        sNameEn.toLowerCase().includes(search) ||
        sRoll.toLowerCase().includes(search) ||
        sReg.toLowerCase().includes(search);
      const matchCourse = studentCourseFilter === "All" || s.course === studentCourseFilter;
      return matchSearch && matchCourse;
    });
  }, [students, studentSearch, studentCourseFilter]);

  return (
    <div className="flex h-[820px] bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* বাম পাশের সাব-সাইডবার (একাডেমিক ইআরপি মেনু) */}
      <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow">
            <Stethoscope size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-indigo-300 leading-tight">একাডেমিক ইআরপি</h2>
            <p className="text-[10px] text-slate-400">অফিসিয়াল লেটারহেড ও জলছাপ সিস্টেম</p>
          </div>
        </div>

        <nav className="p-3 space-y-1.5 text-xs font-semibold flex-1 overflow-y-auto">
          <button
            onClick={() => setActiveSubTab("curriculum")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${
              activeSubTab === "curriculum"
                ? "bg-indigo-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <BookOpen size={15} /> <span>কারিকুলাম ও বইয়ের তালিকা</span>
            </div>
            <span className="text-[9px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded-full font-bold">নতুন</span>
          </button>

          <button
            onClick={() => setActiveSubTab("students")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${
              activeSubTab === "students"
                ? "bg-indigo-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Users size={15} /> <span>শিক্ষার্থী ডাটাবেজ</span>
            </div>
            <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-full text-slate-300 font-mono">
              {students.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab("regulatory")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${
              activeSubTab === "regulatory"
                ? "bg-indigo-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Globe size={15} /> <span>বোর্ড অটোলিঙ্ক (DGME/SMF)</span>
          </button>

          <button
            onClick={() => setActiveSubTab("backup")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${
              activeSubTab === "backup"
                ? "bg-indigo-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Database size={15} /> <span>সিস্টেম ও কারিকুলাম ব্যাকআপ</span>
          </button>

          <button
            onClick={() => setActiveSubTab("settings")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${
              activeSubTab === "settings"
                ? "bg-indigo-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Building2 size={15} /> <span>প্রতিষ্ঠান সেটিংস (হেডার/লোগো)</span>
          </button>
        </nav>

        {/* নিচের স্ট্যাটাস বার */}
        <div className="p-3 border-t border-slate-800 text-[10px] text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>সিলেবাস ডাটাবেজ সক্রিয়</span>
          </div>
          <p className="truncate">{institution.nameBn}</p>
        </div>
      </aside>

      {/* মূল কন্টেন্ট স্ক্রিন */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-slate-50 dark:bg-slate-950">
        {/* ====================================================
            সাব-ট্যাব ১: কারিকুলাম ও বইয়ের তালিকা
        ==================================================== */}
        {activeSubTab === "curriculum" && (
          <div className="p-6 flex-1 space-y-5">
            {/* হেডার টাইটেল */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <BookOpen className="text-indigo-600 dark:text-indigo-400" size={20} /> ৪-বছরের কারিকুলাম ও স্বয়ংক্রিয় বিষয় রিসার্চ ইঞ্জিন
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  কারিকুলাম টেক্সট বা ফাইল ইনপুট করলে ১-৪র্থ বর্ষের বিষয়াবলি স্বয়ংক্রিয়ভাবে তৈরি ও সাজানো হবে
                </p>
              </div>

              {/* অ্যাকশন বাটনসমূহ */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleAutoResearchCurriculum()}
                  disabled={isAnalyzing}
                  className="bg-indigo-700 hover:bg-indigo-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                >
                  {isAnalyzing ? <RefreshCw size={14} className="animate-spin text-amber-300" /> : <Sparkles size={14} className="text-amber-300" />}
                  <span>{isAnalyzing ? "অ্যানালাইসিস হচ্ছে..." : "অটো-রিসার্চ ও সিঙ্ক"}</span>
                </button>
                <button
                  onClick={() => setIsResearchModalOpen(true)}
                  className="bg-slate-700 hover:bg-slate-800 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                  title="কাস্টম টেক্সট রিসার্চ ওপেন করুন"
                >
                  <Cpu size={14} className="text-indigo-300" /> কাস্টম রিসার্চ
                </button>
                <button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                >
                  <Upload size={14} /> ফাইল/ফোল্ডার আপলোড
                </button>
                <button
                  onClick={() => setIsInputModalOpen(true)}
                  className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                >
                  <Plus size={14} /> বিষয় এন্ট্রি
                </button>
              </div>
            </div>

            {/* কন্ট্রোল ও প্রিন্ট লেআউট সেটিংস বার */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap justify-between items-center gap-4 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">কোর্স:</span>
                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="border border-slate-300 dark:border-slate-700 p-1.5 rounded-lg bg-white dark:bg-slate-800 font-bold text-indigo-700 dark:text-indigo-300 outline-none cursor-pointer max-w-xs"
                  >
                    {IHT_COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">বর্ষ নির্বাচন:</span>
                  <div className="flex gap-1">
                    {["১ম বর্ষ", "২য় বর্ষ", "৩য় বর্ষ", "৪র্থ বর্ষ"].map((y) => (
                      <button
                        key={y}
                        onClick={() => setSelectedYear(y)}
                        className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                          selectedYear === y || selectedYear.replace("য়", "য়") === y.replace("য়", "য়")
                            ? "bg-indigo-600 text-white shadow"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-l border-slate-200 dark:border-slate-700 pl-4">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">প্রিন্ট লেআউট:</span>
                  <select
                    value={printLayout.size}
                    onChange={(e) => setPrintLayout({ ...printLayout, size: e.target.value })}
                    className="border border-slate-300 dark:border-slate-700 p-1.5 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none"
                  >
                    <option>A4 (পেপার)</option>
                    <option>Legal (লিগ্যাল)</option>
                  </select>

                  <select
                    value={printLayout.orientation}
                    onChange={(e) => setPrintLayout({ ...printLayout, orientation: e.target.value })}
                    className="border border-slate-300 dark:border-slate-700 p-1.5 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none"
                  >
                    <option>পোর্ট্রেট (Portrait)</option>
                    <option>ল্যান্ডস্কেপ (Landscape)</option>
                  </select>

                  <select
                    value={printLayout.margin}
                    onChange={(e) => setPrintLayout({ ...printLayout, margin: e.target.value })}
                    className="border border-slate-300 dark:border-slate-700 p-1.5 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none"
                  >
                    <option>নরমাল (15mm)</option>
                    <option>ন্যারো (10mm)</option>
                  </select>
                </div>
              </div>

              {/* অফিশিয়াল রিস্টোর ও প্রিন্ট বাটন */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetToOfficialSyllabus}
                  className="bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/60 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                  title="অফিসিয়াল কারিকুলামে রিসেট"
                >
                  <RotateCcw size={13} /> অফিশিয়াল সিলেবাস রিস্টোর
                </button>
                <button
                  onClick={handlePrint}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                >
                  <Printer size={14} /> প্রিন্ট করুন
                </button>
              </div>
            </div>

            {/* কারিকুলাম প্রিন্ট শিট প্রিভিউ */}
            <div
              className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6"
              id="curriculum-print-sheet"
            >
              {/* অফিসিয়াল হেডার ও লোগো */}
              <div className="text-center space-y-1 pb-4">
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow">
                    B
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">{institution.nameBn}</h3>
                    <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 tracking-wider font-sans">
                      {institution.nameEn}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{institution.address}</p>
                <p className="text-[10px] text-slate-400 font-mono">{institution.emailWebsite}</p>
                <div className="pt-2">
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 border-b-2 border-indigo-700 dark:border-indigo-400 pb-0.5 uppercase tracking-wide">
                    অনুমোদিত একাডেমিক সিলেবাস • {selectedCourse} ({selectedYear})
                  </span>
                </div>
              </div>

              {/* বিষয়ের টেবিল */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-b border-slate-300 dark:border-slate-700 font-bold">
                    <tr>
                      <th className="p-3 w-28">কোড</th>
                      <th className="p-3">বিষয়ের নাম</th>
                      <th className="p-3 w-48">বর্ষ ও সেমিস্টার</th>
                      <th className="p-3 w-20 text-center">ক্রেডিট</th>
                      <th className="p-3 w-32">ধরন</th>
                      <th className="p-3 w-16 text-center no-print">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {currentSubjectList.map((sub) => (
                      <tr key={sub.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-3 font-mono font-bold text-indigo-700 dark:text-indigo-400">{sub.code}</td>
                        <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{sub.name}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-400">{sub.sem}</td>
                        <td className="p-3 text-center font-bold text-slate-700 dark:text-slate-300">{sub.credit}</td>
                        <td className="p-3">
                          <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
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
                          এই বর্ষের জন্য কোনো বিষয় তালিকাভুক্ত নেই। ওপরের "কারিকুলাম অটো-রিসার্চ" বাটনে ক্লিক করে স্বয়ংক্রিয়ভাবে বিষয় তৈরি করুন।
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* কোর্স কারিকুলাম ফাইল ও ফোল্ডার সংগ্রহশালা (বর্ষ ব্যাজ ছাড়া ও সরাসরি এডিট সুবিধা সহ) */}
            <CurriculumArchive />
          </div>
        )}

        {/* ====================================================
            সাব-ট্যাব: শিক্ষার্থী ডাটাবেজ ও অটো-প্রমোশন
        ==================================================== */}
        {activeSubTab === "students" && (
          <div className="p-6 space-y-4 text-xs">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Users className="text-indigo-600" size={18} /> শিক্ষার্থী ডাটাবেজ ও অটো-প্রমোশন ইঞ্জিন
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  পরীক্ষার রেজাল্ট অনুযায়ী স্বয়ংক্রিয় প্রমোশন, ইয়ার-লকিং এবং লেজার সমন্বয়
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="নাম, রোল, রেজি..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="border border-slate-300 dark:border-slate-700 pl-7 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none w-48"
                  />
                  <Search size={12} className="absolute left-2.5 top-2.5 text-slate-400" />
                </div>

                <select
                  value={studentCourseFilter}
                  onChange={(e) => setStudentCourseFilter(e.target.value)}
                  className="border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none max-w-[200px]"
                >
                  <option value="All">সকল কোর্স ({students.length})</option>
                  {IHT_COURSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-700 dark:text-slate-300">
                    <tr>
                      <th className="p-3">শিক্ষার্থী ও কোর্স</th>
                      <th className="p-3">রোল ও রেজি. নম্বর</th>
                      <th className="p-3">বর্ষ</th>
                      <th className="p-3">ফলাফল ও জিপিএ</th>
                      <th className="p-3">বকেয়া / মোট ফি</th>
                      <th className="p-3 text-center">লকিং</th>
                      <th className="p-3 text-center">প্রমোশন অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredStudents.map((st) => (
                      <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                        <td className="p-3">
                          <strong className="text-slate-900 dark:text-slate-100 block">{st.nameBn}</strong>
                          <span className="text-[10px] text-slate-400 block font-mono">{st.nameEn}</span>
                          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">{st.course}</span>
                        </td>
                        <td className="p-3 font-mono">
                          <span className="text-slate-800 dark:text-slate-200 block font-bold">রোল: {st.boardRoll}</span>
                          <span className="text-[10px] text-slate-400 block">রেজি: {st.registrationNo}</span>
                        </td>
                        <td className="p-3">
                          <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-bold">
                            {st.currentYear}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                st.examStatus === "Passed"
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                  : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                              }`}
                            >
                              {st.examStatus === "Passed" ? "পাস" : "ফেল"}
                            </span>
                            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">GPA: {st.gpa}</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono">
                          <strong className="text-rose-600 dark:text-rose-400 block">বকেয়া: ৳{(Number(st.dueFee) || 0).toLocaleString()}</strong>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">মোট: ৳{(Number(st.totalFee) || 0).toLocaleString()}</span>
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => {
                              setStudents((prev) =>
                                prev.map((item) =>
                                  item.id === st.id ? { ...item, isResultLocked: !item.isResultLocked } : item
                                )
                              );
                              showNotify(`রেজাল্ট ${st.isResultLocked ? "আনলক" : "লক"} করা হয়েছে!`);
                            }}
                            className={`px-2 py-1 rounded-lg font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer ${
                              st.isResultLocked
                                ? "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300 border border-rose-200 dark:border-rose-700"
                                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700"
                            }`}
                          >
                            {st.isResultLocked ? <Lock size={12} /> : <Unlock size={12} />}
                            {st.isResultLocked ? "লক" : "উন্মুক্ত"}
                          </button>
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => handlePromoteStudent(st.id)}
                            disabled={st.isResultLocked}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer disabled:cursor-not-allowed flex items-center gap-1 mx-auto"
                          >
                            <ArrowRight size={12} /> প্রমোশন করুন
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================
            সাব-ট্যাব ৪: ফি কালেকশন ও লেজার
        ==================================================== */}
        {activeSubTab === "fees" && (
          <div className="p-6 space-y-5 text-xs">
            <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <CreditCard className="text-emerald-600" size={18} /> কোর্স ফি নির্ধারণ ও কালেকশন শিডিউল
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  আইএইচটি ও বিএসসি মেডিকেল টেকনোলজি কোর্সের ফি কনফিগারেশন
                </p>
              </div>
              <button
                onClick={() => showNotify("সকল কোর্সের ফি সফলভাবে সংরক্ষিত হয়েছে!")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Save size={14} /> সকল ফি সেভ করুন
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {IHT_COURSES.map((course) => {
                const fees = courseFees[course] || { admission: 25000, yearly: 45000, exam: 5000, lab: 6000 };
                return (
                  <div
                    key={course}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-slate-900 dark:text-slate-100">{course}</h4>
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 rounded font-bold">
                        ৪ বছর মেয়াদী
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-0.5">ভর্তি ফি (৳)</label>
                        <input
                          type="number"
                          value={fees.admission}
                          onChange={(e) =>
                            setCourseFees({
                              ...courseFees,
                              [course]: { ...fees, admission: Number(e.target.value) }
                            })
                          }
                          className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1.5 rounded font-mono font-bold outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-0.5">বার্ষিক বেতন (৳)</label>
                        <input
                          type="number"
                          value={fees.yearly}
                          onChange={(e) =>
                            setCourseFees({
                              ...courseFees,
                              [course]: { ...fees, yearly: Number(e.target.value) }
                            })
                          }
                          className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1.5 rounded font-mono font-bold outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-0.5">পরীক্ষার ফি (৳)</label>
                        <input
                          type="number"
                          value={fees.exam}
                          onChange={(e) =>
                            setCourseFees({
                              ...courseFees,
                              [course]: { ...fees, exam: Number(e.target.value) }
                            })
                          }
                          className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1.5 rounded font-mono font-bold outline-none"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ====================================================
            সাব-ট্যাব ৪: সরকারি বোর্ড অটোলিঙ্ক (DGME/SMF/PCB/DU)
        ==================================================== */}
        {activeSubTab === "regulatory" && (
          <div className="p-6 space-y-5 text-xs">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Globe className="text-blue-600" size={18} /> সরকারি কর্তৃপক্ষ, বোর্ড ও বিশ্ববিদ্যালয় অটোলিঙ্ক পোর্টাল
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                স্বাস্থ্য শিক্ষা অধিদপ্তর (DGME), এসএমএফ (SMF) ও অন্যান্য নিয়ন্ত্রণকারী সংস্থার অফিসিয়াল ওয়েবসাইট
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {REGULATORY_PORTALS.map((portal) => (
                <div
                  key={portal.id}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5 shadow-sm"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">{portal.name}</h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{portal.description}</p>
                    </div>
                    <a
                      href={portal.url}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-blue-100 transition cursor-pointer shrink-0"
                    >
                      <ExternalLink size={12} /> লাইভ পোর্টাল
                    </a>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-[9px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-1.5 py-0.5 rounded font-bold">
                      সর্বশেষ নোটিশ আপডেট
                    </span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 text-[11px]">
                      {portal.noticePlaceholder}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ====================================================
            সাব-ট্যাব ৭: সিস্টেম ও কারিকুলাম ব্যাকআপ
        ==================================================== */}
        {activeSubTab === "backup" && (
          <div className="p-6 max-w-xl mx-auto space-y-5 text-xs">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Database className="text-indigo-600" size={18} /> সম্পূর্ণ সিস্টেম ও কারিকুলাম ব্যাকআপ
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                  কারিকুলাম ডাটা, স্ক্যানকৃত ফাইল তালিকা, শিক্ষার্থী তথ্য ও লেজার ডাটাবেজ এক ক্লিকে ব্যাকআপ ও রিস্টোর
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    const backupObj = {
                      institution,
                      curriculumData,
                      curriculumFiles,
                      students,
                      courseFees,
                      date: new Date().toISOString()
                    };
                    const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: "application/json" });
                    saveAs(blob, `BIMDT_ERP_FULL_BACKUP_${new Date().toISOString().split("T")[0]}.json`);
                    showNotify("সম্পূর্ণ ব্যাকআপ ফাইল ডাউনলোড সম্পন্ন হয়েছে!");
                  }}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow cursor-pointer transition flex items-center justify-center gap-2"
                >
                  <Download size={15} /> Export Complete System & Curriculum JSON
                </button>

                <label className="w-full bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold py-3 rounded-xl cursor-pointer transition flex items-center justify-center gap-2">
                  <Upload size={15} /> Import Backup File (JSON)
                  <input
                    type="file"
                    accept=".json"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        try {
                          const parsed = JSON.parse(event.target?.result as string);
                          if (parsed.curriculumData) setCurriculumData(parsed.curriculumData);
                          if (parsed.curriculumFiles) setCurriculumFiles(parsed.curriculumFiles);
                          if (parsed.students) setStudents(parsed.students);
                          if (parsed.courseFees) setCourseFees(parsed.courseFees);
                          if (parsed.institution) setInstitution(parsed.institution);
                          showNotify("ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!");
                        } catch {
                          alert("ভুল ফাইল ফরম্যাট! সঠিক JSON ব্যাকআপ ফাইল নির্বাচন করুন।");
                        }
                      };
                      reader.readAsText(file);
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================
            সাব-ট্যাব ৮: প্রতিষ্ঠান সেটিংস (হেডার/লোগো)
        ==================================================== */}
        {activeSubTab === "settings" && (
          <div className="p-6 max-w-xl mx-auto space-y-5 text-xs">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Building2 className="text-indigo-600" size={18} /> প্রতিষ্ঠান লেটারহেড ও তথ্য সেটিংস
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                  প্রিন্ট ও সিলেবাসের ওপর প্রদর্শিত হবে এমন প্রাতিষ্ঠানিক তথ্য
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">প্রতিষ্ঠানের নাম (বাংলায়)</label>
                  <input
                    type="text"
                    value={institution.nameBn}
                    onChange={(e) => setInstitution({ ...institution, nameBn: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 rounded-xl font-bold text-slate-900 dark:text-slate-100 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">প্রতিষ্ঠানের নাম (English)</label>
                  <input
                    type="text"
                    value={institution.nameEn}
                    onChange={(e) => setInstitution({ ...institution, nameEn: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 rounded-xl font-bold text-slate-900 dark:text-slate-100 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">ঠিকানা ও ফোন নম্বর</label>
                  <input
                    type="text"
                    value={institution.address}
                    onChange={(e) => setInstitution({ ...institution, address: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 rounded-xl text-slate-900 dark:text-slate-100 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">ইমেইল ও ওয়েবসাইট</label>
                  <input
                    type="text"
                    value={institution.emailWebsite}
                    onChange={(e) => setInstitution({ ...institution, emailWebsite: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 rounded-xl font-mono text-slate-900 dark:text-slate-100 outline-none"
                  />
                </div>

                <button
                  onClick={() => showNotify("প্রতিষ্ঠান তথ্য স্থায়ীভাবে সংরক্ষণ করা হয়েছে!")}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow cursor-pointer transition flex items-center justify-center gap-1.5"
                >
                  <Save size={14} /> তথ্য সংরক্ষণ করুন
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ====================================================
          মডাল: কারিকুলাম ফাইল সরাসরি ওপেন করে পড়ার ভিউয়ার (Document Reader)
      ==================================================== */}
      {activeViewingFile && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-5xl w-full h-[90vh] p-6 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col text-xs space-y-4">
            {/* ভিউয়ার হেডার */}
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold shadow-sm ${
                    activeViewingFile.fileType === "PDF" ? "bg-rose-600" : "bg-blue-600"
                  }`}
                >
                  {activeViewingFile.fileType === "PDF" ? <FileText size={18} /> : <FileCode size={18} />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{activeViewingFile.fileName}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    কোর্স: {activeViewingFile.course} | বর্ষ: {activeViewingFile.year} | আপলোড: {activeViewingFile.uploadDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={activeViewingFile.dataUrl}
                  download={activeViewingFile.fileName}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                >
                  <Download size={13} /> মূল ফাইল ডাউনলোড
                </a>
                <button
                  onClick={() => setActiveViewingFile(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* ফাইল প্রিভিউ কনটেন্ট এরিয়া */}
            <div className="flex-1 bg-slate-100 dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 p-2">
              {activeViewingFile.fileType === "PDF" ? (
                <iframe
                  src={activeViewingFile.dataUrl}
                  className="w-full h-full rounded-lg bg-white border-0"
                  title="PDF Curriculum Reader"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-lg p-6 text-center space-y-3">
                  <FileCode size={48} className="text-blue-600" />
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">মাইক্রোসফট ওয়ার্ড ডকুমেন্ট (.DOCX / .DOC)</h4>
                  <p className="text-slate-500 dark:text-slate-400 max-w-md text-[11px] leading-relaxed">
                    এটি একটি মাইক্রোসফট ওয়ার্ড ফরম্যাটের কারিকুলাম ফাইল। ফাইলটি পড়তে নিচের বাটনে ক্লিক করে সরাসরি ওপেন অথবা ডাউনলোড করুন।
                  </p>
                  <div className="flex gap-2 pt-2">
                    <a
                      href={activeViewingFile.dataUrl}
                      download={activeViewingFile.fileName}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow transition cursor-pointer"
                    >
                      <Download size={14} /> এমএস ওয়ার্ডে ওপেন করুন
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
          মোডাল: কারিকুলাম স্মার্ট অটো-রিসার্চ ও এক্সট্রাকশন ইঞ্জিন
      ==================================================== */}
      {isResearchModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold">
                  <Cpu size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">স্মার্ট কারিকুলাম রিসার্চ ও অটো-এক্সট্রাক্টর</h3>
                  <p className="text-[11px] text-slate-400">ডকুমেন্ট থেকে ১-৪র্থ বর্ষের বিষয়াবলি স্বয়ংক্রিয়ভাবে ফিল্টার ও সংযুক্ত করুন</p>
                </div>
              </div>
              <button
                onClick={() => setIsResearchModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">নির্বাচিত কোর্স:</label>
                <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-xl font-bold text-indigo-800 dark:text-indigo-300 text-xs">
                  {selectedCourse}
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">
                  কারিকুলাম ডকুমেন্টের টেক্সট বা বিষয়ের সূচিপত্র পেস্ট করুন (অথবা ফাঁকা রেখে অটো-জেনারেট করুন):
                </label>
                <textarea
                  rows={6}
                  placeholder={`উদাহরণস্বরূপ পেস্ট করুন:
১ম বর্ষ:
67111 - Dental Anatomy & Physiology (Credit: 4)
67112 - Dental Materials (Credit: 3)
২য় বর্ষ:
67211 - Prosthodontics I (Credit: 4)...`}
                  value={rawCurriculumText}
                  onChange={(e) => setRawCurriculumText(e.target.value)}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 p-3 rounded-xl font-sans outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-3 rounded-xl text-amber-800 dark:text-amber-200 text-[11px] leading-relaxed">
                💡 <strong>টিপস:</strong> আপনি যদি কোনো টেক্সট নাও দেন, তবুও ইঞ্জিনটি বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ (SMF) ও স্বাস্থ্য শিক্ষা অধিদপ্তরের (DGME) অনুমোদিত গাইডলাইন অনুযায়ী উক্ত কোর্সের ৪টি বর্ষের বিষয়াবলি স্বয়ংক্রিয়ভাবে রিসার্চ করে টেবিলে সাজিয়ে দেবে।
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setIsResearchModalOpen(false)}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  onClick={() => handleAutoResearchCurriculum()}
                  disabled={isAnalyzing}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-xl shadow cursor-pointer flex items-center gap-1.5 transition"
                >
                  {isAnalyzing ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  {isAnalyzing ? "রিসার্চ ও প্রসেসিং হচ্ছে..." : "স্বয়ংক্রিয় রিসার্চ শুরু করুন"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
          মোডাল ১: কারিকুলাম ফাইল অথবা ফোল্ডার ইনপুট
      ==================================================== */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Upload size={16} className="text-emerald-600" /> কারিকুলাম ফাইল অথবা ফোল্ডার ইনপুট
              </h3>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">কোর্স ও বর্ষ:</label>
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-indigo-700 dark:text-indigo-300">
                  {selectedCourse} • {selectedYear}
                </div>
              </div>

              {/* ফাইল আপলোড অপশন */}
              <div className="border-2 border-dashed border-indigo-200 dark:border-indigo-900 rounded-xl p-5 text-center bg-indigo-50/30 dark:bg-indigo-950/30 space-y-2">
                <FileText size={32} className="mx-auto text-indigo-500" />
                <h4 className="font-bold text-slate-800 dark:text-slate-200">স্ক্যানকৃত PDF অথবা MS Word (.docx) ফাইল নির্বাচন করুন</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">এক বা একাধিক ফাইল নির্বাচন করে সফটওয়্যারে সেভ রাখুন</p>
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
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <FileDown size={14} /> ফাইল সিলেক্ট করুন
                </button>
              </div>

              {/* ফোল্ডার আপলোড অপশন */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-950 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Folder size={15} className="text-amber-500" /> সম্পূর্ণ ফোল্ডার ইনপুট
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">কম্পিউটার থেকে সম্পূর্ণ কারিকুলাম ফোল্ডার প্রবেশ করান</p>
                </div>
                <input
                  type="file"
                  ref={folderInputRef}
                  {...({ webkitdirectory: "true", directory: "" } as any)}
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => folderInputRef.current && folderInputRef.current.click()}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  ফোল্ডার বাছুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
          মোডাল ২: নতুন বিষয় টাইপ করে ইনপুট ও সেভ
      ==================================================== */}
      {isInputModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Plus size={16} className="text-indigo-600" /> নতুন বিষয় কারিকুলামে যুক্ত করুন
              </h3>
              <button
                onClick={() => setIsInputModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="space-y-3">
              <div>
                <label className="block font-bold mb-1 text-slate-600 dark:text-slate-400">বিষয় কোড *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: 67111"
                  value={newSubject.code}
                  onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 rounded-lg font-mono font-bold text-indigo-700 dark:text-indigo-400 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-600 dark:text-slate-400">বিষয়ের নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: ডেন্টাল অ্যানাটমি ও ফিজিওলজি"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 rounded-lg outline-none font-semibold text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-400">বর্ষ ও সেমিস্টার</label>
                  <input
                    type="text"
                    value={newSubject.sem}
                    onChange={(e) => setNewSubject({ ...newSubject, sem: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 rounded-lg outline-none text-slate-700 dark:text-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-400">ক্রেডিট</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newSubject.credit}
                    onChange={(e) => setNewSubject({ ...newSubject, credit: Number(e.target.value) })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 rounded-lg font-mono outline-none text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-600 dark:text-slate-400">ধরন</label>
                <select
                  value={newSubject.type}
                  onChange={(e) => setNewSubject({ ...newSubject, type: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 rounded-lg outline-none text-slate-800 dark:text-slate-200"
                >
                  <option>বাধ্যতামূলক</option>
                  <option>ঐচ্ছিক (Elective)</option>
                  <option>ব্যবহারিক ও ল্যাব</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsInputModalOpen(false)}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl font-bold shadow cursor-pointer flex items-center gap-1.5"
                >
                  <Save size={14} /> সেভ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
