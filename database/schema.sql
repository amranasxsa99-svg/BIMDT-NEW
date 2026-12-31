-- ============================================================================
-- BIMDT ERP - Offline Local SQLite Database Schema (v1)
-- Bhairab Institute of Medical & Dental Technology
-- Compatible with Windows x64 and x86 (IA32) via sql.js (SQLite 3 WASM)
-- ============================================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  display_name TEXT NOT NULL DEFAULT 'Administrator',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS kv_store (
  storage_key TEXT PRIMARY KEY,
  json_value TEXT NOT NULL,
  checksum TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL UNIQUE,
  roll TEXT,
  reg_no TEXT,
  name_bn TEXT,
  name_en TEXT,
  course_name TEXT,
  session TEXT,
  batch_no TEXT,
  mobile TEXT,
  admission_date TEXT,
  total_contract_fee REAL NOT NULL DEFAULT 0,
  monthly_fee REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active',
  is_deleted INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  application_no TEXT NOT NULL UNIQUE,
  student_name TEXT,
  course_name TEXT,
  session TEXT,
  mobile TEXT,
  status TEXT NOT NULL DEFAULT 'Pending',
  is_deleted INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL UNIQUE,
  staff_type TEXT NOT NULL DEFAULT 'teacher',
  name TEXT,
  designation TEXT,
  department TEXT,
  phone TEXT,
  status TEXT NOT NULL DEFAULT 'Active',
  is_deleted INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS income_vouchers (
  composite_key TEXT PRIMARY KEY,
  voucher_no TEXT NOT NULL,
  student_id TEXT,
  fee_head TEXT NOT NULL,
  fee_type TEXT NOT NULL DEFAULT 'contract',
  paid_amount REAL NOT NULL DEFAULT 0,
  waiver_amount REAL NOT NULL DEFAULT 0,
  deposit_date TEXT,
  payment_method TEXT,
  is_deleted INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES students(student_id) ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS expense_vouchers (
  id TEXT PRIMARY KEY,
  voucher_no TEXT NOT NULL UNIQUE,
  expense_date TEXT,
  category TEXT,
  description TEXT,
  amount REAL NOT NULL DEFAULT 0,
  is_deleted INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id TEXT PRIMARY KEY,
  attendance_date TEXT NOT NULL,
  student_id TEXT NOT NULL,
  status TEXT NOT NULL,
  mode TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(attendance_date, student_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  details TEXT,
  actor TEXT NOT NULL DEFAULT 'system',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS backup_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  sha256 TEXT,
  backup_type TEXT NOT NULL DEFAULT 'manual',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_students_course ON students(course_name);
CREATE INDEX IF NOT EXISTS idx_students_status ON students(status, is_deleted);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status, is_deleted);
CREATE INDEX IF NOT EXISTS idx_staff_type_status ON staff(staff_type, status, is_deleted);
CREATE INDEX IF NOT EXISTS idx_income_voucher_no ON income_vouchers(voucher_no);
CREATE INDEX IF NOT EXISTS idx_income_deposit_date ON income_vouchers(deposit_date);
CREATE INDEX IF NOT EXISTS idx_income_student_id ON income_vouchers(student_id);
CREATE INDEX IF NOT EXISTS idx_expense_date ON expense_vouchers(expense_date, is_deleted);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(attendance_date);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
