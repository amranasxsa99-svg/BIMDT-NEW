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
  Boxes
} from "lucide-react";
import StoreInventoryModule from "./StoreInventoryModule";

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
  dob: string; // শিক্ষার্থীর জন্ম তারিখ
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

export default function EnterpriseSchoolManagementApp() {
  const [activeTab, setActiveTab] = useState<"admission" | "students" | "fees" | "curriculum" | "accounts" | "store_inventory">("admission");

  // সেমিস্টার তালিকা
  const [availableSemesters] = useState<string[]>([
    "১ম সেমিস্টার", "২য় সেমিস্টার", "৩য় সেমিস্টার", "৪র্থ সেমিস্টার",
    "৫ম সেমিস্টার", "৬ষ্ঠ সেমিস্টার", "৭ম সেমিস্টার", "৮ম সেমিস্টার"
  ]);

  // আয়ের খাতসমূহ
  const [feeCategories] = useState<string[]>([
    "ভর্তির ফরম", "ভর্তির ফি", "রেজিষ্ট্রেশন ফি", "ভেরিফিকেশন ফি",
    "মাসিক বেতন", "উন্নয়ন ফি", "হোস্টেল ফি", "প্রেক্টিকেল ফি",
    "জরিমানা ফি", "আইডি কার্ড ফি", "ইন্টার্নশীপ ফি", "অন্যান্য ফি"
  ]);

  // ৪ বছরের একাডেমিক কারিকুলাম ও বইয়ের তালিকা
  const [curriculum, setCurriculum] = useState<CurriculumSubject[]>([
    { id: "SUB-101", year: "১ম বর্ষ", semester: "১ম সেমিস্টার", code: "66611", title: "কম্পিউটার অ্যাপ্লিকেশন", credit: 3, type: "বাধ্যতামূলক" },
    { id: "SUB-102", year: "১ম বর্ষ", semester: "২য় সেমিস্টার", code: "66621", title: "ডাটা স্ট্রাকচার অ্যান্ড অ্যালগরিদম", credit: 4, type: "বাধ্যতামূলক" },
    { id: "SUB-201", year: "২য় বর্ষ", semester: "৩য় সেমিস্টার", code: "66631", title: "অবজেক্ট ওরিয়েন্টেড প্রোগ্রামিং", credit: 3, type: "বাধ্যতামূলক" },
    { id: "SUB-301", year: "৩য় বর্ষ", semester: "৫ম সেমিস্টার", code: "66651", title: "ডাটাবেজ ম্যানেজমেন্ট সিস্টেম", credit: 4, type: "বাধ্যতামূলক" },
    { id: "SUB-401", year: "৪র্থ বর্ষ", semester: "৭ম সেমিস্টার", code: "66671", title: "সাইবার সিকিউরিটি", credit: 3, type: "ঐচ্ছিক / অতিরিক্ত" }
  ]);

  const initialSubjectState: CurriculumSubject = { id: "", year: "১ম বর্ষ", semester: "১ম সেমিস্টার", code: "", title: "", credit: 3, type: "বাধ্যতামূলক" };
  const [subjectForm, setSubjectForm] = useState<CurriculumSubject>(initialSubjectState);
  const [isEditingSubject, setIsEditingSubject] = useState(false);
  const [selectedYearFilter, setSelectedYearFilter] = useState("সকল বর্ষ");

  // অটো-জেনারেটেড আইডি
  const [generatedId, setGeneratedId] = useState("");

  // প্রাথমিক ফর্ম অবজেক্ট (জন্ম তারিখ `dob` ফিল্ডসহ)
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
    dob: "", // শিক্ষার্থীর জন্ম তারিখ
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

  // রেজিস্টার্ড শিক্ষার্থী ডাটা
  const [students, setStudents] = useState<StudentRecord[]>([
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
  ]);

  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [viewMode, setViewMode] = useState<"profile" | "testimonial" | "receipt">("profile");
  const [activeReceipt, setActiveReceipt] = useState<PaymentRecord | null>(null);

  // ফি কালেকশন ও এডিট স্টেট
  const [feeCollection, setFeeCollection] = useState({
    trxId: "",
    studentId: "",
    category: "মাসিক বেতন",
    amount: "",
    semester: "১ম সেমিস্টার",
    date: new Date().toISOString().split("T")[0]
  });
  const [isEditingPayment, setIsEditingPayment] = useState(false);

  // হিসাব ফিল্টার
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

  // ঠিকানা হ্যান্ডলার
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

  // শিক্ষাগত যোগ্যতা হ্যান্ডলার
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

  // শিক্ষার্থী সেভ/আপডেট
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

  // ফি গ্রহণ ও আপডেট
  const handleSaveFee = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(feeCollection.amount);
    if (!feeCollection.studentId || amt <= 0) {
      alert("সঠিক শিক্ষার্থী ও টাকার পরিমাণ দিন");
      return;
    }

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
      alert("লেনদেনের তথ্য আপডেট হয়েছে!");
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
      alert("ফি সফলভাবে গ্রহণ করা হয়েছে!");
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

  const handleDeletePayment = (studentId: string, trxId: string) => {
    if (window.confirm("আপনি কি এই ভাউচার রেকর্ডটি মুছে ফেলতে চান?")) {
      setStudents(
        students.map((s) => {
          if (s.id === studentId) {
            return { ...s, payments: s.payments.filter((p) => p.id !== trxId) };
          }
          return s;
        })
      );
    }
  };

  const handleStartEditPayment = (studentId: string, payment: PaymentRecord) => {
    setFeeCollection({
      trxId: payment.id,
      studentId: studentId,
      category: payment.category,
      amount: payment.amount.toString(),
      semester: payment.semester,
      date: payment.date
    });
    setIsEditingPayment(true);
    setActiveTab("fees");
  };

  const handlePrintReceipt = (student: StudentRecord, payment: PaymentRecord) => {
    setSelectedStudent(student);
    setActiveReceipt(payment);
    setViewMode("receipt");
  };

  // কারিকুলাম ফাংশনালিটি
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.code || !subjectForm.title) return alert("কোড ও নাম দিন");

    if (isEditingSubject) {
      setCurriculum(curriculum.map((sub) => (sub.id === subjectForm.id ? { ...subjectForm } : sub)));
      setIsEditingSubject(false);
    } else {
      setCurriculum([...curriculum, { ...subjectForm, id: `SUB-${Date.now().toString().slice(-4)}` }]);
    }
    setSubjectForm(initialSubjectState);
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

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex font-sans">
      {/* সাইডবার */}
      <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col print:hidden shrink-0">
        <div className="p-5 border-b border-slate-800">
          <h1 className="text-lg font-bold text-indigo-400">একাডেমিক ইআরপি</h1>
          <p className="text-xs text-slate-400">ভর্তি ও শিক্ষা ব্যবস্থাপনা</p>
        </div>
        <nav className="p-4 space-y-2 flex-1">
          {[
            { id: "admission", label: isEditingStudent ? "তথ্য সম্পাদন (Edit)" : "নতুন ভর্তি ফরম", icon: UserPlus },
            { id: "students", label: "শিক্ষার্থী ডাটাবেজ", icon: Users },
            { id: "curriculum", label: "কারিকুলাম ও বইয়ের তালিকা", icon: BookOpen },
            { id: "accounts", label: "আদায়ের অডিট রিপোর্ট", icon: TrendingUp },
            { id: "store_inventory", label: "স্টোর ও ইনভেনটরি", icon: Boxes }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  if (item.id !== "admission") setIsEditingStudent(false);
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
        {/* মডিউল ১: নতুন ভর্তি ফরম (জন্ম তারিখ সংযুক্ত) */}
        {activeTab === "admission" && (
          <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {isEditingStudent ? `তথ্য সংশোধন: ${formData.nameBn} (${formData.id})` : "শিক্ষার্থী ভর্তি ফরম"}
                </h2>
                <p className="text-xs text-slate-500">শিক্ষার্থীর জন্ম তারিখ ও যাবতীয় তথ্য সতর্কতার সাথে পূরণ করুন</p>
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
              {/* সেকশন ১: অফিসিয়াল তথ্য */}
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">১. ইনস্টিটিউট রেকর্ড</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">শিক্ষার্থী আইডি</label>
                    <input
                      type="text"
                      readOnly
                      value={isEditingStudent ? formData.id : generatedId}
                      className="w-full bg-slate-200/60 border border-slate-300 px-3 py-1.5 rounded text-xs font-mono font-bold text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">ভর্তির তারিখ</label>
                    <input
                      type="date"
                      required
                      value={formData.admissionDate}
                      onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">ব্যাচ নং</label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: ১৬তম"
                      value={formData.batch}
                      onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  {/* ভর্তি ফরম / শিক্ষার্থী সম্পাদনায় শিক্ষাবর্ষের ম্যানুয়াল ইনপুট বক্স */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      শিক্ষাবর্ষ / সেশন (Session) *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="যেমন: 2025-2026 বা 2026-2027"
                        value={formData.session}
                        onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 outline-none transition shadow-sm"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400">যে কোনো অতীত বা ভবিষ্যৎ সেশন টাইপ করা যাবে</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">কোর্সের নাম</label>
                    <input
                      type="text"
                      required
                      value={formData.courseName}
                      onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">বর্তমান সেমিস্টার</label>
                    <select
                      value={formData.currentSemester}
                      onChange={(e) => setFormData({ ...formData, currentSemester: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs bg-white"
                    >
                      {availableSemesters.map((s, idx) => (
                        <option key={idx} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* সেকশন ২: ব্যক্তিগত তথ্য ও জন্ম তারিখ */}
              <div className="border border-slate-200 p-4 rounded-lg space-y-4">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">২. ব্যক্তিগত বিবরণ ও জন্ম তারিখ</span>
                
                {/* ছবি আপলোড */}
                <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div className="w-16 h-16 border-2 border-dashed border-slate-300 rounded overflow-hidden flex items-center justify-center bg-white shrink-0">
                    {formData.photo ? (
                      <img src={formData.photo} alt="Student" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="text-slate-400" size={20} />
                    )}
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1">ছবি আপলোড বা পরিবর্তন করুন</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-xs text-slate-500" />
                  </div>
                </div>

                {/* শিক্ষার্থীর নাম */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">শিক্ষার্থীর নাম (বাংলায়)</label>
                    <input
                      type="text"
                      required
                      placeholder="বাংলায় নাম"
                      value={formData.nameBn}
                      onChange={(e) => setFormData({ ...formData, nameBn: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Student's Name (English Block)</label>
                    <input
                      type="text"
                      required
                      placeholder="NAME IN CAPITAL"
                      value={formData.nameEn}
                      onChange={(e) => setFormData({ ...formData, nameEn: e.target.value.toUpperCase() })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs uppercase"
                    />
                  </div>
                </div>

                {/* পিতার নাম */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">পিতার নাম (বাংলায়)</label>
                    <input
                      type="text"
                      required
                      value={formData.fatherNameBn}
                      onChange={(e) => setFormData({ ...formData, fatherNameBn: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Father's Name (English)</label>
                    <input
                      type="text"
                      required
                      value={formData.fatherNameEn}
                      onChange={(e) => setFormData({ ...formData, fatherNameEn: e.target.value.toUpperCase() })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs uppercase"
                    />
                  </div>
                </div>

                {/* মাতার নাম */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">মাতার নাম (বাংলায়)</label>
                    <input
                      type="text"
                      required
                      value={formData.motherNameBn}
                      onChange={(e) => setFormData({ ...formData, motherNameBn: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Mother's Name (English)</label>
                    <input
                      type="text"
                      required
                      value={formData.motherNameEn}
                      onChange={(e) => setFormData({ ...formData, motherNameEn: e.target.value.toUpperCase() })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs uppercase"
                    />
                  </div>
                </div>

                {/* জন্ম তারিখ ও এনআইডি গ্রিড */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-indigo-700 mb-1 flex items-center gap-1">
                      <Calendar size={13} /> শিক্ষার্থীর জন্ম তারিখ *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.dob}
                      onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                      className="w-full border-2 border-indigo-200 focus:border-indigo-500 bg-indigo-50/20 px-3 py-1.5 rounded text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">শিক্ষার্থীর এনআইডি/জন্মনিবন্ধন</label>
                    <input
                      type="text"
                      required
                      placeholder="NID / BRN নম্বর"
                      value={formData.studentNid}
                      onChange={(e) => setFormData({ ...formData, studentNid: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">পিতার এনআইডি নম্বর</label>
                    <input
                      type="text"
                      required
                      placeholder="পিতার এনআইডি"
                      value={formData.fatherNid}
                      onChange={(e) => setFormData({ ...formData, fatherNid: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                </div>

                {/* মোবাইল নম্বর ও জাতীয়তা */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">শিক্ষার্থীর মোবাইল</label>
                    <input
                      type="tel"
                      required
                      placeholder="017xxxxxxxx"
                      value={formData.studentPhone}
                      onChange={(e) => setFormData({ ...formData, studentPhone: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">অভিভাবকের মোবাইল</label>
                    <input
                      type="tel"
                      required
                      placeholder="018xxxxxxxx"
                      value={formData.guardianPhone}
                      onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">জাতীয়তা</label>
                    <input
                      type="text"
                      value={formData.nationality}
                      onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">ধর্ম</label>
                    <select
                      value={formData.religion}
                      onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-1.5 rounded text-xs bg-white"
                    >
                      <option>ইসলাম</option>
                      <option>হিন্দু</option>
                      <option>বৌদ্ধ</option>
                      <option>খ্রিষ্টান</option>
                      <option>অন্যান্য</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* সেকশন ৩: ঠিকানা */}
              <div className="border border-slate-200 p-4 rounded-lg space-y-4">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">৩. ঠিকানার বিবরণ</span>
                <div>
                  <h4 className="text-[11px] font-bold text-slate-700 mb-2">বর্তমান ঠিকানা:</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    <input
                      type="text"
                      placeholder="গ্রাম"
                      value={formData.presentAddress.village}
                      onChange={(e) => handleAddressChange("presentAddress", "village", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs"
                      required
                    />
                    <input
                      type="text"
                      placeholder="ইউনিয়ন/ওয়ার্ড"
                      value={formData.presentAddress.unionWard}
                      onChange={(e) => handleAddressChange("presentAddress", "unionWard", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs"
                      required
                    />
                    <input
                      type="text"
                      placeholder="পোস্ট অফিস"
                      value={formData.presentAddress.postOffice}
                      onChange={(e) => handleAddressChange("presentAddress", "postOffice", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs"
                      required
                    />
                    <input
                      type="text"
                      placeholder="উপজেলা"
                      value={formData.presentAddress.upazila}
                      onChange={(e) => handleAddressChange("presentAddress", "upazila", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs"
                      required
                    />
                    <input
                      type="text"
                      placeholder="জেলা"
                      value={formData.presentAddress.district}
                      onChange={(e) => handleAddressChange("presentAddress", "district", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs col-span-2 sm:col-span-1"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[11px] font-bold text-slate-700">স্থায়ী ঠিকানা:</h4>
                    <button type="button" onClick={copyPresentAddress} className="text-[11px] text-indigo-600 font-semibold underline cursor-pointer">
                      বর্তমান ঠিকানার অনুরূপ
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    <input
                      type="text"
                      placeholder="গ্রাম"
                      value={formData.permanentAddress.village}
                      onChange={(e) => handleAddressChange("permanentAddress", "village", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs"
                      required
                    />
                    <input
                      type="text"
                      placeholder="ইউনিয়ন/ওয়ার্ড"
                      value={formData.permanentAddress.unionWard}
                      onChange={(e) => handleAddressChange("permanentAddress", "unionWard", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs"
                      required
                    />
                    <input
                      type="text"
                      placeholder="পোস্ট অফিস"
                      value={formData.permanentAddress.postOffice}
                      onChange={(e) => handleAddressChange("permanentAddress", "postOffice", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs"
                      required
                    />
                    <input
                      type="text"
                      placeholder="উপজেলা"
                      value={formData.permanentAddress.upazila}
                      onChange={(e) => handleAddressChange("permanentAddress", "upazila", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs"
                      required
                    />
                    <input
                      type="text"
                      placeholder="জেলা"
                      value={formData.permanentAddress.district}
                      onChange={(e) => handleAddressChange("permanentAddress", "district", e.target.value)}
                      className="border border-slate-300 px-2.5 py-1.5 rounded text-xs col-span-2 sm:col-span-1"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* সেকশন ৪: শিক্ষাগত যোগ্যতা */}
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
                          <td className="p-1 border-r">
                            <input
                              type="text"
                              value={q.exam}
                              onChange={(e) => handleQualificationChange(idx, "exam", e.target.value)}
                              className="w-full p-1 text-xs"
                            />
                          </td>
                          <td className="p-1 border-r">
                            <input
                              type="text"
                              value={q.institute}
                              onChange={(e) => handleQualificationChange(idx, "institute", e.target.value)}
                              className="w-full p-1 text-xs"
                              required
                            />
                          </td>
                          <td className="p-1 border-r">
                            <input
                              type="text"
                              value={q.board}
                              onChange={(e) => handleQualificationChange(idx, "board", e.target.value)}
                              className="w-full p-1 text-xs"
                            />
                          </td>
                          <td className="p-1 border-r">
                            <input
                              type="text"
                              value={q.passingYear}
                              onChange={(e) => handleQualificationChange(idx, "passingYear", e.target.value)}
                              className="w-full p-1 text-xs"
                            />
                          </td>
                          <td className="p-1 border-r">
                            <input
                              type="text"
                              value={q.gpa}
                              onChange={(e) => handleQualificationChange(idx, "gpa", e.target.value)}
                              className="w-full p-1 text-xs font-mono"
                              required
                            />
                          </td>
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

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg text-sm transition cursor-pointer"
              >
                {isEditingStudent ? "তথ্য আপডেট করুন" : "শিক্ষার্থী ভর্তি নিশ্চিত করুন"}
              </button>
            </form>
          </div>
        )}

        {/* মডিউল ২: শিক্ষার্থী ডাটাবেজ */}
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
                  setActiveTab("admission");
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
                          <td className="p-3 font-mono text-slate-700 font-medium">
                            {student.dob || "উল্লেখ নেই"}
                          </td>
                          <td className="p-3 font-mono">{student.studentPhone}</td>
                          <td className="p-3 font-bold text-emerald-600">৳{totalPaid}</td>
                          <td className="p-3">
                            <div className="flex items-center justify-center gap-2">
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

        {/* মডিউল ৩: ফি কালেকশন ও লেজার */}
        {activeTab === "fees" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-2 border-b">
                <h3 className="text-md font-bold text-slate-800">
                  {isEditingPayment ? "ফি সংশোধনের ফরম" : "ফি আদায় ফরম"}
                </h3>
                {isEditingPayment && (
                  <button
                    onClick={() => {
                      setIsEditingPayment(false);
                      setFeeCollection({ trxId: "", studentId: "", category: "মাসিক বেতন", amount: "", semester: "১ম সেমিস্টার", date: new Date().toISOString().split("T")[0] });
                    }}
                    className="text-xs text-rose-500 underline cursor-pointer"
                  >
                    বাতিল
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveFee} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">শিক্ষার্থী নির্বাচন</label>
                  <select
                    value={feeCollection.studentId}
                    disabled={isEditingPayment}
                    onChange={(e) => setFeeCollection({ ...feeCollection, studentId: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 rounded text-xs bg-white disabled:bg-slate-100"
                    required
                  >
                    <option value="">শিক্ষার্থী পছন্দ করুন</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameBn} ({s.id}) - {s.batch}
                      </option>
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

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded text-xs transition cursor-pointer"
                >
                  {isEditingPayment ? "আপডেট সংরক্ষণ করুন" : "টাকা জমা ও রসিদ তৈরি"}
                </button>
              </form>
            </div>

            <div className="col-span-1 lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-md font-bold text-slate-800 pb-2 border-b">লেনদেনের হিস্ট্রি</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 uppercase font-semibold text-slate-500">
                    <tr>
                      <th className="p-2.5">ভাউচার</th>
                      <th className="p-2.5">শিক্ষার্থী</th>
                      <th className="p-2.5">খাত ও সেমিস্টার</th>
                      <th className="p-2.5">পরিমাণ</th>
                      <th className="p-2.5 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((s) =>
                      s.payments.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="p-2.5 font-mono text-slate-500">{p.id}</td>
                          <td className="p-2.5">
                            <p className="font-semibold text-slate-800">{s.nameBn}</p>
                            <span className="text-[11px] text-slate-400 font-mono">{s.id}</span>
                          </td>
                          <td className="p-2.5">
                            {p.category} <span className="text-[11px] text-slate-400">({p.semester})</span>
                          </td>
                          <td className="p-2.5 font-bold text-emerald-600">৳{p.amount}</td>
                          <td className="p-2.5 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                title="রসিদ প্রিন্ট"
                                onClick={() => handlePrintReceipt(s, p)}
                                className="p-1 text-slate-600 hover:text-indigo-600 rounded cursor-pointer"
                              >
                                <Receipt size={14} />
                              </button>
                              <button
                                title="সংশোধন"
                                onClick={() => handleStartEditPayment(s.id, p)}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                title="মুছুন"
                                onClick={() => handleDeletePayment(s.id, p.id)}
                                className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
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

        {/* মডিউল ৪: কারিকুলাম ও বইয়ের তালিকা */}
        {activeTab === "curriculum" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <BookOpen className="text-indigo-600" /> ৪-বছরের কারিকুলাম ও বইয়ের তালিকা
                </h2>
                <p className="text-xs text-slate-400">১ম থেকে ৪র্থ বর্ষের সিলেবাস ও বই পরিচালনা করুন</p>
              </div>
              <button onClick={() => window.print()} className="flex items-center gap-1.5 bg-slate-800 hover:bg-black text-white px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition">
                <Printer size={15} /> কারিকুলাম প্রিন্ট
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b pb-2">
                  <BookmarkPlus size={16} className="text-indigo-600" /> নতুন বিষয় যুক্ত করুন
                </h3>
                <form onSubmit={handleSaveSubject} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">শিক্ষাবর্ষ</label>
                    <select
                      value={subjectForm.year}
                      onChange={(e) => setSubjectForm({ ...subjectForm, year: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 rounded text-xs bg-white"
                    >
                      <option value="১ম বর্ষ">১ম বর্ষ</option>
                      <option value="২য় বর্ষ">২য় বর্ষ</option>
                      <option value="৩য় বর্ষ">৩য় বর্ষ</option>
                      <option value="৪র্থ বর্ষ">৪র্থ বর্ষ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">সেমিস্টার</label>
                    <select
                      value={subjectForm.semester}
                      onChange={(e) => setSubjectForm({ ...subjectForm, semester: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 rounded text-xs bg-white"
                    >
                      {availableSemesters.map((sem, idx) => (
                        <option key={idx} value={sem}>{sem}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">বিষয় কোড</label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: 66611"
                      value={subjectForm.code}
                      onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 rounded text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">বই/বিষয়ের নাম</label>
                    <input
                      type="text"
                      required
                      placeholder="বিষয়ের নাম"
                      value={subjectForm.title}
                      onChange={(e) => setSubjectForm({ ...subjectForm, title: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 rounded text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">ক্রেডিট</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        required
                        value={subjectForm.credit}
                        onChange={(e) => setSubjectForm({ ...subjectForm, credit: Number(e.target.value) })}
                        className="w-full border border-slate-300 px-3 py-2 rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">ধরন</label>
                      <select
                        value={subjectForm.type}
                        onChange={(e) => setSubjectForm({ ...subjectForm, type: e.target.value })}
                        className="w-full border border-slate-300 px-3 py-2 rounded text-xs bg-white"
                      >
                        <option value="বাধ্যতামূলক">বাধ্যতামূলক</option>
                        <option value="ঐচ্ছিক / অতিরিক্ত">ঐচ্ছিক / অতিরিক্ত</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded text-xs cursor-pointer transition">
                    সংরক্ষণ করুন
                  </button>
                </form>
              </div>

              <div className="col-span-1 lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <h3 className="text-sm font-bold text-slate-800">অনুমোদিত বিষয়সমূহ</h3>
                  <select
                    value={selectedYearFilter}
                    onChange={(e) => setSelectedYearFilter(e.target.value)}
                    className="border border-slate-300 px-2 py-1 rounded text-xs bg-white"
                  >
                    <option value="সকল বর্ষ">সকল বর্ষ</option>
                    <option value="১ম বর্ষ">১ম বর্ষ</option>
                    <option value="২য় বর্ষ">২য় বর্ষ</option>
                    <option value="৩য় বর্ষ">৩য় বর্ষ</option>
                    <option value="৪র্থ বর্ষ">৪র্থ বর্ষ</option>
                  </select>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b uppercase font-semibold text-slate-500">
                      <tr>
                        <th className="p-2">কোড</th>
                        <th className="p-2">বিষয়ের নাম</th>
                        <th className="p-2">বর্ষ ও সেমিস্টার</th>
                        <th className="p-2">ক্রেডিট</th>
                        <th className="p-2">ধরন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {curriculum
                        .filter((c) => selectedYearFilter === "সকল বর্ষ" || c.year === selectedYearFilter)
                        .map((sub) => (
                          <tr key={sub.id} className="hover:bg-slate-50">
                            <td className="p-2 font-mono font-bold text-slate-700">{sub.code}</td>
                            <td className="p-2 font-medium text-slate-900">{sub.title}</td>
                            <td className="p-2">{sub.year} ({sub.semester})</td>
                            <td className="p-2 font-mono">{sub.credit}</td>
                            <td className="p-2">
                              <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-semibold">{sub.type}</span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* মডিউল ৫: অডিট রিপোর্ট */}
        {activeTab === "accounts" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">আদায়ের হিসাব ও অডিট</h2>
                  <p className="text-xs text-slate-400">ফিল্টার করে সরাসরি প্রিন্ট করার উপযোগী</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl text-right">
                    <span className="text-xs text-emerald-600 font-semibold">নির্বাচিত সময়ের আদায়</span>
                    <p className="text-xl font-black text-emerald-700">৳{totalIncome}</p>
                  </div>
                  <button onClick={() => window.print()} className="flex items-center gap-1.5 bg-slate-800 hover:bg-black text-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition">
                    <Printer size={15} /> রিপোর্ট প্রিন্ট
                  </button>
                </div>
              </div>

              {/* ফিল্টার কন্ট্রোল বার */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">ফিল্টার ধরন</label>
                  <select
                    value={reportFilter.filterType}
                    onChange={(e) => setReportFilter({ ...reportFilter, filterType: e.target.value })}
                    className="w-full border border-slate-300 px-2.5 py-1.5 rounded text-xs bg-white"
                  >
                    <option value="all">সর্বমোট লেনদেন (সব)</option>
                    <option value="yearly">বাৎসরিক অডিট</option>
                    <option value="monthly">মাসিক অডিট</option>
                    <option value="dateRange">তারিখ পরিসীমা (Custom)</option>
                  </select>
                </div>
                {reportFilter.filterType === "yearly" && (
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">বছর</label>
                    <input
                      type="text"
                      value={reportFilter.selectedYear}
                      onChange={(e) => setReportFilter({ ...reportFilter, selectedYear: e.target.value })}
                      className="w-full border border-slate-300 px-2.5 py-1.5 rounded text-xs bg-white font-mono"
                    />
                  </div>
                )}
                {reportFilter.filterType === "monthly" && (
                  <>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">বছর</label>
                      <input
                        type="text"
                        value={reportFilter.selectedYear}
                        onChange={(e) => setReportFilter({ ...reportFilter, selectedYear: e.target.value })}
                        className="w-full border border-slate-300 px-2.5 py-1.5 rounded text-xs bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">মাস</label>
                      <select
                        value={reportFilter.selectedMonth}
                        onChange={(e) => setReportFilter({ ...reportFilter, selectedMonth: e.target.value })}
                        className="w-full border border-slate-300 px-2.5 py-1.5 rounded text-xs bg-white"
                      >
                        <option value="01">জানুয়ারি (০১)</option>
                        <option value="02">ফেব্রুয়ারি (০২)</option>
                        <option value="03">মার্চ (০৩)</option>
                        <option value="04">এপ্রিল (০৪)</option>
                        <option value="05">মে (০৫)</option>
                        <option value="06">জুন (০৬)</option>
                        <option value="07">জুলাই (০৭)</option>
                        <option value="08">আগস্ট (০৮)</option>
                        <option value="09">সেপ্টেম্বর (০৯)</option>
                        <option value="10">অক্টোবর (১০)</option>
                        <option value="11">নভেম্বর (১১)</option>
                        <option value="12">ডিসেম্বর (১২)</option>
                      </select>
                    </div>
                  </>
                )}
                {reportFilter.filterType === "dateRange" && (
                  <>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">শুরুর তারিখ</label>
                      <input
                        type="date"
                        value={reportFilter.startDate}
                        onChange={(e) => setReportFilter({ ...reportFilter, startDate: e.target.value })}
                        className="w-full border border-slate-300 px-2.5 py-1.5 rounded text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-semibold">শেষ তারিখ</label>
                      <input
                        type="date"
                        value={reportFilter.endDate}
                        onChange={(e) => setReportFilter({ ...reportFilter, endDate: e.target.value })}
                        className="w-full border border-slate-300 px-2.5 py-1.5 rounded text-xs bg-white"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b uppercase font-semibold text-slate-500">
                    <tr>
                      <th className="p-3">তারিখ</th>
                      <th className="p-3">ভাউচার</th>
                      <th className="p-3">শিক্ষার্থী ও ব্যাচ</th>
                      <th className="p-3">সেমিস্টার</th>
                      <th className="p-3">খাত</th>
                      <th className="p-3 text-right">টাকার পরিমাণ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((pay, idx) => (
                      <tr key={idx}>
                        <td className="p-3">{pay.date}</td>
                        <td className="p-3 font-mono text-slate-500">{pay.id}</td>
                        <td className="p-3">
                          <p className="font-semibold text-slate-800">{pay.studentNameBn}</p>
                          <span className="text-[11px] text-slate-400">{pay.batch} | {pay.studentId}</span>
                        </td>
                        <td className="p-3">{pay.semester}</td>
                        <td className="p-3">{pay.category}</td>
                        <td className="p-3 text-right font-bold text-emerald-600">৳{pay.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* প্রিন্ট ও মডাল ভিউয়ার (প্রোফাইলে জন্ম তারিখ প্রদর্শনসহ) */}
        {selectedStudent && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6 pb-3 border-b border-slate-200 print:hidden">
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode("profile")}
                    className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition ${
                      viewMode === "profile" ? "bg-indigo-600 text-white" : "bg-slate-100 hover:bg-slate-200"
                    }`}
                  >
                    ভর্তি ফরম ও প্রোফাইল
                  </button>
                  <button
                    onClick={() => setViewMode("testimonial")}
                    className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition ${
                      viewMode === "testimonial" ? "bg-indigo-600 text-white" : "bg-slate-100 hover:bg-slate-200"
                    }`}
                  >
                    প্রশংসাপত্র
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-1 bg-slate-800 hover:bg-black text-white px-3 py-1.5 rounded text-xs cursor-pointer transition"
                  >
                    <Printer size={14} /> প্রিন্ট
                  </button>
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
              </div>

              {/* প্রোফাইল ও ভর্তি ফরম ভিউ */}
              {viewMode === "profile" && (
                <div className="space-y-6 text-xs text-slate-700 font-sans">
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={selectedStudent.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"}
                        className="w-20 h-20 rounded border object-cover"
                        alt=""
                      />
                      <div>
                        <h2 className="text-xl font-bold text-slate-900">{selectedStudent.nameBn}</h2>
                        <p className="text-xs font-mono uppercase text-slate-500">{selectedStudent.nameEn}</p>
                        <p className="text-xs text-indigo-600 font-semibold mt-1">আইডি: {selectedStudent.id}</p>
                        <p className="text-[11px] text-slate-400">কোর্স: {selectedStudent.courseName}</p>
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <p><strong>ব্যাচ:</strong> {selectedStudent.batch}</p>
                      <p><strong>সেশন:</strong> {selectedStudent.session}</p>
                      <p><strong>ভর্তির তারিখ:</strong> {selectedStudent.admissionDate}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-slate-200 p-3 rounded space-y-1">
                      <h4 className="font-bold text-slate-800 mb-2 border-b pb-1">ব্যক্তিগত ও পারিবারিক তথ্য</h4>
                      <p className="bg-indigo-50/60 p-1 rounded">
                        <strong className="text-indigo-900">জন্ম তারিখ (Date of Birth):</strong>{" "}
                        <span className="font-semibold text-slate-900">{selectedStudent.dob || "প্রযোজ্য নয়"}</span>
                      </p>
                      <p><strong>পিতার নাম (বাংলা):</strong> {selectedStudent.fatherNameBn}</p>
                      <p><strong>Father's Name (En):</strong> {selectedStudent.fatherNameEn}</p>
                      <p><strong>মাতার নাম (বাংলা):</strong> {selectedStudent.motherNameBn}</p>
                      <p><strong>Mother's Name (En):</strong> {selectedStudent.motherNameEn}</p>
                      <p><strong>শিক্ষার্থীর NID:</strong> {selectedStudent.studentNid}</p>
                      <p><strong>পিতার NID:</strong> {selectedStudent.fatherNid}</p>
                      <p><strong>মোবাইল:</strong> {selectedStudent.studentPhone}</p>
                    </div>

                    <div className="border border-slate-200 p-3 rounded space-y-1">
                      <h4 className="font-bold text-slate-800 mb-2 border-b pb-1">ঠিকানা</h4>
                      <p><strong>বর্তমান:</strong> {selectedStudent.presentAddress.village}, {selectedStudent.presentAddress.upazila}, {selectedStudent.presentAddress.district}</p>
                      <p className="pt-2"><strong>স্থায়ী:</strong> {selectedStudent.permanentAddress.village}, {selectedStudent.permanentAddress.upazila}, {selectedStudent.permanentAddress.district}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-800 mb-2">শিক্ষাগত যোগ্যতা</h4>
                    <table className="w-full text-left border border-slate-200 text-xs">
                      <thead className="bg-slate-50 border-b">
                        <tr>
                          <th className="p-2 border-r">পরীক্ষার নাম</th>
                          <th className="p-2 border-r">প্রতিষ্ঠান</th>
                          <th className="p-2 border-r">বোর্ড</th>
                          <th className="p-2 border-r">পাশের সন</th>
                          <th className="p-2">প্রাপ্ত জিপিএ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedStudent.qualifications.map((q, idx) => (
                          <tr key={idx} className="border-b">
                            <td className="p-2 border-r">{q.exam}</td>
                            <td className="p-2 border-r">{q.institute}</td>
                            <td className="p-2 border-r">{q.board}</td>
                            <td className="p-2 border-r">{q.passingYear}</td>
                            <td className="p-2 font-bold font-mono">{q.gpa}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* মানি রিসিট ভিউ */}
              {viewMode === "receipt" && activeReceipt && (
                <div className="p-8 border-2 border-dashed border-slate-300 rounded-xl font-mono text-xs">
                  <div className="text-center border-b pb-4 mb-4">
                    <h2 className="text-lg font-bold">মানি রিসিট / অর্থ আদায়ের রসিদ</h2>
                    <p className="text-slate-500">ইনস্টিটিউট অফিস কপি</p>
                  </div>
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
                  <table className="w-full text-left border mb-4">
                    <thead className="bg-slate-100 border-b">
                      <tr>
                        <th className="p-2">আদায়ের খাত</th>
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
              )}

              {/* প্রশংসাপত্র ভিউ */}
              {viewMode === "testimonial" && (
                <div className="p-10 border-4 border-double border-slate-300 rounded-xl font-serif text-center">
                  <h2 className="text-2xl font-bold uppercase tracking-wide text-slate-800 mb-1">
                    প্রশংসাপত্র / Testimonial
                  </h2>
                  <p className="text-xs text-slate-500 mb-8">স্মারক নং: প্রশং/২০২৬/{selectedStudent.id}</p>
                  <p className="text-sm leading-loose text-slate-700 text-justify mb-8">
                    এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, <strong>{selectedStudent.nameBn}</strong>, পিতা: <strong>{selectedStudent.fatherNameBn}</strong>, মাতা: <strong>{selectedStudent.motherNameBn}</strong>, জন্ম তারিখ: <strong>{selectedStudent.dob || "রেকর্ডভুক্ত নয়"}</strong>, গ্রাম: {selectedStudent.permanentAddress.village}, ডাকঘর: {selectedStudent.permanentAddress.postOffice}, উপজেলা: {selectedStudent.permanentAddress.upazila}, জেলা: {selectedStudent.permanentAddress.district}। সে এই প্রতিষ্ঠানের <strong>{selectedStudent.courseName}</strong> কোর্সের <strong>{selectedStudent.batch}</strong> ব্যাচের এবং শিক্ষাবর্ষ <strong>{selectedStudent.session}</strong>-এর একজন নিয়মিত শিক্ষার্থী ছিল।
                  </p>
                  <p className="text-sm leading-loose text-slate-700 text-justify mb-12">
                    অধ্যয়নকালে তার স্বভাব ও নৈতিক চরিত্র সন্তোষজনক ছিল। আমরা তার উজ্জ্বল ভবিষ্যৎ ও সার্বিক সাফল্য কামনা করি।
                  </p>
                  <div className="flex justify-between items-end text-xs pt-12 border-t border-slate-300">
                    <span>প্রদানের তারিখ: {new Date().toLocaleDateString("bn-BD")}</span>
                    <span className="border-t border-slate-500 px-6 pt-1">অধ্যক্ষের স্বাক্ষর ও সিল</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* মডিউল ৬: স্টোর ও ইনভেনটরি */}
        {activeTab === "store_inventory" && <StoreInventoryModule />}
      </main>
    </div>
  );
}

export { EnterpriseSchoolManagementApp as StudentManagementApp };
