import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  Building2,
  Calendar,
  ChevronDown,
  UserCheck,
  LogOut,
  Sparkles,
  Sliders,
  BookOpen,
  DollarSign,
  UserPlus,
  Send,
  Menu,
  ArrowLeft,
  ArrowRight,
  Download,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_USERS } from '../../data/mockData';
import { MODULES_METADATA } from '../../data/modulesMeta';
import { INSTITUTE_CONFIG } from '../../data/instituteConfig';
import { BIMDTLogo } from '../common/BIMDTLogo';
import { UserRole } from '../../types';

interface NavbarProps {
  onOpenQuickActions?: () => void;
  onOpenDownloadModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenDownloadModal }) => {
  const {
    currentUser,
    switchRole,
    darkMode,
    toggleDarkMode,
    academicYear,
    setAcademicYear,
    branch,
    setBranch,
    setIsGlobalSearchOpen,
    setIsQuickActionOpen,
    setIsNotificationOpen,
    notices,
    toggleSidebar,
    logout,
    currentView,
    setCurrentView,
    navigateTo,
    goBack,
    goForward,
    canGoBack,
    canGoForward,
    previousView,
    nextView,
  } = useApp();

  const prevMeta = previousView ? MODULES_METADATA[previousView] : null;
  const nextMeta = nextView ? MODULES_METADATA[nextView] : null;

  const currentGlobalSession = academicYear;
  const setCurrentGlobalSession = setAcademicYear;

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [branchDropdownOpen, setBranchDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const branchRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (branchRef.current && !branchRef.current.contains(event.target as Node)) {
        setBranchDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notices.length;

  const roleColors: Record<UserRole, { badge: string; text: string }> = {
    admin: { badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800', text: 'সুপার অ্যাডমিন' },
    principal: { badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800', text: 'অধ্যক্ষ ও প্রধান প্রশাসক' },
    vice_principal: { badge: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800', text: 'উপাধ্যক্ষ' },
    academic: { badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800', text: 'একাডেমিক ইন-চার্জ' },
    accountant: { badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800', text: 'প্রধান হিসাবরক্ষক' },
    cashier: { badge: 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-800', text: 'ক্যাশিয়ার' },
    admission: { badge: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800', text: 'ভর্তি কর্মকর্তা' },
    head_teacher: { badge: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800', text: 'বিভাগীয় প্রধান' },
    teacher: { badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800', text: 'শিক্ষক / ফ্যাকাল্টি' },
    exam: { badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800', text: 'পরীক্ষা নিয়ন্ত্রক' },
    librarian: { badge: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300 border-orange-200 dark:border-orange-800', text: 'গ্রন্থাগারিক' },
    lab_incharge: { badge: 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300 border-violet-200 dark:border-violet-800', text: 'ল্যাব ইন-চার্জ' },
    office: { badge: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700', text: 'অফিস সহকারী' },
    student: { badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800', text: 'শিক্ষার্থী' },
    parent: { badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800', text: 'অভিভাবক' },
  };

  const branchTranslations: Record<string, string> = {
    'North Campus (Main)': 'লক্ষীপুর মূল ক্যাম্পাস (ভৈরব)',
    'South Valley Campus': 'ডেন্টাল টেকনোলজি অনুষদ',
    'Downtown Tech Hub': 'মেডিকেল ল্যাব ও ফার্মেসি ভবন',
  };

  return (
    <header className="sticky top-0 z-30 h-[72px] bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="h-full px-6 flex items-center justify-between gap-4">
        {/* Left Side: Mobile toggle + Back/Forward buttons + Branch / Academic Year Selector */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggleSidebar}
            className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="সাইডবার টগল করুন"
            aria-label="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Quick Back / Forward History Controls */}
          <div className="flex items-center bg-slate-50 dark:bg-slate-800/90 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5">
            <button
              onClick={goBack}
              disabled={!canGoBack}
              title={
                canGoBack && prevMeta
                  ? `পূর্ববর্তী ফিচার: ${prevMeta.title} (Alt + ◀)`
                  : 'কোনো পূর্ববর্তী ফিচার নেই'
              }
              aria-label="Go Back"
              className={`p-1.5 rounded-md transition ${
                canGoBack
                  ? 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 hover:text-emerald-600 shadow-xs'
                  : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-40'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="w-px h-3.5 bg-slate-200 dark:bg-slate-700" />

            <button
              onClick={goForward}
              disabled={!canGoForward}
              title={
                canGoForward && nextMeta
                  ? `পরবর্তী ফিচার: ${nextMeta.title} (Alt + ▶)`
                  : 'কোনো পরবর্তী ফিচার নেই'
              }
              aria-label="Go Forward"
              className={`p-1.5 rounded-md transition ${
                canGoForward
                  ? 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 hover:text-emerald-600 shadow-xs'
                  : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-40'
              }`}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Academic Branch Selector */}
          <div className="relative hidden md:block" ref={branchRef}>
            <button
              onClick={() => setBranchDropdownOpen(!branchDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/90 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 transition"
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-500" />
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {branchTranslations[branch] || branch}
              </span>
              <span className="text-slate-300 dark:text-slate-600">|</span>
              <span className="text-slate-500 dark:text-slate-400">{academicYear}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {branchDropdownOpen && (
              <div className="absolute left-0 mt-2 w-64 p-2 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  ক্যাম্পাস শাখা নির্বাচন করুন
                </div>
                {[
                  { key: 'North Campus (Main)', label: 'লক্ষীপুর মূল ক্যাম্পাস (ভৈরব)' },
                  { key: 'South Valley Campus', label: 'ডেন্টাল টেকনোলজি অনুষদ' },
                  { key: 'Downtown Tech Hub', label: 'মেডিকেল ল্যাব ও ফার্মেসি ভবন' },
                ].map((b) => (
                  <button
                    key={b.key}
                    onClick={() => {
                      setBranch(b.key);
                      setBranchDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg flex items-center justify-between transition ${
                      branch === b.key
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{b.label}</span>
                    {branch === b.key && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
                  </button>
                ))}

                <div className="my-1 border-t border-slate-100 dark:border-slate-800"></div>
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  শিক্ষাবর্ষ
                </div>
                {[
                  { year: '2026-2027', label: '২০২৬-২০২৭ (চলমান)' },
                  { year: '2025-2026', label: '২০২৫-২০২৬ (আর্কাইভ)' },
                  { year: '2027-2028', label: '২০২৭-২০২৮ (ভর্তি)' },
                ].map((yr) => (
                  <button
                    key={yr.year}
                    onClick={() => {
                      setAcademicYear(yr.year);
                      setBranchDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg flex items-center justify-between transition ${
                      academicYear === yr.year
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{yr.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* শীর্ষ ন্যাভবারে গ্লোবাল ম্যানুয়াল শিক্ষাবর্ষ / সেশন ইনপুট */}
          <div className="flex items-center gap-2 bg-[#0a101f] border border-slate-700/80 px-3 py-1.5 rounded-xl shadow-inner">
            <div className="flex flex-col text-left">
              <span className="text-[9px] text-indigo-400 font-bold tracking-wider uppercase">বর্তমান শিক্ষাবর্ষ / সেশন:</span>
              <input
                type="text"
                value={currentGlobalSession}
                onChange={(e) => {
                  setCurrentGlobalSession(e.target.value);
                  localStorage.setItem("erp_active_global_session", e.target.value);
                }}
                placeholder="যেমন: 2026-2027"
                className="bg-transparent text-white font-mono font-bold text-xs outline-none border-b border-dashed border-slate-600 focus:border-indigo-400 w-24 tracking-wide"
                title="যে কোনো শিক্ষাবর্ষ কিবোর্ডে ম্যানুয়ালি টাইপ করুন"
              />
            </div>
          </div>
        </div>

        {/* Center: Global Search Bar */}
        <div className="flex-1 max-w-xl mx-2">
          <button
            onClick={() => setIsGlobalSearchOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-1.5 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 transition"
          >
            <div className="flex items-center gap-2.5">
              <Search className="w-4 h-4 text-slate-400" />
              <span className="truncate">শিক্ষার্থী, শিক্ষক, কোর্স, ইনভয়েস অনুসন্ধান করুন (Cmd + K)...</span>
            </div>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right Side: Download Code, Quick Actions, Role Switcher, Notifications, Dark Mode, Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Download & Export Source Button [Screenshot 281] */}
          <button
            onClick={() => {
              if (onOpenDownloadModal) {
                onOpenDownloadModal();
              } else {
                setCurrentView('settings');
              }
            }}
            className="bg-[#0a233b] border border-teal-500/50 text-teal-300 hover:bg-[#0c2c4a] px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            title="সফটওয়্যারের সম্পূর্ণ কোড ডাউনলোড ও রান করার গাইড"
          >
            <Download size={13} />
            <span className="hidden md:inline">সফটওয়্যার ডাউনলোড</span>
            <span className="md:hidden">ডাউনলোড</span>
          </button>

          {/* Quick Actions Button [Screenshot 281] */}
          <button
            onClick={() => setIsQuickActionOpen(true)}
            className="bg-[#059669] hover:bg-[#047857] text-white px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-950 transition cursor-pointer"
          >
            <Plus size={14} />
            <span>+ দ্রুত অ্যাকশন</span>
          </button>

          {/* Role Switcher Pill Dropdown */}
          <div className="hidden lg:flex items-center bg-slate-50 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-emerald-500" /> রোল:
            </span>
            <select
              value={currentUser.role}
              onChange={(e) => switchRole(e.target.value as UserRole)}
              aria-label="Switch User Role"
              className="text-xs font-semibold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 outline-none cursor-pointer hover:border-emerald-400 transition"
            >
              <option value="admin">সুপার অ্যাডমিন (অধ্যক্ষ)</option>
              <option value="teacher">শিক্ষক (অধ্যাপক এলেনা)</option>
              <option value="student">শিক্ষার্থী (লিয়াম হ্যারিসন)</option>
              <option value="parent">অভিভাবক (রবার্ট হ্যারিসন)</option>
              <option value="accountant">হিসাবরক্ষক (মার্কাস স্টার্লিং)</option>
              <option value="librarian">গ্রন্থাগারিক (ব্রেন্ডা মোরালেস)</option>
            </select>
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={darkMode ? 'লাইট মোডে পরিবর্তন' : 'ডার্ক মোডে পরিবর্তন'}
            aria-label="Toggle Theme Mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Notifications Bell */}
          <button
            onClick={() => setIsNotificationOpen(true)}
            className="relative p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="বিজ্ঞপ্তি ও নোটিশ"
            aria-label="Open Notifications Drawer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#EF4444] rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse" />
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-8 h-8 rounded-lg object-cover ring-2 ring-emerald-500/30"
              />
              <div className="hidden xl:block text-left text-xs leading-tight">
                <div className="font-semibold text-slate-800 dark:text-slate-200">{currentUser.name}</div>
                <div className="text-[10px] text-slate-400">{roleColors[currentUser.role].text}</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* User Profile Dropdown */}
            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 p-3 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-lg object-cover ring-2 ring-emerald-500/40"
                  />
                  <div className="overflow-hidden min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{currentUser.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{currentUser.email}</div>
                    {currentUser.phone && (
                      <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold truncate flex items-center gap-1">
                        <span>📱 {currentUser.phone}</span>
                      </div>
                    )}
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                        roleColors[currentUser.role].badge
                      }`}
                    >
                      {roleColors[currentUser.role].text}
                    </span>
                  </div>
                </div>

                {/* Switch Role Fast list */}
                <div className="py-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                    রোল পরিবর্তন করুন
                  </div>
                  <div className="space-y-1">
                    {DEMO_USERS.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          switchRole(u.role);
                          setProfileDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition ${
                          currentUser.role === u.role
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <img src={u.avatarUrl} alt={u.name} className="w-5 h-5 rounded-full object-cover" />
                          <span className="truncate">{u.name}</span>
                        </div>
                        <span className="text-[10px] font-bold opacity-75">{roleColors[u.role].text}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      if (onOpenDownloadModal) {
                        onOpenDownloadModal();
                      } else {
                        setCurrentView('settings');
                      }
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-lg transition font-bold"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-500" />
                    <span>কোড ও সফটওয়্যার ডাউনলোড</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('settings');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                  >
                    <Sliders className="w-3.5 h-3.5 text-slate-400" />
                    <span>সিস্টেম সেটিংস ও পছন্দসমূহ</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView('design_system');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                    <span>ডিজাইন সিস্টেম ও আর্কিটেকচার</span>
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition font-semibold"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>লগ আউট (লগইন পোর্টালে যান)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
