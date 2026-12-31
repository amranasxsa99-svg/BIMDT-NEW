import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Barcode,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRightLeft,
  Users,
  Sparkles,
  BookMarked,
  Filter,
  X,
  Library,
  Layers,
  GraduationCap,
  Calendar,
  Hash,
  RefreshCw,
  Printer,
  Edit,
  Trash2,
  FileText,
  UserCheck,
  Check,
  Building2,
  Phone,
  Bookmark
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INSTITUTE_CONFIG } from '../../data/instituteConfig';
import { Book, BookIssueRecord } from '../../types';
import { ModuleTrashButton } from '../common/ModuleTrashButton';
import { ModuleRecycleBinModal } from '../common/ModuleRecycleBinModal';
import { addToTrash, TrashRecord } from '../../utils/recycleBinStorage';
import {
  PERMANENT_KEYS,
  hasPermanentData,
  isFactoryResetModeActive
} from '../../utils/globalPersistence';

// আইএইচটি ও মেডিকেল টেকনোলজি সমৃদ্ধ বইয়ের ক্যাটালগ
const DEFAULT_BIMDT_BOOKS: Book[] = [
  {
    id: 'bk-med-1',
    bookId: 'LIB-2026-0101',
    accessionNo: 'LIB-2026-0101',
    entryDate: '2026-01-15',
    isbn: '978-8123923741',
    title: 'BD Chaurasia\'s Human Anatomy (Regional & Applied Dissection)',
    edition: '8th Edition',
    author: 'Dr. B. D. Chaurasia (Edited by Krishna Garg)',
    genre: 'Anatomy & Medical Science',
    copiesTotal: 30,
    copiesAvailable: 14,
    locationRack: 'Rack MED-01 / Shelf 1',
  },
  {
    id: 'bk-med-2',
    bookId: 'LIB-2026-0102',
    accessionNo: 'LIB-2026-0102',
    entryDate: '2026-01-18',
    isbn: '978-0323597128',
    title: 'Guyton and Hall Textbook of Medical Physiology',
    edition: '14th Edition',
    author: 'John E. Hall, Michael E. Hall',
    genre: 'Physiology & Pathology',
    copiesTotal: 25,
    copiesAvailable: 8,
    locationRack: 'Rack MED-01 / Shelf 3',
  },
  {
    id: 'bk-med-3',
    bookId: 'LIB-2026-0103',
    accessionNo: 'LIB-2026-0103',
    entryDate: '2026-02-05',
    isbn: '978-0323353502',
    title: 'Robbins Basic Pathology',
    edition: '10th Edition',
    author: 'Vinay Kumar, Abul K. Abbas, Jon C. Aster',
    genre: 'Medical Laboratory Tech',
    copiesTotal: 22,
    copiesAvailable: 11,
    locationRack: 'Rack LAB-02 / Shelf 2',
  },
  {
    id: 'bk-med-4',
    bookId: 'LIB-2026-0104',
    accessionNo: 'LIB-2026-0104',
    entryDate: '2026-02-12',
    isbn: '978-8131244463',
    title: 'Essentials of Medical Pharmacology (KD Tripathi)',
    edition: '8th Edition',
    author: 'K. D. Tripathi',
    genre: 'Pharmacy & Pharmacology',
    copiesTotal: 35,
    copiesAvailable: 19,
    locationRack: 'Rack PHARM-01 / Shelf 1',
  },
  {
    id: 'bk-med-5',
    bookId: 'LIB-2026-0105',
    accessionNo: 'LIB-2026-0105',
    entryDate: '2026-02-20',
    isbn: '978-0867156942',
    title: 'Phillips\' Science of Dental Materials & Laboratory Technology',
    edition: '12th Edition',
    author: 'Kenneth J. Anusavice, Chiayi Shen, H. Ralph Rawls',
    genre: 'Dental Technology',
    copiesTotal: 18,
    copiesAvailable: 6,
    locationRack: 'Rack DENT-01 / Shelf 2',
  },
  {
    id: 'bk-med-6',
    bookId: 'LIB-2026-0106',
    accessionNo: 'LIB-2026-0106',
    entryDate: '2026-03-01',
    isbn: '978-0323083317',
    title: 'Merrill\'s Atlas of Radiographic Positioning & Procedures',
    edition: '14th Edition',
    author: 'Bruce W. Long, Jeannean Hall Rollins',
    genre: 'Radiology & Imaging',
    copiesTotal: 16,
    copiesAvailable: 5,
    locationRack: 'Rack RAD-01 / Shelf 4',
  },
  {
    id: 'bk-med-7',
    bookId: 'LIB-2026-0107',
    accessionNo: 'LIB-2026-0107',
    entryDate: '2026-03-10',
    isbn: '978-0803625792',
    title: 'Therapeutic Exercise: Foundations and Techniques',
    edition: '7th Edition',
    author: 'Carolyn Kisner, Lynn Allen Colby',
    genre: 'Physiotherapy',
    copiesTotal: 20,
    copiesAvailable: 9,
    locationRack: 'Rack PT-01 / Shelf 2',
  },
  {
    id: 'bk-med-8',
    bookId: 'LIB-2026-0108',
    accessionNo: 'LIB-2026-0108',
    entryDate: '2026-03-15',
    isbn: '978-0134494166',
    title: 'Clean Architecture: A Craftsman\'s Guide to Software Structure',
    edition: '1st Edition',
    author: 'Robert C. Martin (Uncle Bob)',
    genre: 'Computer Science & Software',
    copiesTotal: 12,
    copiesAvailable: 4,
    locationRack: 'Rack CS-04 / Shelf 2',
  }
];

// প্রাথমিক ডেমো ইস্যু হিস্ট্রি
const INITIAL_ISSUE_RECORDS: BookIssueRecord[] = [
  {
    id: 'ISSUE-1001',
    bookId: 'LIB-2026-0101',
    accessionNo: 'LIB-2026-0101',
    isbn: '978-8123923741',
    bookTitle: 'BD Chaurasia\'s Human Anatomy (Regional & Applied Dissection)',
    edition: '8th Edition',
    author: 'Dr. B. D. Chaurasia',
    borrowerName: 'মোঃ তানভীর হাসান',
    borrowerRole: 'Student',
    borrowerId: 'STU-26-D001',
    department: 'ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাব)',
    semester: '১ম বর্ষ / ১ম সেমিস্টার',
    phone: '01711-223344',
    issueDate: '2026-09-28',
    dueDate: '2026-10-12',
    quantity: 1,
    remarks: 'রেফারেন্স স্টাডি ও ল্যাব প্র্যাকটিক্যাল',
    fineAmount: 0,
    status: 'Active'
  },
  {
    id: 'ISSUE-1002',
    bookId: 'LIB-2026-0104',
    accessionNo: 'LIB-2026-0104',
    isbn: '978-8131244463',
    bookTitle: 'Essentials of Medical Pharmacology (KD Tripathi)',
    edition: '8th Edition',
    author: 'K. D. Tripathi',
    borrowerName: 'সাদিয়া সুলতানা',
    borrowerRole: 'Student',
    borrowerId: 'STU-2026-002',
    department: 'ডিপ্লোমা ইন ফার্মেসী টেকনোলজি',
    semester: '২য় বর্ষ / ৩য় সেমিস্টার',
    phone: '01822-334455',
    issueDate: '2026-09-20',
    dueDate: '2026-10-04',
    returnDate: '2026-10-03',
    quantity: 1,
    remarks: 'সময়মতো অক্ষত অবস্থায় ফেরত দিয়েছেন',
    fineAmount: 0,
    status: 'Returned'
  }
];

export const LibraryManagement: React.FC = () => {
  const {
    showToast,
    libraryBooks: booksList,
    setLibraryBooks: setBooksList,
    libraryIssues: issueRecords,
    setLibraryIssues: setIssueRecords
  } = useApp();

  // সক্রিয় ট্যাব স্টেট
  const [activeTab, setActiveTab] = useState<'grid' | 'table' | 'issued'>('grid');

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল স্টেট (Capture 27_4)
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  // প্রথমবার ডাটাবেজ খালি থাকলে ও ফ্যাক্টরি রিসেট সক্রিয় না থাকলে প্রাথমিক বইয়ের ক্যাটালগ লোড
  useEffect(() => {
    if (
      booksList.length === 0 &&
      !hasPermanentData(PERMANENT_KEYS.LIBRARY_BOOKS) &&
      !isFactoryResetModeActive()
    ) {
      setBooksList(DEFAULT_BIMDT_BOOKS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // সার্চ ও ফিল্টার
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [studentIdInput, setStudentIdInput] = useState('');

  // মডাল স্টেটসমূহ
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);
  const [isEditBookModalOpen, setIsEditBookModalOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [barcodePrintBook, setBarcodePrintBook] = useState<Book | null>(null);
  const [isPrintMasterCatalogOpen, setIsPrintMasterCatalogOpen] = useState(false);
  const [printIssueSlipRecord, setPrintIssueSlipRecord] = useState<BookIssueRecord | null>(null);
  const [isPrintIssueLogOpen, setIsPrintIssueLogOpen] = useState(false);

  // ইউনিক বুক আইডি স্বয়ংক্রিয়ভাবে জেনারেট করার ফাংশন
  const generateNextBookId = (existingBooks: Book[] = booksList): string => {
    const year = new Date().getFullYear();
    const prefix = `LIB-${year}-`;
    let highestSeq = 100;

    existingBooks.forEach((b) => {
      const idToCheck = b.bookId || b.accessionNo || b.id || '';
      const match = idToCheck.match(/LIB-\d{4}-(\d+)/i) || idToCheck.match(/BK-(\d+)/i);
      if (match && match[1]) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > highestSeq) highestSeq = num;
      }
    });

    return `${prefix}${String(highestSeq + 1).padStart(4, '0')}`;
  };

  const getTodayISO = () => new Date().toISOString().split('T')[0];

  const getFutureISO = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  // নতুন বই ফর্ম স্টেট
  const [newBook, setNewBook] = useState({
    bookId: '',
    entryDate: getTodayISO(),
    title: '',
    edition: '১ম সংস্করণ',
    author: '',
    isbn: '',
    genre: 'Medical Laboratory Tech',
    copiesTotal: 5,
    locationRack: 'Rack MED-02 / Shelf 1'
  });

  // বই এডিট ফর্ম স্টেট
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // ইস্যু ফর্ম স্টেট
  const [issueForm, setIssueForm] = useState({
    targetBookId: '',
    studentId: '',
    studentName: '',
    department: '',
    semester: '১ম বর্ষ / ১ম সেমিস্টার',
    phone: '',
    issueDate: getTodayISO(),
    dueDate: getFutureISO(14),
    quantity: 1,
    remarks: 'রেফারেন্স ও সেমিস্টার স্টাডি'
  });

  // স্টোরেজ সিঙ্ক ও রিসেট লিসেনার
  useEffect(() => {
    const handleReset = () => {
      setIssueRecords([]);
    };
    window.addEventListener('bunc_clean_factory_reset', handleReset);
    window.addEventListener('bunc_erp_complete_reset', handleReset);
    window.addEventListener('bunc_system_data_wiped', handleReset);
    window.addEventListener('bunc_factory_reset_triggered', handleReset);
    return () => {
      window.removeEventListener('bunc_clean_factory_reset', handleReset);
      window.removeEventListener('bunc_erp_complete_reset', handleReset);
      window.removeEventListener('bunc_system_data_wiped', handleReset);
      window.removeEventListener('bunc_factory_reset_triggered', handleReset);
    };
  }, []);

  // ফিল্টার করা বইয়ের তালিকা
  const filteredBooks = booksList.filter((b) => {
    const matchGenre = selectedGenre === 'All' || (b.genre && b.genre.toLowerCase().includes(selectedGenre.toLowerCase()));
    const q = searchTerm.toLowerCase();
    const matchSearch =
      !q ||
      (b.title && b.title.toLowerCase().includes(q)) ||
      (b.author && b.author.toLowerCase().includes(q)) ||
      (b.isbn && b.isbn.toLowerCase().includes(q)) ||
      (b.bookId && b.bookId.toLowerCase().includes(q)) ||
      (b.accessionNo && b.accessionNo.toLowerCase().includes(q)) ||
      (b.genre && b.genre.toLowerCase().includes(q));
    return matchGenre && matchSearch;
  });

  // শিক্ষার্থী ডাটাবেজ থেকে স্বয়ংক্রিয় তথ্য খোঁজা (Auto-fill)
  const lookupStudentInfo = (sIdInput: string) => {
    if (!sIdInput || !sIdInput.trim()) return null;
    const clean = sIdInput.trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, '');

    const checkList = [
      'bimdt_students_database',
      'bimdt_complete_admission_db',
      'admitted_students',
      'erp_students_list'
    ];

    for (const key of checkList) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const list = JSON.parse(raw);
          if (Array.isArray(list)) {
            const found = list.find((s: any) => {
              const currentClean = String(s.id || s.studentId || s.roll || s.formNo || '')
                .toLowerCase()
                .replace(/[^a-zA-Z0-9]/g, '');
              return currentClean === clean;
            });
            if (found) {
              return {
                id: found.studentId || found.id || sIdInput,
                name: found.nameBn || found.name || found.studentNameBangla || 'শিক্ষার্থী',
                department: found.courseName || found.course || 'ডিপ্লোমা ইন মেডিকেল টেকনোলজি',
                semester: found.semester || found.yearSemester || '১ম বর্ষ / ১ম সেমিস্টার',
                phone: found.phone || found.mobile || found.guardianPhone || '017XXXXXXXX'
              };
            }
          }
        }
      } catch {}
    }

    // ডেমো ফলব্যাক
    if (clean.includes('stu') || clean.includes('26') || clean.includes('001')) {
      return {
        id: sIdInput,
        name: 'মোঃ এমরান হোসেন',
        department: 'ডিপ্লোমা ইন ল্যাবরেটরী টেকনোলজি',
        semester: '১ম বর্ষ / ১ম সেমিস্টার',
        phone: '01712-345678'
      };
    }

    return null;
  };

  // শিক্ষার্থী আইডি ইনপুট পরিবর্তনের সাথে সাথে লাইভ ফেচ
  const handleStudentIdChange = (idVal: string) => {
    const student = lookupStudentInfo(idVal);
    if (student) {
      setIssueForm((prev) => ({
        ...prev,
        studentId: idVal,
        studentName: student.name,
        department: student.department,
        semester: student.semester,
        phone: student.phone
      }));
    } else {
      setIssueForm((prev) => ({
        ...prev,
        studentId: idVal
      }));
    }
  };

  // নতুন বই মডাল ওপেন
  const handleOpenAddModal = () => {
    setNewBook({
      bookId: generateNextBookId(),
      entryDate: getTodayISO(),
      title: '',
      edition: '১ম সংস্করণ',
      author: '',
      isbn: '',
      genre: 'Medical Laboratory Tech',
      copiesTotal: 5,
      locationRack: 'Rack MED-02 / Shelf 1'
    });
    setIsAddBookModalOpen(true);
  };

  // বই এডিট মডাল ওপেন
  const handleOpenEditModal = (book: Book) => {
    setEditingBook({ ...book });
    setIsEditBookModalOpen(true);
  };

  // বিস্তারিত ইস্যু মডাল ওপেন
  const handleOpenIssueModal = (book: Book, prefilledStudentId?: string) => {
    const initialStuId = prefilledStudentId || studentIdInput || 'STU-26-D001';
    const foundStudent = lookupStudentInfo(initialStuId) || {
      id: initialStuId,
      name: 'মোঃ তানভীর হাসান',
      department: 'ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাব)',
      semester: '১ম বর্ষ / ১ম সেমিস্টার',
      phone: '01711-223344'
    };

    setIssueForm({
      targetBookId: book.id,
      studentId: foundStudent.id,
      studentName: foundStudent.name,
      department: foundStudent.department,
      semester: foundStudent.semester,
      phone: foundStudent.phone,
      issueDate: getTodayISO(),
      dueDate: getFutureISO(14),
      quantity: 1,
      remarks: 'রেফারেন্স ও সেমিস্টার স্টাডি'
    });

    setIsIssueModalOpen(true);
  };

  // বারকোড সেলফ-চেকআউট কিয়স্ক সাবমিট
  const handleBarcodeIssue = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (!barcodeInput.trim()) {
      showToast('তথ্য পূরণ করুন', 'অনুগ্রহ করে বইয়ের ISBN / বারকোড স্ক্যান বা লিখুন।', 'error');
      return;
    }

    const targetBook = booksList.find(
      (b) =>
        b.isbn.toLowerCase() === barcodeInput.trim().toLowerCase() ||
        b.id.toLowerCase() === barcodeInput.trim().toLowerCase() ||
        (b.bookId && b.bookId.toLowerCase() === barcodeInput.trim().toLowerCase())
    );

    if (targetBook) {
      if (targetBook.copiesAvailable <= 0) {
        showToast('স্টক শেষ', `"${targetBook.title}"-এর সকল কপি বর্তমানে ইস্যু করা আছে।`, 'error');
        return;
      }
      handleOpenIssueModal(targetBook, studentIdInput);
      setBarcodeInput('');
    } else {
      showToast('বই পাওয়া যায়নি', `বারকোড "${barcodeInput}" ডাটাবেজে পাওয়া যায়নি।`, 'error');
    }
  };

  // বিস্তারিত ইস্যু ফর্ম সেভ
  const handleConfirmBookIssue = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    const targetBook = booksList.find((b) => b.id === issueForm.targetBookId);
    if (!targetBook) {
      showToast('ত্রুটি', 'বইয়ের তথ্য নির্বাচন সঠিক নয়।', 'error');
      return;
    }

    const qty = Math.max(1, Number(issueForm.quantity) || 1);
    if (targetBook.copiesAvailable < qty) {
      showToast('স্টক অপ্রতুল', `বর্তমানে শুধুমাত্র ${targetBook.copiesAvailable}টি কপি অবশিষ্ট আছে।`, 'error');
      return;
    }

    if (!issueForm.studentId || !issueForm.studentName) {
      showToast('তথ্য আবশ্যক', 'অনুগ্রহ করে শিক্ষার্থীর আইডি ও নাম প্রদান করুন।', 'error');
      return;
    }

    // ১. স্টক আপডেট
    setBooksList((prev) =>
      prev.map((b) =>
        b.id === targetBook.id
          ? { ...b, copiesAvailable: Math.max(0, b.copiesAvailable - qty) }
          : b
      )
    );

    // ২. ইস্যু রেকর্ড যুক্ত
    const newRecord: BookIssueRecord = {
      id: `ISSUE-${Date.now().toString().slice(-5)}`,
      bookId: targetBook.bookId || targetBook.id,
      accessionNo: targetBook.accessionNo || targetBook.bookId || targetBook.id,
      isbn: targetBook.isbn,
      bookTitle: targetBook.title,
      edition: targetBook.edition || '১ম সংস্করণ',
      author: targetBook.author,
      borrowerName: issueForm.studentName,
      borrowerRole: 'Student',
      borrowerId: issueForm.studentId,
      department: issueForm.department,
      semester: issueForm.semester,
      phone: issueForm.phone,
      issueDate: issueForm.issueDate,
      dueDate: issueForm.dueDate,
      quantity: qty,
      remarks: issueForm.remarks,
      fineAmount: 0,
      status: 'Active'
    };

    setIssueRecords([newRecord, ...issueRecords]);
    showToast('বই ইস্যু সম্পন্ন', `"${targetBook.title}" সফলভাবে শিক্ষার্থী ${issueForm.studentName}-কে ইস্যু করা হয়েছে।`, 'success');
    setIsIssueModalOpen(false);
  };

  // সরাসরি বা রেজিস্টার থেকে বই ফেরত গ্রহণ
  const handleReturnBook = (recordId: string, bookIdRef: string, qty: number = 1) => {
    // ইস্যু রেকর্ড স্ট্যাটাস আপডেট
    setIssueRecords((prev) =>
      prev.map((r) =>
        r.id === recordId
          ? { ...r, status: 'Returned', returnDate: getTodayISO() }
          : r
      )
    );

    // সংশ্লিষ্ট বইয়ের অবশিষ্ট কপি বৃদ্ধি
    setBooksList((prev) =>
      prev.map((b) =>
        b.id === bookIdRef || b.bookId === bookIdRef
          ? { ...b, copiesAvailable: Math.min(b.copiesTotal, b.copiesAvailable + qty) }
          : b
      )
    );

    showToast('বই ফেরত গ্রহণ', 'বইটি সফলভাবে ফেরত গ্রহণ করা হয়েছে এবং ইনভেনটরি স্টক বৃদ্ধি পেয়েছে।', 'success');
  };

  // ক্যাটালগ কার্ড থেকে সরাসরি সহজ রিটার্ন
  const handleQuickReturn = (book: Book) => {
    if (book.copiesAvailable >= book.copiesTotal) {
      showToast('পূর্ণ স্টক', 'এই বইয়ের সকল কপি ইতিমধ্যে লাইব্রেরিতে জমা আছে।', 'info');
      return;
    }
    setBooksList((prev) =>
      prev.map((b) => (b.id === book.id ? { ...b, copiesAvailable: b.copiesAvailable + 1 } : b))
    );
    showToast('বই ফেরত গ্রহণ', `"${book.title}" ফেরত গ্রহণ সম্পন্ন এবং স্টক আপডেট হয়েছে।`, 'success');
  };

  // নতুন বই ক্যাটালগে সেভ করা
  const handleSaveNewBook = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (!newBook.title || !newBook.author || !newBook.isbn) {
      showToast('ত্রুটি', 'অনুগ্রহ করে বইয়ের নাম, লেখক ও ISBN কোড প্রদান করুন।', 'error');
      return;
    }

    const assignedBookId = newBook.bookId.trim() || generateNextBookId();
    const assignedDate = newBook.entryDate || getTodayISO();

    const createdBook: Book = {
      id: `bk-${Date.now()}`,
      bookId: assignedBookId,
      accessionNo: assignedBookId,
      entryDate: assignedDate,
      isbn: newBook.isbn,
      title: newBook.title,
      edition: newBook.edition || '১ম সংস্করণ',
      author: newBook.author,
      genre: newBook.genre,
      copiesTotal: Number(newBook.copiesTotal) || 1,
      copiesAvailable: Number(newBook.copiesTotal) || 1,
      locationRack: newBook.locationRack || 'Rack GEN-01 / Shelf 1',
    };

    setBooksList([createdBook, ...booksList]);
    showToast('ক্যাটালগ আপডেট', `"${newBook.title}" (আইডি: ${assignedBookId}) বইটি সফলভাবে লাইব্রেরী ক্যাটালগে সংরক্ষিত হয়েছে।`, 'success');
    setIsAddBookModalOpen(false);
  };

  // বই এডিট সেভ করা
  const handleSaveEditBook = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (!editingBook) return;

    setBooksList((prev) =>
      prev.map((b) => (b.id === editingBook.id ? { ...editingBook } : b))
    );
    showToast('আপডেট সম্পন্ন', `"${editingBook.title}" বইয়ের তথ্য সফলভাবে হালনাগাদ হয়েছে।`, 'success');
    setIsEditBookModalOpen(false);
    setEditingBook(null);
  };

  // বই মুছে ফেলা
  const handleDeleteBook = (bookId: string, title: string) => {
    if (window.confirm(`আপনি কি নিশ্চিতভাবে "${title}" বইটি ক্যাটালগ থেকে মুছে ফেলতে চান?`)) {
      const target = booksList.find((b) => b.id === bookId);
      if (target) {
        addToTrash('library', {
          id: target.bookId || target.id,
          title: target.title,
          subtitle: `লেখক: ${target.author} | ক্যাটাগরি: ${target.genre || '-'} | মোট কপি: ${target.copiesTotal} (উপলব্ধ: ${target.copiesAvailable})`,
          category: 'লাইব্রেরী ক্যাটালগ',
          badge: target.accessionNo || target.bookId,
          originalData: target,
        });
      }
      setBooksList((prev) => prev.filter((b) => b.id !== bookId));
      showToast('বই ট্র্যাশে পাঠানো হয়েছে', `"${title}" ট্র্যাশ ফোল্ডারে সংরক্ষিত হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)।`, 'info');
    }
  };

  // ট্র্যাশ ফোল্ডার থেকে রিস্টোর হ্যান্ডলার (Capture 27_4)
  const handleRestoreBook = (record: TrashRecord) => {
    try {
      const book = record.originalData as Book;
      setBooksList((prev) => [book, ...prev.filter((b) => b.id !== book.id && b.bookId !== book.bookId)]);
      showToast('রিস্টোর সম্পন্ন', `"${record.title}" বইটি পুনরায় লাইব্রেরী ক্যাটালগে সক্রিয় করা হয়েছে।`, 'success');
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // বারকোড প্রিন্ট ডায়ালগ
  const handlePrintBarcodeModal = (book: Book) => {
    setBarcodePrintBook(book);
  };

  // বর্তমান নির্বাচিত বই ইস্যু মডালে প্রদর্শনযোগ্য
  const selectedIssueBook = booksList.find((b) => b.id === issueForm.targetBookId);

  // ইনভেনটরি ও প্রিন্ট সংক্রান্ত পরিসংখ্যান
  const totalCopiesCount = booksList.reduce((acc, b) => acc + (b.copiesTotal || 0), 0);
  const totalAvailableCount = booksList.reduce((acc, b) => acc + (b.copiesAvailable || 0), 0);
  const totalIssuedCount = Math.max(0, totalCopiesCount - totalAvailableCount);
  const activeIssuesCount = issueRecords.filter((r) => r.status === 'Active').length;
  const returnedIssuesCount = issueRecords.filter((r) => r.status === 'Returned').length;

  const getPrintCurrentTime = () => {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    return `${d}/${m}/${y} ${time}`;
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* হেডার ব্যানার */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-500/20">
              কেন্দ্রীয় গ্রন্থাগার ও ডিজিটাল ক্যাটালগ
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              মোট সংরক্ষিত বই: {booksList.length}টি শিরোনাম ({booksList.reduce((acc, b) => acc + (b.copiesTotal || 0), 0)}টি কপি)
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white mt-1.5 tracking-tight">
            লাইব্রেরী ও ক্যাটালগ ব্যবস্থাপনা (BIMDT Library)
          </h1>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-1">
            মেডিকেল টেকনোলজি, ডেন্টাল, ফার্মেসী, রেডিওলজি ও ফিজিওথেরাপী বিষয়ের রেফারেন্স বই, জার্নাল ও মাস্টার বুক স্টক রেজিস্টার।
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {/* Dedicated Folder button: [📁 ট্র্যাশ ফোল্ডার (রিস্টোর বিন)] (Capture 27_4) */}
          <ModuleTrashButton
            moduleKey="library"
            onClick={() => setIsTrashOpen(true)}
          />

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-2 transition cursor-pointer active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>ক্যাটালগে নতুন বই যোগ করুন</span>
          </button>
        </div>
      </div>

      {/* লাইভ ট্যাব নেভিগেশন (৩টি ট্যাব) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('grid')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'grid'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>গ্রিড ভিউ (Card Catalog Grid)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-800/40 text-emerald-100">
            {booksList.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('table')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'table'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>সর্বমোট বইয়ের তালিকা রেকর্ড (Master Table)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-800/40 text-emerald-100">
            {booksList.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('issued')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'issued'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>ইস্যুকৃত বই ও ফেরত রেজিস্টার (Issued & Return Register)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-800/40 text-emerald-100">
            {issueRecords.filter((r) => r.status === 'Active').length}
          </span>
        </button>
      </div>

      {/* বারকোড স্ক্যানার ও দ্রুত চেকআউট কিয়স্ক */}
      <div className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl text-slate-950 dark:text-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-black">
            <Barcode className="w-4 h-4" />
            <span>বারকোড ও RFID সেলফ-চেকআউট কিয়স্ক</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            বই ইস্যুর জন্য শিক্ষার্থী আইডি ও বইয়ের ISBN / বারকোড স্ক্যান করুন
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            আইডি ও বইয়ের কোড দিয়ে সরাসরি তাৎক্ষণিক ইস্যু ও ইনভেনটরি স্টক স্বয়ংক্রিয়ভাবে কার্যকর হয়।
          </p>
        </div>

        <form onSubmit={handleBarcodeIssue} className="flex flex-wrap sm:flex-nowrap gap-2.5 w-full md:w-auto">
          <input
            type="text"
            value={studentIdInput}
            onChange={(e) => setStudentIdInput(e.target.value)}
            placeholder="শিক্ষার্থী আইডি (যেমন: STU-26-D001)"
            className="px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono font-bold text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold outline-none w-full sm:w-56 focus:border-emerald-600 shadow-2xs"
          />
          <input
            type="text"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            placeholder="ISBN / বারকোড / বইয়ের আইডি"
            className="px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono font-bold text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold outline-none w-full sm:w-56 focus:border-emerald-600 shadow-2xs"
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleBarcodeIssue(e);
            }}
            className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-xs transition whitespace-nowrap cursor-pointer active:scale-95"
          >
            ইস্যু করুন
          </button>
        </form>
      </div>

      {/* সার্চ এবং ফিল্টার বার (ট্যাব ১ ও ২ এ দৃশ্যমান) */}
      {activeTab !== 'issued' && (
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex-1 max-w-md relative">
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="বইয়ের শিরোনাম, লেখক, বিষয়, আইডি বা ISBN বারকোড দিয়ে খুঁজুন..."
              className="w-full pl-10.5 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold outline-none focus:border-indigo-600 shadow-2xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100">বিষয়:</span>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-950 dark:text-white outline-none cursor-pointer focus:border-indigo-600 shadow-2xs"
            >
              <option value="All">সকল ক্যাটাগরি ({booksList.length})</option>
              <option value="Anatomy">অ্যানাটমি ও ফিজিওলজি</option>
              <option value="Medical Laboratory">মেডিকেল ল্যাবরেটরি টেকনোলজি</option>
              <option value="Pharmacy">ফার্মেসী ও ফার্মাকোলজি</option>
              <option value="Dental">ডেন্টাল টেকনোলজি</option>
              <option value="Radiology">রেডিওলজি ও ইমেজিং</option>
              <option value="Physiotherapy">ফিজিওথেরাপী</option>
              <option value="Computer Science">কম্পিউটার সায়েন্স ও সফটওয়্যার</option>
            </select>
          </div>
        </div>
      )}

      {/* =========================================================================
           TAB 1: গ্রিড ভিউ (CARD CATALOG GRID)
      ========================================================================= */}
      {activeTab === 'grid' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((book) => {
              const issuedCount = Math.max(0, book.copiesTotal - book.copiesAvailable);
              return (
                <div
                  key={book.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md transition flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                          {book.locationRack}
                        </span>
                        {(book.bookId || book.accessionNo) && (
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-indigo-500/20">
                            আইডি: {book.bookId || book.accessionNo}
                          </span>
                        )}
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          book.copiesAvailable > 0
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        }`}
                      >
                        {book.copiesAvailable > 0 ? `${book.copiesAvailable}টি কপি উপলব্ধ` : 'সব কপি ইস্যু করা'}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                        {book.genre}
                      </span>
                      <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white leading-snug mt-0.5">
                        {book.title}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                        লেখক: {book.author} {book.edition ? `(${book.edition})` : ''}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1.5 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="text-slate-400 font-sans font-medium">বইয়ের আইডি / Accession:</span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">{book.bookId || book.accessionNo || book.id}</span>
                      </div>
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="text-slate-400 font-sans font-medium">ISBN কোড:</span>
                        <span className="font-bold">{book.isbn}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-center text-[10px]">
                        <div className="p-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                          <span className="text-slate-400 block">মোট কপি</span>
                          <span className="font-black text-slate-800 dark:text-slate-200">{book.copiesTotal}</span>
                        </div>
                        <div className="p-1 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400">
                          <span className="block">ইস্যুকৃত</span>
                          <span className="font-black">{issuedCount}</span>
                        </div>
                        <div className="p-1 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400">
                          <span className="block">অবশিষ্ট</span>
                          <span className="font-black">{book.copiesAvailable}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenIssueModal(book)}
                      disabled={book.copiesAvailable === 0}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      <span>ইস্যু করুন</span>
                    </button>

                    <button
                      onClick={() => handleOpenEditModal(book)}
                      className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition cursor-pointer"
                      title="বইয়ের তথ্য এডিট করুন"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handlePrintBarcodeModal(book)}
                      className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition cursor-pointer"
                      title="বারকোড প্রিন্ট করুন"
                    >
                      <Barcode className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleQuickReturn(book)}
                      disabled={book.copiesAvailable >= book.copiesTotal}
                      className="py-2 px-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      title="বই ফেরত নিন"
                    >
                      <span>ফেরত</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredBooks.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 space-y-2">
              <BookOpen className="w-8 h-8 mx-auto opacity-40" />
              <p className="text-sm font-semibold">কোনো বই পাওয়া যায়নি</p>
              <button
                onClick={() => {
                  setSelectedGenre('All');
                  setSearchTerm('');
                }}
                className="text-xs text-emerald-600 font-bold hover:underline"
              >
                ফিল্টার রিসেট করুন
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
           TAB 2: সর্বমোট বইয়ের তালিকা রেকর্ড (MASTER TABLE)
      ========================================================================= */}
      {activeTab === 'table' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  মাস্টার ক্যাটালগ ও ইনভেনটরি স্টক টেবিল
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  গ্রন্থাগারের সকল খণ্ডের বিস্তারিত তালিকা, অ্যাকসেশন কোড, সেলফ লোকেশন ও কপির স্টক হিসাব
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setIsPrintMasterCatalogOpen(true)}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition cursor-pointer active:scale-95"
                title="সম্পূর্ণ বইয়ের তালিকা অফিসিয়াল A4 পেপারে প্রিন্ট করুন"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>সম্পূর্ণ বইয়ের তালিকা প্রিন্ট করুন</span>
              </button>
              <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl">
                মোট রেকর্ড: {filteredBooks.length} টি
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-black border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-3 px-3 text-center">ক্রমিক</th>
                  <th className="py-3 px-3">বইয়ের আইডি নং</th>
                  <th className="py-3 px-3">বইয়ের শিরোনাম</th>
                  <th className="py-3 px-3">লেখক ও সংস্করণ</th>
                  <th className="py-3 px-3">বিষয় / ক্যাটাগরি</th>
                  <th className="py-3 px-3 font-mono">ISBN / বারকোড</th>
                  <th className="py-3 px-3">সেলফ ও র্যাক</th>
                  <th className="py-3 px-3 text-center">মোট কপি</th>
                  <th className="py-3 px-3 text-center text-amber-600 dark:text-amber-400">ইস্যুকৃত</th>
                  <th className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-400">অবশিষ্ট কপি</th>
                  <th className="py-3 px-3 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {filteredBooks.map((book, idx) => {
                  const issued = Math.max(0, book.copiesTotal - book.copiesAvailable);
                  return (
                    <tr
                      key={book.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                    >
                      <td className="py-3 px-3 text-center font-mono font-bold text-slate-500">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                        {book.bookId || book.accessionNo || book.id}
                      </td>
                      <td className="py-3 px-3 font-black text-slate-900 dark:text-white max-w-xs">
                        <div className="line-clamp-2">{book.title}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400 max-w-xs">
                        <div className="font-semibold text-slate-900 dark:text-slate-200">{book.author}</div>
                        <div className="text-[10px] text-slate-500">{book.edition || '১ম সংস্করণ'}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {book.genre}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {book.isbn}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        <span className="font-mono text-[11px] bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                          {book.locationRack}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-slate-900 dark:text-white">
                        {book.copiesTotal}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-amber-600 dark:text-amber-400">
                        {issued}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        <span className={`px-2 py-0.5 rounded-md ${book.copiesAvailable > 0 ? 'bg-emerald-50 dark:bg-emerald-950/60' : 'bg-rose-50 text-rose-600'}`}>
                          {book.copiesAvailable}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenIssueModal(book)}
                            disabled={book.copiesAvailable === 0}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-[11px] rounded-lg shadow-2xs flex items-center gap-1 transition cursor-pointer disabled:cursor-not-allowed"
                            title="বই ইস্যু করুন"
                          >
                            <ArrowRightLeft className="w-3 h-3" />
                            <span>ইস্যু</span>
                          </button>

                          <button
                            onClick={() => handleOpenEditModal(book)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition cursor-pointer"
                            title="এডিট"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handlePrintBarcodeModal(book)}
                            className="p-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-lg transition cursor-pointer flex items-center gap-1"
                            title="বারকোড ও ক্যাটালগ ট্যাগ প্রিন্ট করুন"
                          >
                            <Printer className="w-3.5 h-3.5" />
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
      )}

      {/* =========================================================================
           TAB 3: ইস্যুকৃত বই ও ফেরত রেজিস্টার (ISSUED & RETURN REGISTER)
      ========================================================================= */}
      {activeTab === 'issued' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-indigo-600" />
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  শিক্ষার্থী বই ইস্যু ও ফেরত রেজিস্টার লগ (Issue Log)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  লাইব্রেরী থেকে শিক্ষার্থীদের কাছে ধার দেওয়া চলমান বই ও পূর্বের ফেরত ইতিহাস
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsPrintIssueLogOpen(true)}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition cursor-pointer active:scale-95"
                title="শিক্ষার্থী বই ইস্যু ও ফেরত রেজিস্টার A4 ফরম্যাটে প্রিন্ট করুন"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>ইস্যু ও ফেরত রেজিস্টার প্রিন্ট</span>
              </button>
              <span className="text-xs font-bold px-3 py-1 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 rounded-lg">
                চলমান ইস্যু: {issueRecords.filter((r) => r.status === 'Active').length} টি
              </span>
              <span className="text-xs font-bold px-3 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-lg">
                ফেরত সম্পন্ন: {issueRecords.filter((r) => r.status === 'Returned').length} টি
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-black border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-3 px-3">ইস্যু কোড</th>
                  <th className="py-3 px-3">শিক্ষার্থী আইডি ও নাম</th>
                  <th className="py-3 px-3">বিভাগ / সেমিস্টার</th>
                  <th className="py-3 px-3">বইয়ের আইডি ও শিরোনাম</th>
                  <th className="py-3 px-3 font-mono">ইস্যুর তারিখ</th>
                  <th className="py-3 px-3 font-mono">ফেরত প্রদানের মেয়াদ</th>
                  <th className="py-3 px-3 text-center">কপি</th>
                  <th className="py-3 px-3 text-center">স্ট্যাটাস</th>
                  <th className="py-3 px-3 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {issueRecords.map((rec) => {
                  const isOverdue = rec.status === 'Active' && new Date(rec.dueDate) < new Date();
                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                    >
                      <td className="py-3 px-3 font-mono font-bold text-slate-500 whitespace-nowrap">
                        {rec.id}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{rec.borrowerName}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                            {rec.borrowerId}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">{rec.phone}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        <div className="font-semibold text-slate-900 dark:text-slate-200">{rec.department}</div>
                        <div className="text-[10px] text-slate-500">{rec.semester}</div>
                      </td>
                      <td className="py-3 px-3 max-w-xs">
                        <div className="font-bold text-slate-900 dark:text-white line-clamp-1">{rec.bookTitle}</div>
                        <div className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400">
                          আইডি: {rec.accessionNo || rec.bookId}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {rec.issueDate.split('-').reverse().join('-')}
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        <span className={isOverdue ? 'text-rose-600 font-black' : 'text-slate-700 dark:text-slate-300'}>
                          {rec.dueDate.split('-').reverse().join('-')}
                        </span>
                        {isOverdue && <span className="block text-[9.5px] text-rose-500 font-sans font-bold">মেয়াদোত্তীর্ণ!</span>}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                        {rec.quantity || 1}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {rec.status === 'Active' ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                            চলমান ইস্যু
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                            ফেরত সম্পন্ন
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {rec.status === 'Active' ? (
                            <button
                              onClick={() => handleReturnBook(rec.id, rec.bookId, rec.quantity || 1)}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-2xs transition flex items-center gap-1 cursor-pointer active:scale-95"
                              title="বই ফেরত গ্রহণ করুন"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>ফেরত গ্রহণ</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 font-mono">
                              {rec.returnDate ? `ফেরত: ${rec.returnDate.split('-').reverse().join('-')}` : 'সম্পন্ন'}
                            </span>
                          )}

                          <button
                            onClick={() => setPrintIssueSlipRecord(rec)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
                            title="বই ইস্যু ও জমার অফিসিয়াল রশিদ / স্লিপ প্রিন্ট করুন"
                          >
                            <Printer className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                            <span>রশিদ প্রিন্ট</span>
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
      )}

      {/* =========================================================================
           DETAILED BOOK ISSUE & STUDENT CHECK-OUT MODAL
      ========================================================================= */}
      {isIssueModalOpen && selectedIssueBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl border border-emerald-200 dark:border-emerald-800">
                  <ArrowRightLeft className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-950 dark:text-white">
                    শিক্ষার্থী বই ইস্যু ও চেক-আউট ভাউচার
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    শিক্ষার্থী তথ্য ও বই ইনভেনটরি স্টক সমন্বয় ফরম
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsIssueModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-lg p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmBookIssue} className="space-y-4 text-xs">
              
              {/* SECTION 1: শিক্ষার্থী তথ্য (Student Info) */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-700/80 pb-2">
                  <div className="flex items-center gap-1.5 text-xs font-black text-emerald-700 dark:text-emerald-400">
                    <UserCheck className="w-4 h-4" />
                    <span>১. শিক্ষার্থী তথ্য (Student Information)</span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    আইডি লিখলে ডাটাবেজ থেকে স্বয়ংক্রিয় পূরণ হয়
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      শিক্ষার্থী আইডি (Search / Input) <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={issueForm.studentId}
                      onChange={(e) => handleStudentIdChange(e.target.value)}
                      placeholder="যেমন: STU-26-D001"
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl font-mono text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      শিক্ষার্থীর পূর্ণ নাম (Auto / Verified) <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={issueForm.studentName}
                      onChange={(e) => setIssueForm({ ...issueForm, studentName: e.target.value })}
                      placeholder="শিক্ষার্থীর নাম"
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      কোর্স / টেকনোলজি (Department)
                    </label>
                    <input
                      type="text"
                      value={issueForm.department}
                      onChange={(e) => setIssueForm({ ...issueForm, department: e.target.value })}
                      placeholder="কোর্স বা বিভাগের নাম"
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                        সেমিস্টার ও বর্ষ
                      </label>
                      <input
                        type="text"
                        value={issueForm.semester}
                        onChange={(e) => setIssueForm({ ...issueForm, semester: e.target.value })}
                        placeholder="১ম বর্ষ / ১ম সেমিস্টার"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                        মোবাইল নম্বর
                      </label>
                      <input
                        type="text"
                        value={issueForm.phone}
                        onChange={(e) => setIssueForm({ ...issueForm, phone: e.target.value })}
                        placeholder="017XXXXXXXX"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl font-mono text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: বইয়ের তথ্য ও ইনভেনটরি স্টক (Book Info & Stock) */}
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/50 space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-200/60 dark:border-emerald-800/50 pb-2">
                  <div className="flex items-center gap-1.5 text-xs font-black text-emerald-800 dark:text-emerald-300">
                    <BookMarked className="w-4 h-4" />
                    <span>২. বইয়ের তথ্য ও ইনভেনটরি স্টক (Book Info & Stock)</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                    র্যাক: {selectedIssueBook.locationRack}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">বইয়ের পুরো শিরোনাম</div>
                    <div className="text-sm font-black text-slate-950 dark:text-white mt-0.5">
                      {selectedIssueBook.title}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      লেখক: {selectedIssueBook.author} | সংস্করণ: {selectedIssueBook.edition || '১ম সংস্করণ'}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">বুক কোড ও ISBN</div>
                    <div className="font-mono font-bold text-indigo-700 dark:text-indigo-400 mt-0.5">
                      আইডি: {selectedIssueBook.bookId || selectedIssueBook.accessionNo || selectedIssueBook.id}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      ISBN: {selectedIssueBook.isbn}
                    </div>
                  </div>
                </div>

                {/* স্টক কাউন্টার রিবন */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-800/50 text-center font-mono">
                  <div className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-emerald-200 dark:border-emerald-800">
                    <span className="text-[10px] text-slate-400 font-sans block">লাইব্রেরীতে মোট কপি</span>
                    <span className="text-sm font-black text-slate-800 dark:text-slate-200">
                      {selectedIssueBook.copiesTotal}টি
                    </span>
                  </div>
                  <div className="p-2 bg-amber-50 dark:bg-amber-950/60 rounded-xl border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300">
                    <span className="text-[10px] font-sans block">ইস্যুকৃত কপি</span>
                    <span className="text-sm font-black">
                      {Math.max(0, selectedIssueBook.copiesTotal - selectedIssueBook.copiesAvailable)}টি
                    </span>
                  </div>
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/60 rounded-xl border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200">
                    <span className="text-[10px] font-sans block font-bold">বর্তমানে অবশিষ্ট কপি</span>
                    <span className="text-sm font-black">
                      {selectedIssueBook.copiesAvailable}টি কপি স্টক
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION 3: ইস্যু ও মেয়াদের বিবরণ (Issue Details) */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-black text-indigo-700 dark:text-indigo-400 border-b border-slate-200/80 dark:border-slate-700/80 pb-2">
                  <Clock className="w-4 h-4" />
                  <span>৩. ইস্যু ও মেয়াদের বিবরণ (Issue Details)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      <span>ইস্যুর তারিখ (Issue Date) <span className="text-rose-600 font-black">*</span></span>
                    </label>
                    <input
                      type="date"
                      required
                      value={issueForm.issueDate}
                      onChange={(e) => setIssueForm({ ...issueForm, issueDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>নির্ধারিত ফেরত তারিখ (Due Date) <span className="text-rose-600 font-black">*</span></span>
                    </label>
                    <input
                      type="date"
                      required
                      value={issueForm.dueDate}
                      onChange={(e) => setIssueForm({ ...issueForm, dueDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      কপি সংখ্যা (Quantity)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={selectedIssueBook.copiesAvailable}
                      required
                      value={issueForm.quantity}
                      onChange={(e) => setIssueForm({ ...issueForm, quantity: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl font-mono text-sm font-black outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    রিমার্কস / ইস্যুকারী অনুমোদন (Issuer / Remarks)
                  </label>
                  <input
                    type="text"
                    value={issueForm.remarks}
                    onChange={(e) => setIssueForm({ ...issueForm, remarks: e.target.value })}
                    placeholder="যেমন: লাইব্রেরী রেফারেন্স স্টাডি ও ল্যাব প্র্যাকটিক্যাল"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                  />
                </div>
              </div>

              {/* ফুটার বাটন */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsIssueModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleConfirmBookIssue(e);
                  }}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer active:scale-95 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ইস্যু নিশ্চিত ও স্টক সংরক্ষণ করুন</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
           নতুন বই ক্যাটালগে যুক্ত করার মডাল
      ========================================================================= */}
      {isAddBookModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-black text-slate-950 dark:text-white">
                  ক্যাটালগে নতুন বই যোগ করুন
                </h3>
              </div>
              <button
                onClick={() => setIsAddBookModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-lg p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNewBook} className="space-y-4 text-xs">
              {/* বইয়ের আইডি নং এবং তারিখ (শীর্ষ ফিল্ডসমূহ) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 rounded-xl">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 flex items-center gap-1">
                      <Hash className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>বইয়ের আইডি নং (Book ID / Accession No) <span className="text-rose-600 font-black">*</span></span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setNewBook({ ...newBook, bookId: generateNextBookId() })}
                      title="নতুন আইডি স্বয়ংক্রিয় তৈরি করুন"
                      className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>অটো-জেনারেট</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={newBook.bookId}
                    onChange={(e) => setNewBook({ ...newBook, bookId: e.target.value })}
                    placeholder="যেমন: LIB-2026-0101 বা BK-501"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                  />
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                    ইউনিক আইডি স্বয়ংক্রিয় বা কাস্টম অ্যাকসেশন নম্বর
                  </p>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>তারিখ (Entry / Acquisition Date) <span className="text-rose-600 font-black">*</span></span>
                  </label>
                  <input
                    type="date"
                    required
                    value={newBook.entryDate}
                    onChange={(e) => setNewBook({ ...newBook, entryDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs cursor-pointer"
                  />
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                    আজকের তারিখ ডিফল্ট (dd-mm-yyyy প্রদর্শিত)
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                  বইয়ের পুরো শিরোনাম (Title) <span className="text-rose-600 font-black">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newBook.title}
                  onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                  placeholder="যেমন: BD Chaurasia's Human Anatomy"
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    লেখকের নাম <span className="text-rose-600 font-black">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newBook.author}
                    onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                    placeholder="যেমন: Dr. B. D. Chaurasia"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    সংস্করণ (Edition)
                  </label>
                  <input
                    type="text"
                    value={newBook.edition}
                    onChange={(e) => setNewBook({ ...newBook, edition: e.target.value })}
                    placeholder="যেমন: ৮তম সংস্করণ / 8th Edition"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    ISBN / বারকোড <span className="text-rose-600 font-black">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newBook.isbn}
                    onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                    placeholder="যেমন: 978-8123923741"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    মোট কপির সংখ্যা
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newBook.copiesTotal}
                    onChange={(e) => setNewBook({ ...newBook, copiesTotal: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-sm font-black outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    বিষয় / ক্যাটাগরি
                  </label>
                  <select
                    value={newBook.genre}
                    onChange={(e) => setNewBook({ ...newBook, genre: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white cursor-pointer focus:border-indigo-600 shadow-2xs"
                  >
                    <option value="Medical Laboratory Tech">মেডিকেল ল্যাবরেটরি টেকনোলজি</option>
                    <option value="Dental Technology">ডেন্টাল টেকনোলজি</option>
                    <option value="Pharmacy & Pharmacology">ফার্মেসী ও ফার্মাকোলজি</option>
                    <option value="Radiology & Imaging">রেডিওলজি ও ইমেজিং</option>
                    <option value="Physiotherapy">ফিজিওথেরাপী</option>
                    <option value="Anatomy & Medical Science">অ্যানাটমি ও মেডিকেল সায়েন্স</option>
                    <option value="Computer Science & Software">কম্পিউটার সায়েন্স ও সফটওয়্যার</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    সেলফ / র‍্যাক লোকেশন
                  </label>
                  <input
                    type="text"
                    value={newBook.locationRack}
                    onChange={(e) => setNewBook({ ...newBook, locationRack: e.target.value })}
                    placeholder="যেমন: Rack MED-02 / Shelf 1"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddBookModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSaveNewBook(e);
                  }}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer active:scale-95"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
           বইয়ের তথ্য এডিট মডাল
      ========================================================================= */}
      {isEditBookModalOpen && editingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-black text-slate-950 dark:text-white">
                  বইয়ের তথ্য হালনাগাদ (Edit Book Info)
                </h3>
              </div>
              <button
                onClick={() => setIsEditBookModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-lg p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditBook} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    বইয়ের আইডি নং
                  </label>
                  <input
                    type="text"
                    value={editingBook.bookId || editingBook.accessionNo || editingBook.id}
                    onChange={(e) => setEditingBook({ ...editingBook, bookId: e.target.value, accessionNo: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-sm font-bold outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    ISBN / বারকোড <span className="text-rose-600 font-black">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingBook.isbn}
                    onChange={(e) => setEditingBook({ ...editingBook, isbn: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-sm font-bold outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                  বইয়ের শিরোনাম <span className="text-rose-600 font-black">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingBook.title}
                  onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    লেখকের নাম <span className="text-rose-600 font-black">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingBook.author}
                    onChange={(e) => setEditingBook({ ...editingBook, author: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    সংস্করণ
                  </label>
                  <input
                    type="text"
                    value={editingBook.edition || ''}
                    onChange={(e) => setEditingBook({ ...editingBook, edition: e.target.value })}
                    placeholder="৮ম সংস্করণ"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    মোট কপি
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editingBook.copiesTotal}
                    onChange={(e) => {
                      const newTotal = Number(e.target.value);
                      const diff = newTotal - editingBook.copiesTotal;
                      setEditingBook({
                        ...editingBook,
                        copiesTotal: newTotal,
                        copiesAvailable: Math.max(0, editingBook.copiesAvailable + diff)
                      });
                    }}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-sm font-black outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    অবশিষ্ট কপি
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={editingBook.copiesTotal}
                    value={editingBook.copiesAvailable}
                    onChange={(e) => setEditingBook({ ...editingBook, copiesAvailable: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-sm font-black outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                    সেলফ ও র্যাক
                  </label>
                  <input
                    type="text"
                    value={editingBook.locationRack}
                    onChange={(e) => setEditingBook({ ...editingBook, locationRack: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white focus:border-indigo-600 shadow-2xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditBookModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSaveEditBook(e);
                  }}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer active:scale-95"
                >
                  আপডেট সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
           সম্পূর্ণ বইয়ের তালিকা প্রিন্ট প্রিভিউ মডাল (MASTER CATALOG PRINT MODAL)
      ========================================================================= */}
      {isPrintMasterCatalogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-5xl w-full p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 my-6 max-h-[90vh] flex flex-col">
            {/* স্ক্রিন টুলবার (প্রিন্টের সময় অদৃশ্য) */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl">
                  <Printer className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    সম্পূর্ণ মাস্টার ক্যাটালগ ও বইয়ের তালিকা প্রিন্ট প্রিভিউ (A4)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    অফিসিয়াল A4 সাইজে সকল বইয়ের স্টক ও ইনভেনটরি রিপোর্ট
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>প্রিন্ট করুন</span>
                </button>
                <button
                  onClick={() => setIsPrintMasterCatalogOpen(false)}
                  className="px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  ✕ বন্ধ করুন
                </button>
              </div>
            </div>

            {/* প্রিন্ট উপযোগী শিট (A4 ফরম্যাট) */}
            <div className="overflow-y-auto pr-1">
              <div className="print-area bg-white text-slate-900 p-6 sm:p-8 rounded-xl border border-slate-300 shadow-xs space-y-5">
                {/* প্রাতিষ্ঠানিক হেডার */}
                <div className="text-center space-y-1 pb-3 border-b-2 border-slate-900">
                  <div className="inline-block px-3 py-0.5 text-[11px] font-black uppercase tracking-wider bg-slate-900 text-white rounded">
                    BIMDT CENTRAL LIBRARY
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                    {INSTITUTE_CONFIG.name}
                  </h2>
                  <div className="text-xs font-bold text-slate-700">
                    {INSTITUTE_CONFIG.nameEn}
                  </div>
                  <p className="text-[11px] text-slate-600">
                    {INSTITUTE_CONFIG.address.fullAddress} | হেল্পলাইন: {INSTITUTE_CONFIG.contacts.helpline} | ইমেইল: {INSTITUTE_CONFIG.contacts.email}
                  </p>
                </div>

                {/* মেমো ও ব্যানার */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-slate-100 p-3 rounded-lg border border-slate-300 text-xs">
                  <div>
                    <span className="font-bold text-slate-700">বিষয়: </span>
                    <span className="font-black text-slate-950">গ্রন্থাগারে সংরক্ষিত সর্বমোট বইয়ের তালিকা ও মাস্টার ইনভেনটরি স্টক রেজিস্টার</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-600">
                    প্রিন্ট তারিখ: {getPrintCurrentTime()}
                  </div>
                </div>

                {/* পরিসংখ্যান সামারি বার */}
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="p-2 bg-slate-50 border border-slate-300 rounded">
                    <span className="text-slate-500 block text-[10px]">মোট শিরোনাম / টাইটেল</span>
                    <span className="font-black text-sm font-mono">{booksList.length} টি</span>
                  </div>
                  <div className="p-2 bg-slate-50 border border-slate-300 rounded">
                    <span className="text-slate-500 block text-[10px]">সর্বমোট সংরক্ষিত কপি</span>
                    <span className="font-black text-sm font-mono">{totalCopiesCount} টি</span>
                  </div>
                  <div className="p-2 bg-amber-50 border border-amber-300 rounded text-amber-900">
                    <span className="block text-[10px]">ইস্যুকৃত কপি (শিক্ষার্থীদের কাছে)</span>
                    <span className="font-black text-sm font-mono">{totalIssuedCount} টি</span>
                  </div>
                  <div className="p-2 bg-emerald-50 border border-emerald-300 rounded text-emerald-900">
                    <span className="block text-[10px]">বর্তমানে লভ্য কপি (স্টকে অবশিষ্ট)</span>
                    <span className="font-black text-sm font-mono">{totalAvailableCount} টি</span>
                  </div>
                </div>

                {/* মাস্টার টেবিল */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse border border-slate-400">
                    <thead>
                      <tr className="bg-slate-200 text-slate-900 font-black border-b border-slate-400 text-[11px]">
                        <th className="p-2 border border-slate-400 text-center w-10">ক্র.</th>
                        <th className="p-2 border border-slate-400 font-mono">আইডি নং</th>
                        <th className="p-2 border border-slate-400">বইয়ের পুরো শিরোনাম</th>
                        <th className="p-2 border border-slate-400">লেখক ও সংস্করণ</th>
                        <th className="p-2 border border-slate-400">বিষয় / বিভাগ</th>
                        <th className="p-2 border border-slate-400 font-mono">ISBN / কোড</th>
                        <th className="p-2 border border-slate-400">সেলফ লোকেশন</th>
                        <th className="p-2 border border-slate-400 text-center">মোট কপি</th>
                        <th className="p-2 border border-slate-400 text-center">ইস্যুকৃত</th>
                        <th className="p-2 border border-slate-400 text-center">অবশিষ্ট</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-300 text-[11px]">
                      {booksList.map((b, i) => {
                        const issued = Math.max(0, b.copiesTotal - b.copiesAvailable);
                        return (
                          <tr key={b.id} className="hover:bg-slate-50">
                            <td className="p-2 border border-slate-300 text-center font-mono font-bold text-slate-600">
                              {i + 1}
                            </td>
                            <td className="p-2 border border-slate-300 font-mono font-bold text-slate-900 whitespace-nowrap">
                              {b.bookId || b.accessionNo || b.id}
                            </td>
                            <td className="p-2 border border-slate-300 font-bold text-slate-900">
                              {b.title}
                            </td>
                            <td className="p-2 border border-slate-300 text-slate-700">
                              <div>{b.author}</div>
                              {b.edition && <div className="text-[10px] text-slate-500 font-mono">{b.edition}</div>}
                            </td>
                            <td className="p-2 border border-slate-300 text-slate-700 whitespace-nowrap">
                              {b.genre}
                            </td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-700 whitespace-nowrap">
                              {b.isbn}
                            </td>
                            <td className="p-2 border border-slate-300 text-slate-700 whitespace-nowrap">
                              {b.locationRack}
                            </td>
                            <td className="p-2 border border-slate-300 text-center font-mono font-bold text-slate-900">
                              {b.copiesTotal}
                            </td>
                            <td className="p-2 border border-slate-300 text-center font-mono font-bold text-amber-800">
                              {issued}
                            </td>
                            <td className="p-2 border border-slate-300 text-center font-mono font-bold text-emerald-800">
                              {b.copiesAvailable}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-100 font-black border-t-2 border-slate-400 text-[11px]">
                        <td colSpan={7} className="p-2 border border-slate-400 text-right pr-4">
                          সর্বমোট যোগফল (TOTAL):
                        </td>
                        <td className="p-2 border border-slate-400 text-center font-mono">
                          {totalCopiesCount}
                        </td>
                        <td className="p-2 border border-slate-400 text-center font-mono text-amber-800">
                          {totalIssuedCount}
                        </td>
                        <td className="p-2 border border-slate-400 text-center font-mono text-emerald-800">
                          {totalAvailableCount}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* প্রাতিষ্ঠানিক অনুমোদন ও স্বাক্ষর */}
                <div className="pt-8 grid grid-cols-3 gap-6 text-center text-xs">
                  <div className="space-y-1">
                    <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-800">
                      প্রস্তুতকারক (লাইব্রেরিয়ান)
                    </div>
                    <div className="text-[10px] text-slate-500">কেন্দ্রীয় গ্রন্থাগার শাখা</div>
                  </div>
                  <div className="space-y-1">
                    <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-800">
                      নিরীক্ষক (হিসাব ও প্রশাসন)
                    </div>
                    <div className="text-[10px] text-slate-500">বিআইএমডিটি একাডেমি</div>
                  </div>
                  <div className="space-y-1">
                    <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-800">
                      অধ্যক্ষ / পরিচালক
                    </div>
                    <div className="text-[10px] text-slate-500">ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
           শিক্ষার্থী বই ইস্যু ও জমার রশিদ / স্লিপ (STUDENT ISSUE SLIP RECEIPT)
      ========================================================================= */}
      {printIssueSlipRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 my-6 max-h-[90vh] flex flex-col">
            {/* স্ক্রিন টুলবার */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 rounded-xl">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    বই ইস্যু ও জমার রশিদ / স্লিপ
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    শিক্ষার্থী কপি ও অফিস রেকর্ড
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>রশিদ প্রিন্ট করুন</span>
                </button>
                <button
                  onClick={() => setPrintIssueSlipRecord(null)}
                  className="px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  ✕ বন্ধ করুন
                </button>
              </div>
            </div>

            {/* প্রিন্ট উপযোগী রশিদ স্লিপ */}
            <div className="overflow-y-auto pr-1">
              <div className="print-area bg-white text-slate-900 p-6 sm:p-7 rounded-xl border-2 border-slate-800 shadow-xs space-y-4">
                {/* হেডার */}
                <div className="text-center space-y-1 pb-3 border-b-2 border-slate-800">
                  <div className="inline-block px-3 py-0.5 text-[10px] font-black uppercase tracking-wider bg-indigo-900 text-white rounded">
                    CENTRAL LIBRARY ISSUE RECEIPT
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-950">
                    {INSTITUTE_CONFIG.name}
                  </h2>
                  <div className="text-xs font-bold text-slate-700">
                    {INSTITUTE_CONFIG.nameEn}
                  </div>
                  <p className="text-[11px] text-slate-600">
                    {INSTITUTE_CONFIG.address.fullAddress} | হেল্পলাইন: {INSTITUTE_CONFIG.contacts.helpline}
                  </p>
                  <div className="pt-1">
                    <span className="px-3 py-1 bg-slate-100 border border-slate-300 rounded font-black text-xs text-slate-900">
                      বই ইস্যু ও জমার অফিসিয়াল রশিদ / স্লিপ
                    </span>
                  </div>
                </div>

                {/* রশিদ মেটাডাটা */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px]">রশিদ / ইস্যু নং:</span>
                    <span className="font-mono font-black text-indigo-700">{printIssueSlipRecord.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">ইস্যুর তারিখ:</span>
                    <span className="font-mono font-bold">{printIssueSlipRecord.issueDate.split('-').reverse().join('-')}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">ফেরতের শেষ মেয়াদ:</span>
                    <span className="font-mono font-black text-rose-700">{printIssueSlipRecord.dueDate.split('-').reverse().join('-')}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">বর্তমান স্ট্যাটাস:</span>
                    <span className={`font-bold ${printIssueSlipRecord.status === 'Active' ? 'text-amber-800' : 'text-emerald-800'}`}>
                      {printIssueSlipRecord.status === 'Active' ? 'চলমান ইস্যু' : `ফেরত সম্পন্ন (${printIssueSlipRecord.returnDate ? printIssueSlipRecord.returnDate.split('-').reverse().join('-') : ''})`}
                    </span>
                  </div>
                </div>

                {/* দুই বক্স: শিক্ষার্থী ও বই বিবরণ */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {/* শিক্ষার্থী বক্স */}
                  <div className="p-3 bg-slate-50/80 border border-slate-300 rounded-lg space-y-1.5">
                    <div className="font-black text-slate-900 border-b border-slate-200 pb-1 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                      <span>১. শিক্ষার্থী তথ্য (Borrower Details)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">নাম:</span>
                      <span className="font-bold text-slate-900">{printIssueSlipRecord.borrowerName}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500 font-sans">আইডি:</span>
                      <span className="font-black text-indigo-700">{printIssueSlipRecord.borrowerId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">বিভাগ / টেকনোলজি:</span>
                      <span className="font-semibold text-slate-900">{printIssueSlipRecord.department}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">সেমিস্টার:</span>
                      <span className="font-semibold text-slate-900">{printIssueSlipRecord.semester}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500 font-sans">মোবাইল নম্বর:</span>
                      <span className="font-bold text-slate-900">{printIssueSlipRecord.phone}</span>
                    </div>
                  </div>

                  {/* বই বক্স */}
                  <div className="p-3 bg-slate-50/80 border border-slate-300 rounded-lg space-y-1.5">
                    <div className="font-black text-slate-900 border-b border-slate-200 pb-1 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                      <span>২. বইয়ের বিবরণ (Book Details)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">বইয়ের পূর্ণ শিরোনাম:</span>
                      <span className="font-black text-slate-950 line-clamp-2">{printIssueSlipRecord.bookTitle}</span>
                    </div>
                    <div className="flex justify-between font-mono pt-1">
                      <span className="text-slate-500 font-sans">বইয়ের আইডি / Accession:</span>
                      <span className="font-black text-indigo-700">{printIssueSlipRecord.accessionNo || printIssueSlipRecord.bookId}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500 font-sans">কপির সংখ্যা:</span>
                      <span className="font-bold text-slate-900">{printIssueSlipRecord.quantity || 1} টি কপি</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">অনুমোদিত মেয়াদ:</span>
                      <span className="font-semibold text-slate-900">১৫ দিন (নবায়নযোগ্য)</span>
                    </div>
                  </div>
                </div>

                {/* নিয়মাবলী */}
                <div className="p-3 bg-slate-50 border border-slate-300 rounded-lg text-[10.5px] text-slate-700 space-y-1 leading-relaxed">
                  <div className="font-black text-slate-900 text-xs">বিশেষ নির্দেশনাবলী ও শর্তসমূহ:</div>
                  <div>১. বইয়ের কোনো পৃষ্ঠায় দাগ দেওয়া, ছেঁড়া বা ক্ষতিসাধন করা সম্পূর্ণ নিষিদ্ধ।</div>
                  <div>২. নির্ধারিত শেষ তারিখের ({printIssueSlipRecord.dueDate.split('-').reverse().join('-')}) মধ্যে লাইব্রেরীতে বইটি জমা প্রদান করতে হবে।</div>
                  <div>৩. মেয়াদোত্তীর্ণের ক্ষেত্রে প্রতিষ্ঠান নির্ধারিত হারে দৈনিক বিলম্ব জরিমানা কার্যকর হবে।</div>
                  <div>৪. বই হারিয়ে গেলে বা নষ্ট হলে সমমূল্যের নতুন কপি অথবা মূল্যের দ্বিগুণ ক্ষতিপূরণ দিতে হবে।</div>
                </div>

                {/* স্বাক্ষর সেকশন */}
                <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs">
                  <div className="space-y-1">
                    <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-800">
                      শিক্ষার্থীর স্বাক্ষর ও তারিখ
                    </div>
                    <div className="text-[10px] text-slate-500">গ্রাহক শিক্ষার্থী</div>
                  </div>
                  <div className="space-y-1">
                    <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-800">
                      লাইব্রেরী ইন-চার্জের স্বাক্ষর ও সিল
                    </div>
                    <div className="text-[10px] text-slate-500">সেন্ট্রাল লাইব্রেরী, বিআইএমডিটি</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
           ইস্যু ও ফেরত রেজিস্টার সম্পূর্ণ প্রিন্ট প্রিভিউ (ISSUE REGISTER LOG PRINT)
      ========================================================================= */}
      {isPrintIssueLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-5xl w-full p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 my-6 max-h-[90vh] flex flex-col">
            {/* স্ক্রিন টুলবার */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 rounded-xl">
                  <Printer className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    ইস্যু ও ফেরত রেজিস্টার লগ প্রিন্ট প্রিভিউ (A4)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    শিক্ষার্থী বই ধার ও ফেরত সম্পর্কিত পূর্ণাঙ্গ অফিসিয়াল রেজিস্টার
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>রেজিস্টার প্রিন্ট করুন</span>
                </button>
                <button
                  onClick={() => setIsPrintIssueLogOpen(false)}
                  className="px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  ✕ বন্ধ করুন
                </button>
              </div>
            </div>

            {/* প্রিন্ট উপযোগী শিট */}
            <div className="overflow-y-auto pr-1">
              <div className="print-area bg-white text-slate-900 p-6 sm:p-8 rounded-xl border border-slate-300 shadow-xs space-y-5">
                {/* প্রাতিষ্ঠানিক হেডার */}
                <div className="text-center space-y-1 pb-3 border-b-2 border-slate-900">
                  <div className="inline-block px-3 py-0.5 text-[11px] font-black uppercase tracking-wider bg-slate-900 text-white rounded">
                    BIMDT CENTRAL LIBRARY
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                    {INSTITUTE_CONFIG.name}
                  </h2>
                  <div className="text-xs font-bold text-slate-700">
                    {INSTITUTE_CONFIG.nameEn}
                  </div>
                  <p className="text-[11px] text-slate-600">
                    {INSTITUTE_CONFIG.address.fullAddress} | হেল্পলাইন: {INSTITUTE_CONFIG.contacts.helpline}
                  </p>
                </div>

                {/* মেমো ব্যানার */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-slate-100 p-3 rounded-lg border border-slate-300 text-xs">
                  <div>
                    <span className="font-bold text-slate-700">বিষয়: </span>
                    <span className="font-black text-slate-950">শিক্ষার্থী বই ইস্যু ও ফেরত রেজিস্টার মাস্টার লগ প্রতিবেদন</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-600">
                    প্রিন্ট তারিখ: {getPrintCurrentTime()}
                  </div>
                </div>

                {/* স্ট্যাটাস সামারি */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 bg-slate-50 border border-slate-300 rounded">
                    <span className="text-slate-500 block text-[10px]">মোট রেজিস্টার রেকর্ড</span>
                    <span className="font-black text-sm font-mono">{issueRecords.length} টি</span>
                  </div>
                  <div className="p-2 bg-amber-50 border border-amber-300 rounded text-amber-900">
                    <span className="block text-[10px]">চলমান ইস্যু (অফেরত)</span>
                    <span className="font-black text-sm font-mono">{activeIssuesCount} টি</span>
                  </div>
                  <div className="p-2 bg-emerald-50 border border-emerald-300 rounded text-emerald-900">
                    <span className="block text-[10px]">ফেরত সম্পন্ন</span>
                    <span className="font-black text-sm font-mono">{returnedIssuesCount} টি</span>
                  </div>
                </div>

                {/* রেজিস্টার টেবিল */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse border border-slate-400">
                    <thead>
                      <tr className="bg-slate-200 text-slate-900 font-black border-b border-slate-400 text-[11px]">
                        <th className="p-2 border border-slate-400 text-center w-10">ক্র.</th>
                        <th className="p-2 border border-slate-400 font-mono">ইস্যু কোড</th>
                        <th className="p-2 border border-slate-400">শিক্ষার্থী আইডি ও নাম</th>
                        <th className="p-2 border border-slate-400">বিভাগ ও সেমিস্টার</th>
                        <th className="p-2 border border-slate-400 font-mono">মোবাইল</th>
                        <th className="p-2 border border-slate-400">বইয়ের শিরোনাম ও আইডি</th>
                        <th className="p-2 border border-slate-400 font-mono">ইস্যুর তারিখ</th>
                        <th className="p-2 border border-slate-400 font-mono">ফেরতের মেয়াদ</th>
                        <th className="p-2 border border-slate-400 text-center">স্ট্যাটাস</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-300 text-[11px]">
                      {issueRecords.map((r, i) => {
                        const isOverdue = r.status === 'Active' && new Date(r.dueDate) < new Date();
                        return (
                          <tr key={r.id} className="hover:bg-slate-50">
                            <td className="p-2 border border-slate-300 text-center font-mono font-bold text-slate-600">
                              {i + 1}
                            </td>
                            <td className="p-2 border border-slate-300 font-mono font-bold text-slate-900 whitespace-nowrap">
                              {r.id}
                            </td>
                            <td className="p-2 border border-slate-300">
                              <div className="font-bold text-slate-900">{r.borrowerName}</div>
                              <div className="font-mono text-[10px] text-indigo-700">{r.borrowerId}</div>
                            </td>
                            <td className="p-2 border border-slate-300 text-slate-700">
                              <div>{r.department}</div>
                              <div className="text-[10px] text-slate-500">{r.semester}</div>
                            </td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-700 whitespace-nowrap">
                              {r.phone}
                            </td>
                            <td className="p-2 border border-slate-300">
                              <div className="font-bold text-slate-900">{r.bookTitle}</div>
                              <div className="font-mono text-[10px] text-indigo-700">
                                আইডি: {r.accessionNo || r.bookId}
                              </div>
                            </td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-700 whitespace-nowrap">
                              {r.issueDate.split('-').reverse().join('-')}
                            </td>
                            <td className="p-2 border border-slate-300 font-mono whitespace-nowrap">
                              <span className={isOverdue ? 'font-bold text-rose-700' : 'text-slate-700'}>
                                {r.dueDate.split('-').reverse().join('-')}
                              </span>
                            </td>
                            <td className="p-2 border border-slate-300 text-center whitespace-nowrap">
                              {r.status === 'Active' ? (
                                <span className="font-bold text-amber-800">
                                  {isOverdue ? 'মেয়াদোত্তীর্ণ (অফেরত)' : 'চলমান ইস্যু'}
                                </span>
                              ) : (
                                <span className="font-bold text-emerald-800">
                                  ফেরত ({r.returnDate ? r.returnDate.split('-').reverse().join('-') : 'সম্পন্ন'})
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* স্বাক্ষর শাখা */}
                <div className="pt-8 grid grid-cols-3 gap-6 text-center text-xs">
                  <div className="space-y-1">
                    <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-800">
                      প্রস্তুতকারক (লাইব্রেরিয়ান)
                    </div>
                    <div className="text-[10px] text-slate-500">কেন্দ্রীয় গ্রন্থাগার শাখা</div>
                  </div>
                  <div className="space-y-1">
                    <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-800">
                      বিভাগীয় প্রধান / সমন্বয়ক
                    </div>
                    <div className="text-[10px] text-slate-500">মেডিকেল টেকনোলজি বিভাগ</div>
                  </div>
                  <div className="space-y-1">
                    <div className="border-t border-slate-400 pt-1.5 font-bold text-slate-800">
                      অধ্যক্ষ / পরিচালক
                    </div>
                    <div className="text-[10px] text-slate-500">ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
           বারকোড প্রিন্ট প্রিভিউ মডাল
      ========================================================================= */}
      {barcodePrintBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-center">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-black text-slate-900 dark:text-white">
                বারকোড ও ক্যাটালগ বুক স্টিকার
              </span>
              <button
                onClick={() => setBarcodePrintBook(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="print-area p-4 bg-white border border-slate-300 rounded-xl space-y-2 text-slate-900 shadow-inner">
              <div className="text-[11px] font-bold text-slate-600 uppercase">
                {INSTITUTE_CONFIG.shortName} Central Library
              </div>
              <div className="text-xs font-black line-clamp-2">{barcodePrintBook.title}</div>
              <div className="py-2 flex flex-col items-center justify-center">
                <Barcode className="w-40 h-14 text-slate-900" />
                <span className="font-mono font-bold text-xs tracking-wider">
                  {barcodePrintBook.bookId || barcodePrintBook.isbn}
                </span>
              </div>
              <div className="text-[10px] text-slate-600 font-mono">
                {barcodePrintBook.locationRack} | কপি: {barcodePrintBook.copiesTotal}
              </div>
              <div className="text-[9px] text-slate-400">
                লেখক: {barcodePrintBook.author}
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => {
                  window.print();
                  setBarcodePrintBook(null);
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>প্রিন্ট করুন</span>
              </button>
              <button
                onClick={() => setBarcodePrintBook(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ইউনিভার্সাল ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল (Capture 27_4) */}
      <ModuleRecycleBinModal
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        moduleKey="library"
        moduleTitle="লাইব্রেরী ও ক্যাটালগ ব্যবস্থাপনা"
        onRestore={handleRestoreBook}
      />
    </div>
  );
};

export const LibraryCatalogView = LibraryManagement;
export default LibraryManagement;
