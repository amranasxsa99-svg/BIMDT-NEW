import React, { useState } from 'react';
import { 
  User, BookOpen, Users, FileCheck, Check, ArrowRight, ArrowLeft, 
  UploadCloud, Save, X, ShieldCheck, Printer, PlusCircle 
} from 'lucide-react';
import { Student } from '../../types';
import { CascadingAddressSelector, AddressInfo } from './CascadingAddressSelector';

interface StudentAdmissionWizardProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSaveStudent?: (student: Student) => void;
  showToast?: (title: string, message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
}

export const StudentAdmissionWizard: React.FC<StudentAdmissionWizardProps> = ({
  isOpen = true,
  onClose,
  onSaveStudent,
  showToast,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedStudent, setSubmittedStudent] = useState<Student | null>(null);

  const [presentAddressInfo, setPresentAddressInfo] = useState<AddressInfo>({
    village: 'বাসা ৪২, রোড ১১',
    unionWard: 'ওয়ার্ড ০৪',
    postOffice: 'ভৈরব-২৩৫০',
    upazila: 'ভৈরব',
    district: 'কিশোরগঞ্জ',
    division: 'ঢাকা',
  });

  const [permanentAddressInfo, setPermanentAddressInfo] = useState<AddressInfo>({
    village: 'বাসা ৪২, রোড ১১',
    unionWard: 'ওয়ার্ড ০৪',
    postOffice: 'ভৈরব-২৩৫০',
    upazila: 'ভৈরব',
    district: 'কিশোরগঞ্জ',
    division: 'ঢাকা',
  });

  const formatAddressString = (addr: AddressInfo): string => {
    const parts = [
      addr.village,
      addr.unionWard,
      addr.postOffice ? `ডাকঘর: ${addr.postOffice}` : '',
      addr.upazila ? `উপজেলা: ${addr.upazila}` : '',
      addr.district ? `জেলা: ${addr.district}` : '',
      addr.division ? `বিভাগ: ${addr.division}` : '',
    ].filter(Boolean);
    return parts.join(', ');
  };
  
  // Dynamic Form State
  const [formData, setFormData] = useState({
    // Step 1: Personal Info
    fullName: '', 
    dob: '2005-08-14', 
    gender: 'Male', 
    bloodGroup: 'A+',
    nid: '19982091823901452', 
    religion: 'Islam', 
    phone: '+880 1700-123456', 
    email: 'tanvir.ahmed@example.com',
    presentAddress: 'House 42, Road 11, Dhanmondi, Dhaka-1209', 
    permanentAddress: 'House 42, Road 11, Dhanmondi, Dhaka-1209', 
    sameAsPresent: false,
    
    // Step 2: Academic Info
    admissionDate: new Date().toISOString().split('T')[0],
    program: 'B.Sc. in Computer Science', 
    batch: 'Spring 2026',
    section: 'A', 
    rollNo: 'Auto Generated', 
    prevInstitution: 'Dhaka City College', 
    prevGpa: '5.00 / 5.00',
    
    // Step 3: Guardian Info
    fatherName: 'Md. Rafiqul Islam', 
    fatherOcc: 'Civil Engineer', 
    fatherPhone: '+880 1711-223344',
    motherName: 'Nasreen Begum', 
    motherOcc: 'Senior Educator', 
    motherPhone: '+880 1722-334455',
    emergencyContact: 'Md. Rafiqul Islam', 
    emergencyRelation: 'Father', 
    emergencyPhone: '+880 1711-223344',
    
    // Step 4: Documents & Fees
    paymentMethod: 'Online', 
    declaration: true
  });

  if (!isOpen && onClose) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target;
    const { name, value, type } = target;
    const checked = (target as HTMLInputElement).checked;
    
    setFormData(prev => {
      const updated = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };
      if (name === 'sameAsPresent' && checked) {
        updated.permanentAddress = prev.presentAddress;
      }
      return updated;
    });
  };

  const steps = [
    { id: 1, label: 'ব্যক্তিগত তথ্য', icon: User },
    { id: 2, label: 'একাডেমিক বিবরণ', icon: BookOpen },
    { id: 3, label: 'অভিভাবক বিবরণ', icon: Users },
    { id: 4, label: 'ডকুমেন্ট ও ফি', icon: FileCheck }
  ];

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const handleSaveDraft = () => {
    if (showToast) {
      showToast('খসড়া সংরক্ষিত', 'শিক্ষার্থীর ভর্তি ফর্ম লোকাল ড্রাফটে সংরক্ষণ করা হয়েছে।', 'info');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.declaration) {
      if (showToast) {
        showToast('অঙ্গীকারনামা আবশ্যক', 'জমা দেওয়ার আগে অনুগ্রহ করে অঙ্গীকারনামা গ্রহণ করুন।', 'error');
      } else {
        alert('জমা দেওয়ার আগে অনুগ্রহ করে অঙ্গীকারনামা গ্রহণ করুন।');
      }
      return;
    }

    const nameParts = (formData.fullName || 'Tanvir Ahmed').trim().split(' ');
    const firstName = nameParts[0] || 'Tanvir';
    const lastName = nameParts.slice(1).join(' ') || 'Ahmed';
    const dept = formData.program.includes('Computer Science') 
      ? 'Computer Science & Engineering' 
      : formData.program.includes('BBA') 
      ? 'School of Business & Economics' 
      : 'Science & Humanities';

    const newStudent: Student = {
      id: `stu-${Date.now()}`,
      enrollmentNo: `2026-${dept.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      firstName,
      lastName,
      email: formData.email || `${firstName.toLowerCase()}@edusphere.edu`,
      phone: formData.phone || '+880 1700-000000',
      department: dept,
      batch: formData.batch,
      semester: 1,
      section: formData.section,
      status: 'Active',
      cgpa: 3.9,
      attendancePercent: 100,
      bloodGroup: formData.bloodGroup,
      gender: formData.gender as any,
      dob: formData.dob || '2005-08-14',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      guardian: {
        name: formData.fatherName || formData.motherName || 'Md. Rafiqul Islam',
        relation: 'Father',
        phone: formData.fatherPhone || formData.motherPhone || '+880 1711-223344',
        email: 'guardian@example.com',
        address: formData.presentAddress || 'ঢাকা, বাংলাদেশ',
      },
      academicHistory: [
        {
          exam: 'এইচএসসি / এ-লেভেল পরীক্ষা',
          institution: formData.prevInstitution || 'ঢাকা সিটি কলেজ',
          year: '2026',
          percentageOrGpa: formData.prevGpa || '5.00 / 5.00',
        },
      ],
      feeHistory: [
        {
          id: `inv-adm-${Date.now()}`,
          title: 'ভর্তি রেজিস্ট্রেশন ও ১ম সেমিস্টার ফি',
          amount: 1550,
          paidAmount: 1550,
          status: 'Paid',
          dueDate: '2026-09-15',
          invoiceNo: `INV-2026-ADM-${Math.floor(1000 + Math.random() * 9000)}`,
        },
      ],
      disciplineLogs: [],
      documents: [
        { name: 'SSC_Previous_Transcript.pdf', type: 'PDF', size: '2.4 MB', uploadedDate: '2026-08-28', verified: true },
        { name: 'Birth_Certificate_NID.pdf', type: 'PDF', size: '1.1 MB', uploadedDate: '2026-08-28', verified: true },
      ],
    };

    setSubmittedStudent(newStudent);
    if (onSaveStudent) {
      onSaveStudent(newStudent);
    }
    if (showToast) {
      showToast('ভর্তি সম্পন্ন হয়েছে', `${firstName} ${lastName}-এর ভর্তি সফলভাবে সম্পন্ন হয়েছে!`, 'success');
    }
    setIsSubmitted(true);
  };

  const content = (
    <div className="w-full max-w-5xl bg-white dark:bg-[#0F172A] rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
      
      {/* Top Header */}
      <div className="bg-slate-900 dark:bg-slate-950 text-white px-6 py-5 flex items-center justify-between border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <PlusCircle className="w-6 h-6 text-blue-400" /> নতুন শিক্ষার্থী ভর্তি
          </h1>
          <p className="text-xs text-slate-400 mt-1">শিক্ষাবর্ষ ২০২৬-২০২৭ • প্রধান ক্যাম্পাস</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            type="button" 
            onClick={handleSaveDraft}
            className="hidden sm:flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-lg transition border border-slate-700"
          >
            <Save className="w-4 h-4 text-emerald-400" /> খসড়া সংরক্ষণ
          </button>
          {onClose && (
            <button 
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Stepper Progress Bar */}
      <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between max-w-3xl mx-auto relative">
          {steps.map((step) => {
            const Icon = step.icon;
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;

            return (
              <div key={step.id} className="flex flex-col items-center z-10">
                <button
                  type="button"
                  onClick={() => setCurrentStep(step.id)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
                    isCompleted ? 'bg-emerald-600 text-white ring-4 ring-emerald-100 dark:ring-emerald-950' :
                    isCurrent ? 'bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-950 shadow-md' :
                    'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </button>
                <span className={`text-xs mt-2 font-medium ${isCurrent ? 'text-blue-600 dark:text-blue-400 font-semibold' : 'text-slate-500'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
          
          {/* Horizontal Line behind Stepper */}
          <div className="absolute top-5 left-8 right-8 h-[2px] bg-slate-200 dark:bg-slate-800 -z-0">
            <div 
              className="h-full bg-blue-600 transition-all duration-500"
              style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-6 md:p-8">
        
        {/* STEP 1: PERSONAL INFO */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">১. শিক্ষার্থীর ব্যক্তিগত তথ্য</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">জাতীয় পরিচয়পত্র বা জন্মনিবন্ধন অনুযায়ী সঠিক তথ্য প্রদান করুন।</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-3 flex items-center gap-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                <div className="w-20 h-20 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-white dark:border-slate-600 shadow flex items-center justify-center text-slate-400 overflow-hidden">
                  <User className="w-10 h-10" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">শিক্ষার্থীর ছবি আপলোড</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">জেপিজি বা পিএনজি। সর্বোচ্চ ফাইল সাইজ ২ মেগাবাইট</p>
                  <button 
                    type="button" 
                    onClick={() => showToast && showToast('ছবি নির্বাচিত', 'নমুনা শিক্ষার্থীর ছবি সংযুক্ত হয়েছে।', 'info')}
                    className="text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium py-1.5 px-3 rounded-md shadow-xs text-slate-700 dark:text-slate-200"
                  >
                    ফাইল নির্বাচন করুন
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">সম্পূর্ণ নাম *</label>
                <input 
                  type="text" 
                  name="fullName" 
                  value={formData.fullName} 
                  onChange={handleChange} 
                  required 
                  placeholder="উদাঃ তানভীর আহমেদ" 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">জন্ম তারিখ *</label>
                <input 
                  type="date" 
                  name="dob" 
                  value={formData.dob} 
                  onChange={handleChange} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">লিঙ্গ *</label>
                <select 
                  name="gender" 
                  value={formData.gender} 
                  onChange={handleChange} 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="Male">পুরুষ (Male)</option>
                  <option value="Female">নারী (Female)</option>
                  <option value="Other">অন্যান্য (Other)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">রক্তের গ্রুপ</label>
                <select 
                  name="bloodGroup" 
                  value={formData.bloodGroup} 
                  onChange={handleChange} 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="A+">A+</option><option value="A-">A-</option>
                  <option value="B+">B+</option><option value="B-">B-</option>
                  <option value="O+">O+</option><option value="O-">O-</option>
                  <option value="AB+">AB+</option><option value="AB-">AB-</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">জাতীয় পরিচয়পত্র / জন্ম নিবন্ধন নং *</label>
                <input 
                  type="text" 
                  name="nid" 
                  value={formData.nid} 
                  onChange={handleChange} 
                  placeholder="১৭ ডিজিটের নম্বর" 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ফোন নম্বর *</label>
                <input 
                  type="tel" 
                  name="phone" 
                  value={formData.phone} 
                  onChange={handleChange} 
                  required 
                  placeholder="+880 1700-000000" 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>

              {/* ক্যাসকেডিং ঠিকানা: বর্তমান ও স্থায়ী ঠিকানা */}
              <div className="lg:col-span-3 space-y-4">
                <CascadingAddressSelector
                  label="বর্তমান ঠিকানা (Present Address)"
                  value={presentAddressInfo}
                  onChange={(newAddr) => {
                    setPresentAddressInfo(newAddr);
                    const formatted = formatAddressString(newAddr);
                    setFormData((prev) => ({ ...prev, presentAddress: formatted }));
                  }}
                  required={true}
                  isPermanent={false}
                />

                <CascadingAddressSelector
                  label="স্থায়ী ঠিকানা (Permanent Address)"
                  value={permanentAddressInfo}
                  onChange={(newAddr) => {
                    setPermanentAddressInfo(newAddr);
                    const formatted = formatAddressString(newAddr);
                    setFormData((prev) => ({ ...prev, permanentAddress: formatted, sameAsPresent: false }));
                  }}
                  onCopyFromPresent={() => {
                    setPermanentAddressInfo({ ...presentAddressInfo });
                    const formatted = formatAddressString(presentAddressInfo);
                    setFormData((prev) => ({ ...prev, permanentAddress: formatted, sameAsPresent: true }));
                    if (showToast) {
                      showToast('অনুরূপ করা হয়েছে', 'বর্তমান ঠিকানার তথ্য সফলভাবে স্থায়ী ঠিকানায় অনুলিপি করা হয়েছে।', 'info');
                    }
                  }}
                  copyButtonText="বর্তমান ঠিকানার অনুরূপ করুন"
                  required={true}
                  isPermanent={true}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: ACADEMIC DETAILS */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">২. একাডেমিক ও বিভাগ নির্ধারণ</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">শিক্ষার্থীর বিভাগ, ব্যাচ এবং পূর্ববর্তী একাডেমিক ফলাফল উল্লেখ করুন।</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ভর্তির তারিখ</label>
                <input 
                  type="date" 
                  name="admissionDate" 
                  value={formData.admissionDate} 
                  onChange={handleChange} 
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-600 dark:text-slate-400 cursor-not-allowed" 
                  readOnly 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">একাডেমিক প্রোগ্রাম / বিভাগ *</label>
                <select 
                  name="program" 
                  value={formData.program} 
                  onChange={handleChange} 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="B.Sc. in Computer Science">বি.এস.সি ইন কম্পিউটার সায়েন্স</option>
                  <option value="BBA (Honours)">বিবিএ (অনার্স)</option>
                  <option value="Higher Secondary (Science)">উচ্চ মাধ্যমিক (বিজ্ঞান)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ব্যাচ / শিক্ষাবর্ষ *</label>
                <select 
                  name="batch" 
                  value={formData.batch} 
                  onChange={handleChange} 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="Spring 2026">বসন্ত ২০২৬ (Spring 2026)</option>
                  <option value="Fall 2026">শরৎ ২০২৬ (Fall 2026)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">সেকশন</label>
                <select 
                  name="section" 
                  value={formData.section} 
                  onChange={handleChange} 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="A">শাখা ক (Section A)</option>
                  <option value="B">শাখা খ (Section B)</option>
                  <option value="C">শাখা গ (Section C)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">পূর্ববর্তী শিক্ষা প্রতিষ্ঠান</label>
                <input 
                  type="text" 
                  name="prevInstitution" 
                  value={formData.prevInstitution} 
                  onChange={handleChange} 
                  placeholder="উদাঃ ঢাকা সিটি কলেজ" 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">পূর্ববর্তী জিপিএ / নম্বর</label>
                <input 
                  type="text" 
                  name="prevGpa" 
                  value={formData.prevGpa} 
                  onChange={handleChange} 
                  placeholder="উদাঃ ৫.০০" 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: GUARDIAN DETAILS */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">৩. অভিভাবক ও জরুরি যোগাযোগ</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">আইনগত অভিভাবকের প্রয়োজনীয় তথ্য ও ফোন নম্বর দিন।</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-3 font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 p-2 rounded">পিতার তথ্য</div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">পিতার নাম *</label>
                <input 
                  type="text" 
                  name="fatherName" 
                  value={formData.fatherName} 
                  onChange={handleChange} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">পেশা</label>
                <input 
                  type="text" 
                  name="fatherOcc" 
                  value={formData.fatherOcc} 
                  onChange={handleChange} 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">পিতার ফোন *</label>
                <input 
                  type="tel" 
                  name="fatherPhone" 
                  value={formData.fatherPhone} 
                  onChange={handleChange} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>

              <div className="md:col-span-3 font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 p-2 rounded mt-2">মাতার তথ্য</div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">মাতার নাম *</label>
                <input 
                  type="text" 
                  name="motherName" 
                  value={formData.motherName} 
                  onChange={handleChange} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">মাতার ফোন</label>
                <input 
                  type="tel" 
                  name="motherPhone" 
                  value={formData.motherPhone} 
                  onChange={handleChange} 
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: DOCUMENTS & FEES */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">৪. ডকুমেন্ট আপলোড ও ফি প্রদান</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">সনদপত্র আপলোড করুন এবং প্রাথমিক ফি বিবরণ যাচাই করুন।</p>
            </div>

            {/* Upload Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['এসএসসি / পূর্ববর্তী ট্রান্সক্রিপ্ট', 'জন্ম সনদ / জাতীয় পরিচয়পত্র', 'ছাড়পত্র (TC)'].map((docName, i) => (
                <div 
                  key={i} 
                  onClick={() => showToast && showToast('সংযুক্ত হয়েছে', `${docName} আপলোড সম্পন্ন।`, 'info')}
                  className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 text-center hover:border-blue-500 dark:hover:border-blue-400 transition cursor-pointer bg-slate-50/50 dark:bg-slate-800/40"
                >
                  <UploadCloud className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">{docName}</span>
                  <span className="text-[10px] text-slate-400">PDF, PNG (সর্বোচ্চ ৫ মেগাবাইট)</span>
                </div>
              ))}
            </div>

            {/* Fee Breakdown Card */}
            <div className="bg-slate-900 dark:bg-slate-950 text-slate-200 rounded-xl p-5 mt-4 border border-slate-800">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> ফি কাঠামোর সারসংক্ষেপ
              </h3>
              <div className="space-y-2 text-xs border-b border-slate-800 pb-3">
                <div className="flex justify-between"><span>ভর্তি রেজিস্ট্রেশন ফি</span><span>৳২৫,০০০</span></div>
                <div className="flex justify-between"><span>প্রথম সেমিস্টার টিউশন ফি</span><span>৳১,২০,০০০</span></div>
                <div className="flex justify-between"><span>লাইব্রেরি ও ল্যাব অ্যাক্সেস ফি</span><span>৳১০,০০০</span></div>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-white pt-3">
                <span>আজ প্রদেয় মোট ফি:</span>
                <span className="text-emerald-400 text-base">৳১,৫৫,০০০</span>
              </div>
            </div>

            {/* Terms & Confirmation */}
            <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-950/40 p-4 rounded-xl border border-amber-200 dark:border-amber-900/60">
              <input 
                type="checkbox" 
                id="declaration" 
                name="declaration" 
                checked={formData.declaration} 
                onChange={handleChange} 
                className="mt-1 w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500" 
              />
              <label htmlFor="declaration" className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed cursor-pointer">
                আমি ঘোষণা করছি যে প্রদত্ত সমস্ত ব্যক্তিগত ও শিক্ষাগত তথ্য আমার জানামতে সম্পূর্ণ সত্য। আমি প্রতিষ্ঠানের সকল নিয়ম ও নীতিমালা মেনে চলতে বাধ্য থাকব।
              </label>
            </div>
          </div>
        )}

        {/* Bottom Nav Controls */}
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6 mt-8">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className={`flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-lg border transition ${
              currentStep === 1 ? 'opacity-0 cursor-not-allowed' : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> পূর্ববর্তী
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex items-center gap-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg transition shadow-md shadow-blue-500/20"
            >
              পরবর্তী ধাপ <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              className="flex items-center gap-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-lg transition shadow-md shadow-emerald-500/20"
            >
              ভর্তি সম্পন্ন করুন <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>
    </div>
  );

  return (
    <>
      {onClose ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          {content}
        </div>
      ) : (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8 flex items-center justify-center font-sans text-slate-800 dark:text-slate-200">
          {content}
        </div>
      )}

      {/* Success Modal */}
      {isSubmitted && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl max-w-md w-full p-6 text-center shadow-2xl border border-slate-200 dark:border-slate-800 animate-scaleUp">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">ভর্তি সফলভাবে সম্পন্ন হয়েছে!</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 mb-6">
              শিক্ষার্থীর প্রোফাইল সফলভাবে তৈরি হয়েছে এবং প্রাতিষ্ঠানিক ডাটাবেজে অন্তর্ভুক্ত হয়েছে।
            </p>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => window.print()} 
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition shadow-sm"
              >
                <Printer className="w-4 h-4" /> ভর্তি রশিদ প্রিন্ট করুন
              </button>
              <button 
                onClick={() => {
                  setIsSubmitted(false);
                  if (onClose) onClose();
                }} 
                className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                ড্যাশবোর্ডে ফিরুন
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StudentAdmissionWizard;
