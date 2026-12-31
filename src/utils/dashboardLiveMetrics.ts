import {
  loadAllSyncedIncomeVouchers,
  normalizeAuditDate,
  parseSafeAuditNumber,
} from "./incomeAuditSync";

export const DASHBOARD_SYNC_EVENTS = [
  "storage",
  "focus",
  "bimdt_income_audit_sync",
  "bimdt_student_database_updated",
  "bimdt_staff_updated",
  "bimdt_attendance_updated",
  // Existing module-level broadcast aliases in BIMDT ERP
  "bimdt_students_updated",
  "bimdt_teachers_updated",
  "bimdt_employees_updated",
  "teacher_registered",
  "bimdt_income_updated",
  "bimdt_vouchers_updated",
  "bimdt_db_purged",
] as const;

const PRIMARY_STUDENT_KEYS = [
  "BIMDT_SECURE_ADMISSIONS_FINAL_V1",
  "bimdt_students_database",
  "bimdt_student_profiles",
] as const;

const FALLBACK_STUDENT_KEYS = [
  "BIMDT_PERMANENT_ADMS_FINAL",
] as const;

const PRIMARY_TEACHER_KEYS = [
  "bimdt_teachers_staff",
  "bimdt_teachers",
  "bimdt_teachers_list",
  "teachers_database",
] as const;

const FALLBACK_TEACHER_KEYS = [
  "erp_teachers_list",
  "bimdt_teacher_records",
] as const;

const PRIMARY_STAFF_KEYS = [
  "BIMDT_STAFF_DATABASE_V1",
  "bimdt_employees",
  "bimdt_staff_list",
  "employees_database",
] as const;

const FALLBACK_STAFF_KEYS = [
  "erp_staff_list",
  "bimdt_employee_records",
] as const;

const INACTIVE_STUDENT_STATUSES = new Set([
  "inactive",
  "passed_out",
  "passed out",
  "passedout",
  "left",
  "archived",
  "trashed",
  "deleted",
  "dropped",
  "drop_out",
  "dropout",
]);

const INACTIVE_STAFF_STATUSES = new Set([
  "inactive",
  "resigned",
  "terminated",
  "archived",
  "trashed",
  "deleted",
  "left",
  "suspended",
]);

export interface DashboardLiveMetrics {
  activeStudentsCount: number;
  totalStudentsCountAll: number;
  studentProgressPct: number;
  activeStaffCount: number;
  activeTeachersCount: number;
  activeEmployeesCount: number;
  totalStaffCountAll: number;
  staffProgressPct: number;
  collectedThisMonth: number;
  expectedMonthlyTarget: number;
  monthlyCollectionRate: number;
  attendancePresentToday: number;
  attendanceTotalMarkedToday: number;
  todayAttendanceRate: number;
  hasAttendanceToday: boolean;
  todayKey: string;
}

function safeReadJson(key: string): { exists: boolean; value: any } {
  try {
    if (typeof window === "undefined") return { exists: false, value: null };
    const raw = window.localStorage.getItem(key);
    if (raw === null) return { exists: false, value: null };
    return { exists: true, value: JSON.parse(raw) };
  } catch {
    return { exists: false, value: null };
  }
}

function normalizeId(val: any): string {
  return String(val ?? "").trim().toUpperCase();
}

function isDeletedRecord(record: any): boolean {
  if (!record || typeof record !== "object") return true;
  if (
    record.isDeleted === true ||
    record.isTrashed === true ||
    record.deleted === true ||
    record.inTrash === true
  ) {
    return true;
  }
  const st = String(record.status || "").trim().toLowerCase();
  if (st === "deleted" || st === "trashed") return true;
  return false;
}

function isInactiveStudent(record: any): boolean {
  const candidates = [
    record?.status,
    record?.studentStatus,
    record?.academicStatus,
  ];
  return candidates.some((val) => {
    const normalized = String(val ?? "").trim().toLowerCase();
    return normalized !== "" && INACTIVE_STUDENT_STATUSES.has(normalized);
  });
}

function isInactiveStaff(record: any): boolean {
  const candidates = [
    record?.status,
    record?.employmentStatus,
    record?.staffStatus,
  ];
  return candidates.some((val) => {
    const normalized = String(val ?? "").trim().toLowerCase();
    return normalized !== "" && INACTIVE_STAFF_STATUSES.has(normalized);
  });
}

function getStudentDedupKey(record: any): string {
  const primary =
    record?.studentId ||
    record?.roll ||
    record?.rollNo ||
    record?.id ||
    record?.regNo;
  const norm = normalizeId(primary);
  if (norm) return norm;
  const name = String(record?.nameBangla || record?.name || record?.studentName || "").trim().toLowerCase();
  const phone = String(record?.mobile || record?.phone || "").trim();
  if (name || phone) return `${name}__${phone}`;
  return "";
}

function getStaffDedupKey(record: any): string {
  const primary =
    record?.employeeId ||
    record?.teacherId ||
    record?.staffId ||
    record?.id;
  const norm = normalizeId(primary);
  if (norm) return norm;
  const name = String(record?.nameBn || record?.name || record?.nameEn || "").trim().toLowerCase();
  const phone = String(record?.phone || record?.mobile || "").trim();
  if (name || phone) return `${name}__${phone}`;
  return "";
}

function getStudentMonthlyFee(student: any): number {
  const direct = parseSafeAuditNumber(
    student?.monthlyFee ?? student?.monthlyTuitionFee ?? student?.monthlyRate ?? 0
  );
  if (direct > 0) return direct;

  const durationYears = parseSafeAuditNumber(student?.feeDurationYears) || 4;
  const totalMonths = Math.max(1, durationYears * 12);

  const feeList =
    (Array.isArray(student?.contractFees) && student.contractFees.length > 0 && student.contractFees) ||
    (Array.isArray(student?.feeStructure) && student.feeStructure.length > 0 && student.feeStructure) ||
    (Array.isArray(student?.feeSectors) && student.feeSectors.length > 0 && student.feeSectors) ||
    null;

  if (feeList) {
    const sum = feeList.reduce((acc: number, row: any) => {
      if (!row || typeof row !== "object") return acc;
      const rate = parseSafeAuditNumber(row.monthlyRate);
      if (rate > 0) return acc + rate;
      const amt = parseSafeAuditNumber(row.amount ?? row.totalFee ?? 0);
      if (amt > 0) return acc + Math.round(amt / totalMonths);
      return acc;
    }, 0);
    if (sum > 0) return sum;
  }

  const totalContract = parseSafeAuditNumber(
    student?.totalContractFee ?? student?.totalFee ?? student?.contractAmount ?? 0
  );
  if (totalContract > 0) return Math.round(totalContract / totalMonths);

  return 0;
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function loadActiveStudents() {
  const studentMap = new Map<string, any>();
  const deletedKeys = new Set<string>();
  let anyPrimaryFound = false;

  const ingestArray = (list: any[]) => {
    list.forEach((item) => {
      if (!item || typeof item !== "object") return;
      const key = getStudentDedupKey(item);
      if (!key) return;
      if (isDeletedRecord(item)) {
        deletedKeys.add(key);
        studentMap.delete(key);
        return;
      }
      if (deletedKeys.has(key)) return;
      if (!studentMap.has(key)) {
        studentMap.set(key, item);
      }
    });
  };

  PRIMARY_STUDENT_KEYS.forEach((storageKey) => {
    const { exists, value } = safeReadJson(storageKey);
    if (exists && Array.isArray(value)) {
      anyPrimaryFound = true;
      ingestArray(value);
    }
  });

  if (!anyPrimaryFound) {
    FALLBACK_STUDENT_KEYS.forEach((storageKey) => {
      const { exists, value } = safeReadJson(storageKey);
      if (exists && Array.isArray(value)) {
        ingestArray(value);
      }
    });
  }

  const allStudents = Array.from(studentMap.values());
  const activeStudents = allStudents.filter((s) => !isInactiveStudent(s));

  return {
    allStudents,
    activeStudents,
  };
}

function loadActiveStaffGroup(
  primaryKeys: readonly string[],
  fallbackKeys: readonly string[],
  seenKeys: Set<string>
): { allCount: number; activeCount: number } {
  const groupMap = new Map<string, any>();
  const deletedKeys = new Set<string>();
  let anyPrimaryFound = false;

  const ingestArray = (list: any[]) => {
    list.forEach((item) => {
      if (!item || typeof item !== "object") return;
      const key = getStaffDedupKey(item);
      if (!key) return;
      if (isDeletedRecord(item)) {
        deletedKeys.add(key);
        groupMap.delete(key);
        return;
      }
      if (deletedKeys.has(key) || seenKeys.has(key)) return;
      if (!groupMap.has(key)) {
        groupMap.set(key, item);
      }
    });
  };

  primaryKeys.forEach((storageKey) => {
    const { exists, value } = safeReadJson(storageKey);
    if (exists && Array.isArray(value)) {
      anyPrimaryFound = true;
      ingestArray(value);
    }
  });

  if (!anyPrimaryFound) {
    fallbackKeys.forEach((storageKey) => {
      const { exists, value } = safeReadJson(storageKey);
      if (exists && Array.isArray(value)) {
        ingestArray(value);
      }
    });
  }

  groupMap.forEach((_, key) => seenKeys.add(key));
  const records = Array.from(groupMap.values());
  const active = records.filter((r) => !isInactiveStaff(r));

  return {
    allCount: records.length,
    activeCount: active.length,
  };
}

function isPresentStatus(entry: any): boolean {
  if (entry === true) return true;
  if (entry && typeof entry === "object") {
    if (entry.isPresent === true || entry.present === true) return true;
    const s = String(entry.status || entry.attendance || entry.mark || "").trim().toLowerCase();
    return s === "present" || s === "p" || s === "উপস্থিত";
  }
  const s = String(entry ?? "").trim().toLowerCase();
  return s === "present" || s === "p" || s === "উপস্থিত";
}

function loadTodayAttendance(todayKey: string): {
  presentCount: number;
  totalMarkedToday: number;
} {
  const markedMap = new Map<string, boolean>();
  const storageKeys = [
    "bimdt_attendance_records",
    "BIMDT_ATTENDANCE_V1",
    `bimdt_attendance_${todayKey}`,
    todayKey,
  ];

  const ingestRecordArray = (arr: any[], assumeToday: boolean) => {
    arr.forEach((rec, idx) => {
      if (!rec || typeof rec !== "object" || isDeletedRecord(rec)) return;
      if (!assumeToday) {
        const recDate = normalizeAuditDate(
          rec.date || rec.attendanceDate || rec.day || rec.markedAt || rec.createdAt || ""
        );
        if (recDate !== todayKey) return;
      }
      const key =
        normalizeId(rec.studentId || rec.roll || rec.id || rec.employeeId) ||
        `IDX_${idx}`;
      if (!markedMap.has(key)) {
        markedMap.set(key, isPresentStatus(rec));
      }
    });
  };

  const ingestStatusMap = (obj: Record<string, any>) => {
    Object.entries(obj).forEach(([k, v]) => {
      const normKey = normalizeId(k);
      if (!normKey || markedMap.has(normKey)) return;
      if (v && typeof v === "object" && isDeletedRecord(v)) return;
      markedMap.set(normKey, isPresentStatus(v));
    });
  };

  storageKeys.forEach((storageKey) => {
    const { exists, value } = safeReadJson(storageKey);
    if (!exists || value === null || value === undefined) return;
    const isDateSpecificKey = storageKey === todayKey || storageKey === `bimdt_attendance_${todayKey}`;

    if (Array.isArray(value)) {
      ingestRecordArray(value, isDateSpecificKey);
      return;
    }

    if (typeof value === "object") {
      if (isDateSpecificKey) {
        if (Array.isArray(value.records)) {
          ingestRecordArray(value.records, true);
        } else {
          ingestStatusMap(value);
        }
        return;
      }

      if (todayKey in value) {
        const todaySlice = value[todayKey];
        if (Array.isArray(todaySlice)) {
          ingestRecordArray(todaySlice, true);
        } else if (todaySlice && typeof todaySlice === "object") {
          ingestStatusMap(todaySlice);
        }
      }
    }
  });

  let presentCount = 0;
  markedMap.forEach((present) => {
    if (present) presentCount += 1;
  });

  return {
    presentCount,
    totalMarkedToday: markedMap.size,
  };
}

export function computeDashboardLiveMetrics(): DashboardLiveMetrics {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-12
  const todayKey = getTodayDateKey();

  // 1. মোট শিক্ষার্থী (Active/Running Admitted Students)
  const { allStudents, activeStudents } = loadActiveStudents();
  const activeStudentsCount = activeStudents.length;
  const totalStudentsCountAll = allStudents.length;
  const studentProgressPct =
    totalStudentsCountAll > 0
      ? Math.min(100, Math.round((activeStudentsCount / totalStudentsCountAll) * 100))
      : 0;

  // 2. সক্রিয় শিক্ষক ও কর্মকর্তা (Active Teachers & Staff)
  const seenStaffKeys = new Set<string>();
  const teachersGroup = loadActiveStaffGroup(
    PRIMARY_TEACHER_KEYS,
    FALLBACK_TEACHER_KEYS,
    seenStaffKeys
  );
  const staffGroup = loadActiveStaffGroup(
    PRIMARY_STAFF_KEYS,
    FALLBACK_STAFF_KEYS,
    seenStaffKeys
  );
  const activeTeachersCount = teachersGroup.activeCount;
  const activeEmployeesCount = staffGroup.activeCount;
  const activeStaffCount = activeTeachersCount + activeEmployeesCount;
  const totalStaffCountAll = teachersGroup.allCount + staffGroup.allCount;
  const staffProgressPct =
    totalStaffCountAll > 0
      ? Math.min(100, Math.round((activeStaffCount / totalStaffCountAll) * 100))
      : 0;

  // 3. মাসিক ফি আদায় হার (Current Month Synced Income vs Active Students' Monthly Target)
  const syncedVouchers = loadAllSyncedIncomeVouchers();
  const collectedThisMonth = syncedVouchers.reduce((sum, v) => {
    if (!v || v.isDeleted) return sum;
    const d = normalizeAuditDate(v.depositDate || v.date);
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return sum;
    const [y, m] = d.split("-").map(Number);
    if (y === currentYear && m === currentMonth) {
      return sum + parseSafeAuditNumber(v.paidAmount);
    }
    return sum;
  }, 0);

  const expectedMonthlyTarget = activeStudents.reduce(
    (sum, student) => sum + getStudentMonthlyFee(student),
    0
  );

  const monthlyCollectionRate =
    expectedMonthlyTarget > 0
      ? Math.min(100, (collectedThisMonth / expectedMonthlyTarget) * 100)
      : 0;

  // 4. আজকের উপস্থিতির হার (Today's Attendance)
  const { presentCount, totalMarkedToday } = loadTodayAttendance(todayKey);
  const hasAttendanceToday = totalMarkedToday > 0;
  const todayAttendanceRate = hasAttendanceToday
    ? Math.min(100, (presentCount / totalMarkedToday) * 100)
    : 0;

  return {
    activeStudentsCount,
    totalStudentsCountAll,
    studentProgressPct,
    activeStaffCount,
    activeTeachersCount,
    activeEmployeesCount,
    totalStaffCountAll,
    staffProgressPct,
    collectedThisMonth,
    expectedMonthlyTarget,
    monthlyCollectionRate,
    attendancePresentToday: presentCount,
    attendanceTotalMarkedToday: totalMarkedToday,
    todayAttendanceRate,
    hasAttendanceToday,
    todayKey,
  };
}
