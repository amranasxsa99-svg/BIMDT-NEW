import React, { useState, useEffect, useMemo } from "react";
import {
  Users,
  UserPlus,
  CreditCard,
  Printer,
  TrendingUp,
  Camera,
  Trash2,
  Edit3,
  PlusCircle,
  XCircle,
  Receipt,
  BookOpen,
  BookmarkPlus,
  Calendar,
  Settings2,
  Building2,
  Upload,
  RotateCcw,
  FileText,
  FileCheck
} from "lucide-react";
import InstitutionSettingsView, { InstitutionInfo, DEFAULT_INSTITUTION_INFO } from "./InstitutionSettingsView";
import CascadingAddressSelector from "./CascadingAddressSelector";
import StudentAdmissionForm from "./StudentAdmissionForm";
import CurriculumArchive from "./CurriculumArchive";

export interface AddressInfo {
  village: string;
  unionWard: string;
  postOffice: string;
  upazila: string;
  district: string;
}

export interface Qualification {
  exam: string;
  institute: string;
  board: string;
  passingYear: string;
  gpa: string;
}

export interface PaymentRecord {
  id: string;
  date: string;
  category: string;
  amount: number;
  semester: string;
}

export interface StudentFormData {
  id: string;
  batch: string;
  session: string;
  admissionDate: string;
  courseName: string;
  currentSemester: string;
  nameBn: string;
  nameEn: string;
  fatherNameBn: string;
  fatherNameEn: string;
  motherNameBn: string;
  motherNameEn: string;
  dob: string;
  studentNid: string;
  fatherNid: string;
  studentPhone: string;
  guardianPhone: string;
  nationality: string;
  religion: string;
  photo: string;
  presentAddress: AddressInfo;
  permanentAddress: AddressInfo;
  qualifications: Qualification[];
}

export interface StudentRecord extends StudentFormData {
  payments: PaymentRecord[];
}

export interface CurriculumSubject {
  id: string;
  year: string;
  semester: string;
  code: string;
  title: string;
  credit: number;
  type: string;
}

interface InstitutionPrintAppProps {
  initialTab?: "students" | "settings";
}

export default function InstitutionPrintApp({ initialTab = "students" }: InstitutionPrintAppProps = {}) {
  const [activeTab, setActiveTab] = useState<"students" | "settings">(initialTab || "students");

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // প্রতিষ্ঠানের অফিশিয়াল তথ্য ও লোগো স্টেট (লোকাল স্টোরেজ সিঙ্কসহ)
  const [institutionInfo, setInstitutionInfo] = useState<InstitutionInfo>(() => {
    const saved = localStorage.getItem("erp_institution_info");
    if (saved) {
      try {
        return { ...DEFAULT_INSTITUTION_INFO, ...JSON.parse(saved) };
      } catch {
        // ignore
      }
    }
    return {
      ...DEFAULT_INSTITUTION_INFO,
      logo: "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=150&auto=format&fit=crop&q=80"
    };
  });

  useEffect(() => {
    const handleUpdate = (e: any) => {
      if (e.detail) {
        setInstitutionInfo(e.detail);
      } else {
        const saved = localStorage.getItem("erp_institution_info");
        if (saved) {
          try {
            setInstitutionInfo(JSON.parse(saved));
          } catch {}
        }
      }
    };
    window.addEventListener("erp_institution_info_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("erp_institution_info_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // ডায়নামিক প্রিন্ট কন্ট্রোল স্টেট
  const [printConfig, setPrintConfig] = useState({
    paperSize: "a4",
    orientation: "portrait",
    margin: "normal"
  });

  const marginValues: Record<string, string> = {
    normal: "15mm",
    narrow: "8mm",
    wide: "25mm",
    zero: "0mm"
  };

  const [availableSemesters] = useState<string[]>([
    "১ম সেমিস্টার", "২য় সেমিস্টার", "৩য় সেমিস্টার", "৪র্থ সেমিস্টার",
    "৫ম সেমিস্টার", "৬ষ্ঠ সেমিস্টার", "৭ম সেমিস্টার", "৮ম সেমিস্টার"
  ]);

  const [feeCategories] = useState<string[]>([
    "ভর্তির ফরম", "ভর্তির ফি", "রেজিষ্ট্রেশন ফি", "ভেরিফিকেশন ফি",
    "মাসিক বেতন", "উন্নয়ন ফি", "হোস্টেল ফি", "প্রেক্টিকেল ফি",
    "জরিমানা ফি", "আইডি কার্ড ফি", "ইন্টার্নশীপ ফি", "অন্যান্য ফি"
  ]);

  const [curriculum, setCurriculum] = useState<CurriculumSubject[]>([
    { id: "SUB-101", year: "১ম বর্ষ", semester: "১ম সেমিস্টার", code: "66611", title: "কম্পিউটার অ্যাপ্লিকেশন", credit: 3, type: "বাধ্যতামূলক" },
    { id: "SUB-102", year: "১ম বর্ষ", semester: "২য় সেমিস্টার", code: "66621", title: "ডাটা স্ট্রাকচার অ্যান্ড অ্যালগরিদম", credit: 4, type: "বাধ্যতামূলক" },
    { id: "SUB-201", year: "২য় বর্ষ", semester: "৩য় সেমিস্টার", code: "66631", title: "অবজেক্ট ওরিয়েন্টেড প্রোগ্রামিং", credit: 3, type: "বাধ্যতামূলক" },
    { id: "SUB-301", year: "৩য় বর্ষ", semester: "৫ম সেমিস্টার", code: "66651", title: "ডাটাবেজ ম্যানেজমেন্ট সিস্টেম", credit: 4, type: "বাধ্যতামূলক" }
  ]);

  const initialSubjectState: CurriculumSubject = { id: "", year: "১ম বর্ষ", semester: "১ম সেমিস্টার", code: "", title: "", credit: 3, type: "বাধ্যতামূলক" };
  const [subjectForm, setSubjectForm] = useState<CurriculumSubject>(initialSubjectState);
  const [isEditingSubject, setIsEditingSubject] = useState(false);
  const [selectedYearFilter, setSelectedYearFilter] = useState("সকল বর্ষ");

  const [generatedId, setGeneratedId] = useState("");

  const blankFormState: StudentFormData = {
    id: "",
    batch: "১৬তম",
    session: "২০২৫-২০২৬",
    admissionDate: new Date().toISOString().split("T")[0],
    courseName: "ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং",
    currentSemester: "১ম সেমিস্টার",
    nameBn: "",
    nameEn: "",
    fatherNameBn: "",
    fatherNameEn: "",
    motherNameBn: "",
    motherNameEn: "",
    dob: "",
    studentNid: "",
    fatherNid: "",
    studentPhone: "",
    guardianPhone: "",
    nationality: "বাংলাদেশী",
    religion: "ইসলাম",
    photo: "",
    presentAddress: { village: "", unionWard: "", postOffice: "", upazila: "", district: "" },
    permanentAddress: { village: "", unionWard: "", postOffice: "", upazila: "", district: "" },
    qualifications: [
      { exam: "এসএসসি / দাখিল", institute: "", board: "ঢাকা", passingYear: "2024", gpa: "" }
    ]
  };

  const [formData, setFormData] = useState<StudentFormData>(blankFormState);
  const [isEditingStudent, setIsEditingStudent] = useState(false);

  const loadStudentsFromDatabase = (): StudentRecord[] => {
    try {
      const bimdtDb = localStorage.getItem("bimdt_students_database") || localStorage.getItem("bimdt_complete_admission_db");
      if (bimdtDb) {
        const parsed = JSON.parse(bimdtDb);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: any) => ({
            ...blankFormState,
            id: s.studentId || `STU-${Date.now()}`,
            nameBn: s.nameBn || "",
            nameEn: s.nameEn || "",
            fatherNameBn: s.fatherNameBn || "",
            fatherNameEn: s.fatherNameEn || "",
            motherNameBn: s.motherNameBn || "",
            motherNameEn: s.motherNameEn || "",
            dob: s.birthDate || "",
            batch: s.batchNo || "১৬তম",
            session: s.sessionYear || "২০২৫-২০২৬",
            admissionDate: s.admissionDate || new Date().toISOString().split("T")[0],
            courseName: s.course || "ডিপ্লোমা ইন মেডিকেল টেকনোলজি",
            currentSemester: s.semester || "১ম সেমিস্টার",
            studentPhone: s.phone || "",
            guardianPhone: s.phone || "",
            photo: s.studentPhoto || s.photo || "",
            presentAddress: s.presentAddress || { village: "", unionWard: "", postOffice: "", upazila: "", district: "" },
            permanentAddress: s.permanentAddress || { village: "", unionWard: "", postOffice: "", upazila: "", district: "" },
            qualifications: s.educationList?.map((e: any) => ({
              exam: e.examName || "এসএসসি",
              institute: e.institute || "",
              board: e.board || "ঢাকা",
              passingYear: e.passYear || "2024",
              gpa: e.grade || "5.00"
            })) || [],
            payments: [
              {
                id: `TRX-${(s.studentId || "1001").replace(/\D/g, "").slice(-4) || "9001"}`,
                date: s.admissionDate || new Date().toISOString().split("T")[0],
                category: "ভর্তির ফি",
                amount: 5000,
                semester: s.semester || "১ম সেমিস্টার"
              }
            ]
          }));
        }
      }
    } catch (e) {
      console.error(e);
    }
    return [
      {
        ...blankFormState,
        id: "STU-2026-1001",
        nameBn: "রাকিবুল হাসান",
        nameEn: "RAKIBUL HASAN",
        fatherNameBn: "মো: রফিকুল ইসলাম",
        fatherNameEn: "MD ROFIQUL ISLAM",
        motherNameBn: "রোকেয়া বেগম",
        motherNameEn: "ROKEYA BEGUM",
        dob: "2006-05-14",
        studentNid: "1998521478965",
        fatherNid: "1975845214569",
        studentPhone: "01711223344",
        guardianPhone: "01811223344",
        presentAddress: { village: "শান্তিনগর", unionWard: "ওয়ার্ড-০৪", postOffice: "ঢাকা সদর", upazila: "পল্টন", district: "ঢাকা" },
        permanentAddress: { village: "শান্তিনগর", unionWard: "ওয়ার্ড-০৪", postOffice: "ঢাকা সদর", upazila: "পল্টন", district: "ঢাকা" },
        qualifications: [{ exam: "এসএসসি", institute: "ঢাকা কলেজিয়েট স্কুল", board: "ঢাকা", passingYear: "2024", gpa: "5.00" }],
        payments: [
          { id: "TRX-9001", date: "2026-01-15", category: "ভর্তির ফি", amount: 5000, semester: "১ম সেমিস্টার" }
        ]
      }
    ];
  };

  const [students, setStudents] = useState<StudentRecord[]>(() => loadStudentsFromDatabase());

  useEffect(() => {
    const handleSync = () => {
      setStudents(loadStudentsFromDatabase());
    };
    window.addEventListener("bimdt_students_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("bimdt_students_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [viewMode, setViewMode] = useState<"profile" | "testimonial" | "receipt" | "idcard">("profile");
  const [activeReceipt, setActiveReceipt] = useState<PaymentRecord | null>(null);

  // অ্যাডমিন দ্বারা প্রশংসাপত্রের ডিফল্ট এডিটেবল টেমপ্লেট
  const defaultTestimonialTemplate = `এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, {নাম}, পিতা: {পিতার_নাম}, মাতা: {মাতার_নাম}, জন্ম তারিখ: {জন্ম_তারিখ}, গ্রাম: {গ্রাম}, ডাকঘর: {ডাকঘর}, উপজেলা: {উপজেলা}, জেলা: {জেলা}। সে এই প্রতিষ্ঠানের {কোর্স} কোর্সের {ব্যাচ} ব্যাচের এবং শিক্ষাবর্ষ {সেশন}-এর একজন নিয়মিত ও মনোযোগী শিক্ষার্থী ছিল। তার প্রাতিষ্ঠানিক আইডি নম্বর: {আইডি}। 

অধ্যয়নকালে সে প্রতিষ্ঠানের যাবতীয় একাডেমিক কার্যক্রমে সক্রিয়ভাবে অংশগ্রহণ করেছে এবং প্রতিষ্ঠানের সকল নিয়ম-শৃঙ্খলা যথাযথভাবে পালন করেছে। তার নৈতিক চরিত্র প্রশংসনীয় এবং স্বভাব সন্তোষজনক ছিল। 

আমরা তার জীবনের সার্বিক মঙ্গল, উজ্জ্বল ভবিষ্যৎ এবং পেশাগত জীবনের উত্তরোত্তর সাফল্য কামনা করি।`;

  // প্রশংসাপত্র এডিটর স্টেট
  const [customTestimonialText, setCustomTestimonialText] = useState(defaultTestimonialTemplate);
  const [testimonialMemoNo, setTestimonialMemoNo] = useState("প্রশং/২০২৬/১১৮");
  const [testimonialIssueDate, setTestimonialIssueDate] = useState(new Date().toISOString().split("T")[0]);

  // ডাইনামিক টেমপ্লেট রিপ্লেসার ফাংশন
  const generateTestimonialContent = (template: string, student: StudentRecord) => {
    return template
      .replace(/{নাম}/g, student.nameBn || "---")
      .replace(/{ইংরেজি_নাম}/g, student.nameEn || "---")
      .replace(/{পিতার_নাম}/g, student.fatherNameBn || "---")
      .replace(/{মাতার_নাম}/g, student.motherNameBn || "---")
      .replace(/{জন্ম_তারিখ}/g, student.dob || "রেকর্ডভুক্ত নয়")
      .replace(/{আইডি}/g, student.id || "---")
      .replace(/{কোর্স}/g, student.courseName || "---")
      .replace(/{ব্যাচ}/g, student.batch || "---")
      .replace(/{সেশন}/g, student.session || "---")
      .replace(/{গ্রাম}/g, student.permanentAddress?.village || "---")
      .replace(/{ডাকঘর}/g, student.permanentAddress?.postOffice || "---")
      .replace(/{উপজেলা}/g, student.permanentAddress?.upazila || "---")
      .replace(/{জেলা}/g, student.permanentAddress?.district || "---")
      .replace(/{মোবাইল}/g, student.studentPhone || "---");
  };

  const [feeCollection, setFeeCollection] = useState({
    trxId: "",
    studentId: "",
    category: "মাসিক বেতন",
    amount: "",
    semester: "১ম সেমিস্টার",
    date: new Date().toISOString().split("T")[0]
  });
  const [isEditingPayment, setIsEditingPayment] = useState(false);

  const [reportFilter, setReportFilter] = useState({
    filterType: "all",
    selectedYear: "2026",
    selectedMonth: "09",
    startDate: "",
    endDate: ""
  });

  useEffect(() => {
    setGeneratedId(`STU-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  }, [students]);

  const handlePrint = () => {
    window.print();
  };

  const handleInstitutionLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInstitutionInfo((prev) => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddressChange = (type: "presentAddress" | "permanentAddress", field: keyof AddressInfo, val: string) => {
    setFormData((prev) => ({
      ...prev,
      [type]: { ...prev[type], [field]: val }
    }));
  };

  const copyPresentAddress = () => {
    setFormData((prev) => ({
      ...prev,
      permanentAddress: { ...prev.presentAddress }
    }));
  };

  const handleAddQualification = () => {
    setFormData((prev) => ({
      ...prev,
      qualifications: [
        ...prev.qualifications,
        { exam: "এইচএসসি / সমমান", institute: "", board: "ঢাকা", passingYear: "2026", gpa: "" }
      ]
    }));
  };

  const handleRemoveQualification = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      qualifications: prev.qualifications.filter((_, idx) => idx !== index)
    }));
  };

  const handleQualificationChange = (index: number, field: keyof Qualification, val: string) => {
    const updated = [...formData.qualifications];
    updated[index] = { ...updated[index], [field]: val };
    setFormData((prev) => ({ ...prev, qualifications: updated }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditingStudent) {
      setStudents(
        students.map((s) => (s.id === formData.id ? { ...formData, payments: s.payments } : s))
      );
      alert("শিক্ষার্থীর তথ্য সফলভাবে আপডেট হয়েছে!");
      setIsEditingStudent(false);
    } else {
      const newEntry: StudentRecord = {
        ...formData,
        id: generatedId,
        payments: [
          {
            id: `TRX-${Date.now().toString().slice(-4)}`,
            date: formData.admissionDate,
            category: "ভর্তির ফি",
            amount: 5000,
            semester: formData.currentSemester
          }
        ]
      };
      setStudents([newEntry, ...students]);
      alert(`শিক্ষার্থী ${newEntry.nameBn} সফলভাবে ভর্তি সম্পন্ন হয়েছে!`);
    }
    setFormData(blankFormState);
    setActiveTab("students");
  };

  const handleDeleteStudent = (studentId: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই শিক্ষার্থীর সকল তথ্য ডিলিট করতে চান?")) {
      setStudents(students.filter((s) => s.id !== studentId));
      if (selectedStudent && selectedStudent.id === studentId) setSelectedStudent(null);
    }
  };

  const handleStartEditStudent = (student: StudentRecord) => {
    setFormData({ ...student });
    setIsEditingStudent(true);
    setActiveTab("admission");
  };

  const handleSaveFee = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(feeCollection.amount);
    if (!feeCollection.studentId || amt <= 0) return alert("সঠিক তথ্য দিন");

    if (isEditingPayment) {
      setStudents(
        students.map((s) => {
          if (s.id === feeCollection.studentId) {
            return {
              ...s,
              payments: s.payments.map((p) =>
                p.id === feeCollection.trxId
                  ? { ...p, amount: amt, category: feeCollection.category, semester: feeCollection.semester, date: feeCollection.date }
                  : p
              )
            };
          }
          return s;
        })
      );
      setIsEditingPayment(false);
    } else {
      setStudents(
        students.map((s) => {
          if (s.id === feeCollection.studentId) {
            return {
              ...s,
              payments: [
                {
                  id: `TRX-${Date.now().toString().slice(-4)}`,
                  date: feeCollection.date,
                  category: feeCollection.category,
                  amount: amt,
                  semester: feeCollection.semester
                },
                ...s.payments
              ]
            };
          }
          return s;
        })
      );
    }

    setFeeCollection({
      trxId: "",
      studentId: "",
      category: "মাসিক বেতন",
      amount: "",
      semester: "১ম সেমিস্টার",
      date: new Date().toISOString().split("T")[0]
    });
  };

  const handlePrintReceipt = (student: StudentRecord, payment: PaymentRecord) => {
    setSelectedStudent(student);
    setActiveReceipt(payment);
    setViewMode("receipt");
  };

  const filteredPayments = useMemo(() => {
    interface ExtendedPayment extends PaymentRecord {
      studentNameBn: string;
      studentNameEn: string;
      studentId: string;
      batch: string;
      session: string;
    }
    const list: ExtendedPayment[] = [];
    students.forEach((s) => {
      s.payments.forEach((p) => {
        list.push({
          ...p,
          studentNameBn: s.nameBn,
          studentNameEn: s.nameEn,
          studentId: s.id,
          batch: s.batch,
          session: s.session
        });
      });
    });

    return list.filter((item) => {
      const itemDate = new Date(item.date);
      const year = itemDate.getFullYear().toString();
      const month = String(itemDate.getMonth() + 1).padStart(2, "0");

      if (reportFilter.filterType === "yearly") return year === reportFilter.selectedYear;
      if (reportFilter.filterType === "monthly") return year === reportFilter.selectedYear && month === reportFilter.selectedMonth;
      if (reportFilter.filterType === "dateRange") {
        if (!reportFilter.startDate || !reportFilter.endDate) return true;
        return itemDate >= new Date(reportFilter.startDate) && itemDate <= new Date(reportFilter.endDate);
      }
      return true;
    });
  }, [students, reportFilter]);

  const totalIncome = filteredPayments.reduce((acc, curr) => acc + curr.amount, 0);

  // প্রিন্ট সেটিংস বার
  const PrintConfigBar = () => (
    <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-300 p-2 rounded-lg text-xs print:hidden">
      <div className="flex items-center gap-1 text-slate-700 font-bold">
        <Settings2 size={14} className="text-indigo-600" /> প্রিন্ট লেআউট সেটিংস:
      </div>

      <div className="flex items-center gap-1">
        <span className="text-slate-500">সাইজ:</span>
        <select
          value={printConfig.paperSize}
          onChange={(e) => setPrintConfig({ ...printConfig, paperSize: e.target.value })}
          className="border border-slate-300 px-1.5 py-1 rounded bg-white font-semibold text-indigo-700 cursor-pointer"
        >
          <option value="a4">A4 পেপার</option>
          <option value="legal">Legal পেপার</option>
        </select>
      </div>

      <div className="flex items-center gap-1">
        <span className="text-slate-500">ওরিয়েন্টেশন:</span>
        <select
          value={printConfig.orientation}
          onChange={(e) => setPrintConfig({ ...printConfig, orientation: e.target.value })}
          className="border border-slate-300 px-1.5 py-1 rounded bg-white font-semibold text-slate-700 cursor-pointer"
        >
          <option value="portrait">পোর্ট্রেট (Portrait)</option>
          <option value="landscape">ল্যান্ডস্কেপ (Landscape)</option>
        </select>
      </div>

      <div className="flex items-center gap-1">
        <span className="text-slate-500">মার্জিন:</span>
        <select
          value={printConfig.margin}
          onChange={(e) => setPrintConfig({ ...printConfig, margin: e.target.value })}
          className="border border-slate-300 px-1.5 py-1 rounded bg-white font-semibold text-slate-700 cursor-pointer"
        >
          <option value="normal">নরমাল (15mm)</option>
          <option value="narrow">ন্যারো (8mm)</option>
          <option value="wide">ওয়াইড (25mm)</option>
          <option value="zero">জিরো (0mm)</option>
        </select>
      </div>

      <button
        type="button"
        onClick={handlePrint}
        className="ml-auto flex items-center gap-1.5 bg-slate-800 hover:bg-black text-white px-3 py-1.5 rounded font-bold transition cursor-pointer"
      >
        <Printer size={13} /> প্রিন্ট করুন
      </button>
    </div>
  );

  // প্রাতিষ্ঠানিক হেডার কম্পোনেন্ট
  const InstitutionHeader = () => (
    <div className="relative z-10 border-b-2 border-slate-900 pb-3 mb-4 flex items-center justify-between">
      <div className="w-16 h-16 shrink-0 flex items-center justify-center">
        {institutionInfo.logo ? (
          <img src={institutionInfo.logo} alt="Logo" className="w-16 h-16 object-contain rounded" />
        ) : (
          <Building2 size={36} className="text-slate-400" />
        )}
      </div>
      <div className="flex-1 text-center px-4">
        <h1 className="text-xl font-black text-slate-900 tracking-tight leading-tight">
          {institutionInfo.nameBn}
        </h1>
        <p className="text-xs font-bold font-sans tracking-wide text-slate-700 uppercase">
          {institutionInfo.nameEn}
        </p>
        <p className="text-[11px] text-slate-600 mt-0.5">{institutionInfo.address}</p>
        <p className="text-[10px] text-slate-500 font-mono">{institutionInfo.emailWebsite}</p>
      </div>
      <div className="w-16 h-16 shrink-0 opacity-0" aria-hidden="true"></div>
    </div>
  );

  // জলছাপ সম্পূর্ণ নিষ্ক্রিয় (Zero watermark)
  const InstitutionWatermark = () => null;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex font-sans">
      {/* ডায়নামিক প্রিন্ট স্টাইল ইনজেকশন */}
      <style>
        {`
          @media print {
            @page {
              size: ${printConfig.paperSize} ${printConfig.orientation};
              margin: ${marginValues[printConfig.margin]};
            }
            body {
              background: #fff !important;
              color: #000 !important;
              font-size: 11pt;
            }
            aside, nav, .print\\:hidden, button, select, input {
              display: none !important;
            }
            .printable-wrapper {
              position: relative !important;
              background: transparent !important;
              border: none !important;
              box-shadow: none !important;
              padding: 0 !important;
              margin: 0 !important;
              width: 100% !important;
              page-break-inside: avoid;
            }
            .print-watermark {
              display: none !important;
              visibility: hidden !important;
            }
          }
        `}
      </style>

      {/* সাইডবার */}
      <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col print:hidden shrink-0">
        <div className="p-5 border-b border-slate-800">
          <h1 className="text-lg font-bold text-indigo-400">একাডেমিক ইআরপি</h1>
          <p className="text-xs text-slate-400">অফিশিয়াল লেটারহেড ও জলছাপ সিস্টেম</p>
        </div>
        <nav className="p-4 space-y-2 flex-1">
          {[
            { id: "students", label: "শিক্ষার্থী ডাটাবেজ ও প্রিন্ট", icon: Users },
            { id: "settings", label: "প্রতিষ্ঠান সেটিংস (হেডার/লোগো)", icon: Building2 }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setIsEditingStudent(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === item.id ? "bg-indigo-600 text-white" : "hover:bg-slate-800 text-slate-300"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* মূল কন্টেন্ট */}
      <main className="flex-1 p-6 overflow-y-auto">
        {/* সেটিংস ট্যাব: প্রতিষ্ঠানের নাম, ঠিকানা ও লোগো পরিবর্তন */}
        {activeTab === "settings" && (
          <InstitutionSettingsView onSaved={(updated) => setInstitutionInfo(updated)} />
        )}

        {/* কোর্স ভিত্তিক ভর্তি ও প্রিন্ট ফরম (Primary Admission Module) */}
        {(activeTab === "specialized_admission" || (activeTab === "admission" && !isEditingStudent)) && (
          <div className="max-w-7xl mx-auto">
            <StudentAdmissionForm />
          </div>
        )}

        {/* ভর্তি ফরম (শুধুমাত্র পূর্বে সংরক্ষিত শিক্ষার্থী এডিটের সময় প্রয়োজন হলে) */}
        {activeTab === "admission" && isEditingStudent && (
          <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {isEditingStudent ? `তথ্য সংশোধন: ${formData.nameBn} (${formData.id})` : "শিক্ষার্থী ভর্তি ফরম"}
                </h2>
                <p className="text-xs text-slate-500">বাংলা ও ইংরেজিতে তথ্য এন্ট্রি বা এডিট করুন</p>
              </div>
              {isEditingStudent && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingStudent(false);
                    setFormData(blankFormState);
                    setActiveTab("students");
                  }}
                  className="flex items-center gap-1 text-xs text-rose-600 bg-rose-50 px-3 py-1.5 rounded cursor-pointer hover:bg-rose-100 transition"
                >
                  <XCircle size={14} /> বাতিল
                </button>
              )}
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">১. ইনস্টিটিউট রেকর্ড</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">শিক্ষার্থী আইডি</label>
                    <input type="text" readOnly value={isEditingStudent ? formData.id : generatedId} className="w-full bg-slate-200/60 border border-slate-300 px-3 py-1.5 rounded text-xs font-mono font-bold" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">ভর্তির তারিখ</label>
                    <input type="date" required value={formData.admissionDate} onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">ব্যাচ নং</label>
                    <input type="text" required value={formData.batch} onChange={(e) => setFormData({ ...formData, batch: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">শিক্ষাবর্ষ</label>
                    <input type="text" required value={formData.session} onChange={(e) => setFormData({ ...formData, session: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">কোর্সের নাম</label>
                    <input type="text" required value={formData.courseName} onChange={(e) => setFormData({ ...formData, courseName: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">বর্তমান সেমিস্টার</label>
                    <select value={formData.currentSemester} onChange={(e) => setFormData({ ...formData, currentSemester: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs bg-white">
                      {availableSemesters.map((s, idx) => (
                        <option key={idx} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* ব্যক্তিগত তথ্য */}
              <div className="border border-slate-200 p-4 rounded-lg space-y-4">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">২. ব্যক্তিগত বিবরণ ও জন্ম তারিখ</span>
                <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div className="w-16 h-16 border-2 border-dashed border-slate-300 rounded overflow-hidden flex items-center justify-center bg-white shrink-0">
                    {formData.photo ? <img src={formData.photo} alt="Student" className="w-full h-full object-cover" /> : <Camera className="text-slate-400" size={20} />}
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1">ছবি আপলোড বা পরিবর্তন করুন</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-xs text-slate-500" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">শিক্ষার্থীর নাম (বাংলায়)</label>
                    <input type="text" required value={formData.nameBn} onChange={(e) => setFormData({ ...formData, nameBn: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Student's Name (English Block)</label>
                    <input type="text" required value={formData.nameEn} onChange={(e) => setFormData({ ...formData, nameEn: e.target.value.toUpperCase() })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs uppercase" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">পিতার নাম (বাংলায়)</label>
                    <input type="text" required value={formData.fatherNameBn} onChange={(e) => setFormData({ ...formData, fatherNameBn: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Father's Name (English)</label>
                    <input type="text" required value={formData.fatherNameEn} onChange={(e) => setFormData({ ...formData, fatherNameEn: e.target.value.toUpperCase() })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs uppercase" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">মাতার নাম (বাংলায়)</label>
                    <input type="text" required value={formData.motherNameBn} onChange={(e) => setFormData({ ...formData, motherNameBn: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Mother's Name (English)</label>
                    <input type="text" required value={formData.motherNameEn} onChange={(e) => setFormData({ ...formData, motherNameEn: e.target.value.toUpperCase() })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs uppercase" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-indigo-700 mb-1 flex items-center gap-1">
                      <Calendar size={13} /> জন্ম তারিখ *
                    </label>
                    <input type="date" required value={formData.dob} onChange={(e) => setFormData({ ...formData, dob: e.target.value })} className="w-full border-2 border-indigo-200 focus:border-indigo-500 bg-indigo-50/20 px-3 py-1.5 rounded text-xs font-semibold" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">শিক্ষার্থীর এনআইডি</label>
                    <input type="text" required value={formData.studentNid} onChange={(e) => setFormData({ ...formData, studentNid: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">পিতার এনআইডি</label>
                    <input type="text" required value={formData.fatherNid} onChange={(e) => setFormData({ ...formData, fatherNid: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">শিক্ষার্থীর মোবাইল</label>
                    <input type="tel" required value={formData.studentPhone} onChange={(e) => setFormData({ ...formData, studentPhone: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">অভিভাবকের মোবাইল</label>
                    <input type="tel" required value={formData.guardianPhone} onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">জাতীয়তা</label>
                    <input type="text" value={formData.nationality} onChange={(e) => setFormData({ ...formData, nationality: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">ধর্ম</label>
                    <select value={formData.religion} onChange={(e) => setFormData({ ...formData, religion: e.target.value })} className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs bg-white">
                      <option>ইসলাম</option>
                      <option>হিন্দু</option>
                      <option>বৌদ্ধ</option>
                      <option>খ্রিষ্টান</option>
                      <option>অন্যান্য</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ঠিকানা (ক্যাসকেডিং ড্রপডাউন: বিভাগ -> জেলা -> উপজেলা/থানা) */}
              <div className="border border-slate-200 p-4 rounded-lg space-y-4">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">৩. ঠিকানার বিবরণ</span>
                <div className="space-y-4">
                  <CascadingAddressSelector
                    label="বর্তমান ঠিকানা (Present Address)"
                    value={formData.presentAddress}
                    onChange={(val) => setFormData((prev) => ({ ...prev, presentAddress: val }))}
                    required
                  />

                  <CascadingAddressSelector
                    label="স্থায়ী ঠিকানা (Permanent Address)"
                    value={formData.permanentAddress}
                    onChange={(val) => setFormData((prev) => ({ ...prev, permanentAddress: val }))}
                    isPermanent
                    onCopyFromPresent={copyPresentAddress}
                    copyButtonText="বর্তমান ঠিকানার অনুরূপ"
                    required
                  />
                </div>
              </div>

              {/* শিক্ষাগত যোগ্যতা */}
              <div className="border border-slate-200 p-4 rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">৪. শিক্ষাগত যোগ্যতা</span>
                  <button type="button" onClick={handleAddQualification} className="text-xs text-indigo-600 font-semibold flex items-center gap-1 cursor-pointer">
                    <PlusCircle size={14} /> নতুন সারি
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-slate-200">
                    <thead className="bg-slate-50 border-b">
                      <tr>
                        <th className="p-2 border-r">পরীক্ষার নাম</th>
                        <th className="p-2 border-r">স্কুল/কলেজ</th>
                        <th className="p-2 border-r">বোর্ড</th>
                        <th className="p-2 border-r">পাশের সন</th>
                        <th className="p-2 border-r">প্রাপ্ত গ্রেড</th>
                        <th className="p-2 text-center">মুছুন</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.qualifications.map((q, idx) => (
                        <tr key={idx} className="border-b">
                          <td className="p-1 border-r"><input type="text" value={q.exam} onChange={(e) => handleQualificationChange(idx, "exam", e.target.value)} className="w-full p-1 text-xs" /></td>
                          <td className="p-1 border-r"><input type="text" value={q.institute} onChange={(e) => handleQualificationChange(idx, "institute", e.target.value)} className="w-full p-1 text-xs" required /></td>
                          <td className="p-1 border-r"><input type="text" value={q.board} onChange={(e) => handleQualificationChange(idx, "board", e.target.value)} className="w-full p-1 text-xs" /></td>
                          <td className="p-1 border-r"><input type="text" value={q.passingYear} onChange={(e) => handleQualificationChange(idx, "passingYear", e.target.value)} className="w-full p-1 text-xs" /></td>
                          <td className="p-1 border-r"><input type="text" value={q.gpa} onChange={(e) => handleQualificationChange(idx, "gpa", e.target.value)} className="w-full p-1 text-xs font-mono" required /></td>
                          <td className="p-1 text-center">
                            {formData.qualifications.length > 1 && (
                              <button type="button" onClick={() => handleRemoveQualification(idx)} className="text-rose-500 cursor-pointer p-1">
                                <Trash2 size={14} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg text-sm transition cursor-pointer">
                {isEditingStudent ? "তথ্য আপডেট করুন" : "শিক্ষার্থী ভর্তি নিশ্চিত করুন"}
              </button>
            </form>
          </div>
        )}

        {/* শিক্ষার্থী তালিকা */}
        {activeTab === "students" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-800">শিক্ষার্থী ডাটাবেজ</h2>
                <p className="text-xs text-slate-400">তথ্য এডিট, ভিউ, প্রিন্ট বা ডিলিট নিয়ন্ত্রণ</p>
              </div>
              <button
                onClick={() => {
                  setFormData(blankFormState);
                  setIsEditingStudent(false);
                  setActiveTab("specialized_admission");
                }}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition"
              >
                <PlusCircle size={15} /> নতুন শিক্ষার্থী ভর্তি
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 uppercase font-bold text-slate-500">
                    <tr>
                      <th className="p-3">শিক্ষার্থীর নাম</th>
                      <th className="p-3">আইডি ও কোর্স</th>
                      <th className="p-3">জন্ম তারিখ</th>
                      <th className="p-3">মোবাইল</th>
                      <th className="p-3">মোট পেইড</th>
                      <th className="p-3 text-center">নিয়ন্ত্রণ (Actions)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((student) => {
                      const totalPaid = student.payments.reduce((acc, p) => acc + p.amount, 0);
                      return (
                        <tr key={student.id} className="hover:bg-slate-50/80">
                          <td className="p-3 flex items-center gap-3">
                            <img
                              src={student.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"}
                              className="w-9 h-9 rounded-full object-cover border"
                              alt=""
                            />
                            <div>
                              <p className="font-bold text-slate-800">{student.nameBn}</p>
                              <span className="text-[11px] text-slate-400 font-sans">{student.nameEn}</span>
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="font-mono font-bold text-indigo-600">{student.id}</span>
                            <p className="text-[11px] text-slate-400">{student.batch} • {student.currentSemester}</p>
                          </td>
                          <td className="p-3 font-mono text-slate-700">{student.dob || "রেকর্ড নেই"}</td>
                          <td className="p-3 font-mono">{student.studentPhone}</td>
                          <td className="p-3 font-bold text-emerald-600">৳{totalPaid}</td>
                          <td className="p-3">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                title="প্রশংসাপত্র প্রিন্ট ও এডিট"
                                onClick={() => {
                                  setSelectedStudent(student);
                                  setViewMode("testimonial");
                                }}
                                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded cursor-pointer transition border border-indigo-200"
                              >
                                <FileText size={13} />
                                প্রশংসাপত্র লিখুন/প্রিন্ট
                              </button>
                              <button
                                title="প্রোফাইল ও ফরম প্রিন্ট"
                                onClick={() => {
                                  setSelectedStudent(student);
                                  setViewMode("profile");
                                }}
                                className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded cursor-pointer"
                              >
                                <Printer size={15} />
                              </button>
                              <button
                                title="তথ্য পরিবর্তন করুন"
                                onClick={() => handleStartEditStudent(student)}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                              >
                                <Edit3 size={15} />
                              </button>
                              <button
                                title="ডাটা মুছুন"
                                onClick={() => handleDeleteStudent(student.id)}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ফি কালেকশন */}
        {activeTab === "fees" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-md font-bold text-slate-800 pb-2 border-b">
                {isEditingPayment ? "ফি সংশোধনের ফরম" : "ফি আদায় ফরম"}
              </h3>
              <form onSubmit={handleSaveFee} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">শিক্ষার্থী নির্বাচন</label>
                  <select
                    value={feeCollection.studentId}
                    onChange={(e) => setFeeCollection({ ...feeCollection, studentId: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 rounded text-xs bg-white"
                    required
                  >
                    <option value="">শিক্ষার্থী পছন্দ করুন</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>{s.nameBn} ({s.id}) - {s.batch}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">আদায়ের খাত</label>
                  <select
                    value={feeCollection.category}
                    onChange={(e) => setFeeCollection({ ...feeCollection, category: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 rounded text-xs bg-white"
                  >
                    {feeCategories.map((c, i) => (
                      <option key={i} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">সেমিস্টার</label>
                  <select
                    value={feeCollection.semester}
                    onChange={(e) => setFeeCollection({ ...feeCollection, semester: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 rounded text-xs bg-white"
                  >
                    {availableSemesters.map((sem, i) => (
                      <option key={i} value={sem}>{sem}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">টাকার পরিমাণ (৳)</label>
                  <input
                    type="number"
                    required
                    value={feeCollection.amount}
                    onChange={(e) => setFeeCollection({ ...feeCollection, amount: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 rounded text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">জমার তারিখ</label>
                  <input
                    type="date"
                    required
                    value={feeCollection.date}
                    onChange={(e) => setFeeCollection({ ...feeCollection, date: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 rounded text-xs"
                  />
                </div>

                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded text-xs transition cursor-pointer">
                  {isEditingPayment ? "আপডেট করুন" : "টাকা জমা ও রসিদ তৈরি"}
                </button>
              </form>
            </div>

            <div className="col-span-1 lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-md font-bold text-slate-800 pb-2 border-b">লেনদেনের হিস্ট্রি</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b uppercase font-semibold text-slate-500">
                    <tr>
                      <th className="p-2.5">ভাউচার</th>
                      <th className="p-2.5">শিক্ষার্থী</th>
                      <th className="p-2.5">খাত</th>
                      <th className="p-2.5">পরিমাণ</th>
                      <th className="p-2.5 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((s) =>
                      s.payments.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="p-2.5 font-mono text-slate-500">{p.id}</td>
                          <td className="p-2.5 font-semibold text-slate-800">{s.nameBn}</td>
                          <td className="p-2.5">{p.category} ({p.semester})</td>
                          <td className="p-2.5 font-bold text-emerald-600">৳{p.amount}</td>
                          <td className="p-2.5 text-center">
                            <button onClick={() => handlePrintReceipt(s, p)} className="p-1 text-indigo-600 hover:bg-slate-100 rounded cursor-pointer">
                              <Receipt size={15} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* প্রিন্ট ও মডাল ভিউয়ার (হেডার ও ওয়াটারমার্ক সহ) */}
        {selectedStudent && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200 print:hidden">
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode("profile")}
                    className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                      viewMode === "profile" ? "bg-indigo-600 text-white" : "bg-slate-100"
                    }`}
                  >
                    ভর্তি ফরম ও প্রোফাইল
                  </button>
                  <button
                    onClick={() => setViewMode("testimonial")}
                    className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                      viewMode === "testimonial" ? "bg-indigo-600 text-white" : "bg-slate-100"
                    }`}
                  >
                    প্রশংসাপত্র
                  </button>
                </div>
                <button
                  onClick={() => {
                    setSelectedStudent(null);
                    setActiveReceipt(null);
                  }}
                  className="text-slate-400 hover:text-slate-600 font-bold px-2 text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="mb-4">
                <PrintConfigBar />
              </div>

              {/* প্রোফাইল ও ভর্তি ফরম ভিউ */}
              {viewMode === "profile" && (
                <div className="printable-wrapper relative p-6 border border-slate-300 rounded-lg text-xs">
                  <InstitutionWatermark />
                  <InstitutionHeader />

                  <div className="relative z-10 space-y-4">
                    <div className="text-center font-bold text-sm uppercase underline">শিক্ষার্থী ভর্তি বিবরণী</div>
                    <div className="flex items-center justify-between border-b pb-3">
                      <div className="flex items-center gap-4">
                        <img
                          src={selectedStudent.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"}
                          className="w-16 h-16 rounded border object-cover"
                          alt=""
                        />
                        <div>
                          <h2 className="text-base font-bold text-slate-900">{selectedStudent.nameBn}</h2>
                          <p className="text-xs font-mono uppercase text-slate-500">{selectedStudent.nameEn}</p>
                          <p className="text-xs text-indigo-700 font-semibold">আইডি: {selectedStudent.id}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p><strong>কোর্স:</strong> {selectedStudent.courseName}</p>
                        <p><strong>ব্যাচ:</strong> {selectedStudent.batch} | <strong>সেশন:</strong> {selectedStudent.session}</p>
                        <p><strong>ভর্তির তারিখ:</strong> {selectedStudent.admissionDate}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="border border-slate-200 p-2.5 rounded space-y-1 bg-white/80">
                        <h4 className="font-bold text-slate-800 border-b pb-1">ব্যক্তিগত ও পারিবারিক তথ্য</h4>
                        <p><strong>জন্ম তারিখ:</strong> {selectedStudent.dob || "রেকর্ড নেই"}</p>
                        <p><strong>পিতার নাম:</strong> {selectedStudent.fatherNameBn}</p>
                        <p><strong>মাতার নাম:</strong> {selectedStudent.motherNameBn}</p>
                        <p><strong>শিক্ষার্থীর এনআইডি:</strong> {selectedStudent.studentNid}</p>
                        <p><strong>পিতার এনআইডি:</strong> {selectedStudent.fatherNid}</p>
                        <p><strong>মোবাইল:</strong> {selectedStudent.studentPhone}</p>
                      </div>
                      <div className="border border-slate-200 p-2.5 rounded space-y-1 bg-white/80">
                        <h4 className="font-bold text-slate-800 border-b pb-1">ঠিকানা</h4>
                        <p><strong>বর্তমান:</strong> {selectedStudent.presentAddress.village}, {selectedStudent.presentAddress.upazila}, {selectedStudent.presentAddress.district}</p>
                        <p className="pt-2"><strong>স্থায়ী:</strong> {selectedStudent.permanentAddress.village}, {selectedStudent.permanentAddress.upazila}, {selectedStudent.permanentAddress.district}</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-800 mb-1">শিক্ষাগত যোগ্যতা</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border border-slate-300 text-xs bg-white/80">
                          <thead className="bg-slate-100 border-b">
                            <tr>
                              <th className="p-1.5 border-r">পরীক্ষার নাম</th>
                              <th className="p-1.5 border-r">প্রতিষ্ঠান</th>
                              <th className="p-1.5 border-r">বোর্ড</th>
                              <th className="p-1.5 border-r">পাশের সন</th>
                              <th className="p-1.5">প্রাপ্ত জিপিএ</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedStudent.qualifications.map((q, idx) => (
                              <tr key={idx} className="border-b">
                                <td className="p-1.5 border-r">{q.exam}</td>
                                <td className="p-1.5 border-r">{q.institute}</td>
                                <td className="p-1.5 border-r">{q.board}</td>
                                <td className="p-1.5 border-r">{q.passingYear}</td>
                                <td className="p-1.5 font-bold">{q.gpa}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="pt-8 flex justify-between text-[11px]">
                      <span className="border-t border-slate-400 pt-1 px-4">শিক্ষার্থীর স্বাক্ষর</span>
                      <span className="border-t border-slate-400 pt-1 px-4">অধ্যক্ষ / কর্তৃপক্ষের স্বাক্ষর ও সিল</span>
                    </div>
                  </div>
                </div>
              )}

              {/* মানি রিসিট ভিউ */}
              {viewMode === "receipt" && activeReceipt && (
                <div className="printable-wrapper relative p-6 border-2 border-dashed border-slate-300 rounded-xl font-mono text-xs">
                  <InstitutionWatermark />
                  <InstitutionHeader />

                  <div className="relative z-10">
                    <div className="text-center font-bold text-sm underline mb-4">মানি রিসিট / অর্থ আদায়ের অফিস কপি</div>
                    <div className="flex justify-between mb-4">
                      <div>
                        <p>রশিদ নং: <strong>{activeReceipt.id}</strong></p>
                        <p>শিক্ষার্থীর নাম: <strong>{selectedStudent.nameBn}</strong></p>
                        <p>আইডি: <strong>{selectedStudent.id}</strong></p>
                      </div>
                      <div className="text-right">
                        <p>তারিখ: <strong>{activeReceipt.date}</strong></p>
                        <p>ব্যাচ: <strong>{selectedStudent.batch}</strong></p>
                        <p>সেমিস্টার: <strong>{activeReceipt.semester}</strong></p>
                      </div>
                    </div>
                    <table className="w-full text-left border mb-4 bg-white/80">
                      <thead className="bg-slate-100 border-b">
                        <tr>
                          <th className="p-2">আদায়ের খাত</th>
                          <th className="p-2 text-right">টাকার পরিমাণ</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="p-2">{activeReceipt.category}</td>
                          <td className="p-2 text-right font-bold">৳{activeReceipt.amount}</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="flex justify-between items-end pt-8">
                      <span>আদায়কারীর স্বাক্ষর</span>
                      <span>হিসাবরক্ষকের স্বাক্ষর ও সিল</span>
                    </div>
                  </div>
                </div>
              )}

              {/* প্রশংসাপত্র ভিউ ও লাইভ এডিটর */}
              {viewMode === "testimonial" && (
                <div className="space-y-6">
                  {/* অ্যাডমিন এডিটর কন্ট্রোল (প্রিন্টের সময় হাইড থাকবে) */}
                  <div className="bg-slate-50 border border-indigo-100 p-4 rounded-xl space-y-3 print:hidden shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                      <div className="flex items-center gap-2">
                        <FileText className="text-indigo-600" size={18} />
                        <span className="font-bold text-slate-800 text-xs sm:text-sm">
                          প্রশংসাপত্র এডিটর (স্মারক, তারিখ ও লেখার বিবরণ পরিবর্তন করুন)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomTestimonialText(defaultTestimonialTemplate)}
                        className="flex items-center gap-1 text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold bg-white px-2.5 py-1 rounded border border-indigo-200 hover:border-indigo-300 transition cursor-pointer"
                      >
                        <RotateCcw size={12} />
                        ডিফল্ট ফরম্যাট আনুন
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">স্মারক নম্বর</label>
                        <input
                          type="text"
                          value={testimonialMemoNo}
                          onChange={(e) => setTestimonialMemoNo(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded px-3 py-1.5 text-xs font-mono focus:ring-1 focus:ring-indigo-500 outline-hidden"
                          placeholder="স্মারক নম্বর লিখুন"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">প্রদানের তারিখ</label>
                        <input
                          type="date"
                          value={testimonialIssueDate}
                          onChange={(e) => setTestimonialIssueDate(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500 outline-hidden"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        প্রশংসাপত্রের বিবরণী টেক্সট (যে কোনো তথ্য পরিবর্তন করতে পারেন)
                      </label>
                      <textarea
                        rows={6}
                        value={customTestimonialText}
                        onChange={(e) => setCustomTestimonialText(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-3 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-hidden leading-relaxed font-sans"
                        placeholder="প্রশংসাপত্রের বডি টেক্সট লিখুন..."
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500 pt-1">
                      <span className="font-semibold text-slate-700">উপলব্ধ অটো-ট্যাগ:</span>
                      {["{নাম}", "{ইংরেজি_নাম}", "{পিতার_নাম}", "{মাতার_নাম}", "{জন্ম_তারিখ}", "{আইডি}", "{কোর্স}", "{ব্যাচ}", "{সেশন}", "{গ্রাম}", "{ডাকঘর}", "{উপজেলা}", "{জেলা}", "{মোবাইল}"].map((tag) => (
                        <code key={tag} className="bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                          {tag}
                        </code>
                      ))}
                    </div>
                  </div>

                  {/* প্রিন্ট উপযোগী অফিশিয়াল প্রশংসাপত্র লেআউট */}
                  <div className="printable-wrapper relative p-8 sm:p-12 border-4 border-double border-slate-400 rounded-2xl bg-white shadow-sm font-serif">
                    <InstitutionWatermark />
                    <InstitutionHeader />

                    <div className="relative z-10 mt-6 space-y-6">
                      <div className="text-center space-y-1">
                        <span className="inline-block px-6 py-1 border-b-2 border-slate-800 text-lg sm:text-2xl font-bold uppercase tracking-widest text-slate-900">
                          প্রশংসাপত্র / TESTIMONIAL
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-xs text-slate-600 font-sans border-b border-slate-200 pb-2">
                        <span><strong>স্মারক নং:</strong> {testimonialMemoNo}</span>
                        <span><strong>তারিখ:</strong> {testimonialIssueDate}</span>
                      </div>

                      <div className="text-sm sm:text-base leading-loose text-slate-900 text-justify font-serif whitespace-pre-line px-2 sm:px-4 py-2">
                        {generateTestimonialContent(customTestimonialText, selectedStudent)}
                      </div>

                      <div className="pt-16 sm:pt-20 flex justify-between items-end text-xs font-sans">
                        <div className="text-center">
                          <div className="border-t border-slate-700 pt-1.5 px-6 font-semibold text-slate-700">
                            শিক্ষার্থীর স্বাক্ষর
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="border-t border-slate-700 pt-1.5 px-6 font-bold text-slate-900">
                            অধ্যক্ষ / কর্তৃপক্ষের স্বাক্ষর ও সিল
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
