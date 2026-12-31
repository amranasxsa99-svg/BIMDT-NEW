import React, { useState } from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  UserCheck,
  ClipboardCheck,
  Award,
  DollarSign,
  BookMarked,
  Briefcase,
  MessageSquare,
  Sparkles,
  Settings,
  ChevronRight,
  ShieldCheck,
  Layers,
  Sparkle,
  PhoneCall,
  MapPin,
  LogOut,
  Download,
  Database,
  ArrowLeftRight,
  Check,
  X,
  Search,
  Building,
  CreditCard,
  BookOpen,
  UserPlus,
  Stethoscope,
  FolderPlus,
  Printer,
  Wallet,
  Calendar,
  Receipt,
  FileSpreadsheet,
  Boxes,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ModuleView, UserRole } from '../../types';
import { BIMDTLogo } from '../common/BIMDTLogo';
import { INSTITUTE_CONFIG } from '../../data/instituteConfig';

interface NavItem {
  id: ModuleView;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeColor?: string;
  roles?: string[]; // Allowed roles or all
}

interface NavGroup {
  groupName: string;
  items: NavItem[];
}

interface SidebarProps {
  onOpenDownloadModal?: () => void;
  onSwitchToDynamic?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenDownloadModal, onSwitchToDynamic }) => {
  const {
    currentView,
    setCurrentView,
    sidebarCollapsed,
    leaveRequests,
    invoices,
    notices,
    admissionApplications,
    currentUser,
    users,
    switchUser,
    logout,
  } = useApp();

  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);
  const [switchSearch, setSwitchSearch] = useState('');

  const institutionalAccounts = [
    { username: 'principal', role: 'admin' as UserRole, label: 'Principal / Super Admin', titleBn: 'অধ্যক্ষ ও প্রধান প্রশাসক', icon: ShieldCheck, color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
    { username: 'vice_principal', role: 'vice_principal' as UserRole, label: 'Vice Principal', titleBn: 'উপাধ্যক্ষ', icon: Building, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30' },
    { username: 'academic', role: 'academic' as UserRole, label: 'Academic In-Charge', titleBn: 'একাডেমিক ইন-চার্জ', icon: BookOpen, color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
    { username: 'accountant', role: 'accountant' as UserRole, label: 'Chief Accountant', titleBn: 'প্রধান হিসাবরক্ষণ কর্মকর্তা', icon: CreditCard, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
    { username: 'cashier', role: 'cashier' as UserRole, label: 'Cashier', titleBn: 'ক্যাশিয়ার ও অর্থ কর্মকর্তা', icon: CreditCard, color: 'text-teal-400 bg-teal-500/10 border-teal-500/30' },
    { username: 'admission', role: 'admission' as UserRole, label: 'Admission Officer', titleBn: 'ভর্তি কর্মকর্তা', icon: UserPlus, color: 'text-sky-400 bg-sky-500/10 border-sky-500/30' },
    { username: 'head_teacher', role: 'head_teacher' as UserRole, label: 'Head Teacher / Dept Head', titleBn: 'বিভাগীয় প্রধান', icon: Stethoscope, color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
    { username: 'teacher', role: 'teacher' as UserRole, label: 'Faculty / Teacher', titleBn: 'মেডিকেল ফ্যাকাল্টি ও প্রভাষক', icon: BookOpen, color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
    { username: 'exam', role: 'exam' as UserRole, label: 'Exam Controller', titleBn: 'পরীক্ষা নিয়ন্ত্রক', icon: ClipboardCheck, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' },
    { username: 'librarian', role: 'librarian' as UserRole, label: 'Librarian', titleBn: 'গ্রন্থাগারিক', icon: BookMarked, color: 'text-orange-400 bg-orange-500/10 border-orange-500/30' },
    { username: 'lab_incharge', role: 'lab_incharge' as UserRole, label: 'Lab In-Charge', titleBn: 'ল্যাব ইন-চার্জ', icon: Sparkles, color: 'text-violet-400 bg-violet-500/10 border-violet-500/30' },
    { username: 'office', role: 'office' as UserRole, label: 'Office Superintendent', titleBn: 'অফিস সুপারিনটেনডেন্ট', icon: Users, color: 'text-slate-400 bg-slate-500/10 border-slate-500/30' },
  ];

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending').length;
  const overdueInvoices = invoices.filter((i) => i.status === 'Overdue' || i.status === 'Unpaid').length;
  const pendingAdmissions = admissionApplications.filter((a) => a.status === 'Applied' || a.status === 'Document Verified').length;

  const navGroups: NavGroup[] = [
    {
      groupName: 'মূল ড্যাশবোর্ড',
      items: [
        {
          id: 'dashboard',
          label: 'রোল ড্যাশবোর্ড',
          icon: LayoutDashboard,
        },
      ],
    },
    {
      groupName: 'একাডেমিক ও শিক্ষার্থী (SIS)',
      items: [
        {
          id: 'academic',
          label: 'কোর্স ও ক্লাস রুটিন',
          icon: Layers,
        },
        {
          id: 'iht_medical',
          label: 'মেডিকেল ও IHT অটোমেশন',
          icon: Stethoscope,
          badge: '১৮ কোর্স',
          badgeColor: 'bg-emerald-600 text-white',
        },
        {
          id: 'bimdt_universal_print',
          label: 'BIMDT ইউনিভার্সাল প্রিন্ট ইআরপি',
          icon: Printer,
          badge: 'অফিশিয়াল',
          badgeColor: 'bg-indigo-600 text-white',
        },
        {
          id: 'bimdt_master_erp',
          label: 'BIMDT ফি কালেকশন মাস্টার',
          icon: CreditCard,
          badge: 'মাল্টি-ফি',
          badgeColor: 'bg-emerald-600 text-white',
        },
        {
          id: 'bimdt_standalone_app',
          label: 'BIMDT কম্প্যাক্ট প্রিন্ট অ্যাপ',
          icon: Printer,
          badge: 'কম্প্রেসড',
          badgeColor: 'bg-purple-600 text-white',
        },
        {
          id: 'question_bank',
          label: 'ডিজিটাল প্রশ্ন ব্যাংক',
          icon: FolderPlus,
        },
        {
          id: 'complete_admission',
          label: 'ভর্তি ও আবেদন পোর্টাল',
          icon: UserPlus,
          badge: 'অফিশিয়াল',
          badgeColor: 'bg-emerald-600 text-white',
        },
      ],
    },
    {
      groupName: 'দৈনন্দিন কার্যক্রম',
      items: [
        {
          id: 'attendance',
          label: 'উপস্থিতি ও ছুটি',
          icon: ClipboardCheck,
          badge: pendingLeaves > 0 ? pendingLeaves : undefined,
          badgeColor: 'bg-amber-500 text-white',
        },
        {
          id: 'exams',
          label: 'পরীক্ষা ও ফলাফল (GPA)',
          icon: Award,
        },
      ],
    },
    {
      groupName: 'প্রশাসনিক ব্যবস্থাপনা',
      items: [
        {
          id: 'finance',
          label: 'ফি ও অর্থ ব্যবস্থাপনা',
          icon: DollarSign,
          badge: overdueInvoices > 0 ? overdueInvoices : undefined,
          badgeColor: 'bg-rose-500 text-white',
        },
        {
          id: 'financial_report',
          label: 'আয়-ব্যয় অডিট রিপোর্ট',
          icon: FileSpreadsheet,
          badge: 'মাসিক/বাৎসরিক',
          badgeColor: 'bg-indigo-600 text-white',
        },
        {
          id: 'hr',
          label: 'শিক্ষক ও এইচআর',
          icon: Briefcase,
        },
        {
          id: 'leave_management',
          label: 'ছুটি ও শৃঙ্খলাভঙ্গ ব্যবস্থাপনা',
          icon: Calendar,
          badge: 'কোটা ও শাস্তি',
          badgeColor: 'bg-indigo-600 text-white',
        },
        {
          id: 'library_catalog',
          label: 'লাইব্রেরী ও ক্যাটালগ',
          icon: BookOpen,
        },
        {
          id: 'store_inventory',
          label: 'ষ্টোর ও ইনভেনটরি',
          icon: Boxes,
          badge: 'স্টক ও মালামাল',
          badgeColor: 'bg-blue-600 text-white',
        },
      ],
    },
    {
      groupName: 'যোগাযোগ ও সেটিংস',
      items: [
        {
          id: 'communication',
          label: 'যোগাযোগ কেন্দ্র ও নোটিশ',
          icon: MessageSquare,
          badge: notices.length,
          badgeColor: 'bg-emerald-500 text-white',
        },
        {
          id: 'design_system',
          label: 'ডিজাইন সিস্টেম ও স্পেক্স',
          icon: Sparkles,
        },
        {
          id: 'admin_console',
          label: 'অ্যাডমিন কনসোল ও কারিকুলাম',
          icon: ShieldCheck,
        },
        {
          id: 'backup',
          label: 'ডাটাবেজ ব্যাকআপ ও রিকভারি',
          icon: Database,
        },
        {
          id: 'settings',
          label: 'সিস্টেম সেটিংস',
          icon: Settings,
        },
      ],
    },
  ];

  return (
    <aside
      className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-[#0F172A] text-slate-300 border-r border-slate-800 transition-all duration-300 flex flex-col justify-between shrink-0 ${
        sidebarCollapsed ? 'w-[80px]' : 'w-[260px]'
      }`}
    >
      {/* Brand Header */}
      <div className="flex flex-col min-h-0 flex-1">
        <div className="h-[76px] flex items-center px-4 gap-3 border-b border-slate-800/80 shrink-0 bg-slate-900/40">
          <div className="shrink-0 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <BIMDTLogo size="sm" />
          </div>
          {!sidebarCollapsed && (
            <div className="overflow-hidden min-w-0 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
              <div className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5 truncate">
                <span>BIMDT ইআরপি</span>
                <span className="text-[9px] px-1.5 py-0.2 font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  মেডিকেল
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-medium truncate">ভৈরব, কিশোরগঞ্জ</div>
            </div>
          )}
          {!sidebarCollapsed && onSwitchToDynamic && (
            <button
              type="button"
              onClick={onSwitchToDynamic}
              className="ml-auto p-1.5 rounded-lg bg-slate-800/80 hover:bg-indigo-600/30 text-indigo-400 border border-slate-700 hover:border-indigo-500/40 text-[10px] transition cursor-pointer"
              title="কাস্টমাইজযোগ্য ডাইনামিক সাইডবারে স্যুইচ করুন"
            >
              ডাইনামিক
            </button>
          )}
        </div>

        {/* Navigation links scroll area */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.groupName}>
              {!sidebarCollapsed && (
                <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-2 px-2">
                  {group.groupName}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentView(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors relative group ${
                        isActive
                          ? 'bg-white/10 text-white border border-white/10 shadow-xs'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                      title={sidebarCollapsed ? item.label : undefined}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                      {!sidebarCollapsed && (
                        <span className="flex-1 text-left truncate">{item.label}</span>
                      )}

                      {/* Badge counter */}
                      {item.badge && !sidebarCollapsed && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.badgeColor || 'bg-slate-800 text-slate-200 border border-slate-700'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}

                      {sidebarCollapsed && item.badge && (
                        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#0F172A]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Footer System Status / User Card Widget & Logout */}
      <div className="p-3 border-t border-slate-800 shrink-0 space-y-2">
        {!sidebarCollapsed ? (
          <>
            <div className="bg-slate-800/60 rounded-xl p-2.5 space-y-2 border border-slate-700/50">
              <div className="flex items-center space-x-2.5 min-w-0">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-lg object-cover ring-1 ring-emerald-500/50 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-white font-semibold truncate">{currentUser.name}</p>
                  <p className="text-[10px] text-emerald-400 font-mono truncate">
                    {currentUser.phone || '০১৩৩৩-৩৬৫৫৯০'}
                  </p>
                </div>
              </div>

              <div className="pt-1.5 border-t border-slate-700/50 flex items-center justify-between text-[10px]">
                <span className="text-slate-400 font-medium truncate max-w-[110px]">
                  {currentUser.department || 'ভৈরব ক্যাম্পাস'}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-1 text-rose-400 hover:text-rose-300 font-semibold hover:underline cursor-pointer transition px-1.5 py-0.5 rounded bg-rose-500/10 border border-rose-500/20"
                  title="সিস্টেম থেকে লগআউট করুন"
                >
                  <LogOut className="w-2.5 h-2.5" />
                  <span>লগআউট</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsSwitchModalOpen(true)}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold transition cursor-pointer"
                title="অন্য অ্যাকাউন্টে স্যুইচ করুন"
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span>অ্যাকাউন্ট স্যুইচ করুন</span>
              </button>
            </div>

            <div className="px-1 flex items-center justify-between text-[10px] text-slate-500">
              <span className="flex items-center gap-1 text-slate-400">
                <PhoneCall className="w-2.5 h-2.5 text-emerald-400" />
                ০১৩৩৩-৩৬৫৫৯০
              </span>
              <button
                type="button"
                onClick={() => {
                  if (onOpenDownloadModal) {
                    onOpenDownloadModal();
                  } else {
                    setCurrentView('settings');
                  }
                }}
                className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
                title="সফটওয়্যার ডাউনলোড গাইড"
              >
                <Download className="w-2.5 h-2.5" />
                <span>ডাউনলোড</span>
              </button>
            </div>
          </>
        ) : (
          <div className="p-1 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSwitchModalOpen(true)}
              className="relative group cursor-pointer"
              title={`${currentUser.name} (স্যুইচ করতে ক্লিক করুন)`}
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-6 h-6 rounded-full object-cover ring-1 ring-emerald-400"
              />
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-black rounded-full p-0.5">
                <ArrowLeftRight className="w-2 h-2" />
              </div>
            </button>
            <button
              type="button"
              onClick={logout}
              className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition cursor-pointer"
              title="লগআউট করুন"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Institutional Account Switcher Modal */}
      {isSwitchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
                  <ArrowLeftRight className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>প্রাতিষ্ঠানিক অ্যাকাউন্ট স্যুইচিং ডিরেক্টরি</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                      পাসওয়ার্ড: 123
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    যেকোনো অ্যাকাউন্টে ১-ক্লিকে তাৎক্ষণিক প্রোফাইল পরিবর্তন করুন।
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSwitchModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search filter */}
            <div className="p-3 border-b border-slate-800 bg-slate-900/50">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="রোল, পদবি বা ইউজারনেম দিয়ে সার্চ করুন..."
                  value={switchSearch}
                  onChange={(e) => setSwitchSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* Accounts Grid */}
            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                ১২টি প্রাতিষ্ঠানিক প্রশাসনিক ও অ্যাকাডেমিক রোল
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {institutionalAccounts
                  .filter((acc) => {
                    const q = switchSearch.toLowerCase().trim();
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
                    const isCurrent = currentUser.role === acc.role || (currentUser.username && currentUser.username.toLowerCase() === acc.username.toLowerCase());
                    const IconComp = acc.icon;

                    return (
                      <button
                        key={acc.username}
                        type="button"
                        onClick={() => {
                          if (matched) {
                            switchUser(matched);
                          } else {
                            switchUser(acc.username);
                          }
                          setIsSwitchModalOpen(false);
                        }}
                        className={`p-3 rounded-xl border text-left transition flex items-start justify-between gap-2.5 cursor-pointer ${
                          isCurrent
                            ? 'bg-purple-950/40 border-purple-500 ring-1 ring-purple-500/50'
                            : 'bg-slate-800/60 border-slate-700/70 hover:bg-slate-800 hover:border-purple-400'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className={`p-2 rounded-lg border shrink-0 ${acc.color}`}>
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-white truncate">
                                {acc.label}
                              </span>
                              {isCurrent && (
                                <span className="text-[9px] px-1 py-0.2 bg-emerald-500/20 text-emerald-400 rounded font-bold">
                                  সক্রিয়
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-purple-300 font-medium truncate">
                              {acc.titleBn}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate mt-0.5">
                              {matched?.name || acc.label}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0">
                          <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                            {acc.username}
                          </span>
                          {isCurrent ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400 mt-2" />
                          ) : (
                            <span className="text-[10px] text-emerald-400 hover:underline mt-2 font-bold">
                              স্যুইচ
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
              </div>

              {/* Student and Parent Quick Access */}
              <div className="pt-3 mt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>অন্যান্য সাধারণ ইউজার:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      switchUser('student');
                      setIsSwitchModalOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold hover:bg-emerald-500/30 transition cursor-pointer"
                  >
                    শিক্ষার্থী (Student)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      switchUser('parent');
                      setIsSwitchModalOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold hover:bg-blue-500/30 transition cursor-pointer"
                  >
                    অভিভাবক (Parent)
                  </button>
                </div>
              </div>
            </div>

            {/* Footer info */}
            <div className="p-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs text-slate-400">
              <span>সব অ্যাকাউন্টের ডিফল্ট পাসওয়ার্ড: <strong className="text-white font-mono">123</strong></span>
              <button
                type="button"
                onClick={() => setIsSwitchModalOpen(false)}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-medium transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
