import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  CreditCard,
  BookOpen,
  Wallet,
  FileSpreadsheet,
  Building2,
  Calendar,
  Clock,
  Printer,
  RotateCcw,
  CheckCircle2,
  BookMarked,
  GraduationCap,
  Boxes,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Database,
  Settings,
  LogOut,
  ArrowLeftRight,
  PhoneCall,
  Download,
  Search,
  X,
  Check,
  Building,
  Stethoscope,
  ClipboardCheck,
  Pencil,
  Camera,
  UploadCloud,
  User
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ModuleView, UserRole } from "../../types";

export interface MenuItemConfig {
  id: string;
  title: string;
  icon: string;
  badge?: string;
  badgeColor?: string;
}

export interface MenuCategoryConfig {
  id: string;
  title: string;
  items: MenuItemConfig[];
}

// সফটওয়্যারের প্রমিত ডিফল্ট মেনু কাঠামো (LATEST STABLE BUILD: 14-10-2026 / CAPTURE 23_3)
const DEFAULT_MENU_CONFIG: MenuCategoryConfig[] = [
  {
    id: "cat_academic",
    title: "একাডেমিক ও শিক্ষার্থী (SIS)",
    items: [
      { id: "complete_admission", title: "ভর্তি ও আবেদন পোর্টাল", icon: "UserPlus", badge: "নতুন", badgeColor: "bg-emerald-600 text-white font-bold shadow-xs" },
      { id: "curriculum", title: "কারিকুলাম ও সিলেবাস", icon: "BookOpen", badge: "১৮ কোর্স" },
      { id: "digital_question", title: "ডিজিটাল প্রশ্ন ব্যাংক", icon: "BookMarked" }
    ]
  },
  {
    id: "cat_finance",
    title: "ফি ও অর্থ ব্যবস্থাপনা",
    items: [
      { id: "multi_fee", title: "ফি কালেকশন (মাল্টি-ফি)", icon: "CreditCard" },
      { id: "audit_report", title: "আয়-ব্যয় অডিট...", icon: "FileSpreadsheet", badge: "মাসিক/বাৎসরিক" }
    ]
  },
  {
    id: "cat_hr",
    title: "কর্মকর্তা ও এইচআর ব্যবস্থাপনা",
    items: [
      { id: "leave_management", title: "ছুটি ও শৃঙ্খলাভঙ্গ ব্য...", icon: "Clock", badge: "কোটা ও শাস্তি" },
      { id: "employee_list", title: "শিক্ষক ও কর্মকর্তা তালিকা", icon: "GraduationCap" }
    ]
  },
  {
    id: "cat_library_store",
    title: "লাইব্রেরী ও স্টোর ব্যবস্থাপনা",
    items: [
      { id: "library_catalog", title: "লাইব্রেরী ও ক্যাটালগ", icon: "BookOpen" },
      { id: "store_inventory", title: "স্টোর ও ইনভেনটরি", icon: "Boxes", badge: "স্টক ও মালামাল" }
    ]
  },
  {
    id: "cat_communication_settings",
    title: "যোগাযোগ ও সেটিংস",
    items: [
      { id: "communications_notice", title: "যোগাযোগ কেন্দ্র ও নোটিশ", icon: "MessageSquare", badge: "3", badgeColor: "bg-emerald-600 text-white border border-emerald-500 font-mono" },
      { id: "design_spectra", title: "ডিজাইন সিস্টেম ও স্পেক্ট্রা", icon: "Sparkles" },
      { id: "admin_console", title: "অ্যাডমিন কনসোল ও কারিকুলাম", icon: "ShieldCheck" },
      { id: "database_backup", title: "ডাটাবেজ ব্যাকআপ ও রিকভারি", icon: "Database" },
      { id: "system_settings", title: "সিস্টেম সেটিংস", icon: "Settings" }
    ]
  }
];

interface DynamicAdminSidebarProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  onOpenDownloadModal?: () => void;
}

export default function DynamicAdminSidebar({
  activeTab: propActiveTab,
  setActiveTab: propSetActiveTab,
  onOpenDownloadModal
}: DynamicAdminSidebarProps) {
  const {
    currentView,
    setCurrentView,
    currentUser,
    users,
    switchUser,
    logout,
    updatePrincipalProfile,
    exportMasterDatabase,
    importMasterDatabase,
    showToast
  } = useApp();
  const activeTab = propActiveTab !== undefined ? propActiveTab : currentView;
  const backupFileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleBackupFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        importMasterDatabase(parsed);
      } catch (err) {
        console.error("Backup JSON parse error:", err);
        showToast("ব্যাকআপ ফাইল ত্রুটি", "নির্বাচিত ফাইলটি সঠিক JSON ব্যাকআপ নয়।", "error");
      } finally {
        if (backupFileInputRef.current) {
          backupFileInputRef.current.value = "";
        }
      }
    };
    reader.readAsText(file, "utf-8");
  };

  // প্রাতিষ্ঠানিক অ্যাকাউন্ট স্যুইচিং স্টেট
  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);
  const [switchSearch, setSwitchSearch] = useState("");

  // অধ্যক্ষ প্রোফাইল ও স্বাক্ষরকারী তথ্য সম্পাদনা স্টেট (Capture 53)
  const [isEditPrincipalModalOpen, setIsEditPrincipalModalOpen] = useState(false);
  const [principalForm, setPrincipalForm] = useState({
    name: "",
    phone: "",
    designation: "",
    department: "",
    avatarUrl: ""
  });
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Sync form when modal opens or currentUser changes
  useEffect(() => {
    if (currentUser) {
      setPrincipalForm({
        name: currentUser.name || "ডা. মোস্তাফিজুর রহমান",
        phone: currentUser.phone || "01333-365590",
        designation: currentUser.designation || "অধ্যক্ষ ও প্রধান প্রশাসক",
        department: currentUser.department || "মেডিকেল ও ডেন্টাল প্রশাসন",
        avatarUrl: currentUser.avatarUrl || ""
      });
      setAvatarPreview(currentUser.avatarUrl || "");
    }
  }, [currentUser, isEditPrincipalModalOpen]);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("অনুগ্রহ করে একটি ছবি ফাইল (JPG, PNG, WebP) নির্বাচন করুন");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setAvatarPreview(result);
        setPrincipalForm((prev) => ({ ...prev, avatarUrl: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePrincipalProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!principalForm.name.trim()) {
      alert("অনুগ্রহ করে অধ্যক্ষের পুরো নাম প্রদান করুন");
      return;
    }
    updatePrincipalProfile({
      name: principalForm.name.trim(),
      phone: principalForm.phone.trim() || "01333-365590",
      designation: principalForm.designation.trim() || "অধ্যক্ষ ও প্রধান প্রশাসক",
      department: principalForm.department.trim() || "মেডিকেল ও ডেন্টাল প্রশাসন",
      avatarUrl: avatarPreview || principalForm.avatarUrl
    });
    setIsEditPrincipalModalOpen(false);
  };

  const institutionalAccounts = [
    { username: "principal", role: "admin" as UserRole, label: "Principal / Super Admin", titleBn: "অধ্যক্ষ ও প্রধান প্রশাসক", icon: ShieldCheck, color: "text-purple-400 bg-purple-500/10 border-purple-500/30" },
    { username: "vice_principal", role: "vice_principal" as UserRole, label: "Vice Principal", titleBn: "উপাধ্যক্ষ", icon: Building, color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30" },
    { username: "academic", role: "academic" as UserRole, label: "Academic In-Charge", titleBn: "একাডেমিক ইন-চার্জ", icon: BookOpen, color: "text-blue-400 bg-blue-500/10 border-blue-500/30" },
    { username: "accountant", role: "accountant" as UserRole, label: "Chief Accountant", titleBn: "প্রধান হিসাবরক্ষণ কর্মকর্তা", icon: CreditCard, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
    { username: "cashier", role: "cashier" as UserRole, label: "Cashier", titleBn: "ক্যাশিয়ার ও অর্থ কর্মকর্তা", icon: CreditCard, color: "text-teal-400 bg-teal-500/10 border-teal-500/30" },
    { username: "admission", role: "admission" as UserRole, label: "Admission Officer", titleBn: "ভর্তি কর্মকর্তা", icon: UserPlus, color: "text-sky-400 bg-sky-500/10 border-sky-500/30" },
    { username: "head_teacher", role: "head_teacher" as UserRole, label: "Head Teacher / Dept Head", titleBn: "বিভাগীয় প্রধান", icon: Stethoscope, color: "text-rose-400 bg-rose-500/10 border-rose-500/30" },
    { username: "teacher", role: "teacher" as UserRole, label: "Faculty / Teacher", titleBn: "মেডিকেল ফ্যাকাল্টি ও প্রভাষক", icon: BookOpen, color: "text-amber-400 bg-amber-500/10 border-amber-500/30" },
    { username: "exam", role: "exam" as UserRole, label: "Exam Controller", titleBn: "পরীক্ষা নিয়ন্ত্রক", icon: ClipboardCheck, color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30" },
    { username: "librarian", role: "librarian" as UserRole, label: "Librarian", titleBn: "গ্রন্থাগারিক", icon: BookMarked, color: "text-orange-400 bg-orange-500/10 border-orange-500/30" },
    { username: "lab_incharge", role: "lab_incharge" as UserRole, label: "Lab In-Charge", titleBn: "ল্যাব ইন-চার্জ", icon: Sparkles, color: "text-violet-400 bg-violet-500/10 border-violet-500/30" },
    { username: "office", role: "office" as UserRole, label: "Office Superintendent", titleBn: "অফিস সুপারিনটেনডেন্ট", icon: Users, color: "text-slate-400 bg-slate-500/10 border-slate-500/30" }
  ];

  // ক্যাশড মেনু ব্যবস্থাপনা (v9 - Capture 30 with System Settings)
  const [sidebarMenu, setSidebarMenu] = useState<MenuCategoryConfig[]>(() => {
    try {
      const saved = localStorage.getItem("bimdt_admin_sidebar_menu_v9");
      if (saved) {
        const parsed: MenuCategoryConfig[] = JSON.parse(saved);
        const commCat = parsed.find((c) => c.id === "cat_communication_settings");
        if (commCat && !commCat.items.some((it) => it.id === "system_settings")) {
          commCat.items.push({ id: "system_settings", title: "সিস্টেম সেটিংস", icon: "Settings" });
        }
        return parsed;
      }
      return DEFAULT_MENU_CONFIG;
    } catch {
      return DEFAULT_MENU_CONFIG;
    }
  });

  // মেনু আপডেট হলে লোকাল স্টোরেজে সংরক্ষণ
  useEffect(() => {
    localStorage.setItem("bimdt_admin_sidebar_menu_v9", JSON.stringify(sidebarMenu));
    localStorage.removeItem("bimdt_admin_sidebar_menu_v8");
    localStorage.removeItem("bimdt_admin_sidebar_menu_v7");
    localStorage.removeItem("bimdt_admin_sidebar_menu_v6");
    localStorage.removeItem("bimdt_admin_sidebar_menu_v5");
    localStorage.removeItem("bimdt_admin_sidebar_menu_v4");
  }, [sidebarMenu]);

  // আইকন রেন্ডারার
  const getIcon = (name: string) => {
    const props = { size: 15 };
    switch (name) {
      case "UserPlus": return <UserPlus {...props} />;
      case "Users": return <Users {...props} />;
      case "BookOpen":
      case "Library": return <BookOpen {...props} />;
      case "CreditCard": return <CreditCard {...props} />;
      case "Wallet": return <Wallet {...props} />;
      case "FileSpreadsheet": return <FileSpreadsheet {...props} />;
      case "Printer": return <Printer {...props} />;
      case "Clock": return <Clock {...props} />;
      case "GraduationCap": return <GraduationCap {...props} />;
      case "Building2": return <Building2 {...props} />;
      case "BookMarked": return <BookMarked {...props} />;
      case "Boxes":
      case "Package": return <Boxes {...props} />;
      case "MessageSquare": return <MessageSquare {...props} />;
      case "Sparkles": return <Sparkles {...props} />;
      case "ShieldCheck": return <ShieldCheck {...props} />;
      case "Database": return <Database {...props} />;
      case "Settings": return <Settings {...props} />;
      default: return <LayoutDashboard {...props} />;
    }
  };

  const isItemActive = (itemId: string) => {
    if (activeTab === itemId) return true;
    if ((itemId === "admission" || itemId === "complete_admission") && (activeTab === "admissions" || activeTab === "admission" || activeTab === "complete_admission")) return true;
    if (itemId === "curriculum" && (activeTab === "academic" || activeTab === "curriculum")) return true;
    if (itemId === "digital_question" && (activeTab === "question_bank" || activeTab === "digital_question")) return true;
    if (
      (itemId === "fee_collection" || itemId === "multi_fee" || itemId === "accounts_management") &&
      (activeTab === "finance" || activeTab === "fee_collection" || activeTab === "multi_fee" || activeTab === "accounts_management")
    ) return true;
    if (
      (itemId === "audit_report" || itemId === "financial_report") &&
      (activeTab === "financial_report" || activeTab === "audit_report")
    ) return true;
    if (itemId === "leave_management" && activeTab === "leave_management") return true;
    if (itemId === "employee_list" && (activeTab === "hr" || activeTab === "employee_list")) return true;
    if (itemId === "library_catalog" && (activeTab === "library_catalog" || activeTab === "library")) return true;
    if (itemId === "store_inventory" && activeTab === "store_inventory") return true;
    if ((itemId === "communications_notice" || itemId === "communication") && (activeTab === "communications_notice" || activeTab === "communication")) return true;
    if ((itemId === "design_spectra" || itemId === "design_system") && (activeTab === "design_spectra" || activeTab === "design_system")) return true;
    if (itemId === "admin_console" && activeTab === "admin_console") return true;
    if ((itemId === "database_backup" || itemId === "backup") && (activeTab === "database_backup" || activeTab === "backup")) return true;
    if ((itemId === "system_settings" || itemId === "settings" || itemId === "institute_settings") && (activeTab === "system_settings" || activeTab === "settings" || activeTab === "institute_settings")) return true;
    return false;
  };

  const handleItemClick = (tabId: string) => {
    if (propSetActiveTab) {
      propSetActiveTab(tabId);
    } else {
      let target: ModuleView;
      switch (tabId) {
        case "admission":
        case "admissions":
        case "complete_admission":
          target = "complete_admission"; break;
        case "curriculum": target = "academic"; break;
        case "digital_question": target = "question_bank"; break;
        case "manual_multi_expense":
        case "multi_expense_voucher":
          target = "manual_expense"; break;
        case "fee_collection":
        case "multi_fee":
        case "accounts_management":
          target = "accounts_management"; break;
        case "audit_report":
        case "financial_report":
          target = "financial_report"; break;
        case "leave_management": target = "leave_management"; break;
        case "employee_list": target = "hr"; break;
        case "library_catalog": target = "library_catalog"; break;
        case "store_inventory": target = "store_inventory"; break;
        case "communications_notice":
        case "communication":
          target = "communications_notice"; break;
        case "design_spectra":
        case "design_system":
          target = "design_spectra"; break;
        case "admin_console":
          target = "admin_console"; break;
        case "database_backup":
        case "backup":
          target = "database_backup"; break;
        case "system_settings":
        case "settings":
        case "institute_settings":
          target = "system_settings"; break;
        default: target = tabId as ModuleView; break;
      }
      setCurrentView(target);
    }
  };

  return (
    <aside className="w-64 bg-[#0b0f19] text-slate-200 flex flex-col shrink-0 border-r border-slate-800 h-screen select-none relative z-30 font-sans">
      {/* ১. শীর্ষ ব্র্যান্ডিং হেডার (এডিট ও স্ট্যান্ডার্ড বাটন সম্পূর্ণ অপসারিত) */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-[#070b14]/80">
        <div>
          <h2 className="text-sm font-bold text-indigo-400 flex items-center gap-1.5">
            <LayoutDashboard size={16} /> BIMDT ইআরপি
          </h2>
          <p className="text-[10px] text-slate-400">একাডেমিক ও অর্থ প্রশাসন</p>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
          ডায়নামিক
        </span>
      </div>

      {/* ২. স্ক্রলেবল মেনু তালিকা (সকল ডায়নামিক মডিউল ১০০% অক্ষত) */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
        {sidebarMenu.map((category) => {
          // ফি ও অর্থ ব্যবস্থাপনা ক্যাটাগরি
          if (category.id === "cat_finance") {
            return (
              <div key={category.id} className="space-y-1">
                <span className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  ফি ও অর্থ ব্যবস্থাপনা
                </span>

                {/* ১. ফি কালেকশন (মাল্টি-ফি) */}
                <button
                  type="button"
                  onClick={() => handleItemClick("multi_fee")}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition cursor-pointer ${
                    activeTab === "multi_fee" || activeTab === "fee_collection" || activeTab === "finance"
                      ? "bg-indigo-600 text-white font-bold shadow"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <CreditCard size={15} />
                    <span>ফি কালেকশন (মাল্টি-ফি)</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-bold">
                    মাল্টি-ফি
                  </span>
                </button>

                {/* ২. আয়-ব্যয় অডিট */}
                <button
                  type="button"
                  onClick={() => handleItemClick("audit_report")}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition cursor-pointer ${
                    activeTab === "audit_report" || activeTab === "financial_report"
                      ? "bg-indigo-600 text-white font-bold shadow"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <FileSpreadsheet size={15} />
                    <span>আয়-ব্যয় অডিট...</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-bold">
                    মাসিক/বাৎসরিক
                  </span>
                </button>
              </div>
            );
          }

          return (
            <div key={category.id} className="space-y-1">
              {/* মূল ক্যাটাগরি হেডার */}
              <div className="flex items-center justify-between px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <span>{category.title}</span>
              </div>

              {/* সাব-মেনু আইটেমসমূহ */}
              <div className="space-y-1">
                {category.items.map((item) => {
                  const isActive = isItemActive(item.id);

                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between rounded-xl transition border ${
                        isActive
                          ? "bg-indigo-600 border-indigo-500 text-white shadow font-bold"
                          : "bg-slate-900/50 border-transparent text-slate-300 hover:bg-slate-800/80 hover:text-white"
                      }`}
                    >
                      {/* সাব-মেনু বাটন */}
                      <button
                        type="button"
                        onClick={() => handleItemClick(item.id)}
                        className="flex-1 flex items-center gap-2.5 px-3 py-2 text-left cursor-pointer overflow-hidden"
                      >
                        <span className={isActive ? "text-white" : "text-indigo-400"}>
                          {getIcon(item.icon)}
                        </span>
                        <span className="truncate text-xs">{item.title}</span>
                      </button>

                      {/* ব্যাজ */}
                      {item.badge && (
                        <div className="pr-2 flex items-center">
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                              item.badgeColor
                                ? item.badgeColor
                                : item.badge === "3"
                                ? "bg-emerald-600 text-white border border-emerald-500 font-mono shadow-xs"
                                : isActive
                                ? "bg-indigo-700 text-white border border-indigo-400/40"
                                : "bg-slate-800 text-slate-400 border border-slate-700"
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {category.items.length === 0 && (
                  <div className="text-[10px] text-slate-500 italic px-3 py-1 bg-slate-950/40 rounded-lg">
                    এই ক্যাটাগরিতে কোনো ফিচার নেই
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ৩. বটম ইউজার প্রোফাইল ও অথেন্টিকেশন প্যানেল (ইনস্টিটিউশনাল কার্ড - Capture 53) */}
      <div className="p-3 border-t border-slate-800 shrink-0 space-y-2 bg-[#070b14]">
        <div className="bg-slate-900/90 rounded-xl p-2.5 space-y-2 border border-slate-800 relative group/principalCard">
          <div className="flex items-center space-x-2.5 min-w-0">
            {/* প্রোফাইল ছবি ও এডিট ইন্ডিকেটর */}
            <div className="relative shrink-0 group">
              <img
                src={currentUser?.avatarUrl || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80"}
                alt={currentUser?.name || "ডা. মোস্তাফিজুর রহমান"}
                className="w-10 h-10 rounded-xl object-cover ring-1 ring-emerald-500/50 shadow-sm bg-slate-950"
              />
              <button
                type="button"
                onClick={() => setIsEditPrincipalModalOpen(true)}
                title="ছবি ও প্রোফাইল এডিট করুন (Capture 53)"
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-md transition border border-slate-950 cursor-pointer"
              >
                <Pencil className="w-2.5 h-2.5" />
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs text-white font-bold truncate">
                  {currentUser?.name || "ডা. মোস্তাফিজুর রহমান"}
                </p>
                <button
                  type="button"
                  onClick={() => setIsEditPrincipalModalOpen(true)}
                  className="p-1 rounded-md bg-slate-800 hover:bg-emerald-600/30 text-slate-300 hover:text-emerald-300 border border-slate-700/60 transition cursor-pointer shrink-0"
                  title="অধ্যক্ষ প্রোফাইল সম্পাদনা করুন (Capture 53)"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              </div>
              <p className="text-[10px] text-emerald-400 font-mono font-medium truncate">
                {currentUser?.phone || "01333-365590"}
              </p>
            </div>
          </div>

          <div className="pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
            <span className="text-slate-300 font-medium truncate max-w-[125px]">
              {currentUser?.designation || currentUser?.department || "মেডিকেল ও ডেন্টাল প্রশাসন"}
            </span>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1 text-rose-400 hover:text-rose-300 font-bold hover:underline cursor-pointer transition px-1.5 py-0.5 rounded bg-rose-500/10 border border-rose-500/20"
              title="সিস্টেম থেকে লগআউট করুন"
            >
              <LogOut className="w-2.5 h-2.5" />
              <span>[→ লগআউট</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsSwitchModalOpen(true)}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold transition cursor-pointer shadow-xs"
            title="অন্য প্রাতিষ্ঠানিক অ্যাকাউন্টে স্যুইচ করুন"
          >
            <ArrowLeftRight className="w-3 h-3" />
            <span>🔄 অ্যাকাউন্ট সুইচ করুন</span>
          </button>
        </div>

        {/* ফুটার অফলাইন ব্যাকআপ ও রিস্টোর বাটনসমূহ */}
        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              exportMasterDatabase();
            }}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold transition cursor-pointer shadow-xs"
            title="সকল মডিউলের ডাটাবেজ JSON ফাইল হিসেবে সংরক্ষণ করুন"
          >
            <span>💾 ডাটাবেজ ফাইল সেভ করুন</span>
          </button>

          <input
            ref={backupFileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleBackupFileSelected}
            className="hidden"
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              backupFileInputRef.current?.click();
            }}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[10px] font-bold transition cursor-pointer shadow-xs"
            title="পূর্বে সেভ করা JSON ব্যাকআপ ফাইল থেকে ডাটাবেজ লোড করুন"
          >
            <span>📂 ব্যাকআপ ফাইল লোড করুন</span>
          </button>
        </div>

        {/* ফুটার ইনফো: মোবাইল নাম্বার ও ডাউনলোড (ডাইনামিক মোবাইল নাম্বার) */}
        <div className="px-1 flex items-center justify-between text-[10px] text-slate-400">
          <span className="flex items-center gap-1 text-slate-300 font-mono">
            <PhoneCall className="w-2.5 h-2.5 text-emerald-400" />
            {currentUser?.phone || "01333-365590"}
          </span>
          <button
            type="button"
            onClick={() => {
              if (onOpenDownloadModal) {
                onOpenDownloadModal();
              } else {
                setCurrentView("system_settings");
              }
            }}
            className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold cursor-pointer transition hover:underline"
            title="সফটওয়্যার সোর্স ও ডাউনলোড"
          >
            <Download className="w-2.5 h-2.5" />
            <span>ডাউনলোড</span>
          </button>
        </div>
      </div>

      {/* প্রাতিষ্ঠানিক অ্যাকাউন্ট স্যুইচিং মডাল */}
      {isSwitchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] text-slate-200">
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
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
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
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
                    const matched = (users || []).find(
                      (u) =>
                        (u.username && u.username.toLowerCase() === acc.username.toLowerCase()) ||
                        u.role === acc.role
                    );
                    const isCurrent = currentUser?.role === acc.role || (currentUser?.username && currentUser.username.toLowerCase() === acc.username.toLowerCase());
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
                            ? "bg-purple-950/40 border-purple-500 ring-1 ring-purple-500/50"
                            : "bg-slate-800/60 border-slate-700/70 hover:bg-slate-800 hover:border-purple-400"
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
                      switchUser("student");
                      setIsSwitchModalOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold hover:bg-emerald-500/30 transition cursor-pointer"
                  >
                    শিক্ষার্থী (Student)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      switchUser("parent");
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

      {/* =========================================================================
          অধ্যক্ষ প্রোফাইল ও স্বাক্ষরকারী তথ্য সম্পাদনা মোডাল (Capture 53)
      ========================================================================= */}
      {isEditPrincipalModalOpen && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-150 select-text"
          onClick={() => setIsEditPrincipalModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg bg-[#0b1220] rounded-2xl border-2 border-emerald-500/50 shadow-2xl text-white overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* হেডার */}
            <div className="bg-gradient-to-r from-emerald-950/90 via-[#0a273b] to-emerald-950/90 px-5 py-4 border-b border-emerald-500/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 shadow-inner">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white tracking-wide flex items-center gap-2">
                    অধ্যক্ষ প্রোফাইল ও স্বাক্ষরকারী তথ্য সম্পাদনা
                    <span className="text-[10px] bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 px-1.5 py-0.2 rounded font-mono font-bold">
                      Capture 53
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-300">
                    ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (প্রধান প্রশাসন)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditPrincipalModalOpen(false)}
                className="text-slate-400 hover:text-white bg-slate-900/60 hover:bg-slate-800 p-1.5 rounded-lg border border-slate-700/60 transition cursor-pointer"
                title="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* ফর্ম বডি */}
            <form onSubmit={handleSavePrincipalProfile} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* ১. প্রোফাইল ছবি আপলোড সেকশন */}
              <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-col sm:flex-row items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src={avatarPreview || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80"}
                    alt="Principal Avatar Preview"
                    className="w-20 h-20 rounded-2xl object-cover ring-2 ring-emerald-500/60 shadow-md bg-slate-950"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-1 shadow-xs border border-slate-900">
                    <Camera className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
                  <div className="text-xs font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                    <UploadCloud className="w-3.5 h-3.5 text-emerald-400" />
                    <span>অধ্যক্ষের প্রোফাইল ছবি পরিবর্তন</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    সরাসরি ডিভাইস থেকে ছবি নির্বাচন করুন (JPG/PNG)। তাৎক্ষণিকভাবে প্রিভিউ ও বেস৬৪ ডাটাবেজে সংরক্ষিত হবে।
                  </p>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>নতুন ছবি আপলোড</span>
                    </button>
                    {avatarPreview && avatarPreview !== currentUser?.avatarUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarPreview(currentUser?.avatarUrl || "");
                          setPrincipalForm((prev) => ({ ...prev, avatarUrl: currentUser?.avatarUrl || "" }));
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition cursor-pointer"
                      >
                        রিসেট
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* ২. টেক্সট ইনপুট ফিল্ডস */}
              <div className="space-y-3">
                {/* অধ্যক্ষের পুরো নাম */}
                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    অধ্যক্ষের পুরো নাম <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={principalForm.name}
                      onChange={(e) => setPrincipalForm({ ...principalForm, name: e.target.value })}
                      placeholder="যেমন: ডা. মোস্তাফিজুর রহমান"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs rounded-xl px-3.5 py-2.5 outline-none transition font-medium"
                    />
                  </div>
                </div>

                {/* প্রাতিষ্ঠানিক মোবাইল নম্বর */}
                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    মোবাইল নম্বর (প্রধান হটলাইন) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={principalForm.phone}
                    onChange={(e) => setPrincipalForm({ ...principalForm, phone: e.target.value })}
                    placeholder="যেমন: 01333-365590"
                    className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs font-mono rounded-xl px-3.5 py-2.5 outline-none transition font-medium"
                  />
                </div>

                {/* পদবী ও দায়িত্ব */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-200 mb-1">
                      পদবী ও সম্মাননা
                    </label>
                    <input
                      type="text"
                      value={principalForm.designation}
                      onChange={(e) => setPrincipalForm({ ...principalForm, designation: e.target.value })}
                      placeholder="অধ্যক্ষ ও প্রধান প্রশাসক"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs rounded-xl px-3.5 py-2.5 outline-none transition font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-200 mb-1">
                      বিভাগ ও দায়িত্ব
                    </label>
                    <input
                      type="text"
                      value={principalForm.department}
                      onChange={(e) => setPrincipalForm({ ...principalForm, department: e.target.value })}
                      placeholder="মেডিকেল ও ডেন্টাল প্রশাসন"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs rounded-xl px-3.5 py-2.5 outline-none transition font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* সিস্টেম প্রতিক্রিয়া গ্যারান্টি ইনফো বক্স */}
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-[10.5px] text-emerald-200/90 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>লাইভ সিনক্রোনাইজেশন ও রেসপন্সিভ গ্যারান্টি:</span>
                </div>
                <p className="leading-relaxed">
                  ✓ তথ্য সংরক্ষণ করার সাথে সাথে সাইডবার কার্ড, ফুটারের হটলাইন নম্বর ({principalForm.phone || "01333-365590"}), টপ ন্যাভবার প্রোফাইল এবং সনদ/রসিদ প্রিন্ট কপিতে স্বয়ংক্রিয়ভাবে রিয়েলটাইম আপডেট হবে।
                </p>
              </div>

              {/* অ্যাকশন বাটনস */}
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditPrincipalModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition cursor-pointer border border-slate-700"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => handleSavePrincipalProfile(e as any)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-emerald-900/30"
                >
                  <Check className="w-4 h-4" />
                  <span>সংরক্ষণ করুন (Save Profile)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
}
