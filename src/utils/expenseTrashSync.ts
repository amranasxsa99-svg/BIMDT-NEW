// =========================================================================
// BIMDT ERP - Expense Voucher Soft Delete, Recycle Bin & Audit Live Sync
// =========================================================================

export const EXPENSE_TRASH_KEY = "bimdt_expense_trash";

export const EXPENSE_ACTIVE_SYNC_KEYS = [
  "bimdt_expense_vouchers",
  "BIMDT_MASTER_EXPENSE_VOUCHERS_V1",
  "BIMDT_PERMANENT_EXPENSE_VOUCHERS_V1",
  "erp_manual_expense_vouchers",
  "erp_modern_expense_db"
] as const;

export function getExpenseVoucherIdentifiers(v: any): string[] {
  if (!v || typeof v !== "object") return [];
  const ids: string[] = [];
  const vNo = String(v.voucherNo || "").trim();
  const vId = String(v.id || "").trim();
  if (vNo) ids.push(vNo);
  if (vId && vId !== vNo) ids.push(vId);
  return ids;
}

export function isSameExpenseVoucher(a: any, b: any): boolean {
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const aNo = String(a.voucherNo || "").trim();
  const bNo = String(b.voucherNo || "").trim();
  if (aNo && bNo && aNo === bNo) return true;
  const aId = String(a.id || "").trim();
  const bId = String(b.id || "").trim();
  if (aId && bId && aId === bId) return true;
  return false;
}

export function loadExpenseTrash(): any[] {
  try {
    const raw = localStorage.getItem(EXPENSE_TRASH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item === "object") : [];
  } catch {
    return [];
  }
}

export function saveExpenseTrash(list: any[]): void {
  try {
    localStorage.setItem(EXPENSE_TRASH_KEY, JSON.stringify(list));
  } catch {}
}

export function getDeletedExpenseIdSet(): Set<string> {
  const set = new Set<string>();
  const trash = loadExpenseTrash();
  trash.forEach((item) => {
    getExpenseVoucherIdentifiers(item).forEach((id) => set.add(id));
  });
  return set;
}

export function filterOutDeletedExpenseVouchers<T = any>(list: T[]): T[] {
  if (!Array.isArray(list)) return [];
  const deletedIds = getDeletedExpenseIdSet();
  return list.filter((item: any) => {
    if (!item || typeof item !== "object") return false;
    if (item.isDeleted === true) return false;
    const ids = getExpenseVoucherIdentifiers(item);
    return !ids.some((id) => deletedIds.has(id));
  });
}

export function syncActiveExpenseKeys(activeList: any[]): void {
  const cleanActive = Array.isArray(activeList)
    ? activeList.filter((item) => item && typeof item === "object" && !item.isDeleted)
    : [];

  EXPENSE_ACTIVE_SYNC_KEYS.forEach((key) => {
    try {
      localStorage.setItem(key, JSON.stringify(cleanActive));
    } catch {}
  });
}

export function dispatchExpenseAuditSync(): void {
  try {
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new Event("bimdt_expenses_updated"));
    window.dispatchEvent(new Event("bimdt_expense_audit_sync"));
  } catch {}
}

export function softDeleteExpenseVoucher(
  targetVoucher: any,
  currentActiveList: any[]
): { activeList: any[]; trashList: any[] } {
  const deletedEntry = {
    ...targetVoucher,
    isDeleted: true,
    deletedAt: new Date().toISOString()
  };

  const prevTrash = loadExpenseTrash();
  const nextTrash = [
    deletedEntry,
    ...prevTrash.filter((item) => !isSameExpenseVoucher(item, targetVoucher))
  ];
  saveExpenseTrash(nextTrash);

  const nextActive = (Array.isArray(currentActiveList) ? currentActiveList : []).filter(
    (item) => item && !item.isDeleted && !isSameExpenseVoucher(item, targetVoucher)
  );
  syncActiveExpenseKeys(nextActive);
  dispatchExpenseAuditSync();

  return { activeList: nextActive, trashList: nextTrash };
}

export function restoreExpenseVoucher(
  targetVoucher: any,
  currentActiveList: any[]
): { activeList: any[]; trashList: any[] } {
  const prevTrash = loadExpenseTrash();
  const nextTrash = prevTrash.filter((item) => !isSameExpenseVoucher(item, targetVoucher));
  saveExpenseTrash(nextTrash);

  const { deletedAt: _removedDeletedAt, ...rest } = targetVoucher || {};
  const restoredEntry = {
    ...rest,
    isDeleted: false
  };

  const prevActive = Array.isArray(currentActiveList) ? currentActiveList : [];
  const nextActive = [
    restoredEntry,
    ...prevActive.filter((item) => item && !item.isDeleted && !isSameExpenseVoucher(item, targetVoucher))
  ];
  syncActiveExpenseKeys(nextActive);
  dispatchExpenseAuditSync();

  return { activeList: nextActive, trashList: nextTrash };
}

export function permanentlyDeleteExpenseVoucher(targetVoucher: any): any[] {
  const prevTrash = loadExpenseTrash();
  const nextTrash = prevTrash.filter((item) => !isSameExpenseVoucher(item, targetVoucher));
  saveExpenseTrash(nextTrash);

  // কোনো স্টোরেজ কি-তে অবশিষ্ট কপি থাকলে সেটিও পরিষ্কার করা
  EXPENSE_ACTIVE_SYNC_KEYS.forEach((key) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      const cleaned = parsed.filter((item) => !isSameExpenseVoucher(item, targetVoucher));
      if (cleaned.length !== parsed.length) {
        localStorage.setItem(key, JSON.stringify(cleaned));
      }
    } catch {}
  });

  dispatchExpenseAuditSync();
  return nextTrash;
}
