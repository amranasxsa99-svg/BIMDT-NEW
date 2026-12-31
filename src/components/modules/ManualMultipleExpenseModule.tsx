import React, { useState, useEffect, useMemo } from "react";
import {
  Wallet,
  Plus,
  Trash2,
  Edit,
  Save,
  Printer,
  CheckCircle2,
  User,
  Search,
  X,
  FileDown,
  RefreshCw
} from "lucide-react";
import { loadAllRegisteredPersons, RegisteredPerson } from "./IntegratedAccountsExpenseModule";
import {
  generateExpenseVouchersPdfBlob,
  downloadPdfBlob
} from "../../utils/canvasPdfGenerator";
import { useApp } from "../../context/AppContext";
import { PERMANENT_KEYS, hasPermanentData, isFactoryResetModeActive } from "../../utils/globalPersistence";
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

export interface ManualExpenseItem {
  id: number;
  categoryName: string;
  description: string;
  amount: number;
}

export interface ManualExpenseVoucher {
  voucherNo: string;
  billNo: string;
  empId?: string;
  date: string;
  time: string;
  spentBy: string;
  designation: string;
  paymentMethod: string;
  generalNote?: string;
  items: ManualExpenseItem[];
  totalAmount: number;
}

export default function ManualMultipleExpenseModule() {
  const { expenseVouchers: liftedExpenses, setExpenseVouchers: setLiftedExpenses } = useApp();
  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // শিক্ষক ও কর্মকর্তা-কর্মচারীদের ডাটাবেজ
  const [registeredPersons, setRegisteredPersons] = useState<RegisteredPerson[]>(() => loadAllRegisteredPersons());

  useEffect(() => {
    const handleStorageUpdate = () => {
      setRegisteredPersons(loadAllRegisteredPersons());
    };
    window.addEventListener("storage", handleStorageUpdate);
    return () => window.removeEventListener("storage", handleStorageUpdate);
  }, []);

  // প্রতিষ্ঠানের লেটারহেড তথ্য
  const institution = {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
    nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
    emailWebsite: "info.bimdt@gmail.com | www.bimdt.edu.bd"
  };

  // ১. ভাউচার সাধারণ তথ্য স্টেট
  const [editingVoucherId, setEditingVoucherId] = useState<string | null>(null);
  const [expenseVoucherNo, setExpenseVoucherNo] = useState(`EXP-${Math.floor(800 + Math.random() * 900)}`);
  const [expenseBillNo, setExpenseBillNo] = useState("");
  const [empId, setEmpId] = useState("");
  const [spentBy, setSpentBy] = useState("");
  const [designation, setDesignation] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("ক্যাশ (নগদ)");
  const [expenseDate, setExpenseDate] = useState("2026-09-18");
  const [expenseTime, setExpenseTime] = useState("07:37 PM");
  const [generalNote, setGeneralNote] = useState("");

  // খরচকারীর আইডি নং অনুযায়ী নাম ও পদবী অটো-ফিল হওয়া
  const handleEmpIdChange = (idVal: string) => {
    setEmpId(idVal);
    const clean = idVal.trim().toUpperCase();
    if (!clean) return;

    const foundPerson = registeredPersons.find(
      (p) =>
        p.id.toUpperCase() === clean ||
        clean.startsWith(p.id.toUpperCase()) ||
        `${p.id} - ${p.name}`.toUpperCase().includes(clean) ||
        p.name.toLowerCase() === idVal.trim().toLowerCase()
    );
    if (foundPerson) {
      setEmpId(foundPerson.id);
      setSpentBy(foundPerson.name);
      setDesignation(foundPerson.designation);
    }
  };

  // ২. ম্যানুয়াল ব্যয়ের খাতের লিস্ট (কোনো ড্রপডাউন নেই)
  const [expenseItems, setExpenseItems] = useState<ManualExpenseItem[]>([
    { id: 1, categoryName: "", description: "", amount: 0 }
  ]);

  // ৩. সর্বশেষ ব্যয়ের ভাউচারসমূহ স্টেট (AppContext ও Global Persistence-এ লিফটেড)
  const expenseVouchers = liftedExpenses as ManualExpenseVoucher[];
  const setExpenseVouchers = setLiftedExpenses as React.Dispatch<React.SetStateAction<ManualExpenseVoucher[]>>;

  useEffect(() => {
    if (
      expenseVouchers.length === 0 &&
      !hasPermanentData(PERMANENT_KEYS.EXPENSE_VOUCHERS) &&
      !isFactoryResetModeActive()
    ) {
      setExpenseVouchers([
        {
          voucherNo: "EXP-801",
          billNo: "INV-9901",
          date: "2026-09-10",
          time: "11:30 AM",
          spentBy: "ইঞ্জি. মো: কামরুল হাসান",
          designation: "ল্যাব ইন-চার্জ",
          paymentMethod: "ব্যাংক একাউন্ট",
          generalNote: "",
          items: [
            { id: 1, categoryName: "ল্যাব যন্ত্রপাতি ও মেরামত", description: "কম্পিউটার ল্যাব-২ এর নতুন র্যাম ও ক্যাবল ক্রয়", amount: 4500 }
          ],
          totalAmount: 4500
        },
        {
          voucherNo: "EXP-802",
          billNo: "MR-401",
          date: "2026-09-12",
          time: "03:15 PM",
          spentBy: "মো: আরিফুল ইসলাম",
          designation: "অফিস সহকারী",
          paymentMethod: "ক্যাশ (নগদ)",
          generalNote: "",
          items: [
            { id: 1, categoryName: "অফিস স্টেশনারি ও কাগজ", description: "ভর্তি ফরম ও পরীক্ষার খাতা প্রিন্টিং কাগজ", amount: 1850 }
          ],
          totalAmount: 1850
        },
        {
          voucherNo: "EXP-803",
          billNo: "N/A",
          date: "2026-09-13",
          time: "10:45 AM",
          spentBy: "ফারহানা সুলতানা",
          designation: "অ্যাডমিন অফিসার",
          paymentMethod: "বিকাশ",
          generalNote: "",
          items: [
            { id: 1, categoryName: "আপ্যায়ন খরচ", description: "একাডেমিক কাউন্সিল মিটিংয়ের নাস্তা ও চা", amount: 1200 }
          ],
          totalAmount: 1200
        }
      ]);
    }
  }, []);

  // নতুন ম্যানুয়াল সারি যোগ করা
  const handleAddExpenseRow = () => {
    setExpenseItems([
      ...expenseItems,
      { id: Date.now(), categoryName: "", description: "", amount: 0 }
    ]);
  };

  // সারি মুছে ফেলা
  const handleRemoveExpenseRow = (id: number) => {
    if (expenseItems.length === 1) {
      alert("কমপক্ষে একটি ব্যয়ের খাত থাকতে হবে!");
      return;
    }
    setExpenseItems(expenseItems.filter((item) => item.id !== id));
  };

  // ইনপুটের মান পরিবর্তন হ্যান্ডলার
  const handleItemChange = (id: number, field: keyof ManualExpenseItem, value: string | number) => {
    setExpenseItems(
      expenseItems.map((item) =>
        item.id === id
          ? { ...item, [field]: field === "amount" ? Number(value) || 0 : value }
          : item
      )
    );
  };

  // মোট ব্যয়ের হিসাব
  const totalExpenseAmount = useMemo(() => {
    return expenseItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [expenseItems]);

  // ডেবিট ভাউচার প্রিন্ট ইঞ্জিন
  const printDebitVoucher = (voucher: ManualExpenseVoucher) => {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("ব্রাউজারের পপ-আপ ব্লক করা! অনুগ্রহ করে আনব্লক করুন।");
      return;
    }

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>ডেবিট ভাউচার - ${voucher.voucherNo}</title>
        <style>
          @page { size: A5 landscape; margin: 8mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', 'Nikosh', sans-serif; color: #0f172a; margin: 0; padding: 10px; font-size: 10.5pt; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 5px; margin-bottom: 10px; }
          .header h2 { margin: 0; color: #1e3a8a; font-size: 15pt; }
          .header p { margin: 2px 0; font-size: 9pt; color: #475569; }
          .badge { text-align: center; margin: 6px 0 10px 0; }
          .badge span { background: #b91c1c; color: #fff; padding: 3px 14px; border-radius: 6px; font-weight: bold; font-size: 10pt; text-transform: uppercase; }
          .meta-grid { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
          .meta-grid td { padding: 3px 4px; font-size: 10pt; }
          table.data-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
          table.data-table th, table.data-table td { border: 1px solid #475569; padding: 6px 8px; text-align: left; }
          table.data-table th { background: #f1f5f9; font-weight: bold; }
          .total-row { font-weight: bold; background: #f8fafc; font-size: 11pt; }
          .footer-signs { margin-top: 45px; display: flex; justify-content: space-between; text-align: center; font-size: 9.5pt; }
          .sign-line { border-top: 1px dashed #333; width: 140px; padding-top: 4px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>${institution.nameBn}</h2>
          <p>${institution.address} | ${institution.emailWebsite}</p>
        </div>

        <div class="badge">
          <span>অফিসিয়াল ডেবিট ভাউচার / ব্যয়ের রসিদ</span>
        </div>

        <table class="meta-grid">
          <tr>
            <td style="width: 55%;"><strong>ব্যয়ের ভাউচার নং:</strong> <span style="font-family: monospace; font-weight: bold; color: #b91c1c;">${voucher.voucherNo}</span></td>
            <td style="width: 45%; text-align: right;"><strong>বিল / চালান / রশিদ নং:</strong> <span style="font-family: monospace; font-weight: bold;">${voucher.billNo}</span></td>
          </tr>
          <tr>
            <td><strong>খরচকারী ও পদবী:</strong> ${voucher.spentBy} (${voucher.designation})</td>
            <td style="text-align: right;"><strong>তারিখ ও সময়:</strong> ${voucher.date} (${voucher.time})</td>
          </tr>
          <tr>
            <td colspan="2"><strong>পেমেন্ট মাধ্যম:</strong> ${voucher.paymentMethod}</td>
          </tr>
          ${voucher.generalNote ? `<tr><td colspan="2"><strong>নোট/বিবরণ:</strong> ${voucher.generalNote}</td></tr>` : ""}
        </table>

        <table class="data-table">
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">ক্র.নং</th>
              <th>ব্যয়ের খাত (ম্যানুয়াল এন্ট্রি)</th>
              <th>সুনির্দিষ্ট কাজের বিবরণ</th>
              <th style="width: 120px; text-align: right;">টাকার পরিমাণ (৳)</th>
            </tr>
          </thead>
          <tbody>
            ${voucher.items
              .map(
                (item, index) => `
              <tr>
                <td style="text-align: center;">${index + 1}</td>
                <td><strong>${item.categoryName || "—"}</strong></td>
                <td>${item.description || "—"}</td>
                <td style="text-align: right; font-weight: bold;">৳${item.amount}</td>
              </tr>
            `
              )
              .join("")}
            <tr class="total-row">
              <td colspan="3" style="text-align: right;">সর্বমোট ব্যয়:</td>
              <td style="text-align: right; color: #b91c1c;">৳${voucher.totalAmount}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer-signs">
          <div><div class="sign-line">খরচকারীর স্বাক্ষর</div></div>
          <div><div class="sign-line">হিসাবরক্ষক</div></div>
          <div><div class="sign-line">অধ্যক্ষ / পরিচালক</div></div>
        </div>

        <script>
          window.onload = function() { window.print(); window.close(); }
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  // ভাউচার এডিট হ্যান্ডলার (তালিকায় এডিট বাটনে ক্লিক করলে ফর্মে লোড)
  const handleEditVoucher = (voucher: ManualExpenseVoucher) => {
    setEditingVoucherId(voucher.voucherNo);
    setExpenseVoucherNo(voucher.voucherNo);
    setExpenseBillNo(voucher.billNo === "N/A" ? "" : voucher.billNo);
    setEmpId(voucher.empId === "EMP-N/A" ? "" : (voucher.empId || ""));
    setSpentBy(voucher.spentBy);
    setDesignation(voucher.designation);
    setPaymentMethod(voucher.paymentMethod || "ক্যাশ (নগদ)");
    setExpenseDate(voucher.date || "2026-09-18");
    setExpenseTime(voucher.time || "07:37 PM");
    setGeneralNote(voucher.generalNote || "");

    const items: ManualExpenseItem[] = Array.isArray(voucher.items) && voucher.items.length > 0
      ? voucher.items.map((it, idx) => ({
          id: it.id || idx + 1,
          categoryName: it.categoryName || (it as any).category || (it as any).sectorName || "",
          description: it.description || "",
          amount: Number(it.amount || 0)
        }))
      : [{ id: 1, categoryName: "", description: voucher.generalNote || "", amount: voucher.totalAmount || 0 }];
    setExpenseItems(items);

    window.scrollTo({ top: 0, behavior: "smooth" });
    showNotify(`ভাউচার নং ${voucher.voucherNo} সংশোধনের জন্য ফর্মে লোড হয়েছে!`);
  };

  // এডিট মোড বাতিল
  const handleCancelEdit = () => {
    setEditingVoucherId(null);
    setExpenseVoucherNo(`EXP-${Math.floor(800 + Math.random() * 900)}`);
    setExpenseBillNo("");
    setEmpId("");
    setSpentBy("");
    setDesignation("");
    setGeneralNote("");
    setExpenseItems([{ id: Date.now(), categoryName: "", description: "", amount: 0 }]);
    showNotify("ভাউচার সম্পাদনা বাতিল করা হয়েছে।");
  };

  // ফরম সাবমিট ও ডেবিট ভাউচার তৈরি / আপডেট
  const handleSaveVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spentBy.trim()) {
      alert("খরচকারীর নাম পূরণ করুন!");
      return;
    }
    if (totalExpenseAmount <= 0) {
      alert("অনুগ্রহ করে ব্যয়ের সঠিক টাকার পরিমাণ লিখুন!");
      return;
    }

    const voucherPayload: ManualExpenseVoucher = {
      voucherNo: expenseVoucherNo,
      billNo: expenseBillNo.trim() || "N/A",
      empId: empId.trim() || "EMP-N/A",
      date: expenseDate,
      time: expenseTime,
      spentBy: spentBy.trim(),
      designation: designation.trim() || "কর্মকর্তা",
      paymentMethod,
      generalNote,
      items: [...expenseItems],
      totalAmount: totalExpenseAmount
    };

    let updatedList: ManualExpenseVoucher[];
    if (editingVoucherId) {
      updatedList = expenseVouchers.map((v) => {
        if (v.voucherNo === editingVoucherId) {
          return { ...v, ...voucherPayload };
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
      showNotify("ম্যানুয়াল ব্যয়ের ভাউচার সফলভাবে তৈরি ও সংরক্ষিত হয়েছে!");
    }

    // স্বয়ংক্রিয় প্রিন্ট চালু
    printDebitVoucher(voucherPayload);

    // ফর্ম রিসেট
    setExpenseVoucherNo(`EXP-${Math.floor(800 + Math.random() * 900)}`);
    setExpenseBillNo("");
    setEmpId("");
    setSpentBy("");
    setDesignation("");
    setGeneralNote("");
    setExpenseItems([{ id: Date.now(), categoryName: "", description: "", amount: 0 }]);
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
      setExpenseVouchers(activeList as ManualExpenseVoucher[]);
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
    setExpenseVouchers(activeList as ManualExpenseVoucher[]);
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

  const toBanglaNum = (n: number | string) => {
    const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    return String(n).replace(/[0-9]/g, (d) => bnDigits[Number(d)]);
  };

  // হেডার সার্চ বার স্টেট ও ফিল্টারিং (payeeName, payeeId, voucherNo)
  const [expenseSearchQuery, setExpenseSearchQuery] = useState("");
  const [isDownloadingExpensePdf, setIsDownloadingExpensePdf] = useState(false);

  const filteredExpenseVouchers = useMemo(() => {
    const list = filterOutDeletedExpenseVouchers(expenseVouchers || []);
    if (!expenseSearchQuery.trim()) return list;
    const q = expenseSearchQuery.toLowerCase().trim();
    return list.filter((v: any) => {
      const vNo = (v?.voucherNo || "").toLowerCase();
      const pName = (v?.spentBy || (v as any)?.personName || (v as any)?.payeeName || "").toLowerCase();
      const pId = (v?.empId || (v as any)?.personId || (v as any)?.payeeId || "").toLowerCase();
      const bill = (v?.billNo || "").toLowerCase();
      return vNo.includes(q) || pName.includes(q) || pId.includes(q) || bill.includes(q);
    });
  }, [expenseVouchers, expenseSearchQuery, trashVouchers]);

  const totalFilteredExpenseAmount = useMemo(() => {
    return filteredExpenseVouchers.reduce((sum, v) => sum + (Number(v.totalAmount) || 0), 0);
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
        : [{ categoryName: "ব্যয়ের খাত", description: v?.generalNote || "", amount: Number(v?.totalAmount || 0) }];
      const categoryText = rowItems.map((it: any) => it?.categoryName || it?.category || "ব্যয়ের খাত").join(", ");
      const spenderName = v.spentBy || (v as any).personName || "প্রশাসন বিভাগ";
      const spenderId = v.empId || (v as any).personId || "";
      const spenderDesig = v.designation || "";
      const amt = Number(v.totalAmount || 0);

      return `
        <tr style="background: ${idx % 2 === 1 ? '#f8fafc' : '#ffffff'};">
          <td style="padding: 7px 10px; border: 1px solid #cbd5e1; font-family: monospace; font-weight: bold; color: #991b1b; text-align: center;">
            ${v.voucherNo || `EXP-${idx + 1}`}
            ${v.billNo ? `<div style="font-size: 8pt; color: #64748b; font-weight: normal;">বিল: ${v.billNo}</div>` : ''}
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
            ${v.generalNote ? `<div style="font-size: 8pt; color: #64748b;">${v.generalNote}</div>` : ''}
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
      const oldFrame = document.getElementById("bimdt-latest-manual-expense-vouchers-print-frame");
      if (oldFrame && oldFrame.parentNode) {
        oldFrame.parentNode.removeChild(oldFrame);
      }
      const iframe = document.createElement("iframe");
      iframe.id = "bimdt-latest-manual-expense-vouchers-print-frame";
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
          billNo: v.billNo || "—",
          date: v.date || "2026-09-20",
          spentBy: `${v.spentBy || "প্রশাসন বিভাগ"}${v.empId ? ` (${v.empId})` : ""}`,
          method: v.paymentMethod || "নগদ",
          totalAmount: Number(v.totalAmount || 0)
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
          <div className="p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="p-1 rounded bg-rose-50 text-rose-600">
                <Wallet size={16} />
              </span>
              নতুন ব্যয় ব্যবস্থাপনা ভাউচার (মাল্টিপল খাত)
            </h3>
            <span className="text-[11px] text-slate-500">একই তারিখে একাধিক খাত এন্ট্রি</span>
          </div>

          <form onSubmit={handleSaveVoucher} className="space-y-4">
          {/* ভাউচার এডিটিং সক্রিয় থাকলে তথ্য ব্যানার */}
          {editingVoucherId && (
            <div className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-3 rounded-2xl flex items-center justify-between shadow-xs animate-in fade-in duration-200">
              <div className="flex items-center gap-2 font-bold text-xs">
                <Edit size={16} className="text-amber-600 shrink-0" />
                <span>
                  আপনি বর্তমানে ভাউচার নং <strong>{expenseVoucherNo}</strong> সম্পাদনা করছেন। প্রয়োজনীয় সংশোধন শেষে "সংরক্ষণ ও আপডেট করুন" বাটনে ক্লিক করুন।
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

          {/* ১. ভাউচার নং ও বিল/চালান/রশিদ নং */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">ব্যয়ের ভাউচার নং *</label>
              <input
                type="text"
                required
                readOnly
                value={expenseVoucherNo}
                onChange={(e) => setExpenseVoucherNo(e.target.value)}
                className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold sm:text-base text-slate-950 outline-none shadow-2xs"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">বিল / চালান / রশিদ নং</label>
              <input
                type="text"
                placeholder="যেমন: INV-2026 বা দোকান চালান নং"
                value={expenseBillNo}
                onChange={(e) => setExpenseBillNo(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none focus:border-rose-500 shadow-2xs"
              />
            </div>
          </div>

          {/* ২. খরচকারীর আইডি নং (অটো-ফিল ট্রিকার), নাম ও পদবী */}
          <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-300 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                <User size={14} className="text-rose-600" /> খরচকারীর আইডি নং (টাইপ বা ড্রপডাউন সিলেক্ট করলে নাম-পদবী অটো আসবে) *
              </label>
              <span className="text-xs font-mono font-bold text-slate-950 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded-md">
                যেমন: EMP-101
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">খরচকারীর আইডি নং *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: EMP-101 বা TCH..."
                  value={empId}
                  onChange={(e) => handleEmpIdChange(e.target.value)}
                  className="w-full bg-white border-2 border-slate-300 focus:border-rose-500 rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none shadow-2xs"
                  list="manual_teacher_staff_datalist"
                />
                <datalist id="manual_teacher_staff_datalist">
                  {registeredPersons.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.id} - {person.name} ({person.designation})
                    </option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">খরচকারীর নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: কর্মকর্তা/কর্মচারীর নাম"
                  value={spentBy}
                  onChange={(e) => setSpentBy(e.target.value)}
                  className="w-full text-sm font-bold sm:text-base text-slate-950 bg-slate-100 border border-slate-300 focus:border-rose-500 rounded-xl px-3.5 py-2.5 outline-none shadow-2xs placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">পদবী *</label>
                <input
                  type="text"
                  placeholder="যেমন: হিসাবরক্ষক / শিক্ষক"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full text-sm font-bold sm:text-base text-slate-950 bg-slate-100 border border-slate-300 focus:border-rose-500 rounded-xl px-3.5 py-2.5 outline-none shadow-2xs placeholder:text-slate-500"
                />
              </div>
            </div>
          </div>

          {/* ৩. পেমেন্ট মাধ্যম, খরচের তারিখ ও সময় */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">পেমেন্ট মাধ্যম:</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 outline-none cursor-pointer shadow-2xs"
              >
                <option>ক্যাশ (নগদ)</option>
                <option>ব্যাংক একাউন্ট</option>
                <option>বিকাশ</option>
                <option>নগদ</option>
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

          {/* ৪. ব্যয়ের খাতসমূহ ও বিবরণ (ড্রপডাউন লিস্টের পরিবর্তে ম্যানুয়াল টাইপিং) */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="flex justify-between items-center">
              <label className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                <span className="text-rose-600">❖</span> ব্যয়ের খাতসমূহ ও বিবরণ:
              </label>
              <button
                type="button"
                onClick={handleAddExpenseRow}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 border border-indigo-200 cursor-pointer shadow-2xs"
              >
                <Plus size={13} /> + আরও ব্যয়ের খাত যোগ করুন
              </button>
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {expenseItems.map((item, index) => (
                <div key={item.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-300 space-y-2 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-950 flex items-center justify-center font-black text-xs shrink-0">{index + 1}</span>

                    {/* খাতের নাম লেখার ইনপুট (ড্রপডাউন সম্পূর্ণ বাদ) */}
                    <div className="flex-1">
                      <input
                        type="text"
                        required
                        placeholder="ব্যয়ের খাতের নাম লিখুন (যেমন: শিক্ষক বেতন, কাগজ ক্রয়, ল্যাব সরঞ্জাম)..."
                        value={item.categoryName}
                        onChange={(e) => handleItemChange(item.id, "categoryName", e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none focus:border-rose-500 shadow-2xs"
                      />
                    </div>

                    {/* টাকার পরিমাণ */}
                    <div className="relative w-36 sm:w-44">
                      <span className="absolute left-3 top-2.5 text-sm font-bold sm:text-base text-slate-950">৳</span>
                      <input
                        type="number"
                        placeholder="টাকা"
                        value={item.amount || ""}
                        onChange={(e) => handleItemChange(item.id, "amount", e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-2 text-sm font-bold sm:text-base font-mono text-slate-950 placeholder:text-slate-500 outline-none focus:border-rose-500 shadow-2xs"
                      />
                    </div>

                    {/* সারি মুছে ফেলার বাটন */}
                    {expenseItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveExpenseRow(item.id)}
                        className="text-rose-600 hover:text-rose-800 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                        title="মুছুন"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  {/* সুনির্দিষ্ট কাজের বিবরণ */}
                  <div>
                    <input
                      type="text"
                      placeholder="এই খাতের সুনির্দিষ্ট কাজের বিবরণ লিখুন..."
                      value={item.description}
                      onChange={(e) => handleItemChange(item.id, "description", e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold text-slate-950 placeholder:text-slate-500 outline-none focus:border-rose-500 shadow-2xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* সাধারণ নোট / মন্তব্য */}
          <div>
            <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">সাধারণ নোট / মন্তব্য:</label>
            <textarea
              rows={2}
              placeholder="ভাউচারের অতিরিক্ত কোনো তথ্য থাকলে লিখুন..."
              value={generalNote}
              onChange={(e) => setGeneralNote(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold sm:text-base text-slate-950 placeholder:text-slate-500 outline-none focus:border-rose-500 shadow-2xs"
            />
          </div>

          {/* সর্বমোট ব্যয়ের পরিমাণ */}
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex justify-between items-center">
            <span className="text-xs sm:text-sm font-black text-slate-900">সর্বমোট ব্যয়ের পরিমাণ:</span>
            <span className="text-xl sm:text-2xl font-black text-slate-950 font-mono">৳{totalExpenseAmount.toLocaleString()}</span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSaveVoucher(e as any);
              }}
              className={`flex-1 ${editingVoucherId ? 'bg-amber-600 hover:bg-amber-700' : 'bg-rose-600 hover:bg-rose-700'} text-white font-bold py-3 rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2 text-xs`}
            >
              <CheckCircle2 size={16} /> {editingVoucherId ? "সংরক্ষণ ও আপডেট করুন (Update & Save)" : "ব্যয় ভাউচার নিশ্চিত ও প্রিন্ট করুন"}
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
                  <th className="p-3">ভাউচার ও বিল নং</th>
                  <th className="p-3">খাত ও বিবরণ</th>
                  <th className="p-3">খরচকারী ও পদবী</th>
                  <th className="p-3">তারিখ ও মাধ্যম</th>
                  <th className="p-3 text-right">পরিমাণ</th>
                  <th className="p-3 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenseVouchers.map((voucher, index) => {
                  const rowItems = Array.isArray(voucher?.items) && voucher.items.length > 0
                    ? voucher.items
                    : Array.isArray((voucher as any)?.sectors) && (voucher as any).sectors.length > 0
                    ? (voucher as any).sectors.map((s: any, idx: number) => ({
                        id: s?.id || idx + 1,
                        categoryName: s?.sectorName || s?.category || s?.sector || "ব্যয়ের খাত",
                        description: s?.description || s?.note || "",
                        amount: Number(s?.amount || 0)
                      }))
                    : [];

                  return (
                    <tr key={voucher?.voucherNo || index} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono">
                        <span className="font-bold text-rose-800 block">{voucher?.voucherNo}</span>
                        {voucher?.billNo && (
                          <span className="text-[10px] text-slate-400 font-mono">বিল: {voucher?.billNo}</span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="space-y-1">
                          {rowItems.length > 0 ? (
                            rowItems.map((it: any, idx: number) => (
                              <div key={idx} className="text-[11px]">
                                <strong className="text-slate-800">{it?.categoryName || it?.category || it?.sectorName || "ব্যয়ের খাত"}</strong>
                                {(it?.description || it?.note) && <p className="text-[10px] text-slate-500">{it?.description || it?.note}</p>}
                              </div>
                            ))
                          ) : (
                            <div className="text-[11px] text-slate-500">
                              {voucher?.generalNote || "সাধারণ খরচ"}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <strong className="text-slate-800 block">{voucher.spentBy || (voucher as any).personName}</strong>
                        <div className="text-[10px] text-slate-400">
                          {voucher.designation}
                          {(voucher.empId || (voucher as any).personId) && (
                            <span className="ml-1 font-mono text-slate-500">({voucher.empId || (voucher as any).personId})</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="block font-mono text-slate-600">{voucher.date}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                          {voucher.paymentMethod}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-rose-700">
                        ৳{Number(voucher.totalAmount || 0).toLocaleString()}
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
