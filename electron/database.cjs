const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SCHEMA_VERSION = 1;
const DB_FILENAME = 'bimdt_erp.sqlite';
const MAX_AUTO_BACKUPS = 14;
const SQLITE_HEADER = Buffer.from('SQLite format 3\0', 'utf8');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function sha256Hex(bufferOrText) {
  return crypto.createHash('sha256').update(bufferOrText).digest('hex');
}

function hashPassword(plainPassword, existingSalt) {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
  return { hash: derived, salt };
}

function verifyPasswordHash(plainPassword, expectedHash, salt) {
  if (!plainPassword || !expectedHash || !salt) return false;
  const { hash } = hashPassword(plainPassword, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function isValidSqliteBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 100) return false;
  return buffer.subarray(0, 16).equals(SQLITE_HEADER);
}

function resolveDataDirectories(app) {
  const portableExecDir = process.env.PORTABLE_EXECUTABLE_DIR;
  const exeDir = path.dirname(app.getPath('exe'));
  const portableFlagExists = fs.existsSync(path.join(exeDir, 'portable.flag'));
  const isPortable = Boolean(portableExecDir) || portableFlagExists;

  let baseDir;
  if (isPortable) {
    baseDir = path.join(portableExecDir || exeDir, 'BIMDT_Data');
  } else if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    baseDir = path.join(process.env.LOCALAPPDATA, 'BIMDT_ERP');
  } else {
    baseDir = path.join(app.getPath('userData'), 'BIMDT_ERP');
  }

  const dirs = {
    isPortable,
    edition: isPortable ? 'portable' : 'installed',
    baseDir,
    dataDir: path.join(baseDir, 'data'),
    backupDir: path.join(baseDir, 'backups'),
    logDir: path.join(baseDir, 'logs'),
    exportDir: path.join(baseDir, 'exports'),
    dbPath: path.join(baseDir, 'data', DB_FILENAME),
    logPath: path.join(baseDir, 'logs', 'bimdt_erp.log'),
  };

  Object.values(dirs).forEach((val) => {
    if (typeof val === 'string' && !val.endsWith('.sqlite') && !val.endsWith('.log') && val !== 'portable' && val !== 'installed') {
      ensureDir(val);
    }
  });

  return dirs;
}

class LocalSqliteDatabase {
  constructor(app, projectRoot) {
    this.app = app;
    this.projectRoot = projectRoot;
    this.dirs = resolveDataDirectories(app);
    this.SQL = null;
    this.db = null;
    this.saveQueue = Promise.resolve();
  }

  log(level, message, details = '') {
    try {
      const line = `[${new Date().toISOString()}] [${level}] ${message}${details ? ' | ' + String(details) : ''}\n`;
      fs.appendFileSync(this.dirs.logPath, line, 'utf8');
    } catch {
      // Never crash the app over logging failure
    }
  }

  resolveWasmPath() {
    const candidates = [
      path.join(this.projectRoot, 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm'),
      path.join(this.projectRoot, 'database', 'sql-wasm.wasm'),
    ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) return candidate;
    }
    return undefined;
  }

  async init() {
    const initSqlJs = require('sql.js');
    const wasmPath = this.resolveWasmPath();
    this.SQL = await initSqlJs(
      wasmPath ? { locateFile: () => wasmPath } : undefined
    );

    if (fs.existsSync(this.dirs.dbPath)) {
      const existingBytes = fs.readFileSync(this.dirs.dbPath);
      if (isValidSqliteBuffer(existingBytes)) {
        this.db = new this.SQL.Database(existingBytes);
        this.log('INFO', 'Loaded existing SQLite database', this.dirs.dbPath);
      } else {
        const corruptCopy = `${this.dirs.dbPath}.corrupt.${Date.now()}`;
        fs.copyFileSync(this.dirs.dbPath, corruptCopy);
        this.log('ERROR', 'Existing DB header invalid; moved aside and recreating', corruptCopy);
        this.db = new this.SQL.Database();
      }
    } else {
      this.db = new this.SQL.Database();
      this.log('INFO', 'Initialized new SQLite database', this.dirs.dbPath);
    }

    this.applySchemaAndMigrations();
    this.ensureDefaultAdminUser();
    this.persistSync();
    this.createAutoBackupIfNeeded();
    return this.getStats();
  }

  applySchemaAndMigrations() {
    const schemaPath = path.join(this.projectRoot, 'database', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    this.db.run(schemaSql);

    const migRes = this.db.exec('SELECT MAX(version) AS max_ver FROM schema_migrations');
    const currentVer = migRes[0]?.values?.[0]?.[0] || 0;
    if (Number(currentVer) < SCHEMA_VERSION) {
      const stmt = this.db.prepare(
        'INSERT OR REPLACE INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)'
      );
      stmt.run([SCHEMA_VERSION, 'initial_bimdt_erp_schema', new Date().toISOString()]);
      stmt.free();
      this.writeAuditLog('MIGRATION', 'schema', String(SCHEMA_VERSION), 'Applied initial schema v1');
    }

    this.setSetting('app_version', this.app.getVersion());
    this.setSetting('edition', this.dirs.edition);
  }

  ensureDefaultAdminUser() {
    const res = this.db.exec('SELECT COUNT(*) FROM users');
    const count = Number(res[0]?.values?.[0]?.[0] || 0);
    if (count === 0) {
      const { hash, salt } = hashPassword('admin123');
      const stmt = this.db.prepare(
        `INSERT INTO users (id, username, password_hash, password_salt, role, display_name, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`
      );
      stmt.run(['USR-ADMIN-001', 'admin', hash, salt, 'admin', 'অ্যাডমিনিস্ট্রেটর']);
      stmt.free();
      this.writeAuditLog('INIT_USER', 'users', 'admin', 'Created default administrator account with salted scrypt hash');
    }
  }

  setSetting(key, value) {
    const stmt = this.db.prepare(
      `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    );
    stmt.run([String(key), String(value), new Date().toISOString()]);
    stmt.free();
  }

  writeAuditLog(action, entityType, entityId, details, actor = 'system') {
    try {
      const stmt = this.db.prepare(
        'INSERT INTO audit_logs (action, entity_type, entity_id, details, actor) VALUES (?, ?, ?, ?, ?)'
      );
      stmt.run([
        String(action).slice(0, 80),
        entityType ? String(entityType).slice(0, 80) : null,
        entityId ? String(entityId).slice(0, 120) : null,
        details ? String(details).slice(0, 1000) : null,
        String(actor).slice(0, 80),
      ]);
      stmt.free();
    } catch {
      // Non-fatal
    }
  }

  persistSync() {
    if (!this.db) return;
    const exported = Buffer.from(this.db.export());
    const tmpPath = `${this.dirs.dbPath}.tmp`;
    fs.writeFileSync(tmpPath, exported);
    fs.renameSync(tmpPath, this.dirs.dbPath);
  }

  schedulePersist() {
    this.saveQueue = this.saveQueue
      .then(() => {
        this.persistSync();
      })
      .catch((err) => {
        this.log('ERROR', 'Failed to persist SQLite DB', err.message);
      });
    return this.saveQueue;
  }

  safeJsonArray(raw) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  syncAdminUserFromCredentials(rawCreds) {
    try {
      const parsed = JSON.parse(rawCreds);
      const username = String(parsed?.username || '').trim();
      const password = String(parsed?.password || '').trim();
      if (username.length < 3 || password.length < 4) return;
      const { hash, salt } = hashPassword(password);
      const stmt = this.db.prepare(
        `INSERT INTO users (id, username, password_hash, password_salt, role, display_name, is_active, updated_at)
         VALUES ('USR-ADMIN-001', ?, ?, ?, 'admin', 'অ্যাডমিনিস্ট্রেটর', 1, ?)
         ON CONFLICT(id) DO UPDATE SET
           username = excluded.username,
           password_hash = excluded.password_hash,
           password_salt = excluded.password_salt,
           updated_at = excluded.updated_at`
      );
      stmt.run([username, hash, salt, new Date().toISOString()]);
      stmt.free();
    } catch {
      // Ignore malformed payload
    }
  }

  projectKeyIntoRelationalTables(key, jsonValue) {
    const now = new Date().toISOString();

    if (key === 'erp_admin_credentials') {
      this.syncAdminUserFromCredentials(jsonValue);
      return;
    }

    if (
      key === 'BIMDT_SECURE_ADMISSIONS_FINAL_V1' ||
      key === 'bimdt_students_database' ||
      key === 'bimdt_student_profiles'
    ) {
      const list = this.safeJsonArray(jsonValue);
      if (list.length === 0) return;
      const stmt = this.db.prepare(
        `INSERT INTO students (
          id, student_id, roll, reg_no, name_bn, name_en, course_name, session,
          batch_no, mobile, admission_date, total_contract_fee, monthly_fee, status,
          is_deleted, payload_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(student_id) DO UPDATE SET
          name_bn = excluded.name_bn,
          name_en = excluded.name_en,
          course_name = excluded.course_name,
          session = excluded.session,
          batch_no = excluded.batch_no,
          mobile = excluded.mobile,
          total_contract_fee = excluded.total_contract_fee,
          monthly_fee = excluded.monthly_fee,
          status = excluded.status,
          is_deleted = excluded.is_deleted,
          payload_json = excluded.payload_json,
          updated_at = excluded.updated_at`
      );
      list.forEach((s) => {
        if (!s || typeof s !== 'object') return;
        const sid = String(s.studentId || s.roll || s.id || '').trim();
        if (!sid) return;
        const id = String(s.id || sid);
        const totalFee = Number(s.totalContractFee || s.totalFee || 0) || 0;
        const years = Number(s.feeDurationYears) || 4;
        const monthly = Number(s.monthlyFee || (totalFee > 0 ? Math.round(totalFee / (years * 12)) : 0)) || 0;
        stmt.run([
          id,
          sid,
          String(s.roll || sid),
          String(s.regNo || ''),
          String(s.nameBangla || s.name || s.studentName || ''),
          String(s.nameEn || s.nameEnglish || ''),
          String(s.courseName || s.course || ''),
          String(s.session || ''),
          String(s.batchNo || s.batch || ''),
          String(s.mobile || s.phone || ''),
          String(s.admissionDate || s.date || ''),
          totalFee,
          monthly,
          String(s.status || 'Active'),
          s.isDeleted || s.isTrashed ? 1 : 0,
          JSON.stringify(s),
          now,
        ]);
      });
      stmt.free();
      return;
    }

    if (key === 'bimdt_applications_database' || key === 'BIMDT_MASTER_APPLICATIONS_V1') {
      const list = this.safeJsonArray(jsonValue);
      const stmt = this.db.prepare(
        `INSERT INTO applications (
          id, application_no, student_name, course_name, session, mobile, status, is_deleted, payload_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(application_no) DO UPDATE SET
          student_name = excluded.student_name,
          course_name = excluded.course_name,
          session = excluded.session,
          mobile = excluded.mobile,
          status = excluded.status,
          is_deleted = excluded.is_deleted,
          payload_json = excluded.payload_json,
          updated_at = excluded.updated_at`
      );
      list.forEach((a) => {
        if (!a || typeof a !== 'object') return;
        const appNo = String(a.applicationNo || a.appNo || a.serialNo || a.id || '').trim();
        if (!appNo) return;
        stmt.run([
          String(a.id || appNo),
          appNo,
          String(a.nameBangla || a.studentName || a.name || ''),
          String(a.courseName || a.course || ''),
          String(a.session || ''),
          String(a.mobile || a.phone || ''),
          String(a.status || 'Pending'),
          a.isDeleted || a.isTrashed ? 1 : 0,
          JSON.stringify(a),
          now,
        ]);
      });
      stmt.free();
      return;
    }

    if (
      key === 'bimdt_teachers_list' ||
      key === 'teachers_database' ||
      key === 'bimdt_staff_list' ||
      key === 'employees_database'
    ) {
      const staffType = key.includes('teacher') ? 'teacher' : 'staff';
      const list = this.safeJsonArray(jsonValue);
      const stmt = this.db.prepare(
        `INSERT INTO staff (
          id, employee_id, staff_type, name, designation, department, phone, status, is_deleted, payload_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(employee_id) DO UPDATE SET
          staff_type = excluded.staff_type,
          name = excluded.name,
          designation = excluded.designation,
          department = excluded.department,
          phone = excluded.phone,
          status = excluded.status,
          is_deleted = excluded.is_deleted,
          payload_json = excluded.payload_json,
          updated_at = excluded.updated_at`
      );
      list.forEach((t) => {
        if (!t || typeof t !== 'object') return;
        const empId = String(t.employeeId || t.teacherId || t.staffId || t.id || '').trim();
        if (!empId) return;
        stmt.run([
          String(t.id || empId),
          empId,
          staffType,
          String(t.nameBn || t.name || t.nameEn || ''),
          String(t.designation || ''),
          String(t.department || ''),
          String(t.phone || t.mobile || ''),
          String(t.status || 'Active'),
          t.isDeleted || t.isTrashed ? 1 : 0,
          JSON.stringify(t),
          now,
        ]);
      });
      stmt.free();
      return;
    }

    if (key === 'BIMDT_MASTER_INCOME_VOUCHERS_V1') {
      const list = this.safeJsonArray(jsonValue);
      const stmt = this.db.prepare(
        `INSERT INTO income_vouchers (
          composite_key, voucher_no, student_id, fee_head, fee_type, paid_amount, waiver_amount,
          deposit_date, payment_method, is_deleted, payload_json, updated_at
        ) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(composite_key) DO UPDATE SET
          paid_amount = excluded.paid_amount,
          waiver_amount = excluded.waiver_amount,
          deposit_date = excluded.deposit_date,
          payment_method = excluded.payment_method,
          is_deleted = excluded.is_deleted,
          payload_json = excluded.payload_json,
          updated_at = excluded.updated_at`
      );
      list.forEach((v) => {
        if (!v || typeof v !== 'object') return;
        const vNo = String(v.voucherNo || v.id || '').trim();
        const head = String(v.feeHead || v.headName || 'অন্যান্য ফি').trim();
        if (!vNo) return;
        const compositeKey = `${vNo.toUpperCase()}__${head}`;
        stmt.run([
          compositeKey,
          vNo,
          head,
          String(v.feeType || 'contract'),
          Number(v.paidAmount ?? v.paidNow ?? v.amount ?? 0) || 0,
          Number(v.waiverAmount ?? v.waiverNow ?? 0) || 0,
          String(v.depositDate || v.date || ''),
          String(v.paymentMethod || 'নগদ (Cash)'),
          v.isDeleted ? 1 : 0,
          JSON.stringify(v),
          now,
        ]);
      });
      stmt.free();
      return;
    }

    if (key === 'bimdt_expense_vouchers' || key === 'BIMDT_MASTER_EXPENSE_VOUCHERS_V1') {
      const list = this.safeJsonArray(jsonValue);
      const stmt = this.db.prepare(
        `INSERT INTO expense_vouchers (
          id, voucher_no, expense_date, category, description, amount, is_deleted, payload_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(voucher_no) DO UPDATE SET
          expense_date = excluded.expense_date,
          category = excluded.category,
          description = excluded.description,
          amount = excluded.amount,
          is_deleted = excluded.is_deleted,
          payload_json = excluded.payload_json,
          updated_at = excluded.updated_at`
      );
      list.forEach((e) => {
        if (!e || typeof e !== 'object') return;
        const vNo = String(e.voucherNo || e.id || '').trim();
        if (!vNo) return;
        stmt.run([
          String(e.id || vNo),
          vNo,
          String(e.date || e.expenseDate || ''),
          String(e.category || e.headName || ''),
          String(e.description || e.particulars || e.note || ''),
          Number(e.totalAmount ?? e.amount ?? 0) || 0,
          e.isDeleted || e.isTrashed ? 1 : 0,
          JSON.stringify(e),
          now,
        ]);
      });
      stmt.free();
    }
  }

  kvSet(key, value) {
    if (!key || typeof key !== 'string' || key.length > 200) {
      throw new Error('Invalid storage key');
    }
    const serialized = String(value ?? '');
    const checksum = sha256Hex(serialized);
    const now = new Date().toISOString();

    this.db.run('BEGIN TRANSACTION');
    try {
      const stmt = this.db.prepare(
        `INSERT INTO kv_store (storage_key, json_value, checksum, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(storage_key) DO UPDATE SET
           json_value = excluded.json_value,
           checksum = excluded.checksum,
           updated_at = excluded.updated_at`
      );
      stmt.run([key, serialized, checksum, now]);
      stmt.free();
      this.projectKeyIntoRelationalTables(key, serialized);
      this.db.run('COMMIT');
    } catch (err) {
      this.db.run('ROLLBACK');
      this.log('ERROR', 'kvSet transaction rolled back', `${key}: ${err.message}`);
      throw err;
    }

    this.schedulePersist();
    return { ok: true, key };
  }

  kvSyncAll(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      throw new Error('Invalid snapshot payload');
    }
    const entries = Object.entries(snapshot).filter(
      ([k, v]) => typeof k === 'string' && k.length > 0 && k.length <= 200 && typeof v === 'string'
    );
    const now = new Date().toISOString();

    this.db.run('BEGIN TRANSACTION');
    try {
      const stmt = this.db.prepare(
        `INSERT INTO kv_store (storage_key, json_value, checksum, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(storage_key) DO UPDATE SET
           json_value = excluded.json_value,
           checksum = excluded.checksum,
           updated_at = excluded.updated_at`
      );
      for (const [k, v] of entries) {
        stmt.run([k, v, sha256Hex(v), now]);
        this.projectKeyIntoRelationalTables(k, v);
      }
      stmt.free();
      this.db.run('COMMIT');
    } catch (err) {
      this.db.run('ROLLBACK');
      this.log('ERROR', 'kvSyncAll transaction rolled back', err.message);
      throw err;
    }

    this.persistSync();
    return { ok: true, syncedKeys: entries.length };
  }

  kvGetAll() {
    const res = this.db.exec('SELECT storage_key, json_value FROM kv_store');
    const out = {};
    const rows = res[0]?.values || [];
    for (const [k, v] of rows) {
      out[k] = v;
    }
    return out;
  }

  verifyUserCredentials(username, password) {
    const stmt = this.db.prepare(
      'SELECT id, username, password_hash, password_salt, role, display_name FROM users WHERE LOWER(username) = LOWER(?) AND is_active = 1'
    );
    stmt.bind([String(username || '').trim()]);
    if (!stmt.step()) {
      stmt.free();
      return { valid: false };
    }
    const row = stmt.getAsObject();
    stmt.free();
    const ok = verifyPasswordHash(password, row.password_hash, row.password_salt);
    if (!ok) return { valid: false };
    return {
      valid: true,
      user: {
        id: row.id,
        username: row.username,
        role: row.role,
        displayName: row.display_name,
      },
    };
  }

  getStats() {
    const countOf = (table) => {
      const allowed = new Set([
        'kv_store',
        'students',
        'applications',
        'staff',
        'income_vouchers',
        'expense_vouchers',
        'attendance_records',
        'backup_history',
        'audit_logs',
      ]);
      if (!allowed.has(table)) return 0;
      const res = this.db.exec(`SELECT COUNT(*) FROM ${table}`);
      return Number(res[0]?.values?.[0]?.[0] || 0);
    };

    let sizeBytes = 0;
    try {
      if (fs.existsSync(this.dirs.dbPath)) {
        sizeBytes = fs.statSync(this.dirs.dbPath).size;
      }
    } catch {
      sizeBytes = 0;
    }

    return {
      schemaVersion: SCHEMA_VERSION,
      edition: this.dirs.edition,
      isPortable: this.dirs.isPortable,
      dbPath: this.dirs.dbPath,
      dataDir: this.dirs.dataDir,
      backupDir: this.dirs.backupDir,
      logDir: this.dirs.logDir,
      sizeBytes,
      counts: {
        kvEntries: countOf('kv_store'),
        students: countOf('students'),
        applications: countOf('applications'),
        staff: countOf('staff'),
        incomeVouchers: countOf('income_vouchers'),
        expenseVouchers: countOf('expense_vouchers'),
        attendanceRecords: countOf('attendance_records'),
        backups: countOf('backup_history'),
        auditLogs: countOf('audit_logs'),
      },
    };
  }

  createBackupToPath(targetPath, backupType = 'manual') {
    this.persistSync();
    const bytes = fs.readFileSync(this.dirs.dbPath);
    ensureDir(path.dirname(targetPath));
    fs.writeFileSync(targetPath, bytes);

    const hash = sha256Hex(bytes);
    const fileName = path.basename(targetPath);

    const stmt = this.db.prepare(
      'INSERT INTO backup_history (file_name, file_path, size_bytes, sha256, backup_type) VALUES (?, ?, ?, ?, ?)'
    );
    stmt.run([fileName, targetPath, bytes.length, hash, backupType]);
    stmt.free();
    this.writeAuditLog('BACKUP', 'database', fileName, `Created ${backupType} backup (${bytes.length} bytes)`);
    this.persistSync();

    return {
      ok: true,
      fileName,
      filePath: targetPath,
      sizeBytes: bytes.length,
      sha256: hash,
      backupType,
      createdAt: new Date().toISOString(),
    };
  }

  createAutoBackupIfNeeded() {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const autoFile = path.join(this.dirs.backupDir, `BIMDT_ERP_AutoBackup_${today}.sqlite`);
      if (!fs.existsSync(autoFile)) {
        this.createBackupToPath(autoFile, 'auto');
        this.pruneAutoBackups();
      }
    } catch (err) {
      this.log('ERROR', 'Auto backup failed', err.message);
    }
  }

  pruneAutoBackups() {
    try {
      const files = fs
        .readdirSync(this.dirs.backupDir)
        .filter((f) => f.startsWith('BIMDT_ERP_AutoBackup_') && f.endsWith('.sqlite'))
        .sort()
        .reverse();
      for (const oldFile of files.slice(MAX_AUTO_BACKUPS)) {
        fs.unlinkSync(path.join(this.dirs.backupDir, oldFile));
      }
    } catch {
      // Non-fatal
    }
  }

  listBackups() {
    const res = this.db.exec(
      'SELECT id, file_name, file_path, size_bytes, sha256, backup_type, created_at FROM backup_history ORDER BY id DESC LIMIT 50'
    );
    const rows = res[0]?.values || [];
    return rows.map((r) => ({
      id: r[0],
      fileName: r[1],
      filePath: r[2],
      sizeBytes: r[3],
      sha256: r[4],
      backupType: r[5],
      createdAt: r[6],
      exists: fs.existsSync(r[2]),
    }));
  }

  validateBackupFile(filePath) {
    if (!filePath || !fs.existsSync(filePath)) {
      return { valid: false, reason: 'ব্যাকআপ ফাইলটি পাওয়া যায়নি।' };
    }
    const bytes = fs.readFileSync(filePath);
    if (!isValidSqliteBuffer(bytes)) {
      return { valid: false, reason: 'এটি একটি বৈধ SQLite ব্যাকআপ ফাইল নয়।' };
    }
    let testDb;
    try {
      testDb = new this.SQL.Database(bytes);
      const check = testDb.exec('PRAGMA integrity_check');
      const status = String(check[0]?.values?.[0]?.[0] || '').toLowerCase();
      if (status !== 'ok') {
        return { valid: false, reason: `ডাটাবেজ ইন্টিগ্রিটি চেক ব্যর্থ: ${status}` };
      }
      const tables = testDb.exec("SELECT name FROM sqlite_master WHERE type='table'");
      const tableNames = (tables[0]?.values || []).map((v) => v[0]);
      if (!tableNames.includes('kv_store') && !tableNames.includes('students')) {
        return { valid: false, reason: 'এই ফাইলটি BIMDT ERP ডাটাবেজ ব্যাকআপ নয়।' };
      }
      return { valid: true, sizeBytes: bytes.length, sha256: sha256Hex(bytes), tableCount: tableNames.length };
    } catch (err) {
      return { valid: false, reason: `ব্যাকআপ ফাইল পড়া যায়নি: ${err.message}` };
    } finally {
      if (testDb) testDb.close();
    }
  }

  restoreFromBackupFile(sourcePath) {
    const check = this.validateBackupFile(sourcePath);
    if (!check.valid) {
      return { ok: false, error: check.reason };
    }

    // Safety pre-restore snapshot so current data is never irreversibly lost
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safetyPath = path.join(this.dirs.backupDir, `BIMDT_ERP_PreRestore_${stamp}.sqlite`);
    this.createBackupToPath(safetyPath, 'pre-restore');

    const incomingBytes = fs.readFileSync(sourcePath);
    const tmpPath = `${this.dirs.dbPath}.restore.tmp`;
    fs.writeFileSync(tmpPath, incomingBytes);
    fs.renameSync(tmpPath, this.dirs.dbPath);

    if (this.db) this.db.close();
    this.db = new this.SQL.Database(incomingBytes);
    this.applySchemaAndMigrations();
    this.writeAuditLog('RESTORE', 'database', path.basename(sourcePath), 'Restored verified backup; pre-restore snapshot saved');
    this.persistSync();

    return {
      ok: true,
      restoredFrom: sourcePath,
      safetyBackup: safetyPath,
      kvSnapshot: this.kvGetAll(),
    };
  }

  close() {
    try {
      if (this.db) {
        this.persistSync();
        this.db.close();
        this.db = null;
      }
    } catch (err) {
      this.log('ERROR', 'Error closing SQLite database', err.message);
    }
  }
}

module.exports = {
  LocalSqliteDatabase,
  resolveDataDirectories,
  hashPassword,
  verifyPasswordHash,
  isValidSqliteBuffer,
};
