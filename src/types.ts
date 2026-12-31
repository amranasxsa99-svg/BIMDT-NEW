export type UserRole =
  | 'admin'
  | 'principal'
  | 'vice_principal'
  | 'academic'
  | 'accountant'
  | 'cashier'
  | 'admission'
  | 'head_teacher'
  | 'teacher'
  | 'exam'
  | 'librarian'
  | 'lab_incharge'
  | 'office'
  | 'student'
  | 'parent';

export interface UserProfile {
  id: string;
  username?: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  designation?: string;
  department?: string;
  studentId?: string;
  phone?: string;
  branch: string;
  academicYear: string;
  password?: string;
}

export interface RegistrationData {
  username?: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  department?: string;
  designation?: string;
  password: string;
  studentId?: string;
  branch?: string;
  academicYear?: string;
}

export type ModuleView =
  | 'dashboard'
  | 'academic'
  | 'question_bank'
  | 'iht_medical'
  | 'bimdt_universal_print'
  | 'bimdt_master_erp'
  | 'bimdt_standalone_app'
  | 'expense_management'
  | 'manual_expense'
  | 'manual_multi_expense'
  | 'multi_expense_voucher'
  | 'accounts_management'
  | 'financial_report'
  | 'audit_report'
  | 'leave_management'
  | 'store_inventory'
  | 'library_catalog'
  | 'students'
  | 'admissions'
  | 'admission'
  | 'complete_admission'
  | 'specialized_admission'
  | 'attendance'
  | 'exams'
  | 'finance'
  | 'fee_collection'
  | 'multi_fee'
  | 'library'
  | 'hr'
  | 'communication'
  | 'communications_notice'
  | 'design_system'
  | 'design_spectra'
  | 'admin_console'
  | 'settings'
  | 'system_settings'
  | 'backup'
  | 'database_backup';

export interface Department {
  id: string;
  code: string;
  name: string;
  headOfDepartment: string;
  totalStudents: number;
  totalFaculty: number;
  totalCourses: number;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  departmentId: string;
  credits: number;
  semester: number;
  instructorName: string;
  syllabusProgress: number;
  status: 'active' | 'archived' | 'upcoming';
}

export interface TimetableSlot {
  id: string;
  day: 'Sat' | 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | string;
  timeSlot: string; // e.g. "09:00 - 10:00"
  courseCode: string;
  courseName: string;
  room: string;
  instructor: string;
  department: string;
  section: string;
  color: string;
}

export interface Student {
  id: string;
  enrollmentNo: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  batch: string;
  semester: number;
  section: string;
  cgpa: number;
  attendancePercent: number;
  bloodGroup: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  avatarUrl: string;
  status: 'Active' | 'Probation' | 'Alumni' | 'Suspended';
  guardian: {
    name: string;
    relation: string;
    phone: string;
    email: string;
    address: string;
  };
  academicHistory: {
    exam: string;
    year: string;
    institution: string;
    percentageOrGpa: string;
  }[];
  disciplineLogs: {
    id: string;
    date: string;
    severity: 'Low' | 'Medium' | 'High';
    note: string;
    reportedBy: string;
  }[];
  feeHistory: {
    id: string;
    invoiceNo: string;
    title: string;
    amount: number;
    paidAmount: number;
    dueDate: string;
    status: 'Paid' | 'Pending' | 'Overdue' | 'Partial';
  }[];
  documents: {
    name: string;
    type: string;
    size: string;
    uploadedDate: string;
    verified: boolean;
  }[];
}

export interface AdmissionApplication {
  id: string;
  applicantName: string;
  email: string;
  phone: string;
  targetDepartment: string;
  qualifyingExamScore: string;
  appliedDate: string;
  status: 'Applied' | 'Document Verified' | 'Interview Scheduled' | 'Offered' | 'Rejected' | 'Enrolled';
  interviewDate?: string;
  notes: string;
}

export interface AttendanceRecord {
  studentId: string;
  studentName: string;
  enrollmentNo: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  timeIn?: string;
  mode: 'Manual' | 'RFID' | 'QR Code' | 'Biometric';
}

export interface LeaveRequest {
  id: string;
  requesterName: string;
  role: 'Student' | 'Faculty' | 'Staff';
  department: string;
  startDate: string;
  endDate: string;
  type: 'Sick' | 'Casual' | 'Academic / Duty' | 'Emergency';
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
}

export interface ExamSchedule {
  id: string;
  examName: string; // e.g. "Fall 2026 Mid-Terms"
  courseCode: string;
  courseName: string;
  date: string;
  time: string;
  durationMinutes: number;
  hallNo: string;
  totalSeats: number;
  invigilator: string;
}

export interface GradeEntry {
  studentId: string;
  studentName: string;
  enrollmentNo: string;
  internalMarks: number; // Max 30
  midTermMarks: number; // Max 30
  finalExamMarks: number; // Max 40
  totalMarks: number; // 100
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F';
  gpa: number;
}

export interface FeeStructure {
  id: string;
  name: string;
  department: string;
  semester: number;
  tuitionFee: number;
  labFee: number;
  libraryFee: number;
  hostelFee: number;
  transportFee: number;
  totalAmount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  enrollmentNo: string;
  department: string;
  dueDate: string;
  issueDate: string;
  items: {
    description: string;
    amount: number;
  }[];
  totalAmount: number;
  paidAmount: number;
  status: 'Paid' | 'Unpaid' | 'Partial' | 'Overdue';
  paymentMethod?: 'Card' | 'UPI' | 'NetBanking' | 'Bank Transfer' | 'Cash';
  receiptUrl?: string;
}

export interface SalarySlip {
  id: string;
  employeeId: string;
  employeeName: string;
  designation: string;
  department: string;
  month: string;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netPay: number;
  status: 'Disbursed' | 'Processing' | 'Pending';
  paymentDate: string;
}

export interface Book {
  id: string;
  bookId?: string;
  accessionNo?: string;
  entryDate?: string;
  isbn: string;
  title: string;
  edition?: string;
  author: string;
  genre: string;
  copiesTotal: number;
  copiesAvailable: number;
  locationRack: string;
  coverImage?: string;
}

export interface BookIssueRecord {
  id: string;
  bookId: string;
  accessionNo?: string;
  isbn?: string;
  bookTitle: string;
  edition?: string;
  author?: string;
  borrowerName: string;
  borrowerRole: 'Student' | 'Teacher';
  borrowerId: string;
  department?: string;
  semester?: string;
  phone?: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  quantity?: number;
  remarks?: string;
  fineAmount: number;
  status: 'Active' | 'Returned' | 'Overdue';
}

export interface FacultyStaff {
  id: string;
  empCode: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: 'Professor' | 'Associate Professor' | 'Assistant Professor' | 'Lecturer' | 'Lab Assistant' | 'Admin Officer';
  qualification: string;
  experienceYears: number;
  rating: number; // out of 5
  status: 'Active' | 'On Leave' | 'Terminated';
  joinDate: string;
  salary: number;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  author: string;
  authorRole: string;
  category: 'Academic' | 'Administrative' | 'Events' | 'Urgent' | 'Examinations';
  targetAudience: 'All' | 'Students' | 'Faculty' | 'Parents';
  publishedAt: string;
  isPinned: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  senderAvatar: string;
  receiverId: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  module: string;
  timestamp: string;
  ipAddress: string;
  status: 'Success' | 'Warning' | 'Failed';
}
