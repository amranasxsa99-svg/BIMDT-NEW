import React, { useState, useEffect, useRef, useMemo } from "react";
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
  Key,
  CheckSquare,
  XSquare,
  Contact,
  UserCheck,
  Shield,
  UserCog,
  RefreshCw,
  Folder,
  FolderPlus,
  FileText,
  FileCode,
  FileCheck,
  Eye,
  X,
  FileArchive,
  Layers,
  Settings
} from "lucide-react";

// ==========================================
// ১. বাংলাদেশের প্রশাসনিক বিভাজন ডাটা
// ==========================================
export const BD_GEO_DATA: Record<string, Record<string, string[]>> = {
  "ঢাকা": {
    "কিশোরগঞ্জ": ["ভৈরব", "কিশোরগঞ্জ সদর", "বাজিতপুর", "কটিয়াদী", "করিমগঞ্জ", "নিকলী", "তাড়াইল", "হোসেনপুর", "পাকুন্দিয়া", "কুলিয়ারচর", "অষ্টগ্রাম", "মিঠামইন", "ইটনা"],
    "ঢাকা": ["ধানমন্ডি", "মিরপুর", "গুলশান", "উত্তরা", "পল্টন", "মোহাম্মদপুর", "তেজগাঁও", "সাভার", "কেরানীগঞ্জ", "ধামরাই"],
    "গাজীপুর": ["গাজীপুর সদর", "টঙ্গী", "কালিয়াকৈর", "শ্রীপুর", "কাপাসিয়া"],
    "নারায়ণগঞ্জ": ["নারায়ণগঞ্জ সদর", "সোনারগাঁও", "রূপগঞ্জ", "আড়াইহাজার"],
    "নরসিংদী": ["নরসিংদী সদর", "রায়পুরা", "শিবপুর", "বেলাব", "মনোহরদী"],
    "টাঙ্গাইল": ["টাঙ্গাইল সদর", "মির্জাপুর", "মধুপুর", "গোপালপুর", "কালিহাতী"]
  },
  "চট্টগ্রাম": {
    "চট্টগ্রাম": ["কোতোয়ালী", "পাঁচলাইশ", "পতেঙ্গা", "পাহাড়তলী", "সীতাকুণ্ড", "মীরসরাই", "হাটহাজারী", "রাউজান"],
    "কুমিল্লা": ["কুমিল্লা আদর্শ সদর", "লাকসাম", "চৌদ্দগ্রাম", "দাউদকান্দি", "দেবীদ্বার"],
    "ব্রাহ্মণবাড়িয়া": ["ব্রাহ্মণবাড়িয়া সদর", "আশুগঞ্জ", "সরাইল", "কসবা", "নবীনগর"],
    "কক্সবাজার": ["কক্সবাজার সদর", "চকরিয়া", "টেকনাফ", "উখিয়া"]
  },
  "ময়মনসিংহ": {
    "ময়মনসিংহ": ["ময়মনসিংহ সদর", "মুক্তাগাছা", "ত্রিশাল", "ভালুকা", "গফরগাঁও"],
    "জামালপুর": ["জামালপুর সদর", "মেলান্দহ", "সরিষাবাড়ী"],
    "নেত্রকোণা": ["নেত্রকোণা সদর", "কেন্দুয়া", "মোহনগঞ্জ"]
  },
  "সিলেট": {
    "সিলেট": ["সিলেট সদর", "দক্ষিণ সুরমা", "গোলাপগঞ্জ", "বিয়ানীবাজার"],
    "মৌলভীবাজার": ["মৌলভীবাজার সদর", "শ্রীমঙ্গল", "কুলাউড়া"],
    "হবিগঞ্জ": ["হবিগঞ্জ সদর", "মাধবপুর", "চুনারুঘাট"]
  },
  "রাজশাহী": {
    "রাজশাহী": ["বোয়ালিয়া", "রাজপাড়া", "মতিহার", "পবা"],
    "বগুড়া": ["বগুড়া সদর", "শেরপুর", "শিবগঞ্জ"],
    "পাবনা": ["পাবনা সদর", "ঈশ্বরদী", "সাঁথিয়া"]
  },
  "রংপুর": {
    "রংপুর": ["রংপুর সদর", "পীরগঞ্জ", "বদরগঞ্জ"],
    "দিনাজপুর": ["দিনাজপুর সদর", "বীরগঞ্জ"]
  },
  "খুলনা": {
    "খুলনা": ["খুলনা সদর", "দৌলতপুর", "খালিশপুর"],
    "যশোর": ["যশোর সদর", "ঝিকরগাছা"]
  },
  "বরিশাল": {
    "বরিশাল": ["বরিশাল সদর", "বাকেরগঞ্জ"],
    "পটুয়াখালী": ["পটুয়াখালী সদর", "গলাচিপা"]
  }
};

export interface AddressDataModel {
  village?: string;
  unionWard?: string;
  division?: string;
  district?: string;
  thana?: string;
}

export function AddressSelector({
  label,
  addressData,
  onChange
}: {
  label: string;
  addressData: AddressDataModel;
  onChange: (field: string, val: string) => void;
}) {
  const divisions = Object.keys(BD_GEO_DATA);
  const districts = addressData.division && BD_GEO_DATA[addressData.division]
    ? Object.keys(BD_GEO_DATA[addressData.division])
    : [];
  const thanas = addressData.division && addressData.district && BD_GEO_DATA[addressData.division][addressData.district]
    ? BD_GEO_DATA[addressData.division][addressData.district]
    : [];

  return (
    <div className="space-y-1">
      <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">{label}:</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        <input
          type="text"
          placeholder="গ্রাম / রাস্তা"
          value={addressData.village || ""}
          onChange={(e) => onChange("village", e.target.value)}
          className="border border-slate-300 dark:border-slate-700 p-2 rounded-lg text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-indigo-500"
          required
        />
        <input
          type="text"
          placeholder="ওয়ার্ড / পোস্ট অফিস"
          value={addressData.unionWard || ""}
          onChange={(e) => onChange("unionWard", e.target.value)}
          className="border border-slate-300 dark:border-slate-700 p-2 rounded-lg text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-indigo-500"
          required
        />
        <select
          value={addressData.division || ""}
          onChange={(e) => {
            onChange("division", e.target.value);
            onChange("district", "");
            onChange("thana", "");
          }}
          className="border border-slate-300 dark:border-slate-700 p-2 rounded-lg text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          required
        >
          <option value="">-- বিভাগ --</option>
          {divisions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={addressData.district || ""}
          disabled={!addressData.division}
          onChange={(e) => {
            onChange("district", e.target.value);
            onChange("thana", "");
          }}
          className="border border-slate-300 dark:border-slate-700 p-2 rounded-lg text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 disabled:bg-slate-100 dark:disabled:bg-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          required
        >
          <option value="">-- জেলা --</option>
          {districts.map((dst) => <option key={dst} value={dst}>{dst}</option>)}
        </select>
        <select
          value={addressData.thana || ""}
          disabled={!addressData.district}
          onChange={(e) => onChange("thana", e.target.value)}
          className="border border-slate-300 dark:border-slate-700 p-2 rounded-lg text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 disabled:bg-slate-100 dark:disabled:bg-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          required
        >
          <option value="">-- উপজেলা / থানা --</option>
          {thanas.map((th) => <option key={th} value={th}>{th}</option>)}
        </select>
      </div>
    </div>
  );
}

// ==========================================
// ২. প্রশ্ন ব্যাংক কারিকুলাম ও বিষয় ডাটাবেজ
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
  inputType: "editor" | "file";
  title: string;
  contentHtml?: string;
  fileData?: string | null;
  fileName?: string;
  fileType?: string;
  uploadedBy?: string;
  uploadDate?: string;
}

export interface InstitutionalUser {
  id: string;
  name: string;
  username: string;
  password: string;
  role: string;
  department: string;
}

export default function MasterBIMDTERPComplete() {
  // ==========================================
  // ৩. ইউজার ও অথেনটিকেশন ডাটাবেজ
  // ==========================================
  const defaultInstitutionalUsers: InstitutionalUser[] = [
    { id: "USR-001", name: "ডা. মোস্তাফিজুর রহমান (অধ্যক্ষ)", username: "principal", password: "123", role: "অধ্যক্ষ / সুপার অ্যাডমিন", department: "কেন্দ্রীয় প্রশাসন" },
    { id: "USR-002", name: "ডা. ফারহানা চৌধুরী", username: "vice_principal", password: "123", role: "উপাধ্যক্ষ (Vice Principal)", department: "একাডেমিক কাউন্সিল" },
    { id: "USR-003", name: "ইঞ্জি. মো: কামরুল হাসান", username: "academic", password: "123", role: "একাডেমিক ইনচার্জ", department: "কারিকুলাম ও পরীক্ষা শাখা" },
    { id: "USR-004", name: "মো: রফিকুল ইসলাম", username: "accountant", password: "123", role: "প্রধান হিসাবরক্ষক", department: "হিসাব ও অর্থ শাখা" },
    { id: "USR-005", name: "মোসা: সুরাইয়া ইয়াসমিন", username: "admission", password: "123", role: "ভর্তি কর্মকর্তা", department: "ভর্তি ও তথ্য কেন্দ্র" }
  ];

  const [usersList, setUsersList] = useState<InstitutionalUser[]>(() => {
    try {
      const saved = localStorage.getItem("erp_all_institutional_users");
      return saved ? JSON.parse(saved) : defaultInstitutionalUsers;
    } catch {
      return defaultInstitutionalUsers;
    }
  });

  const [currentUser, setCurrentUser] = useState<InstitutionalUser>(() => {
    try {
      const saved = localStorage.getItem("erp_active_user");
      return saved ? JSON.parse(saved) : defaultInstitutionalUsers[0];
    } catch {
      return defaultInstitutionalUsers[0];
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("erp_auth_status") === "logged_in";
  });

  const [loginForm, setLoginForm] = useState({ username: "principal", password: "123" });
  const [loginError, setLoginError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = usersList.find(
      (u) =>
        (u.username.toLowerCase() === loginForm.username.trim().toLowerCase() ||
         (loginForm.username.trim().toLowerCase() === "admin" && u.username === "principal")) &&
        u.password === loginForm.password
    );

    if (foundUser) {
      setCurrentUser(foundUser);
      setIsAuthenticated(true);
      localStorage.setItem("erp_auth_status", "logged_in");
      localStorage.setItem("erp_active_user", JSON.stringify(foundUser));
      setLoginError("");
    } else {
      setLoginError("ভুল ব্যবহারকারী নাম (Username) অথবা পাসওয়ার্ড!");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("erp_auth_status");
  };

  // নেভিগেশন স্টেটস
  const [mainNav, setMainNav] = useState<"question_bank" | "academic_sis" | "finance" | "backup">("question_bank");
  const [subTab, setSubTab] = useState("student_database");
  const [notification, setNotification] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  // প্রতিষ্ঠান তথ্য ও সেটিংস
  const [institution, setInstitution] = useState(() => {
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

  useEffect(() => {
    localStorage.setItem("erp_institution_info", JSON.stringify(institution));
  }, [institution]);

  // ==========================================
  // ৪. প্রশ্ন ব্যাংক স্টেট ও ডাটাবেজ (Question Bank State)
  // ==========================================
  const [selectedCourseQB, setSelectedCourseQB] = useState("ডিপ্লোমা ইন ডেন্টাল টেকনোলজি");
  const [selectedYearQB, setSelectedYearQB] = useState("১ম বর্ষ");
  const [selectedSubjectQB, setSelectedSubjectQB] = useState("");
  const [selectedExamTypeQB, setSelectedExamTypeQB] = useState("বোর্ড ফাইনাল পরীক্ষা");
  const [selectedExamYearQB, setSelectedExamYearQB] = useState("২০২৬");

  // প্রশ্ন ব্যাংক রিপোজিটরি লিস্ট
  const [questionBankList, setQuestionBankList] = useState<QuestionBankItem[]>(() => {
    try {
      const saved = localStorage.getItem("erp_question_bank_items");
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: "QB-2026-001",
              course: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
              year: "১ম বর্ষ",
              subjectCode: "67111",
              subjectName: "Dental Anatomy & Physiology",
              examType: "বোর্ড ফাইনাল পরীক্ষা",
              examYear: "২০২৫",
              inputType: "editor" as const,
              title: "ডেন্টাল অ্যানাটমি ও ফিজিওলজি ফাইনাল প্রশ্নপত্র ২০২৫",
              contentHtml: "১. চোয়ালের স্থায়ী দাঁত ও দুধ দাঁতের প্রধান পার্থক্যগুলো আলোচনা কর।\n২. এনামেল, ডেন্টিন ও পাল্পের হিস্টোলজিক্যাল বিবরণ দাও।\n৩. টিকা লিখ: ক) ম্যাক্সিলারি ক্যানাইন খ) ক্রাউন ও রুট অনুপাত।",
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
              inputType: "editor" as const,
              title: "ওরাল হিস্টোলজি মিড-টার্ম পরীক্ষা ২০২৬",
              contentHtml: "১. অ্যামেলোজেনেসিস প্রক্রিয়া সংক্ষেপে বর্ণনা কর।\n২. পেরিওডন্টাল লিগামেন্টের গঠন ও কাজসমূহ লিখ।",
              fileData: null,
              fileName: "",
              fileType: "",
              uploadedBy: "ইঞ্জি. মো: কামরুল হাসান",
              uploadDate: "2026-09-14"
            }
          ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("erp_question_bank_items", JSON.stringify(questionBankList));
  }, [questionBankList]);

  // নতুন প্রশ্ন ইনপুট ফর্ম
  const [isAddQuestionModalOpen, setIsAddQuestionModalOpen] = useState(false);
  const [newQuestionInputType, setNewQuestionInputType] = useState<"file" | "editor">("file");
  const [newQuestionForm, setNewQuestionForm] = useState<{
    course: string;
    year: string;
    subjectCode: string;
    subjectName: string;
    examType: string;
    examYear: string;
    title: string;
    contentHtml: string;
    fileName: string;
    fileData: string | null;
    fileType: string;
  }>({
    course: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
    year: "১ম বর্ষ",
    subjectCode: "67111",
    subjectName: "Dental Anatomy & Physiology",
    examType: "বোর্ড ফাইনাল পরীক্ষা",
    examYear: "২০২৬",
    title: "",
    contentHtml: "",
    fileName: "",
    fileData: null,
    fileType: ""
  });

  const [previewQuestionModal, setPreviewQuestionModal] = useState<QuestionBankItem | null>(null);

  // কারিকুলাম অনুযায়ী বিষয়ের আপডেট
  const currentAvailableSubjects = useMemo(() => {
    if (CURRICULUM_SUBJECTS_DATA[selectedCourseQB] && CURRICULUM_SUBJECTS_DATA[selectedCourseQB][selectedYearQB]) {
      return CURRICULUM_SUBJECTS_DATA[selectedCourseQB][selectedYearQB];
    }
    return [];
  }, [selectedCourseQB, selectedYearQB]);

  // ফাইল নির্বাচন হ্যান্ডলার (MS Word বা PDF স্ক্যান)
  const handleQuestionFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewQuestionForm((prev) => ({
          ...prev,
          fileName: file.name,
          fileType: file.type || (file.name.endsWith(".docx") ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/pdf"),
          fileData: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // নতুন প্রশ্ন সেভ হ্যান্ডলার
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

  // প্রশ্ন ব্যাংক থেকে আইটেম মুছে ফেলা
  const handleDeleteQuestion = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই প্রশ্নপত্রটি মুছে ফেলতে চান?")) {
      setQuestionBankList(questionBankList.filter((q) => q.id !== id));
      showNotify("প্রশ্নপত্রটি মুছে ফেলা হয়েছে!");
    }
  };

  // ==========================================
  // ৫. শতভাগ নিরাপদ MS WORD (.DOC) ও PDF এক্সপোর্ট ইঞ্জিন
  // ==========================================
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

  // প্রশ্ন ফিল্টারিং
  const filteredQuestionBank = questionBankList.filter((q) => {
    const matchCourse = !selectedCourseQB || q.course === selectedCourseQB;
    const matchYear = !selectedYearQB || q.year === selectedYearQB;
    const matchSubject = !selectedSubjectQB || q.subjectCode === selectedSubjectQB;
    const matchSearch =
      !searchQuery ||
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.subjectCode.includes(searchQuery) ||
      q.examYear.includes(searchQuery);

    return matchCourse && matchYear && matchSubject && matchSearch;
  });

  // ==========================================
  // শিক্ষার্থী স্টেট (অন্যান্য মডিউলের জন্য)
  // ==========================================
  const [studentsList, setStudentsList] = useState(() => {
    try {
      const saved = localStorage.getItem("erp_students_list");
      return saved ? JSON.parse(saved) : [
        { id: "STU-2026-1001", nameBn: "রাকিবুল হাসান", nameEn: "RAKIBUL HASAN", courseName: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি", batch: "১৬তম", studentPhone: "01711223344" }
      ];
    } catch {
      return [
        { id: "STU-2026-1001", nameBn: "রাকিবুল হাসান", nameEn: "RAKIBUL HASAN", courseName: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি", batch: "১৬তম", studentPhone: "01711223344" }
      ];
    }
  });

  // লগইন ভিউ
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-6 font-sans text-slate-100">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-2xl text-white font-black text-2xl">
              B
            </div>
            <h1 className="text-base font-bold text-white">{institution.nameBn}</h1>
            <p className="text-xs text-indigo-400">ডিজিটাল প্রশ্ন ব্যাংক ও ইআরপি প্রশাসন</p>
          </div>

          {loginError && (
            <div className="bg-rose-500/20 border border-rose-500/50 p-2.5 rounded-xl text-rose-300 text-xs font-bold">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">ইউজারনেম (Username)</label>
              <input
                type="text"
                required
                placeholder="যেমন: principal, academic"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 p-2.5 rounded-xl text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-300 mb-1">পাসওয়ার্ড (Password)</label>
              <input
                type="password"
                required
                placeholder="পাসওয়ার্ড দিন (ডিফল্ট: 123)"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 p-2.5 rounded-xl text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition shadow cursor-pointer text-xs flex items-center justify-center gap-1.5"
            >
              <Lock size={14} /> সিস্টেমে লগইন করুন
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans overflow-hidden">
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* প্রধান সাইডবার */}
      <aside className="w-56 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
            B
          </div>
          <div>
            <h1 className="text-xs font-black text-indigo-400 leading-tight">BIMDT ইআরপি</h1>
            <p className="text-[10px] text-emerald-400 font-semibold">ডিজিটাল প্রশ্ন ব্যাংক</p>
          </div>
        </div>

        <nav className="p-3 space-y-1 flex-1 overflow-y-auto text-xs font-medium">
          <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase">একাডেমিক প্রশ্ন ও পরীক্ষা</div>
          
          {/* প্রশ্ন ব্যাংক মেনু বাটন */}
          <button
            onClick={() => setMainNav("question_bank")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition ${
              mainNav === "question_bank" ? "bg-indigo-600 text-white font-bold shadow" : "hover:bg-slate-800 text-slate-300"
            }`}
          >
            <span className="flex items-center gap-2">
              <FolderPlus size={15} className="text-amber-400" />
              <span>ডিজিটাল প্রশ্ন ব্যাংক</span>
            </span>
            <span className="text-[10px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.2 rounded-full">
              {questionBankList.length}
            </span>
          </button>

          <div className="text-[10px] font-bold text-slate-400 px-2 pt-3 pb-1 uppercase">মূল প্রশাসন</div>
          <button
            onClick={() => setMainNav("academic_sis")}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition ${
              mainNav === "academic_sis" ? "bg-indigo-600 text-white font-bold" : "hover:bg-slate-800 text-slate-300"
            }`}
          >
            <GraduationCap size={14} /> শিক্ষার্থী ও ভর্তি
          </button>
          <button
            onClick={() => setMainNav("finance")}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition ${
              mainNav === "finance" ? "bg-indigo-600 text-white font-bold" : "hover:bg-slate-800 text-slate-300"
            }`}
          >
            <Wallet size={14} /> ফি ও অর্থ ব্যবস্থাপনা
          </button>
          <button
            onClick={() => setMainNav("backup")}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition ${
              mainNav === "backup" ? "bg-indigo-600 text-white font-bold" : "hover:bg-slate-800 text-slate-300"
            }`}
          >
            <Database size={14} /> সিস্টেম ব্যাকআপ
          </button>
        </nav>

        {/* ব্যবহারকারী কার্ড */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="truncate">
            <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded font-bold uppercase">
              {currentUser?.role}
            </span>
            <p className="text-[11px] font-bold text-slate-100 truncate mt-1">{currentUser?.name}</p>
          </div>
          <button onClick={handleLogout} className="p-1.5 text-rose-400 hover:text-rose-300 cursor-pointer" title="লগআউট">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* মূল ওয়ার্কস্পেস */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* টপ হেডার বার */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-2.5 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg font-medium text-slate-600 dark:text-slate-300">
              <Building2 size={14} className="text-indigo-600 dark:text-indigo-400" />
              <span>{institution.nameBn} • সেন্ট্রাল প্রশ্ন আর্কাইভ</span>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="প্রশ্ন, বিষয় কোড বা বছর অনুসন্ধান করুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-72 border border-slate-300 dark:border-slate-700 pl-8 pr-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <Search size={13} className="absolute left-2.5 top-2.5 text-slate-400" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAddQuestionModalOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Plus size={14} /> + নতুন প্রশ্ন আপলোড / যুক্ত করুন
            </button>
          </div>
        </header>

        {/* কনটেন্ট বডি */}
        <div className="p-6 flex-1">
          {/* ====================================================
              মডিউল: ডিজিটাল প্রশ্ন ব্যাংক (কোর্স, বর্ষ ও বিষয়ভিত্তিক ফোল্ডার)
          ==================================================== */}
          {mainNav === "question_bank" && (
            <div className="space-y-6 text-xs">
              {/* প্রশ্ন ব্যাংক কন্ট্রোল ও ফিল্টার বার */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                      <Folder className="text-amber-500" size={20} /> বিষয়ভিত্তিক ডিজিটাল প্রশ্ন ব্যাংক ও ফোল্ডার আর্কাইভ
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      সকল বছরের বিগত বোর্ড ও সেমিস্টার প্রশ্নপত্রসমূহ MS Word (.DOCX) এবং PDF মোডে সংরক্ষিত
                    </p>
                  </div>
                  <button
                    onClick={() => setIsAddQuestionModalOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Upload size={14} /> স্ক্যান PDF / ওয়ার্ড ফাইল আপলোড
                  </button>
                </div>

                {/* হায়ারার্কিক্যাল ফিল্টার ড্রপডাউন: কোর্স -> বর্ষ -> বিষয় */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">কোর্স কারিকুলাম নির্বাচন</label>
                    <select
                      value={selectedCourseQB}
                      onChange={(e) => {
                        setSelectedCourseQB(e.target.value);
                        setSelectedSubjectQB("");
                      }}
                      className="w-full border border-slate-200 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none font-bold text-indigo-700 dark:text-indigo-400 cursor-pointer"
                    >
                      <option>ডিপ্লোমা ইন ডেন্টাল টেকনোলজি</option>
                      <option>ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাব)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">বর্ষ / ইয়ার নির্বাচন</label>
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
                              : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">বিষয় নির্বাচন (ফোল্ডার অনুযায়ী)</label>
                    <select
                      value={selectedSubjectQB}
                      onChange={(e) => setSelectedSubjectQB(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none cursor-pointer"
                    >
                      <option value="">-- সকল বিষয় ({currentAvailableSubjects.length} টি) --</option>
                      {currentAvailableSubjects.map((sub) => (
                        <option key={sub.code} value={sub.code}>
                          {sub.code} - {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end">
                    <div className="text-right w-full">
                      <span className="text-[11px] text-slate-400 block">সংরক্ষিত প্রশ্ন সংখ্যা</span>
                      <strong className="text-lg text-indigo-700 dark:text-indigo-400">{filteredQuestionBank.length} টি ফাইল</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* প্রশ্ন ব্যাংক ফাইল ও কার্ড গ্রিড */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredQuestionBank.map((item) => {
                  const isPdf = item.fileType?.includes("pdf") || item.fileName?.endsWith(".pdf");
                  return (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition space-y-3 relative group"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white ${
                              isPdf ? "bg-rose-600" : "bg-blue-600"
                            }`}
                          >
                            {isPdf ? <FileText size={20} /> : <FileCode size={20} />}
                          </div>
                          <div>
                            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-mono font-bold">
                              {item.subjectCode}
                            </span>
                            <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded font-bold ml-1.5">
                              {item.examYear}
                            </span>
                            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs mt-1 line-clamp-1">{item.title}</h4>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteQuestion(item.id)}
                          className="text-slate-300 dark:text-slate-600 hover:text-rose-600 dark:hover:text-rose-400 p-1 transition cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50 p-2.5 rounded-xl space-y-1 border border-slate-100 dark:border-slate-800">
                        <p><strong>বিষয়:</strong> {item.subjectName}</p>
                        <p><strong>পরীক্ষা:</strong> {item.examType} ({item.year})</p>
                        <p>
                          <strong>ফরম্যাট:</strong>{" "}
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {item.fileName ? `${item.fileName} (আপলোডকৃত ফাইল)` : "টাইপকৃত পেজ"}
                          </span>
                        </p>
                      </div>

                      {/* অ্যাকশন বাটনসমূহ: প্রিভিউ, ওয়ার্ড (.DOC) এবং PDF */}
                      <div className="grid grid-cols-3 gap-1.5 pt-1">
                        <button
                          onClick={() => setPreviewQuestionModal(item)}
                          className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                        >
                          <Eye size={12} /> দেখুন
                        </button>
                        <button
                          onClick={() => handleDownloadQuestionWord(item)}
                          className="bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                        >
                          <FileDown size={12} /> MS Word
                        </button>
                        <button
                          onClick={() => handlePrintOrPdfQuestion(item)}
                          className="bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                        >
                          <Printer size={12} /> PDF
                        </button>
                      </div>
                    </div>
                  );
                })}

                {filteredQuestionBank.length === 0 && (
                  <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-12 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 space-y-2">
                    <FolderPlus size={36} className="mx-auto text-slate-300 dark:text-slate-600" />
                    <p className="font-bold">এই বিষয় বা শিক্ষাবর্ষে এখনো কোনো প্রশ্নপত্র সংরক্ষণ করা হয়নি!</p>
                    <button
                      onClick={() => setIsAddQuestionModalOpen(true)}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
                    >
                      + নতুন প্রশ্ন আপলোড করুন
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* শিক্ষার্থী মডিউল */}
          {mainNav === "academic_sis" && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">শিক্ষার্থী ডাটাবেজ ({studentsList.length} জন)</h3>
              <table className="w-full text-left border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="p-3">আইডি ও নাম</th>
                    <th className="p-3">কোর্স</th>
                    <th className="p-3">মোবাইল</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {studentsList.map((s: any) => (
                    <tr key={s.id}>
                      <td className="p-3 font-bold text-indigo-700 dark:text-indigo-400">{s.nameBn} ({s.id})</td>
                      <td className="p-3">{s.courseName}</td>
                      <td className="p-3 font-mono">{s.studentPhone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ফিন্যান্স মডিউল */}
          {mainNav === "finance" && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Wallet className="text-emerald-600" size={18} /> ফি ও অর্থ ব্যবস্থাপনা
              </h3>
              <p className="text-slate-500 dark:text-slate-400">শিক্ষার্থী ফি আদায়, মাসিক বেতন ও প্রতিষ্ঠানিক হিসাবসংক্রান্ত বিবরণী।</p>
            </div>
          )}

          {/* ব্যাকআপ মডিউল */}
          {mainNav === "backup" && (
            <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">সম্পূর্ণ সিস্টেম ও প্রশ্ন ব্যাংক ব্যাকআপ</h3>
              <p className="text-slate-500 dark:text-slate-400">প্রশ্ন ব্যাংকের সকল ফাইল ও ডাটা সহ সম্পূর্ণ JSON ব্যাকআপ ফাইল ডাউনলোড করুন।</p>
              <button
                onClick={() => {
                  const all = { institution, questionBankList, studentsList, exportDate: new Date().toISOString() };
                  const blob = new Blob([JSON.stringify(all, null, 2)], { type: "application/json" });
                  saveAs(blob, `BIMDT_ERP_QB_BACKUP_${new Date().toISOString().split("T")[0]}.json`);
                  showNotify("প্রশ্ন ব্যাংক সহ সম্পূর্ণ ডাটাবেজ ব্যাকআপ হয়েছে!");
                }}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl shadow cursor-pointer flex items-center justify-center gap-2"
              >
                <Download size={14} /> Export Complete System & Question Bank JSON
              </button>
            </div>
          )}
        </div>
      </main>

      {/* ====================================================
          মোডাল ১: নতুন প্রশ্ন আপলোড বা টাইপ করার উইন্ডো
      ==================================================== */}
      {isAddQuestionModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <FolderPlus className="text-amber-500" size={18} /> প্রশ্ন ব্যাংকে নতুন প্রশ্ন সংযোজন
                </h3>
                <p className="text-[11px] text-slate-400">স্ক্যান করা PDF / MS Word (.docx) ফাইল আপলোড অথবা সরাসরি প্রশ্ন টাইপ করুন</p>
              </div>
              <button onClick={() => setIsAddQuestionModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveNewQuestion} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">কোর্স কারিকুলাম *</label>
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
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none cursor-pointer font-semibold"
                  >
                    <option>ডিপ্লোমা ইন ডেন্টাল টেকনোলজি</option>
                    <option>ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাব)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">বর্ষ / ইয়ার *</label>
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
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none cursor-pointer font-semibold"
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
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">বিষয় নির্বাচন (ফোল্ডার অনুযায়ী) *</label>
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
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none cursor-pointer font-bold text-indigo-700 dark:text-indigo-400"
                  >
                    {(CURRICULUM_SUBJECTS_DATA[newQuestionForm.course]?.[newQuestionForm.year] || []).map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">পরীক্ষার সাল / শিক্ষাবর্ষ *</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ২০২৬ বা ২০২৫"
                    value={newQuestionForm.examYear}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, examYear: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">পরীক্ষার ধরণ *</label>
                  <select
                    value={newQuestionForm.examType}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, examType: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                  >
                    <option>বোর্ড ফাইনাল পরীক্ষা</option>
                    <option>মিড-টার্ম পরীক্ষা</option>
                    <option>সেমিস্টার ফাইনাল পরীক্ষা</option>
                    <option>ক্লাস টেস্ট ও মডেল টেস্ট</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1 text-slate-600 dark:text-slate-300">প্রশ্নের শিরোনাম / টাইটেল *</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ডেন্টাল অ্যানাটমি বোর্ড ফাইনাল প্রশ্ন ২০২৫"
                    value={newQuestionForm.title}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, title: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                  />
                </div>
              </div>

              {/* ইনপুট মেথড সুইচ: ফাইল আপলোড বা সরাসরি টাইপ */}
              <div className="border border-slate-200 dark:border-slate-800 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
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
                  <div className="space-y-1.5 p-2 bg-white dark:bg-slate-900 rounded-lg border border-dashed border-indigo-300 dark:border-indigo-700">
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
                    <label className="block font-bold text-slate-700 dark:text-slate-300">প্রশ্নের বিবরণ (বাংলায় টাইপ বা কপি পেস্ট করুন):</label>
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
                  type="submit"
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
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{previewQuestionModal.title}</h3>
                <p className="text-[11px] text-slate-400">
                  {previewQuestionModal.course} • {previewQuestionModal.year} • {previewQuestionModal.subjectName} ({previewQuestionModal.examYear})
                </p>
              </div>
              <button onClick={() => setPreviewQuestionModal(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              {previewQuestionModal.fileData && previewQuestionModal.fileType?.includes("pdf") ? (
                <iframe
                  src={previewQuestionModal.fileData}
                  className="w-full h-96 rounded-lg border"
                  title="PDF Preview"
                />
              ) : (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-3">
                    <h4 className="font-bold text-base text-indigo-900 dark:text-indigo-400">{institution.nameBn}</h4>
                    <p className="font-bold text-xs text-slate-700 dark:text-slate-200">{previewQuestionModal.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      বিষয় কোড: {previewQuestionModal.subjectCode} | সাল: {previewQuestionModal.examYear}
                    </p>
                  </div>
                  <div className="whitespace-pre-wrap font-sans text-slate-800 dark:text-slate-200 leading-relaxed text-sm">
                    {previewQuestionModal.contentHtml || "সংযুক্ত এমএস ওয়ার্ড ফাইলটি ডাউনলোড করে সম্পূর্ণ প্রশ্ন দেখুন।"}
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
    </div>
  );
}
