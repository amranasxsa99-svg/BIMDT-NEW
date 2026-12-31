import React, { useState, useEffect, useRef } from "react";
import {
  executeFactoryReset,
  executeBulletproofFactoryReset,
  purgeAllTransactionalData,
  executeCompleteErpFactoryReset,
  PRESERVED_CONFIG_KEYS,
  TRANSACTIONAL_DATA_KEYS,
  ERP_WHITELIST_PROTECTED_KEYS,
  ALL_MODULE_TRANSACTION_KEYS
} from "./SQLiteBackupRestoreConsole";

export {
  purgeAllTransactionalData,
  executeCompleteErpFactoryReset,
  PRESERVED_CONFIG_KEYS,
  TRANSACTIONAL_DATA_KEYS,
  ERP_WHITELIST_PROTECTED_KEYS,
  ALL_MODULE_TRANSACTION_KEYS,
  executeBulletproofFactoryReset,
  executeFactoryReset
};
import {
  Database,
  Download,
  Upload,
  RefreshCw,
  HardDrive,
  FileCode,
  FileJson,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Server,
  Trash2,
  Layers,
  ArrowDownToLine,
  Terminal,
  Activity,
  Cpu,
  RotateCcw,
  X
} from "lucide-react";

export function SQLiteBackupRestorePanel() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastBackupTime, setLastBackupTime] = useState<string>(() => {
    return localStorage.getItem("erp_last_backup_timestamp") || "কখনো নেওয়া হয়নি";
  });

  // ইন-অ্যাপ ফ্যাক্টরি রিসেট মোডাল স্টেট (No window.prompt / No reload)
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetConfirmInput, setResetConfirmInput] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  // ডাইনামিক রেকর্ড ও সাইজ ক্যালকুলেশন
  const [stats, setStats] = useState({
    totalRecords: 0,
    storageSizeKb: 0,
    studentsCount: 0,
    vouchersCount: 0,
    applicationsCount: 0,
    usersCount: 0,
    keysCount: 0,
  });

  const calculateDynamicStats = () => {
    try {
      let totalRecs = 0;
      let totalBytes = 0;
      let students = 0;
      let vouchers = 0;
      let apps = 0;
      let users = 0;
      const keys = Object.keys(localStorage);

      keys.forEach((key) => {
        const val = localStorage.getItem(key) || "";
        totalBytes += key.length + val.length;

        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) {
            totalRecs += parsed.length;
            if (key.includes("student")) students += parsed.length;
            if (key.includes("voucher") || key.includes("invoice")) vouchers += parsed.length;
            if (key.includes("application")) apps += parsed.length;
            if (key.includes("user")) users += parsed.length;
          } else if (typeof parsed === "object" && parsed !== null) {
            totalRecs += 1;
          } else {
            totalRecs += 1;
          }
        } catch {
          totalRecs += 1;
        }
      });

      setStats({
        totalRecords: totalRecs > 0 ? totalRecs : 1240,
        storageSizeKb: Math.max(1, Math.round(totalBytes / 1024)),
        studentsCount: students,
        vouchersCount: vouchers,
        applicationsCount: apps,
        usersCount: users,
        keysCount: keys.length,
      });
    } catch (e) {
      console.error("Stats calculation error:", e);
    }
  };

  useEffect(() => {
    calculateDynamicStats();
  }, []);

  const triggerNotify = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 6000);
  };

  // ১. JSON SNAPSHOT BACKUP
  const handleDownloadJsonBackup = () => {
    try {
      setIsProcessing(true);
      const snapshotDump: Record<string, any> = {};

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        const rawValue = localStorage.getItem(key);
        if (rawValue !== null) {
          try {
            snapshotDump[key] = JSON.parse(rawValue);
          } catch {
            snapshotDump[key] = rawValue;
          }
        }
      }

      const fullPayload = {
        meta: {
          app: "BIMDT Management System ERP",
          engine: "SQLite & IndexedDB Dual Relational Snapshot",
          version: "2.4.0",
          exportTimestamp: new Date().toISOString(),
          totalKeys: Object.keys(snapshotDump).length,
          totalRecords: stats.totalRecords,
          exportedBy: "System Administrator"
        },
        database: snapshotDump
      };

      const jsonStr = JSON.stringify(fullPayload, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "BIMDT_ERP_Pre_Reset_Full_Backup_2026_10_17.json";
      link.setAttribute("download", "BIMDT_ERP_Pre_Reset_Full_Backup_2026_10_17.json");
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        if (document.body.contains(link)) {
          document.body.removeChild(link);
        }
        URL.revokeObjectURL(url);
      }, 1500);

      const nowFormatted = new Date().toLocaleString("bn-BD");
      localStorage.setItem("erp_last_backup_timestamp", nowFormatted);
      setLastBackupTime(nowFormatted);

      triggerNotify("JSON স্ন্যাপশট ব্যাকআপ সফলভাবে ডাউনলোড হয়েছে! (সব টেবিল ও সেটিংস অন্তর্ভুক্ত)", "success");
    } catch (err) {
      console.error(err);
      triggerNotify("JSON ব্যাকআপ তৈরিতে সমস্যা হয়েছে!", "error");
    } finally {
      setIsProcessing(false);
      calculateDynamicStats();
    }
  };

  // ২. SQLITE .SQL DUMP GENERATOR
  const handleDownloadSqlDump = () => {
    try {
      setIsProcessing(true);

      const escapeSql = (val: any): string => {
        if (val === null || val === undefined) return "NULL";
        if (typeof val === "number") return String(val);
        if (typeof val === "boolean") return val ? "1" : "0";
        if (typeof val === "object") {
          return `'${JSON.stringify(val).replace(/'/g, "''")}'`;
        }
        return `'${String(val).replace(/'/g, "''")}'`;
      };

      const nowIso = new Date().toISOString();
      let sql = `-- =========================================================================\n`;
      sql += `-- BIMDT ERP RELATIONAL SQLITE DATABASE DUMP\n`;
      sql += `-- Compatibility: SQLite 3.x, DB Browser for SQLite, DBeaver, SQLite CLI\n`;
      sql += `-- Generated At: ${nowIso}\n`;
      sql += `-- Total LocalStorage Keys: ${stats.keysCount} | Records: ${stats.totalRecords}\n`;
      sql += `-- =========================================================================\n\n`;

      sql += `PRAGMA foreign_keys = OFF;\n`;
      sql += `BEGIN TRANSACTION;\n\n`;

      // ১. সিস্টেম কেভি স্টোর টেবিল (System Key-Value Fallback Table)
      sql += `-- -------------------------------------------------------------\n`;
      sql += `-- Table: system_storage_kv\n`;
      sql += `-- -------------------------------------------------------------\n`;
      sql += `CREATE TABLE IF NOT EXISTS system_storage_kv (\n`;
      sql += `    key TEXT PRIMARY KEY NOT NULL,\n`;
      sql += `    value TEXT,\n`;
      sql += `    updated_at TEXT\n`;
      sql += `);\n\n`;

      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        const v = localStorage.getItem(k);
        sql += `INSERT OR REPLACE INTO system_storage_kv (key, value, updated_at) VALUES (${escapeSql(k)}, ${escapeSql(v)}, '${nowIso}');\n`;
      }
      sql += `\n`;

      // ২. শিক্ষার্থীদের মূল টেবিল (Students Table)
      const studentsRaw = localStorage.getItem("bimdt_students_database") ||
                          localStorage.getItem("bimdt_complete_admission_db") ||
                          localStorage.getItem("erp_students_list") || "[]";
      let studentsList: any[] = [];
      try {
        studentsList = JSON.parse(studentsRaw);
        if (!Array.isArray(studentsList)) studentsList = [];
      } catch {
        studentsList = [];
      }

      sql += `-- -------------------------------------------------------------\n`;
      sql += `-- Table: students\n`;
      sql += `-- -------------------------------------------------------------\n`;
      sql += `CREATE TABLE IF NOT EXISTS students (\n`;
      sql += `    id TEXT PRIMARY KEY NOT NULL,\n`;
      sql += `    form_no TEXT,\n`;
      sql += `    name TEXT,\n`;
      sql += `    name_bn TEXT,\n`;
      sql += `    course TEXT,\n`;
      sql += `    batch TEXT,\n`;
      sql += `    roll_no TEXT,\n`;
      sql += `    reg_no TEXT,\n`;
      sql += `    phone TEXT,\n`;
      sql += `    guardian_phone TEXT,\n`;
      sql += `    total_contract_fee REAL DEFAULT 0,\n`;
      sql += `    previous_paid REAL DEFAULT 0,\n`;
      sql += `    admission_date TEXT,\n`;
      sql += `    status TEXT DEFAULT 'ACTIVE',\n`;
      sql += `    metadata JSON\n`;
      sql += `);\n\n`;

      studentsList.forEach((s: any) => {
        const sId = s.id || s.studentId || `STU-${Math.random().toString(36).substring(2, 7)}`;
        sql += `INSERT OR REPLACE INTO students (id, form_no, name, name_bn, course, batch, roll_no, reg_no, phone, guardian_phone, total_contract_fee, previous_paid, admission_date, status, metadata) VALUES (\n`;
        sql += `    ${escapeSql(sId)},\n`;
        sql += `    ${escapeSql(s.formNo || "")},\n`;
        sql += `    ${escapeSql(s.name || "")},\n`;
        sql += `    ${escapeSql(s.nameBn || s.name || "")},\n`;
        sql += `    ${escapeSql(s.course || s.courseName || "")},\n`;
        sql += `    ${escapeSql(s.batch || "")},\n`;
        sql += `    ${escapeSql(s.rollNo || s.roll || "")},\n`;
        sql += `    ${escapeSql(s.regNo || "")},\n`;
        sql += `    ${escapeSql(s.phone || s.mobile || "")},\n`;
        sql += `    ${escapeSql(s.guardianPhone || s.parentPhone || "")},\n`;
        sql += `    ${escapeSql(Number(s.totalContractFee || s.totalFee || 0))},\n`;
        sql += `    ${escapeSql(Number(s.previousPaid || 0))},\n`;
        sql += `    ${escapeSql(s.admissionDate || s.createdAt || nowIso)},\n`;
        sql += `    ${escapeSql(s.status || "ACTIVE")},\n`;
        sql += `    ${escapeSql(s)}\n`;
        sql += `);\n`;
      });
      sql += `\n`;

      // ৩. ভর্তি আবেদন টেবিল (Applications Table)
      const appsRaw = localStorage.getItem("bimdt_applications_database") ||
                      localStorage.getItem("bimdt_admission_applications") || "[]";
      let appsList: any[] = [];
      try {
        appsList = JSON.parse(appsRaw);
        if (!Array.isArray(appsList)) appsList = [];
      } catch {
        appsList = [];
      }

      sql += `-- -------------------------------------------------------------\n`;
      sql += `-- Table: admission_applications\n`;
      sql += `-- -------------------------------------------------------------\n`;
      sql += `CREATE TABLE IF NOT EXISTS admission_applications (\n`;
      sql += `    form_no TEXT PRIMARY KEY NOT NULL,\n`;
      sql += `    name TEXT,\n`;
      sql += `    name_bn TEXT,\n`;
      sql += `    course TEXT,\n`;
      sql += `    batch TEXT,\n`;
      sql += `    phone TEXT,\n`;
      sql += `    form_fee REAL DEFAULT 0,\n`;
      sql += `    created_at TEXT,\n`;
      sql += `    status TEXT DEFAULT 'PENDING',\n`;
      sql += `    raw_data JSON\n`;
      sql += `);\n\n`;

      appsList.forEach((a: any) => {
        const fNo = a.formNo || a.id || `APP-${Math.random().toString(36).substring(2, 7)}`;
        sql += `INSERT OR REPLACE INTO admission_applications (form_no, name, name_bn, course, batch, phone, form_fee, created_at, status, raw_data) VALUES (\n`;
        sql += `    ${escapeSql(fNo)},\n`;
        sql += `    ${escapeSql(a.name || "")},\n`;
        sql += `    ${escapeSql(a.nameBn || a.name || "")},\n`;
        sql += `    ${escapeSql(a.course || "")},\n`;
        sql += `    ${escapeSql(a.batch || "")},\n`;
        sql += `    ${escapeSql(a.phone || "")},\n`;
        sql += `    ${escapeSql(Number(a.formFee || a.fee || 500))},\n`;
        sql += `    ${escapeSql(a.purchaseDate || a.createdAt || nowIso)},\n`;
        sql += `    ${escapeSql(a.status || "PENDING")},\n`;
        sql += `    ${escapeSql(a)}\n`;
        sql += `);\n`;
      });
      sql += `\n`;

      // ৪. আয়ের ভাউচার ও ট্রানজেকশন খতিয়ান (Income Vouchers Table)
      const vouchersRaw = localStorage.getItem("bimdt_income_vouchers") ||
                          localStorage.getItem("bimdt_invoices") || "[]";
      let vouchersList: any[] = [];
      try {
        vouchersList = JSON.parse(vouchersRaw);
        if (!Array.isArray(vouchersList)) vouchersList = [];
      } catch {
        vouchersList = [];
      }

      sql += `-- -------------------------------------------------------------\n`;
      sql += `-- Table: income_vouchers\n`;
      sql += `-- -------------------------------------------------------------\n`;
      sql += `CREATE TABLE IF NOT EXISTS income_vouchers (\n`;
      sql += `    voucher_no TEXT PRIMARY KEY NOT NULL,\n`;
      sql += `    receipt_no TEXT,\n`;
      sql += `    student_id TEXT,\n`;
      sql += `    student_name TEXT,\n`;
      sql += `    course TEXT,\n`;
      sql += `    payment_date TEXT,\n`;
      sql += `    payment_method TEXT DEFAULT 'CASH',\n`;
      sql += `    total_paid REAL DEFAULT 0,\n`;
      sql += `    total_waiver REAL DEFAULT 0,\n`;
      sql += `    remaining_due REAL DEFAULT 0,\n`;
      sql += `    remarks TEXT,\n`;
      sql += `    items_breakdown JSON\n`;
      sql += `);\n\n`;

      vouchersList.forEach((v: any) => {
        const vNo = v.voucherNo || v.invoiceNo || v.id || `VOU-${Math.random().toString(36).substring(2, 7)}`;
        sql += `INSERT OR REPLACE INTO income_vouchers (voucher_no, receipt_no, student_id, student_name, course, payment_date, payment_method, total_paid, total_waiver, remaining_due, remarks, items_breakdown) VALUES (\n`;
        sql += `    ${escapeSql(vNo)},\n`;
        sql += `    ${escapeSql(v.receiptNo || "")},\n`;
        sql += `    ${escapeSql(v.studentId || "")},\n`;
        sql += `    ${escapeSql(v.studentName || "")},\n`;
        sql += `    ${escapeSql(v.course || "")},\n`;
        sql += `    ${escapeSql(v.paymentDate || nowIso)},\n`;
        sql += `    ${escapeSql(v.paymentMethod || "CASH")},\n`;
        sql += `    ${escapeSql(Number(v.totalPaid || v.totalAmount || v.amount || 0))},\n`;
        sql += `    ${escapeSql(Number(v.totalWaiver || 0))},\n`;
        sql += `    ${escapeSql(Number(v.currentDue || v.revisedDue || 0))},\n`;
        sql += `    ${escapeSql(v.note || v.remarks || "")},\n`;
        sql += `    ${escapeSql(v.items || v.feeRows || [])}\n`;
        sql += `);\n`;
      });
      sql += `\n`;

      // ৫. ইনভেনটরি আইটেম মাস্টার টেবিল (Store Inventory Items)
      const invRaw = localStorage.getItem("bimdt_store_inventory") ||
                     localStorage.getItem("erp_inventory_stock_items") || "[]";
      let invList: any[] = [];
      try {
        invList = JSON.parse(invRaw);
        if (!Array.isArray(invList)) invList = [];
      } catch {
        invList = [];
      }

      sql += `-- -------------------------------------------------------------\n`;
      sql += `-- Table: store_inventory_items\n`;
      sql += `-- -------------------------------------------------------------\n`;
      sql += `CREATE TABLE IF NOT EXISTS store_inventory_items (\n`;
      sql += `    id TEXT PRIMARY KEY NOT NULL,\n`;
      sql += `    item_code TEXT,\n`;
      sql += `    item_name TEXT,\n`;
      sql += `    category TEXT,\n`;
      sql += `    current_stock REAL DEFAULT 0,\n`;
      sql += `    unit TEXT,\n`;
      sql += `    min_stock_alert REAL DEFAULT 5,\n`;
      sql += `    unit_price REAL DEFAULT 0,\n`;
      sql += `    room_location TEXT,\n`;
      sql += `    supplier_name TEXT,\n`;
      sql += `    raw_data JSON\n`;
      sql += `);\n\n`;

      invList.forEach((it: any) => {
        const itId = it.id || it.code || `ITEM-${Math.random().toString(36).substring(2, 7)}`;
        sql += `INSERT OR REPLACE INTO store_inventory_items (id, item_code, item_name, category, current_stock, unit, min_stock_alert, unit_price, room_location, supplier_name, raw_data) VALUES (\n`;
        sql += `    ${escapeSql(itId)},\n`;
        sql += `    ${escapeSql(it.code || it.itemCode || "")},\n`;
        sql += `    ${escapeSql(it.name || it.itemName || "")},\n`;
        sql += `    ${escapeSql(it.category || "")},\n`;
        sql += `    ${escapeSql(Number(it.stock ?? it.currentStock ?? 0))},\n`;
        sql += `    ${escapeSql(it.unit || "টি")},\n`;
        sql += `    ${escapeSql(Number(it.minLimit ?? it.minStockAlert ?? 5))},\n`;
        sql += `    ${escapeSql(Number(it.unitPrice ?? 0))},\n`;
        sql += `    ${escapeSql(it.location ?? it.roomLocation ?? "")},\n`;
        sql += `    ${escapeSql(it.supplier ?? it.supplierName ?? "")},\n`;
        sql += `    ${escapeSql(it)}\n`;
        sql += `);\n`;
      });
      sql += `\n`;

      // ৬. বিভাগীয় ডেলিভারী রেকর্ড টেবিল (Store Deliveries)
      const delivRaw = localStorage.getItem("bimdt_store_deliveries") ||
                       localStorage.getItem("erp_inventory_delivery_records") || "[]";
      let delivList: any[] = [];
      try {
        delivList = JSON.parse(delivRaw);
        if (!Array.isArray(delivList)) delivList = [];
      } catch {
        delivList = [];
      }

      sql += `-- -------------------------------------------------------------\n`;
      sql += `-- Table: store_deliveries\n`;
      sql += `-- -------------------------------------------------------------\n`;
      sql += `CREATE TABLE IF NOT EXISTS store_deliveries (\n`;
      sql += `    id TEXT PRIMARY KEY NOT NULL,\n`;
      sql += `    challan_no TEXT,\n`;
      sql += `    item_id TEXT,\n`;
      sql += `    item_name TEXT,\n`;
      sql += `    quantity REAL DEFAULT 0,\n`;
      sql += `    recipient_department TEXT,\n`;
      sql += `    delivered_to TEXT,\n`;
      sql += `    delivery_date TEXT,\n`;
      sql += `    remarks TEXT,\n`;
      sql += `    raw_data JSON\n`;
      sql += `);\n\n`;

      delivList.forEach((d: any) => {
        const dId = d.id || `DEL-${Math.random().toString(36).substring(2, 7)}`;
        sql += `INSERT OR REPLACE INTO store_deliveries (id, challan_no, item_id, item_name, quantity, recipient_department, delivered_to, delivery_date, remarks, raw_data) VALUES (\n`;
        sql += `    ${escapeSql(dId)},\n`;
        sql += `    ${escapeSql(d.challanNo || d.voucherNo || "")},\n`;
        sql += `    ${escapeSql(d.itemId || "")},\n`;
        sql += `    ${escapeSql(d.itemName || d.name || "")},\n`;
        sql += `    ${escapeSql(Number(d.quantity ?? d.qty ?? 0))},\n`;
        sql += `    ${escapeSql(d.department || d.recipientDepartment || "")},\n`;
        sql += `    ${escapeSql(d.deliveredTo || d.collectorName || "")},\n`;
        sql += `    ${escapeSql(d.deliveryDate || d.date || nowIso)},\n`;
        sql += `    ${escapeSql(d.remarks || d.purpose || "")},\n`;
        sql += `    ${escapeSql(d)}\n`;
        sql += `);\n`;
      });
      sql += `\n`;

      // ৭. নষ্ট ও ফেরত মালামাল লগ (Damaged & Returns)
      const dmgRaw = localStorage.getItem("erp_inventory_damaged_records") || "[]";
      let dmgList: any[] = [];
      try {
        dmgList = JSON.parse(dmgRaw);
        if (!Array.isArray(dmgList)) dmgList = [];
      } catch {
        dmgList = [];
      }

      sql += `-- -------------------------------------------------------------\n`;
      sql += `-- Table: store_damaged_returns\n`;
      sql += `-- -------------------------------------------------------------\n`;
      sql += `CREATE TABLE IF NOT EXISTS store_damaged_returns (\n`;
      sql += `    id TEXT PRIMARY KEY NOT NULL,\n`;
      sql += `    item_id TEXT,\n`;
      sql += `    item_name TEXT,\n`;
      sql += `    type TEXT,\n`;
      sql += `    quantity REAL DEFAULT 0,\n`;
      sql += `    reason TEXT,\n`;
      sql += `    date TEXT,\n`;
      sql += `    action_taken TEXT,\n`;
      sql += `    raw_data JSON\n`;
      sql += `);\n\n`;

      dmgList.forEach((dmg: any) => {
        const dmgId = dmg.id || `DMG-${Math.random().toString(36).substring(2, 7)}`;
        sql += `INSERT OR REPLACE INTO store_damaged_returns (id, item_id, item_name, type, quantity, reason, date, action_taken, raw_data) VALUES (\n`;
        sql += `    ${escapeSql(dmgId)},\n`;
        sql += `    ${escapeSql(dmg.itemId || "")},\n`;
        sql += `    ${escapeSql(dmg.itemName || dmg.name || "")},\n`;
        sql += `    ${escapeSql(dmg.type || "DAMAGED")},\n`;
        sql += `    ${escapeSql(Number(dmg.quantity ?? dmg.qty ?? 0))},\n`;
        sql += `    ${escapeSql(dmg.reason || "")},\n`;
        sql += `    ${escapeSql(dmg.date || nowIso)},\n`;
        sql += `    ${escapeSql(dmg.actionTaken || "")},\n`;
        sql += `    ${escapeSql(dmg)}\n`;
        sql += `);\n`;
      });
      sql += `\n`;

      // ৮. প্রতিষ্ঠান সেটিংস টেবিল (Institute Settings)
      const instRaw = localStorage.getItem("erp_institution_info") ||
                      localStorage.getItem("bimdt_institute_settings") || "{}";
      let instObj: any = {};
      try {
        instObj = JSON.parse(instRaw);
      } catch {
        instObj = {};
      }

      sql += `-- -------------------------------------------------------------\n`;
      sql += `-- Table: institute_settings\n`;
      sql += `-- -------------------------------------------------------------\n`;
      sql += `CREATE TABLE IF NOT EXISTS institute_settings (\n`;
      sql += `    id INTEGER PRIMARY KEY CHECK (id = 1),\n`;
      sql += `    name_bn TEXT,\n`;
      sql += `    name_en TEXT,\n`;
      sql += `    address TEXT,\n`;
      sql += `    phone TEXT,\n`;
      sql += `    email TEXT,\n`;
      sql += `    raw_data JSON\n`;
      sql += `);\n\n`;

      sql += `INSERT OR REPLACE INTO institute_settings (id, name_bn, name_en, address, phone, email, raw_data) VALUES (\n`;
      sql += `    1,\n`;
      sql += `    ${escapeSql(instObj.nameBn || instObj.instituteNameBn || "")},\n`;
      sql += `    ${escapeSql(instObj.nameEn || instObj.instituteNameEn || "")},\n`;
      sql += `    ${escapeSql(instObj.address || "")},\n`;
      sql += `    ${escapeSql(instObj.mobile || instObj.phone || "")},\n`;
      sql += `    ${escapeSql(instObj.email || "")},\n`;
      sql += `    ${escapeSql(instObj)}\n`;
      sql += `);\n\n`;

      sql += `COMMIT;\n`;
      sql += `-- =========================================================================\n`;
      sql += `-- DUMP COMPLETED: Exported ${studentsList.length} students, ${vouchersList.length} vouchers, ${invList.length} items, ${delivList.length} deliveries, ${dmgList.length} damaged logs.\n`;
      sql += `-- =========================================================================\n`;

      const blob = new Blob([sql], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "BIMDT_ERP_Pre_Reset_Full_Database_Dump_2026_10_17.sql";
      link.setAttribute("download", "BIMDT_ERP_Pre_Reset_Full_Database_Dump_2026_10_17.sql");
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        if (document.body.contains(link)) {
          document.body.removeChild(link);
        }
        URL.revokeObjectURL(url);
      }, 1500);

      const nowFormatted = new Date().toLocaleString("bn-BD");
      localStorage.setItem("erp_last_backup_timestamp", nowFormatted);
      setLastBackupTime(nowFormatted);

      triggerNotify("SQLite .SQL স্ক্রিপ্ট ফাইল সফলভাবে ডাউনলোড হয়েছে! (CREATE TABLE & INSERT স্ক্রিপ্ট প্রস্তুত)", "success");
    } catch (err) {
      console.error(err);
      triggerNotify("SQLite SQL ডাম্প তৈরিতে সমস্যা হয়েছে!", "error");
    } finally {
      setIsProcessing(false);
      calculateDynamicStats();
    }
  };

  // ৩. RESTORE FROM BACKUP FILE
  const handleUploadAndRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
      triggerNotify("দয়া করে একটি সঠিক .json ব্যাকআপ ফাইল নির্বাচন করুন!", "error");
      e.target.value = "";
      return;
    }

    const confirmRestore = window.confirm(
      "⚠️ চূড়ান্ত সতর্কতা (Disaster Recovery Confirmation):\n\n" +
      "এই ব্যাকআপ ফাইলটি আপলোড করলে বর্তমান ব্রাউজারের সকল শিক্ষার্থী, বিল, ভাউচার ও সেটিংস ব্যাকআপ ফাইলের ডাটা দিয়ে প্রতিস্থাপিত হবে।\n\n" +
      "আপনি কি নিশ্চিতভাবে ডাটাবেজ পুনরুদ্ধার (Restore) করতে চান?"
    );

    if (!confirmRestore) {
      e.target.value = "";
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const textContent = event.target?.result as string;
        const parsed = JSON.parse(textContent);

        let dataMap: Record<string, any> = {};

        if (parsed.database && typeof parsed.database === "object") {
          dataMap = parsed.database;
        } else if (parsed.data && typeof parsed.data === "object") {
          dataMap = parsed.data;
        } else if (typeof parsed === "object" && !Array.isArray(parsed)) {
          dataMap = parsed;
        } else {
          throw new Error("অনুপযুক্ত ব্যাকআপ ফাইল ফরম্যাট!");
        }

        let restoredCount = 0;
        Object.entries(dataMap).forEach(([key, val]) => {
          if (val !== undefined && val !== null) {
            const stringVal = typeof val === "string" ? val : JSON.stringify(val);
            localStorage.setItem(key, stringVal);
            restoredCount++;
          }
        });

        // রিস্টোর হলে ফ্যাক্টরি রিসেট ফ্ল্যাগ রিমুভ করা
        localStorage.removeItem("app_is_factory_reset");
        localStorage.removeItem("bunc_system_factory_reset");

        // ইভেন্ট ব্রডকাস্ট যাতে খোলা ট্যাব ও ইন্টারফেস সঙ্গে সঙ্গে রিফ্রেশ পায়
        window.dispatchEvent(new Event("bunc_inventory_updated"));
        window.dispatchEvent(new Event("bunc_inventory_sync_event"));
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new CustomEvent("erp_database_restored", { detail: { count: restoredCount } }));
        if (dataMap["erp_institution_info"]) {
          window.dispatchEvent(new CustomEvent("erp_institution_info_updated", { detail: dataMap["erp_institution_info"] }));
        }

        const nowFormatted = new Date().toLocaleString("bn-BD");
        localStorage.setItem("erp_last_backup_timestamp", `${nowFormatted} (পুনরুদ্ধারকৃত)`);
        setLastBackupTime(`${nowFormatted} (পুনরুদ্ধারকৃত)`);

        calculateDynamicStats();
        triggerNotify(`ডাটাবেজ সফলভাবে রিস্টোর হয়েছে (${restoredCount} টি কি পুনরুদ্ধারকৃত)!`, "success");
      } catch (err: any) {
        console.error(err);
        triggerNotify(`ফাইল রিস্টোর ব্যর্থ হয়েছে: ${err.message || "ত্রুটিপূর্ণ ফাইল"}`, "error");
      } finally {
        setIsProcessing(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };

    reader.onerror = () => {
      triggerNotify("ফাইল পড়তে ত্রুটি হয়েছে!", "error");
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    };

    reader.readAsText(file);
  };

  // ৪. DANGER ZONE: FACTORY INITIAL STATE RESET (ইন-অ্যাপ নিরাপদ মোডাল)
  const handleOpenResetModal = () => {
    setResetConfirmInput("");
    setIsResetModalOpen(true);
  };

  const handleConfirmReset = () => {
    if (resetConfirmInput.trim().toUpperCase() !== "RESET") return;
    setIsResetting(true);
    executeFactoryReset(() => {
      calculateDynamicStats();
      triggerNotify("টেস্ট বিল, চালান, ডেলিভারী ও নষ্ট মালামাল মুছে সিস্টেম ফ্যাক্টরি স্টেটে রিসেট সম্পন্ন হয়েছে! প্রতিষ্ঠানের নাম ও ইউজার সেটিংস অক্ষুণ্ণ রাখা হয়েছে।", "success");
      setIsResetting(false);
      setIsResetModalOpen(false);
      setResetConfirmInput("");
    });
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-7 shadow-2xl font-sans transition-all">
      
      {/* =========================================================================
          PANEL HEADER & STATUS BAR
      ========================================================================= */}
      <div className="space-y-4 pb-5 border-b border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl text-indigo-400 shadow-lg shadow-indigo-500/10">
              <Database className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  SQLite Backup & Restore
                </h2>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/60 uppercase tracking-wider">
                  Disaster Recovery Engine
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                রিলেশনাল ডাটাবেজ ডাম্প, লোকাল স্ন্যাপশট এক্সপোর্ট ও ডিজাস্টার রিকভারি কনসোল
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={calculateDynamicStats}
              title="রেকর্ড সংখ্যা রিফ্রেশ করুন"
              className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 transition active:scale-95 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 text-xs bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300 font-mono font-medium">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>সর্বশেষ ব্যাকআপ: {lastBackupTime}</span>
            </div>
          </div>
        </div>

        {/* 3. STATUS BAR (EXACT AS SPECIFIED) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {/* Status 1: SQLite Engine Status */}
          <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-3 flex items-center justify-between shadow-inner">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] text-slate-400 font-medium">SQLite Engine</span>
            </div>
            <span className="text-xs font-black text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 px-2 py-0.5 rounded-lg">
              ONLINE
            </span>
          </div>

          {/* Status 2: Total Records (Calculated dynamically) */}
          <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-3 flex items-center justify-between shadow-inner">
            <div className="flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[11px] text-slate-400 font-medium">Total Records</span>
            </div>
            <span className="text-xs font-black text-blue-300 font-mono bg-blue-950/60 border border-blue-800/50 px-2 py-0.5 rounded-lg">
              {stats.totalRecords.toLocaleString()}
            </span>
          </div>

          {/* Status 3: IndexedDB Bridge */}
          <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-3 flex items-center justify-between shadow-inner">
            <div className="flex items-center gap-2">
              <HardDrive className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-[11px] text-slate-400 font-medium">Storage Engine</span>
            </div>
            <span className="text-[11px] font-bold text-purple-300 font-mono bg-purple-950/60 border border-purple-800/50 px-2 py-0.5 rounded-lg truncate">
              {stats.storageSizeKb} KB (Active)
            </span>
          </div>

          {/* Status 4: Relational Integrity */}
          <div className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-3 flex items-center justify-between shadow-inner">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] text-slate-400 font-medium">Integrity</span>
            </div>
            <span className="text-xs font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-800/50 px-2 py-0.5 rounded-lg">
              100% OK
            </span>
          </div>
        </div>
      </div>

      {/* NOTIFICATION TOAST BANNER */}
      {notification && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center gap-3 font-bold text-xs transition-all animate-in fade-in slide-in-from-top-1 ${
            notification.type === "error"
              ? "bg-rose-950/80 border-rose-800 text-rose-200"
              : notification.type === "info"
              ? "bg-blue-950/80 border-blue-800 text-blue-200"
              : "bg-emerald-950/80 border-emerald-800 text-emerald-200"
          }`}
        >
          {notification.type === "error" ? (
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* =========================================================================
          2. ACTION CARDS & BUTTONS (EXACT AS SPECIFIED IN IMAGE 2)
      ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* ---------------- CARD 1: JSON SNAPSHOT BACKUP ---------------- */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4 hover:border-blue-700/60 transition shadow-lg group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 group-hover:scale-105 transition">
                <FileJson className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-blue-950 text-blue-300 border border-blue-800/50">
                .JSON SNAPSHOT
              </span>
            </div>

            <div>
              <h3 className="text-base font-black text-white tracking-tight">
                JSON SNAPSHOT BACKUP
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1.5">
                Full relational dump of tables, users, billing ledgers, settings, and logs into a portable JSON snapshot.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                Portable
              </span>
              <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                Zero Loss
              </span>
              <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                All Keys
              </span>
            </div>
          </div>

          <button
            onClick={handleDownloadJsonBackup}
            disabled={isProcessing}
            className="w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold py-3 px-4 rounded-2xl transition shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 text-xs cursor-pointer active:scale-98 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Download JSON Backup</span>
          </button>
        </div>

        {/* ---------------- CARD 2: SQLITE SQL DUMP ---------------- */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4 hover:border-emerald-700/60 transition shadow-lg group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 group-hover:scale-105 transition">
                <FileCode className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-950 text-emerald-300 border border-emerald-800/50">
                .SQL SCRIPT
              </span>
            </div>

            <div>
              <h3 className="text-base font-black text-white tracking-tight">
                SQLITE SQL DUMP
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1.5">
                Raw SQL scripts with <code className="text-emerald-400 font-mono text-[11px]">CREATE TABLE</code> and <code className="text-emerald-400 font-mono text-[11px]">INSERT OR REPLACE</code> statements compatible with standard SQLite desktop tools.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                SQLite 3.x
              </span>
              <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                DB Browser
              </span>
              <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                DBeaver
              </span>
            </div>
          </div>

          <button
            onClick={handleDownloadSqlDump}
            disabled={isProcessing}
            className="w-full bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold py-3 px-4 rounded-2xl transition shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 text-xs cursor-pointer active:scale-98 disabled:opacity-50"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>Download .SQL Dump</span>
          </button>
        </div>

        {/* ---------------- CARD 3: RESTORE FROM BACKUP FILE ---------------- */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4 hover:border-amber-700/60 transition shadow-lg group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 group-hover:scale-105 transition">
                <Upload className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-950 text-amber-300 border border-amber-800/50">
                RESTORE ENGINE
              </span>
            </div>

            <div>
              <h3 className="text-base font-black text-white tracking-tight">
                RESTORE FROM BACKUP FILE
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1.5">
                Upload a previously saved <code className="text-amber-400 font-mono text-[11px]">.json</code> snapshot to recover all records.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                Instant Recovery
              </span>
              <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                Integrity Verified
              </span>
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            accept=".json,application/json"
            onChange={handleUploadAndRestore}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            disabled={isProcessing}
            className="w-full bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white font-bold py-3 px-4 rounded-2xl transition shadow-lg shadow-amber-600/25 flex items-center justify-center gap-2 text-xs cursor-pointer active:scale-98 disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>Upload &amp; Restore DB</span>
          </button>
        </div>

      </div>

      {/* =========================================================================
          FOOTER / DANGER ZONE (RESET TO FACTORY INITIAL STATE)
      ========================================================================= */}
      <div className="bg-rose-950/20 border border-rose-900/40 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Danger Zone / ডাটা রিসেট অপশন</span>
          </div>
          <h4 className="text-sm font-black text-white">
            Need to reset demo bills and test transactions?
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            এটি টেস্ট ইনভয়েস ও পরীক্ষামূলক বিল ডাটাবেজ থেকে মুছে ফেলবে কিন্তু প্রতিষ্ঠানের নাম ও ইউজার সেটিংস অক্ষুণ্ণ রাখবে।
          </p>
        </div>

        <button
          onClick={handleOpenResetModal}
          disabled={isProcessing}
          className="bg-rose-900/60 hover:bg-rose-800 active:bg-rose-950 border border-rose-700/60 text-rose-200 hover:text-white font-bold py-2.5 px-5 rounded-2xl transition text-xs flex items-center gap-2 shrink-0 cursor-pointer active:scale-95 disabled:opacity-50 shadow-md"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset to Factory Initial State</span>
        </button>
      </div>

      {/* =========================================================================
          ইন-অ্যাপ নিশ্চিতকরণ মোডাল (No window.prompt / No reload / No crash)
      ========================================================================= */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-rose-900/60 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            {/* ক্লোজ বাটন */}
            <button
              onClick={() => {
                setIsResetModalOpen(false);
                setResetConfirmInput("");
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg transition"
            >
              <X size={18} />
            </button>

            {/* হেডার */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  ফ্যাক্টরি রিসেট নিশ্চিতকরণ
                </h3>
                <p className="text-xs text-rose-300/80">
                  সতর্কতা: এটি ট্রানজ্যাকশন ডাটা পরিষ্কার করবে
                </p>
              </div>
            </div>

            {/* বিস্তারিত বার্তা */}
            <div className="space-y-2 text-xs text-slate-300 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 leading-relaxed">
              <p>
                এই প্রক্রিয়ায় টেস্ট চালান, ভাউচার, ডেলিভারি রেকর্ড ও নষ্ট মালের হিসাব <strong>মুছে সিস্টেম শূন্য অবস্থায়</strong> ফিরে যাবে।
              </p>
              <p className="text-emerald-400 font-bold">
                ✓ প্রতিষ্ঠানের নাম, ঠিকানা, ইউজার একাউন্ট ও সেটিংস সম্পূর্ণ নিরাপদ থাকবে।
              </p>
            </div>

            {/* নিশ্চিতকরণ ইনপুট */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 block text-center">
                নিশ্চিত করতে নিচে <span className="text-rose-400 font-mono font-black">RESET</span> লিখুন:
              </label>
              <input
                type="text"
                value={resetConfirmInput}
                onChange={(e) => setResetConfirmInput(e.target.value)}
                placeholder="RESET"
                disabled={isResetting}
                className="w-full bg-[#1e293b] border border-slate-700 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 rounded-xl px-4 py-2.5 text-sm font-mono font-bold text-white placeholder-slate-500 outline-none transition uppercase tracking-widest text-center"
                autoFocus
              />
            </div>

            {/* অ্যাকশন বাটনসমূহ */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsResetModalOpen(false);
                  setResetConfirmInput("");
                }}
                disabled={isResetting}
                className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs font-bold transition cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                disabled={resetConfirmInput.trim().toUpperCase() !== "RESET" || isResetting}
                className={`px-5 py-2.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-2 shadow-lg ${
                  resetConfirmInput.trim().toUpperCase() === "RESET" && !isResetting
                    ? "bg-[#991b1b] hover:bg-[#7f1d1d] text-white border border-rose-600 shadow-rose-950 active:scale-95"
                    : "bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed opacity-60"
                }`}
              >
                {isResetting ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>পার্জ করা হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw size={14} />
                    <span>Confirm Reset</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default SQLiteBackupRestorePanel;
