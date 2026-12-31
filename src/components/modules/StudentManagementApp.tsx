import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  UserPlus,
  CreditCard,
  FileText,
  Printer,
  PlusCircle,
  TrendingUp,
  Camera,
  Trash2,
  CheckCircle2,
  Calendar,
  Layers,
  DollarSign,
  Download,
  Search,
  X,
  Award,
  Sparkles,
  Phone,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Building2,
  Receipt,
  FileSpreadsheet,
  Check,
  Edit3,
  XCircle,
  BookmarkPlus
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INSTITUTE_CONFIG } from '../../data/instituteConfig';
import { getStoredPrincipalProfile } from '../../utils/principalProfile';

export interface CurriculumSubject {
  id: string;
  year: string;
  semester: string;
  code: string;
  title: string;
  credit: number;
  type: 'বাধ্যতামূলক' | 'ঐচ্ছিক / অতিরিক্ত' | string;
}

export interface Qualification {
  exam: string;
  institute: string;
  board: string;
  passingYear: string;
  gpa: string;
}

export interface AddressInfo {
  village: string;
  unionWard: string;
  postOffice: string;
  upazila: string;
  district: string;
}

export interface PaymentRecord {
  id: string;
  date: string;
  category: string;
  amount: number;
  semester: string;
}

export interface ComprehensiveStudent {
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
  payments: PaymentRecord[];
  gpa?: string;
  subjects?: { name: string; marks: number; grade: string }[];
}

export default function ComprehensiveStudentApp() {
  const { showToast, darkMode } = useApp();
  const [activeTab, setActiveTab] = useState<'curriculum' | 'students' | 'admission' | 'fees' | 'accounts'>('curriculum');

  // সেমিস্টার তালিকা (৮ সেমিস্টার + এক্সটেনশন অপশন)
  const [availableSemesters, setAvailableSemesters] = useState<string[]>([
    '১ম সেমিস্টার',
    '২য় সেমিস্টার',
    '৩য় সেমিস্টার',
    '৪র্থ সেমিস্টার',
    '৫ম সেমিস্টার',
    '৬ষ্ঠ সেমিস্টার',
    '৭ম সেমিস্টার',
    '৮ম সেমিস্টার'
  ]);

  // আয়ের খাতসমূহ
  const [feeCategories, setFeeCategories] = useState<string[]>([
    'ভর্তির ফরম',
    'ভর্তির ফি',
    'রেজিষ্ট্রেশন ফি',
    'ভেরিফিকেশন ফি',
    'মাসিক বেতন',
    'উন্নয়ন ফি',
    'হোস্টেল ফি',
    'প্রেক্টিকেল ফি',
    'জরিমানা ফি',
    'আইডি কার্ড ফি',
    'ইন্টার্নশীপ ফি',
    'অন্যান্য ফি'
  ]);
  const [newCategoryName, setNewCategoryName] = useState('');

  // ৪ বছরের একাডেমিক কারিকুলাম ও বইয়ের তালিকা স্টেট
  const [curriculum, setCurriculum] = useState<CurriculumSubject[]>([
    {
      id: 'SUB-101',
      year: '১ম বর্ষ',
      semester: '১ম সেমিস্টার',
      code: '66611',
      title: 'কম্পিউটার অ্যাপ্লিকেশন',
      credit: 3,
      type: 'বাধ্যতামূলক'
    },
    {
      id: 'SUB-102',
      year: '১ম বর্ষ',
      semester: '২য় সেমিস্টার',
      code: '66621',
      title: 'ডাটা স্ট্রাকচার অ্যান্ড অ্যালগরিদম',
      credit: 4,
      type: 'বাধ্যতামূলক'
    },
    {
      id: 'SUB-201',
      year: '২য় বর্ষ',
      semester: '৩য় সেমিস্টার',
      code: '66631',
      title: 'অবজেক্ট ওরিয়েন্টেড প্রোগ্রামিং (জাভা)',
      credit: 3,
      type: 'বাধ্যতামূলক'
    },
    {
      id: 'SUB-202',
      year: '২য় বর্ষ',
      semester: '৪র্থ সেমিস্টার',
      code: '66641',
      title: 'ওয়েব ডেভেলপমেন্ট ফান্ডামেন্টালস',
      credit: 4,
      type: 'বাধ্যতামূলক'
    },
    {
      id: 'SUB-301',
      year: '৩য় বর্ষ',
      semester: '৫ম সেমিস্টার',
      code: '66651',
      title: 'ডাটাবেজ ম্যানেজমেন্ট সিস্টেম',
      credit: 4,
      type: 'বাধ্যতামূলক'
    },
    {
      id: 'SUB-302',
      year: '৩য় বর্ষ',
      semester: '৬ষ্ঠ সেমিস্টার',
      code: '66661',
      title: 'কম্পিউটার নেটওয়ার্কিং',
      credit: 3,
      type: 'বাধ্যতামূলক'
    },
    {
      id: 'SUB-401',
      year: '৪র্থ বর্ষ',
      semester: '৭ম সেমিস্টার',
      code: '66671',
      title: 'সাইবার সিকিউরিটি ও এথিক্যাল হ্যাকিং',
      credit: 3,
      type: 'ঐচ্ছিক / অতিরিক্ত'
    },
    {
      id: 'SUB-402',
      year: '৪র্থ বর্ষ',
      semester: '৮ম সেমিস্টার',
      code: '66681',
      title: 'ইন্ডাস্ট্রিয়াল ট্রেনিং ও প্রজেক্ট',
      credit: 6,
      type: 'বাধ্যতামূলক'
    }
  ]);

  // নতুন বিষয় / বই যুক্ত বা এডিটের ফর্ম স্টেট
  const initialSubjectState: CurriculumSubject = {
    id: '',
    year: '১ম বর্ষ',
    semester: '১ম সেমিস্টার',
    code: '',
    title: '',
    credit: 3,
    type: 'বাধ্যতামূলক'
  };
  const [subjectForm, setSubjectForm] = useState<CurriculumSubject>(initialSubjectState);
  const [isEditingSubject, setIsEditingSubject] = useState(false);
  const [selectedYearFilter, setSelectedYearFilter] = useState('সকল বর্ষ');

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.code.trim() || !subjectForm.title.trim()) {
      alert('বিষয় কোড এবং বিষয়ের নাম অবশ্যই পূরণ করতে হবে।');
      return;
    }

    if (isEditingSubject) {
      setCurriculum((prev) =>
        prev.map((sub) => (sub.id === subjectForm.id ? { ...subjectForm } : sub))
      );
      showToast('আপডেট সম্পন্ন', 'বিষয়ের তথ্য সফলভাবে আপডেট করা হয়েছে!', 'success');
      setIsEditingSubject(false);
    } else {
      const newSubject: CurriculumSubject = {
        ...subjectForm,
        id: `SUB-${Date.now().toString().slice(-4)}`
      };
      setCurriculum((prev) => [...prev, newSubject]);
      showToast('যুক্ত সম্পন্ন', 'নতুন বিষয় / বই সফলভাবে কারিকুলামে সংযুক্ত হয়েছে!', 'success');
    }
    setSubjectForm(initialSubjectState);
  };

  const handleEditSubject = (sub: CurriculumSubject) => {
    setSubjectForm({ ...sub });
    setIsEditingSubject(true);
    // Smooth scroll to subject form if needed
  };

  const handleDeleteSubject = (id: string) => {
    if (window.confirm('আপনি কি নিশ্চিত যে এই বিষয়/বইটি কারিকুলাম তালিকা থেকে মুছে ফেলতে চান?')) {
      setCurriculum((prev) => prev.filter((sub) => sub.id !== id));
      showToast('মুছে ফেলা হয়েছে', 'বিষয়টি সফলভাবে তালিকা থেকে মুছে ফেলা হয়েছে!', 'info');
      if (isEditingSubject && subjectForm.id === id) {
        setIsEditingSubject(false);
        setSubjectForm(initialSubjectState);
      }
    }
  };

  const filteredCurriculum = useMemo(() => {
    if (selectedYearFilter === 'সকল বর্ষ') return curriculum;
    return curriculum.filter((sub) => sub.year === selectedYearFilter);
  }, [curriculum, selectedYearFilter]);

  // কারিকুলামের ক্রেডিট ও বিষয়ের সারসংক্ষেপ
  const curriculumStats = useMemo(() => {
    const totalCredits = curriculum.reduce((sum, s) => sum + (Number(s.credit) || 0), 0);
    const mandatoryCount = curriculum.filter((s) => s.type === 'বাধ্যতামূলক').length;
    const electiveCount = curriculum.filter((s) => s.type !== 'বাধ্যতামূলক').length;
    return {
      totalSubjects: curriculum.length,
      totalCredits,
      mandatoryCount,
      electiveCount
    };
  }, [curriculum]);

  // অটো-জেনারেটেড আইডি
  const [generatedId, setGeneratedId] = useState('');

  // ভর্তি ফরম স্টেট (সকল ফিল্ডসহ)
  const initialFormState: Omit<ComprehensiveStudent, 'id' | 'payments'> = {
    batch: '১৬তম',
    session: '২০২৫-২০২৬',
    admissionDate: new Date().toISOString().split('T')[0],
    courseName: 'ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)',
    currentSemester: '১ম সেমিস্টার',

    // নাম (বাংলা ও ইংরেজি)
    nameBn: '',
    nameEn: '',
    fatherNameBn: '',
    fatherNameEn: '',
    motherNameBn: '',
    motherNameEn: '',

    // এনআইডি ও ব্যক্তিগত তথ্য
    studentNid: '',
    fatherNid: '',
    studentPhone: '',
    guardianPhone: '',
    nationality: 'বাংলাদেশী',
    religion: 'ইসলাম',
    photo: '',

    // বর্তমান ঠিকানা
    presentAddress: {
      village: '',
      unionWard: '',
      postOffice: '',
      upazila: '',
      district: ''
    },

    // স্থায়ী ঠিকানা
    permanentAddress: {
      village: '',
      unionWard: '',
      postOffice: '',
      upazila: '',
      district: ''
    },

    // শিক্ষাগত যোগ্যতা তালিকা
    qualifications: [
      { exam: 'এসএসসি / দাখিল', institute: '', board: 'ঢাকা', passingYear: '2024', gpa: '' }
    ],
    gpa: '3.85',
    subjects: [
      { name: 'হিউম্যান এনাটমি ও ফিজিওলজি', marks: 85, grade: 'A+' },
      { name: 'ক্লিনিক্যাল প্যাথলজি', marks: 82, grade: 'A+' },
      { name: 'মাইক্রোবায়োলজি ফান্ডামেন্টালস', marks: 78, grade: 'A' }
    ]
  };

  const [formData, setFormData] = useState(initialFormState);

  // রেজিস্টার্ড শিক্ষার্থীদের তালিকা (নমুনা ডাটাসহ)
  const [students, setStudents] = useState<ComprehensiveStudent[]>([
    {
      id: 'STU-2026-1001',
      batch: '১৬তম',
      session: '২০২২-২০২৩',
      admissionDate: '2025-01-10',
      courseName: 'ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং',
      currentSemester: '৮ম সেমিস্টার',
      nameBn: 'তানভীর আহমেদ',
      nameEn: 'TANVIR AHMED',
      fatherNameBn: 'মুহাম্মদ মোস্তফা',
      fatherNameEn: 'MUHAMMAD MOSTAFA',
      motherNameBn: 'জাহানারা বেগম',
      motherNameEn: 'JAHANARA BEGUM',
      studentNid: '19982691234567890',
      fatherNid: '19702691234567891',
      studentPhone: '01812345678',
      guardianPhone: '01711000000',
      nationality: 'বাংলাদেশী',
      religion: 'ইসলাম',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      presentAddress: {
        village: 'লক্ষীপুর',
        unionWard: 'ওয়ার্ড নং ০৪',
        postOffice: 'ভৈরব বাজার',
        upazila: 'ভৈরব',
        district: 'কিশোরগঞ্জ'
      },
      permanentAddress: {
        village: 'লক্ষীপুর',
        unionWard: 'ওয়ার্ড নং ০৪',
        postOffice: 'ভৈরব বাজার',
        upazila: 'ভৈরব',
        district: 'কিশোরগঞ্জ'
      },
      qualifications: [
        { exam: 'এসএসসি / দাখিল', institute: 'কেবি উচ্চ বিদ্যালয়', board: 'ঢাকা', passingYear: '2022', gpa: '4.85' },
        { exam: 'এইচএসসি / সমমান', institute: 'ভৈরব সরকারি কলেজ', board: 'ঢাকা', passingYear: '2024', gpa: '4.70' }
      ],
      payments: [
        { id: 'TRX-101', date: '2025-02-10', category: 'ভর্তির ফি', amount: 5000, semester: '১ম সেমিস্টার' },
        { id: 'TRX-102', date: '2025-08-15', category: 'মাসিক বেতন', amount: 2500, semester: '১ম সেমিস্টার' },
        { id: 'TRX-103', date: '2026-03-01', category: 'প্রেক্টিকেল ফি', amount: 1500, semester: '৮ম সেমিস্টার' }
      ],
      gpa: '3.88',
      subjects: [
        { name: 'সফটওয়্যার ইঞ্জিনিয়ারিং', marks: 88, grade: 'A+' },
        { name: 'ডাটাবেজ সিস্টেম', marks: 85, grade: 'A+' },
        { name: 'নেটওয়ার্ক সিকিউরিটি', marks: 79, grade: 'A' }
      ]
    },
    {
      id: 'STU-2026-1002',
      batch: '১৭তম',
      session: '২০২৩-২০২৪',
      admissionDate: '2025-03-15',
      courseName: 'ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)',
      currentSemester: '৪র্থ সেমিস্টার',
      nameBn: 'নুসরাত জাহান মীম',
      nameEn: 'NUSRAT JAHAN MIM',
      fatherNameBn: 'ফারুক হোসেন',
      fatherNameEn: 'FARUK HOSSAIN',
      motherNameBn: 'রোকেয়া সুলতানা',
      motherNameEn: 'ROKEYA SULTANA',
      studentNid: '20012691234567892',
      fatherNid: '19752691234567893',
      studentPhone: '01712987654',
      guardianPhone: '01812987654',
      nationality: 'বাংলাদেশী',
      religion: 'ইসলাম',
      photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      presentAddress: {
        village: 'কমলপুর',
        unionWard: 'ওয়ার্ড নং ০২',
        postOffice: 'ভৈরব',
        upazila: 'ভৈরব',
        district: 'কিশোরগঞ্জ'
      },
      permanentAddress: {
        village: 'কমলপুর',
        unionWard: 'ওয়ার্ড নং ০২',
        postOffice: 'ভৈরব',
        upazila: 'ভৈরব',
        district: 'কিশোরগঞ্জ'
      },
      qualifications: [
        { exam: 'এসএসসি / দাখিল', institute: 'ভৈরব পাইলট বালিকা উচ্চ বিদ্যালয়', board: 'ঢাকা', passingYear: '2023', gpa: '5.00' }
      ],
      payments: [
        { id: 'TRX-104', date: '2025-09-12', category: 'ভর্তির ফি', amount: 6000, semester: '১ম সেমিস্টার' },
        { id: 'TRX-105', date: '2026-01-20', category: 'মাসিক বেতন', amount: 3000, semester: '৩য় সেমিস্টার' }
      ],
      gpa: '3.95',
      subjects: [
        { name: 'ক্লিনিক্যাল বায়োকেমিস্ট্রি', marks: 92, grade: 'A+' },
        { name: 'হিমাটোলজি ও ব্লাড ব্যাংকিং', marks: 89, grade: 'A+' },
        { name: 'মাইক্রোবায়োলজি', marks: 85, grade: 'A+' }
      ]
    }
  ]);

  const [selectedStudent, setSelectedStudent] = useState<ComprehensiveStudent | null>(null);
  const [viewMode, setViewMode] = useState<'profile' | 'result' | 'testimonial' | 'receipt'>('profile');
  const [activeReceipt, setActiveReceipt] = useState<PaymentRecord | null>(null);
  const [studentSearchTerm, setStudentSearchTerm] = useState('');

  // শিক্ষার্থী এডিট স্টেট
  const [isEditingStudent, setIsEditingStudent] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);

  // ফি কালেকশন ও এডিট ফর্ম স্টেট
  const [feeCollection, setFeeCollection] = useState({
    trxId: '',
    studentId: '',
    category: 'মাসিক বেতন',
    amount: '',
    semester: '১ম সেমিস্টার',
    date: new Date().toISOString().split('T')[0]
  });
  const [isEditingPayment, setIsEditingPayment] = useState(false);

  // হিসাব ফিল্টারিং স্টেট
  const [reportFilter, setReportFilter] = useState({
    filterType: 'all',
    selectedYear: '2026',
    selectedMonth: '09',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    setGeneratedId(`STU-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  }, [students]);

  // ঠিকানা ফিল্ড হ্যান্ডলার
  const handleAddressChange = (type: 'presentAddress' | 'permanentAddress', field: keyof AddressInfo, val: string) => {
    setFormData((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: val
      }
    }));
  };

  // স্থায়ী ঠিকানা বর্তমান ঠিকানার অনুরূপ করা
  const copyPresentAddress = () => {
    setFormData((prev) => ({
      ...prev,
      permanentAddress: { ...prev.presentAddress }
    }));
    showToast('অনুরূপ কপি করা হয়েছে', 'স্থায়ী ঠিকানা বর্তমান ঠিকানার অনুরূপ সেট করা হয়েছে।', 'info');
  };

  // শিক্ষাগত যোগ্যতার রো বাড়ানো/কমানো
  const handleAddQualification = () => {
    setFormData((prev) => ({
      ...prev,
      qualifications: [
        ...prev.qualifications,
        { exam: 'এইচএসসি / সমমান', institute: '', board: 'ঢাকা', passingYear: '2026', gpa: '' }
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
    updated[index][field] = val;
    setFormData((prev) => ({ ...prev, qualifications: updated }));
  };

  // ছবি আপলোড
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

  // নতুন সেমিস্টার যোগ করার লজিক
  const handleAddSemester = () => {
    const nextSemNumber = availableSemesters.length + 1;
    const nextSemName = `${nextSemNumber}তম সেমিস্টার`;
    setAvailableSemesters((prev) => [...prev, nextSemName]);
    showToast('সেমিস্টার যোগ হয়েছে', `${nextSemName} সফলভাবে যুক্ত করা হয়েছে!`, 'success');
  };

  // নতুন আয়ের খাত যোগ করার লজিক
  const handleAddFeeCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    if (feeCategories.includes(newCategoryName.trim())) {
      showToast('ইতিমধ্যে আছে', 'এই আয়ের খাতটি ইতিমধ্যে তালিকায় আছে।', 'warning');
      return;
    }
    setFeeCategories((prev) => [...prev, newCategoryName.trim()]);
    setFeeCollection((prev) => ({ ...prev, category: newCategoryName.trim() }));
    showToast('নতুন খাত যুক্ত', `"${newCategoryName.trim()}" আয়ের খাতে যুক্ত হয়েছে!`, 'success');
    setNewCategoryName('');
  };

  // ১. শিক্ষার্থী তথ্য এডিট শুরু
  const handleStartEditStudent = (student: ComprehensiveStudent) => {
    setFormData({
      batch: student.batch,
      session: student.session,
      admissionDate: student.admissionDate,
      courseName: student.courseName,
      currentSemester: student.currentSemester,
      nameBn: student.nameBn,
      nameEn: student.nameEn,
      fatherNameBn: student.fatherNameBn,
      fatherNameEn: student.fatherNameEn,
      motherNameBn: student.motherNameBn,
      motherNameEn: student.motherNameEn,
      studentNid: student.studentNid,
      fatherNid: student.fatherNid,
      studentPhone: student.studentPhone,
      guardianPhone: student.guardianPhone,
      nationality: student.nationality || 'বাংলাদেশী',
      religion: student.religion || 'ইসলাম',
      photo: student.photo,
      presentAddress: { ...student.presentAddress },
      permanentAddress: { ...student.permanentAddress },
      qualifications: student.qualifications ? [...student.qualifications] : [
        { exam: 'এসএসসি / দাখিল', institute: '', board: 'ঢাকা', passingYear: '2024', gpa: '' }
      ],
      gpa: student.gpa || '3.85',
      subjects: student.subjects ? [...student.subjects] : []
    });
    setEditingStudentId(student.id);
    setIsEditingStudent(true);
    setActiveTab('admission');
    showToast('এডিট মোড সক্রিয়', `${student.nameBn}-এর তথ্য সংশোধনের জন্য লোড করা হয়েছে।`, 'info');
  };

  // এডিট বাতিল
  const handleCancelEditStudent = () => {
    setFormData(initialFormState);
    setIsEditingStudent(false);
    setEditingStudentId(null);
    setActiveTab('students');
  };

  // ২. শিক্ষার্থী ডিলিট
  const handleDeleteStudent = (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    if (window.confirm(`আপনি কি নিশ্চিতভাবে শিক্ষার্থী "${student?.nameBn || studentId}"-এর সকল তথ্য ও পেমেন্ট রেকর্ড মুছে ফেলতে চান? এটি পুনরুদ্ধার করা যাবে না!`)) {
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
      if (selectedStudent && selectedStudent.id === studentId) {
        setSelectedStudent(null);
        setActiveReceipt(null);
      }
      showToast('শিক্ষার্থী অপসারিত', 'শিক্ষার্থীর সকল ডাটা সফলভাবে মুছে ফেলা হয়েছে!', 'info');
    }
  };

  // ৩. ভর্তি অথবা এডিট সাবমিট
  const handleAdmissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditingStudent && editingStudentId) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === editingStudentId
            ? {
                ...s,
                ...formData,
                id: editingStudentId,
                payments: s.payments // পূর্বের সকল লেনদেন অক্ষুণ্ণ রাখা হচ্ছে
              }
            : s
        )
      );
      showToast('তথ্য আপডেট সম্পন্ন', `শিক্ষার্থী ${formData.nameBn}-এর তথ্য সফলভাবে আপডেট হয়েছে!`, 'success');
      setIsEditingStudent(false);
      setEditingStudentId(null);
      setFormData(initialFormState);
      setActiveTab('students');
    } else {
      const newEntry: ComprehensiveStudent = {
        ...formData,
        id: generatedId,
        photo:
          formData.photo ||
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        payments: [
          {
            id: `TRX-${Date.now().toString().slice(-4)}`,
            date: formData.admissionDate,
            category: 'ভর্তির ফি',
            amount: 5000,
            semester: formData.currentSemester
          }
        ]
      };
      setStudents((prev) => [newEntry, ...prev]);
      setFormData(initialFormState);
      showToast('ভর্তি সম্পন্ন', `শিক্ষার্থী ${newEntry.nameBn} সফলভাবে নিবন্ধিত হয়েছে!`, 'success');
      setActiveTab('students');
    }
  };

  // ৪. ফি লেনদেন এডিট শুরু
  const handleStartEditPayment = (studentId: string, payment: PaymentRecord) => {
    setFeeCollection({
      trxId: payment.id,
      studentId: studentId,
      category: payment.category,
      amount: String(payment.amount),
      semester: payment.semester,
      date: payment.date
    });
    setIsEditingPayment(true);
    setActiveTab('fees');
    showToast('ভাউচার এডিট মোড', `ভাউচার নং ${payment.id} সংশোধনের জন্য প্রস্তুত।`, 'info');
  };

  // ফি এডিট বাতিল
  const handleCancelEditPayment = () => {
    setIsEditingPayment(false);
    setFeeCollection({
      trxId: '',
      studentId: '',
      category: 'মাসিক বেতন',
      amount: '',
      semester: '১ম সেমিস্টার',
      date: new Date().toISOString().split('T')[0]
    });
  };

  // ৫. ফি গ্রহণ অথবা সংশোধন সংরক্ষণ
  const handleCollectFee = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(feeCollection.amount);
    if (!feeCollection.studentId || amt <= 0) {
      showToast('সঠিক তথ্য দিন', 'শিক্ষার্থী ও সঠিক টাকার পরিমাণ নির্বাচন করুন', 'error');
      return;
    }

    if (isEditingPayment && feeCollection.trxId) {
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id === feeCollection.studentId) {
            return {
              ...s,
              payments: s.payments.map((p) =>
                p.id === feeCollection.trxId
                  ? {
                      ...p,
                      amount: amt,
                      category: feeCollection.category,
                      semester: feeCollection.semester,
                      date: feeCollection.date
                    }
                  : p
              )
            };
          }
          return s;
        })
      );
      showToast('ভাউচার আপডেট হয়েছে', 'লেনদেনের তথ্য সফলভাবে সংশোধন করা হয়েছে!', 'success');
      handleCancelEditPayment();
    } else {
      const trxId = `TRX-${Date.now().toString().slice(-4)}`;
      const newPayment: PaymentRecord = {
        id: trxId,
        date: feeCollection.date,
        category: feeCollection.category,
        amount: amt,
        semester: feeCollection.semester
      };
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id === feeCollection.studentId) {
            return {
              ...s,
              payments: [newPayment, ...s.payments]
            };
          }
          return s;
        })
      );
      const targetStudent = students.find((s) => s.id === feeCollection.studentId);
      showToast(
        'ফি আদায় সম্পন্ন',
        `${targetStudent?.nameBn || 'শিক্ষার্থী'}-এর নিকট থেকে ৳${amt.toLocaleString('bn-BD')} ফি জমা নেওয়া হয়েছে।`,
        'success'
      );
      setFeeCollection({ ...feeCollection, amount: '', trxId: '' });
    }
  };

  // ৬. নির্দিষ্ট পেমেন্ট লেনদেন ডিলিট
  const handleDeletePayment = (studentId: string, trxId: string) => {
    if (window.confirm(`আপনি কি নিশ্চিত যে ভাউচার "${trxId}" স্থায়ীভাবে মুছে ফেলতে চান?`)) {
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id === studentId) {
            return {
              ...s,
              payments: s.payments.filter((p) => p.id !== trxId)
            };
          }
          return s;
        })
      );
      if (activeReceipt && activeReceipt.id === trxId) {
        setActiveReceipt(null);
      }
      showToast('ভাউচার অপসারিত', 'লেনদেনের রেকর্ডটি মুছে ফেলা হয়েছে!', 'info');
    }
  };

  // ৭. মানি রিসিট প্রিন্ট ভিউ
  const handlePrintReceipt = (student: ComprehensiveStudent, payment: PaymentRecord) => {
    setSelectedStudent(student);
    setActiveReceipt(payment);
    setViewMode('receipt');
  };

  // ফিল্টার অনুযায়ী সকল পেমেন্ট তালিকা
  const filteredPayments = useMemo(() => {
    interface FlatPay extends PaymentRecord {
      studentNameBn: string;
      studentNameEn: string;
      studentId: string;
      batch: string;
      session: string;
      courseName: string;
    }
    const list: FlatPay[] = [];
    students.forEach((s) => {
      s.payments.forEach((p) => {
        list.push({
          ...p,
          studentNameBn: s.nameBn,
          studentNameEn: s.nameEn,
          studentId: s.id,
          batch: s.batch,
          session: s.session,
          courseName: s.courseName
        });
      });
    });

    return list.filter((item) => {
      const itemDate = new Date(item.date);
      const year = itemDate.getFullYear().toString();
      const month = String(itemDate.getMonth() + 1).padStart(2, '0');

      if (reportFilter.filterType === 'yearly') return year === reportFilter.selectedYear;
      if (reportFilter.filterType === 'monthly') {
        return year === reportFilter.selectedYear && month === reportFilter.selectedMonth;
      }
      if (reportFilter.filterType === 'dateRange') {
        if (!reportFilter.startDate || !reportFilter.endDate) return true;
        const start = new Date(reportFilter.startDate);
        const end = new Date(reportFilter.endDate);
        end.setHours(23, 59, 59, 999);
        return itemDate >= start && itemDate <= end;
      }
      return true;
    });
  }, [students, reportFilter]);

  const totalCollectedIncome = useMemo(() => {
    return filteredPayments.reduce((acc, curr) => acc + curr.amount, 0);
  }, [filteredPayments]);

  // ফি মডিউলে প্রদর্শনের জন্য সকল লেনদেনের সার্বিক তালিকা
  const allFeeTransactions = useMemo(() => {
    const list: { student: ComprehensiveStudent; payment: PaymentRecord }[] = [];
    students.forEach((s) => {
      s.payments.forEach((p) => {
        list.push({ student: s, payment: p });
      });
    });
    return list.sort((a, b) => new Date(b.payment.date).getTime() - new Date(a.payment.date).getTime());
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      return (
        s.nameBn.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
        s.nameEn.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
        s.id.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
        s.courseName.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
        s.batch.toLowerCase().includes(studentSearchTerm.toLowerCase())
      );
    });
  }, [students, studentSearchTerm]);

  // CSV Export
  const handleExportCSV = () => {
    if (filteredPayments.length === 0) {
      showToast('ডেটা নেই', 'ডাউনলোড করার জন্য কোন রেকর্ড নেই।', 'info');
      return;
    }
    const headers = ['তারিখ', 'ভাউচার', 'শিক্ষার্থীর নাম (বাংলা)', 'Name (En)', 'আইডি', 'কোর্স', 'ব্যাচ', 'সেমিস্টার', 'আদায়ের খাত', 'পরিমাণ (টাকা)'];
    const rows = filteredPayments.map((p) => [
      p.date,
      p.id,
      `"${p.studentNameBn}"`,
      `"${p.studentNameEn}"`,
      p.studentId,
      `"${p.courseName}"`,
      p.batch,
      `"${p.semester}"`,
      `"${p.category}"`,
      p.amount
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Income_Audit_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('এক্সপোর্ট সম্পন্ন', 'আদায়ের রিপোর্ট সিএসভি ফাইলে ডাউনলোড হয়েছে।', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Navigation */}
      <div className="bg-white dark:bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800">
              স্মার্ট ইনস্টিটিউট পোর্টাল
            </span>
            <span>•</span>
            <span className="text-slate-500 dark:text-slate-400">{INSTITUTE_CONFIG.name}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            শিক্ষার্থী ভর্তি, কারিকুলাম, ফি ও সার্টিফিকেট সিস্টেম
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            ৪-বছরের কারিকুলাম ও বই, পূর্ণাঙ্গ ভর্তি ফরম, শিক্ষার্থী ডাটাবেজ, ফি লেজার ও প্রশংসাপত্র।
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
          {[
            { id: 'curriculum', label: 'একাডেমিক কারিকুলাম ও বই', icon: BookOpen, count: curriculum.length },
            { id: 'students', label: 'শিক্ষার্থী তালিকা', icon: Users, count: students.length },
            { id: 'admission', label: isEditingStudent ? 'তথ্য সম্পাদন (Edit)' : 'ভর্তি ফরম (পূরণ)', icon: UserPlus },
            { id: 'fees', label: 'ফি কালেকশন', icon: CreditCard, count: students.reduce((sum, s) => sum + s.payments.length, 0) },
            { id: 'accounts', label: 'আদায়ের অডিট রিপোর্ট', icon: TrendingUp }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setSelectedStudent(null);
                  if (item.id !== 'admission') {
                    setIsEditingStudent(false);
                  }
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700/60'
                }`}
              >
                <Icon size={15} />
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab: 4-Year Academic Curriculum & Books Management */}
      {activeTab === 'curriculum' && (
        <div className="space-y-6">
          {/* Print-Only Header for Curriculum */}
          <div className="hidden print:block text-center border-b-2 border-slate-800 pb-4 mb-6">
            <h1 className="text-2xl font-black text-slate-900">{INSTITUTE_CONFIG.name}</h1>
            <p className="text-xs text-slate-700 mt-1">{INSTITUTE_CONFIG.address.fullAddress} | ফোন: {INSTITUTE_CONFIG.contacts.primaryPhone} | ইমেইল: {INSTITUTE_CONFIG.contacts.email}</p>
            <div className="mt-3 inline-block bg-slate-100 border border-slate-800 px-5 py-1 text-xs font-bold uppercase tracking-wider">
              ৪-বছরের একাডেমিক কারিকুলাম ও পাঠ্যপুস্তকের তালিকা
            </div>
            <p className="text-xs text-slate-700 mt-2 font-medium">
              বর্ষ: {selectedYearFilter} | মোট বিষয়: {filteredCurriculum.length} টি | মোট ক্রেডিট: {filteredCurriculum.reduce((sum, s) => sum + (Number(s.credit) || 0), 0)} ক্রেডিট
            </p>
          </div>

          {/* Header & Print action (Screen Only) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white dark:bg-[#0F172A] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs gap-4 print:hidden">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800">
                  ৪-বছরের একাডেমিক সিলেবাস ও পাঠ্যপুস্তক
                </span>
                <span>•</span>
                <span>বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB) কাঠামো</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                <BookOpen className="text-indigo-600 dark:text-indigo-400" size={22} />
                <span>৪-বছরের একাডেমিক কারিকুলাম ও সিলেবাস তালিকা</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                ১ম, ২য়, ৩য় ও ৪র্থ বর্ষের বিষয়সমূহ এবং অ্যাডমিন কর্তৃক যেকোনো সময় অতিরিক্ত বিষয় সংযুক্তিকরণ ও ক্রেডিট ব্যবস্থাপনা।
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 bg-slate-900 hover:bg-black dark:bg-slate-800 dark:hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                <Printer size={15} />
                <span>কারিকুলাম প্রিন্ট করুন</span>
              </button>
            </div>
          </div>

          {/* Metric Stats Cards (Screen Only) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 print:hidden">
            <div className="bg-white dark:bg-[#0F172A] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">মোট অনুমোদিত বিষয়</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{curriculumStats.totalSubjects}</span>
                <span className="text-xs text-slate-400">টি বিষয়</span>
              </div>
            </div>
            <div className="bg-white dark:bg-[#0F172A] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">মোট ক্রেডিট সংখ্যা</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono">{curriculumStats.totalCredits}</span>
                <span className="text-xs text-slate-400">ক্রেডিট</span>
              </div>
            </div>
            <div className="bg-white dark:bg-[#0F172A] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">বাধ্যতামূলক বিষয়</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-slate-700 dark:text-slate-200 font-mono">{curriculumStats.mandatoryCount}</span>
                <span className="text-xs text-slate-400">টি</span>
              </div>
            </div>
            <div className="bg-white dark:bg-[#0F172A] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">ঐচ্ছিক / বিশেষ বিষয়</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">{curriculumStats.electiveCount}</span>
                <span className="text-xs text-slate-400">টি</span>
              </div>
            </div>
          </div>

          {/* Form & Table Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left: Admin Subject/Book Add & Edit Form (Screen Only) */}
            <div className="col-span-1 bg-white dark:bg-[#0F172A] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 print:hidden">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookmarkPlus size={18} className="text-indigo-600 dark:text-indigo-400" />
                  <span>{isEditingSubject ? 'বিষয়/বই সংশোধন করুন' : 'নতুন বিষয় / বই সংযুক্ত করুন'}</span>
                </h3>
                {isEditingSubject && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingSubject(false);
                      setSubjectForm(initialSubjectState);
                    }}
                    className="text-xs text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 font-medium hover:underline cursor-pointer"
                  >
                    বাতিল
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveSubject} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">শিক্ষাবর্ষ নির্বাচন করুন</label>
                  <select
                    value={subjectForm.year}
                    onChange={(e) => setSubjectForm({ ...subjectForm, year: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-900 dark:text-white transition"
                  >
                    <option value="১ম বর্ষ">১ম বর্ষ (১ম ও ২য় সেমিস্টার)</option>
                    <option value="২য় বর্ষ">২য় বর্ষ (৩য় ও ৪র্থ সেমিস্টার)</option>
                    <option value="৩য় বর্ষ">৩য় বর্ষ (৫ম ও ৬ষ্ঠ সেমিস্টার)</option>
                    <option value="৪র্থ বর্ষ">৪র্থ বর্ষ (৭ম ও ৮ম সেমিস্টার)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">নির্দিষ্ট সেমিস্টার</label>
                  <select
                    value={subjectForm.semester}
                    onChange={(e) => setSubjectForm({ ...subjectForm, semester: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-900 dark:text-white transition"
                  >
                    {availableSemesters.map((sem, idx) => (
                      <option key={idx} value={sem}>{sem}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">বিষয় কোড (Subject Code)</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: 66611"
                    value={subjectForm.code}
                    onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">বই বা বিষয়ের নাম</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: অবজেক্ট ওরিয়েন্টেড প্রোগ্রামিং (জাভা)"
                    value={subjectForm.title}
                    onChange={(e) => setSubjectForm({ ...subjectForm, title: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">ক্রেডিট (Credit)</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      required
                      value={subjectForm.credit}
                      onChange={(e) => setSubjectForm({ ...subjectForm, credit: Number(e.target.value) })}
                      className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">বিষয়ের ধরন</label>
                    <select
                      value={subjectForm.type}
                      onChange={(e) => setSubjectForm({ ...subjectForm, type: e.target.value })}
                      className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                    >
                      <option value="বাধ্যতামূলক">বাধ্যতামূলক</option>
                      <option value="ঐচ্ছিক / অতিরিক্ত">ঐচ্ছিক / অতিরিক্ত</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <PlusCircle size={15} />
                  <span>{isEditingSubject ? 'বিষয় আপডেট করুন' : 'তালিকায় বিষয় যোগ করুন'}</span>
                </button>
              </form>
            </div>

            {/* Right: Year-based Curriculum & Books List Display (Full width in print) */}
            <div className="col-span-1 lg:col-span-2 print:col-span-3 bg-white dark:bg-[#0F172A] p-5 sm:p-6 print:p-0 rounded-2xl border border-slate-200 dark:border-slate-800 print:border-none shadow-xs print:shadow-none space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 print:hidden">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>অনুমোদিত বিষয়ের তালিকা</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                      {filteredCurriculum.length} টি
                    </span>
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">বর্ষ ফিল্টার:</span>
                  <select
                    value={selectedYearFilter}
                    onChange={(e) => setSelectedYearFilter(e.target.value)}
                    className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="সকল বর্ষ">সকল বর্ষ (১ম - ৪র্থ বর্ষ)</option>
                    <option value="১ম বর্ষ">১ম বর্ষ</option>
                    <option value="২য় বর্ষ">২য় বর্ষ</option>
                    <option value="৩য় বর্ষ">৩য় বর্ষ</option>
                    <option value="৪র্থ বর্ষ">৪র্থ বর্ষ</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-900/60 print:bg-slate-100 text-slate-700 dark:text-slate-300 print:text-black border-b border-slate-200 dark:border-slate-800 print:border-slate-400 font-bold">
                    <tr>
                      <th className="py-2.5 px-3">বিষয় কোড</th>
                      <th className="py-2.5 px-3">বই / বিষয়ের নাম</th>
                      <th className="py-2.5 px-3">বর্ষ ও সেমিস্টার</th>
                      <th className="py-2.5 px-3 text-center">ক্রেডিট</th>
                      <th className="py-2.5 px-3 text-center">ধরন</th>
                      <th className="py-2.5 px-3 text-right print:hidden">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-300 text-slate-700 dark:text-slate-300 print:text-black">
                    {filteredCurriculum.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                          কোনো বিষয় বা বই পাওয়া যায়নি। নতুন বিষয় যুক্ত করতে বামপাশের ফরম ব্যবহার করুন।
                        </td>
                      </tr>
                    ) : (
                      filteredCurriculum.map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition">
                          <td className="py-2.5 px-3 font-mono font-bold text-indigo-700 dark:text-indigo-400 print:text-black">
                            {sub.code}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white print:text-black">
                            {sub.title}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-medium text-slate-800 dark:text-slate-200 print:text-black">{sub.year}</div>
                            <div className="text-[11px] text-slate-400 dark:text-slate-500 print:text-slate-600">{sub.semester}</div>
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-center">
                            {sub.credit}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                sub.type === 'বাধ্যতামূলক'
                                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 print:border-slate-400 print:text-black'
                                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 print:border-slate-400 print:text-black'
                              }`}
                            >
                              {sub.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right print:hidden">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleEditSubject(sub)}
                                title="সম্পাদন করুন"
                                className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition cursor-pointer"
                              >
                                <Edit3 size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSubject(sub.id)}
                                title="মুছে ফেলুন"
                                className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition cursor-pointer"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Semester quick jump info */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 print:border-slate-400 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 print:text-slate-700 gap-2">
                <span>প্রদর্শিত বিষয়: {filteredCurriculum.length} টি ({selectedYearFilter})</span>
                <span className="font-mono font-bold">মোট ক্রেডিট: {filteredCurriculum.reduce((sum, s) => sum + (Number(s.credit) || 0), 0)}</span>
              </div>

              {/* Print-Only Signature Section */}
              <div className="hidden print:flex justify-between items-end text-xs pt-16 mt-8 border-t border-slate-400">
                <div className="text-left text-slate-700">
                  <p>মুদ্রণের তারিখ: {new Date().toLocaleDateString('bn-BD')}</p>
                  <p className="text-[10px] mt-0.5">সিস্টেম জেনারেটেড অফিসিয়াল কারিকুলাম রেকর্ড</p>
                </div>
                <div className="text-center">
                  <div className="w-40 border-b border-slate-800 mb-1"></div>
                  <span className="font-semibold">বিভাগীয় প্রধান</span>
                </div>
                <div className="text-center">
                  <div className="w-40 border-b border-slate-800 mb-1"></div>
                  <span className="font-semibold">পরীক্ষা নিয়ন্ত্রক / অধ্যক্ষ</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: Comprehensive Admission Form */}
      {activeTab === 'admission' && (
        <div className="max-w-5xl mx-auto bg-white dark:bg-[#0F172A] p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-6 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="text-indigo-600 dark:text-indigo-400" size={22} />
                <span>
                  {isEditingStudent
                    ? `তথ্য সংশোধন: ${formData.nameBn || 'শিক্ষার্থী'} (${editingStudentId})`
                    : 'শিক্ষার্থী ভর্তি ফরম'}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isEditingStudent
                  ? 'প্রয়োজনীয় তথ্য সংশোধন করে নিচের "তথ্য আপডেট সংরক্ষণ করুন" বাটনে ক্লিক করুন।'
                  : 'সকল তথ্য যথাযথভাবে বাংলায় ও ইংরেজিতে পূরণ করুন (অটো জেনারেটেড আইডি ও প্রাথমিক ভর্তি রসিদ যুক্ত হবে)'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isEditingStudent && (
                <button
                  type="button"
                  onClick={handleCancelEditStudent}
                  className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900 font-semibold hover:bg-rose-100 transition cursor-pointer"
                >
                  <XCircle size={15} />
                  <span>বাতিল করুন</span>
                </button>
              )}
              <span className="text-xs font-mono font-bold px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-200 dark:border-indigo-800 self-start">
                আইডি: {isEditingStudent ? editingStudentId : generatedId}
              </span>
            </div>
          </div>

          <form onSubmit={handleAdmissionSubmit} className="space-y-6">
            {/* সেকশন ১: ইনস্টিটিউট রেকর্ড */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                ১. ইনস্টিটিউট রেকর্ড ও কোর্স
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    শিক্ষার্থী আইডি
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={isEditingStudent ? (editingStudentId || '') : generatedId}
                    className="w-full bg-slate-200/70 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs font-mono font-bold text-slate-700 dark:text-slate-300 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    ভর্তির তারিখ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.admissionDate}
                    onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    ব্যাচ নং <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ১৬তম ব্যাচ"
                    value={formData.batch}
                    onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                {/* ভর্তি ফরম / শিক্ষার্থী সম্পাদনায় শিক্ষাবর্ষের ম্যানুয়াল ইনপুট বক্স */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    শিক্ষাবর্ষ / সেশন (Session) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="যেমন: 2025-2026 বা 2026-2027"
                      value={formData.session}
                      onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-indigo-600 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 dark:text-white outline-none transition shadow-sm"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400">যে কোনো অতীত বা ভবিষ্যৎ সেশন টাইপ করা যাবে</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    কোর্সের নাম / টেকনোলজি <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.courseName}
                    onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)</option>
                    <option>ডিপ্লোমা ইন ডেন্টাল টেকনোলজি</option>
                    <option>ডিপ্লোমা ইন ফার্মেসি টেকনোলজি</option>
                    <option>ডিপ্লোমা ইন নার্সিং সায়েন্স ও মিডওয়াইফারি</option>
                    <option>ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং</option>
                    <option>ডিপ্লোমা ইন ইলেকট্রিক্যাল ইঞ্জিনিয়ারিং</option>
                    <option>ডিপ্লোমা ইন সিভিল ইঞ্জিনিয়ারিং</option>
                    <option>ডিপ্লোমা ইন মেকানিক্যাল ইঞ্জিনিয়ারিং</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    ভর্তিকৃত সেমিস্টার <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.currentSemester}
                    onChange={(e) => setFormData({ ...formData, currentSemester: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {availableSemesters.map((s, idx) => (
                      <option key={idx} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* সেকশন ২: ব্যক্তিগত তথ্য ও ছবি */}
            <div className="border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                ২. ব্যক্তিগত তথ্য ও দ্বিভাষিক বিবরণ
              </span>

              {/* ছবি আপলোড */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="w-20 h-20 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden flex items-center justify-center bg-white dark:bg-slate-900 shrink-0">
                  {formData.photo ? (
                    <img src={formData.photo} alt="Student" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="text-slate-400" size={24} />
                  )}
                </div>
                <div className="flex-1 space-y-1 text-center sm:text-left">
                  <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                    শিক্ষার্থীর পাসপোর্ট সাইজের ছবি আপলোড করুন
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-950 file:text-indigo-600 dark:file:text-indigo-300 hover:file:bg-indigo-100 cursor-pointer"
                  />
                  <p className="text-[10px] text-slate-400">JPG বা PNG ফরম্যাট (সর্বোচ্চ ২ মেগাবাইট)</p>
                </div>
              </div>

              {/* নাম (বাংলা ও ইংরেজি) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    শিক্ষার্থীর নাম (বাংলায়) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="বাংলায় পুরো নাম"
                    value={formData.nameBn}
                    onChange={(e) => setFormData({ ...formData, nameBn: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Student's Name (English Block) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="NAME IN CAPITAL LETTERS"
                    value={formData.nameEn}
                    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value.toUpperCase() })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs uppercase text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              {/* পিতার নাম */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    পিতার নাম (বাংলায়) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="পিতার নাম বাংলায়"
                    value={formData.fatherNameBn}
                    onChange={(e) => setFormData({ ...formData, fatherNameBn: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Father's Name (English) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="FATHER'S NAME IN ENGLISH"
                    value={formData.fatherNameEn}
                    onChange={(e) => setFormData({ ...formData, fatherNameEn: e.target.value.toUpperCase() })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs uppercase text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              {/* মাতার নাম */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    মাতার নাম (বাংলায়) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="মাতার নাম বাংলায়"
                    value={formData.motherNameBn}
                    onChange={(e) => setFormData({ ...formData, motherNameBn: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Mother's Name (English) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="MOTHER'S NAME IN ENGLISH"
                    value={formData.motherNameEn}
                    onChange={(e) => setFormData({ ...formData, motherNameEn: e.target.value.toUpperCase() })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs uppercase text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              {/* এনআইডি ও ফোন */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    শিক্ষার্থীর NID / জন্মনিবন্ধন <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="এনআইডি বা জন্মসনদ নং"
                    value={formData.studentNid}
                    onChange={(e) => setFormData({ ...formData, studentNid: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    পিতার এনআইডি নম্বর <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="পিতার এনআইডি নং"
                    value={formData.fatherNid}
                    onChange={(e) => setFormData({ ...formData, fatherNid: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    শিক্ষার্থীর মোবাইল নম্বর <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="017xxxxxxxx"
                    value={formData.studentPhone}
                    onChange={(e) => setFormData({ ...formData, studentPhone: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    অভিভাবকের মোবাইল নম্বর <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="018xxxxxxxx"
                    value={formData.guardianPhone}
                    onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* জাতীয়তা ও ধর্ম */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    জাতীয়তা
                  </label>
                  <input
                    type="text"
                    value={formData.nationality}
                    onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    ধর্ম
                  </label>
                  <select
                    value={formData.religion}
                    onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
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

            {/* সেকশন ৩: বর্তমান ও স্থায়ী ঠিকানা */}
            <div className="border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                ৩. ঠিকানার পূর্ণাঙ্গ বিবরণ
              </span>

              {/* বর্তমান ঠিকানা */}
              <div>
                <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-2">
                  বর্তমান ঠিকানা:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  <input
                    type="text"
                    placeholder="গ্রাম / রাস্তা / বাসা নং"
                    value={formData.presentAddress.village}
                    onChange={(e) => handleAddressChange('presentAddress', 'village', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="ইউনিয়ন / ওয়ার্ড"
                    value={formData.presentAddress.unionWard}
                    onChange={(e) => handleAddressChange('presentAddress', 'unionWard', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="পোস্ট অফিস"
                    value={formData.presentAddress.postOffice}
                    onChange={(e) => handleAddressChange('presentAddress', 'postOffice', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="উপজেলা / থানা"
                    value={formData.presentAddress.upazila}
                    onChange={(e) => handleAddressChange('presentAddress', 'upazila', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="জেলা"
                    value={formData.presentAddress.district}
                    onChange={(e) => handleAddressChange('presentAddress', 'district', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              {/* স্থায়ী ঠিকানা */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-300">স্থায়ী ঠিকানা:</h4>
                  <button
                    type="button"
                    onClick={copyPresentAddress}
                    className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Check size={13} />
                    <span>(বর্তমান ঠিকানার অনুরূপ করুন)</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  <input
                    type="text"
                    placeholder="গ্রাম / রাস্তা / বাসা নং"
                    value={formData.permanentAddress.village}
                    onChange={(e) => handleAddressChange('permanentAddress', 'village', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="ইউনিয়ন / ওয়ার্ড"
                    value={formData.permanentAddress.unionWard}
                    onChange={(e) => handleAddressChange('permanentAddress', 'unionWard', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="পোস্ট অফিস"
                    value={formData.permanentAddress.postOffice}
                    onChange={(e) => handleAddressChange('permanentAddress', 'postOffice', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="উপজেলা / থানা"
                    value={formData.permanentAddress.upazila}
                    onChange={(e) => handleAddressChange('permanentAddress', 'upazila', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="জেলা"
                    value={formData.permanentAddress.district}
                    onChange={(e) => handleAddressChange('permanentAddress', 'district', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>
            </div>

            {/* সেকশন ৪: শিক্ষাগত যোগ্যতা */}
            <div className="border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  ৪. শিক্ষাগত যোগ্যতা
                </span>
                <button
                  type="button"
                  onClick={handleAddQualification}
                  className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-bold cursor-pointer"
                >
                  <PlusCircle size={15} /> <span>নতুন সারি যোগ করুন</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="p-2.5 border-r border-slate-200 dark:border-slate-800">পরীক্ষার নাম</th>
                      <th className="p-2.5 border-r border-slate-200 dark:border-slate-800">স্কুল/কলেজের নাম</th>
                      <th className="p-2.5 border-r border-slate-200 dark:border-slate-800">বোর্ড</th>
                      <th className="p-2.5 border-r border-slate-200 dark:border-slate-800">পাশের সন</th>
                      <th className="p-2.5 border-r border-slate-200 dark:border-slate-800">প্রাপ্ত গ্রেড/সিজিপিএ</th>
                      <th className="p-2.5 text-center w-12">মুছুন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {formData.qualifications.map((q, idx) => (
                      <tr key={idx} className="bg-white dark:bg-slate-900">
                        <td className="p-1.5 border-r border-slate-200 dark:border-slate-800">
                          <input
                            type="text"
                            value={q.exam}
                            onChange={(e) => handleQualificationChange(idx, 'exam', e.target.value)}
                            className="w-full bg-transparent p-1 text-xs outline-none text-slate-900 dark:text-white"
                          />
                        </td>
                        <td className="p-1.5 border-r border-slate-200 dark:border-slate-800">
                          <input
                            type="text"
                            placeholder="প্রতিষ্ঠানের নাম"
                            value={q.institute}
                            onChange={(e) => handleQualificationChange(idx, 'institute', e.target.value)}
                            className="w-full bg-transparent p-1 text-xs outline-none text-slate-900 dark:text-white"
                            required
                          />
                        </td>
                        <td className="p-1.5 border-r border-slate-200 dark:border-slate-800">
                          <input
                            type="text"
                            value={q.board}
                            onChange={(e) => handleQualificationChange(idx, 'board', e.target.value)}
                            className="w-full bg-transparent p-1 text-xs outline-none text-slate-900 dark:text-white"
                          />
                        </td>
                        <td className="p-1.5 border-r border-slate-200 dark:border-slate-800">
                          <input
                            type="text"
                            value={q.passingYear}
                            onChange={(e) => handleQualificationChange(idx, 'passingYear', e.target.value)}
                            className="w-full bg-transparent p-1 text-xs outline-none font-mono text-slate-900 dark:text-white"
                          />
                        </td>
                        <td className="p-1.5 border-r border-slate-200 dark:border-slate-800">
                          <input
                            type="text"
                            placeholder="যেমন: 4.80"
                            value={q.gpa}
                            onChange={(e) => handleQualificationChange(idx, 'gpa', e.target.value)}
                            className="w-full bg-transparent p-1 text-xs outline-none font-mono font-bold text-indigo-600 dark:text-indigo-400"
                            required
                          />
                        </td>
                        <td className="p-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveQualification(idx)}
                            className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 p-1.5 rounded-lg transition cursor-pointer active:scale-95 inline-flex items-center justify-center"
                            title="সারিটি মুছুন"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* সাবমিট বাটন */}
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold py-3.5 rounded-xl text-xs transition shadow-md shadow-indigo-600/20 cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={18} />
              <span>
                {isEditingStudent
                  ? 'তথ্য আপডেট ও সংরক্ষণ করুন'
                  : 'শিক্ষার্থীর ভর্তি ফরম সাবমিট করুন ও আইডি যুক্ত করুন'}
              </span>
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Students Directory */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white dark:bg-[#0F172A] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">নিবন্ধিত শিক্ষার্থী তালিকা</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                শিক্ষার্থীর ভর্তি ফরম, পারিবারিক তথ্য, ঠিকানা, রেজাল্ট ও প্রশংসাপত্র দেখতে বা প্রিন্ট করতে "বিস্তারিত দেখুন" বাটনে ক্লিক করুন
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="নাম, আইডি, ব্যাচ বা কোর্স দিয়ে খুঁজুন..."
                value={studentSearchTerm}
                onChange={(e) => setStudentSearchTerm(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 pl-10 pr-4 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 uppercase font-bold text-slate-500 dark:text-slate-400 text-[11px]">
                  <tr>
                    <th className="p-3.5">শিক্ষার্থীর নাম</th>
                    <th className="p-3.5">আইডি ও কোর্স</th>
                    <th className="p-3.5">পিতার নাম</th>
                    <th className="p-3.5">ব্যাচ ও শিক্ষাবর্ষ</th>
                    <th className="p-3.5">মোবাইল</th>
                    <th className="p-3.5 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                        <td className="p-3.5 flex items-center gap-3">
                          <img
                            src={
                              student.photo ||
                              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'
                            }
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                            alt=""
                          />
                          <div>
                            <p
                              onClick={() => {
                                setSelectedStudent(student);
                                setViewMode('profile');
                              }}
                              className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                            >
                              {student.nameBn}
                            </p>
                            <span className="text-[11px] text-slate-400 font-mono uppercase">{student.nameEn}</span>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <span className="font-mono text-slate-800 dark:text-slate-200 font-bold">{student.id}</span>
                          <p className="text-[11px] text-slate-400 truncate max-w-[200px]">{student.courseName}</p>
                        </td>
                        <td className="p-3.5">
                          <p className="font-medium text-slate-800 dark:text-slate-200">{student.fatherNameBn}</p>
                          <span className="text-[10px] text-slate-400 font-mono">NID: {student.fatherNid}</span>
                        </td>
                        <td className="p-3.5">
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{student.batch}</p>
                          <span className="text-slate-400 text-[11px]">{student.session}</span>
                        </td>
                        <td className="p-3.5 font-mono text-slate-700 dark:text-slate-300">{student.studentPhone}</td>
                        <td className="p-3.5 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* প্রোফাইল / ভর্তি ফর্ম ভিউ */}
                            <button
                              title="বিস্তারিত প্রোফাইল ও ভর্তি ফরম"
                              onClick={() => {
                                setSelectedStudent(student);
                                setActiveReceipt(null);
                                setViewMode('profile');
                              }}
                              className="p-2 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 rounded-xl border border-indigo-200 dark:border-indigo-800 transition cursor-pointer"
                            >
                              <Printer size={15} />
                            </button>
                            {/* প্রশংসাপত্র */}
                            <button
                              title="প্রশংসাপত্র (Character Certificate)"
                              onClick={() => {
                                setSelectedStudent(student);
                                setActiveReceipt(null);
                                setViewMode('testimonial');
                              }}
                              className="p-2 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 rounded-xl border border-emerald-200 dark:border-emerald-800 transition cursor-pointer"
                            >
                              <Award size={15} />
                            </button>
                            {/* তথ্য সংশোধন */}
                            <button
                              title="শিক্ষার্থীর তথ্য সংশোধন (Edit)"
                              onClick={() => handleStartEditStudent(student)}
                              className="p-2 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-xl border border-blue-200 dark:border-blue-800 transition cursor-pointer"
                            >
                              <Edit3 size={15} />
                            </button>
                            {/* শিক্ষার্থী ডিলিট */}
                            <button
                              title="শিক্ষার্থীর সকল ডাটা মুছুন (Delete)"
                              onClick={() => handleDeleteStudent(student.id)}
                              className="p-2 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 rounded-xl border border-rose-200 dark:border-rose-800 transition cursor-pointer"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center p-8 text-slate-400 italic">
                        কোন শিক্ষার্থী পাওয়া যায়নি। নতুন শিক্ষার্থী ভর্তি ফরম পূরণ করুন।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Fee Collection Module */}
      {activeTab === 'fees' && (
        <div className="space-y-6">
          {/* Extension bar for Semesters and Dynamic Categories */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers size={16} className="text-indigo-600 dark:text-indigo-400" />
                <span>সেমিস্টার ও ফি খাত কনফিগারেশন</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">৮ সেমিস্টারের বেশি প্রয়োজন হলে বা নতুন ফি খাত বাড়াতে ব্যবহার করুন</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleAddSemester}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                <PlusCircle size={14} /> <span>অতিরিক্ত সেমিস্টার যুক্ত করুন</span>
              </button>
            </div>
          </div>

          {/* Dynamic Category Addition Form */}
          <form
            onSubmit={handleAddFeeCategory}
            className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 p-4 rounded-2xl flex flex-col sm:flex-row items-center gap-3 shadow-xs"
          >
            <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 whitespace-nowrap flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>নতুন আয়ের খাত যোগ করুন:</span>
            </span>
            <input
              type="text"
              placeholder="খাতের নাম লিখুন (যেমন: ল্যাব ফি, লাইব্রেরি ফি, জরিমানা ফি)"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 px-3.5 py-2 rounded-xl text-xs flex-1 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer shrink-0"
            >
              খাতটি তালিকায় যুক্ত করুন
            </button>
          </form>

          {/* Fee collection Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="col-span-1 bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 h-fit">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard size={18} className="text-indigo-600 dark:text-indigo-400" />
                  <span>{isEditingPayment ? `ফি সংশোধন (${feeCollection.trxId})` : 'ফি সংগ্রহ ফরম'}</span>
                </h3>
                {isEditingPayment && (
                  <button
                    type="button"
                    onClick={handleCancelEditPayment}
                    className="flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    <XCircle size={13} />
                    <span>বাতিল</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleCollectFee} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    শিক্ষার্থী নির্বাচন <span className="text-rose-500">*</span>
                  </label>
                  <select
                    disabled={isEditingPayment}
                    value={feeCollection.studentId}
                    onChange={(e) => {
                      const id = e.target.value;
                      const s = students.find((item) => item.id === id);
                      setFeeCollection({
                        ...feeCollection,
                        studentId: id,
                        semester: s?.currentSemester || feeCollection.semester
                      });
                    }}
                    className={`w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isEditingPayment ? 'bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-80' : ''
                    }`}
                    required
                  >
                    <option value="">-- শিক্ষার্থী সিলেক্ট করুন --</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameBn} ({s.id}) - {s.batch}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    আদায়ের খাত
                  </label>
                  <select
                    value={feeCollection.category}
                    onChange={(e) => setFeeCollection({ ...feeCollection, category: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {feeCategories.map((c, i) => (
                      <option key={i} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    সেমিস্টার
                  </label>
                  <select
                    value={feeCollection.semester}
                    onChange={(e) => setFeeCollection({ ...feeCollection, semester: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2.5 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {availableSemesters.map((sem, i) => (
                      <option key={i} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    টাকার পরিমাণ (৳) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={feeCollection.amount}
                    onChange={(e) => setFeeCollection({ ...feeCollection, amount: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2.5 rounded-xl text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="টাকার পরিমাণ লিখুন"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    জমার তারিখ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={feeCollection.date}
                    onChange={(e) => setFeeCollection({ ...feeCollection, date: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2.5 rounded-xl text-xs font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold py-3 rounded-xl text-xs transition cursor-pointer shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2"
                >
                  <Receipt size={16} />
                  <span>{isEditingPayment ? 'আপডেট সংরক্ষণ করুন' : 'টাকা জমা করুন ও রসিদ তৈরি করুন'}</span>
                </button>
              </form>
            </div>

            <div className="col-span-1 lg:col-span-2 space-y-6">
              {/* টেবিল ১: সকল লেনদেনের হিস্ট্রি ও নিয়ন্ত্রণ */}
              <div className="bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Receipt size={17} className="text-indigo-600 dark:text-indigo-400" />
                    <span>সকল লেনদেনের হিস্ট্রি ও ভাউচার নিয়ন্ত্রণ</span>
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400">
                    মোট লেনদেন: {allFeeTransactions.length} টি
                  </span>
                </div>
                <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 uppercase font-bold text-slate-500 dark:text-slate-400 text-[11px] z-10">
                      <tr>
                        <th className="p-3">ভাউচার নং</th>
                        <th className="p-3">তারিখ</th>
                        <th className="p-3">শিক্ষার্থী</th>
                        <th className="p-3">খাত ও সেমিস্টার</th>
                        <th className="p-3 text-right">পরিমাণ</th>
                        <th className="p-3 text-center">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {allFeeTransactions.length > 0 ? (
                        allFeeTransactions.map(({ student, payment }) => (
                          <tr key={payment.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="p-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              {payment.id}
                            </td>
                            <td className="p-3 font-mono text-slate-600 dark:text-slate-400">
                              {payment.date}
                            </td>
                            <td className="p-3">
                              <p className="font-bold text-slate-900 dark:text-white">{student.nameBn}</p>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {student.id} • {student.batch}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">
                                {payment.category}
                              </span>
                              <p className="text-[10px] text-slate-400">{payment.semester}</p>
                            </td>
                            <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              ৳{payment.amount.toLocaleString('bn-BD')}
                            </td>
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                {/* রসিদ প্রিন্ট */}
                                <button
                                  title="মানি রিসিট প্রিন্ট করুন"
                                  onClick={() => handlePrintReceipt(student, payment)}
                                  className="p-1.5 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 rounded-lg border border-indigo-200 dark:border-indigo-800 transition cursor-pointer"
                                >
                                  <Receipt size={14} />
                                </button>
                                {/* ভাউচার সংশোধন */}
                                <button
                                  title="ভাউচার সংশোধন করুন"
                                  onClick={() => handleStartEditPayment(student.id, payment)}
                                  className="p-1.5 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-lg border border-blue-200 dark:border-blue-800 transition cursor-pointer"
                                >
                                  <Edit3 size={14} />
                                </button>
                                {/* ভাউচার মুছুন */}
                                <button
                                  title="ভাউচার মুছে ফেলুন"
                                  onClick={() => handleDeletePayment(student.id, payment.id)}
                                  className="p-1.5 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 rounded-lg border border-rose-200 dark:border-rose-800 transition cursor-pointer"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="text-center p-6 text-slate-400 italic">
                            কোন লেনদেনের তথ্য পাওয়া যায়নি।
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* টেবিল ২: শিক্ষার্থীদের জমার রেকর্ড ও খতিয়ান */}
              <div className="bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <TrendingUp size={16} className="text-emerald-600 dark:text-emerald-400" />
                  <span>শিক্ষার্থীদের মোট জমার সারসংক্ষেপ ও খতিয়ান</span>
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 uppercase font-bold text-slate-500 dark:text-slate-400 text-[11px]">
                      <tr>
                        <th className="p-3">আইডি ও নাম</th>
                        <th className="p-3">কোর্স ও ব্যাচ</th>
                        <th className="p-3 text-right">মোট জমা টাকা</th>
                        <th className="p-3 text-center">লেনদেন সংখ্যা</th>
                        <th className="p-3 text-center">লেজার ভিউ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {students.map((s) => {
                        const total = s.payments.reduce((sum, p) => sum + p.amount, 0);
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="p-3 font-medium text-slate-900 dark:text-white">
                              <span
                                onClick={() => {
                                  setSelectedStudent(s);
                                  setViewMode('profile');
                                }}
                                className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                              >
                                {s.nameBn}
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono ml-2">({s.id})</span>
                            </td>
                            <td className="p-3">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">{s.batch}</span>
                              <p className="text-[10px] text-slate-400 truncate max-w-[160px]">{s.courseName}</p>
                            </td>
                            <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                              ৳{total.toLocaleString('bn-BD')}
                            </td>
                            <td className="p-3 text-center text-slate-600 dark:text-slate-400 font-semibold">
                              {s.payments.length} বার
                            </td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => {
                                  setSelectedStudent(s);
                                  setViewMode('profile');
                                }}
                                className="px-2.5 py-1 text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 transition cursor-pointer"
                              >
                                রসিদসমূহ
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Accounts Audit Report */}
      {activeTab === 'accounts' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp size={20} className="text-emerald-600 dark:text-emerald-400" />
                  <span>আদায়ের হিসাব ও অডিট</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  বাৎসরিক, মাসিক বা কাস্টম তারিখ রেঞ্জ অনুযায়ী হিসাব ফিল্টার করুন
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleExportCSV}
                  className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                >
                  <FileSpreadsheet size={15} />
                  <span>সিএসভি ডাউনলোড</span>
                </button>

                <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-2 rounded-xl text-right">
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold block">
                    নির্বাচিত সময়ের মোট আদায়
                  </span>
                  <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono">
                    ৳{totalCollectedIncome.toLocaleString('bn-BD')}
                  </p>
                </div>
              </div>
            </div>

            {/* ফিল্টার বাটনসমূহ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  হিসাবের ধরন
                </label>
                <select
                  value={reportFilter.filterType}
                  onChange={(e) => setReportFilter({ ...reportFilter, filterType: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="all">সর্বমোট হিসাব (All Time)</option>
                  <option value="yearly">বাৎসরিক হিসাব</option>
                  <option value="monthly">মাসিক হিসাব</option>
                  <option value="dateRange">কাস্টম তারিখ রেঞ্জ</option>
                </select>
              </div>

              {(reportFilter.filterType === 'yearly' || reportFilter.filterType === 'monthly') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">বছর</label>
                  <select
                    value={reportFilter.selectedYear}
                    onChange={(e) => setReportFilter({ ...reportFilter, selectedYear: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="2025">২০২৫</option>
                    <option value="2026">২০২৬</option>
                    <option value="2027">২০২৭</option>
                  </select>
                </div>
              )}

              {reportFilter.filterType === 'monthly' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">মাস</label>
                  <select
                    value={reportFilter.selectedMonth}
                    onChange={(e) => setReportFilter({ ...reportFilter, selectedMonth: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="01">জানুয়ারি</option>
                    <option value="02">ফেব্রুয়ারি</option>
                    <option value="03">মার্চ</option>
                    <option value="04">এপ্রিল</option>
                    <option value="05">মে</option>
                    <option value="06">জুন</option>
                    <option value="07">জুলাই</option>
                    <option value="08">আগস্ট</option>
                    <option value="09">সেপ্টেম্বর</option>
                    <option value="10">অক্টোবর</option>
                    <option value="11">নভেম্বর</option>
                    <option value="12">ডিসেম্বর</option>
                  </select>
                </div>
              )}

              {reportFilter.filterType === 'dateRange' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      শুরুর তারিখ
                    </label>
                    <input
                      type="date"
                      value={reportFilter.startDate}
                      onChange={(e) => setReportFilter({ ...reportFilter, startDate: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      শেষ তারিখ
                    </label>
                    <input
                      type="date"
                      value={reportFilter.endDate}
                      onChange={(e) => setReportFilter({ ...reportFilter, endDate: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-mono"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* হিসাব তালিকা */}
          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 uppercase font-bold text-slate-500 dark:text-slate-400 text-[11px]">
                  <tr>
                    <th className="p-3.5">তারিখ</th>
                    <th className="p-3.5">ভাউচার</th>
                    <th className="p-3.5">শিক্ষার্থী</th>
                    <th className="p-3.5">সেমিস্টার</th>
                    <th className="p-3.5">আদায়ের খাত</th>
                    <th className="p-3.5 text-right">পরিমাণ (টাকা)</th>
                    <th className="p-3.5 text-center print:hidden">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredPayments.length > 0 ? (
                    filteredPayments.map((pay, i) => {
                      const student = students.find((s) => s.id === pay.studentId);
                      return (
                        <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                          <td className="p-3.5 font-mono">{pay.date}</td>
                          <td className="p-3.5 font-mono text-indigo-600 dark:text-indigo-400 font-bold">{pay.id}</td>
                          <td className="p-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{pay.studentNameBn}</p>
                            <span className="text-[11px] text-slate-400">
                              {pay.batch} | {pay.studentId}
                            </span>
                          </td>
                          <td className="p-3.5">
                            <span className="inline-block px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">
                              {pay.semester}
                            </span>
                          </td>
                          <td className="p-3.5 font-medium text-slate-700 dark:text-slate-300">{pay.category}</td>
                          <td className="p-3.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                            ৳{pay.amount.toLocaleString('bn-BD')}
                          </td>
                          <td className="p-3.5 text-center print:hidden">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                title="মানি রিসিট প্রিন্ট করুন"
                                onClick={() => {
                                  if (student) handlePrintReceipt(student, pay);
                                }}
                                className="p-1.5 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 rounded-lg border border-indigo-200 dark:border-indigo-800 transition cursor-pointer"
                              >
                                <Receipt size={13} />
                              </button>
                              <button
                                title="ভাউচার সংশোধন করুন"
                                onClick={() => {
                                  handleStartEditPayment(pay.studentId, pay);
                                  setActiveTab('fees');
                                }}
                                className="p-1.5 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-lg border border-blue-200 dark:border-blue-800 transition cursor-pointer"
                              >
                                <Edit3 size={13} />
                              </button>
                              <button
                                title="ভাউচার মুছে ফেলুন"
                                onClick={() => handleDeletePayment(pay.studentId, pay.id)}
                                className="p-1.5 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 rounded-lg border border-rose-200 dark:border-rose-800 transition cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center p-8 text-slate-400 italic">
                        কোন লেনদেন রেকর্ড পাওয়া যায়নি
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* মডাল: ভর্তি ফর্ম, প্রোফাইল ও প্রশংসাপত্র */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in duration-150 print:static print:bg-transparent print:backdrop-blur-none print:p-0 print:m-0 print:block">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto border border-slate-200 dark:border-slate-800 print:border-none print:shadow-none print:max-h-none print:overflow-visible print:p-0 print:w-full print:max-w-none">
            {/* মডাল কন্ট্রোল বার */}
            <div className="flex justify-between items-center mb-6 pb-3 border-b border-slate-200 dark:border-slate-800 print:hidden">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setViewMode('profile')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    viewMode === 'profile'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  ভর্তি ফর্ম ও প্রোফাইল
                </button>
                <button
                  onClick={() => {
                    if (!activeReceipt && selectedStudent.payments.length > 0) {
                      setActiveReceipt(selectedStudent.payments[0]);
                    }
                    setViewMode('receipt');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    viewMode === 'receipt'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  <Receipt size={13} />
                  <span>মানি রিসিট (Receipt)</span>
                </button>
                <button
                  onClick={() => setViewMode('testimonial')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    viewMode === 'testimonial'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  প্রশংসাপত্র (Testimonial)
                </button>
                <button
                  onClick={() => setViewMode('result')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    viewMode === 'result'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  রেজাল্ট কার্ড
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  <Printer size={14} />
                  <span>প্রিন্ট করুন</span>
                </button>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg text-sm cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* প্রোফাইল / ভর্তি ফর্ম ভিউ */}
            {viewMode === 'profile' && (
              <div className="space-y-6 text-xs text-slate-700 dark:text-slate-300">
                <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-5 gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={
                        selectedStudent.photo ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'
                      }
                      className="w-20 h-20 rounded-2xl border-2 border-indigo-500/30 object-cover"
                      alt=""
                    />
                    <div>
                      <h2 className="text-xl font-black text-slate-900 dark:text-white">{selectedStudent.nameBn}</h2>
                      <p className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400">
                        {selectedStudent.nameEn}
                      </p>
                      <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold mt-1">
                        আইডি: {selectedStudent.id}
                      </p>
                      <p className="text-[11px] text-slate-400">কোর্স: {selectedStudent.courseName}</p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right text-xs bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    <p>
                      <strong>ব্যাচ:</strong> {selectedStudent.batch}
                    </p>
                    <p>
                      <strong>সেশন:</strong> {selectedStudent.session}
                    </p>
                    <p>
                      <strong>ভর্তির তারিখ:</strong> {selectedStudent.admissionDate}
                    </p>
                    <p>
                      <strong>বর্তমান সেমিস্টার:</strong> {selectedStudent.currentSemester}
                    </p>
                  </div>
                </div>

                {/* বিস্তারিত ইনফো গ্রিড */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-1.5 bg-slate-50/50 dark:bg-slate-800/30">
                    <h4 className="font-bold text-slate-900 dark:text-white mb-2 border-b border-slate-200 dark:border-slate-800 pb-1.5 flex items-center gap-1.5 text-xs">
                      <Building2 size={14} className="text-indigo-600 dark:text-indigo-400" />
                      <span>পারিবারিক ও ব্যক্তিগত তথ্য</span>
                    </h4>
                    <p>
                      <strong>পিতার নাম (বাংলা):</strong> {selectedStudent.fatherNameBn}
                    </p>
                    <p>
                      <strong>Father's Name (En):</strong> {selectedStudent.fatherNameEn}
                    </p>
                    <p>
                      <strong>মাতার নাম (বাংলা):</strong> {selectedStudent.motherNameBn}
                    </p>
                    <p>
                      <strong>Mother's Name (En):</strong> {selectedStudent.motherNameEn}
                    </p>
                    <p>
                      <strong>শিক্ষার্থীর NID/জন্মনিবন্ধন:</strong> <span className="font-mono">{selectedStudent.studentNid}</span>
                    </p>
                    <p>
                      <strong>পিতার NID নম্বর:</strong> <span className="font-mono">{selectedStudent.fatherNid}</span>
                    </p>
                    <p>
                      <strong>জাতীয়তা:</strong> {selectedStudent.nationality} | <strong>ধর্ম:</strong> {selectedStudent.religion}
                    </p>
                    <p>
                      <strong>শিক্ষার্থীর মোবাইল:</strong> <span className="font-mono">{selectedStudent.studentPhone}</span>
                    </p>
                    <p>
                      <strong>অভিভাবকের মোবাইল:</strong> <span className="font-mono">{selectedStudent.guardianPhone}</span>
                    </p>
                  </div>

                  <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-3 bg-slate-50/50 dark:bg-slate-800/30">
                    <h4 className="font-bold text-slate-900 dark:text-white mb-2 border-b border-slate-200 dark:border-slate-800 pb-1.5 flex items-center gap-1.5 text-xs">
                      <ShieldCheck size={14} className="text-indigo-600 dark:text-indigo-400" />
                      <span>ঠিকানার বিবরণ</span>
                    </h4>
                    <div className="space-y-1">
                      <strong className="text-indigo-600 dark:text-indigo-400 block font-bold">বর্তমান ঠিকানা:</strong>
                      <p className="text-slate-600 dark:text-slate-300">
                        গ্রাম: {selectedStudent.presentAddress.village}, ইউনিয়ন/ওয়ার্ড: {selectedStudent.presentAddress.unionWard},
                        ডাকঘর: {selectedStudent.presentAddress.postOffice}, উপজেলা: {selectedStudent.presentAddress.upazila}, জেলা: {selectedStudent.presentAddress.district}
                      </p>
                    </div>
                    <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <strong className="text-emerald-600 dark:text-emerald-400 block font-bold">স্থায়ী ঠিকানা:</strong>
                      <p className="text-slate-600 dark:text-slate-300">
                        গ্রাম: {selectedStudent.permanentAddress.village}, ইউনিয়ন/ওয়ার্ড: {selectedStudent.permanentAddress.unionWard},
                        ডাকঘর: {selectedStudent.permanentAddress.postOffice}, উপজেলা: {selectedStudent.permanentAddress.upazila}, জেলা: {selectedStudent.permanentAddress.district}
                      </p>
                    </div>
                  </div>
                </div>

                {/* শিক্ষাগত যোগ্যতা */}
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-1.5">
                    <BookOpen size={14} className="text-indigo-600 dark:text-indigo-400" />
                    <span>পূর্ববর্তী শিক্ষাগত যোগ্যতা</span>
                  </h4>
                  <table className="w-full text-left border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 font-bold">
                      <tr>
                        <th className="p-2.5 border-r border-slate-200 dark:border-slate-800">পরীক্ষার নাম</th>
                        <th className="p-2.5 border-r border-slate-200 dark:border-slate-800">স্কুল/কলেজ</th>
                        <th className="p-2.5 border-r border-slate-200 dark:border-slate-800">বোর্ড</th>
                        <th className="p-2.5 border-r border-slate-200 dark:border-slate-800">পাশের সন</th>
                        <th className="p-2.5">গ্রেড/সিজিপিএ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {selectedStudent.qualifications.map((q, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 border-r border-slate-200 dark:border-slate-800">{q.exam}</td>
                          <td className="p-2.5 border-r border-slate-200 dark:border-slate-800">{q.institute}</td>
                          <td className="p-2.5 border-r border-slate-200 dark:border-slate-800">{q.board}</td>
                          <td className="p-2.5 border-r border-slate-200 dark:border-slate-800 font-mono">{q.passingYear}</td>
                          <td className="p-2.5 font-bold font-mono text-indigo-600 dark:text-indigo-400">{q.gpa}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* ফি পরিশোধ বিবরণী */}
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-1.5">
                    <Receipt size={14} className="text-indigo-600 dark:text-indigo-400" />
                    <span>ফি পরিশোধ বিবরণী (Payment History)</span>
                  </h4>
                  <table className="w-full text-left border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 font-bold">
                      <tr>
                        <th className="p-2.5">তারিখ</th>
                        <th className="p-2.5">রশিদ/আইডি</th>
                        <th className="p-2.5">খাত</th>
                        <th className="p-2.5">সেমিস্টার</th>
                        <th className="p-2.5 text-right">টাকা</th>
                        <th className="p-2.5 text-center print:hidden">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {selectedStudent.payments.map((p, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-mono">{p.date}</td>
                          <td className="p-2.5 font-mono font-bold text-indigo-600 dark:text-indigo-400">{p.id}</td>
                          <td className="p-2.5">{p.category}</td>
                          <td className="p-2.5">{p.semester}</td>
                          <td className="p-2.5 text-right font-bold font-mono text-emerald-600 dark:text-emerald-400">
                            ৳{p.amount.toLocaleString('bn-BD')}
                          </td>
                          <td className="p-2.5 text-center print:hidden">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                title="এই ভাউচারের মানি রিসিট দেখুন ও প্রিন্ট করুন"
                                onClick={() => handlePrintReceipt(selectedStudent, p)}
                                className="p-1.5 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 rounded-lg border border-indigo-200 dark:border-indigo-800 transition cursor-pointer"
                              >
                                <Receipt size={13} />
                              </button>
                              <button
                                title="ভাউচার সংশোধন করুন"
                                onClick={() => {
                                  handleStartEditPayment(selectedStudent.id, p);
                                  setSelectedStudent(null);
                                  setActiveTab('fees');
                                }}
                                className="p-1.5 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-lg border border-blue-200 dark:border-blue-800 transition cursor-pointer"
                              >
                                <Edit3 size={13} />
                              </button>
                              <button
                                title="ভাউচার মুছে ফেলুন"
                                onClick={() => handleDeletePayment(selectedStudent.id, p.id)}
                                className="p-1.5 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 rounded-lg border border-rose-200 dark:border-rose-800 transition cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="text-right mt-2 font-black text-sm text-slate-900 dark:text-white">
                    মোট জমা: ৳{selectedStudent.payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString('bn-BD')}
                  </div>
                </div>
              </div>
            )}

            {/* মানি রিসিট (Money Receipt) ভিউ - প্রিন্ট ফ্রেন্ডলি */}
            {viewMode === 'receipt' && (
              <div className="p-6 sm:p-8 border-2 border-slate-300 dark:border-slate-700 rounded-2xl bg-white text-slate-900 font-sans print:border-none print:p-0">
                {(() => {
                  const receipt = activeReceipt || selectedStudent.payments[0] || {
                    id: 'REC-0000',
                    date: new Date().toISOString().split('T')[0],
                    category: 'সাধারণ ফি',
                    semester: selectedStudent.currentSemester,
                    amount: 0
                  };
                  const totalPaidByStudent = selectedStudent.payments.reduce((sum, p) => sum + p.amount, 0);

                  return (
                    <div className="space-y-6">
                      {/* রিসিট হেডার */}
                      <div className="border-b-2 border-slate-900 pb-4 text-center relative">
                        <div className="flex items-center justify-between">
                          <div className="text-left">
                            <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-100 border border-slate-300 rounded font-bold uppercase">
                              অফিস ও গ্রাহক কপি
                            </span>
                          </div>
                          <div className="text-center flex-1 pr-14">
                            <h1 className="text-xl sm:text-2xl font-black text-indigo-950 tracking-tight">
                              {INSTITUTE_CONFIG.name}
                            </h1>
                            <p className="text-xs font-semibold text-slate-600">{INSTITUTE_CONFIG.nameEn}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {INSTITUTE_CONFIG.address.fullAddress} • ফোন: {INSTITUTE_CONFIG.contacts.primaryPhone}
                            </p>
                          </div>
                        </div>

                        <div className="inline-block mt-3 px-6 py-1 bg-slate-900 text-white rounded-full text-xs font-bold uppercase tracking-wider">
                          ফি আদায়ের রসিদ / MONEY RECEIPT
                        </div>
                      </div>

                      {/* ভাউচার ও শিক্ষার্থীর সংক্ষিপ্ত তথ্য */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                        <div>
                          <span className="text-slate-500 block text-[10px] font-semibold uppercase">রসিদ / ভাউচার নং:</span>
                          <span className="font-mono font-bold text-indigo-700 text-sm">{receipt.id}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] font-semibold uppercase">জমার তারিখ:</span>
                          <span className="font-mono font-bold text-slate-800">{receipt.date}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] font-semibold uppercase">শিক্ষার্থী আইডি:</span>
                          <span className="font-mono font-bold text-slate-800">{selectedStudent.id}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] font-semibold uppercase">মোবাইল:</span>
                          <span className="font-mono font-bold text-slate-800">{selectedStudent.studentPhone}</span>
                        </div>
                      </div>

                      {/* শিক্ষার্থী ও কোর্সের বিবরণ */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border border-slate-200 p-4 rounded-xl">
                        <div className="space-y-1.5">
                          <p>
                            <strong className="text-slate-600">শিক্ষার্থীর নাম:</strong>{' '}
                            <span className="font-bold text-slate-900 text-sm">{selectedStudent.nameBn}</span>{' '}
                            <span className="text-slate-400 font-mono">({selectedStudent.nameEn})</span>
                          </p>
                          <p>
                            <strong className="text-slate-600">পিতার নাম:</strong> {selectedStudent.fatherNameBn}
                          </p>
                          <p>
                            <strong className="text-slate-600">মাতার নাম:</strong> {selectedStudent.motherNameBn}
                          </p>
                        </div>
                        <div className="space-y-1.5">
                          <p>
                            <strong className="text-slate-600">কোর্সের নাম:</strong>{' '}
                            <span className="font-semibold text-slate-900">{selectedStudent.courseName}</span>
                          </p>
                          <p>
                            <strong className="text-slate-600">ব্যাচ ও শিক্ষাবর্ষ:</strong>{' '}
                            {selectedStudent.batch} (সেশন: {selectedStudent.session})
                          </p>
                          <p>
                            <strong className="text-slate-600">বর্তমান সেমিস্টার:</strong>{' '}
                            <span className="font-semibold text-indigo-700">{selectedStudent.currentSemester}</span>
                          </p>
                        </div>
                      </div>

                      {/* ফি আদায়ের ছক */}
                      <table className="w-full text-left border border-slate-300 text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-300 font-bold text-slate-700">
                            <th className="p-2.5 border-r border-slate-300 text-center w-12">ক্র:</th>
                            <th className="p-2.5 border-r border-slate-300">আদায়ের খাত / বিবরণ (Particulars)</th>
                            <th className="p-2.5 border-r border-slate-300 text-center">সেমিস্টার</th>
                            <th className="p-2.5 text-right w-36">টাকার পরিমাণ (৳)</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-slate-200">
                            <td className="p-3 border-r border-slate-200 text-center font-mono">০১</td>
                            <td className="p-3 border-r border-slate-200 font-bold text-slate-900">
                              {receipt.category}
                            </td>
                            <td className="p-3 border-r border-slate-200 text-center font-medium">
                              {receipt.semester}
                            </td>
                            <td className="p-3 text-right font-mono font-bold text-sm text-slate-900">
                              ৳{receipt.amount.toLocaleString('bn-BD')}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 font-bold">
                            <td colSpan={3} className="p-3 border-r border-slate-300 text-right">
                              সর্বমোট গৃহীত অর্থ (Total Received):
                            </td>
                            <td className="p-3 text-right font-mono font-black text-base text-emerald-700">
                              ৳{receipt.amount.toLocaleString('bn-BD')}
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      {/* কথায় ও খতিয়ান সারসংক্ষেপ */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-indigo-50/60 border border-indigo-100 p-3.5 rounded-xl text-xs">
                        <div>
                          <span className="font-semibold text-slate-600">কথায় (টাকা): </span>
                          <span className="font-bold text-indigo-950">
                            {receipt.amount.toLocaleString('bn-BD')} টাকা মাত্র
                          </span>
                        </div>
                        <div className="font-semibold text-slate-700">
                          শিক্ষার্থীর মোট পরিশোধিত ফি: <span className="font-bold text-emerald-700 font-mono">৳{totalPaidByStudent.toLocaleString('bn-BD')}</span>
                        </div>
                      </div>

                      {/* স্বাক্ষরের স্থান */}
                      <div className="flex justify-between items-end text-xs pt-16 border-t border-slate-200 mt-10">
                        <div className="text-center">
                          <div className="w-36 border-b border-slate-500 mb-1"></div>
                          <span className="font-medium text-slate-600">শিক্ষার্থীর / অভিভাবকের স্বাক্ষর</span>
                        </div>
                        <div className="text-center">
                          <div className="w-36 border-b border-slate-500 mb-1"></div>
                          <span className="font-medium text-slate-600">আদায়কারী / ক্যাশিয়ার</span>
                        </div>
                        <div className="text-center">
                          <div className="w-40 border-b border-slate-900 mb-1"></div>
                          <span className="font-bold text-slate-900 block">{getStoredPrincipalProfile().name}</span>
                          <span className="text-[10px] text-slate-600 block">{getStoredPrincipalProfile().designation}</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-center text-slate-400 pt-3 border-t border-dotted border-slate-200 print:block">
                        * এটি কম্পিউটার জেনারেটেড ডিজিটাল রসিদ। যেকোনো অনুসন্ধানের জন্য রসিদ নম্বরটি সংরক্ষণ করুন।
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* প্রশংসাপত্র ভিউ */}
            {viewMode === 'testimonial' && (
              <div className="p-8 sm:p-10 border-4 border-double border-slate-400 rounded-2xl bg-white text-slate-900 font-serif text-center relative print:border-4 print:p-6">
                <div className="mb-6 pb-4 border-b border-slate-300">
                  <h1 className="text-2xl font-black text-slate-900">{INSTITUTE_CONFIG.name}</h1>
                  <p className="text-xs text-slate-600">{INSTITUTE_CONFIG.nameEn}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{INSTITUTE_CONFIG.address.fullAddress}</p>
                  <div className="inline-block mt-3 px-6 py-1 border-y-2 border-slate-800 text-lg font-bold uppercase tracking-widest font-sans">
                    প্রশংসাপত্র / Character Certificate
                  </div>
                  <p className="text-xs text-slate-500 mt-2 font-mono">স্মারক নং: প্রশং/২০২৬/{selectedStudent.id}</p>
                </div>

                <p className="text-sm leading-loose text-slate-800 text-justify mb-6 font-sans indent-8">
                  এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, <strong>{selectedStudent.nameBn}</strong> ({selectedStudent.nameEn}), পিতা:{' '}
                  <strong>{selectedStudent.fatherNameBn}</strong>, মাতা: <strong>{selectedStudent.motherNameBn}</strong>, গ্রাম:{' '}
                  {selectedStudent.permanentAddress.village}, ডাকঘর: {selectedStudent.permanentAddress.postOffice}, উপজেলা:{' '}
                  {selectedStudent.permanentAddress.upazila}, জেলা: {selectedStudent.permanentAddress.district}। সে এই প্রতিষ্ঠানের{' '}
                  <strong>{selectedStudent.courseName}</strong> কোর্সের <strong>{selectedStudent.batch}</strong> ব্যাচের এবং শিক্ষাবর্ষ{' '}
                  <strong>{selectedStudent.session}</strong>-এর একজন নিয়মিত শিক্ষার্থী। তার ছাত্র আইডি নং:{' '}
                  <strong className="font-mono">{selectedStudent.id}</strong>।
                </p>
                <p className="text-sm leading-loose text-slate-800 text-justify mb-12 font-sans indent-8">
                  অধ্যয়নকালে সে প্রতিষ্ঠানের নিয়ম-শৃঙ্খলা ও নৈতিক মূল্যবোধ বজায় রেখেছে। রাষ্ট্রবিরোধী বা প্রতিষ্ঠানবিরোধী কোনো কার্যকলাপে তার সম্পৃক্ততা পাওয়া যায়নি। তাহার নৈতিক চরিত্র প্রশংসনীয়।
                </p>

                <p className="text-sm text-left mb-14 font-sans">আমরা তাহার ভবিষ্যৎ জীবনের সর্বাঙ্গীন উন্নতি ও সাফল্য কামনা করি।</p>

                <div className="flex justify-between items-end text-xs pt-10 border-t border-slate-300 font-sans">
                  <span>প্রদানের তারিখ: {new Date().toLocaleDateString('bn-BD')}</span>
                  <div className="text-center">
                    <div className="w-40 border-b border-slate-600 mb-1"></div>
                    <span className="font-bold block">{getStoredPrincipalProfile().name}</span>
                    <span className="text-[10px] text-slate-600 block">{getStoredPrincipalProfile().designation}</span>
                  </div>
                </div>
              </div>
            )}

            {/* রেজাল্ট কার্ড ভিউ */}
            {viewMode === 'result' && (
              <div className="p-6 sm:p-8 border border-slate-300 rounded-2xl bg-white text-slate-900 font-sans print:border-none print:p-0">
                <div className="text-center border-b pb-4 mb-5">
                  <h1 className="text-lg font-bold text-indigo-900">{INSTITUTE_CONFIG.name}</h1>
                  <p className="text-xs text-slate-500">{INSTITUTE_CONFIG.address.fullAddress}</p>
                  <h2 className="text-base font-black uppercase tracking-wider mt-2 border-t pt-2 text-slate-800">
                    একাডেমিক রেজাল্ট কার্ড (Grade Sheet)
                  </h2>
                  <p className="text-xs text-slate-500">
                    ব্যাচ: {selectedStudent.batch} | শিক্ষাবর্ষ: {selectedStudent.session}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs mb-5 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div>
                    <p><strong>শিক্ষার্থীর নাম:</strong> {selectedStudent.nameBn} ({selectedStudent.nameEn})</p>
                    <p><strong>আইডি নম্বর:</strong> <span className="font-mono font-bold">{selectedStudent.id}</span></p>
                    <p><strong>পিতার নাম:</strong> {selectedStudent.fatherNameBn}</p>
                  </div>
                  <div>
                    <p><strong>কোর্স:</strong> {selectedStudent.courseName}</p>
                    <p><strong>বর্তমান সেমিস্টার:</strong> {selectedStudent.currentSemester}</p>
                    <p><strong>মোবাইল নম্বর:</strong> <span className="font-mono">{selectedStudent.studentPhone}</span></p>
                  </div>
                </div>

                <table className="w-full text-left border text-xs mb-5 border-collapse">
                  <thead>
                    <tr className="border-b bg-slate-100 font-bold">
                      <th className="p-2.5 border-r">বিষয়ের নাম</th>
                      <th className="p-2.5 border-r text-center">নম্বর</th>
                      <th className="p-2.5 text-center">গ্রেড</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedStudent.subjects || [
                      { name: 'ক্লিনিক্যাল বিষয়ভিত্তিক স্টাডি', marks: 86, grade: 'A+' },
                      { name: 'টেকনোলজি প্র্যাকটিকাম', marks: 82, grade: 'A+' },
                      { name: 'পেশাগত নৈতিকতা ও স্বাস্থ্যবিধি', marks: 78, grade: 'A' }
                    ]).map((sub, i) => (
                      <tr key={i} className="border-b">
                        <td className="p-2.5 border-r">{sub.name}</td>
                        <td className="p-2.5 border-r text-center font-mono">{sub.marks}</td>
                        <td className="p-2.5 text-center font-bold text-indigo-700">{sub.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex justify-between items-center text-sm font-bold bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                  <span>ফলাফল স্ট্যাটাস: <strong className="text-emerald-600">উত্তীর্ণ (Passed)</strong></span>
                  <div>
                    সিজিপিএ (CGPA): <span className="text-indigo-700 font-mono text-base font-black">{selectedStudent.gpa || '3.88'}</span> / ৪.০০
                  </div>
                </div>

                <div className="flex justify-between items-end text-xs pt-10 mt-8 border-t border-slate-300">
                  <span>ইস্যুর তারিখ: {new Date().toLocaleDateString('bn-BD')}</span>
                  <div className="text-center">
                    <div className="w-32 border-b border-slate-500 mb-1"></div>
                    <span>পরীক্ষা নিয়ন্ত্রক / অধ্যক্ষ</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export { ComprehensiveStudentApp as StudentManagementApp, ComprehensiveStudentApp as EnterpriseSchoolManagementApp };
