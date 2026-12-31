import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { verifyAdminPassword } from "../../utils/adminAuth";
import {
  Wallet,
  History,
  Plus,
  Trash2,
  Edit,
  Save,
  Printer,
  X,
  CreditCard,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  Filter,
  Layers,
  FileDown,
  Search,
  FileText,
  RotateCcw,
  Receipt,
  Building2,
  Sparkles,
  RefreshCw,
  Lock,
  AlertTriangle,
  Check
} from "lucide-react";
import { loadAllRegisteredPersons, RegisteredPerson } from "./IntegratedAccountsExpenseModule";
import {
  generateExpenseVouchersPdfBlob,
  downloadPdfBlob
} from "../../utils/canvasPdfGenerator";
import { useApp } from "../../context/AppContext";
import {
  loadExpenseTrash,
  filterOutDeletedExpenseVouchers,
  syncActiveExpenseKeys,
  dispatchExpenseAuditSync,
  softDeleteExpenseVoucher,
  restoreExpenseVoucher,
  permanentlyDeleteExpenseVoucher
} from "../../utils/expenseTrashSync";
import {
  ExpensePasswordConfirmModal,
  ExpenseTrashFolderModal
} from "../common/ExpenseTrashModals";

// প্রমিত ব্যয়ের খাতের তালিকা (ডিফল্ট সাজেশনের জন্য)
const DEFAULT_EXPENSE_CATEGORIES = [
  "শিক্ষক ও স্টাফ বেতন",
  "অফিস স্টেশনারি ও কাগজ",
  "ল্যাব যন্ত্রপাতি ও মেরামত",
  "আপ্যায়ন খরচ",
  "বিদ্যুৎ ও ইউটিলিটি বিল",
  "ভাড়া ও কর",
  "বিজ্ঞাপন ও প্রচার",
  "ইন্টারনেট ও সফটওয়্যার খরচ",
  "লাইব্রেরি বই ও জার্নাল ক্রয়",
  "পরিচ্ছন্নতা ও রক্ষণাবেক্ষণ",
  "আইসিটি ও কম্পিউটার মেরামত",
  "বিবিধ প্রাতিষ্ঠানিক ব্যয়"
];

export interface ExpenseItemRow {
  id: number | string;
  category: string;
  description: string;
  amount: number;
}

export interface ExpenseVoucher {
  id?: string | number;
  voucherNo: string;
  memoNo?: string;
  billNo?: string;
  personId?: string;
  empId?: string;
  personName?: string;
  spentBy?: string;
  designation?: string;
  paymentMethod: string;
  date: string;
  time: string;
  generalNote?: string;
  note?: string;
  sector?: string;
  items: ExpenseItemRow[];
  totalAmount: number;
}

export interface NormalizedExpenseItem {
  key: string;
  voucherId: string | number;
  voucherNo: string;
  billNo: string;
  date: string;
  personName: string;
  designation: string;
  empId: string;
  sectorName: string;
  amount: number;
  description: string;
  paymentMethod: string;
}

export default function ExpenseManagementModule() {
  const {
    expenseVouchers: liftedExpenseVouchers,
    setExpenseVouchers: setLiftedExpenseVouchers,
    teachersList: liftedTeachers,
    staffList: liftedStaff
  } = useApp();
  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // প্রাতিষ্ঠানিক তথ্য
  const institution = {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
    nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
    emailWebsite: "info.bimdt@gmail.com | www.bimdt.edu.bd"
  };

  // শিক্ষক ও স্টাফ ডাটাবেজ
  const [registeredPersons, setRegisteredPersons] = useState<RegisteredPerson[]>(() => {
    try {
      const list = loadAllRegisteredPersons();
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handleStorageUpdate = () => {
      try {
        const list = loadAllRegisteredPersons();
        setRegisteredPersons(Array.isArray(list) ? list : []);
      } catch {}
    };
    window.addEventListener("storage", handleStorageUpdate);
    return () => window.removeEventListener("storage", handleStorageUpdate);
  }, []);

  // ১. ভাউচার সাধারণ তথ্য স্টেট
  const [editingVoucherId, setEditingVoucherId] = useState<string | null>(null);
  const [voucherNo, setVoucherNo] = useState(`EXP-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [memoNo, setMemoNo] = useState("");
  const [personId, setPersonId] = useState("");
  const [personName, setPersonName] = useState("");
  const [designation, setDesignation] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("ক্যাশ (নগদ)");
  const [expenseDate, setExpenseDate] = useState("2026-09-20");
  const [expenseTime, setExpenseTime] = useState("11:30 AM");
  const [generalNote, setGeneralNote] = useState("");

  // ২. ব্যয়ের খাতের তালিকা (সারি)
  const [expenseRows, setExpenseRows] = useState<ExpenseItemRow[]>([
    { id: 1, category: "অফিস স্টেশনারি ও কাগজ", description: "", amount: 0 }
  ]);

  // ৩. সর্বশেষ ব্যয়ের ভাউচারসমূহ স্টেট (AppContext ও Global Persistence-এ লিফটেড)
  const expenseVouchers: ExpenseVoucher[] = useMemo(() => {
    return (liftedExpenseVouchers || []).filter(Boolean).map((v: any, idx: number) => {
      const rawItems = Array.isArray(v?.items) && v.items.length > 0
        ? (v.items || []).filter(Boolean).map((it: any, itIdx: number) => ({
            id: it?.id || itIdx + 1,
            category: it?.category || it?.sectorName || it?.categoryName || "সাধারণ খরচ",
            description: it?.description || it?.note || "",
            amount: Number(it?.amount || 0)
          }))
        : Array.isArray(v?.sectors) && v.sectors.length > 0
        ? (v.sectors || []).filter(Boolean).map((s: any, sIdx: number) => ({
            id: s?.id || sIdx + 1,
            category: s?.sectorName || s?.category || s?.sector || "সাধারণ খরচ",
            description: s?.description || s?.note || "",
            amount: Number(s?.amount || 0)
          }))
        : [
            {
              id: 1,
              category: v?.sector || v?.sectorName || v?.category || "সাধারণ খরচ",
              description: v?.description || v?.note || "",
              amount: Number(v?.amount || v?.totalAmount || 0)
            }
          ];

      return {
        ...v,
        id: v?.id || `EXP-${idx + 1}`,
        voucherNo: v?.voucherNo || v?.voucher_no || `EXP-2026-${100 + idx}`,
        memoNo: v?.memoNo || v?.billNo || "",
        billNo: v?.billNo || v?.memoNo || "",
        personId: v?.personId || v?.empId || "",
        empId: v?.empId || v?.personId || "",
        personName: v?.personName || v?.spentBy || "কর্মকর্তা / কর্মী",
        spentBy: v?.spentBy || v?.personName || "কর্মকর্তা / কর্মী",
        designation: v?.designation || "অফিস স্টাফ",
        paymentMethod: v?.paymentMethod || "ক্যাশ (নগদ)",
        date: v?.date || v?.expenseDate || "2026-09-20",
        time: v?.time || v?.expenseTime || "11:30 AM",
        generalNote: v?.generalNote || v?.note || "",
        note: v?.note || v?.generalNote || "",
        sector: v?.sector || (rawItems[0] && rawItems[0].category) || "সাধারণ খরচ",
        items: rawItems,
        totalAmount: Number(v?.totalAmount || v?.amount || 0)
      };
    });
  }, [liftedExpenseVouchers]);
  const setExpenseVouchers = setLiftedExpenseVouchers as React.Dispatch<React.SetStateAction<ExpenseVoucher[]>>;

  // খরচকারীর আইডি নং অনুযায়ী নাম ও পদবী অটো-ফিল হওয়া
  const handlePersonIdChange = (idVal: string) => {
    setPersonId(idVal);
    const q = idVal.trim().toUpperCase();
    if (!q) {
      setPersonName("");
      setDesignation("");
      return;
    }

    const list = registeredPersons || [];
    const found = list.find(
      (p) =>
        (p?.id && p.id.toUpperCase() === q) ||
        (p?.id && q.startsWith(p.id.toUpperCase())) ||
        (p?.name && p.name.toLowerCase() === idVal.trim().toLowerCase())
    );

    if (found) {
      setPersonName(found.name || "");
      setDesignation(found.designation || "");
      return;
    }

    // লিফটেড গ্লোবাল স্টেট ও লোকাল স্টোরেজ থেকে স্টাফ ও শিক্ষক ডাটা খোঁজা
    let foundStorage: any = null;
    try {
      const teachers = Array.isArray(liftedTeachers) && liftedTeachers.length > 0
        ? liftedTeachers
        : JSON.parse(localStorage.getItem("bimdt_teachers_list") || "[]");
      const staff = Array.isArray(liftedStaff) && liftedStaff.length > 0
        ? liftedStaff
        : JSON.parse(localStorage.getItem("bimdt_staff_list") || "[]");
      const combined = [...teachers, ...staff];
      foundStorage = combined.find((p: any) => (p?.id || p?.teacherId || p?.employeeId || "").toUpperCase() === q);
    } catch {}

    if (foundStorage) {
      setPersonName(foundStorage.nameBangla || foundStorage.name || "");
      setDesignation(foundStorage.designation || "");
    } else {
      const mockDatabase: { [key: string]: { name: string; desig: string } } = {
        "EMP-101": { name: "ফারহানা সুলতানা", desig: "অ্যাকাউন্টিং অফিসার" },
        "EMP-102": { name: "মো: আরিফুল ইসলাম", desig: "অফিস সহকারী" },
        "EMP-103": { name: "ইঞ্জি. মো: কামরুল হাসান", desig: "ল্যাব ইনস্ট্রাক্টর" },
        "TCH-2026-01": { name: "ইঞ্জি. মো: তানভীর আহমেদ", desig: "বিভাগীয় প্রধান" },
        "TCH-2026-02": { name: "মোছা: নাজমুন নাহার", desig: "প্রভাষক" }
      };
      if (mockDatabase[q]) {
        setPersonName(mockDatabase[q].name);
        setDesignation(mockDatabase[q].desig);
      }
    }
  };

  // নতুন ব্যয়ের খাত যোগ করা
  const handleAddRow = () => {
    setExpenseRows([
      ...expenseRows,
      { id: Date.now(), category: "", description: "", amount: 0 }
    ]);
  };

  // ব্যয়ের খাত মুছে ফেলা
  const handleRemoveRow = (id: number | string) => {
    if (expenseRows.length > 1) {
      setExpenseRows(expenseRows.filter((r) => r.id !== id));
    }
  };

  // খাতের মান পরিবর্তন
  const handleRowChange = (id: number | string, field: keyof ExpenseItemRow, val: any) => {
    setExpenseRows(
      expenseRows.map((r) =>
        r.id === id ? { ...r, [field]: field === "amount" ? (Number(val) || 0) : val } : r
      )
    );
  };

  // সর্বমোট খরচের পরিমাণ গণনা
  const totalAmount = useMemo(() => {
    return (expenseRows || []).reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);
  }, [expenseRows]);

  // ডেবিট ভাউচার প্রিন্ট ইঞ্জিন
  const printDebitVoucher = (voucher: ExpenseVoucher) => {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("ব্রাউজারের পপ-আপ ব্লক করা! দয়া করে পপ-আপ অ্যালাউ করুন।");
      return;
    }

    const safeItems = Array.isArray(voucher?.items) && voucher.items.length > 0
      ? voucher.items
      : [{ id: 1, category: voucher?.sector || "সাধারণ খরচ", description: voucher?.generalNote || "", amount: Number(voucher?.totalAmount || 0) }];

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>ডেবিট ভাউচার - ${voucher?.voucherNo || "EXP"}</title>
        <style>
          @page { size: A5 landscape; margin: 8mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', 'Nikosh', sans-serif; color: #0f172a; margin: 0; padding: 10px; font-size: 10pt; line-height: 1.35; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 4px; margin-bottom: 8px; }
          .header h2 { margin: 0; color: #047857; font-size: 15pt; }
          .header p { margin: 2px 0; font-size: 9pt; color: #475569; }
          .voucher-title { text-align: center; margin: 6px 0 10px 0; }
          .voucher-title span { background: #047857; color: #fff; padding: 4px 18px; border-radius: 6px; font-weight: bold; font-size: 11pt; }
          .meta-grid { width: 100%; border-collapse: collapse; margin-bottom: 8px; font-size: 9.5pt; }
          .meta-grid td { padding: 3px 4px; }
          table.data-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 9.5pt; }
          table.data-table th, table.data-table td { border: 1px solid #475569; padding: 5px 8px; text-align: left; }
          table.data-table th { background: #f1f5f9; font-weight: bold; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .total-box { margin-top: 10px; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 6px 10px; border-radius: 6px; font-weight: bold; display: flex; justify-content: space-between; }
          .signs { margin-top: 45px; display: flex; justify-content: space-between; text-align: center; font-size: 9pt; }
          .sign-line { border-top: 1px dashed #475569; width: 130px; padding-top: 4px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>${institution.nameBn}</h2>
          <p>${institution.address}</p>
        </div>

        <div class="voucher-title">
          <span>অফিশিয়াল ডেবিট ভাউচার (ব্যয় রসিদ)</span>
        </div>

        <table class="meta-grid">
          <tr>
            <td><strong>ভাউচার নং:</strong> <span style="font-family: monospace; color:#047857;">${voucher?.voucherNo}</span></td>
            <td class="text-right"><strong>তারিখ:</strong> ${voucher?.date} | ${voucher?.time}</td>
          </tr>
          <tr>
            <td><strong>বিল / মেমো নং:</strong> ${voucher?.memoNo || voucher?.billNo || "N/A"}</td>
            <td class="text-right"><strong>পেমেন্ট মাধ্যম:</strong> ${voucher?.paymentMethod}</td>
          </tr>
          <tr>
            <td><strong>খরচকারী:</strong> ${voucher?.personName || voucher?.spentBy}</td>
            <td class="text-right"><strong>পদবী / আইডি:</strong> ${voucher?.designation} (${voucher?.personId || voucher?.empId || "N/A"})</td>
          </tr>
        </table>

        <table class="data-table">
          <thead>
            <tr>
              <th class="text-center" style="width: 35px;">ক্র.</th>
              <th>ব্যয়ের খাত (Category)</th>
              <th>সুনির্দিষ্ট কাজের বিবরণ (Specification)</th>
              <th class="text-right" style="width: 100px;">টাকা (৳)</th>
            </tr>
          </thead>
          <tbody>
            ${safeItems.map((item, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td><strong>${item?.category || "ব্যয়ের খাত"}</strong></td>
                <td>${item?.description || "-"}</td>
                <td class="text-right font-mono font-bold">৳${Number(item?.amount || 0).toLocaleString()}</td>
              </tr>
            `).join("")}
          </tbody>
          <tfoot>
            <tr style="background:#f8fafc; font-weight:bold;">
              <td colspan="3" class="text-right">সর্বমোট ব্যয়ের পরিমাণ:</td>
              <td class="text-right font-mono" style="color:#047857;">৳${Number(voucher?.totalAmount || 0).toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>

        ${voucher?.generalNote || voucher?.note ? `
          <div style="margin-top: 6px; font-size: 8.5pt; color: #475569;">
            <strong>নোট / মন্তব্য:</strong> ${voucher?.generalNote || voucher?.note}
          </div>
        ` : ""}

        <div class="signs">
          <div><div class="sign-line">খরচকারীর স্বাক্ষর</div></div>
          <div><div class="sign-line">হিসাবরক্ষক</div></div>
          <div><div class="sign-line">অধ্যক্ষ / পরিচালক</div></div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 300);
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  // ভাউচার এডিট হ্যান্ডলার (তালিকায় এডিট বাটনে ক্লিক করলে ফর্মে লোড)
  const handleEditVoucher = (voucher: ExpenseVoucher) => {
    const editId = voucher.id || voucher.voucherNo;
    setEditingVoucherId(editId);
    setVoucherNo(voucher.voucherNo);
    setMemoNo(voucher.memoNo || voucher.billNo || "");
    setPersonId(voucher.personId || voucher.empId || "");
    setPersonName(voucher.personName || voucher.spentBy || "");
    setDesignation(voucher.designation || "");
    setPaymentMethod(voucher.paymentMethod || "ক্যাশ (নগদ)");
    setExpenseDate(voucher.date || "2026-09-20");
    setExpenseTime(voucher.time || "11:30 AM");
    setGeneralNote(voucher.generalNote || voucher.note || "");

    const rows: ExpenseItemRow[] = Array.isArray(voucher.items) && voucher.items.length > 0
      ? voucher.items.map((it: any, idx: number) => ({
          id: it.id || idx + 1,
          category: it.category || it.sectorName || it.categoryName || "সাধারণ খরচ",
          description: it.description || it.note || "",
          amount: Number(it.amount || 0)
        }))
      : [
          {
            id: 1,
            category: voucher.sector || "সাধারণ খরচ",
            description: voucher.generalNote || voucher.note || "",
            amount: Number(voucher.totalAmount || 0)
          }
        ];
    setExpenseRows(rows);

    window.scrollTo({ top: 0, behavior: "smooth" });
    showNotify(`ভাউচার নং ${voucher.voucherNo} সংশোধনের জন্য ফর্মে লোড হয়েছে!`);
  };

  // এডিট মোড বাতিল হ্যান্ডলার
  const handleCancelEdit = () => {
    setEditingVoucherId(null);
    setVoucherNo(`EXP-2026-${Math.floor(100 + Math.random() * 900)}`);
    setMemoNo("");
    setPersonId("");
    setPersonName("");
    setDesignation("");
    setGeneralNote("");
    setExpenseRows([{ id: Date.now(), category: "অফিস স্টেশনারি ও কাগজ", description: "", amount: 0 }]);
    showNotify("ভাউচার সম্পাদনা বাতিল করা হয়েছে।");
  };

  // ভাউচার সংরক্ষণ ও আপডেট হ্যান্ডলার
  const handleSaveVoucher = (shouldPrint: boolean = false) => {
    if (!personName.trim() && !personId.trim()) {
      alert("অনুগ্রহ করে খরচকারীর নাম অথবা আইডি উল্লেখ করুন!");
      return;
    }
    if (totalAmount <= 0) {
      alert("অনুগ্রহ করে ব্যয়ের সঠিক পরিমাণ উল্লেখ করুন!");
      return;
    }

    const firstValidCategory = expenseRows.find((r) => r.category.trim())?.category || "সাধারণ খরচ";

    const voucherPayload: ExpenseVoucher = {
      id: editingVoucherId || Date.now().toString(),
      voucherNo: voucherNo,
      memoNo: memoNo,
      billNo: memoNo,
      personId: personId.trim() || "EMP-N/A",
      empId: personId.trim() || "EMP-N/A",
      personName: personName.trim() || "কর্মকর্তা / কর্মী",
      spentBy: personName.trim() || "কর্মকর্তা / কর্মী",
      designation: designation.trim() || "অফিস স্টাফ",
      paymentMethod: paymentMethod,
      date: expenseDate,
      time: expenseTime,
      totalAmount: totalAmount,
      sector: firstValidCategory,
      items: expenseRows.map((r) => ({
        id: r.id,
        category: r.category.trim() || "সাধারণ খরচ",
        description: r.description.trim(),
        amount: Number(r.amount) || 0
      })),
      generalNote: generalNote.trim(),
      note: generalNote.trim()
    };

    let updatedList: ExpenseVoucher[];
    if (editingVoucherId) {
      // ডুপ্লিকেট না তৈরি করে সংশ্লিষ্ট ভাউচারটি আপডেট করা
      updatedList = expenseVouchers.map((v) => {
        if (v.id === editingVoucherId || v.voucherNo === editingVoucherId) {
          return {
            ...v,
            ...voucherPayload,
            id: v.id || editingVoucherId
          };
        }
        return v;
      });
      setExpenseVouchers(updatedList);
      syncActiveExpenseKeys(updatedList);
      dispatchExpenseAuditSync();
      showNotify(`ভাউচার নং ${voucherPayload.voucherNo} সফলভাবে আপডেট ও সংরক্ষণ করা হয়েছে!`);
      setEditingVoucherId(null);
    } else {
      updatedList = [voucherPayload, ...expenseVouchers];
      setExpenseVouchers(updatedList);
      syncActiveExpenseKeys(updatedList);
      dispatchExpenseAuditSync();
      showNotify("ব্যয়ের ভাউচার সফলভাবে সেভ হয়েছে!");
    }

    if (shouldPrint) {
      printDebitVoucher(voucherPayload);
    }

    // রিসেট
    setVoucherNo(`EXP-2026-${Math.floor(100 + Math.random() * 900)}`);
    setMemoNo("");
    setPersonId("");
    setPersonName("");
    setDesignation("");
    setGeneralNote("");
    setExpenseRows([{ id: Date.now(), category: "অফিস স্টেশনারি ও কাগজ", description: "", amount: 0 }]);
  };

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) ও অ্যাডমিন পাসওয়ার্ড-সুরক্ষিত ডিলিট স্টেট (Capture 15)
  const [trashVouchers, setTrashVouchers] = useState<any[]>(() => loadExpenseTrash());
  const [isTrashModalOpen, setIsTrashModalOpen] = useState(false);
  const [passwordModalState, setPasswordModalState] = useState<{
    isOpen: boolean;
    mode: "delete" | "permanent_delete";
    voucher: any | null;
  }>({ isOpen: false, mode: "delete", voucher: null });

  useEffect(() => {
    const refreshTrash = () => setTrashVouchers(loadExpenseTrash());
    window.addEventListener("storage", refreshTrash);
    window.addEventListener("bimdt_expense_audit_sync", refreshTrash);
    return () => {
      window.removeEventListener("storage", refreshTrash);
      window.removeEventListener("bimdt_expense_audit_sync", refreshTrash);
    };
  }, []);

  const openSoftDeleteModal = (voucher: any) => {
    setPasswordModalState({ isOpen: true, mode: "delete", voucher });
  };

  const openPermanentDeleteModal = (voucher: any) => {
    setPasswordModalState({ isOpen: true, mode: "permanent_delete", voucher });
  };

  const handlePasswordVerifiedAction = (voucher: any) => {
    if (passwordModalState.mode === "delete") {
      const { activeList, trashList } = softDeleteExpenseVoucher(voucher, expenseVouchers);
      setExpenseVouchers(activeList as ExpenseVoucher[]);
      setTrashVouchers(trashList);
      showNotify(`ভাউচার নং ${voucher?.voucherNo || ""} ট্র্যাশ ফোল্ডারে (রিস্টোর বিন) স্থানান্তর করা হয়েছে!`);
    } else {
      const nextTrash = permanentlyDeleteExpenseVoucher(voucher);
      setTrashVouchers(nextTrash);
      showNotify(`ভাউচার নং ${voucher?.voucherNo || ""} স্থায়ীভাবে মুছে ফেলা হয়েছে!`);
    }
    setPasswordModalState({ isOpen: false, mode: "delete", voucher: null });
  };

  const handleRestoreFromTrash = (voucher: any) => {
    const { activeList, trashList } = restoreExpenseVoucher(voucher, expenseVouchers);
    setExpenseVouchers(activeList as ExpenseVoucher[]);
    setTrashVouchers(trashList);
    showNotify(`ভাউচার নং ${voucher?.voucherNo || ""} সফলভাবে রিস্টোর ও অডিট স্টেটমেন্টে সিঙ্ক করা হয়েছে!`);
  };

  // হিস্ট্রি থেকে ভাউচার ডিলিট (অ্যাডমিন পাসওয়ার্ড-সুরক্ষিত সফট ডিলিট)
  const handleDeleteExpenseByIndex = (targetIndex: number) => {
    const target = expenseVouchers[targetIndex];
    if (target) {
      openSoftDeleteModal(target);
    }
  };

  // =========================================================================
  // খাতভিত্তিক ব্যয়ের হিস্ট্রি ও অডিট মডাল স্টেট ও হ্যান্ডলার
  // =========================================================================
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [periodType, setPeriodType] = useState<"daily" | "monthly" | "yearly" | "range" | "all">("monthly");
  const [selectedDate, setSelectedDate] = useState("2026-09-20");
  const [selectedMonth, setSelectedMonth] = useState("2026-09");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [fromDate, setFromDate] = useState("2026-09-01");
  const [toDate, setToDate] = useState("2026-09-20");
  const [selectedSector, setSelectedSector] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // পাসওয়ার্ড-লকড "তথ্য মুছুন (লক রিসেট)" ও অডিট স্টেটমেন্ট ক্লিয়ার স্টেট (Capture 57_3 & 61)
  const [isSecurityResetModalOpen, setIsSecurityResetModalOpen] = useState(false);
  const [securityPin, setSecurityPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [isPinVerified, setIsPinVerified] = useState(false);
  const [showPinPassword, setShowPinPassword] = useState(false);

  // তাৎক্ষণিক "সার্চ মুছুন" কুইক অ্যাকশন হ্যান্ডলার (পাসওয়ার্ড ছাড়া সরাসরি কার্যকর)
  const handleQuickClearSearch = () => {
    setSearchQuery("");
    if (searchInputRef.current) {
      searchInputRef.current.value = "";
    }
  };

  // সিকিউরিটি রিসেট মডাল ওপেন
  const openSecurityResetModal = () => {
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
    setIsSecurityResetModalOpen(true);
  };

  // মাস্টার অ্যাডমিন পাসওয়ার্ড ভেরিফিকেশন (একক উৎস adminAuth.ts)
  const verifyAdminPin = (pin: string) => {
    return verifyAdminPassword(pin);
  };

  const handleVerifyPinOnly = (e?: React.FormEvent | React.MouseEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if (verifyAdminPin(securityPin)) {
      setIsPinVerified(true);
      setPinError("");
    } else {
      setPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
    }
  };

  // অপশন ক: সার্চ ও ফিল্টার ক্লিয়ার (Restore Audit View)
  const handleExecuteOptionA = () => {
    if (!isPinVerified && !verifyAdminPin(securityPin)) {
      setPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
      return;
    }
    setSearchQuery("");
    if (searchInputRef.current) searchInputRef.current.value = "";
    setSelectedSector("all");
    showNotify("সার্চ ও ব্যয়ের খাত ফিল্টার মুছে সম্পূর্ণ অডিট বিবরণী তালিকা পুনঃস্থাপন করা হয়েছে!");
    setIsSecurityResetModalOpen(false);
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
  };

  // অপশন খ: টেস্ট ভাউচার ও ব্যয় ডাটা মুছে ০ করুন (Capture 61 State)
  const handleExecuteOptionB = () => {
    if (!isPinVerified && !verifyAdminPin(securityPin)) {
      setPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
      return;
    }

    // ১. সার্চ ও ফিল্টার রিসেট
    setSearchQuery("");
    if (searchInputRef.current) searchInputRef.current.value = "";
    setSelectedSector("all");

    // ২. টেস্ট ভাউচার ও ব্যয়ের ডাটা লোকালস্টোরেজ থেকে মুছুন (Capture 61 স্টেট)
    try {
      localStorage.setItem("bimdt_expense_vouchers", "[]");
      localStorage.setItem("expense_records", "[]");
      localStorage.setItem("erp_expense_vouchers_list", "[]");
      localStorage.setItem("erp_integrated_expense_vouchers", "[]");
      localStorage.setItem("erp_expense_records", "[]");
      localStorage.setItem("debit_vouchers", "[]");
      localStorage.setItem("erp_modern_expense_db", "[]");
    } catch (e) {
      console.error("Storage error:", e);
    }

    // ৩. কম্পোনেন্ট স্টেট শূন্য করা
    setExpenseVouchers([]);

    // ৪. ইভেন্ট ব্রডকাস্ট করে সকল মডিউলে সিঙ্ক
    try {
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("bimdt_expenses_updated"));
      window.dispatchEvent(new Event("bimdt_vouchers_updated"));
      window.dispatchEvent(new Event("bimdt_db_purged"));
    } catch (e) {
      console.error("Dispatch error:", e);
    }

    showNotify("টেস্ট ব্যয় ভাউচার ও অডিট স্টেটমেন্ট সফলভাবে মুছে ০ (শূন্য) করা হয়েছে! (Capture 61)");
    setIsSecurityResetModalOpen(false);
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
  };

  // লোকাল স্টোরেজের সকল ডেটা থেকে নরমালাইজড লেনদেন সংকলন
  const allNormalizedExpenses = useMemo(() => {
    const rawList = [...expenseVouchers];
    const normalized: NormalizedExpenseItem[] = [];
    const seenKeys = new Set<string>();

    (rawList || []).filter(Boolean).forEach((item, vIdx) => {
      const vNo = item?.voucherNo || `EXP-${vIdx + 1}`;
      const bNo = item?.memoNo || item?.billNo || "N/A";
      const dt = item?.date || "2026-09-20";
      const pName = item?.personName || item?.spentBy || "সাধারণ কর্মী";
      const desig = item?.designation || "স্টাফ";
      const eId = item?.personId || item?.empId || "";
      const pMethod = item?.paymentMethod || "নগদ (ক্যাশ)";

      if (Array.isArray(item?.items) && item.items.length > 0) {
        item.items.forEach((sec: any, sIdx: number) => {
          const sName = (sec?.category || sec?.sectorName || sec?.categoryName || "সাধারণ খরচ").trim();
          const amt = Number(sec?.amount || 0);
          const desc = sec?.description || sec?.note || item?.generalNote || "";
          const uKey = `${vNo}_${dt}_${sName}_${amt}_${sIdx}`;
          if (!seenKeys.has(uKey)) {
            seenKeys.add(uKey);
            normalized.push({
              key: uKey,
              voucherId: item?.id || vNo,
              voucherNo: vNo,
              billNo: bNo,
              date: dt,
              personName: pName,
              designation: desig,
              empId: eId,
              sectorName: sName,
              amount: amt,
              description: desc,
              paymentMethod: pMethod
            });
          }
        });
      } else {
        const sName = (item?.sector || "সাধারণ খরচ").trim();
        const amt = Number(item?.totalAmount || 0);
        const desc = item?.generalNote || item?.note || "";
        const uKey = `${vNo}_${dt}_${sName}_${amt}`;
        if (!seenKeys.has(uKey)) {
          seenKeys.add(uKey);
          normalized.push({
            key: uKey,
            voucherId: item?.id || vNo,
            voucherNo: vNo,
            billNo: bNo,
            date: dt,
            personName: pName,
            designation: desig,
            empId: eId,
            sectorName: sName,
            amount: amt,
            description: desc,
            paymentMethod: pMethod
          });
        }
      }
    });

    return normalized;
  }, [expenseVouchers]);

  // ফিল্টার ড্রপডাউনের জন্য সকল অনন্য খাতের তালিকা
  const availableSectors = useMemo(() => {
    const sectorSet = new Set<string>();
    DEFAULT_EXPENSE_CATEGORIES.forEach((c) => sectorSet.add(c));
    allNormalizedExpenses.forEach((item) => {
      if (item?.sectorName) sectorSet.add(item.sectorName);
    });
    return Array.from(sectorSet).sort((a, b) => a.localeCompare(b, "bn"));
  }, [allNormalizedExpenses]);

  // ফিল্টার করা রেকর্ডসমূহ
  const filteredSectorExpenses = useMemo(() => {
    return (allNormalizedExpenses || []).filter((item) => {
      if (selectedSector !== "all" && item.sectorName !== selectedSector) {
        return false;
      }

      const itemDate = item.date || "";
      if (periodType === "daily") {
        if (itemDate !== selectedDate) return false;
      } else if (periodType === "monthly") {
        if (!itemDate.startsWith(selectedMonth)) return false;
      } else if (periodType === "yearly") {
        if (!itemDate.startsWith(selectedYear)) return false;
      } else if (periodType === "range") {
        if (fromDate && itemDate < fromDate) return false;
        if (toDate && itemDate > toDate) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          (item.voucherNo || "").toLowerCase().includes(q) ||
          (item.personName || "").toLowerCase().includes(q) ||
          (item.sectorName || "").toLowerCase().includes(q) ||
          (item.description || "").toLowerCase().includes(q) ||
          (item.billNo || "").toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [allNormalizedExpenses, selectedSector, periodType, selectedDate, selectedMonth, selectedYear, fromDate, toDate, searchQuery]);

  // হিস্ট্রি সামারি কার্ড মেট্রিক্স
  const historyTotalAmount = useMemo(() => {
    return (filteredSectorExpenses || []).reduce((sum, item) => sum + (Number(item?.amount) || 0), 0);
  }, [filteredSectorExpenses]);

  const historyVouchersCount = useMemo(() => {
    return new Set((filteredSectorExpenses || []).map((item) => item?.voucherNo || "")).size;
  }, [filteredSectorExpenses]);

  const historyActiveSectorsCount = useMemo(() => {
    return new Set((filteredSectorExpenses || []).map((item) => item?.sectorName || "")).size;
  }, [filteredSectorExpenses]);

  // খাত অনুযায়ী গ্রুপ করা ডাটা
  const groupedSectorHistory = useMemo(() => {
    const groups: Record<string, { sectorName: string; totalAmount: number; items: NormalizedExpenseItem[] }> = {};

    (filteredSectorExpenses || []).forEach((item) => {
      if (!groups[item.sectorName]) {
        groups[item.sectorName] = {
          sectorName: item.sectorName,
          totalAmount: 0,
          items: []
        };
      }
      groups[item.sectorName].totalAmount += item.amount;
      groups[item.sectorName].items.push(item);
    });

    return Object.values(groups).sort((a, b) => b.totalAmount - a.totalAmount);
  }, [filteredSectorExpenses]);

  // খাতভিত্তিক হিস্ট্রি প্রিন্ট ও পিডিএফ ইঞ্জিন
  const handlePrintSectorHistory = (isPdfMode: boolean) => {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("দয়া করে ব্রাউজারের পপ-আপ অনুমোদন করুন!");
      return;
    }

    let filterDesc = "";
    if (periodType === "daily") filterDesc = `নির্দিষ্ট দিন: ${selectedDate}`;
    else if (periodType === "monthly") filterDesc = `মাসিক: ${selectedMonth}`;
    else if (periodType === "yearly") filterDesc = `বাৎসরিক: ${selectedYear}`;
    else if (periodType === "range") filterDesc = `তারিখ পরিসীমা: ${fromDate} হতে ${toDate}`;
    else filterDesc = "সকল সময়";

    const sectorDesc = selectedSector === "all" ? "সকল ব্যয়ের খাত" : selectedSector;

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${isPdfMode ? "পিডিএফ সেভ - খাতভিত্তিক ব্যয়ের হিস্ট্রি" : "প্রিন্ট - খাতভিত্তিক ব্যয়ের হিস্ট্রি"}</title>
        <style>
          @page { size: A4 portrait; margin: 12mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', sans-serif; color: #0f172a; margin: 0; padding: 8px; font-size: 10pt; line-height: 1.4; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
          .header h1 { margin: 0; color: #047857; font-size: 16pt; font-weight: bold; }
          .header p { margin: 3px 0; font-size: 9.5pt; color: #475569; }
          .doc-badge { text-align: center; margin: 10px 0; }
          .doc-badge span { background: #047857; color: #ffffff; padding: 5px 22px; border-radius: 6px; font-weight: bold; font-size: 11pt; }
          .meta-strip { display: flex; justify-content: space-between; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 12px; margin-bottom: 14px; font-size: 9.5pt; }
          .summary-grid { display: flex; gap: 12px; margin-bottom: 16px; }
          .summary-box { flex: 1; padding: 8px 12px; border-radius: 6px; border: 1px solid #cbd5e1; text-align: center; }
          .summary-title { font-size: 8.5pt; color: #64748b; font-weight: bold; margin-bottom: 4px; }
          .summary-value { font-size: 13pt; font-weight: bold; color: #0f172a; }
          .card-exp { background: #ecfdf5; border-color: #a7f3d0; }
          .card-vouch { background: #f0fdfa; border-color: #99f6e4; }
          .card-sec { background: #eef2ff; border-color: #c7d2fe; }
          .sector-section { margin-bottom: 16px; page-break-inside: avoid; }
          .sector-header { display: flex; justify-content: space-between; align-items: center; background: #f8fafc; border: 1px solid #94a3b8; border-bottom: none; padding: 6px 10px; border-top-left-radius: 5px; border-top-right-radius: 5px; }
          .sector-name { font-size: 10.5pt; font-weight: bold; color: #047857; }
          .sector-total-badge { font-size: 9.5pt; font-weight: bold; color: #b91c1c; }
          table { width: 100%; border-collapse: collapse; font-size: 9pt; }
          th, td { border: 1px solid #94a3b8; padding: 5px 8px; text-align: left; }
          th { background: #e2e8f0; font-weight: bold; color: #1e293b; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .font-mono { font-family: monospace; font-size: 9.5pt; }
          .subtotal-row { background: #f8fafc; font-weight: bold; }
          .grand-total-box { margin-top: 14px; padding: 8px 12px; background: #047857; color: #fff; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; font-size: 11pt; font-weight: bold; }
          .signs { margin-top: 55px; display: flex; justify-content: space-between; text-align: center; font-size: 9pt; page-break-inside: avoid; }
          .sign-line { border-top: 1px dashed #475569; width: 140px; padding-top: 4px; }
          @media print {
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        ${isPdfMode ? `
          <div style="background:#fef08a; color:#854d0e; padding:8px; text-align:center; font-size:11px; font-weight:bold; margin-bottom:10px; border-radius:6px;" class="no-print">
            💡 পিডিএফ সেভ করার নিয়ম: প্রিন্ট ডায়ালগ ওপেন হলে <strong>Destination</strong> হিসেবে <strong>"Save as PDF"</strong> নির্বাচন করুন এবং Save বাটনে ক্লিক করুন।
          </div>
        ` : ""}

        <div class="header">
          <h1>${institution.nameBn}</h1>
          <p>${institution.nameEn}</p>
          <p>${institution.address} | ${institution.emailWebsite}</p>
        </div>

        <div class="doc-badge">
          <span>খাতভিত্তিক ব্যয়ের হিস্ট্রি ও হিসাব নিরীক্ষণ অডিট বিবরণী</span>
        </div>

        <div class="meta-strip">
          <div><strong>সময়সীমা:</strong> ${filterDesc}</div>
          <div><strong>ফিল্টারকৃত খাত:</strong> ${sectorDesc}</div>
          <div><strong>প্রিন্ট তারিখ:</strong> ${new Date().toLocaleDateString("bn-BD")}</div>
        </div>

        <div class="summary-grid">
          <div class="summary-box card-exp">
            <div class="summary-title">মোট ব্যয়ের পরিমাণ</div>
            <div class="summary-value" style="color: #047857;">৳ ${historyTotalAmount.toLocaleString()}</div>
          </div>
          <div class="summary-box card-vouch">
            <div class="summary-title">মোট ভাউচার সংখ্যা</div>
            <div class="summary-value" style="color: #0f766e;">${historyVouchersCount} টি</div>
          </div>
          <div class="summary-box card-sec">
            <div class="summary-title">সক্রিয় খাতের সংখ্যা</div>
            <div class="summary-value" style="color: #4338ca;">${historyActiveSectorsCount} টি</div>
          </div>
        </div>

        ${groupedSectorHistory.map((group) => `
          <div class="sector-section">
            <div class="sector-header">
              <span class="sector-name">খাত: ${group.sectorName} (${group.items.length} টি ভাউচার)</span>
              <span class="sector-total-badge font-mono">খাত মোট: ৳ ${group.totalAmount.toLocaleString()}</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th class="text-center" style="width: 30px;">ক্র.</th>
                  <th style="width: 95px;">ভাউচার নং</th>
                  <th style="width: 85px;">তারিখ</th>
                  <th style="width: 130px;">খরচকারী ও পদবী</th>
                  <th>কাজের সুনির্দিষ্ট বিবরণ</th>
                  <th style="width: 85px;">মাধ্যম</th>
                  <th class="text-right" style="width: 90px;">টাকা (৳)</th>
                </tr>
              </thead>
              <tbody>
                ${group.items.map((it, idx) => `
                  <tr>
                    <td class="text-center font-mono">${idx + 1}</td>
                    <td class="font-mono font-bold" style="color: #047857;">${it.voucherNo}</td>
                    <td class="font-mono">${it.date}</td>
                    <td><strong>${it.personName}</strong><br><span style="font-size:8pt; color:#64748b;">${it.designation}</span></td>
                    <td>${it.description || "-"}</td>
                    <td><span style="font-size:8pt;">${it.paymentMethod}</span></td>
                    <td class="text-right font-mono font-bold" style="color: #b91c1c;">৳ ${it.amount.toLocaleString()}</td>
                  </tr>
                `).join("")}
                <tr class="subtotal-row">
                  <td colspan="6" class="text-right">খাত মোট (${group.sectorName}):</td>
                  <td class="text-right font-mono" style="color: #b91c1c;">৳ ${group.totalAmount.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        `).join("")}

        <div class="grand-total-box">
          <span>সর্বমোট ব্যয়ের পরিমাণ (Grand Total):</span>
          <span class="font-mono">৳ ${historyTotalAmount.toLocaleString()}</span>
        </div>

        <div class="signs">
          <div><div class="sign-line">হিসাবরক্ষক</div></div>
          <div><div class="sign-line">অভ্যন্তরীণ নিরীক্ষক (Auditor)</div></div>
          <div><div class="sign-line">অধ্যক্ষ / পরিচালক</div></div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              ${isPdfMode ? "" : "window.close();"}
            }, 300);
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  const toBanglaNum = (n: number | string) => {
    const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    return String(n).replace(/[0-9]/g, (d) => bnDigits[Number(d)]);
  };

  const vouchersList = expenseVouchers || [];

  // হেডার সার্চ বার স্টেট ও ফিল্টারিং (payeeName, payeeId, voucherNo)
  const [expenseSearchQuery, setExpenseSearchQuery] = useState("");
  const [isDownloadingExpensePdf, setIsDownloadingExpensePdf] = useState(false);

  const filteredExpenseVouchers = useMemo(() => {
    const list = filterOutDeletedExpenseVouchers(vouchersList || []);
    if (!expenseSearchQuery.trim()) return list;
    const q = expenseSearchQuery.toLowerCase().trim();
    return list.filter((v: any) => {
      const vNo = (v?.voucherNo || "").toLowerCase();
      const pName = (v?.payeeName || v?.personName || v?.spentBy || v?.payee || v?.vendor || "").toLowerCase();
      const pId = (v?.payeeId || v?.personId || v?.empId || "").toLowerCase();
      const memo = (v?.memoNo || v?.billNo || "").toLowerCase();
      return vNo.includes(q) || pName.includes(q) || pId.includes(q) || memo.includes(q);
    });
  }, [vouchersList, expenseSearchQuery, trashVouchers]);

  const totalFilteredExpenseAmount = useMemo(() => {
    return filteredExpenseVouchers.reduce((sum, v: any) => sum + Number(v?.totalAmount || v?.amount || 0), 0);
  }, [filteredExpenseVouchers]);

  // প্রিন্ট উইন্ডো ও স্ট্যান্ডঅ্যালোন রিপোর্টের জন্য এইচটিএমএল জেনারেটর
  const generateExpenseVouchersPrintHtml = () => {
    const instNameBn = institution.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি";
    const instNameEn = institution.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY";
    const instAddress = institution.address || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮";
    const totalAmountStr = `৳${totalFilteredExpenseAmount.toLocaleString()}`;

    const rowsHtml = filteredExpenseVouchers.map((v: any, idx: number) => {
      const rowItems = Array.isArray(v?.items) && v.items.length > 0
        ? v.items
        : [{ category: v?.sector || "ব্যয়ের খাত", description: v?.generalNote || "", amount: Number(v?.totalAmount || 0) }];
      const categoryText = rowItems.map((it: any) => it?.category || it?.categoryName || "ব্যয়ের খাত").join(", ");
      const spenderName = v.payeeName || v.personName || v.spentBy || "প্রশাসন বিভাগ";
      const spenderId = v.payeeId || v.personId || v.empId || "";
      const spenderDesig = v.designation || "";
      const amt = Number(v.totalAmount || v.amount || 0);

      return `
        <tr style="background: ${idx % 2 === 1 ? '#f8fafc' : '#ffffff'};">
          <td style="padding: 7px 10px; border: 1px solid #cbd5e1; font-family: monospace; font-weight: bold; color: #991b1b; text-align: center;">
            ${v.voucherNo || `EXP-${idx + 1}`}
            ${v.memoNo || v.billNo ? `<div style="font-size: 8pt; color: #64748b; font-weight: normal;">বিল: ${v.memoNo || v.billNo}</div>` : ''}
          </td>
          <td style="padding: 7px 10px; border: 1px solid #cbd5e1; text-align: center; font-family: monospace; color: #334155;">
            ${v.date || '2026-09-20'}
          </td>
          <td style="padding: 7px 10px; border: 1px solid #cbd5e1;">
            <div style="font-weight: bold; color: #0f172a;">${spenderName}</div>
            ${spenderId || spenderDesig ? `<div style="font-size: 8.5pt; color: #64748b;">${spenderDesig}${spenderId ? ` (${spenderId})` : ''}</div>` : ''}
          </td>
          <td style="padding: 7px 10px; border: 1px solid #cbd5e1; color: #334155;">
            <div style="font-weight: 600;">${categoryText}</div>
            ${v.generalNote || v.note ? `<div style="font-size: 8pt; color: #64748b;">${v.generalNote || v.note}</div>` : ''}
          </td>
          <td style="padding: 7px 10px; border: 1px solid #cbd5e1; text-align: center; color: #475569;">
            ${v.paymentMethod || 'ক্যাশ (নগদ)'}
          </td>
          <td style="padding: 7px 10px; border: 1px solid #cbd5e1; text-align: right; font-family: monospace; font-weight: bold; color: #be123c;">
            ৳${amt.toLocaleString()}
          </td>
        </tr>
      `;
    }).join("");

    return `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>Latest_Expense_Vouchers_Report_2026.pdf</title>
        <style>
          @page { size: A4 portrait; margin: 10mm; }
          * { box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Kalpurush", "SolaimanLipi", Arial, sans-serif;
            color: #0f172a;
            margin: 0;
            padding: 8px;
            font-size: 9.5pt;
            line-height: 1.4;
          }
          .inst-header {
            text-align: center;
            border-bottom: 2.5px solid #1e1b4b;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .inst-name {
            font-size: 17pt;
            font-weight: 900;
            color: #1e1b4b;
            margin: 0 0 2px 0;
          }
          .inst-sub {
            font-size: 9pt;
            font-weight: 700;
            color: #475569;
            letter-spacing: 0.5px;
          }
          .inst-address {
            font-size: 8.5pt;
            color: #334155;
            margin-top: 3px;
          }
          .report-banner {
            background: #fef2f2;
            border: 1.5px solid #b91c1c;
            border-radius: 6px;
            padding: 8px 12px;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .report-title {
            font-size: 13pt;
            font-weight: 900;
            color: #991b1b;
            margin: 0;
          }
          .badge-sync {
            background: #ffffff;
            color: #991b1b;
            border: 1px solid #f87171;
            padding: 3px 10px;
            border-radius: 12px;
            font-size: 8.5pt;
            font-weight: bold;
          }
          .summary-bar {
            background: #fff1f2;
            border: 1px solid #fecdd3;
            border-radius: 6px;
            padding: 6px 12px;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-weight: bold;
            font-size: 9.5pt;
            color: #9f1239;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
            font-size: 9pt;
          }
          th {
            background: #1e1b4b;
            color: #ffffff;
            padding: 8px 10px;
            border: 1px solid #1e1b4b;
            font-weight: bold;
            text-align: center;
          }
          .signature-section {
            margin-top: 50px;
            display: flex;
            justify-content: space-between;
            text-align: center;
          }
          .sig-box {
            width: 180px;
          }
          .sig-line {
            border-top: 1.5px dashed #475569;
            margin-bottom: 5px;
          }
          .sig-title {
            font-size: 9pt;
            font-weight: bold;
            color: #0f172a;
          }
          .sig-sub {
            font-size: 7.5pt;
            color: #64748b;
          }
          .footer-note {
            margin-top: 25px;
            border-top: 1px solid #e2e8f0;
            padding-top: 6px;
            display: flex;
            justify-content: space-between;
            font-size: 7.5pt;
            color: #64748b;
          }
          @media print {
            body { padding: 0 !important; }
          }
        </style>
      </head>
      <body>
        <div class="inst-header">
          <h1 class="inst-name">${instNameBn}</h1>
          <div class="inst-sub">${instNameEn}</div>
          <div class="inst-address">${instAddress}</div>
        </div>

        <div class="report-banner">
          <div>
            <h2 class="report-title">সর্বশেষ ব্যয়ের ভাউচারসমূহ</h2>
            <div style="font-size: 8.5pt; color: #475569; margin-top: 2px;">অ্যাকাউন্টস ও ফিন্যান্স শাখা • অনুমোদিত ডেবিট ভাউচার ও খরচের হিসাব</div>
          </div>
          <div class="badge-sync">
            ডাটাবেজ সিঙ্ক সক্রিয়
          </div>
        </div>

        <div class="summary-bar">
          <div>মোট ব্যয় ভাউচার: ${toBanglaNum(filteredExpenseVouchers.length)} টি</div>
          <div>
            সর্বমোট খরচকৃত অর্থ: <span style="font-family: monospace; font-size: 11pt; font-weight: 900; color: #be123c;">${totalAmountStr}</span>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 14%;">ভাউচার নং</th>
              <th style="width: 12%;">তারিখ</th>
              <th style="width: 25%; text-align: left; padding-left: 10px;">খরচকারী ও পদবী</th>
              <th style="width: 25%; text-align: left; padding-left: 10px;">খাত ও বিবরণ</th>
              <th style="width: 12%;">মাধ্যম</th>
              <th style="width: 12%; text-align: right; padding-right: 10px;">পরিমাণ</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="background: #fff1f2; font-weight: bold; border-top: 2.5px solid #be123c;">
              <td colspan="5" style="padding: 8px 12px; border: 1px solid #cbd5e1; text-align: right; font-size: 10pt; color: #0f172a;">
                সর্বমোট ব্যয় / খরচকৃত অর্থ:
              </td>
              <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: right; font-family: monospace; font-size: 11pt; font-weight: 900; color: #be123c;">
                ${totalAmountStr}
              </td>
            </tr>
          </tbody>
        </table>

        <!-- ৩-কর্তৃপক্ষীয় অফিশিয়াল স্বাক্ষর ব্লক -->
        <div class="signature-section">
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">ব্যয়কারী / প্রাপক</div>
            <div class="sig-sub">মালামাল/সেবা গ্রহণকারী</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">হিসাবরক্ষক</div>
            <div class="sig-sub">অর্থ ও হিসাব বিভাগ</div>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <div class="sig-title">অধ্যক্ষ ও প্রধান প্রশাসক</div>
            <div class="sig-sub">বিআইএমডিটি, লক্ষ্মীপুর</div>
          </div>
        </div>

        <div class="footer-note">
          <span>রিপোর্ট তৈরির সময়: ${new Date().toLocaleDateString("bn-BD")} | সিস্টেম ইউজার: অ্যাডমিন (হিসাব শাখা)</span>
          <span>ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি, লক্ষ্মীপুর (অফিশিয়াল নিরীক্ষিত কপি)</span>
        </div>

        <script>
          (function() {
            function doPrint() {
              try { window.focus(); window.print(); } catch(e) {}
            }
            if (document.readyState === 'complete') {
              setTimeout(doPrint, 250);
            } else {
              window.addEventListener('load', function() {
                setTimeout(doPrint, 250);
              });
            }
          })();
        </script>
      </body>
      </html>
    `;
  };

  // ব্রাউজার ও স্যান্ডবক্স আইফ্রেমের জন্য অত্যন্ত নির্ভরযোগ্য প্রিন্ট রানার
  const triggerExpenseVouchersPrint = () => {
    const html = generateExpenseVouchersPrintHtml();
    try {
      const printWin = window.open("", "_blank");
      if (printWin) {
        printWin.document.open();
        printWin.document.write(html);
        printWin.document.close();
        printWin.focus();
        setTimeout(() => {
          try {
            printWin.print();
          } catch (e) {
            console.warn("Popup print call error:", e);
          }
        }, 300);
        return;
      }
    } catch (e) {
      console.warn("window.open blocked, trying sandbox iframe fallback:", e);
    }

    try {
      const oldFrame = document.getElementById("bimdt-latest-expense-vouchers-print-frame");
      if (oldFrame && oldFrame.parentNode) {
        oldFrame.parentNode.removeChild(oldFrame);
      }
      const iframe = document.createElement("iframe");
      iframe.id = "bimdt-latest-expense-vouchers-print-frame";
      iframe.style.position = "fixed";
      iframe.style.left = "-9999px";
      iframe.style.top = "-9999px";
      iframe.style.width = "1024px";
      iframe.style.height = "768px";
      iframe.style.border = "none";
      document.body.appendChild(iframe);

      const frameWin = iframe.contentWindow;
      const frameDoc = frameWin?.document || iframe.contentDocument;
      if (frameDoc && frameWin) {
        frameDoc.open();
        frameDoc.write(html);
        frameDoc.close();
        setTimeout(() => {
          try {
            frameWin.focus();
            frameWin.print();
          } catch (err) {
            window.print();
          } finally {
            setTimeout(() => {
              try {
                if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
              } catch {}
            }, 3000);
          }
        }, 300);
        return;
      }
    } catch (err) {
      console.warn("Iframe fallback failed:", err);
    }

    window.print();
  };

  // [পিডিএফ মোডে সেভ করুন (Save as PDF)] - ১০০% রিলায়েবল সরাসরি ক্লায়েন্ট-সাইড ব্লব ডাউনলোড (জিরো পপআপ, নো window.print)
  const handleDirectDownloadExpensePdf = async () => {
    setIsDownloadingExpensePdf(true);
    const filename = "Latest_Expense_Vouchers_Report_2026.pdf";
    try {
      const pdfBlob = await generateExpenseVouchersPdfBlob({
        items: filteredExpenseVouchers.map((v: any) => ({
          voucherNo: v.voucherNo || "",
          billNo: v.memoNo || v.billNo || "—",
          date: v.date || "2026-09-20",
          spentBy: `${v.payeeName || v.personName || v.spentBy || "প্রশাসন বিভাগ"}${v.payeeId || v.personId || v.empId ? ` (${v.payeeId || v.personId || v.empId})` : ""}`,
          method: v.paymentMethod || "নগদ",
          totalAmount: Number(v.totalAmount || v.amount || 0)
        })),
        instituteConfig: {
          nameBangla: institution.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
          nameEnglish: institution.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
          address: institution.address || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮"
        },
        periodText: "সেপ্টেম্বর ২০২৬",
        totalAmount: totalFilteredExpenseAmount
      });

      downloadPdfBlob(pdfBlob, filename);
    } catch (err) {
      console.warn("Direct Canvas PDF error, falling back to HTML Blob download:", err);
      try {
        const html = generateExpenseVouchersPrintHtml();
        const reportBlob = new Blob([html], { type: "text/html;charset=utf-8" });
        downloadPdfBlob(reportBlob, "Latest_Expense_Vouchers_Report_2026.html");
      } catch (fallbackErr) {
        console.error("Critical download error:", fallbackErr);
      }
    } finally {
      setTimeout(() => {
        setIsDownloadingExpensePdf(false);
      }, 700);
    }
  };

  // [ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)]
  const handlePrintExpenseVouchersTable = () => {
    triggerExpenseVouchersPrint();
  };

  return (
    <div className="w-full flex flex-col space-y-6" style={{ display: "flex", flexDirection: "column", width: "100%", gap: "24px" }}>
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* ১. উপরে: নতুন ব্যয় ব্যবস্থাপনা ভাউচার (সম্পূর্ণ প্রশস্ত / Full Width) */}
      <div className="w-full" style={{ width: "100%", display: "block" }}>
        <div 
          className="w-full bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
          style={{ width: "100%", display: "block" }}
        >
          {/* ================= ১. শীর্ষ সবুজ হেডার বার ================= */}
          <div className="bg-emerald-700 px-6 py-4 flex flex-wrap justify-between items-center text-white">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-white/10 rounded-xl">
                <Wallet size={20} />
              </span>
              <div>
                <h2 className="text-base font-bold">নতুন ব্যয় ব্যবস্থাপনা ভাউচার</h2>
                <p className="text-xs text-emerald-100">আইডি দিয়ে নাম-পদবী অটো-ফিল ও একাধিক খাত এন্ট্রি</p>
              </div>
            </div>

            {/* খাতভিত্তিক ব্যয়ের হিস্ট্রি বাটন */}
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="text-xs font-bold bg-white text-emerald-800 hover:bg-emerald-50 px-3.5 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 shadow-xs active:scale-95"
            >
              <History size={14} />
              <span>খাতভিত্তিক ব্যয়ের হিস্ট্রি</span>
            </button>
          </div>

          <div className="p-6 space-y-4">
            <form onSubmit={(e) => { e.preventDefault(); handleSaveVoucher(false); }} className="space-y-4">
              
              {/* ভাউচার এডিটিং সক্রিয় থাকলে তথ্য ব্যানার */}
              {editingVoucherId && (
                <div className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-3 rounded-2xl flex items-center justify-between shadow-xs animate-in fade-in duration-200">
                  <div className="flex items-center gap-2 font-bold text-xs">
                    <Edit size={16} className="text-amber-600 shrink-0" />
                    <span>
                      আপনি বর্তমানে ভাউচার নং <strong>{voucherNo}</strong> সম্পাদনা করছেন। প্রয়োজনীয় সংশোধন শেষে "সংরক্ষণ ও আপডেট করুন" বা "আপডেট ও প্রিন্ট করুন" বাটনে ক্লিক করুন।
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="text-[11px] bg-amber-200/80 hover:bg-amber-300 text-amber-900 font-bold px-3 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    সম্পাদনা বাতিল
                  </button>
                </div>
              )}

              {/* ব্যয়ের ভাউচার নং ও মেমো নং */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">ব্যয়ের ভাউচার নং *</label>
                  <input
                    type="text"
                    readOnly
                    value={voucherNo}
                    className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">বিল / চালান / রশিদ নং</label>
                  <input
                    type="text"
                    placeholder="যেমন: INV-2026 বা মেমো নং"
                    value={memoNo}
                    onChange={(e) => setMemoNo(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none focus:border-emerald-600 shadow-2xs"
                  />
                </div>
              </div>

              {/* খরচকারীর আইডি নং, নাম ও পদবী */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs sm:text-sm font-black text-slate-900">
                      খরচকারীর আইডি নং (টাইপ করলে নাম-পদবী অটো আসবে) *
                    </label>
                    <span className="text-xs font-mono font-bold text-slate-950 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded-md">
                      যেমন: EMP-101
                    </span>
                  </div>
                  <input
                    type="text"
                    placeholder="যেমন: EMP-101 বা TCH..."
                    value={personId}
                    onChange={(e) => handlePersonIdChange(e.target.value)}
                    className="w-full bg-white border-2 border-slate-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base font-mono text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                    list="expense_teacher_staff_datalist"
                  />
                  <datalist id="expense_teacher_staff_datalist">
                    {(registeredPersons || []).filter(Boolean).map((person, pIdx) => (
                      <option key={person?.id || pIdx} value={person?.id || ""}>
                        {person?.id || ""} - {person?.name || ""} ({person?.designation || ""})
                      </option>
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">খরচকারীর নাম *</label>
                  <input
                    type="text"
                    required
                    placeholder="খরচকারীর নাম"
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    className="w-full bg-slate-100 border border-slate-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">পদবী</label>
                  <input
                    type="text"
                    placeholder="পদবী"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full bg-slate-100 border border-slate-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                  />
                </div>
              </div>

              {/* পেমেন্টের মাধ্যম, খরচের তারিখ ও সময় */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">পেমেন্টের মাধ্যম:</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 outline-none cursor-pointer shadow-2xs"
                  >
                    <option>ক্যাশ (নগদ)</option>
                    <option>ব্যাংক ট্রান্সফার</option>
                    <option>চেক</option>
                    <option>মোবাইল ব্যাংকিং (বিকাশ/নগদ)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">খরচের তারিখ:</label>
                  <input
                    type="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">সময়:</label>
                  <input
                    type="text"
                    value={expenseTime}
                    onChange={(e) => setExpenseTime(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 outline-none shadow-2xs"
                  />
                </div>
              </div>

              {/* ব্যয়ের খাতসমূহ ও বিবরণ */}
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                    <span className="text-emerald-700">❖</span> ব্যয়ের খাতসমূহ ও বিবরণ:
                  </span>
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 px-3 py-1.5 rounded-full flex items-center gap-1 transition cursor-pointer shadow-2xs"
                  >
                    <Plus size={12} /> আরও ব্যয়ের খাত যোগ করুন
                  </button>
                </div>

                {(expenseRows || []).filter(Boolean).map((row, idx) => (
                  <div key={row?.id || idx} className="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-300 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          placeholder="ব্যয়ের খাতের নাম (যেমন: শিক্ষক বেতন, ল্যাব মেরামত, আপ্যায়ন)..."
                          value={row?.category || ""}
                          onChange={(e) => handleRowChange(row?.id, "category", e.target.value)}
                          list="default_expense_sectors_datalist"
                          className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none focus:border-emerald-600 shadow-2xs"
                        />
                      </div>
                      <div className="relative w-36 sm:w-44">
                        <span className="absolute left-3 top-2.5 text-sm font-bold sm:text-base text-slate-950">৳</span>
                        <input
                          type="number"
                          placeholder="টাকা"
                          value={row?.amount || ""}
                          onChange={(e) => handleRowChange(row?.id, "amount", e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 placeholder:text-slate-500 outline-none focus:border-emerald-600 shadow-2xs"
                        />
                      </div>
                      {expenseRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(row?.id)}
                          className="text-rose-500 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="এই খাতের সুনির্দিষ্ট কাজের বিবরণ বা নোট..."
                      value={row?.description || ""}
                      onChange={(e) => handleRowChange(row?.id, "description", e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold text-slate-950 placeholder:text-slate-500 outline-none focus:border-emerald-600 shadow-2xs"
                    />
                  </div>
                ))}

                <datalist id="default_expense_sectors_datalist">
                  {DEFAULT_EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              {/* সাধারণ নোট / মন্তব্য */}
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">সাধারণ নোট / মন্তব্য:</label>
                <textarea
                  rows={2}
                  placeholder="ভাউচারের অতিরিক্ত কোনো বিশেষ মন্তব্য বা অনুমোদন বিবরণ..."
                  value={generalNote}
                  onChange={(e) => setGeneralNote(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none focus:border-emerald-600 shadow-2xs"
                />
              </div>

              {/* সর্বমোট খরচের পরিমাণ */}
              <div className="flex justify-between items-center bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">সর্বমোট খরচের পরিমাণ:</span>
                  <span className="text-[10px] text-slate-500">খাতভিত্তিক মোট হিসাবকৃত টাকা</span>
                </div>
                <span className="text-2xl font-black font-mono text-emerald-800">
                  ৳{totalAmount.toLocaleString()}
                </span>
              </div>

              {/* সংরক্ষণ ও প্রিন্ট বাটনসমূহ */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleSaveVoucher(false)}
                  className={`flex-1 ${
                    editingVoucherId
                      ? "bg-amber-600 hover:bg-amber-700"
                      : "bg-slate-900 hover:bg-black"
                  } text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-sm active:scale-95`}
                >
                  <Save size={15} />{" "}
                  {editingVoucherId
                    ? "সংরক্ষণ ও আপডেট করুন (Update & Save)"
                    : "শুধু সেভ করুন (Save Only)"}
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveVoucher(true)}
                  className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-sm active:scale-95"
                >
                  <Printer size={15} />{" "}
                  {editingVoucherId
                    ? "আপডেট ও প্রিন্ট করুন (Update & Print)"
                    : "শুধু প্রিন্ট করুন (Print Only)"}
                </button>
                {editingVoucherId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 px-5 rounded-xl text-xs transition cursor-pointer"
                  >
                    বাতিল
                  </button>
                )}
              </div>

            </form>
          </div>
        </div>
      </div>

      {/* ২. ঠিক নীচে: সর্বশেষ ব্যয়ের ভাউচারসমূহ (সম্পূর্ণ প্রশস্ত টেবিল / Full Width) */}
      <div className="w-full" style={{ width: "100%", display: "block" }}>
        <div 
          className="w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-6 overflow-hidden space-y-4"
          style={{ width: "100%", display: "block" }}
        >
          {/* হেডার ও সার্চ বার */}
          <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <h3 className="text-sm font-bold text-slate-900">সর্বশেষ ব্যয়ের ভাউচারসমূহ</h3>
                <span className="bg-rose-50 text-rose-700 border border-rose-200 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                  মোট: {toBanglaNum(filteredExpenseVouchers.length)} টি
                </span>
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-2 py-0.5 rounded-full text-[10px] hidden sm:inline-flex items-center gap-1">
                  <CheckCircle2 size={11} /> ডাটাবেজ সিঙ্ক সক্রিয়
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">প্রতিটি ভাউচারের রসিদ প্রিন্ট বা তথ্য এডিট/সংশোধন করার অপশন</p>
            </div>

            {/* হেডার সার্চ বার ও ট্র্যাশ ফোল্ডার (রিস্টোর বিন) */}
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={expenseSearchQuery}
                  onChange={(e) => setExpenseSearchQuery(e.target.value)}
                  placeholder="খরচকারীর আইডি নং বা নাম দিয়ে খুঁজুন..."
                  className="w-full pl-8.5 pr-8 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition outline-none"
                />
                {expenseSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setExpenseSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer p-0.5"
                    title="মুছে ফেলুন"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsTrashModalOpen(true)}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-2xs"
                title="মুছে ফেলা ব্যয়ের ভাউচার দেখুন ও রিস্টোর করুন"
              >
                <Trash2 size={13} className="text-rose-600 shrink-0" />
                <span>ট্র্যাশ ফোল্ডার (রিস্টোর বিন) ({toBanglaNum(trashVouchers.length)})</span>
              </button>
            </div>
          </div>

          {/* ভাউচার টেবিল */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border border-slate-200 rounded-xl overflow-hidden text-xs">
              <thead className="bg-slate-50 border-b font-bold text-slate-600">
                <tr>
                  <th className="p-3">ভাউচার নং</th>
                  <th className="p-3">খাত ও বিবরণ</th>
                  <th className="p-3">খরচকারী ও পদবী</th>
                  <th className="p-3">তারিখ ও মাধ্যম</th>
                  <th className="p-3 text-right">পরিমাণ</th>
                  <th className="p-3 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenseVouchers.filter(Boolean).map((voucher: any, index: number) => {
                  const rowItems = Array.isArray(voucher?.items) && voucher.items.length > 0
                    ? voucher.items
                    : [{ id: 1, category: voucher?.sector || "ব্যয়ের খাত", description: voucher?.generalNote || "", amount: Number(voucher?.totalAmount || 0) }];

                  return (
                    <tr key={voucher?.voucherNo || index} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono font-bold text-rose-800">
                        {voucher?.voucherNo}
                        {(voucher?.memoNo || voucher?.billNo) && (
                          <span className="block text-[10px] text-slate-400 font-normal">মেমো: {voucher.memoNo || voucher.billNo}</span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="space-y-1">
                          {(rowItems || []).filter(Boolean).map((it: any, idx: number) => (
                            <div key={idx} className="text-[11px]">
                              <strong className="text-slate-800">{it?.category || it?.categoryName || "ব্যয়ের খাত"}</strong>
                              {it?.description && <p className="text-[10px] text-slate-500">{it.description}</p>}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="p-3">
                        <strong className="text-slate-800 block">{voucher?.payeeName || voucher?.personName || voucher?.spentBy}</strong>
                        <div className="text-[10px] text-slate-400">
                          {voucher?.designation || "স্টাফ"}
                          {(voucher?.payeeId || voucher?.personId || voucher?.empId) && (
                            <span className="ml-1 font-mono text-slate-500">({voucher.payeeId || voucher.personId || voucher.empId})</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="block font-mono text-slate-600">{voucher?.date}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                          {voucher?.paymentMethod}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-rose-700">
                        ৳{Number(voucher?.totalAmount || voucher?.amount || 0).toLocaleString()}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => printDebitVoucher(voucher)}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 p-1.5 rounded-lg transition cursor-pointer"
                            title="ভাউচার প্রিন্ট করুন"
                          >
                            <Printer size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleEditVoucher(voucher); }}
                            className="bg-amber-50 hover:bg-amber-100 text-amber-600 hover:text-amber-700 border border-amber-200 p-1.5 rounded-lg transition cursor-pointer active:scale-95 shadow-2xs"
                            title="ভাউচার এডিট / সংশোধন করুন"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); openSoftDeleteModal(voucher); }}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 border border-rose-200 p-1.5 rounded-lg transition cursor-pointer active:scale-95 shadow-2xs"
                            title="ভাউচার ডিলিট করুন (অ্যাডমিন পাসওয়ার্ড সুরক্ষিত)"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredExpenseVouchers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      কোনো ব্যয়ের রেকর্ড পাওয়া যায়নি।
                    </td>
                  </tr>
                )}

                {filteredExpenseVouchers.length > 0 && (
                  <tr className="bg-rose-50/70 font-bold border-t-2 border-rose-200 text-slate-800">
                    <td colSpan={4} className="py-2.5 px-3 text-right text-xs">
                      সর্বমোট ব্যয় / খরচকৃত অর্থ ({toBanglaNum(filteredExpenseVouchers.length)} টি ভাউচার):
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-rose-800 text-sm text-right">
                      ৳{totalFilteredExpenseAmount.toLocaleString()}
                    </td>
                    <td></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* ডেডিকেটেড বটম এক্সপোর্ট অ্যাকশন বার: [পিডিএফ মোডে সেভ করুন] ও [ভাউচার তালিকা প্রিন্ট করুন] */}
          <div className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs mt-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                  সর্বশেষ ব্যয়ের ভাউচার তালিকা এক্সপোর্ট
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি, লক্ষ্মীপুর • ভাউচার সংখ্যা: {toBanglaNum(filteredExpenseVouchers.length)} টি • সর্বমোট খরচ: ৳{totalFilteredExpenseAmount.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {/* বাটন ১: [পিডিএফ মোডে সেভ করুন (Save as PDF)] */}
              <button
                type="button"
                disabled={isDownloadingExpensePdf}
                onClick={handleDirectDownloadExpensePdf}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 disabled:opacity-75 text-white text-xs font-bold rounded-xl shadow-sm shadow-rose-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
                title="প্রিন্টার ডায়ালগ ছাড়াই সরাসরি .pdf ফাইল ডাউনলোড করুন"
              >
                {isDownloadingExpensePdf ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    <span>পিডিএফ তৈরি ও ডাউনলোড হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <FileDown size={15} />
                    <span>পিডিএফ মোডে সেভ করুন (Save as PDF)</span>
                  </>
                )}
              </button>

              {/* বাটন ২: [ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)] */}
              <button
                type="button"
                onClick={handlePrintExpenseVouchersTable}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
                title="হাই-কনট্রাস্ট বর্ডার ও জিরো ওয়াটারমার্কে ভাউচার তালিকা সরাসরি প্রিন্ট করুন"
              >
                <Printer size={15} />
                <span>ভাউচার তালিকা প্রিন্ট করুন (Print Vouchers)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= ৩. খাতভিত্তিক ব্যয়ের হিস্ট্রি ও অডিট মডাল ================= */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in">
          <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] my-auto">
            {/* মডাল হেডার */}
            <div className="bg-emerald-700 px-6 py-4.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <History size={18} className="text-emerald-100" />
                </div>
                <div>
                  <h3 className="text-base font-bold tracking-tight">খাতভিত্তিক ব্যয়ের হিস্ট্রি ও অডিট স্টেটমেন্ট</h3>
                  <p className="text-[11px] text-emerald-100/80">
                    ইনস্টিটিউটের বিভিন্ন ব্যয়ের খাতের ভাউচারভিত্তিক হিসাব ও ক্যাটাগরি বিশ্লেষণ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="text-white/80 hover:text-white p-2 rounded-xl hover:bg-white/10 transition cursor-pointer"
                title="বন্ধ করুন"
              >
                <X size={20} />
              </button>
            </div>

            {/* মডাল স্ক্রলযোগ্য বডি */}
            <div className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-1 bg-slate-50/50">
              {/* ১. ফিল্টার বার */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-600 mr-1 flex items-center gap-1">
                      <Calendar size={13} className="text-emerald-700" /> সময়কাল:
                    </span>
                    {[
                      { id: "daily", label: "নির্দিষ্ট দিন" },
                      { id: "monthly", label: "মাসিক" },
                      { id: "yearly", label: "বাৎসরিক" },
                      { id: "range", label: "তারিখ পরিসীমা (From - To)" },
                      { id: "all", label: "সকল রেকর্ড" }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPeriodType(tab.id as any)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                          periodType === tab.id
                            ? "bg-emerald-700 text-white shadow-xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* সময়কাল অনুযায়ী ডায়নামিক ইনপুট */}
                  <div className="flex items-center gap-2">
                    {periodType === "daily" && (
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="bg-emerald-50/40 border border-emerald-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-emerald-600 font-mono"
                      />
                    )}
                    {periodType === "monthly" && (
                      <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="bg-emerald-50/40 border border-emerald-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-emerald-600 font-mono"
                      />
                    )}
                    {periodType === "yearly" && (
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="bg-emerald-50/40 border border-emerald-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-emerald-600 font-mono"
                      >
                        <option value="2026">২০২৬ সাল</option>
                        <option value="2025">২০২৫ সাল</option>
                        <option value="2024">২০২৪ সাল</option>
                        <option value="2027">২০২৭ সাল</option>
                      </select>
                    )}
                    {periodType === "range" && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-500 font-bold">হতে:</span>
                        <input
                          type="date"
                          value={fromDate}
                          onChange={(e) => setFromDate(e.target.value)}
                          className="bg-emerald-50/40 border border-emerald-200 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-800 outline-none font-mono"
                        />
                        <span className="text-[11px] text-slate-500 font-bold">পর্যন্ত:</span>
                        <input
                          type="date"
                          value={toDate}
                          onChange={(e) => setToDate(e.target.value)}
                          className="bg-emerald-50/40 border border-emerald-200 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-800 outline-none font-mono"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* খাত নির্বাচন এবং সার্চ ইনপুট */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-slate-100 items-center">
                  <div className="sm:col-span-5 flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-700 whitespace-nowrap flex items-center gap-1 shrink-0">
                      <Filter size={13} className="text-emerald-700" /> ব্যয়ের খাত:
                    </label>
                    <select
                      value={selectedSector}
                      onChange={(e) => setSelectedSector(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-emerald-600 focus:bg-white cursor-pointer"
                    >
                      <option value="all">সকল ব্যয়ের খাত (All Expense Sectors)</option>
                      {availableSectors.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-7 flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="ভাউচার নং / খরচকারীর নাম / বিবরণ দিয়ে ফিল্টার..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-800 outline-none focus:border-emerald-600 focus:bg-white font-medium"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={handleQuickClearSearch}
                          className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                          title="সার্চ ফিল্টার মুছুন"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    {/* বাটন ১: [✕ সার্চ মুছুন] (Capture 57_3) */}
                    <button
                      type="button"
                      onClick={handleQuickClearSearch}
                      className="flex items-center gap-1 px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap shrink-0"
                      title="সার্চ ফিল্টার অবিলম্বে মুছুন (পাসওয়ার্ড ছাড়া)"
                    >
                      <X size={13} className="text-slate-500" />
                      <span>সার্চ মুছুন</span>
                    </button>

                    {/* বাটন ২: [🔒 🗑️ তথ্য মুছুন (লক রিসেট)] (Capture 57_3) */}
                    <button
                      type="button"
                      onClick={openSecurityResetModal}
                      className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap shrink-0"
                      title="পাসওয়ার্ড-সুরক্ষিত ডাটা রিসেট বা অডিট স্টেটমেন্ট ক্লিয়ার (Capture 57_3 / 61)"
                    >
                      <Lock size={13} className="text-rose-600" />
                      <Trash2 size={13} className="text-rose-600" />
                      <span>তথ্য মুছুন (লক রিসেট)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* ২. সামারি কার্ডসমূহ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-emerald-900">মোট ব্যয়ের পরিমাণ</span>
                    <div className="w-8 h-8 rounded-xl bg-emerald-200/60 flex items-center justify-center text-emerald-800">
                      <Wallet size={16} />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-emerald-900 tracking-tight font-mono">
                    ৳ {historyTotalAmount.toLocaleString()}
                  </div>
                  <p className="text-[11px] text-emerald-700/80 mt-1">নির্বাচিত ফিল্টারের সর্বমোট খরচ</p>
                </div>

                <div className="bg-teal-50 p-4 rounded-2xl border border-teal-200 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-teal-900">সর্বমোট ভাউচার সংখ্যা</span>
                    <div className="w-8 h-8 rounded-xl bg-teal-200/60 flex items-center justify-center text-teal-800">
                      <Receipt size={16} />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-teal-900 tracking-tight font-mono">
                    {historyVouchersCount} <span className="text-sm font-bold text-teal-700">টি</span>
                  </div>
                  <p className="text-[11px] text-teal-700/80 mt-1">মোট {filteredSectorExpenses.length} টি খাতভিত্তিক লেনদেন</p>
                </div>

                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-200 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-900">সক্রিয় খাতের সংখ্যা</span>
                    <div className="w-8 h-8 rounded-xl bg-indigo-200/60 flex items-center justify-center text-indigo-800">
                      <Layers size={16} />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-indigo-900 tracking-tight font-mono">
                    {historyActiveSectorsCount} <span className="text-sm font-bold text-indigo-700">টি</span>
                  </div>
                  <p className="text-[11px] text-indigo-700/80 mt-1">হিসাবভুক্ত বিভিন্ন প্রাতিষ্ঠানিক খাত</p>
                </div>
              </div>

              {/* ৩. খাতভিত্তিক ব্যয়ের বিস্তারিত বিবরণী (Grouped Breakdown) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h4 className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-2">
                    <Layers size={15} className="text-emerald-700" /> খাতভিত্তিক ব্যয়ের বিস্তারিত বিবরণী
                  </h4>
                  <span className="text-xs text-slate-500 font-medium">
                    মোট <strong className="text-emerald-800 font-mono">{groupedSectorHistory.length}</strong> টি খাত সক্রিয়
                  </span>
                </div>

                {groupedSectorHistory.length === 0 ? (
                  <div className="text-center py-12 px-4 bg-white rounded-2xl border border-dashed border-slate-300 text-slate-500 space-y-2">
                    <FileText size={36} className="mx-auto text-slate-400" />
                    <p className="font-bold text-sm text-slate-700">
                      নির্বাচিত সময়সীমা বা খাতে কোনো ব্যয়ের রেকর্ড পাওয়া যায়নি।
                    </p>
                    <p className="text-xs text-slate-500">
                      ফিল্টার পরিবর্তন করে পুনরায় অনুসন্ধান করুন অথবা নতুন ব্যয় ভাউচার এন্ট্রি করুন।
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {groupedSectorHistory.map((group) => (
                      <div
                        key={group.sectorName}
                        className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
                      >
                        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-600"></div>
                            <h5 className="font-bold text-slate-800 text-xs sm:text-sm">
                              খাত: {group.sectorName}
                            </h5>
                            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                              {group.items.length} টি ভাউচার
                            </span>
                          </div>
                          <div className="text-xs font-black text-rose-700 font-mono">
                            খাত মোট: ৳ {group.totalAmount.toLocaleString()}
                          </div>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-100/60 border-b border-slate-200 text-slate-600 font-bold text-[11px]">
                                <th className="py-2.5 px-3 text-center w-10">ক্র.</th>
                                <th className="py-2.5 px-3">ভাউচার নং</th>
                                <th className="py-2.5 px-3">তারিখ</th>
                                <th className="py-2.5 px-3">খরচকারী ও পদবী</th>
                                <th className="py-2.5 px-3">বিবরণ / স্পেসিফিকেশন</th>
                                <th className="py-2.5 px-3 text-right">পরিমাণ (৳)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {group.items.map((item, idx) => (
                                <tr key={item.key || idx} className="hover:bg-slate-50/80 transition">
                                  <td className="py-2.5 px-3 text-center text-slate-500 font-mono">{idx + 1}</td>
                                  <td className="py-2.5 px-3 font-bold text-emerald-800 font-mono">
                                    {item.voucherNo}
                                    {item.billNo && item.billNo !== "N/A" && (
                                      <span className="block text-[10px] text-slate-400 font-normal font-sans">
                                        বিল: {item.billNo}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap font-mono">{item.date}</td>
                                  <td className="py-2.5 px-3 text-slate-800 font-medium">
                                    {item.personName}
                                    {item.designation && (
                                      <span className="text-slate-500 text-[11px] block">{item.designation}</span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-600 max-w-xs">{item.description || "-"}</td>
                                  <td className="py-2.5 px-3 text-right font-bold font-mono text-rose-700">
                                    ৳ {item.amount.toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot>
                              <tr className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                                <td colspan={5} className="py-2 px-3 text-right text-[11px]">
                                  খাত মোট ({group.sectorName}):
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-rose-700">
                                  ৳ {group.totalAmount.toLocaleString()}
                                </td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </div>
                    ))}

                    <div className="bg-emerald-800 text-white p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-sm">
                      <div className="flex items-center gap-2">
                        <Wallet size={16} />
                        <span className="font-bold text-xs sm:text-sm">সর্বমোট ব্যয়ের পরিমাণ (Grand Total):</span>
                      </div>
                      <span className="text-base sm:text-lg font-black font-mono">
                        ৳ {historyTotalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ৪. মডাল ফুটার একশন বার */}
            <div className="bg-white p-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500 font-medium">
                <span>পৃষ্ঠা সাইজ: <strong>A4 Portrait</strong></span>
                <span className="mx-2">•</span>
                <span>অফিসিয়াল নিরীক্ষা ও অডিট ভিউ</span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsHistoryOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>

                {/* বাটন ১: পিডিএফ মোডে সেভ করুন */}
                <button
                  type="button"
                  onClick={() => handlePrintSectorHistory(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition cursor-pointer shadow-xs"
                >
                  <FileDown size={14} />
                  <span>পিডিএফ মোডে সেভ করুন</span>
                </button>

                {/* বাটন ২: প্রিন্ট ব্যয় হিস্ট্রি */}
                <button
                  type="button"
                  onClick={() => handlePrintSectorHistory(false)}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-md shadow-emerald-700/20 transition cursor-pointer"
                >
                  <Printer size={14} />
                  <span>প্রিন্ট ব্যয় হিস্ট্রি</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= ৪. অ্যাডমিন সিকিউরিটি লক ও ডাটা রিসেট ডায়ালগ (Capture 57_3 & 61) ================= */}
      {isSecurityResetModalOpen && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto">
            {/* Modal Header */}
            <div className="bg-slate-800/90 px-5 py-3.5 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-950/80 text-rose-400 border border-rose-800/80 flex items-center justify-center">
                  <Lock size={16} />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <span>অ্যাডমিন সিকিউরিটি লক - তথ্য মুছুন / রিসেট ইঞ্জিন</span>
                    <span className="text-[10px] bg-rose-900/60 text-rose-300 border border-rose-700/60 px-1.5 py-0.2 rounded font-mono">
                      Capture 61
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    মাস্টার অ্যাডমিন অথেন্টিকেশন ও অডিট স্টেটমেন্ট নিরাপত্তা নিয়ন্ত্রণ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSecurityResetModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
                title="বন্ধ করুন"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-4 text-xs">
              {/* PIN Input Section */}
              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                <label className="block text-xs font-bold text-slate-200">
                  মাস্টার অ্যাডমিন পিন কোড দিন <span className="text-rose-400">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showPinPassword ? "text" : "password"}
                      autoFocus
                      placeholder="বর্তমান অ্যাডমিন পাসওয়ার্ড লিখুন"
                      value={securityPin}
                      onChange={(e) => {
                        setSecurityPin(e.target.value);
                        if (pinError) setPinError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleVerifyPinOnly(e);
                        }
                      }}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 text-white font-mono font-bold text-xs rounded-xl px-3.5 py-2.5 outline-none transition"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyPinOnly}
                    className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <Check size={14} />
                    <span>{isPinVerified ? "যাচাইকৃত ✓" : "ভেরিফাই করুন"}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1 text-slate-300 font-mono">
                    🔑 অ্যাডমিন কনসোলে নির্ধারিত পাসওয়ার্ড ব্যবহার করুন
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPinPassword(!showPinPassword)}
                    className="text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    {showPinPassword ? "লুকান" : "দেখুন"}
                  </button>
                </div>

                {pinError && (
                  <div className="p-2 rounded-lg bg-rose-950/80 border border-rose-700 text-rose-300 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
                    <AlertTriangle size={13} className="shrink-0 text-rose-400" />
                    <span>{pinError}</span>
                  </div>
                )}

                {isPinVerified && (
                  <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-600 text-emerald-300 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
                    <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                    <span>মাস্টার অ্যাডমিন অনুমোদন সম্পন্ন! নিচের যে কোনো একটি অপশন প্রয়োগ করুন:</span>
                  </div>
                )}
              </div>

              {/* Action Options A & B */}
              <div className="space-y-3">
                {/* Option A */}
                <div className="p-3.5 rounded-xl border border-slate-700 bg-slate-800/40 hover:border-slate-600 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-white text-xs flex items-center gap-1.5">
                      <RotateCcw size={14} className="text-sky-400" />
                      <span>অপশন ক: সার্চ ও ফিল্টার ক্লিয়ার (Restore Audit View)</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      সক্রিয় সার্চ কোয়েরি ({searchQuery ? `"${searchQuery}"` : "কোনো সার্চ নেই"}) এবং ব্যয়ের খাত ফিল্টার খালি করে সকল খরচের অডিট হিস্ট্রি পুনরায় দৃশ্যমান করুন।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExecuteOptionA}
                    className="w-full sm:w-auto px-4 py-2 bg-sky-700 hover:bg-sky-600 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                  >
                    <RotateCcw size={13} />
                    <span>ফিল্টার মুছুন</span>
                  </button>
                </div>

                {/* Option B */}
                <div className="p-3.5 rounded-xl border-2 border-rose-500/50 bg-rose-950/20 hover:border-rose-400 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-rose-300 text-xs flex items-center gap-1.5">
                      <Trash2 size={14} className="text-rose-400" />
                      <span>অপশন খ: টেস্ট ভাউচার ও ব্যয় ডাটা মুছে ০ করুন (Capture 61 State)</span>
                    </div>
                    <p className="text-[11px] text-rose-300/80 leading-normal">
                      লোকাল ডাটাবেজ থেকে সমস্ত টেস্ট ব্যয় ভাউচার স্থায়ীভাবে মুছে ০ (শূন্য) করুন। মোট ব্যয়: ৳ ০, ভাউচার সংখ্যা: ০ টি এবং সক্রিয় খাত: ০ টি হবে। প্রতিষ্ঠান ও কোর্স সেটিংস ১০০% অক্ষত থাকবে।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExecuteOptionB}
                    className="w-full sm:w-auto px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-sm active:scale-95 whitespace-nowrap"
                  >
                    <Trash2 size={13} />
                    <span>ব্যয় ডাটা মুছুন (০ রিসেট)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                BIMDT Secure Audit & Expense Engine
              </span>
              <button
                type="button"
                onClick={() => setIsSecurityResetModalOpen(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                বাতিল করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মডাল */}
      <ExpenseTrashFolderModal
        isOpen={isTrashModalOpen}
        trashVouchers={trashVouchers}
        onClose={() => setIsTrashModalOpen(false)}
        onRestore={handleRestoreFromTrash}
        onRequestPermanentDelete={openPermanentDeleteModal}
      />

      {/* অ্যাডমিন পাসওয়ার্ড যাচাইকরণ মডাল (সফট ও স্থায়ী ডিলিট) */}
      <ExpensePasswordConfirmModal
        isOpen={passwordModalState.isOpen}
        mode={passwordModalState.mode}
        voucher={passwordModalState.voucher}
        onClose={() => setPasswordModalState({ isOpen: false, mode: "delete", voucher: null })}
        onVerified={handlePasswordVerifiedAction}
      />

    </div>
  );
}

export { ExpenseManagementModule };
