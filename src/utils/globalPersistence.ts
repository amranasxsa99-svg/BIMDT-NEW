// =========================================================================
// BIMDT ERP - GLOBAL PERSISTENCE ENGINE (Lifted State + LocalStorage + Memory Singleton)
// =========================================================================

export const PERMANENT_KEYS = {
  APPS: "BIMDT_PERMANENT_APPS_V1",
  ADMS: "BIMDT_PERMANENT_ADMS_V1",
  FEE_VOUCHERS: "BIMDT_PERMANENT_FEE_VOUCHERS_V1",
  EXPENSE_VOUCHERS: "BIMDT_PERMANENT_EXPENSE_VOUCHERS_V1",
  STORE_INVENTORY: "BIMDT_PERMANENT_STORE_INVENTORY_V1",
  DELIVERY_LOGS: "BIMDT_PERMANENT_DELIVERY_LOGS_V1",
  DAMAGED_LOGS: "BIMDT_PERMANENT_DAMAGED_LOGS_V1",
  LEAVE_RECORDS: "BIMDT_PERMANENT_LEAVE_RECORDS_V1",
  DISCIPLINARY_RECORDS: "BIMDT_PERMANENT_DISCIPLINARY_RECORDS_V1",
  TEACHERS: "BIMDT_PERMANENT_TEACHERS_V1",
  STAFF: "BIMDT_PERMANENT_STAFF_V1",
  LIBRARY_BOOKS: "BIMDT_PERMANENT_LIBRARY_BOOKS_V1",
  LIBRARY_ISSUES: "BIMDT_PERMANENT_LIBRARY_ISSUES_V1",
  QUESTION_BANK: "BIMDT_PERMANENT_QUESTION_BANK_V1",
  TIMETABLE: "BIMDT_PERMANENT_TIMETABLE_V1",
  CURRICULUM_COURSES: "BIMDT_PERMANENT_CURRICULUM_COURSES_V1",
} as const;

export const LEGACY_KEY_MAP: Record<string, string[]> = {
  [PERMANENT_KEYS.APPS]: [
    "BIMDT_MASTER_APPLICATIONS_V1",
    "BIMDT_SECURE_APPLICATIONS_FINAL_V1",
    "BIMDT_PERMANENT_APPS_FINAL",
    "BIMDT_APPLICATIONS_PERMANENT_MASTER_2026",
    "BIMDT_PERMANENT_APPLICATIONS_V3",
    "bimdt_applications_database_v2",
    "bimdt_applications_database",
    "bimdt_student_applications",
  ],
  [PERMANENT_KEYS.ADMS]: [
    "BIMDT_MASTER_ADMISSIONS_V1",
    "BIMDT_SECURE_ADMISSIONS_FINAL_V1",
    "BIMDT_PERMANENT_ADMS_FINAL",
    "BIMDT_ADMISSIONS_PERMANENT_MASTER_2026",
    "BIMDT_PERMANENT_ADMISSIONS_V3",
    "bimdt_student_profiles_v2",
    "bimdt_student_profiles",
    "bimdt_students_database",
    "bimdt_complete_admission_db",
    "bimdt_student_records",
    "admitted_students",
    "erp_students_list",
    "erp_iht_students_db",
  ],
  [PERMANENT_KEYS.FEE_VOUCHERS]: [
    "bimdt_income_vouchers",
    "bimdt_student_ledger_vouchers",
    "income_vouchers",
    "income_records",
    "bimdt_income_records",
    "erp_modern_income_db",
  ],
  [PERMANENT_KEYS.EXPENSE_VOUCHERS]: [
    "bimdt_expense_vouchers",
    "expense_records",
    "erp_expense_vouchers_list",
    "erp_integrated_expense_vouchers",
    "erp_manual_expense_vouchers",
    "erp_modern_expense_db",
  ],
  [PERMANENT_KEYS.STORE_INVENTORY]: [
    "bimdt_store_inventory",
    "erp_inventory_stock_items",
  ],
  [PERMANENT_KEYS.DELIVERY_LOGS]: [
    "bimdt_delivery_records",
    "bunc_delivery_records",
    "bimdt_store_deliveries",
    "erp_inventory_delivery_records",
  ],
  [PERMANENT_KEYS.DAMAGED_LOGS]: [
    "bimdt_damaged_return_logs",
    "bunc_damaged_logs",
    "erp_inventory_damaged_records",
  ],
  [PERMANENT_KEYS.LEAVE_RECORDS]: [
    "bimdt_leave_records",
    "erp_leave_records_v5",
  ],
  [PERMANENT_KEYS.DISCIPLINARY_RECORDS]: [
    "bimdt_disciplinary_records",
  ],
  [PERMANENT_KEYS.TEACHERS]: [
    "bimdt_teachers_list",
    "teachers_database",
    "erp_teachers_list",
    "bimdt_teacher_records",
  ],
  [PERMANENT_KEYS.STAFF]: [
    "bimdt_employee_records",
    "bimdt_staff_list",
    "erp_staff_list",
    "employees_database",
  ],
  [PERMANENT_KEYS.LIBRARY_BOOKS]: [
    "bimdt_library_books_db",
  ],
  [PERMANENT_KEYS.LIBRARY_ISSUES]: [
    "bimdt_library_issue_records",
    "bunc_book_issues",
  ],
  [PERMANENT_KEYS.QUESTION_BANK]: [
    "bimdt_question_bank_items",
    "erp_question_bank_items",
  ],
  [PERMANENT_KEYS.TIMETABLE]: [
    "bimdt_timetable",
  ],
  [PERMANENT_KEYS.CURRICULUM_COURSES]: [
    "bimdt_admin_courses",
    "bimdt_curriculum_courses",
  ],
};

const EXTRA_BACKUP_KEYS = [
  "bimdt_users",
  "bimdt_recycle_bin_v1",
  "erp_institution_info",
  "erp_inventory_categories",
  "bimdt_annual_leave_quota",
  "bimdt_student_contract_fees",
  "bimdt_institute_custom_fields",
  "bimdt_personal_custom_fields",
  "erp_staff_custom_fields",
  "bimdt_routine_timeslots",
  "bimdt_routine_dept",
  "bimdt_testimonial_template",
  "bimdt_purged_student_ids",
  "erp_active_global_session",
];

declare global {
  interface Window {
    __BIMDT_MASTER_DB__?: Record<string, any>;
    __BIMDT_DB__?: Record<string, any>;
    __BIMDT_PERMANENT_STORE__?: Record<string, any>;
  }
}

export function getMasterDbMemory(): Record<string, any> {
  if (typeof window === "undefined") return {};
  const existing =
    window.__BIMDT_MASTER_DB__ ||
    window.__BIMDT_DB__ ||
    window.__BIMDT_PERMANENT_STORE__ ||
    {};
  window.__BIMDT_MASTER_DB__ = existing;
  window.__BIMDT_DB__ = existing;
  window.__BIMDT_PERMANENT_STORE__ = existing;
  return existing;
}

export function safeLocalGet(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeLocalSet(key: string, value: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function stripHeavyMediaForMirror(data: any): any {
  if (!Array.isArray(data)) return data;
  return data.map((item) => {
    if (!item || typeof item !== "object") return item;
    const copy: Record<string, any> = { ...item };
    // Avoid duplicating large base64 photos across mirror keys to prevent 5MB QuotaExceededError
    if (typeof copy.photo === "string" && copy.photo.length > 15000) {
      delete copy.photo;
    }
    if (typeof copy.studentPhoto === "string" && copy.studentPhoto.length > 40000) {
      copy.studentPhoto = "";
    }
    if (typeof copy.avatarUrl === "string" && copy.avatarUrl.length > 40000) {
      copy.avatarUrl = "";
    }
    return copy;
  });
}

function safeParseJson<T>(raw: string | null): { ok: boolean; value?: T } {
  if (raw === null || raw === undefined || raw === "") {
    return { ok: false };
  }
  try {
    return { ok: true, value: JSON.parse(raw) as T };
  } catch {
    return { ok: false };
  }
}

export function isFactoryResetModeActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return (
      localStorage.getItem("bunc_clean_factory_mode") === "true" ||
      localStorage.getItem("bunc_erp_factory_reset_active") === "true" ||
      localStorage.getItem("bunc_system_factory_reset") === "true" ||
      localStorage.getItem("app_is_factory_reset") === "true"
    );
  } catch {
    return false;
  }
}

export function hasPermanentData(
  key: string,
  legacyKeys: string[] = LEGACY_KEY_MAP[key] || []
): boolean {
  const mem = getMasterDbMemory();
  if (Object.prototype.hasOwnProperty.call(mem, key) && mem[key] !== undefined) {
    return true;
  }
  if (typeof window !== "undefined") {
    try {
      if (localStorage.getItem(key) !== null) return true;
      for (const lKey of legacyKeys) {
        if (localStorage.getItem(lKey) !== null) return true;
      }
    } catch {}
  }
  return false;
}

/**
 * Loads permanent data synchronously from:
 * 1) window.__BIMDT_MASTER_DB__ / window.__BIMDT_DB__ (instantaneous in-memory singleton across unmounts)
 * 2) localStorage canonical key (BIMDT_PERMANENT_*_V1)
 * 3) legacy keys fallback (auto-migrates into memory + canonical key without wiping)
 * 4) defaultData (only if nothing saved yet)
 */
export function loadPermanentData<T>(
  key: string,
  defaultData: T,
  legacyKeys: string[] = LEGACY_KEY_MAP[key] || []
): T {
  const mem = getMasterDbMemory();

  if (Object.prototype.hasOwnProperty.call(mem, key) && mem[key] !== undefined) {
    // If memory holds an array with records, return immediately
    if (!Array.isArray(mem[key]) || mem[key].length > 0) {
      return mem[key] as T;
    }
  }

  if (typeof window !== "undefined") {
    try {
      const canonicalRaw = localStorage.getItem(key);
      const canonicalParsed = safeParseJson<T>(canonicalRaw);
      if (canonicalParsed.ok && canonicalParsed.value !== undefined) {
        // If canonical is non-empty array or non-array, use it directly
        if (!Array.isArray(canonicalParsed.value) || canonicalParsed.value.length > 0) {
          mem[key] = canonicalParsed.value;
          return canonicalParsed.value;
        }
      }

      // Check legacy keys — prefer a non-empty array if one exists, otherwise accept canonical/first valid array
      if (!isFactoryResetModeActive()) {
        let firstValidLegacy: { found: boolean; value?: T } = { found: false };
        for (const lKey of legacyKeys) {
          const raw = localStorage.getItem(lKey);
          const parsed = safeParseJson<T>(raw);
          if (parsed.ok && parsed.value !== undefined) {
            if (Array.isArray(parsed.value)) {
              if (parsed.value.length > 0) {
                mem[key] = parsed.value;
                try {
                  localStorage.setItem(key, JSON.stringify(parsed.value));
                } catch {
                  try {
                    localStorage.setItem(key, JSON.stringify(stripHeavyMediaForMirror(parsed.value)));
                  } catch {}
                }
                return parsed.value;
              }
              if (!firstValidLegacy.found) {
                firstValidLegacy = { found: true, value: parsed.value };
              }
            } else {
              mem[key] = parsed.value;
              try {
                localStorage.setItem(key, JSON.stringify(parsed.value));
              } catch {}
              return parsed.value;
            }
          }
        }

        if (canonicalParsed.ok && canonicalParsed.value !== undefined) {
          mem[key] = canonicalParsed.value;
          return canonicalParsed.value;
        }

        if (firstValidLegacy.found && firstValidLegacy.value !== undefined) {
          mem[key] = firstValidLegacy.value;
          return firstValidLegacy.value;
        }
      } else if (canonicalParsed.ok && canonicalParsed.value !== undefined) {
        mem[key] = canonicalParsed.value;
        return canonicalParsed.value;
      }
    } catch (err) {
      console.warn("loadPermanentData localStorage read warning:", key, err);
    }
  }

  if (Object.prototype.hasOwnProperty.call(mem, key) && mem[key] !== undefined) {
    return mem[key] as T;
  }

  return defaultData;
}

/**
 * Saves data simultaneously to:
 * 1) window.__BIMDT_MASTER_DB__ / window.__BIMDT_DB__[key] (full fidelity in memory)
 * 2) localStorage canonical key (full fidelity, or photo-trimmed fallback on QuotaExceededError)
 * 3) linked legacy keys (lightweight mirror fallback on QuotaExceededError so metadata ALWAYS syncs)
 */
export function savePermanentData<T>(
  key: string,
  data: T,
  legacyKeys: string[] = LEGACY_KEY_MAP[key] || []
): T {
  const mem = getMasterDbMemory();
  mem[key] = data;

  if (typeof window !== "undefined") {
    let serialized = "";
    try {
      serialized = JSON.stringify(data);
    } catch {
      return data;
    }

    let liteSerialized: string | null = null;
    const getLiteSerialized = () => {
      if (liteSerialized === null) {
        try {
          liteSerialized = JSON.stringify(stripHeavyMediaForMirror(data));
        } catch {
          liteSerialized = serialized;
        }
      }
      return liteSerialized;
    };

    try {
      localStorage.setItem(key, serialized);
    } catch (err) {
      console.warn("savePermanentData canonical write warning (retrying lite):", key, err);
      try {
        localStorage.setItem(key, getLiteSerialized());
      } catch {}
    }

    for (const lKey of legacyKeys) {
      mem[lKey] = data;
      try {
        localStorage.setItem(lKey, serialized);
      } catch {
        try {
          localStorage.setItem(lKey, getLiteSerialized());
        } catch {}
      }
    }
  }

  return data;
}

export interface MasterBackupFilePayload {
  format: "BIMDT_MASTER_DB_BACKUP_V1";
  appName: string;
  exportedAt: string;
  masterDb: Record<string, any>;
  extraStorage: Record<string, string>;
}

/**
 * Collects every canonical dataset + window.__BIMDT_MASTER_DB__ + settings into a downloadable JSON payload.
 */
export function exportMasterDatabaseJson(): MasterBackupFilePayload {
  const mem = getMasterDbMemory();
  const masterDb: Record<string, any> = {};

  for (const canonicalKey of Object.values(PERMANENT_KEYS)) {
    const data = loadPermanentData<any>(canonicalKey, mem[canonicalKey] ?? []);
    masterDb[canonicalKey] = data;
  }

  // Also include any custom keys currently cached in window.__BIMDT_MASTER_DB__
  for (const [k, v] of Object.entries(mem)) {
    if (!(k in masterDb)) {
      masterDb[k] = v;
    }
  }

  const extraStorage: Record<string, string> = {};
  if (typeof window !== "undefined") {
    for (const extraKey of EXTRA_BACKUP_KEYS) {
      try {
        const val = localStorage.getItem(extraKey);
        if (val !== null) {
          extraStorage[extraKey] = val;
        }
      } catch {}
    }
  }

  return {
    format: "BIMDT_MASTER_DB_BACKUP_V1",
    appName: "BIMDT ERP Management System",
    exportedAt: new Date().toISOString(),
    masterDb,
    extraStorage,
  };
}

/**
 * Restores a JSON backup file into window.__BIMDT_MASTER_DB__, localStorage (canonical + legacy),
 * and notifies all React subscribers without a page reload.
 */
export function importMasterDatabaseJson(rawInput: any): {
  success: boolean;
  restoredKeys: number;
  message: string;
  masterDb: Record<string, any>;
} {
  if (!rawInput || typeof rawInput !== "object") {
    return {
      success: false,
      restoredKeys: 0,
      message: "অবৈধ JSON ব্যাকআপ ফাইল! সঠিক BIMDT ব্যাকআপ ফাইল নির্বাচন করুন।",
      masterDb: {},
    };
  }

  const mem = getMasterDbMemory();
  let restoredKeys = 0;

  // Support both wrapped BIMDT_MASTER_DB_BACKUP_V1 format and direct key-value dictionary
  const incomingMaster: Record<string, any> =
    rawInput.format === "BIMDT_MASTER_DB_BACKUP_V1" && rawInput.masterDb
      ? rawInput.masterDb
      : rawInput.masterDb && typeof rawInput.masterDb === "object"
      ? rawInput.masterDb
      : rawInput;

  for (const [key, value] of Object.entries(incomingMaster)) {
    if (key === "format" || key === "appName" || key === "exportedAt" || key === "extraStorage") {
      continue;
    }
    const legacy = LEGACY_KEY_MAP[key] || [];
    savePermanentData(key, value, legacy);
    restoredKeys++;
  }

  if (rawInput.extraStorage && typeof rawInput.extraStorage === "object" && typeof window !== "undefined") {
    for (const [k, v] of Object.entries(rawInput.extraStorage)) {
      if (typeof v === "string") {
        try {
          localStorage.setItem(k, v);
          restoredKeys++;
        } catch {}
      }
    }
  }

  // Clear factory reset blockers if restoring real records
  if (typeof window !== "undefined" && restoredKeys > 0) {
    try {
      localStorage.removeItem("bunc_clean_factory_mode");
      localStorage.removeItem("bunc_erp_factory_reset_active");
      localStorage.removeItem("bunc_system_factory_reset");
      localStorage.removeItem("app_is_factory_reset");
    } catch {}

    window.dispatchEvent(new CustomEvent("bimdt_master_db_restored", { detail: { masterDb: mem } }));
    window.dispatchEvent(new Event("bimdt_student_database_updated"));
    window.dispatchEvent(new Event("bimdt_accounts_updated"));
    window.dispatchEvent(new Event("erp_accounts_updated"));
    window.dispatchEvent(new Event("erp_inventory_updated"));
    window.dispatchEvent(new Event("bimdt_leave_discipline_updated"));
    window.dispatchEvent(new Event("bimdt_hr_updated"));
    window.dispatchEvent(new Event("bimdt_library_updated"));
  }

  return {
    success: restoredKeys > 0,
    restoredKeys,
    message:
      restoredKeys > 0
        ? `সফলভাবে ${restoredKeys}টি ডাটাবেজ সেকশন পুনরুদ্ধার করা হয়েছে!`
        : "ব্যাকআপ ফাইলে পুনরুদ্ধারযোগ্য কোনো ডাটা পাওয়া যায়নি।",
    masterDb: mem,
  };
}
