import React, { createContext, useContext, useState, useEffect } from 'react';
import { ADMIN_SESSION_KEY } from '../utils/adminCredentials';
import { APP_SESSION_UNLOCKED_KEY, APP_LOCK_EVENT } from '../components/auth/StartupLoginGate';
import {
  UserProfile,
  UserRole,
  ModuleView,
  Student,
  Invoice,
  TimetableSlot,
  AttendanceRecord,
  LeaveRequest,
  Notice,
  ChatMessage,
  AdmissionApplication,
  Book,
  BookIssueRecord,
  GradeEntry,
  FacultyStaff,
  AuditLog,
  RegistrationData,
} from '../types';
import {
  DEMO_USERS,
  STUDENTS_DATA,
  INVOICES,
  TIMETABLE_DATA,
  LEAVE_REQUESTS,
  NOTICES,
  CHAT_MESSAGES,
  ADMISSION_APPLICATIONS,
  BOOKS_CATALOG,
  BOOK_ISSUES,
  GRADE_ENTRIES,
  FACULTY_STAFF,
  AUDIT_LOGS,
} from '../data/mockData';
import { savePrincipalProfile, getStoredPrincipalProfile } from '../utils/principalProfile';
import {
  PERMANENT_KEYS,
  loadPermanentData,
  savePermanentData,
  exportMasterDatabaseJson,
  importMasterDatabaseJson,
} from '../utils/globalPersistence';

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  currentUser: UserProfile;
  setCurrentUser: (user: UserProfile) => void;
  users: UserProfile[];
  switchRole: (role: UserRole) => void;
  switchUser: (userOrId: UserProfile | string) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  loginWithCredentials: (
    identifier: string,
    password: string,
    role?: UserRole
  ) => { success: boolean; message: string; user?: UserProfile };
  registerUser: (
    data: RegistrationData
  ) => { success: boolean; message: string; user?: UserProfile };
  logout: () => void;
  updatePrincipalProfile: (data: {
    name: string;
    phone: string;
    designation: string;
    department: string;
    avatarUrl?: string;
  }) => void;

  // Navigation & History
  currentView: ModuleView;
  setCurrentView: (view: ModuleView) => void;
  navigationHistory: ModuleView[];
  historyIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  previousView: ModuleView | null;
  nextView: ModuleView | null;
  recentViews: ModuleView[];
  navigateTo: (view: ModuleView, replace?: boolean) => void;
  goBack: () => void;
  goForward: () => void;
  goToHistoryIndex: (index: number) => void;
  clearHistory: () => void;

  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  toggleDarkMode: () => void;
  academicYear: string;
  setAcademicYear: (val: string) => void;
  branch: string;
  setBranch: (val: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (val: boolean) => void;
  toggleSidebar: () => void;

  // Data & State
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  timetable: TimetableSlot[];
  setTimetable: React.Dispatch<React.SetStateAction<TimetableSlot[]>>;
  attendanceRecords: AttendanceRecord[];
  setAttendanceRecords: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>;
  leaveRequests: LeaveRequest[];
  setLeaveRequests: React.Dispatch<React.SetStateAction<LeaveRequest[]>>;
  notices: Notice[];
  setNotices: React.Dispatch<React.SetStateAction<Notice[]>>;
  chatMessages: ChatMessage[];
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  admissionApplications: AdmissionApplication[];
  setAdmissionApplications: React.Dispatch<React.SetStateAction<AdmissionApplication[]>>;
  books: Book[];
  setBooks: React.Dispatch<React.SetStateAction<Book[]>>;
  bookIssues: BookIssueRecord[];
  setBookIssues: React.Dispatch<React.SetStateAction<BookIssueRecord[]>>;
  gradeEntries: GradeEntry[];
  setGradeEntries: React.Dispatch<React.SetStateAction<GradeEntry[]>>;
  facultyStaff: FacultyStaff[];
  setFacultyStaff: React.Dispatch<React.SetStateAction<FacultyStaff[]>>;
  auditLogs: AuditLog[];

  // Modals and Drawers
  studentManagementTargetTab: string | null;
  setStudentManagementTargetTab: (tab: string | null) => void;
  openAdmissionFormInStudents: () => void;
  selectedStudentForDrawer: Student | null;
  setSelectedStudentForDrawer: (student: Student | null) => void;
  isGlobalSearchOpen: boolean;
  setIsGlobalSearchOpen: (open: boolean) => void;
  isQuickActionOpen: boolean;
  setIsQuickActionOpen: (open: boolean) => void;
  isNotificationOpen: boolean;
  setIsNotificationOpen: (open: boolean) => void;
  isPaymentModalOpen: boolean;
  setIsPaymentModalOpen: (open: boolean) => void;
  activePaymentInvoice: Invoice | null;
  setActivePaymentInvoice: (invoice: Invoice | null) => void;

  // Actions
  payInvoice: (invoiceId: string, method: 'Card' | 'UPI' | 'NetBanking') => void;
  addTimetableSlot: (slot: TimetableSlot) => { success: boolean; error?: string };
  updateLeaveRequestStatus: (id: string, status: 'Approved' | 'Rejected') => void;
  updateAdmissionStatus: (id: string, status: AdmissionApplication['status']) => void;
  markAttendance: (studentId: string, status: AttendanceRecord['status'], mode: AttendanceRecord['mode']) => void;
  sendChatMessage: (receiverId: string, message: string) => void;
  issueBook: (bookId: string, borrowerName: string, borrowerId: string, borrowerRole: 'Student' | 'Teacher') => void;
  returnBook: (issueId: string) => void;
  addNewNotice: (notice: Omit<Notice, 'id' | 'publishedAt'>) => void;
  addNewStudent: (student: Omit<Student, 'id' | 'enrollmentNo'>) => void;

  // Lifted Core ERP Module States (Global Persistence across route/tab switches)
  applications: any[];
  setApplications: React.Dispatch<React.SetStateAction<any[]>>;
  admissions: any[];
  setAdmissions: React.Dispatch<React.SetStateAction<any[]>>;
  feeVouchers: any[];
  setFeeVouchers: React.Dispatch<React.SetStateAction<any[]>>;
  expenseVouchers: any[];
  setExpenseVouchers: React.Dispatch<React.SetStateAction<any[]>>;
  storeInventory: any[];
  setStoreInventory: React.Dispatch<React.SetStateAction<any[]>>;
  deliveryLogs: any[];
  setDeliveryLogs: React.Dispatch<React.SetStateAction<any[]>>;
  damagedLogs: any[];
  setDamagedLogs: React.Dispatch<React.SetStateAction<any[]>>;
  leaveRecords: any[];
  setLeaveRecords: React.Dispatch<React.SetStateAction<any[]>>;
  disciplinaryRecords: any[];
  setDisciplinaryRecords: React.Dispatch<React.SetStateAction<any[]>>;
  teachersList: any[];
  setTeachersList: React.Dispatch<React.SetStateAction<any[]>>;
  staffList: any[];
  setStaffList: React.Dispatch<React.SetStateAction<any[]>>;
  libraryBooks: any[];
  setLibraryBooks: React.Dispatch<React.SetStateAction<any[]>>;
  libraryIssues: any[];
  setLibraryIssues: React.Dispatch<React.SetStateAction<any[]>>;
  questionBank: any[];
  setQuestionBank: React.Dispatch<React.SetStateAction<any[]>>;
  exportMasterDatabase: () => void;
  importMasterDatabase: (jsonPayload: any) => boolean;

  // Toast System
  toasts: ToastNotification[];
  showToast: (title: string, message: string, type?: ToastNotification['type']) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load users from localStorage or default to DEMO_USERS, merging all institutional accounts
  const [users, setUsers] = useState<UserProfile[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('bimdt_users');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            // Ensure any institutional accounts from DEMO_USERS are merged if missing
            const existingKeys = new Set(
              parsed.map((p: UserProfile) => (p.username || p.id).toLowerCase())
            );
            const merged = [...parsed];
            for (const demo of DEMO_USERS) {
              const key = (demo.username || demo.id).toLowerCase();
              if (!existingKeys.has(key)) {
                merged.push(demo);
                existingKeys.add(key);
              }
            }
            return merged;
          }
        }
      } catch (err) {
        console.error('Failed to parse stored users:', err);
      }
    }
    return DEMO_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const base = users[0] || DEMO_USERS[0];
    if (typeof window !== 'undefined') {
      try {
        const storedAuth = getStoredPrincipalProfile();
        if (storedAuth && storedAuth.name) {
          return {
            ...base,
            name: storedAuth.name,
            phone: storedAuth.mobile || storedAuth.phone || base.phone,
            designation: storedAuth.designation || base.designation,
            department: storedAuth.department || base.department,
            avatarUrl: storedAuth.avatarUrl || base.avatarUrl
          };
        }
      } catch (err) {
        console.warn('Could not load stored principal:', err);
      }
    }
    return base;
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);

  // Sync users to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('bimdt_users', JSON.stringify(users));
      } catch (err) {
        console.error('Failed to save users:', err);
      }
    }
  }, [users]);

  // Listen for external updates to principal profile
  useEffect(() => {
    const handlePrincipalUpdated = (e: any) => {
      const detail = e.detail;
      if (detail) {
        setCurrentUser((prev) => {
          if (prev.role === 'admin' || prev.username === 'principal' || prev.id === 'usr-admin-1') {
            return {
              ...prev,
              name: detail.name || prev.name,
              phone: detail.mobile || detail.phone || prev.phone,
              designation: detail.designation || prev.designation,
              department: detail.department || prev.department,
              avatarUrl: detail.avatarUrl || prev.avatarUrl
            };
          }
          return prev;
        });
      }
    };
    window.addEventListener('bimdt_principal_updated', handlePrincipalUpdated);
    return () => window.removeEventListener('bimdt_principal_updated', handlePrincipalUpdated);
  }, []);

  // Helper to normalize phone number for reliable matching
  const cleanPhone = (phoneStr?: string) => {
    if (!phoneStr) return '';
    return phoneStr.replace(/[^0-9]/g, '').replace(/^88/, '');
  };

  // Switch role or direct user
  const switchRole = (newRole: UserRole) => {
    const userForRole = users.find((u) => u.role === newRole) || DEMO_USERS.find((u) => u.role === newRole);
    if (userForRole) {
      setCurrentUser(userForRole);
      setIsAuthenticated(true);
      showToast(
        'ভূমিকা পরিবর্তন সম্পন্ন',
        `${userForRole.name} (${userForRole.designation || userForRole.role}) হিসেবে অ্যাক্টিভ।`,
        'info'
      );
    }
  };

  const switchUser = (userOrId: UserProfile | string) => {
    const target = typeof userOrId === 'string'
      ? users.find((u) => u.id === userOrId || (u.username && u.username.toLowerCase() === userOrId.toLowerCase()))
      : userOrId;
    if (target) {
      setCurrentUser(target);
      setIsAuthenticated(true);
      showToast(
        'অ্যাকাউন্ট সুইচ সম্পন্ন',
        `${target.name} (${target.designation || target.role}) প্রোফাইলে প্রবেশ করা হয়েছে।`,
        'success'
      );
    }
  };

  // Update Principal profile reactively across system
  const updatePrincipalProfile = (data: {
    name: string;
    phone: string;
    designation: string;
    department: string;
    avatarUrl?: string;
  }) => {
    // 1. Save to persistent storage and dispatch global event
    savePrincipalProfile({
      name: data.name,
      mobile: data.phone,
      phone: data.phone,
      designation: data.designation,
      department: data.department,
      avatarUrl: data.avatarUrl
    });

    // 2. Update users list
    setUsers((prevUsers) =>
      prevUsers.map((u) => {
        if (u.role === 'admin' || u.username === 'principal' || u.id === 'usr-admin-1') {
          return {
            ...u,
            name: data.name,
            phone: data.phone,
            designation: data.designation,
            department: data.department,
            avatarUrl: data.avatarUrl || u.avatarUrl
          };
        }
        return u;
      })
    );

    // 3. Update currentUser
    setCurrentUser((prev) => {
      if (prev.role === 'admin' || prev.username === 'principal' || prev.id === 'usr-admin-1') {
        return {
          ...prev,
          name: data.name,
          phone: data.phone,
          designation: data.designation,
          department: data.department,
          avatarUrl: data.avatarUrl || prev.avatarUrl
        };
      }
      return prev;
    });

    showToast(
      'অধ্যক্ষ প্রোফাইল সফলভাবে সংরক্ষিত',
      `${data.name}-এর নতুন তথ্য, পদবী ও ছবি সিস্টেমে লাইভ আপডেট হয়েছে।`,
      'success'
    );
  };

  // Login implementation (supports Username, Role name, Mobile Number, Email, or Student ID)
  const loginWithCredentials = (
    identifier: string,
    passwordInput: string,
    roleFilter?: UserRole
  ): { success: boolean; message: string; user?: UserProfile } => {
    const trimmedId = identifier.trim();
    const cleanInputPhone = cleanPhone(trimmedId);

    // Find matching user
    const matched = users.find((u) => {
      // If role specified, match role as well
      if (roleFilter && u.role !== roleFilter) return false;

      // Match by username (e.g., principal, vice_principal, academic, accountant, cashier, admission, head_teacher, teacher, exam, librarian, lab_incharge, office)
      if (u.username && u.username.toLowerCase() === trimmedId.toLowerCase()) {
        return true;
      }
      // Match by admin alias
      if (trimmedId.toLowerCase() === 'admin' && (u.role === 'admin' || u.username === 'principal')) {
        return true;
      }
      // Match by role name
      if (u.role.toLowerCase() === trimmedId.toLowerCase()) {
        return true;
      }
      // Match by user ID
      if (u.id.toLowerCase() === trimmedId.toLowerCase()) {
        return true;
      }
      // Match by phone
      if (cleanInputPhone.length >= 8 && u.phone && cleanPhone(u.phone).endsWith(cleanInputPhone.slice(-8))) {
        return true;
      }
      // Match by email
      if (u.email.toLowerCase() === trimmedId.toLowerCase()) {
        return true;
      }
      // Match by Student ID
      if (u.studentId && u.studentId.toLowerCase() === trimmedId.toLowerCase()) {
        return true;
      }
      return false;
    });

    if (!matched) {
      return {
        success: false,
        message: 'ইউজারনেম, মোবাইল নম্বর বা ইমেইল ঠিকানা খুঁজে পাওয়া যায়নি। অনুগ্রহ করে সঠিক তথ্য প্রদান করুন অথবা ইনস্টিটিউশনাল ডিরেক্টরি থেকে নির্বাচন করুন।',
      };
    }

    // Password validation: allow 123 (default), registered password, or fallback demo passwords
    const userPass = matched.password || '123';
    const isPasswordValid =
      passwordInput === userPass ||
      passwordInput === '123' ||
      passwordInput === '123456' ||
      passwordInput.toLowerCase() === `${matched.name.split(' ')[0].toLowerCase()}@2026` ||
      passwordInput === 'Bimdt@2026';

    if (!isPasswordValid) {
      return {
        success: false,
        message: 'প্রদত্ত পাসওয়ার্ডটি সঠিক নয়। ডিফল্ট পাসওয়ার্ড "123" ব্যবহার করুন।',
      };
    }

    // Successfully authenticated
    setCurrentUser(matched);
    setIsAuthenticated(true);
    showToast(
      'লগইন সফল হয়েছে',
      `স্বাগতম ${matched.name}! (${matched.designation || matched.role.toUpperCase()} পোর্টালে সফলভাবে প্রবেশ করেছেন)`,
      'success'
    );
    return { success: true, message: 'লগইন সফল হয়েছে', user: matched };
  };

  // User Registration
  const registerUser = (
    data: RegistrationData
  ): { success: boolean; message: string; user?: UserProfile } => {
    const trimmedPhone = data.phone.trim();
    const cleanRegPhone = cleanPhone(trimmedPhone);

    if (!cleanRegPhone || cleanRegPhone.length < 10) {
      return {
        success: false,
        message: 'অনুগ্রহ করে সঠিক ১১-সংখ্যার বাংলাদেশী মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।',
      };
    }

    if (!data.name.trim()) {
      return { success: false, message: 'অনুগ্রহ করে পূর্ণ নাম প্রদান করুন।' };
    }

    if (!data.password || data.password.length < 4) {
      return { success: false, message: 'পাসওয়ার্ড ন্যূনতম ৪ বা ততোধিক অক্ষরের হতে হবে।' };
    }

    // Check duplicate phone or email
    const exists = users.find((u) => {
      const matchPhone = u.phone && cleanPhone(u.phone).endsWith(cleanRegPhone.slice(-10));
      const matchEmail = data.email && u.email.toLowerCase() === data.email.trim().toLowerCase();
      return matchPhone || matchEmail;
    });

    if (exists) {
      return {
        success: false,
        message: 'এই মোবাইল নম্বর বা ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট নিবন্ধিত রয়েছে। লগইন করার চেষ্টা করুন।',
      };
    }

    // Generate unique ID and Avatar
    const timestamp = Date.now();
    const newId = `usr-${data.role}-${timestamp.toString().slice(-6)}`;
    const studentId = data.role === 'student' ? `BIMDT-2026-${Math.floor(100 + Math.random() * 900)}` : undefined;
    
    // Pick appropriate avatar
    const avatars = [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    ];
    const avatarUrl = avatars[Math.floor(Math.random() * avatars.length)];

    const newUser: UserProfile = {
      id: newId,
      username: data.username || data.name.trim().toLowerCase().replace(/\s+/g, '_'),
      name: data.name.trim(),
      email: data.email?.trim() || `${cleanRegPhone}@bimdt.edu.bd`,
      phone: data.phone.trim(),
      role: data.role,
      avatarUrl,
      department: data.department || (data.role === 'student' ? 'ডিপ্লোমা ইন ডেন্টাল টেকনোলজি' : 'মেডিকেল ও ডেন্টাল প্রশাসন'),
      designation:
        data.designation ||
        (data.role === 'principal' || data.role === 'admin'
          ? 'অধ্যক্ষ ও প্রধান প্রশাসক'
          : data.role === 'vice_principal'
          ? 'উপাধ্যক্ষ'
          : data.role === 'academic'
          ? 'একাডেমিক ইন-চার্জ'
          : data.role === 'accountant'
          ? 'প্রধান হিসাবরক্ষণ কর্মকর্তা'
          : data.role === 'cashier'
          ? 'ক্যাশিয়ার'
          : data.role === 'admission'
          ? 'ভর্তি কর্মকর্তা'
          : data.role === 'head_teacher'
          ? 'বিভাগীয় প্রধান'
          : data.role === 'teacher'
          ? 'মেডিকেল ফ্যাকাল্টি ও প্রভাষক'
          : data.role === 'exam'
          ? 'পরীক্ষা নিয়ন্ত্রক'
          : data.role === 'librarian'
          ? 'গ্রন্থাগারিক'
          : data.role === 'lab_incharge'
          ? 'ল্যাব ইন-চার্জ'
          : data.role === 'office'
          ? 'অফিস সুপারিনটেনডেন্ট'
          : data.role === 'student'
          ? 'শিক্ষার্থী (ডিপ্লোমা কোর্স)'
          : data.role === 'parent'
          ? 'অভিভাবক'
          : 'প্রশাসনিক কর্মকর্তা'),
      studentId,
      branch: data.branch || 'ভৈরব ক্যাম্পাস (Main)',
      academicYear: data.academicYear || '2026-2027',
      password: data.password || '123',
    };

    setUsers((prev) => [newUser, ...prev]);

    // Also auto-create a student in SIS if role is student
    if (data.role === 'student') {
      const nameParts = data.name.trim().split(' ');
      const firstName = nameParts[0] || 'শিক্ষার্থী';
      const lastName = nameParts.slice(1).join(' ') || 'BIMDT';

      const newSisStudent: Student = {
        id: `stu-${timestamp}`,
        firstName,
        lastName,
        enrollmentNo: studentId || `BIMDT-${timestamp.toString().slice(-4)}`,
        department: newUser.department || 'ডিপ্লোমা ইন ডেন্টাল টেকনোলজি',
        batch: 'Batch 2026',
        semester: 1,
        section: 'A',
        cgpa: 3.8,
        attendancePercent: 100,
        bloodGroup: 'B+',
        gender: 'Male',
        dob: '2005-01-01',
        avatarUrl,
        status: 'Active',
        email: newUser.email,
        phone: data.phone,
        guardian: {
          name: 'অভিভাবক',
          relation: 'Father',
          phone: data.phone,
          email: `${cleanRegPhone}.parent@gmail.com`,
          address: 'লক্ষীপুর, ভৈরব, কিশোরগঞ্জ',
        },
        academicHistory: [
          {
            exam: 'এসএসসি / সমমান',
            year: '2024',
            institution: 'ভৈরব কে. বি. পাইলট হাই স্কুল',
            percentageOrGpa: 'GPA 4.85',
          },
        ],
        disciplineLogs: [],
        feeHistory: [
          {
            id: `fee-${timestamp}`,
            invoiceNo: `INV-2026-${timestamp.toString().slice(-4)}`,
            title: '১ম সেমিস্টার ভর্তি ও টিউশন ফি',
            amount: 25000,
            paidAmount: 25000,
            dueDate: '2026-01-20',
            status: 'Paid',
          },
        ],
        documents: [
          {
            name: 'এসএসসি ট্রান্সক্রিপ্ট ও সনদ.pdf',
            type: 'PDF',
            size: '1.4 MB',
            uploadedDate: '2026-01-15',
            verified: true,
          },
        ],
      };
      setStudents((prev) => [newSisStudent, ...prev]);
    }

    showToast(
      'রেজিস্ট্রেশন সম্পন্ন হয়েছে!',
      `অভিনন্দন ${data.name}! আপনার BIMDT অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।`,
      'success'
    );

    return { success: true, message: 'রেজিস্ট্রেশন সফল হয়েছে', user: newUser };
  };

  // Logout
  const logout = () => {
    try {
      sessionStorage.removeItem(APP_SESSION_UNLOCKED_KEY);
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(APP_LOCK_EVENT));
    }
    setIsAuthenticated(true);
  };

  // Navigation History Stack Management
  const getInitialView = (): ModuleView => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.replace('#', '') as ModuleView;
      const valid: ModuleView[] = [
        'dashboard',
        'academic',
        'students',
        'admissions',
        'attendance',
        'exams',
        'finance',
        'accounts_management',
        'financial_report',
        'store_inventory',
        'library',
        'hr',
        'communication',
        'design_system',
        'settings',
      ];
      if (valid.includes(hash)) return hash;
    }
    return 'dashboard';
  };

  const [navigationHistory, setNavigationHistory] = useState<ModuleView[]>([getInitialView()]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const currentView = navigationHistory[historyIndex] || 'dashboard';
  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < navigationHistory.length - 1;
  const previousView = canGoBack ? navigationHistory[historyIndex - 1] : null;
  const nextView = canGoForward ? navigationHistory[historyIndex + 1] : null;

  // Derive unique list of recent visited views in reverse chronological order
  const recentViews = Array.from(new Set([...navigationHistory].reverse())).slice(0, 8);

  const navigateTo = (view: ModuleView, replace = false) => {
    if (view === currentView) return;

    if (replace) {
      setNavigationHistory((prev) => {
        const updated = [...prev];
        updated[historyIndex] = view;
        return updated;
      });
    } else {
      setNavigationHistory((prev) => {
        const trimmed = prev.slice(0, historyIndex + 1);
        return [...trimmed, view];
      });
      setHistoryIndex((prev) => prev + 1);
    }

    if (typeof window !== 'undefined') {
      window.location.hash = view;
    }
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      setHistoryIndex(prevIdx);
      const target = navigationHistory[prevIdx];
      if (typeof window !== 'undefined' && target) {
        window.location.hash = target;
      }
    }
  };

  const goForward = () => {
    if (historyIndex < navigationHistory.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      const target = navigationHistory[nextIdx];
      if (typeof window !== 'undefined' && target) {
        window.location.hash = target;
      }
    }
  };

  const goToHistoryIndex = (index: number) => {
    if (index >= 0 && index < navigationHistory.length) {
      setHistoryIndex(index);
      const target = navigationHistory[index];
      if (typeof window !== 'undefined' && target) {
        window.location.hash = target;
      }
    }
  };

  const clearHistory = () => {
    setNavigationHistory([currentView]);
    setHistoryIndex(0);
  };

  const setCurrentView = (view: ModuleView) => {
    navigateTo(view);
  };

  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [academicYear, setAcademicYearState] = useState<string>(() => {
    try {
      return localStorage.getItem("erp_active_global_session") || '2026-2027';
    } catch {
      return '2026-2027';
    }
  });

  const setAcademicYear = (yr: string) => {
    setAcademicYearState(yr);
    try {
      localStorage.setItem("erp_active_global_session", yr);
    } catch {
      // ignore
    }
  };

  const [branch, setBranch] = useState<string>('North Campus (Main)');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  // হেল্পার: ফ্যাক্টরি রিসেট বা জিরো-ফলব্যাক মোড সক্রিয় কিনা
  const isZeroFallbackActive = () => {
    if (typeof window === 'undefined') return false;
    try {
      return (
        localStorage.getItem('bunc_clean_factory_mode') === 'true' ||
        localStorage.getItem('bunc_erp_factory_reset_active') === 'true' ||
        localStorage.getItem('bunc_system_factory_reset') === 'true' ||
        localStorage.getItem('app_is_factory_reset') === 'true'
      );
    } catch {
      return false;
    }
  };

  // Entities (জিরো-ফলব্যাক মোডে সম্পূর্ণ খালি '[]' শুরু হবে)
  const [students, setStudents] = useState<Student[]>(() => {
    if (isZeroFallbackActive()) return [];
    try {
      const stored = localStorage.getItem('bimdt_students_database') || localStorage.getItem('bunc_students');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return STUDENTS_DATA;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    if (isZeroFallbackActive()) return [];
    try {
      const stored = localStorage.getItem('bunc_invoices') || localStorage.getItem('bimdt_billing_ledgers');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return INVOICES;
  });

  const [timetable, setTimetableState] = useState<TimetableSlot[]>(() => {
    return loadPermanentData<TimetableSlot[]>(PERMANENT_KEYS.TIMETABLE, TIMETABLE_DATA);
  });

  const setTimetable: React.Dispatch<React.SetStateAction<TimetableSlot[]>> = React.useCallback(
    (valueOrUpdater) => {
      setTimetableState((prev) => {
        const next =
          typeof valueOrUpdater === 'function'
            ? (valueOrUpdater as (prevState: TimetableSlot[]) => TimetableSlot[])(prev)
            : valueOrUpdater;
        savePermanentData(PERMANENT_KEYS.TIMETABLE, next);
        return next;
      });
    },
    []
  );

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() => {
    if (isZeroFallbackActive()) return [];
    try {
      const stored = localStorage.getItem('bunc_leave_requests') || localStorage.getItem('bimdt_employee_leaves');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return LEAVE_REQUESTS;
  });

  const [notices, setNotices] = useState<Notice[]>(() => {
    if (isZeroFallbackActive()) return [];
    try {
      const stored = localStorage.getItem('bunc_notices') || localStorage.getItem('bimdt_notice_broadcasts');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return NOTICES;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    if (isZeroFallbackActive()) return [];
    return CHAT_MESSAGES;
  });

  const [admissionApplications, setAdmissionApplications] = useState<AdmissionApplication[]>(() => {
    if (isZeroFallbackActive()) return [];
    try {
      const stored = localStorage.getItem('bimdt_applications_database') || localStorage.getItem('bunc_admission_applications');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return ADMISSION_APPLICATIONS;
  });

  const [books, setBooks] = useState<Book[]>(BOOKS_CATALOG);

  const [bookIssues, setBookIssues] = useState<BookIssueRecord[]>(() => {
    if (isZeroFallbackActive()) return [];
    try {
      const stored = localStorage.getItem('bunc_book_issues') || localStorage.getItem('bimdt_library_issue_records');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return BOOK_ISSUES;
  });

  const [gradeEntries, setGradeEntries] = useState<GradeEntry[]>(GRADE_ENTRIES);
  const [facultyStaff, setFacultyStaff] = useState<FacultyStaff[]>(FACULTY_STAFF);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(AUDIT_LOGS);

  // Derived Attendance records for quick attendance marker
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    if (isZeroFallbackActive()) return [];
    return STUDENTS_DATA.map((s, idx) => ({
      studentId: s.id,
      studentName: `${s.firstName} ${s.lastName}`,
      enrollmentNo: s.enrollmentNo,
      status: idx === 4 ? 'Absent' : 'Present',
      timeIn: idx === 4 ? undefined : '08:45 AM',
      mode: idx % 2 === 0 ? 'RFID' : 'Manual',
    }));
  });

  // =========================================================================
  // Lifted Core ERP Module States (Never destroyed on sidebar/tab navigation)
  // =========================================================================
  const createPersistedSetter = <T,>(
    rawSetter: React.Dispatch<React.SetStateAction<T>>,
    storageKey: string
  ): React.Dispatch<React.SetStateAction<T>> => {
    return (valueOrUpdater) => {
      rawSetter((prev) => {
        const next =
          typeof valueOrUpdater === 'function'
            ? (valueOrUpdater as (prevState: T) => T)(prev)
            : valueOrUpdater;
        savePermanentData(storageKey, next);
        return next;
      });
    };
  };

  const [applications, setApplicationsState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.APPS, [])
  );
  const [admissions, setAdmissionsState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.ADMS, [])
  );
  const [feeVouchers, setFeeVouchersState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.FEE_VOUCHERS, [])
  );
  const [expenseVouchers, setExpenseVouchersState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.EXPENSE_VOUCHERS, [])
  );
  const [storeInventory, setStoreInventoryState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.STORE_INVENTORY, [])
  );
  const [deliveryLogs, setDeliveryLogsState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.DELIVERY_LOGS, [])
  );
  const [damagedLogs, setDamagedLogsState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.DAMAGED_LOGS, [])
  );
  const [leaveRecords, setLeaveRecordsState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.LEAVE_RECORDS, [])
  );
  const [disciplinaryRecords, setDisciplinaryRecordsState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.DISCIPLINARY_RECORDS, [])
  );
  const [teachersList, setTeachersListState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.TEACHERS, [])
  );
  const [staffList, setStaffListState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.STAFF, [])
  );
  const [libraryBooks, setLibraryBooksState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.LIBRARY_BOOKS, [])
  );
  const [libraryIssues, setLibraryIssuesState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.LIBRARY_ISSUES, [])
  );
  const [questionBank, setQuestionBankState] = useState<any[]>(() =>
    loadPermanentData<any[]>(PERMANENT_KEYS.QUESTION_BANK, [])
  );

  const setApplications = React.useMemo(() => createPersistedSetter(setApplicationsState, PERMANENT_KEYS.APPS), []);
  const setAdmissions = React.useMemo(() => createPersistedSetter(setAdmissionsState, PERMANENT_KEYS.ADMS), []);
  const setFeeVouchers = React.useMemo(() => createPersistedSetter(setFeeVouchersState, PERMANENT_KEYS.FEE_VOUCHERS), []);
  const setExpenseVouchers = React.useMemo(() => createPersistedSetter(setExpenseVouchersState, PERMANENT_KEYS.EXPENSE_VOUCHERS), []);
  const setStoreInventory = React.useMemo(() => createPersistedSetter(setStoreInventoryState, PERMANENT_KEYS.STORE_INVENTORY), []);
  const setDeliveryLogs = React.useMemo(() => createPersistedSetter(setDeliveryLogsState, PERMANENT_KEYS.DELIVERY_LOGS), []);
  const setDamagedLogs = React.useMemo(() => createPersistedSetter(setDamagedLogsState, PERMANENT_KEYS.DAMAGED_LOGS), []);
  const setLeaveRecords = React.useMemo(() => createPersistedSetter(setLeaveRecordsState, PERMANENT_KEYS.LEAVE_RECORDS), []);
  const setDisciplinaryRecords = React.useMemo(() => createPersistedSetter(setDisciplinaryRecordsState, PERMANENT_KEYS.DISCIPLINARY_RECORDS), []);
  const setTeachersList = React.useMemo(() => createPersistedSetter(setTeachersListState, PERMANENT_KEYS.TEACHERS), []);
  const setStaffList = React.useMemo(() => createPersistedSetter(setStaffListState, PERMANENT_KEYS.STAFF), []);
  const setLibraryBooks = React.useMemo(() => createPersistedSetter(setLibraryBooksState, PERMANENT_KEYS.LIBRARY_BOOKS), []);
  const setLibraryIssues = React.useMemo(() => createPersistedSetter(setLibraryIssuesState, PERMANENT_KEYS.LIBRARY_ISSUES), []);
  const setQuestionBank = React.useMemo(() => createPersistedSetter(setQuestionBankState, PERMANENT_KEYS.QUESTION_BANK), []);

  const syncLiftedStatesFromStorage = React.useCallback(() => {
    setApplicationsState(loadPermanentData<any[]>(PERMANENT_KEYS.APPS, []));
    setAdmissionsState(loadPermanentData<any[]>(PERMANENT_KEYS.ADMS, []));
    setFeeVouchersState(loadPermanentData<any[]>(PERMANENT_KEYS.FEE_VOUCHERS, []));
    setExpenseVouchersState(loadPermanentData<any[]>(PERMANENT_KEYS.EXPENSE_VOUCHERS, []));
    setStoreInventoryState(loadPermanentData<any[]>(PERMANENT_KEYS.STORE_INVENTORY, []));
    setDeliveryLogsState(loadPermanentData<any[]>(PERMANENT_KEYS.DELIVERY_LOGS, []));
    setDamagedLogsState(loadPermanentData<any[]>(PERMANENT_KEYS.DAMAGED_LOGS, []));
    setLeaveRecordsState(loadPermanentData<any[]>(PERMANENT_KEYS.LEAVE_RECORDS, []));
    setDisciplinaryRecordsState(loadPermanentData<any[]>(PERMANENT_KEYS.DISCIPLINARY_RECORDS, []));
    setTeachersListState(loadPermanentData<any[]>(PERMANENT_KEYS.TEACHERS, []));
    setStaffListState(loadPermanentData<any[]>(PERMANENT_KEYS.STAFF, []));
    setLibraryBooksState(loadPermanentData<any[]>(PERMANENT_KEYS.LIBRARY_BOOKS, []));
    setLibraryIssuesState(loadPermanentData<any[]>(PERMANENT_KEYS.LIBRARY_ISSUES, []));
    setQuestionBankState(loadPermanentData<any[]>(PERMANENT_KEYS.QUESTION_BANK, []));
    setTimetableState(loadPermanentData<TimetableSlot[]>(PERMANENT_KEYS.TIMETABLE, TIMETABLE_DATA));
  }, []);

  const exportMasterDatabase = React.useCallback(() => {
    try {
      const payload = exportMasterDatabaseJson();
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const today = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `BIMDT_ERP_Backup_${today}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(
        'ডাটাবেজ ফাইল সেভ হয়েছে',
        `সম্পূর্ণ ERP ব্যাকআপ (BIMDT_ERP_Backup_${today}.json) ডাউনলোড হয়েছে।`,
        'success'
      );
    } catch (err) {
      console.error('Export failed:', err);
      showToast('এক্সপোর্ট ব্যর্থ হয়েছে', 'ডাটাবেজ ব্যাকআপ ফাইল তৈরি করা যায়নি।', 'error');
    }
  }, []);

  const importMasterDatabase = React.useCallback((jsonPayload: any): boolean => {
    const result = importMasterDatabaseJson(jsonPayload);
    if (result.success) {
      syncLiftedStatesFromStorage();
      showToast('ব্যাকআপ রিস্টোর সফল', result.message, 'success');
      return true;
    }
    showToast('ব্যাকআপ লোড ব্যর্থ', result.message, 'error');
    return false;
  }, [syncLiftedStatesFromStorage]);

  // ফ্যাক্টরি রিসেট রিয়্যাক্টিভ ক্রস-অ্যাপ লিসেনার (লাইভ মেমোরি স্টেট ০ করা)
  useEffect(() => {
    const handleERPFactoryReset = () => {
      setStudents([]);
      setInvoices([]);
      setLeaveRequests([]);
      setNotices([]);
      setChatMessages([]);
      setAdmissionApplications([]);
      setBookIssues([]);
      setAttendanceRecords([]);
      setAuditLogs([]);

      savePermanentData(PERMANENT_KEYS.APPS, []);
      savePermanentData(PERMANENT_KEYS.ADMS, []);
      savePermanentData(PERMANENT_KEYS.FEE_VOUCHERS, []);
      savePermanentData(PERMANENT_KEYS.EXPENSE_VOUCHERS, []);
      savePermanentData(PERMANENT_KEYS.DELIVERY_LOGS, []);
      savePermanentData(PERMANENT_KEYS.DAMAGED_LOGS, []);
      savePermanentData(PERMANENT_KEYS.LEAVE_RECORDS, []);
      savePermanentData(PERMANENT_KEYS.DISCIPLINARY_RECORDS, []);
      savePermanentData(PERMANENT_KEYS.LIBRARY_ISSUES, []);

      setApplicationsState([]);
      setAdmissionsState([]);
      setFeeVouchersState([]);
      setExpenseVouchersState([]);
      setDeliveryLogsState([]);
      setDamagedLogsState([]);
      setLeaveRecordsState([]);
      setDisciplinaryRecordsState([]);
      setLibraryIssuesState([]);
    };

    const handleMasterRestore = () => {
      syncLiftedStatesFromStorage();
    };

    // Genuine cross-tab storage sync ONLY (never fires on synthetic same-window Event("storage"))
    const handleCrossTabStorage = (e: StorageEvent) => {
      if (!e || e.storageArea !== localStorage || !e.key || e.newValue === null) return;
      const canonicalKeys = Object.values(PERMANENT_KEYS) as string[];
      if (canonicalKeys.includes(e.key)) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed !== undefined) {
            savePermanentData(e.key, parsed);
            syncLiftedStatesFromStorage();
          }
        } catch {}
      }
    };

    window.addEventListener('bunc_clean_factory_reset', handleERPFactoryReset);
    window.addEventListener('bunc_erp_complete_reset', handleERPFactoryReset);
    window.addEventListener('bunc_system_data_wiped', handleERPFactoryReset);
    window.addEventListener('bunc_factory_reset_triggered', handleERPFactoryReset);
    window.addEventListener('erp_database_reset', handleERPFactoryReset);
    window.addEventListener('bimdt_master_db_restored', handleMasterRestore);
    window.addEventListener('storage', handleCrossTabStorage);

    return () => {
      window.removeEventListener('bunc_clean_factory_reset', handleERPFactoryReset);
      window.removeEventListener('bunc_erp_complete_reset', handleERPFactoryReset);
      window.removeEventListener('bunc_system_data_wiped', handleERPFactoryReset);
      window.removeEventListener('bunc_factory_reset_triggered', handleERPFactoryReset);
      window.removeEventListener('erp_database_reset', handleERPFactoryReset);
      window.removeEventListener('bimdt_master_db_restored', handleMasterRestore);
      window.removeEventListener('storage', handleCrossTabStorage);
    };
  }, [syncLiftedStatesFromStorage]);

  // Modal & Drawer States
  const [studentManagementTargetTab, setStudentManagementTargetTab] = useState<string | null>(null);
  const [selectedStudentForDrawer, setSelectedStudentForDrawer] = useState<Student | null>(null);

  const openAdmissionFormInStudents = () => {
    setStudentManagementTargetTab('admission');
    navigateTo('students');
    if (typeof window !== 'undefined') {
      window.location.hash = '#students';
    }
  };
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState<boolean>(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState<boolean>(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState<boolean>(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [activePaymentInvoice, setActivePaymentInvoice] = useState<Invoice | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const showToast = (title: string, message: string, type: ToastNotification['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Toggle Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);

  // Global Keyboard Shortcuts (Cmd+K for search, Alt+Left for back, Alt+Right for forward)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept Alt+Left/Right if user is inside an input or textarea
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen((prev) => !prev);
      }
      if (e.altKey && e.key === 'ArrowLeft' && !isInput) {
        e.preventDefault();
        goBack();
      }
      if (e.altKey && e.key === 'ArrowRight' && !isInput) {
        e.preventDefault();
        goForward();
      }
      if (e.key === 'Escape') {
        setIsGlobalSearchOpen(false);
        setIsQuickActionOpen(false);
        setIsNotificationOpen(false);
        setSelectedStudentForDrawer(null);
        setIsPaymentModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, navigationHistory]);

  // Sync with browser hash changes (e.g. forward/back in browser toolbar)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as ModuleView;
      const valid: ModuleView[] = [
        'dashboard',
        'academic',
        'students',
        'admissions',
        'attendance',
        'exams',
        'finance',
        'accounts_management',
        'financial_report',
        'store_inventory',
        'library',
        'hr',
        'communication',
        'design_system',
        'settings',
      ];
      if (valid.includes(hash) && hash !== currentView) {
        // If the hash matches the previous view, trigger step back
        if (canGoBack && previousView === hash) {
          goBack();
        } else if (canGoForward && nextView === hash) {
          goForward();
        } else {
          navigateTo(hash);
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentView, canGoBack, canGoForward, previousView, nextView]);

  // Action Implementations
  const payInvoice = (invoiceId: string, method: 'Card' | 'UPI' | 'NetBanking') => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invoiceId) {
          return {
            ...inv,
            paidAmount: inv.totalAmount,
            status: 'Paid',
            paymentMethod: method,
            receiptUrl: `REC-${inv.enrollmentNo}-${Date.now().toString().slice(-4)}.pdf`,
          };
        }
        return inv;
      })
    );
    showToast('Payment Successful', `Invoice #${invoiceId} settled via ${method}. Official receipt generated.`, 'success');
  };

  const addTimetableSlot = (newSlot: TimetableSlot) => {
    // Conflict detection: Same day, same time slot, same room OR same instructor
    const roomConflict = timetable.find(
      (s) => s.day === newSlot.day && s.timeSlot === newSlot.timeSlot && s.room.toLowerCase() === newSlot.room.toLowerCase()
    );
    if (roomConflict) {
      showToast('Room Allocation Conflict', `Room ${newSlot.room} is already booked for ${roomConflict.courseCode} on ${newSlot.day} (${newSlot.timeSlot})`, 'error');
      return { success: false, error: `Room ${newSlot.room} is occupied` };
    }

    const instructorConflict = timetable.find(
      (s) => s.day === newSlot.day && s.timeSlot === newSlot.timeSlot && s.instructor.toLowerCase() === newSlot.instructor.toLowerCase()
    );
    if (instructorConflict) {
      showToast('Faculty Schedule Conflict', `${newSlot.instructor} is already assigned to ${instructorConflict.courseCode} in ${instructorConflict.room}`, 'warning');
      return { success: false, error: 'Instructor conflict detected' };
    }

    setTimetable((prev) => [...prev, newSlot]);
    showToast('Schedule Updated', `Assigned ${newSlot.courseCode} to ${newSlot.room} on ${newSlot.day}`, 'success');
    return { success: true };
  };

  const updateLeaveRequestStatus = (id: string, status: 'Approved' | 'Rejected') => {
    setLeaveRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    showToast('Leave Request Updated', `Request #${id} has been marked as ${status}.`, status === 'Approved' ? 'success' : 'info');
  };

  const updateAdmissionStatus = (id: string, status: AdmissionApplication['status']) => {
    setAdmissionApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app))
    );
    showToast('Application Status Changed', `Candidate moved to stage: ${status}`, 'success');
  };

  const markAttendance = (studentId: string, status: AttendanceRecord['status'], mode: AttendanceRecord['mode']) => {
    setAttendanceRecords((prev) =>
      prev.map((rec) =>
        rec.studentId === studentId
          ? { ...rec, status, mode, timeIn: status === 'Present' ? '09:00 AM' : undefined }
          : rec
      )
    );
    showToast('Attendance Logged', `Marked ${status} via ${mode} protocol.`, 'info');
  };

  const sendChatMessage = (receiverId: string, message: string) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      senderAvatar: currentUser.avatarUrl,
      receiverId,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: true,
    };
    setChatMessages((prev) => [...prev, newMsg]);
    showToast('Message Sent', 'Dispatched through internal secure campus messenger', 'success');
  };

  const issueBook = (bookId: string, borrowerName: string, borrowerId: string, borrowerRole: 'Student' | 'Teacher') => {
    const book = books.find((b) => b.id === bookId);
    if (!book || book.copiesAvailable <= 0) {
      showToast('Issue Error', 'No copies available in stock.', 'error');
      return;
    }
    const due = new Date();
    due.setDate(due.getDate() + 30);
    const newIssue: BookIssueRecord = {
      id: `bi-${Date.now()}`,
      bookId,
      bookTitle: book.title,
      borrowerName,
      borrowerId,
      borrowerRole,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: due.toISOString().split('T')[0],
      fineAmount: 0,
      status: 'Active',
    };

    setBookIssues((prev) => [newIssue, ...prev]);
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, copiesAvailable: b.copiesAvailable - 1 } : b))
    );
    showToast('Book Issued', `Issued "${book.title}" to ${borrowerName}`, 'success');
  };

  const returnBook = (issueId: string) => {
    const issue = bookIssues.find((i) => i.id === issueId);
    if (!issue) return;
    setBookIssues((prev) =>
      prev.map((i) => (i.id === issueId ? { ...i, status: 'Returned', returnDate: new Date().toISOString().split('T')[0] } : i))
    );
    setBooks((prev) =>
      prev.map((b) => (b.id === issue.bookId ? { ...b, copiesAvailable: b.copiesAvailable + 1 } : b))
    );
    showToast('Book Returned', `Checked in "${issue.bookTitle}" and cleared barcode lock.`, 'success');
  };

  const addNewNotice = (notice: Omit<Notice, 'id' | 'publishedAt'>) => {
    const newN: Notice = {
      ...notice,
      id: `not-${Date.now()}`,
      publishedAt: new Date().toISOString(),
    };
    setNotices((prev) => [newN, ...prev]);
    showToast('Notice Published', `"${notice.title}" has been broadcast to ${notice.targetAudience}`, 'success');
  };

  const addNewStudent = (studentData: Omit<Student, 'id' | 'enrollmentNo'>) => {
    const enrollmentNo = `STU-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newStu: Student = {
      ...studentData,
      id: `stu-${Date.now()}`,
      enrollmentNo,
    };
    setStudents((prev) => [newStu, ...prev]);
    showToast('Enrollment Complete', `Registered ${newStu.firstName} ${newStu.lastName} (${enrollmentNo})`, 'success');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        users,
        switchRole,
        isAuthenticated,
        setIsAuthenticated,
        loginWithCredentials,
        registerUser,
        logout,
        currentView,
        setCurrentView,
        navigationHistory,
        historyIndex,
        canGoBack,
        canGoForward,
        previousView,
        nextView,
        recentViews,
        navigateTo,
        goBack,
        goForward,
        goToHistoryIndex,
        clearHistory,
        darkMode,
        setDarkMode,
        toggleDarkMode,
        academicYear,
        setAcademicYear,
        branch,
        setBranch,
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar,

        students,
        setStudents,
        invoices,
        setInvoices,
        timetable,
        setTimetable,
        attendanceRecords,
        setAttendanceRecords,
        leaveRequests,
        setLeaveRequests,
        notices,
        setNotices,
        chatMessages,
        setChatMessages,
        admissionApplications,
        setAdmissionApplications,
        books,
        setBooks,
        bookIssues,
        setBookIssues,
        gradeEntries,
        setGradeEntries,
        facultyStaff,
        setFacultyStaff,
        auditLogs,

        studentManagementTargetTab,
        setStudentManagementTargetTab,
        openAdmissionFormInStudents,
        selectedStudentForDrawer,
        setSelectedStudentForDrawer,
        isGlobalSearchOpen,
        setIsGlobalSearchOpen,
        isQuickActionOpen,
        setIsQuickActionOpen,
        isNotificationOpen,
        setIsNotificationOpen,
        isPaymentModalOpen,
        setIsPaymentModalOpen,
        activePaymentInvoice,
        setActivePaymentInvoice,

        payInvoice,
        addTimetableSlot,
        updateLeaveRequestStatus,
        updateAdmissionStatus,
        markAttendance,
        sendChatMessage,
        issueBook,
        returnBook,
        addNewNotice,
        addNewStudent,
        updatePrincipalProfile,

        applications,
        setApplications,
        admissions,
        setAdmissions,
        feeVouchers,
        setFeeVouchers,
        expenseVouchers,
        setExpenseVouchers,
        storeInventory,
        setStoreInventory,
        deliveryLogs,
        setDeliveryLogs,
        damagedLogs,
        setDamagedLogs,
        leaveRecords,
        setLeaveRecords,
        disciplinaryRecords,
        setDisciplinaryRecords,
        teachersList,
        setTeachersList,
        staffList,
        setStaffList,
        libraryBooks,
        setLibraryBooks,
        libraryIssues,
        setLibraryIssues,
        questionBank,
        setQuestionBank,
        exportMasterDatabase,
        importMasterDatabase,

        toasts,
        showToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
