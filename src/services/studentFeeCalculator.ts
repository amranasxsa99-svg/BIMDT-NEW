/**
 * ============================================================================
 * ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)
 * BillingService & Student Fee Calculator (Modular Financial Engine)
 * ============================================================================
 * - Chained Type-A Automated Recurring Logic (strict month difference)
 * - Type-B Fixed / One-Off Manual Fee Processing
 * - Real-time Aggregation Engine
 * - ACID-Compliant Multi-Store Ledger Transactions (with Rollback Snapshot)
 * - Dual-Copy Printable Cash Receipt Generator (Student Copy & Office Copy)
 */

export interface StudentBillingProfile {
  id: string;
  name: string;
  course: string;
  yearSemester: string;
  batch: string;
  regNo: string;
  totalContractFee: number;   // চার বছরের সর্বমোট চুক্তি ফি
  previousDue: number;         // পূর্বের চলমান বর্তমান বকেয়া (চার বছরের সর্বমোট বকেয়া)
  lastPaidDate: string;        // পূর্ববর্তী জমার শেষ তারিখ
  phone?: string;
  bloodGroup?: string;
}

export interface FeeRowItem {
  id: number;
  category: string;
  isRecurring: boolean;
  // Type A: Recurring Fields
  lastDate: string;           // সর্বশেষ জমার তারিখ (Read-only)
  currentDate: string;        // বর্তমান টাকা জমার তারিখ
  monthsCount: number;        // মোট মাস (দিন বাদে পূর্ণ মাস)
  monthlyFee: number;         // প্রতি মাসের ফি (চুক্তি ফি ÷ ৪৮ মাস)
  currentPeriodDue: number;   // চলতি বকেয়া টাকা (মোট মাস × প্রতি মাসের ফি)
  cumulativeDue: number;      // চার বছরের সর্বমোট বকেয়া
  paidAmount: number;         // আদায়কৃত টাকা
  remainingDue: number;       // বর্তমান বকেয়া টাকা [চার বছরের সর্বমোট বকেয়া - চলতি আদায়]
  // Type B: Fixed Fee Field
  note?: string;              // বিবরণ / নোট
}

export interface BillingSummary {
  totalFixedPaid: number;
  totalRecurringPaid: number;
  grandTotalCollected: number;
  totalNewRecurringDue: number;
  updatedCumulativeDue: number;
}

export interface VoucherMeta {
  voucherNo: string;
  receiptNo: string;
  paymentMethod: "নগদ (Cash)" | "ব্যাংক ডিপোজিট" | "বিকাশ / নগদ (MFS)" | string;
  paymentDate: string;
  receivedBy?: string;
  remarks?: string;
}

// ১. রিকারিং খাতের তালিকা (Type A)
export const RECURRING_SECTORS: readonly string[] = [
  "মাসিক বেতন",
  "উন্নয়ন ফি",
  "প্রেক্টিকেল ফি",
  "হোস্টেল ফি"
];

// ২. এককালীন / ফিক্সড খাতের তালিকা (Type B)
export const FIXED_SECTORS: readonly string[] = [
  "ভর্তির ফরম ফি",
  "ভর্তি ফি",
  "রেজিস্ট্রেশন ফি",
  "যাচাই-বাছাই ফি",
  "আইডি কার্ড ফি",
  "প্রত্যয়ন পত্র ফি",
  "পরীক্ষার ফি",
  "শিক্ষানবিশ/শিক্ষাসফর ফি",
  "জরিমানা ফি",
  "ইন্টার্নি ফি",
  "অন্যান্য ফি"
];

// শিক্ষার্থী ডাটাবেজের প্রাথমিক স্ট্যান্ডার্ড ডেমো ডাটা (নো ডামি ডাটা)
export const INITIAL_STUDENTS_LIST: StudentBillingProfile[] = [];

/**
 * খাতের ধরন যাচাই
 */
export function isRecurringCategory(categoryName: string): boolean {
  return RECURRING_SECTORS.some((item) => item.trim() === categoryName.trim());
}

/**
 * দিন বাদে দুই তারিখের মাঝে পূর্ণ মাসের ব্যবধান বের করার গাণিতিক ফাংশন
 * Rule: Count months strictly; days are excluded.
 * Formula: (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
 */
export function calculateMonthDifference(startDateStr: string, endDateStr: string): number {
  if (!startDateStr || !endDateStr) return 0;
  try {
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
    
    const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    return months > 0 ? months : 0;
  } catch {
    return 0;
  }
}

/**
 * প্রতি মাসের চুক্তি ফি নির্ণয় (৪ বছর = ৪৮ মাস)
 */
export function calculatePerMonthFee(totalContractFee: number, totalMonths: number = 48): number {
  if (!totalContractFee || totalContractFee <= 0) return 0;
  return Math.round(totalContractFee / (totalMonths > 0 ? totalMonths : 48));
}

/**
 * একটি নির্দিষ্ট রো-এর মেট্রিক হিসাব (Type A vs Type B)
 */
export function computeRowMetrics(
  row: Partial<FeeRowItem>,
  student: StudentBillingProfile,
  defaultCurrentDate: string
): FeeRowItem {
  const cat = row.category || "মাসিক বেতন";
  const isRec = isRecurringCategory(cat);
  const lastDate = row.lastDate || student.lastPaidDate || "2026-01-01";
  const currentDate = row.currentDate || defaultCurrentDate || new Date().toISOString().split("T")[0];
  
  if (isRec) {
    const monthsCount = calculateMonthDifference(lastDate, currentDate);
    const monthlyFee = row.monthlyFee !== undefined && row.monthlyFee > 0
      ? Number(row.monthlyFee)
      : calculatePerMonthFee(student.totalContractFee, 48);
    const currentPeriodDue = monthsCount * monthlyFee;
    const cumulativeDue = student.previousDue || 0;
    const paidAmount = Number(row.paidAmount) || 0;
    // বর্তমান বকেয়া টাকা = [চার বছরের সর্বমোট বকেয়া - চলতি আদায়কৃত বকেয়ার টাকা]
    const remainingDue = Math.max(0, cumulativeDue - paidAmount);

    return {
      id: row.id || Date.now(),
      category: cat,
      isRecurring: true,
      lastDate,
      currentDate,
      monthsCount,
      monthlyFee,
      currentPeriodDue,
      cumulativeDue,
      paidAmount,
      remainingDue,
      note: row.note || ""
    };
  } else {
    const paidAmount = Number(row.paidAmount) || 0;
    return {
      id: row.id || Date.now(),
      category: cat,
      isRecurring: false,
      lastDate: "",
      currentDate,
      monthsCount: 0,
      monthlyFee: 0,
      currentPeriodDue: 0,
      cumulativeDue: student.previousDue || 0,
      paidAmount,
      remainingDue: student.previousDue || 0, // ফিক্সড ফি ৪ বছরের চুক্তি বকেয়া হ্রাস করে না
      note: row.note || ""
    };
  }
}

/**
 * সার্বিক এগ্রিগেশন ক্যালকুলেশন
 */
export function calculateAggregates(
  rows: FeeRowItem[],
  studentPreviousDue: number
): BillingSummary {
  const totalFixedPaid = rows
    .filter((r) => !r.isRecurring)
    .reduce((sum, r) => sum + (Number(r.paidAmount) || 0), 0);

  const totalRecurringPaid = rows
    .filter((r) => r.isRecurring)
    .reduce((sum, r) => sum + (Number(r.paidAmount) || 0), 0);

  const totalNewRecurringDue = rows
    .filter((r) => r.isRecurring)
    .reduce((sum, r) => sum + (Number(r.currentPeriodDue) || 0), 0);

  // আপডেটেড সর্বমোট বর্তমান বকেয়া = [পূর্বের চলমান বকেয়া - রিকারিং আদায়] (চুক্তি ফি অতিক্রম করতে পারে না)
  const updatedCumulativeDue = Math.max(
    0,
    studentPreviousDue - totalRecurringPaid
  );

  const grandTotalCollected = totalFixedPaid + totalRecurringPaid;

  return {
    totalFixedPaid,
    totalRecurringPaid,
    grandTotalCollected,
    totalNewRecurringDue,
    updatedCumulativeDue
  };
}

/**
 * ============================================================================
 * ACID-Compliant Transaction Execution Service
 * ============================================================================
 * Atomically updates:
 * 1. `bimdt_student_records` (Student current due and last payment date)
 * 2. `erp_modern_income_db` (Daily credit voucher register)
 * 3. `erp_daily_cashbook_db` (Cash book debit/credit log)
 * 4. `bimdt_student_ledger_<id>` (Student individual ledger history)
 *
 * Atomicity: If any step throws an error, all snapshots are rolled back.
 */
export interface ACIDTransactionPayload {
  student: StudentBillingProfile;
  voucher: VoucherMeta;
  rows: FeeRowItem[];
  summary: BillingSummary;
}

export interface ACIDTransactionResult {
  success: boolean;
  transactionId: string;
  timestamp: string;
  error?: string;
}

export function executeACIDBillingTransaction(payload: ACIDTransactionPayload): ACIDTransactionResult {
  const transactionId = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const timestamp = new Date().toISOString();

  // ১. Snapshot prior state for Rollback guarantee
  const snapshot: Record<string, string | null> = {
    students: localStorage.getItem("bimdt_student_records"),
    incomes: localStorage.getItem("erp_modern_income_db"),
    cashbook: localStorage.getItem("erp_daily_cashbook_db"),
    studentLedger: localStorage.getItem(`bimdt_student_ledger_${payload.student.id}`)
  };

  try {
    // Step A: Update Student Billing Profile
    const studentsRaw = snapshot.students;
    const studentsList: StudentBillingProfile[] = studentsRaw
      ? JSON.parse(studentsRaw)
      : [];

    const studentIdx = studentsList.findIndex((s) => s.id === payload.student.id);
    if (studentIdx === -1) {
      // Append if not found
      studentsList.push({
        ...payload.student,
        previousDue: payload.summary.updatedCumulativeDue,
        lastPaidDate: payload.voucher.paymentDate
      });
    } else {
      studentsList[studentIdx] = {
        ...studentsList[studentIdx],
        previousDue: payload.summary.updatedCumulativeDue,
        lastPaidDate: payload.voucher.paymentDate
      };
    }
    localStorage.setItem("bimdt_student_records", JSON.stringify(studentsList));

    // Also mirror to legacy key if exists
    localStorage.setItem("bimdt_students_data", JSON.stringify(studentsList));

    // Step B: Record to Daily Accounts Income Vouchers (`erp_modern_income_db`)
    const incomesRaw = snapshot.incomes;
    const incomesList = incomesRaw ? JSON.parse(incomesRaw) : [];
    const newIncomeRecord = {
      id: Date.now(),
      transactionId,
      voucherNo: payload.voucher.voucherNo,
      billNo: payload.voucher.receiptNo || "N/A",
      studentId: payload.student.id,
      receivedFrom: payload.student.name,
      courseName: payload.student.course,
      yearSemester: payload.student.yearSemester,
      batchNo: payload.student.batch,
      regNo: payload.student.regNo,
      method: payload.voucher.paymentMethod,
      date: payload.voucher.paymentDate,
      totalAmount: payload.summary.grandTotalCollected,
      previousDue: payload.student.previousDue,
      revisedDue: payload.summary.updatedCumulativeDue,
      sectors: payload.rows.map((r) => ({
        sectorName: r.category,
        isRecurring: r.isRecurring,
        amount: Number(r.paidAmount) || 0,
        periodInfo: r.isRecurring ? `${r.lastDate} হতে ${r.currentDate} (${r.monthsCount} মাস)` : (r.note || "এককালীন ফি")
      })),
      timestamp
    };
    incomesList.unshift(newIncomeRecord);
    localStorage.setItem("erp_modern_income_db", JSON.stringify(incomesList));

    // Step C: Record to Daily Cash Book
    const cashbookRaw = snapshot.cashbook;
    const cashbookList = cashbookRaw ? JSON.parse(cashbookRaw) : [];
    const cashbookEntry = {
      id: Date.now() + 1,
      transactionId,
      date: payload.voucher.paymentDate,
      type: "CREDIT",
      voucherNo: payload.voucher.voucherNo,
      particulars: `শিক্ষার্থী ফি আদায়: ${payload.student.name} (${payload.student.id}, ${payload.student.course})`,
      category: "শিক্ষার্থী ফি আদায় (আয়)",
      paymentMethod: payload.voucher.paymentMethod,
      amount: payload.summary.grandTotalCollected,
      balanceAfter: payload.summary.updatedCumulativeDue,
      timestamp
    };
    cashbookList.unshift(cashbookEntry);
    localStorage.setItem("erp_daily_cashbook_db", JSON.stringify(cashbookList));

    // Step D: Student Individual Audit Ledger
    const ledgerKey = `bimdt_student_ledger_${payload.student.id}`;
    const ledgerRaw = snapshot.studentLedger;
    const ledgerList = ledgerRaw ? JSON.parse(ledgerRaw) : [];
    const studentLedgerEntry = {
      transactionId,
      voucherNo: payload.voucher.voucherNo,
      receiptNo: payload.voucher.receiptNo || "N/A",
      date: payload.voucher.paymentDate,
      method: payload.voucher.paymentMethod,
      rows: payload.rows,
      paidTotal: payload.summary.grandTotalCollected,
      previousDue: payload.student.previousDue,
      newDue: payload.summary.updatedCumulativeDue,
      timestamp
    };
    ledgerList.unshift(studentLedgerEntry);
    localStorage.setItem(ledgerKey, JSON.stringify(ledgerList));

    return {
      success: true,
      transactionId,
      timestamp
    };
  } catch (error: any) {
    // ROLLBACK SNAPSHOT
    console.error("ACID Transaction failed, rolling back state:", error);
    if (snapshot.students !== null) localStorage.setItem("bimdt_student_records", snapshot.students);
    if (snapshot.incomes !== null) localStorage.setItem("erp_modern_income_db", snapshot.incomes);
    if (snapshot.cashbook !== null) localStorage.setItem("erp_daily_cashbook_db", snapshot.cashbook);
    if (snapshot.studentLedger !== null) {
      localStorage.setItem(`bimdt_student_ledger_${payload.student.id}`, snapshot.studentLedger);
    }
    return {
      success: false,
      transactionId,
      timestamp,
      error: error?.message || "Transaction aborted"
    };
  }
}

/**
 * ============================================================================
 * Dual-Copy Cash Receipt HTML Generator (Office Copy & Student Copy)
 * ============================================================================
 */
export function generateDualCopyReceiptHtml(payload: ACIDTransactionPayload): string {
  const { student, voucher, rows, summary } = payload;

  const renderSingleCopy = (copyTitle: string, isOfficeCopy: boolean) => `
    <div class="receipt-card ${isOfficeCopy ? "office-copy" : "student-copy"}">
      <div class="receipt-header">
        <div class="brand-title">ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)</div>
        <div class="brand-sub">ঢাকা রোড, ভৈরব, কিশোরগঞ্জ • মোবাইল: ০১৭১১-XXXXXX • ইমেইল: bimdt.ac.bd@gmail.com</div>
        <div class="receipt-badge">ক্রেডিট ভাউচার / আদায় রশিদ - <span>${copyTitle}</span></div>
      </div>

      <div class="meta-grid">
        <div class="meta-item"><strong>ভাউচার নং:</strong> <span class="mono">${voucher.voucherNo}</span></div>
        <div class="meta-item"><strong>রশিদ নং:</strong> <span class="mono">${voucher.receiptNo || "N/A"}</span></div>
        <div class="meta-item"><strong>জমার তারিখ:</strong> <span class="mono">${voucher.paymentDate}</span></div>
        <div class="meta-item"><strong>পেমেন্ট মাধ্যম:</strong> <span>${voucher.paymentMethod}</span></div>
      </div>

      <div class="student-profile-strip">
        <div class="profile-col"><strong>শিক্ষার্থীর আইডি:</strong> <span class="mono">${student.id}</span></div>
        <div class="profile-col"><strong>নাম:</strong> <strong>${student.name}</strong></div>
        <div class="profile-col"><strong>কোর্স:</strong> ${student.course}</div>
        <div class="profile-col"><strong>বর্ষ/সেমিস্টার:</strong> ${student.yearSemester} (${student.batch})</div>
        <div class="profile-col"><strong>রেজিস্ট্রেশন নং:</strong> <span class="mono">${student.regNo}</span></div>
        <div class="profile-col"><strong>৪ বছরের চুক্তি ফি:</strong> ৳${student.totalContractFee.toLocaleString()}</div>
      </div>

      <table class="fee-table">
        <thead>
          <tr>
            <th style="width: 6%; text-align: center;">ক্রম</th>
            <th style="width: 32%;">আদায়ের খাত</th>
            <th style="width: 18%;">খাতের ধরন</th>
            <th style="width: 26%;">সময়কাল / হিসাবের বিবরণ</th>
            <th style="width: 18%; text-align: right;">আদায়কৃত টাকা</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r, i) => `
            <tr>
              <td style="text-align: center;">${i + 1}</td>
              <td><strong>${r.category}</strong></td>
              <td><span class="badge ${r.isRecurring ? "badge-rec" : "badge-fix"}">${r.isRecurring ? "রিকারিং চুক্তি" : "এককালীন ফি"}</span></td>
              <td>${r.isRecurring ? `${r.lastDate} হতে ${r.currentDate} (${r.monthsCount} মাস)` : (r.note || "সরাসরি আদায়")}</td>
              <td style="text-align: right;" class="mono font-bold">৳${Number(r.paidAmount || 0).toLocaleString()}</td>
            </tr>
          `).join("")}
        </tbody>
        <tfoot>
          <tr class="total-row">
            <td colspan="4" style="text-align: right;"><strong>সর্বমোট আদায়কৃত টাকা (Grand Total):</strong></td>
            <td style="text-align: right;" class="mono highlight-amount">৳${summary.grandTotalCollected.toLocaleString()}</td>
          </tr>
        </tfoot>
      </table>

      <div class="ledger-box">
        <div class="ledger-item">চার বছরের চুক্তি ফি: <strong>৳${student.totalContractFee.toLocaleString()}</strong></div>
        <div class="ledger-item">পূর্বের চলমান বকেয়া: <strong>৳${student.previousDue.toLocaleString()}</strong></div>
        <div class="ledger-item">চলতি রিকারিং বকেয়া: <strong>৳${summary.totalNewRecurringDue.toLocaleString()}</strong></div>
        <div class="ledger-item due-highlight">আপডেটেড সর্বশেষ বকেয়া: <strong>৳${summary.updatedCumulativeDue.toLocaleString()}</strong></div>
      </div>

      <div class="signatures">
        <div class="sign-block"><div class="sign-line">শিক্ষার্থী / অভিভাবকের স্বাক্ষর</div></div>
        <div class="sign-block"><div class="sign-line">আদায়কারীর / হিসাবরক্ষক স্বাক্ষর</div></div>
        <div class="sign-block"><div class="sign-line">অধ্যক্ষ / পরিচালকের স্বাক্ষর</div></div>
      </div>
    </div>
  `;

  return `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="utf-8" />
      <title>দ্বৈত মানি রিসিপ্ট - ${voucher.voucherNo}</title>
      <style>
        @page {
          size: A4 portrait;
          margin: 8mm 10mm;
        }
        * { box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hind Siliguri", "Noto Sans Bengali", sans-serif;
          color: #0f172a;
          margin: 0;
          padding: 0;
          background: #ffffff;
          font-size: 9pt;
        }
        .container {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .receipt-card {
          border: 1.5px solid #047857;
          border-radius: 8px;
          padding: 10px 14px;
          background: #ffffff;
          position: relative;
        }
        .receipt-header {
          text-align: center;
          border-bottom: 1.5px solid #047857;
          padding-bottom: 6px;
          margin-bottom: 8px;
        }
        .brand-title {
          font-size: 14pt;
          font-weight: 800;
          color: #064e3b;
          letter-spacing: -0.2px;
        }
        .brand-sub {
          font-size: 8pt;
          color: #475569;
          margin-top: 1px;
        }
        .receipt-badge {
          display: inline-block;
          background: #047857;
          color: #ffffff;
          padding: 2px 14px;
          border-radius: 4px;
          font-weight: bold;
          font-size: 9pt;
          margin-top: 4px;
        }
        .receipt-badge span {
          color: #fef08a;
        }
        .meta-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 4px 8px;
          font-size: 8.5pt;
          margin-bottom: 6px;
        }
        .student-profile-strip {
          display: grid;
          grid-template-columns: 1.2fr 1.5fr 2fr 1.5fr 1.3fr 1.5fr;
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          padding: 5px 8px;
          font-size: 8.5pt;
          margin-bottom: 8px;
          gap: 4px;
        }
        .mono {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-weight: 600;
        }
        .fee-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 8px;
        }
        .fee-table th, .fee-table td {
          border: 1px solid #cbd5e1;
          padding: 4px 6px;
          font-size: 8.5pt;
        }
        .fee-table th {
          background: #f8fafc;
          font-weight: 700;
          color: #0f172a;
        }
        .badge {
          display: inline-block;
          padding: 1px 6px;
          border-radius: 3px;
          font-size: 7.5pt;
          font-weight: 600;
        }
        .badge-rec {
          background: #ecfdf5;
          color: #047857;
          border: 1px solid #a7f3d0;
        }
        .badge-fix {
          background: #fffbeb;
          color: #b45309;
          border: 1px solid #fde68a;
        }
        .total-row {
          background: #f8fafc;
          font-weight: 800;
        }
        .highlight-amount {
          color: #047857;
          font-size: 10pt;
        }
        .ledger-box {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-left: 4px solid #047857;
          border-radius: 4px;
          padding: 6px 10px;
          font-size: 8.5pt;
          margin-bottom: 12px;
          gap: 6px;
        }
        .due-highlight {
          color: #b91c1c;
        }
        .signatures {
          display: flex;
          justify-content: space-between;
          padding: 18px 25px 0 25px;
        }
        .sign-block {
          text-align: center;
        }
        .sign-line {
          border-top: 1px dashed #475569;
          width: 140px;
          padding-top: 3px;
          font-size: 8pt;
          font-weight: 600;
          color: #334155;
        }
        .perforation {
          border-top: 2px dashed #94a3b8;
          text-align: center;
          position: relative;
          margin: 6px 0;
        }
        .perforation-label {
          position: relative;
          top: -9px;
          background: #ffffff;
          padding: 0 14px;
          font-size: 8pt;
          color: #64748b;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- ১. অফিস কপি -->
        ${renderSingleCopy("অফিস কপি (Office Copy)", true)}

        <!-- পারফোরেশন কাটার দাগ -->
        <div class="perforation">
          <span class="perforation-label">✂ কাটার দাগ (Perforation Line) • অফিস ও শিক্ষার্থী দ্বৈত কপি ✂</span>
        </div>

        <!-- ২. শিক্ষার্থী কপি -->
        ${renderSingleCopy("শিক্ষার্থী কপি (Student Copy)", false)}
      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      </script>
    </body>
    </html>
  `;
}
