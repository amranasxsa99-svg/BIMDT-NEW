import React, { useState } from 'react';
import {
  X,
  User,
  BookOpen,
  Users,
  FileText,
  CreditCard,
  Upload,
  CheckCircle2,
  Calendar,
  Save,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Info,
  Check,
  AlertCircle,
  FileCheck,
  Building,
  Phone,
  Mail,
  MapPin,
  Shield,
  Clock,
  DollarSign,
  Award,
} from 'lucide-react';
import { Student } from '../../types';

interface NewStudentRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveStudent: (student: Student) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
}

export const NewStudentRegistrationModal: React.FC<NewStudentRegistrationModalProps> = ({
  isOpen,
  onClose,
  onSaveStudent,
  showToast,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSameAddress, setIsSameAddress] = useState<boolean>(false);
  const [autoGenId, setAutoGenId] = useState<boolean>(true);
  const [customStudentId, setCustomStudentId] = useState<string>('2026-CSE-912');
  const [uploadedFiles, setUploadedFiles] = useState<{ [key: string]: { name: string; size: string; status: string } }>({
    transcript: { name: 'HighSchool_Transcript_Final.pdf', size: '1.8 MB', status: 'Uploaded' },
    birthCert: { name: 'BirthCertificate_Attested.pdf', size: '1.2 MB', status: 'Uploaded' },
  });

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Personal & Basic Information
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    fullName: 'Sophia Elena Martinez',
    dob: '2005-04-18',
    gender: 'Female',
    bloodGroup: 'O+',
    nidOrBirthCert: 'NID-99201948102',
    religion: 'Christianity',
    countryCode: '+1 (US)',
    phone: '+1 555-492-9102',
    email: 'sophia.martinez@example.com',
    presentAddress: 'Apt 4B, 742 Evergreen Terrace, Springfield, IL 62704',
    permanentAddress: 'Apt 4B, 742 Evergreen Terrace, Springfield, IL 62704',

    // Step 2: Academic & Admission Details
    admissionDate: new Date().toISOString().split('T')[0],
    department: 'Computer Science & Engineering',
    academicProgram: 'B.Tech in Computer Science (4-Year)',
    batch: '2026-2030',
    section: 'Section A',
    rollNumber: 'CSE-042',
    previousInstitution: 'Oakridge Senior High School',
    previousGpa: '3.92 / 4.00 (96.5%)',
    extracurriculars: ['Robotics Club', 'Debate Society', 'Basketball Team'],

    // Step 3: Guardian & Contact Details
    fatherName: 'Carlos Martinez',
    fatherOccupation: 'Senior Systems Architect',
    fatherPhone: '+1 555-901-4412',
    fatherEmail: 'carlos.martinez@techcorp.io',

    motherName: 'Elena Ramos Martinez',
    motherOccupation: 'Clinical Pediatrician',
    motherPhone: '+1 555-901-4413',

    localGuardianName: 'Dr. Alejandro Martinez',
    localGuardianRelation: 'Paternal Uncle',
    localGuardianPhone: '+1 555-832-1100',
    emergencyAddress: '912 Birchwood Lane, Springfield, IL 62704',

    // Step 4: Fee & Declaration
    feePlan: 'Standard Semester Tuition',
    paymentMethod: 'Pay Now (Online)', // 'Pay Now (Online)' | 'Pay at Counter (Cash/Slip)' | 'Waive / Scholarship Applied'
    scholarshipPercent: 15,
    confirmDeclaration: true,
  });

  if (!isOpen) return null;

  const steps = [
    { id: 1, label: '১. প্রাথমিক তথ্য', sub: 'ব্যক্তিগত প্রোফাইল ও যোগাযোগ' },
    { id: 2, label: '২. শিক্ষা ও শ্রেণি', sub: 'বিভাগ, ব্যাচ ও পূর্বতন রেকর্ড' },
    { id: 3, label: '৩. অভিভাবকের বিবরণ', sub: 'পিতা-মাতা ও জরুরি যোগাযোগ' },
    { id: 4, label: '৪. নথিপত্র ও ফি', sub: 'ভেরিফিকেশন ও ভর্তি ফি প্রদান' },
  ];

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSaveDraft = () => {
    showToast('খসড়া সংরক্ষিত', 'রেজিস্ট্রেশনের তথ্য লোকাল ওয়ার্কস্পেসে সংরক্ষিত হয়েছে।', 'info');
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.confirmDeclaration) {
      showToast('ভ্যালিডেশন ত্রুটি', 'জমা দেওয়ার পূর্বে অনুগ্রহ করে অঙ্গীকারনামায় টিক চিহ্ন দিন।', 'error');
      return;
    }

    const nameParts = formData.fullName.trim().split(' ');
    const firstName = nameParts[0] || 'শিক্ষার্থী';
    const lastName = nameParts.slice(1).join(' ') || 'ক্যান্ডিডেট';

    const newStudent: Student = {
      id: `stu-${Date.now()}`,
      enrollmentNo: autoGenId ? `2026-${formData.department.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}` : customStudentId,
      firstName,
      lastName,
      email: formData.email,
      phone: formData.phone,
      department: formData.department,
      batch: formData.batch,
      semester: 1,
      section: formData.section.replace('Section ', ''),
      status: 'Active',
      cgpa: 0.0,
      attendancePercent: 100,
      bloodGroup: formData.bloodGroup,
      gender: formData.gender as any,
      dob: formData.dob,
      avatarUrl: formData.avatarUrl,
      guardian: {
        name: formData.fatherName || formData.motherName || formData.localGuardianName,
        relation: 'Father',
        phone: formData.fatherPhone || formData.motherPhone || formData.localGuardianPhone,
        email: formData.fatherEmail || 'guardian@example.com',
        address: formData.permanentAddress,
      },
      academicHistory: [
        {
          exam: 'এইচএসসি / এ-লেভেল সমমান',
          institution: formData.previousInstitution,
          year: '2026',
          percentageOrGpa: formData.previousGpa,
        },
      ],
      feeHistory: [
        {
          id: `inv-adm-${Date.now()}`,
          title: 'ফল ২০২৬ ভর্তি ও রেজিস্ট্রেশন ফি',
          amount: 2450,
          paidAmount: formData.paymentMethod === 'Pay Now (Online)' ? 2450 : 0,
          status: formData.paymentMethod === 'Pay Now (Online)' ? 'Paid' : 'Pending',
          dueDate: '2026-09-15',
          invoiceNo: `INV-2026-ADM-${Math.floor(1000 + Math.random() * 9000)}`,
        },
      ],
      disciplineLogs: [],
      documents: [
        { name: 'HighSchool_Transcript_Final.pdf', type: 'PDF', size: '1.8 MB', uploadedDate: '2026-08-28', verified: true },
        { name: 'BirthCertificate_Attested.pdf', type: 'PDF', size: '1.2 MB', uploadedDate: '2026-08-28', verified: true },
      ],
    };

    onSaveStudent(newStudent);
    showToast(
      'রেজিস্ট্রেশন সম্পন্ন',
      `শিক্ষার্থী ${newStudent.firstName} ${newStudent.lastName} এর রেজিস্ট্রেশন সফল হয়েছে। আইডি: ${newStudent.enrollmentNo}`,
      'success'
    );
    onClose();
  };

  const handleFileUpload = (docKey: string) => {
    setUploadedFiles((prev) => ({
      ...prev,
      [docKey]: {
        name: `${docKey}_verified_${Date.now().toString().slice(-4)}.pdf`,
        size: '1.4 MB',
        status: 'Uploaded',
      },
    }));
    showToast('ফাইল আপলোড হয়েছে', `ডকুমেন্ট ক্লাউড ভেরিফিকেশনের জন্য যুক্ত করা হয়েছে।`, 'info');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl w-full max-w-4xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden my-auto">
        
        {/* =========================================================================
            1. HEADER BAR
           ========================================================================= */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  নতুন শিক্ষার্থী ভর্তি ফরম
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  শিক্ষাবর্ষ ২০২৬-২০২৭
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                কেন্দ্রীয় স্টুডেন্ট ইনফরমেশন সিস্টেম (SIS) ম্যাট্রিকুলেশন ও ভর্তি প্রক্রিয়া
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 transition shadow-xs"
            >
              <Save className="w-3.5 h-3.5 text-slate-400" />
              <span>খসড়া সংরক্ষণ</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition"
              aria-label="Close Registration Form"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* =========================================================================
            2. TOP STEPPER INDICATOR (PROGRESS BAR)
           ========================================================================= */}
        <div className="px-6 py-3.5 bg-white dark:bg-[#0F172A] border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {steps.map((step) => {
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setCurrentStep(step.id)}
                  className={`flex items-center gap-2.5 p-2 rounded-xl text-left transition ${
                    isActive
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                      : isCompleted
                      ? 'bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      : 'border border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition ${
                      isActive
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : isCompleted
                        ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 font-bold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isCompleted ? <Check className="w-4 h-4" /> : step.id}
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-xs font-bold truncate">{step.label}</div>
                    <div className="text-[10px] text-slate-400 truncate hidden md:block">{step.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            3. FORM CONTENT AREA (2-COLUMN GRID SYSTEM)
           ========================================================================= */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* STEP 1: PERSONAL & BASIC INFORMATION */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>ব্যক্তিগত প্রোফাইল ও জাতীয় পরিচয়</span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      ধাপ ১ / ৪
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    শিক্ষার্থীর পূর্ণ নাম, জন্ম সনদ/জাতীয় পরিচয়পত্র নম্বর ও যোগাযোগের ঠিকানা প্রদান করুন।
                  </p>
                </div>
              </div>

              {/* Profile Photo Upload Zone */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-4">
                <img
                  src={formData.avatarUrl}
                  alt="Student Avatar"
                  className="w-16 h-16 rounded-xl object-cover ring-2 ring-emerald-500/30 shrink-0"
                />
                <div className="space-y-1 text-center sm:text-left flex-1">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center sm:justify-start gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-emerald-500" />
                    <span>শিক্ষার্থীর ছবি আপলোড করুন</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    ছবি টেনে এনে ড্রপ করুন অথবা ব্রাউজ করুন। সর্বোচ্চ ২MB (JPG, PNG)।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => showToast('ছবি যুক্ত হয়েছে', 'প্রোফাইল ছবি সিঙ্ক সম্পন্ন।', 'info')}
                  className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 transition shrink-0"
                >
                  ফাইল বাছাই করুন
                </button>
              </div>

              {/* 2-Column Form Fields */}
              <div className="space-y-4">
                {/* Row 1: Full Name | Date of Birth */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      শিক্ষার্থীর পূর্ণ নাম <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="যেমন: সোফিয়া এলিনা মার্টিনেজ"
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      জন্ম তারিখ <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.dob}
                      onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Row 2: Gender | Blood Group */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      লিঙ্গ <span className="text-rose-500">*</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2 mt-1.5">
                      {[
                        { key: 'Male', label: 'পুরুষ' },
                        { key: 'Female', label: 'মহিলা' },
                        { key: 'Other', label: 'অন্যান্য' },
                      ].map((g) => (
                        <button
                          key={g.key}
                          type="button"
                          onClick={() => setFormData({ ...formData, gender: g.key })}
                          className={`py-2 rounded-lg text-xs font-semibold border transition ${
                            formData.gender === g.key
                              ? 'bg-emerald-500 text-white border-emerald-500'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      রক্তের গ্রুপ <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.bloodGroup}
                      onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Row 3: National ID / Birth Cert No | Religion */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      জাতীয় পরিচয়পত্র / জন্ম নিবন্ধন নম্বর <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.nidOrBirthCert}
                      onChange={(e) => setFormData({ ...formData, nidOrBirthCert: e.target.value })}
                      placeholder="যেমন: 19982091823901"
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      ধর্ম
                    </label>
                    <select
                      value={formData.religion}
                      onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Islam">ইসলাম</option>
                      <option value="Christianity">খ্রিস্টধর্ম</option>
                      <option value="Hinduism">হিন্দুধর্ম</option>
                      <option value="Buddhism">বৌদ্ধধর্ম</option>
                      <option value="Other / Not Specified">অন্যান্য / নির্দিষ্ট নয়</option>
                    </select>
                  </div>
                </div>

                {/* Row 4: Phone Number | Email Address */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      মোবাইল নম্বর <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex gap-2 mt-1.5">
                      <input
                        type="text"
                        value={formData.countryCode}
                        onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                        className="w-24 px-2.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-center"
                      />
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+880 1700-000000"
                        className="flex-1 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      ইমেইল ঠিকানা <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="sophia.m@example.com"
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Row 5: Present Address | Permanent Address */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      বর্তমান ঠিকানা <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={formData.presentAddress}
                      onChange={(e) => setFormData({ ...formData, presentAddress: e.target.value })}
                      placeholder="রাস্তা, বাড়ি নম্বর, থানা, জেলা, পোস্ট কোড"
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        স্থায়ী ঠিকানা <span className="text-rose-500">*</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 cursor-pointer font-medium">
                        <input
                          type="checkbox"
                          checked={isSameAddress}
                          onChange={(e) => {
                            setIsSameAddress(e.target.checked);
                            if (e.target.checked) {
                              setFormData((prev) => ({ ...prev, permanentAddress: prev.presentAddress }));
                            }
                          }}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>বর্তমান ঠিকানার অনুরূপ</span>
                      </label>
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={isSameAddress ? formData.presentAddress : formData.permanentAddress}
                      onChange={(e) => setFormData({ ...formData, permanentAddress: e.target.value })}
                      placeholder="স্থায়ী বসবাসের ঠিকানা"
                      disabled={isSameAddress}
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: ACADEMIC & ADMISSION DETAILS */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>একাডেমিক এনরোলমেন্ট ও বিভাগ নির্ধারণ</span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      ধাপ ২ / ৪
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    ডিগ্রি প্রোগ্রাম, ব্যাচ, রোল নম্বর এবং পূর্ববর্তী জিপিএ রেকর্ড নির্ধারণ করুন।
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Row 1: Admission Date | Student ID / Roll Auto-generated toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      ভর্তির তারিখ <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.admissionDate}
                      onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        শিক্ষার্থী আইডি / রোল নম্বর
                      </label>
                      <label className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 cursor-pointer font-medium">
                        <input
                          type="checkbox"
                          checked={autoGenId}
                          onChange={(e) => setAutoGenId(e.target.checked)}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>স্বয়ংক্রিয় আইডি তৈরি</span>
                      </label>
                    </div>
                    {autoGenId ? (
                      <div className="mt-1.5 px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-lg text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                        <span>2026-CSE-[স্বয়ংক্রিয় সিকোয়েন্স]</span>
                        <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={customStudentId}
                        onChange={(e) => setCustomStudentId(e.target.value)}
                        placeholder="যেমন: 2026-CSE-912"
                        className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    )}
                  </div>
                </div>

                {/* Row 2: Department / Branch | Academic Program / Class */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      বিভাগ / অনুষদ <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Computer Science & Engineering">কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং</option>
                      <option value="Electronics & Communication">ইলেকট্রনিক্স অ্যান্ড কমিউনিকেশন</option>
                      <option value="Mechanical & Automation Engg">মেকানিক্যাল অ্যান্ড অটোমেশন</option>
                      <option value="School of Business & Economics">ব্যবসায় প্রশাসন অনুষদ</option>
                      <option value="Civil & Environmental Engineering">সিভিল অ্যান্ড এনভায়রনমেন্টাল</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      ডিগ্রি / প্রোগ্রাম <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.academicProgram}
                      onChange={(e) => setFormData({ ...formData, academicProgram: e.target.value })}
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="B.Tech in Computer Science (4-Year)">বি.টেক / বিএসসি ইন সিএসই (৪ বছর)</option>
                      <option value="B.Tech in Artificial Intelligence & Data (4-Year)">বি.টেক ইন এআই অ্যান্ড ডাটা (৪ বছর)</option>
                      <option value="B.Sc in Electrical Engineering (4-Year)">বিএসসি ইন ট্রিপল-ই (৪ বছর)</option>
                      <option value="Bachelor of Business Administration (BBA)">ব্যাচেলর অব বিজনেস অ্যাডমিনিস্ট্রেশন (বিবিএ)</option>
                      <option value="Master of Science in Cybersecurity (2-Year)">এমএসসি ইন সাইবার সিকিউরিটি (২ বছর)</option>
                    </select>
                  </div>
                </div>

                {/* Row 3: Section / Batch | Roll Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      ব্যাচ ও সেকশন নির্ধারণ <span className="text-rose-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2 mt-1.5">
                      <select
                        value={formData.batch}
                        onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                        className="px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold"
                      >
                        <option value="2026-2030">ব্যাচ ২০২৬-২০৩০</option>
                        <option value="2025-2029">ব্যাচ ২০২৫-২০২৯</option>
                        <option value="2024-2028">ব্যাচ ২০২৪-২০২৮</option>
                      </select>

                      <select
                        value={formData.section}
                        onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                        className="px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold"
                      >
                        <option value="Section A">সেকশন A</option>
                        <option value="Section B">সেকশন B</option>
                        <option value="Section C">সেকশন C</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      শ্রেণি রোল নম্বর <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.rollNumber}
                      onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                      placeholder="যেমন: CSE-042"
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Row 4: Previous Institution Name | Previous Grade / GPA */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      পূর্ববর্তী শিক্ষা প্রতিষ্ঠানের নাম
                    </label>
                    <input
                      type="text"
                      value={formData.previousInstitution}
                      onChange={(e) => setFormData({ ...formData, previousInstitution: e.target.value })}
                      placeholder="যেমন: ওকরিজ হাই স্কুল ও কলেজ"
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      পূর্ববর্তী পরীক্ষার ফলাফল / জিপিএ
                    </label>
                    <input
                      type="text"
                      value={formData.previousGpa}
                      onChange={(e) => setFormData({ ...formData, previousGpa: e.target.value })}
                      placeholder="যেমন: ৫.০০ / ৫.০০ (৯৫%)"
                      className="w-full mt-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Row 5: Extracurricular Activities / Special Needs */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    সহশিক্ষা কার্যক্রম ও বিশেষ সুবিধাসমূহ
                  </label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {[
                      { key: 'Robotics Club', label: 'রোবোটিক্স ক্লাব' },
                      { key: 'Debate Society', label: 'ডিবেট সোসাইটি' },
                      { key: 'Basketball Team', label: 'বাস্কেটবল টিম' },
                      { key: 'Coding League', label: 'কোডিং ক্লাব' },
                      { key: 'Orchestra', label: 'সাংস্কৃতিক দল' },
                      { key: 'Hostel Residency', label: 'হোস্টেল সিট' },
                    ].map((tag) => {
                      const selected = formData.extracurriculars.includes(tag.key);
                      return (
                        <button
                          key={tag.key}
                          type="button"
                          onClick={() => {
                            if (selected) {
                              setFormData({
                                ...formData,
                                extracurriculars: formData.extracurriculars.filter((t) => t !== tag.key),
                              });
                            } else {
                              setFormData({
                                ...formData,
                                extracurriculars: [...formData.extracurriculars, tag.key],
                              });
                            }
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ${
                            selected
                              ? 'bg-emerald-500 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3" />}
                          <span>{tag.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: GUARDIAN & CONTACT DETAILS */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>পিতা-মাতা, অভিভাবক ও জরুরি যোগাযোগ</span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      ধাপ ৩ / ৪
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    পিতা, মাতা ও স্থানীয় অভিভাবকের জরুরি যোগাযোগের তথ্য নিবন্ধন করুন।
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {/* Section A: Father's Information */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-500" />
                    <span>পিতার তথ্যাবলী</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">পিতার পূর্ণ নাম *</label>
                      <input
                        type="text"
                        required
                        value={formData.fatherName}
                        onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">পেশা / পদবি</label>
                      <input
                        type="text"
                        value={formData.fatherOccupation}
                        onChange={(e) => setFormData({ ...formData, fatherOccupation: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">ফোন নম্বর *</label>
                      <input
                        type="tel"
                        required
                        value={formData.fatherPhone}
                        onChange={(e) => setFormData({ ...formData, fatherPhone: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">ইমেইল ঠিকানা</label>
                      <input
                        type="email"
                        value={formData.fatherEmail}
                        onChange={(e) => setFormData({ ...formData, fatherEmail: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Section B: Mother's Information */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-500" />
                    <span>মাতার তথ্যাবলী</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">মাতার পূর্ণ নাম *</label>
                      <input
                        type="text"
                        required
                        value={formData.motherName}
                        onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">পেশা</label>
                      <input
                        type="text"
                        value={formData.motherOccupation}
                        onChange={(e) => setFormData({ ...formData, motherOccupation: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">ফোন নম্বর *</label>
                      <input
                        type="tel"
                        required
                        value={formData.motherPhone}
                        onChange={(e) => setFormData({ ...formData, motherPhone: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Section C: Local Guardian & Emergency Contact */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-500" />
                    <span>স্থানীয় অভিভাবক ও জরুরি যোগাযোগ</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">অভিভাবকের নাম</label>
                      <input
                        type="text"
                        value={formData.localGuardianName}
                        onChange={(e) => setFormData({ ...formData, localGuardianName: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">সম্পর্ক</label>
                      <input
                        type="text"
                        value={formData.localGuardianRelation}
                        onChange={(e) => setFormData({ ...formData, localGuardianRelation: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">জরুরি ফোন নম্বর</label>
                      <input
                        type="tel"
                        value={formData.localGuardianPhone}
                        onChange={(e) => setFormData({ ...formData, localGuardianPhone: e.target.value })}
                        className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">জরুরি যোগাযোগের ঠিকানা</label>
                    <input
                      type="text"
                      value={formData.emergencyAddress}
                      onChange={(e) => setFormData({ ...formData, emergencyAddress: e.target.value })}
                      className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: DOCUMENT UPLOAD & ADMISSION FEE PAYMENT */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>নথিপত্র আপলোড ও ভর্তি ফি পরিশোধ</span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      ধাপ ৪ / ৪
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    সত্যায়িত সনদপত্র আপলোড করুন এবং ভর্তির প্রাথমিক পেমেন্ট মাধ্যম নির্বাচন করুন।
                  </p>
                </div>
              </div>

              {/* Document Upload Grid */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  প্রয়োজনীয় নথিপত্র আপলোড (PDF / High-Res JPG)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { key: 'transcript', title: 'পূর্বতন ট্রান্সক্রিপ্ট / মার্কশিট', req: true },
                    { key: 'birthCert', title: 'জন্ম সনদ / NID কপি', req: true },
                    { key: 'tc', title: 'ছাড়পত্র / ট্রান্সফার সার্টিফিকেট (TC)', req: false },
                  ].map((doc) => {
                    const file = uploadedFiles[doc.key];
                    return (
                      <div
                        key={doc.key}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">{doc.title}</span>
                            {doc.req && <span className="text-[10px] text-rose-500 font-bold">*বাধ্যতামূলক</span>}
                          </div>
                          {file ? (
                            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span className="truncate">{file.name}</span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-400">ফাইল আপলোডের অপেক্ষায়...</div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleFileUpload(doc.key)}
                          className={`w-full py-1.5 text-xs font-semibold rounded-lg border transition flex items-center justify-center gap-1.5 ${
                            file
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{file ? 'ফাইল পরিবর্তন' : 'ফাইল আপলোড'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Admission Fee Setup */}
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-500" />
                    <span>ফি কাঠামো ও পরিশোধের হিসাব</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    মোট প্রদেয়: <span className="text-emerald-600 dark:text-emerald-400 font-mono text-sm">৳২,৪৫০.০০</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 text-[10px] block">ভর্তি ও রেজিস্ট্রেশন ফি</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">৳৪৫০.০০</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 text-[10px] block">সেমিস্টার টিউশন ফি (১ম কিস্তি)</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">৳১,৭৫০.০০</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 text-[10px] block">ল্যাব ও টেকনোলজি ফি</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">৳২৫০.০০</span>
                  </div>
                </div>

                {/* Payment Method Choice */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    পেমেন্ট মাধ্যম বাছাই করুন:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { key: 'Pay Now (Online)', label: 'অনলাইনে এখনই পরিশোধ' },
                      { key: 'Pay at Counter (Cash/Slip)', label: 'ব্যাংক কাউন্টার / ক্যাশ' },
                      { key: 'Waive / Scholarship Applied', label: 'স্কলারশিপ / মওকুফ প্রযোজ্য' },
                    ].map((method) => (
                      <button
                        key={method.key}
                        type="button"
                        onClick={() => setFormData({ ...formData, paymentMethod: method.key })}
                        className={`p-2.5 rounded-lg text-xs font-semibold border text-left transition ${
                          formData.paymentMethod === method.key
                            ? 'bg-emerald-500 text-white border-emerald-500 shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Declaration Checkbox */}
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.confirmDeclaration}
                    onChange={(e) => setFormData({ ...formData, confirmDeclaration: e.target.checked })}
                    className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-bold text-slate-900 dark:text-white">
                      অঙ্গীকারনামা ও প্রাতিষ্ঠানিক আচরণবিধি:
                    </span>{' '}
                    আমি প্রত্যয়ন করছি যে উপরে প্রদত্ত সকল তথ্য নির্ভুল ও সত্য।
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* =========================================================================
            4. STICKY BOTTOM ACTION BAR
           ========================================================================= */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] flex items-center justify-between gap-3 shrink-0">
          <div>
            {currentStep > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 transition flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>পূর্ববর্তী</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 transition flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>খসড়া সংরক্ষণ</span>
            </button>

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-1.5 transition"
              >
                <span>পরবর্তী ধাপ {currentStep + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>জমা দিন ও রেজিস্ট্রেশন সম্পন্ন করুন</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
