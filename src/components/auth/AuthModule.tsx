import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Phone,
  Eye,
  EyeOff,
  ShieldCheck,
  UserCheck,
  GraduationCap,
  BookOpen,
  Users,
  CreditCard,
  Library,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  Send,
  UserPlus,
  LogIn,
  AlertCircle,
  Building,
  PhoneCall,
  Stethoscope,
  Sparkles,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INSTITUTE_CONFIG } from '../../data/instituteConfig';
import { BIMDTLogo } from '../common/BIMDTLogo';
import { UserRole, RegistrationData } from '../../types';

export const AuthModule: React.FC = () => {
  const {
    users,
    setCurrentUser,
    setIsAuthenticated,
    academicYear,
    setAcademicYear,
    branch,
    setBranch,
    loginWithCredentials,
    switchUser,
    registerUser,
    showToast,
  } = useApp();

  // Mode: 'mobile_login' | 'email_login' | 'directory' | 'register' | 'mfa' | 'forgot' | 'magic'
  const [authMode, setAuthMode] = useState<'mobile_login' | 'email_login' | 'directory' | 'register' | 'mfa' | 'forgot' | 'magic'>('directory');
  
  // Login fields
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [mobileNumber, setMobileNumber] = useState('01333-365590');
  const [email, setEmail] = useState('principal@bimdt.edu.bd');
  const [password, setPassword] = useState('123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [directLogin, setDirectLogin] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [directorySearch, setDirectorySearch] = useState('');

  // Registration fields
  const [regUsername, setRegUsername] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('teacher');
  const [regDesignation, setRegDesignation] = useState('');
  const [regDepartment, setRegDepartment] = useState('ডিপ্লোমা ইন ডেন্টাল টেকনোলজি');
  const [regPassword, setRegPassword] = useState('123');
  const [regConfirmPassword, setRegConfirmPassword] = useState('123');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // OTP & Reset
  const [otp, setOtp] = useState(['5', '9', '2', '8', '1', '4']);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const institutionalAccounts = [
    { username: 'principal', role: 'admin' as UserRole, label: 'Principal / Super Admin', titleBn: 'অধ্যক্ষ ও প্রধান প্রশাসক', icon: ShieldCheck, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-800' },
    { username: 'vice_principal', role: 'vice_principal' as UserRole, label: 'Vice Principal', titleBn: 'উপাধ্যক্ষ', icon: Building, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800' },
    { username: 'academic', role: 'academic' as UserRole, label: 'Academic In-Charge', titleBn: 'একাডেমিক ইন-চার্জ', icon: BookOpen, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800' },
    { username: 'accountant', role: 'accountant' as UserRole, label: 'Chief Accountant', titleBn: 'প্রধান হিসাবরক্ষণ কর্মকর্তা', icon: CreditCard, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800' },
    { username: 'cashier', role: 'cashier' as UserRole, label: 'Cashier', titleBn: 'ক্যাশিয়ার ও অর্থ কর্মকর্তা', icon: CreditCard, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-800' },
    { username: 'admission', role: 'admission' as UserRole, label: 'Admission Officer', titleBn: 'ভর্তি কর্মকর্তা', icon: UserPlus, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800' },
    { username: 'head_teacher', role: 'head_teacher' as UserRole, label: 'Head Teacher / Dept Head', titleBn: 'বিভাগীয় প্রধান', icon: Stethoscope, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800' },
    { username: 'teacher', role: 'teacher' as UserRole, label: 'Faculty / Teacher', titleBn: 'মেডিকেল ফ্যাকাল্টি ও প্রভাষক', icon: BookOpen, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800' },
    { username: 'exam', role: 'exam' as UserRole, label: 'Exam Controller', titleBn: 'পরীক্ষা নিয়ন্ত্রক', icon: CheckCircle2, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/50 border-cyan-200 dark:border-cyan-800' },
    { username: 'librarian', role: 'librarian' as UserRole, label: 'Librarian', titleBn: 'গ্রন্থাগারিক', icon: Library, color: 'text-orange-600 bg-orange-50 dark:bg-orange-950/50 border-orange-200 dark:border-orange-800' },
    { username: 'lab_incharge', role: 'lab_incharge' as UserRole, label: 'Lab In-Charge', titleBn: 'ল্যাব ইন-চার্জ', icon: Sparkles, color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/50 border-violet-200 dark:border-violet-800' },
    { username: 'office', role: 'office' as UserRole, label: 'Office Superintendent', titleBn: 'অফিস সুপারিনটেনডেন্ট', icon: Users, color: 'text-slate-600 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700' },
  ];

  const roles = [
    { id: 'admin' as UserRole, label: 'অধ্যক্ষ/অ্যাডমিন', icon: ShieldCheck, desc: 'প্রশাসন ও নিয়ন্ত্রণ', defaultPhone: '01333-365590' },
    { id: 'teacher' as UserRole, label: 'শিক্ষক', icon: BookOpen, desc: 'একাডেমিক ও গ্রেডিং', defaultPhone: '01711-147295' },
    { id: 'student' as UserRole, label: 'শিক্ষার্থী', icon: GraduationCap, desc: 'কোর্স ও উপস্থিতি', defaultPhone: '01720-998877' },
    { id: 'parent' as UserRole, label: 'অভিভাবক', icon: Users, desc: 'অগ্রগতি ও বকেয়া', defaultPhone: '01819-445566' },
    { id: 'accountant' as UserRole, label: 'হিসাবরক্ষক', icon: CreditCard, desc: 'ফি বিলিং ও পেমেন্ট', defaultPhone: '01333-365590' },
    { id: 'librarian' as UserRole, label: 'গ্রন্থাগারিক', icon: Library, desc: 'বই ক্যাটালগ', defaultPhone: '01711-147295' },
  ];

  const medicalDepartments = [
    'ডিপ্লোমা ইন ডেন্টাল টেকনোলজি (DDT)',
    'ডিপ্লোমা ইন মেডিকেল ল্যাবরেটরি টেকনোলজি (DMLT)',
    'ডিপ্লোমা ইন ফার্মেসি (D.Pharm)',
    'ডিপ্লোমা ইন রেডিওলজি ও ইমেজিং (DRIT)',
    'ডিপ্লোমা ইন ফিজিওথেরাপি (DPT)',
    'ডিপ্লোমা ইন নার্সিং সায়েন্স ও মিডওয়াইফারি',
    'মেডিকেল প্রশাসন ও হিসাব শাখা',
  ];

  const handleRoleSelect = (roleId: UserRole) => {
    setSelectedRole(roleId);
    setErrorMessage('');
    const demo = users.find((u) => u.role === roleId);
    if (demo) {
      if (demo.phone) setMobileNumber(demo.phone);
      setEmail(demo.email);
      setPassword(demo.password || '123');
    }
  };

  const handleOneClickLogin = (usernameOrRole: string) => {
    const target = users.find(
      (u) =>
        (u.username && u.username.toLowerCase() === usernameOrRole.toLowerCase()) ||
        u.role.toLowerCase() === usernameOrRole.toLowerCase() ||
        (usernameOrRole === 'principal' && u.role === 'admin')
    );
    if (target) {
      setCurrentUser(target);
      setIsAuthenticated(true);
      showToast(
        '১-ক্লিকে লগইন সফল',
        `স্বাগতম ${target.name}! (${target.designation || target.role}) পোর্টালে সরাসরি প্রবেশ করেছেন।`,
        'success'
      );
    } else {
      loginWithCredentials(usernameOrRole, '123');
    }
  };

  const handleAutofillCredentials = (acc: typeof institutionalAccounts[0]) => {
    const matchedUser = users.find(
      (u) =>
        (u.username && u.username.toLowerCase() === acc.username.toLowerCase()) ||
        u.role === acc.role
    );
    if (matchedUser) {
      setSelectedRole(matchedUser.role);
      setMobileNumber(matchedUser.phone || '');
      setEmail(matchedUser.email || `${acc.username}@bimdt.edu.bd`);
      setPassword(matchedUser.password || '123');
      setAuthMode('email_login');
      showToast(
        'লগইন তথ্য লোড করা হয়েছে',
        `${acc.label} (${matchedUser.email}) এবং পাসওয়ার্ড "123" ফর্মের মধ্যে লোড হয়েছে।`,
        'info'
      );
    }
  };

  // Handle Login via Mobile or Email
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const identifier = authMode === 'mobile_login' ? mobileNumber : email;

    setTimeout(() => {
      setIsSubmitting(false);

      if (directLogin) {
        const res = loginWithCredentials(identifier, password, selectedRole);
        if (!res.success) {
          setErrorMessage(res.message);
        }
      } else {
        // Validate credentials before sending OTP
        const res = loginWithCredentials(identifier, password, selectedRole);
        if (!res.success) {
          setErrorMessage(res.message);
          return;
        }
        // If credentials valid, show OTP step
        setIsAuthenticated(false); // hold until OTP confirmed
        setAuthMode('mfa');
        showToast(
          'প্রমাণীকরণ কোড প্রেরিত',
          `${identifier} নম্বরে ৬-সংখ্যার এসএমএস সিকিউরিটি ওটিপি পাঠানো হয়েছে।`,
          'info'
        );
      }
    }, 500);
  };

  // Handle New User Registration
  const handleRegistrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (regPassword !== regConfirmPassword) {
      setErrorMessage('পাসওয়ার্ড এবং পাসওয়ার্ড নিশ্চিতকরণ মিলছে না!');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const regData: RegistrationData = {
        name: regName,
        phone: regPhone,
        email: regEmail,
        role: regRole,
        department: regDepartment,
        designation: regDesignation,
        username: regUsername.trim() || regName.trim().toLowerCase().replace(/\s+/g, '_'),
        password: regPassword,
        branch,
        academicYear,
      };

      const res = registerUser(regData);
      if (res.success && res.user) {
        // Switch to mobile login with prefilled details
        setSelectedRole(res.user.role);
        setMobileNumber(res.user.phone || regPhone);
        setPassword(regPassword);
        setAuthMode('mobile_login');
        showToast(
          'রেজিস্ট্রেশন সফল!',
          `আপনার মোবাইল নম্বর (${regPhone}) এবং পাসওয়ার্ড দিয়ে এখনই লগইন করুন।`,
          'success'
        );
      } else {
        setErrorMessage(res.message);
      }
    }, 700);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      const identifier = authMode === 'mobile_login' ? mobileNumber : email;
      const res = loginWithCredentials(identifier, password, selectedRole);
      if (!res.success) {
        // fallback to demo
        const matched = users.find((u) => u.role === selectedRole) || users[0];
        setCurrentUser(matched);
        setIsAuthenticated(true);
      }
      showToast('BIMDT ইআরপিতে স্বাগতম', 'দ্বি-পদক্ষেপ যাচাইকরণ নিশ্চিত হয়েছে।', 'success');
    }, 600);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        'রিসেট কোড প্রেরিত',
        `${resetIdentifier || mobileNumber} ঠিকানায় অ্যাকাউন্ট রিসেট লিংক ও ওটিপি পাঠানো হয়েছে`,
        'success'
      );
      setAuthMode('mobile_login');
    }, 800);
  };

  const selectedRoleObj = roles.find((r) => r.id === selectedRole) || roles[0];

  return (
    <div className="min-h-screen w-full bg-slate-100 dark:bg-[#0B1120] flex items-center justify-center p-3 sm:p-5 lg:p-8 font-sans text-slate-900 dark:text-slate-100">
      <div className="w-full max-w-5xl bg-white dark:bg-[#0F172A] rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-200 dark:border-slate-800">
        
        {/* Left Side: Branding & Institute Profile Banner */}
        <div className="lg:col-span-5 bg-[#0F172A] text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-10 -top-10 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            {/* Institute Logo & Name */}
            <div className="flex items-center gap-3 mb-5">
              <div className="p-1 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 shadow-md">
                <BIMDTLogo size="lg" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold tracking-tight text-white">{INSTITUTE_CONFIG.shortName} ইআরপি</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    মেডিকেল
                  </span>
                </div>
                <span className="text-xs text-slate-300 font-medium">ক্যাম্পাস ম্যানেজমেন্ট সিস্টেম</span>
              </div>
            </div>

            <h1 className="text-2xl lg:text-3xl font-extrabold leading-snug mb-2 text-white">
              {INSTITUTE_CONFIG.name}
            </h1>
            <p className="text-emerald-400 text-xs font-semibold mb-3 flex items-center gap-1.5">
              <span>📍 {INSTITUTE_CONFIG.address.fullAddress}</span>
            </p>
            <p className="text-slate-300 text-xs leading-relaxed mb-5">
              মেডিকেল ও ডেন্টাল টেকনোলজি স্বাস্থ্য শিক্ষায় ছাত্র-ছাত্রীদের ভর্তি, কোর্স রুটিন, ল্যাব প্র্যাকটিক্যাল, উপস্থিতি, ফলাফল ও ফি ব্যবস্থাপনা সম্পূর্ণ ডিজিটাল ও স্বয়ংক্রিয়।
            </p>

            {/* Official Helpline and Contacts */}
            <div className="p-3.5 bg-slate-800/90 rounded-xl border border-slate-700 space-y-2 mb-5 text-xs text-slate-200 shadow-inner">
              <div className="font-semibold text-emerald-400 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>হেল্পলাইন ও অফিসিয়াল যোগাযোগ:</span>
              </div>
              <div className="flex flex-col gap-1.5 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">হটলাইন ১:</span>
                  <span className="font-semibold text-white font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-700">01333-365590</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">হটলাইন ২:</span>
                  <span className="font-semibold text-white font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-700">01711-147295</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">ইমেইল:</span>
                  <span className="text-slate-200 font-mono">{INSTITUTE_CONFIG.contacts.email}</span>
                </div>
              </div>
            </div>

            {/* Feature Badges */}
            <div className="space-y-2">
              {[
                { title: 'ডিপ্লোমা ইন ডেন্টাল ও মেডিকেল টেকনোলজি', desc: 'ল্যাব ও রেডিওলজি প্র্যাকটিক্যাল কোর্স' },
                { title: 'রোল-ভিত্তিক সিকিউর লগইন', desc: 'অধ্যক্ষ, শিক্ষক, ছাত্র-ছাত্রী ও হিসাবরক্ষক পোর্টাল' },
                { title: 'এসএমএস ওটিপি ও মোবাইল ভেরিফিকেশন', desc: 'নিরাপদ অ্যাকাউন্ট ও পাসওয়ার্ড ম্যানেজমেন্ট' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white">{item.title}: </span>
                    <span className="text-slate-400">{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>বাংলাদেশ রাষ্ট্রীয় চিকিৎসা অনুষদ অনুমোদিত</span>
            </div>
            <span className="font-mono text-[11px] text-emerald-400">BIMDT v4.9</span>
          </div>
        </div>

        {/* Right Side: Interactive Portal (Login / Registration) */}
        <div className="lg:col-span-7 p-5 sm:p-7 lg:p-9 flex flex-col justify-center bg-white dark:bg-[#0F172A]">
          
          {/* Main Auth Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('directory');
                  setErrorMessage('');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  authMode === 'directory'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-purple-700 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>অ্যাকাউন্ট ডিরেক্টরি</span>
                <span className="text-[10px] px-1.5 py-0.5 bg-purple-200 dark:bg-purple-900/80 text-purple-900 dark:text-purple-100 rounded font-mono font-bold">12</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('mobile_login');
                  setErrorMessage('');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  authMode === 'mobile_login'
                    ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>মোবাইল নম্বর</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('email_login');
                  setErrorMessage('');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  authMode === 'email_login'
                    ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>ইমেইল / ইউজারনেম</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setErrorMessage('');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  authMode === 'register'
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>নতুন রেজিস্ট্রেশন</span>
              </button>
            </div>

            {/* Campus Selector */}
            <div className="hidden sm:block">
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                aria-label="Select Campus Branch"
                className="text-[11px] bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 outline-none font-medium"
              >
                <option value="North Campus (Main)">লক্ষীপুর মূল ক্যাম্পাস</option>
                <option value="South Valley Campus">ডেন্টাল অনুষদ ভবন</option>
                <option value="Downtown Tech Hub">ল্যাব ও ফার্মেসি ভবন</option>
              </select>
            </div>
          </div>

          {/* Quick Notice Banner */}
          <div className="mb-4 p-2.5 bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 rounded-xl text-amber-800 dark:text-amber-200 text-xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold bg-amber-200 dark:bg-amber-900/80 text-amber-900 dark:text-amber-100 text-[10px] px-1.5 py-0.5 rounded font-mono">
                ডিফল্ট পাসওয়ার্ড: 123
              </span>
              <span className="text-[11px] hidden sm:inline">
                সকল প্রাতিষ্ঠানিক রোল ও অ্যাকাউন্টের জন্য পাসওয়ার্ড <strong>123</strong> সেট করা আছে।
              </span>
            </div>
            {authMode !== 'directory' && (
              <button
                type="button"
                onClick={() => setAuthMode('directory')}
                className="text-[11px] font-bold text-purple-700 dark:text-purple-300 hover:underline flex items-center gap-1 shrink-0"
              >
                <span>সব অ্যাকাউন্ট দেখুন</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Error Message Banner */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 rounded-xl text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">{errorMessage}</div>
            </div>
          )}

          {/* SCREEN: INSTITUTIONAL ACCOUNTS DIRECTORY */}
          {authMode === 'directory' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-purple-600" />
                    <span>প্রাতিষ্ঠানিক অ্যাকাউন্ট ডিরেক্টরি (১২টি প্রাতিষ্ঠানিক রোল)</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    যেকোনো অ্যাকাউন্টে ১-ক্লিকে সরাসরি লগইন করুন অথবা ক্রেডেনশিয়াল লোড করুন।
                  </p>
                </div>

                <div className="relative min-w-[200px]">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="রোল বা পদবি খুঁজুন..."
                    value={directorySearch}
                    onChange={(e) => setDirectorySearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                {institutionalAccounts
                  .filter((acc) => {
                    const q = directorySearch.toLowerCase().trim();
                    if (!q) return true;
                    return (
                      acc.label.toLowerCase().includes(q) ||
                      acc.titleBn.toLowerCase().includes(q) ||
                      acc.username.toLowerCase().includes(q) ||
                      acc.role.toLowerCase().includes(q)
                    );
                  })
                  .map((acc) => {
                    const matched = users.find(
                      (u) =>
                        (u.username && u.username.toLowerCase() === acc.username.toLowerCase()) ||
                        u.role === acc.role
                    );
                    const displayName = matched?.name || acc.label;
                    const IconComp = acc.icon;

                    return (
                      <div
                        key={acc.username}
                        className="p-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 hover:border-purple-400 dark:hover:border-purple-600 shadow-sm transition-all flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className={`p-2 rounded-lg border ${acc.color}`}>
                              <IconComp className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                                {acc.label}
                              </div>
                              <div className="text-[11px] text-purple-700 dark:text-purple-400 font-medium">
                                {acc.titleBn}
                              </div>
                            </div>
                          </div>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            {acc.username}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-600 dark:text-slate-400 mb-2.5 flex items-center justify-between">
                          <span className="truncate">{displayName}</span>
                          <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                            pass: 123
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => handleAutofillCredentials(acc)}
                            className="text-[11px] font-medium py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition text-center"
                          >
                            ফর্ম লোড
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOneClickLogin(acc.username)}
                            className="text-[11px] font-bold py-1.5 px-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition text-center flex items-center justify-center gap-1"
                          >
                            <span>১-ক্লিকে লগইন</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Quick links to Student & Parent */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>শিক্ষার্থী বা অভিভাবক টেস্ট অ্যাকাউন্ট:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleOneClickLogin('student')}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition"
                  >
                    শিক্ষার্থী (Student)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOneClickLogin('parent')}
                    className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 font-bold hover:bg-blue-100 dark:hover:bg-blue-900/60 transition"
                  >
                    অভিভাবক (Parent)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 1: MOBILE NUMBER & PASSWORD LOGIN */}
          {authMode === 'mobile_login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    ১-ক্লিকে টেস্ট ডেমো রোল নির্বাচন
                  </label>
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    অটো-ফিল নম্বর ও পাসওয়ার্ড
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {roles.map((role) => {
                    const Icon = role.icon;
                    const isSelected = selectedRole === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => handleRoleSelect(role.id)}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500 dark:text-emerald-400 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <Icon className="w-4 h-4 mb-1" />
                        <span className="text-[11px] font-semibold truncate max-w-full">{role.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Number Input */}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  মোবাইল নম্বর <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 border-r border-slate-200 dark:border-slate-700 pr-2 pointer-events-none">
                    <span>🇧🇩</span>
                    <span>+৮৮</span>
                  </div>
                  <input
                    type="tel"
                    required
                    placeholder="017XXXXXXXX"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    className="w-full pl-20 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  যেমন: ০১৩৩৩-৩৬৫৫৯০, ০১৭১১-১৪৭২৯৫, ০১৭২০-৯৯৮৮৭৭
                </p>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    পাসওয়ার্ড <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Direct Login Option */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500 accent-emerald-500"
                  />
                  <span className="text-slate-600 dark:text-slate-400">লগইন মনে রাখুন</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-500 dark:text-slate-400 select-none">
                  <input
                    type="checkbox"
                    checked={directLogin}
                    onChange={(e) => setDirectLogin(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-emerald-500 accent-emerald-500"
                  />
                  <span>সরাসরি প্রবেশ (2FA স্কিপ)</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-xl shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 text-xs active:scale-[0.99] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>{selectedRoleObj.label} হিসেবে মোবাইল দিয়ে লগইন করুন</span>
                  </>
                )}
              </button>

              {/* Switch to Registration */}
              <div className="pt-2 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                <span>নতুন শিক্ষার্থী বা ফ্যাকাল্টি মেম্বার? </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMessage('');
                  }}
                  className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  এখনই রেজিস্ট্রেশন করুন
                </button>
              </div>
            </form>
          )}

          {/* SCREEN 2: EMAIL / ID LOGIN */}
          {authMode === 'email_login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    শিক্ষাবর্ষ
                  </label>
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  >
                    <option value="2026-2027">২০২৬-২০২৭ (চলমান)</option>
                    <option value="2025-2026">২০২৫-২০২৬</option>
                    <option value="2027-2028">২০২৭-২০২৮ (ভর্তি)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    প্রাতিষ্ঠানিক ইমেইল বা আইডি <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="যেমন: ariful.student@bimdt.edu.bd"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    পাসওয়ার্ড <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-xl shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 text-xs active:scale-[0.99] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>ইমেইল দিয়ে লগইন করুন</span>
                  </>
                )}
              </button>

              <div className="pt-2 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setAuthMode('magic')}
                  className="hover:text-emerald-500 font-medium"
                >
                  পাসওয়ার্ডহীন অ্যাক্সেস প্রয়োজন? <span className="text-emerald-600 dark:text-emerald-400 underline">ম্যাজিক লিংক পাঠান</span>
                </button>
              </div>
            </form>
          )}

          {/* SCREEN 3: NEW USER REGISTRATION */}
          {authMode === 'register' && (
            <form onSubmit={handleRegistrationSubmit} className="space-y-3.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-emerald-500" />
                    <span>নতুন ব্যবহারকারী নিবন্ধন ফরম</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    BIMDT পোর্টালে যুক্ত হতে সঠিক তথ্য প্রদান করুন।
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-500/30 rounded-md">
                  তাত্ক্ষণিক সক্রিয়
                </span>
              </div>

              {/* Full Name & Mobile Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    পূর্ণ নাম (বাংলা / ইংরেজি) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: তানভীর আহমেদ"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    মোবাইল নম্বর <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="01XXXXXXXXX"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Username & Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ইউজারনেম (Login Username)
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: tanvir_ddt"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    পদবি / Designation (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: সিনিয়র লেকচারার / শিক্ষার্থী"
                    value={regDesignation}
                    onChange={(e) => setRegDesignation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Role & Technology / Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ব্যবহারকারীর ভূমিকা (Role) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <optgroup label="প্রাতিষ্ঠানিক প্রশাসন ও অফিস">
                      <option value="admin">Principal / Super Admin (অধ্যক্ষ)</option>
                      <option value="vice_principal">Vice Principal (উপাধ্যক্ষ)</option>
                      <option value="academic">Academic In-Charge (একাডেমিক ইন-চার্জ)</option>
                      <option value="accountant">Chief Accountant (হিসাবরক্ষক)</option>
                      <option value="cashier">Cashier (ক্যাশিয়ার)</option>
                      <option value="admission">Admission Officer (ভর্তি কর্মকর্তা)</option>
                      <option value="office">Office Superintendent (অফিস সুপার)</option>
                    </optgroup>
                    <optgroup label="একাডেমিক ও ফ্যাকাল্টি">
                      <option value="head_teacher">Head Teacher / Dept Head (বিভাগীয় প্রধান)</option>
                      <option value="teacher">Faculty / Lecturer (মেডিকেল শিক্ষক)</option>
                      <option value="exam">Exam Controller (পরীক্ষা নিয়ন্ত্রক)</option>
                      <option value="librarian">Librarian (গ্রন্থাগারিক)</option>
                      <option value="lab_incharge">Lab In-Charge (ল্যাব ইন-চার্জ)</option>
                    </optgroup>
                    <optgroup label="শিক্ষার্থী ও অভিভাবক">
                      <option value="student">শিক্ষার্থী (Student)</option>
                      <option value="parent">অভিভাবক (Guardian/Parent)</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ডিপার্টমেন্ট / অনুষদ
                  </label>
                  <select
                    value={regDepartment}
                    onChange={(e) => setRegDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {medicalDepartments.map((dept, i) => (
                      <option key={i} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Email (Optional) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ইমেইল ঠিকানা (ঐচ্ছিক)
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    পাসওয়ার্ড নির্ধারণ করুন <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      placeholder="কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full pl-3 pr-8 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    পাসওয়ার্ড নিশ্চিত করুন <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="পাসওয়ার্ড পুনরায় লিখুন"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Submit Registration */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-xl shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 text-xs mt-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>অ্যাকাউন্ট নিবন্ধন সম্পন্ন করুন</span>
                  </>
                )}
              </button>

              <div className="text-center pt-1 text-xs text-slate-500 dark:text-slate-400">
                <span>ইতিমধ্যে অ্যাকাউন্ট রয়েছে? </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('mobile_login');
                    setErrorMessage('');
                  }}
                  className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  লগইন করুন
                </button>
              </div>
            </form>
          )}

          {/* SCREEN 4: MFA OTP VERIFICATION */}
          {authMode === 'mfa' && (
            <form onSubmit={handleOtpVerify} className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center space-y-1">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">দ্বি-পদক্ষেপ প্রমাণীকরণ (2FA)</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  আপনার মোবাইল নম্বর <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{mobileNumber}</span> এ প্রেরিত ৬-সংখ্যার ওটিপি লিখুন
                </p>
              </div>

              <div className="flex justify-center gap-2 sm:gap-3 py-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const val = e.target.value;
                      const nextOtp = [...otp];
                      nextOtp[idx] = val;
                      setOtp(nextOtp);
                    }}
                    className="w-11 h-12 text-center text-lg font-bold bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-xl shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>সেশন অনুমোদন করুন ও পোর্টালে প্রবেশ করুন</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setAuthMode('mobile_login')}
                  className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  ← লগইন পেজে ফিরে যান
                </button>
                <button
                  type="button"
                  onClick={() => showToast('ওটিপি পুনঃপ্রেরিত', 'একটি নতুন ৬-সংখ্যার এসএমএস কোড পাঠানো হয়েছে।', 'info')}
                  className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                >
                  ওটিপি পুনরায় পাঠান
                </button>
              </div>
            </form>
          )}

          {/* SCREEN 5: FORGOT PASSWORD */}
          {authMode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4 animate-in fade-in duration-200">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">পাসওয়ার্ড রিসেট করুন</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  অ্যাকাউন্ট ভেরিফিকেশন কোড পেতে আপনার নিবন্ধিত মোবাইল নম্বর বা ইমেইল লিখুন।
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">নিবন্ধিত মোবাইল নম্বর বা ইমেইল</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={resetIdentifier || mobileNumber}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    placeholder="01XXXXXXXXX বা name@bimdt.edu.bd"
                    className="w-full bg-slate-50 dark:bg-slate-950/70 border border-slate-300 dark:border-slate-700 rounded-xl px-10 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-2"
              >
                {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>রিসেট এসএমএস ওটিপি পাঠান</span>}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setAuthMode('mobile_login')}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:underline"
                >
                  ← লগইনে ফিরে যান
                </button>
              </div>
            </form>
          )}

          {/* SCREEN 6: MAGIC LINK */}
          {authMode === 'magic' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">পাসওয়ার্ডলেস ম্যাজিক লিংক</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  আপনার মেইলবক্সে সরাসরি এক-ক্লিকের অথেনটিকেশন লিংক পান।
                </p>
              </div>

              {!magicLinkSent ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setIsSubmitting(true);
                    setTimeout(() => {
                      setIsSubmitting(false);
                      setMagicLinkSent(true);
                      showToast('ম্যাজিক লিংক পাঠানো হয়েছে', `${email} ঠিকানায় এক-ক্লিক লগইন লিংক পাঠানো হয়েছে।`, 'success');
                    }, 600);
                  }}
                  className="space-y-4"
                >
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@bimdt.edu.bd"
                      className="w-full bg-slate-50 dark:bg-slate-950/70 border border-slate-300 dark:border-slate-700 rounded-xl px-10 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>ম্যাজিক টোকেন পাঠান</span>
                  </button>
                </form>
              ) : (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 rounded-xl text-center space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                  <div className="text-xs font-bold text-emerald-800 dark:text-emerald-200">ম্যাজিক লিংক পাঠানো হয়েছে!</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    আমরা <span className="font-mono text-emerald-600 dark:text-emerald-300">{email}</span> ঠিকানায় একটি লগইন লিংক পাঠিয়েছি।
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const matched = users.find((u) => u.role === selectedRole) || users[0];
                      setCurrentUser(matched);
                      setIsAuthenticated(true);
                      showToast('তাত্ক্ষণিক অ্যাক্সেস মঞ্জুর হয়েছে', `ম্যাজিক লিংকের মাধ্যমে লগইন সম্পন্ন হয়েছে`, 'success');
                    }}
                    className="px-4 py-2 bg-emerald-500 text-white text-xs font-semibold rounded-xl hover:bg-emerald-600 transition"
                  >
                    [ইমেইল লিংকে ক্লিক সিমুলেট করুন]
                  </button>
                </div>
              )}

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('mobile_login');
                    setMagicLinkSent(false);
                  }}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:underline"
                >
                  ← মোবাইল লগইনে ফিরে যান
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
