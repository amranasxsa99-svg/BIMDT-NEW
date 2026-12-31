// বাংলা সংখ্যাকে ইংরেজি সংখ্যায় রূপান্তর
const BN_TO_EN: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9"
};

export function toEnglishAuditDigits(val: any): string {
  if (val === null || val === undefined) return "";
  return String(val).replace(/[০-৯]/g, (d) => BN_TO_EN[d] || d);
}

// বাংলা ও ইংরেজি সংখ্যা নিরাপদে রূপান্তর
export function parseSafeAuditNumber(val: any): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (val === null || val === undefined || val === "") return 0;
  const clean = toEnglishAuditDigits(val).replace(/[^0-9.-]/g, "");
  const num = parseFloat(clean);
  return Number.isFinite(num) ? num : 0;
}

// যেকোনো ফরম্যাটের তারিখকে (DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD, ISO) YYYY-MM-DD এ রূপান্তর
export function normalizeAuditDate(rawDate: any): string {
  if (!rawDate) return "";
  const clean = toEnglishAuditDigits(rawDate).trim();
  const isoMatch = clean.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
  }
  const dmyMatch = clean.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, "0")}-${dmyMatch[1].padStart(2, "0")}`;
  }
  const d = new Date(clean);
  if (!isNaN(d.getTime())) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  return "";
}

export const INCOME_SYNC_KEYS = [
  "BIMDT_MASTER_INCOME_VOUCHERS_V1",
  "bimdt_income_vouchers",
  "bimdt_fee_collections"
] as const;

// প্রতিটি ভাউচার ও খাতের জন্য নির্ধারিত (Deterministic) কম্পোজিট কি — Date.now() সম্পূর্ণ নিষিদ্ধ
export function buildVoucherHeadUniqueKey(voucherNo: string, feeHead: string): string {
  return `${String(voucherNo || "").trim().toUpperCase()}__${String(feeHead || "").trim()}`;
}

export interface SyncedIncomeLineItem {
  id: string;
  voucherNo: string;
  studentId: string;
  studentName: string;
  courseName: string;
  batchNo: string;
  mobile: string;
  paymentMethod: string;
  feeType: "contract" | "extra";
  feeHead: string;
  headName: string;
  paidAmount: number;
  waiverAmount: number;
  depositDate: string;
  date: string;
  isDeleted: boolean;
  createdAt: string;
}

export interface SaveIncomeVoucherPayload {
  voucherNo: string;
  studentId: string;
  studentName: string;
  courseName: string;
  batchNo?: string;
  mobile?: string;
  paymentMethod?: string;
  depositDate: string;
  feeType: "contract" | "extra"; // চার বছরের চুক্তির ফি বা অতিরিক্ত সেমিস্টার ফি
  rows: Array<{
    headName: string;
    paidNow: number;
    waiverNow?: number;
  }>;
}

// স্ট্রাকচার্ড ভাউচার বা ফ্ল্যাট লাইন-আইটেমকে ইউনিফাইড লাইন-আইটেম লিস্টে রূপান্তর
function extractLineItemsFromRecord(item: any): SyncedIncomeLineItem[] {
  if (!item || typeof item !== "object" || item.isDeleted) return [];

  const voucherNo = String(item.voucherNo || item.id || "").trim();
  const baseDate = normalizeAuditDate(
    item.depositDate || item.date || item.paymentDate || item.voucherDate || item.depositDateDisplay || item.createdAt || ""
  );
  const feeType: "contract" | "extra" =
    item.feeType === "extra" || item.paymentMode === "extra_semester" || item.isExtraSemester
      ? "extra"
      : "contract";
  const baseStudentId = String(item.studentId || "").trim();
  const baseStudentName = String(item.studentName || item.receivedFrom || "").trim();
  const baseCourse = String(item.courseName || item.course || "").trim();
  const baseBatch = String(item.batchNo || item.batch || "").trim();
  const baseMobile = String(item.mobile || "").trim();
  const baseMethod = String(item.paymentMethod || item.method || "নগদ (Cash)").trim();
  const createdAt = String(item.createdAt || new Date().toISOString());

  // ১. ফ্ল্যাট লাইন-আইটেম (BIMDT_MASTER_INCOME_VOUCHERS_V1 ফরম্যাট)
  if ((item.feeHead || item.headName) && !Array.isArray(item.lineItems) && !Array.isArray(item.sectors)) {
    const amt = parseSafeAuditNumber(item.paidAmount ?? item.paidNow ?? item.amount ?? 0);
    if (amt <= 0) return [];
    const head = String(item.feeHead || item.headName).trim();
    const compositeKey = buildVoucherHeadUniqueKey(voucherNo, head);
    return [
      {
        id: compositeKey,
        voucherNo,
        studentId: baseStudentId,
        studentName: baseStudentName,
        courseName: baseCourse,
        batchNo: baseBatch,
        mobile: baseMobile,
        paymentMethod: baseMethod,
        feeType,
        feeHead: head,
        headName: head,
        paidAmount: amt,
        waiverAmount: parseSafeAuditNumber(item.waiverAmount ?? item.waiverNow ?? item.waiver ?? 0),
        depositDate: baseDate,
        date: baseDate,
        isDeleted: false,
        createdAt
      }
    ];
  }

  // ২. স্ট্রাকচার্ড ভাউচারে lineItems / sectors / items / rows থাকলে
  const sourceArray = Array.isArray(item.lineItems) && item.lineItems.length > 0
    ? item.lineItems
    : Array.isArray(item.sectors) && item.sectors.length > 0
    ? item.sectors
    : Array.isArray(item.items) && item.items.length > 0
    ? item.items
    : Array.isArray(item.rows) && item.rows.length > 0
    ? item.rows
    : null;

  if (sourceArray) {
    const extracted: SyncedIncomeLineItem[] = [];
    sourceArray.forEach((sub: any, idx: number) => {
      const amt = parseSafeAuditNumber(sub.paidAmount ?? sub.paidNow ?? sub.amount ?? 0);
      if (amt <= 0) return;
      const isExtraSub = sub.feeType === "extra" || sub.isExtraSemester || feeType === "extra";
      const rawHead = sub.feeHead || sub.headName || sub.sectorName || sub.category || sub.categoryName;
      const head = isExtraSub && (!rawHead || !String(rawHead).includes("অতিরিক্ত"))
        ? "অতিরিক্ত সেমিস্টার ফি"
        : String(rawHead || "অন্যান্য ফি").trim();
      const rowDate = normalizeAuditDate(sub.depositDate || sub.currentDate || sub.date || baseDate) || baseDate;
      const compositeKey = buildVoucherHeadUniqueKey(voucherNo, head);
      extracted.push({
        id: compositeKey,
        voucherNo,
        studentId: String(sub.studentId || baseStudentId),
        studentName: String(sub.studentName || baseStudentName),
        courseName: String(sub.courseName || baseCourse),
        batchNo: String(sub.batchNo || baseBatch),
        mobile: String(sub.mobile || baseMobile),
        paymentMethod: String(sub.paymentMethod || baseMethod),
        feeType: isExtraSub ? "extra" : "contract",
        feeHead: head,
        headName: head,
        paidAmount: amt,
        waiverAmount: parseSafeAuditNumber(sub.waiverAmount ?? sub.waiverNow ?? sub.waiver ?? 0),
        depositDate: rowDate,
        date: rowDate,
        isDeleted: false,
        createdAt: String(sub.createdAt || createdAt)
      });
    });
    if (extracted.length > 0) return extracted;
  }

  // ৩. ফলব্যাক: একক ভাউচার মোট টাকা
  const totalAmt = parseSafeAuditNumber(item.totalAmount ?? item.totalPaid ?? item.totalCollected ?? item.paidAmount ?? item.amount ?? 0);
  if (totalAmt <= 0) return [];
  const fallbackHead = String(
    item.feeHead || item.headName || item.category || item.sector || (feeType === "extra" ? "অতিরিক্ত সেমিস্টার ফি" : "শিক্ষার্থী সাধারণ ফি")
  ).trim();
  const fallbackCompositeKey = buildVoucherHeadUniqueKey(voucherNo, fallbackHead);
  return [
    {
      id: fallbackCompositeKey,
      voucherNo,
      studentId: baseStudentId,
      studentName: baseStudentName,
      courseName: baseCourse,
      batchNo: baseBatch,
      mobile: baseMobile,
      paymentMethod: baseMethod,
      feeType,
      feeHead: fallbackHead,
      headName: fallbackHead,
      paidAmount: totalAmt,
      waiverAmount: parseSafeAuditNumber(item.waiverAmount ?? item.waiver ?? 0),
      depositDate: baseDate,
      date: baseDate,
      isDeleted: false,
      createdAt
    }
  ];
}

// নতুন আয় / প্রাপ্তি এন্ট্রি ভাউচার সেভ করার সময় এই ফাংশন কল হবে
// বি.দ্র.: এটি BIMDT_MASTER_INCOME_VOUCHERS_V1-এ ফ্ল্যাট লাইন-আইটেম সিঙ্ক করে এবং
// bimdt_income_vouchers ও bimdt_fee_collections-এ থাকা স্ট্রাকচার্ড ভাউচার অবজেক্ট অক্ষত রাখে
export function saveIncomeVoucherAndSyncAudit(
  voucher: SaveIncomeVoucherPayload,
  excludeVoucherNo?: string | null
): SyncedIncomeLineItem[] {
  const isoDate = normalizeAuditDate(voucher.depositDate);
  const nowIso = new Date().toISOString();
  const targetVNo = String(voucher.voucherNo || "").trim();
  const targetVNoUpper = targetVNo.toUpperCase();
  const prevVNoUpper = String(excludeVoucherNo || "").trim().toUpperCase();

  // ১. বিদ্যমান রেকর্ড থেকে একই ভাউচারের সব পুরোনো সারি মুছে Map দিয়ে ডুপ্লিকেটমুক্ত রাখা
  const existingMap = new Map<string, SyncedIncomeLineItem>();
  try {
    const raw = localStorage.getItem("BIMDT_MASTER_INCOME_VOUCHERS_V1");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((item: any) => {
          if (!item || item.isDeleted) return;
          const itemVNo = String(item.voucherNo || "").trim();
          const itemVNoUpper = itemVNo.toUpperCase();
          if (targetVNoUpper && itemVNoUpper === targetVNoUpper) return;
          if (prevVNoUpper && itemVNoUpper === prevVNoUpper) return;
          const head = String(item.feeHead || item.headName || "অন্যান্য ফি").trim();
          const uniqueKey = buildVoucherHeadUniqueKey(itemVNo, head);
          existingMap.set(uniqueKey, { ...item, id: uniqueKey, voucherNo: itemVNo, feeHead: head, headName: head });
        });
      }
    }
  } catch {}

  // ২. নতুন / সংশোধিত লাইন-আইটেম নির্ধারিত কম্পোজিট কি (voucherNo__feeHead) সহ তৈরি (ZERO Date.now())
  const newEntryMap = new Map<string, SyncedIncomeLineItem>();
  voucher.rows
    .filter((r) => parseSafeAuditNumber(r.paidNow) > 0)
    .forEach((r) => {
      const head = String(r.headName || "অন্যান্য ফি").trim();
      const uniqueKey = buildVoucherHeadUniqueKey(targetVNo, head);
      newEntryMap.set(uniqueKey, {
        id: uniqueKey,
        voucherNo: targetVNo,
        studentId: voucher.studentId,
        studentName: voucher.studentName,
        courseName: voucher.courseName,
        batchNo: voucher.batchNo || "",
        mobile: voucher.mobile || "",
        paymentMethod: voucher.paymentMethod || "নগদ (Cash)",
        feeType: voucher.feeType,
        feeHead: head,
        headName: head,
        paidAmount: parseSafeAuditNumber(r.paidNow),
        waiverAmount: parseSafeAuditNumber(r.waiverNow || 0),
        depositDate: isoDate,
        date: isoDate,
        isDeleted: false,
        createdAt: nowIso
      });
    });

  const updatedMaster = [
    ...Array.from(newEntryMap.values()),
    ...Array.from(existingMap.values())
  ];

  try {
    localStorage.setItem("BIMDT_MASTER_INCOME_VOUCHERS_V1", JSON.stringify(updatedMaster));
  } catch {}

  // অডিট স্টেটমেন্ট ও শিক্ষার্থী লেজারকে সাথে সাথে লাইভ আপডেট করার ইভেন্ট
  window.dispatchEvent(new Event("storage"));
  window.dispatchEvent(new Event("bimdt_income_audit_sync"));

  return updatedMaster;
}

// আয়-ব্যয় অডিট স্টেটমেন্ট ও হিসাব ব্যালেন্স-এর জন্য সব সিঙ্ককৃত আয় লাইন-আইটেম ডুপ্লিকেটমুক্তভাবে লোড করা
export function loadAllSyncedIncomeVouchers(): SyncedIncomeLineItem[] {
  const mergedMap = new Map<string, SyncedIncomeLineItem>();
  const voucherSeen = new Set<string>();

  // অগ্রাধিকার ক্রম: BIMDT_MASTER_INCOME_VOUCHERS_V1 -> bimdt_income_vouchers -> bimdt_fee_collections
  INCOME_SYNC_KEYS.forEach((key) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return;

      const batchByVoucher = new Map<string, SyncedIncomeLineItem[]>();

      list.forEach((item) => {
        const extracted = extractLineItemsFromRecord(item);
        extracted.forEach((line) => {
          const vKey = String(line.voucherNo || line.id || "").trim().toUpperCase();
          if (!vKey || voucherSeen.has(vKey)) return;
          if (!batchByVoucher.has(vKey)) batchByVoucher.set(vKey, []);
          batchByVoucher.get(vKey)!.push(line);
        });
      });

      batchByVoucher.forEach((lines, vKey) => {
        voucherSeen.add(vKey);
        lines.forEach((line) => {
          const uniqueKey = buildVoucherHeadUniqueKey(line.voucherNo, line.feeHead || line.headName);
          mergedMap.set(uniqueKey, { ...line, id: uniqueKey });
        });
      });
    } catch {}
  });

  return Array.from(mergedMap.values()).sort((a, b) => (b.depositDate || "").localeCompare(a.depositDate || ""));
}

// মাস ও সাল অনুযায়ী খাতভিত্তিক আয় বিবরণী (Credit) ও মোট আয় হিসাব করা
export function buildCreditAuditSummary(
  vouchers: any[],
  filterMonth?: number, // 1-12
  filterYear?: number
) {
  const filtered = vouchers.filter((v) => {
    if (!filterMonth || !filterYear) return true;
    const d = normalizeAuditDate(v.depositDate || v.date);
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
    const [y, m] = d.split("-").map(Number);
    return y === filterYear && m === filterMonth;
  });

  const headMap: Record<string, { headName: string; voucherSet: Set<string>; totalAmount: number }> = {};

  filtered.forEach((v) => {
    const head = v.feeHead || v.headName || "অন্যান্য ফি";
    if (!headMap[head]) {
      headMap[head] = { headName: head, voucherSet: new Set(), totalAmount: 0 };
    }
    headMap[head].voucherSet.add(v.voucherNo || v.id);
    headMap[head].totalAmount += parseSafeAuditNumber(v.paidAmount);
  });

  const creditHeads = Object.values(headMap).map((h) => ({
    headName: h.headName,
    voucherCount: h.voucherSet.size,
    totalAmount: h.totalAmount
  }));

  const uniqueVouchers = new Set(filtered.map((v) => v.voucherNo || v.id));
  const totalCredit = filtered.reduce((sum, v) => sum + parseSafeAuditNumber(v.paidAmount), 0);

  return {
    filteredVouchers: filtered,
    creditHeads,
    totalVoucherCount: uniqueVouchers.size,
    totalCredit
  };
}
