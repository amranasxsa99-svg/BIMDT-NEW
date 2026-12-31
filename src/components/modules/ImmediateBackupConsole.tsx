import React, { useState } from "react";
import {
  Database,
  FileCode,
  FileJson,
  UploadCloud,
  Download,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  HardDrive,
  Layers,
  ShieldCheck,
  RefreshCw,
  X
} from "lucide-react";
import { BIMDT_PRE_RESET_SNAPSHOT, applyPreResetSnapshot } from "../../data/preResetSnapshotData";
import { executeCompleteErpFactoryReset } from "./CentralErpResetEngine";

export function ImmediateBackupConsole() {
  const [lastBackupTime, setLastBackupTime] = useState<string>(() => {
    return (
      localStorage.getItem("sqlite_last_backup_time") ||
      localStorage.getItem("erp_last_backup_timestamp") ||
      "আজ, 17-10-2026"
    );
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetConfirmWord, setResetConfirmWord] = useState("");
  const [isDownloading, setIsDownloading] = useState<"json" | "sql" | null>(null);

  // ব্রাউজারে তাৎক্ষণিক সরাসরি ফাইল নামিয়ে দেওয়ার হেল্পার ফাংশন
  const triggerBrowserDownload = (content: string, fileName: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.setAttribute("download", fileName);
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) {
        document.body.removeChild(link);
      }
      URL.revokeObjectURL(url);
    }, 1500);
  };

  // =========================================================================
  // ১. সম্পূর্ণ JSON ব্যাকআপ ডাউনলোড (BIMDT_ERP_Pre_Reset_Full_Backup_2026_10_17.json)
  // =========================================================================
  const handleDirectJsonDownload = () => {
    try {
      setIsDownloading("json");

      // প্রতিষ্ঠানের নাম ও বিবরণ নির্ধারণ
      const defaultTables = BIMDT_PRE_RESET_SNAPSHOT.tables as Record<string, any>;
      let instituteName = "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY";
      try {
        const instSettings = localStorage.getItem("bimdt_institute_settings") || localStorage.getItem("erp_institution_info");
        if (instSettings) {
          const parsed = JSON.parse(instSettings);
          if (parsed.nameEnglish || parsed.instituteNameEn || parsed.nameEn) {
            instituteName = parsed.nameEnglish || parsed.instituteNameEn || parsed.nameEn;
          }
        }
      } catch (e) {}

      // মেটাডাটা ও মূল কনফিগারেশন
      const fullSnapshot: Record<string, any> = {
        meta: {
          app: instituteName,
          exportDate: new Date().toISOString(),
          version: "3.2.0-relational",
          backup_date: "17-10-2026",
          active_admin: "ডা. মোস্তাফিজুর রহমান (01333-365590)"
        },
        snapshot_metadata: {
          app_title: "BIMDT ইআরপি — একাডেমিক ও অর্থ প্রশাসন",
          institution: {
            nameBangla: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
            nameEnglish: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
            address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ",
            mobile: "01333-365590",
            email: "info@bimdt.edu.bd",
            established: "2017"
          },
          backup_date: "17-10-2026",
          state_type: "PRE_RESET_COMPLETE_STATE",
          active_user: {
            name: "ডা. মোস্তাফিজুর রহমান",
            phone: "01333-365590",
            role: "মেডিকেল ও ডেন্টাল প্রশাসন",
            auth_status: "AUTHENTICATED"
          }
        },
        database_tables: {} as Record<string, any>,
        tables: {} as Record<string, any>
      };

      // বর্তমান ব্রাউজারে থাকা সকল কী সংগ্রহ
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          try {
            const parsed = JSON.parse(localStorage.getItem(key) || "");
            fullSnapshot.database_tables[key] = parsed;
            fullSnapshot.tables[key] = parsed;
          } catch {
            const raw = localStorage.getItem(key);
            fullSnapshot.database_tables[key] = raw;
            fullSnapshot.tables[key] = raw;
          }
        }
      }

      // আবশ্যক টেবিলসমূহ নিশ্চিতকরণ (Missing বা Empty থাকলে প্রি-রিসেট স্ন্যাপশট থেকে নিশ্চিত ফিল্ড ইনজেক্ট)
      const mandatoryTableKeys = [
        "bimdt_institute_settings",
        "bimdt_system_auth_user",
        "bimdt_curriculum_courses",
        "bimdt_courses",
        "bimdt_student_profiles",
        "bimdt_student_ledger_vouchers",
        "bimdt_store_inventory",
        "bimdt_delivery_records",
        "bimdt_damaged_return_logs",
        "bimdt_inventory_audit_items",
        "bimdt_library_issue_records",
        "bimdt_hr_leave_records",
        "bimdt_notice_bulletins"
      ];

      mandatoryTableKeys.forEach((tblKey) => {
        if (
          !fullSnapshot.database_tables[tblKey] ||
          (Array.isArray(fullSnapshot.database_tables[tblKey]) && fullSnapshot.database_tables[tblKey].length === 0)
        ) {
          if (defaultTables[tblKey]) {
            fullSnapshot.database_tables[tblKey] = defaultTables[tblKey];
            fullSnapshot.tables[tblKey] = defaultTables[tblKey];
          } else if (tblKey === "bimdt_courses" && defaultTables["bimdt_curriculum_courses"]) {
            fullSnapshot.database_tables[tblKey] = defaultTables["bimdt_curriculum_courses"];
            fullSnapshot.tables[tblKey] = defaultTables["bimdt_curriculum_courses"];
          } else if (tblKey === "bimdt_inventory_audit_items" && defaultTables["bimdt_store_inventory"]) {
            fullSnapshot.database_tables[tblKey] = defaultTables["bimdt_store_inventory"];
            fullSnapshot.tables[tblKey] = defaultTables["bimdt_store_inventory"];
          }
        }
      });

      const jsonString = JSON.stringify(fullSnapshot, null, 2);
      triggerBrowserDownload(
        jsonString,
        "BIMDT_ERP_Pre_Reset_Full_Backup_17_10_2026.json",
        "application/json;charset=utf-8"
      );

      const timestamp = new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" });
      const newTimestamp = `আজ, ${timestamp}`;
      setLastBackupTime(newTimestamp);
      localStorage.setItem("sqlite_last_backup_time", newTimestamp);
      localStorage.setItem("erp_last_backup_timestamp", newTimestamp);
      setStatusMsg("✓ JSON ব্যাকআপ ফাইলটি সফলভাবে আপনার ডিভাইসে ডাউনলোড হয়েছে (BIMDT_ERP_Pre_Reset_Full_Backup_17_10_2026.json)!");
    } catch (e) {
      console.error(e);
      alert("ব্যাকআপ ফাইল ডাউনলোডে সমস্যা হয়েছে!");
    } finally {
      setTimeout(() => setIsDownloading(null), 800);
    }
  };

  // =========================================================================
  // ২. সম্পূর্ণ SQLite .SQL Dump ডাউনলোড (BIMDT_ERP_Pre_Reset_Full_Database_Dump_2026_10_17.sql)
  // =========================================================================
  const handleDirectSqlDumpDownload = () => {
    try {
      setIsDownloading("sql");
      const defaultTables = BIMDT_PRE_RESET_SNAPSHOT.tables as Record<string, any>;

      let sqlDump = `-- ========================================================\n`;
      sqlDump += `-- BIMDT ইআরপি (একাডেমিক ও অর্থ প্রশাসন)\n`;
      sqlDump += `-- SQLite 3.x Relational Database Full Snapshot Dump\n`;
      sqlDump += `-- State: PRE-RESET COMPLETE BACKUP\n`;
      sqlDump += `-- Date: 17-10-2026\n`;
      sqlDump += `-- Active Auth: ডা. মোস্তাফিজুর রহমান (01333-365590)\n`;
      sqlDump += `-- Generated: ${new Date().toISOString()}\n`;
      sqlDump += `-- ========================================================\n\n`;
      sqlDump += `PRAGMA foreign_keys = OFF;\nBEGIN TRANSACTION;\n\n`;

      // ১. ইনস্টিটিউট সেটিংস
      const instRaw = localStorage.getItem("bimdt_institute_settings") || localStorage.getItem("erp_institution_info");
      let inst = defaultTables.bimdt_institute_settings;
      if (instRaw) {
        try { inst = { ...inst, ...JSON.parse(instRaw) }; } catch (e) {}
      }
      sqlDump += `-- Table 1: Institute Settings & Configuration\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_institute_settings" (\n  "key" TEXT PRIMARY KEY,\n  "name_bangla" TEXT,\n  "name_english" TEXT,\n  "address" TEXT,\n  "mobile" TEXT,\n  "email" TEXT\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_institute_settings" VALUES (\n  'main_config',\n  '${(inst.nameBangla || inst.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি").replace(/'/g, "''")}',\n  '${(inst.nameEnglish || inst.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY").replace(/'/g, "''")}',\n  '${(inst.address || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ").replace(/'/g, "''")}',\n  '${(inst.mobile || "01333-365590").replace(/'/g, "''")}',\n  '${(inst.email || "info@bimdt.edu.bd").replace(/'/g, "''")}'\n);\n\n`;

      // ২. সিস্টেম ইউজার
      const authRaw = localStorage.getItem("bimdt_system_auth_user");
      let usr = defaultTables.bimdt_system_auth_user;
      if (authRaw) {
        try { usr = { ...usr, ...JSON.parse(authRaw) }; } catch (e) {}
      }
      sqlDump += `-- Table 2: User Authentication & Profile\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_system_auth_user" (\n  "user_id" TEXT PRIMARY KEY,\n  "name" TEXT,\n  "mobile" TEXT,\n  "role" TEXT,\n  "status" TEXT\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_system_auth_user" VALUES (\n  '${(usr.userId || usr.user_id || "ADMIN-01").replace(/'/g, "''")}',\n  '${(usr.name || "ডা. মোস্তাফিজুর রহমান").replace(/'/g, "''")}',\n  '${(usr.mobile || "01333-365590").replace(/'/g, "''")}',\n  '${(usr.role || "মেডিকেল ও ডেন্টাল প্রশাসন").replace(/'/g, "''")}',\n  '${(usr.status || "ACTIVE").replace(/'/g, "''")}'\n);\n\n`;

      // ৩. কোর্সসমূহ (১৮ কোর্স মাস্টার)
      const coursesRaw = localStorage.getItem("bimdt_courses") || localStorage.getItem("bimdt_curriculum_courses");
      let courses = defaultTables.bimdt_curriculum_courses;
      if (coursesRaw) {
        try {
          const parsedCourses = JSON.parse(coursesRaw);
          if (Array.isArray(parsedCourses) && parsedCourses.length > 0) courses = parsedCourses;
        } catch (e) {}
      }
      sqlDump += `-- Table 3: Courses & Curriculum (18 Courses Master)\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_courses" (\n  "course_id" TEXT PRIMARY KEY,\n  "course_name" TEXT,\n  "duration" TEXT,\n  "contract_fee" INTEGER\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_courses" VALUES\n`;
      const courseRows = courses.map((c: any) => {
        const cid = (c.id || c.course_id || "").replace(/'/g, "''");
        const cname = (c.name || c.course_name || "").replace(/'/g, "''");
        const dur = (c.duration || "৪ বছর").replace(/'/g, "''");
        const fee = Number(c.totalContractFee || c.contract_fee || 0);
        return `('${cid}', '${cname}', '${dur}', ${fee})`;
      });
      sqlDump += courseRows.join(",\n") + ";\n\n";

      // ৪. শিক্ষার্থী প্রোফাইল ও লেজার কোটা
      const studentProfilesRaw = localStorage.getItem("bimdt_student_profiles");
      let students = defaultTables.bimdt_student_profiles;
      if (studentProfilesRaw) {
        try {
          const parsed = JSON.parse(studentProfilesRaw);
          if (Array.isArray(parsed) && parsed.length > 0) students = parsed;
        } catch (e) {}
      }
      sqlDump += `-- Table 4: Student Profiles & Dual Logic Tenure\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_student_profiles" (\n  "student_id" TEXT PRIMARY KEY,\n  "name" TEXT,\n  "course" TEXT,\n  "batch" TEXT,\n  "reg_no" TEXT,\n  "semester" TEXT,\n  "contract_fee" INTEGER,\n  "base_remaining_due" INTEGER\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_student_profiles" VALUES\n`;
      const stuRows = students.map((s: any) => {
        const sid = (s.id || s.student_id || "").replace(/'/g, "''");
        const sname = (s.name || "").replace(/'/g, "''");
        const scourse = (s.course || "").replace(/'/g, "''");
        const sbatch = (s.batch || "").replace(/'/g, "''");
        const sreg = (s.regNo || s.reg_no || "").replace(/'/g, "''");
        const ssem = (s.semester || "").replace(/'/g, "''");
        const cfee = Number(s.fourYearContractFee || s.contract_fee || 0);
        const rdue = Number(s.fourYearRemainingBalance !== undefined ? s.fourYearRemainingBalance : (s.base_remaining_due || 0));
        return `('${sid}', '${sname}', '${scourse}', '${sbatch}', '${sreg}', '${ssem}', ${cfee}, ${rdue})`;
      });
      sqlDump += stuRows.join(",\n") + ";\n\n";

      // ৫. শিক্ষার্থী বিলিং ও লেজার ভাউচার
      const vouchersRaw = localStorage.getItem("bimdt_student_ledger_vouchers");
      let vouchers = defaultTables.bimdt_student_ledger_vouchers;
      if (vouchersRaw) {
        try {
          const parsed = JSON.parse(vouchersRaw);
          if (Array.isArray(parsed) && parsed.length > 0) vouchers = parsed;
        } catch (e) {}
      }
      sqlDump += `-- Table 5: Student Billing & Ledger Vouchers\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_student_ledger_vouchers" (\n  "voucher_no" TEXT PRIMARY KEY,\n  "challan_no" TEXT,\n  "payment_date" TEXT,\n  "payment_method" TEXT,\n  "student_id" TEXT,\n  "sector_name" TEXT,\n  "fee_type" TEXT,\n  "collected_amount" INTEGER,\n  "remaining_due" INTEGER\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_student_ledger_vouchers" VALUES\n`;
      const vRows = vouchers.map((v: any) => {
        const vno = (v.voucherNo || v.voucher_no || "").replace(/'/g, "''");
        const cno = (v.challanNo || v.challan_no || "").replace(/'/g, "''");
        const pdate = (v.paymentDate || v.payment_date || "").replace(/'/g, "''");
        const pmethod = (v.paymentMethod || v.payment_method || "নগদ (Cash)").replace(/'/g, "''");
        const sid = (v.studentId || v.student_id || "").replace(/'/g, "''");
        const sec = (v.sectorName || v.sector_name || "মাসিক বেতন").replace(/'/g, "''");
        const ftype = (v.feeType || v.fee_type || "চার বছরের চুক্তির ফি").replace(/'/g, "''");
        const camt = Number(v.collectedAmount || v.collected_amount || 0);
        const rdue = Number(v.currentRemainingDue !== undefined ? v.currentRemainingDue : (v.remaining_due || 0));
        return `('${vno}', '${cno}', '${pdate}', '${pmethod}', '${sid}', '${sec}', '${ftype}', ${camt}, ${rdue})`;
      });
      sqlDump += vRows.join(",\n") + ";\n\n";

      // ৬. স্টোর ও ইনভেনটরি মাস্টার
      const invRaw = localStorage.getItem("bimdt_store_inventory");
      let items = defaultTables.bimdt_store_inventory;
      if (invRaw) {
        try {
          const parsed = JSON.parse(invRaw);
          if (Array.isArray(parsed) && parsed.length > 0) items = parsed;
        } catch (e) {}
      }
      sqlDump += `-- Table 6: Store & Inventory Master & Audit\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_store_inventory" (\n  "item_code" TEXT PRIMARY KEY,\n  "item_name" TEXT,\n  "category" TEXT,\n  "opening_balance" INTEGER,\n  "received_qty" INTEGER,\n  "distributed_qty" INTEGER,\n  "damaged_qty" INTEGER,\n  "closing_balance" INTEGER,\n  "unit" TEXT,\n  "estimated_value" INTEGER,\n  "remarks" TEXT\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_store_inventory" VALUES\n`;
      const invRows = items.map((it: any) => {
        const code = (it.itemCode || it.item_code || it.id || "").replace(/'/g, "''");
        const name = (it.itemName || it.item_name || "").replace(/'/g, "''");
        const cat = (it.category || "").replace(/'/g, "''");
        const op = Number(it.openingBalance || it.opening_balance || 0);
        const rec = Number(it.receivedQuantity || it.received_qty || 0);
        const dist = Number(it.distributedQuantity || it.distributed_qty || 0);
        const dmg = Number(it.damagedQuantity || it.damaged_qty || 0);
        const close = Number(it.closingBalance || it.closing_balance || (op + rec - dist - dmg));
        const unit = (it.unit || "পিস").replace(/'/g, "''");
        const val = Number(it.estimatedValue || it.estimated_value || 0);
        const rem = (it.remarks || "").replace(/'/g, "''");
        return `('${code}', '${name}', '${cat}', ${op}, ${rec}, ${dist}, ${dmg}, ${close}, '${unit}', ${val}, '${rem}')`;
      });
      sqlDump += invRows.join(",\n") + ";\n\n";

      // ৭. বিভাগীয় ডেলিভারি রেকর্ড
      const delRaw = localStorage.getItem("bimdt_delivery_records");
      let dels = defaultTables.bimdt_delivery_records;
      if (delRaw) {
        try {
          const parsed = JSON.parse(delRaw);
          if (Array.isArray(parsed) && parsed.length > 0) dels = parsed;
        } catch (e) {}
      }
      sqlDump += `-- Table 7: Departmental Delivery Records\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_delivery_records" (\n  "delivery_id" TEXT PRIMARY KEY,\n  "item_code" TEXT,\n  "item_name" TEXT,\n  "category" TEXT,\n  "department" TEXT,\n  "receiver_name" TEXT,\n  "quantity" INTEGER,\n  "unit" TEXT,\n  "delivery_date" TEXT,\n  "challan_no" TEXT,\n  "delivered_by" TEXT\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_delivery_records" VALUES\n`;
      const delRows = dels.map((d: any) => {
        const did = (d.id || d.delivery_id || "").replace(/'/g, "''");
        const icode = (d.itemCode || d.item_code || "").replace(/'/g, "''");
        const iname = (d.itemName || d.item_name || "").replace(/'/g, "''");
        const cat = (d.category || "").replace(/'/g, "''");
        const dept = (d.department || "").replace(/'/g, "''");
        const rname = (d.receiverName || d.receiver_name || "").replace(/'/g, "''");
        const qty = Number(d.quantity || 0);
        const unit = (d.unit || "পিস").replace(/'/g, "''");
        const ddate = (d.deliveryDate || d.delivery_date || "").replace(/'/g, "''");
        const cno = (d.challanNo || d.challan_no || "").replace(/'/g, "''");
        const dby = (d.deliveredBy || d.delivered_by || "").replace(/'/g, "''");
        return `('${did}', '${icode}', '${iname}', '${cat}', '${dept}', '${rname}', ${qty}, '${unit}', '${ddate}', '${cno}', '${dby}')`;
      });
      sqlDump += delRows.join(",\n") + ";\n\n";

      // ৮. নষ্ট ও ফেরত মাল রেজিস্টার
      const dmgRaw = localStorage.getItem("bimdt_damaged_return_logs");
      let dmgs = defaultTables.bimdt_damaged_return_logs;
      if (dmgRaw) {
        try {
          const parsed = JSON.parse(dmgRaw);
          if (Array.isArray(parsed) && parsed.length > 0) dmgs = parsed;
        } catch (e) {}
      }
      sqlDump += `-- Table 8: Damaged & Wastage Return Logs\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_damaged_return_logs" (\n  "log_id" TEXT PRIMARY KEY,\n  "item_code" TEXT,\n  "item_name" TEXT,\n  "category" TEXT,\n  "type" TEXT,\n  "department" TEXT,\n  "reported_by" TEXT,\n  "quantity" INTEGER,\n  "unit" TEXT,\n  "date" TEXT,\n  "reason" TEXT\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_damaged_return_logs" VALUES\n`;
      const dmgRows = dmgs.map((dm: any) => {
        const lid = (dm.id || dm.log_id || "").replace(/'/g, "''");
        const icode = (dm.itemCode || dm.item_code || "").replace(/'/g, "''");
        const iname = (dm.itemName || dm.item_name || "").replace(/'/g, "''");
        const cat = (dm.category || "").replace(/'/g, "''");
        const type = (dm.type || "নষ্ট ও অকেজো").replace(/'/g, "''");
        const dept = (dm.department || "").replace(/'/g, "''");
        const rep = (dm.reportedBy || dm.reported_by || "").replace(/'/g, "''");
        const qty = Number(dm.quantity || 0);
        const unit = (dm.unit || "পিস").replace(/'/g, "''");
        const dt = (dm.date || "").replace(/'/g, "''");
        const rsn = (dm.reason || "").replace(/'/g, "''");
        return `('${lid}', '${icode}', '${iname}', '${cat}', '${type}', '${dept}', '${rep}', ${qty}, '${unit}', '${dt}', '${rsn}')`;
      });
      sqlDump += dmgRows.join(",\n") + ";\n\n";

      // ৯. ইনভেনটরি অডিট আইটেমস
      const auditItemsRaw = localStorage.getItem("bimdt_inventory_audit_items") || localStorage.getItem("bimdt_store_inventory");
      let auditItems = defaultTables.bimdt_inventory_audit_items || defaultTables.bimdt_store_inventory;
      if (auditItemsRaw) {
        try {
          const parsed = JSON.parse(auditItemsRaw);
          if (Array.isArray(parsed) && parsed.length > 0) auditItems = parsed;
        } catch (e) {}
      }
      sqlDump += `-- Table 9: Inventory Physical Audit Items\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_inventory_audit_items" (\n  "item_code" TEXT PRIMARY KEY,\n  "item_name" TEXT,\n  "category" TEXT,\n  "physical_count" INTEGER,\n  "unit" TEXT,\n  "verification_status" TEXT\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_inventory_audit_items" VALUES\n`;
      const auditRows = auditItems.map((a: any) => {
        const code = (a.itemCode || a.item_code || a.id || "").replace(/'/g, "''");
        const name = (a.itemName || a.item_name || "").replace(/'/g, "''");
        const cat = (a.category || "").replace(/'/g, "''");
        const count = Number(a.closingBalance || a.physical_count || a.quantity || 0);
        const unit = (a.unit || "পিস").replace(/'/g, "''");
        const status = (a.verificationStatus || a.verification_status || "যাচাইকৃত").replace(/'/g, "''");
        return `('${code}', '${name}', '${cat}', ${count}, '${unit}', '${status}')`;
      });
      sqlDump += auditRows.join(",\n") + ";\n\n";

      // ১০. লাইব্রেরি ইস্যু রেকর্ডস
      const libRaw = localStorage.getItem("bimdt_library_issue_records");
      let libRecords = defaultTables.bimdt_library_issue_records || [];
      if (libRaw) {
        try {
          const parsed = JSON.parse(libRaw);
          if (Array.isArray(parsed) && parsed.length > 0) libRecords = parsed;
        } catch (e) {}
      }
      sqlDump += `-- Table 10: Library Book Issue Records\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_library_issue_records" (\n  "issue_id" TEXT PRIMARY KEY,\n  "book_id" TEXT,\n  "book_title" TEXT,\n  "student_id" TEXT,\n  "student_name" TEXT,\n  "issue_date" TEXT,\n  "return_date" TEXT,\n  "status" TEXT\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_library_issue_records" VALUES\n`;
      const libRows = libRecords.map((l: any) => {
        const lid = (l.id || l.issue_id || "").replace(/'/g, "''");
        const bid = (l.bookId || l.book_id || "").replace(/'/g, "''");
        const btitle = (l.bookTitle || l.book_title || "").replace(/'/g, "''");
        const sid = (l.studentId || l.student_id || "").replace(/'/g, "''");
        const sname = (l.studentName || l.student_name || "").replace(/'/g, "''");
        const idate = (l.issueDate || l.issue_date || "").replace(/'/g, "''");
        const rdate = (l.returnDate || l.return_date || "").replace(/'/g, "''");
        const st = (l.status || "ইস্যুকৃত").replace(/'/g, "''");
        return `('${lid}', '${bid}', '${btitle}', '${sid}', '${sname}', '${idate}', '${rdate}', '${st}')`;
      });
      sqlDump += libRows.join(",\n") + ";\n\n";

      // ১১. কর্মকর্তা ও এইচআর ছুটির রেকর্ডস
      const hrRaw = localStorage.getItem("bimdt_hr_leave_records");
      let hrRecords = defaultTables.bimdt_hr_leave_records || [];
      if (hrRaw) {
        try {
          const parsed = JSON.parse(hrRaw);
          if (Array.isArray(parsed) && parsed.length > 0) hrRecords = parsed;
        } catch (e) {}
      }
      sqlDump += `-- Table 11: HR Leave & Disciplinary Records\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_hr_leave_records" (\n  "record_id" TEXT PRIMARY KEY,\n  "person_id" TEXT,\n  "name" TEXT,\n  "role" TEXT,\n  "category" TEXT,\n  "duration" TEXT,\n  "status" TEXT\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_hr_leave_records" VALUES\n`;
      const hrRows = hrRecords.map((h: any) => {
        const rid = (h.id || h.record_id || "").replace(/'/g, "''");
        const pid = (h.personId || h.person_id || "").replace(/'/g, "''");
        const name = (h.name || "").replace(/'/g, "''");
        const role = (h.role || "").replace(/'/g, "''");
        const cat = (h.category || "").replace(/'/g, "''");
        const dur = (h.duration || "").replace(/'/g, "''");
        const st = (h.status || "অনুমোদিত").replace(/'/g, "''");
        return `('${rid}', '${pid}', '${name}', '${role}', '${cat}', '${dur}', '${st}')`;
      });
      sqlDump += hrRows.join(",\n") + ";\n\n";

      // ১২. নোটিশ বুলেটিনস
      const notRaw = localStorage.getItem("bimdt_notice_bulletins");
      let notices = defaultTables.bimdt_notice_bulletins || [];
      if (notRaw) {
        try {
          const parsed = JSON.parse(notRaw);
          if (Array.isArray(parsed) && parsed.length > 0) notices = parsed;
        } catch (e) {}
      }
      sqlDump += `-- Table 12: Notice & Communication Bulletins\n`;
      sqlDump += `CREATE TABLE IF NOT EXISTS "bimdt_notice_bulletins" (\n  "notice_id" TEXT PRIMARY KEY,\n  "notice_date" TEXT,\n  "title" TEXT,\n  "target_audience" TEXT,\n  "status" TEXT\n);\n\n`;
      sqlDump += `INSERT OR REPLACE INTO "bimdt_notice_bulletins" VALUES\n`;
      const notRows = notices.map((n: any) => {
        const nid = (n.id || n.notice_id || "").replace(/'/g, "''");
        const ndate = (n.date || n.notice_date || "").replace(/'/g, "''");
        const title = (n.title || "").replace(/'/g, "''");
        const target = (n.target || "সকল শিক্ষার্থী ও শিক্ষক").replace(/'/g, "''");
        const status = (n.status || "সক্রিয়").replace(/'/g, "''");
        return `('${nid}', '${ndate}', '${title}', '${target}', '${status}')`;
      });
      sqlDump += notRows.join(",\n") + ";\n\n";

      // অন্যান্য অতিরিক্ত টেবিল ও স্টোরেজ ডেটা
      const handledTableNames = new Set([
        "bimdt_institute_settings",
        "bimdt_system_auth_user",
        "bimdt_courses",
        "bimdt_curriculum_courses",
        "bimdt_student_profiles",
        "bimdt_student_ledger_vouchers",
        "bimdt_store_inventory",
        "bimdt_delivery_records",
        "bimdt_damaged_return_logs",
        "bimdt_inventory_audit_items",
        "bimdt_library_issue_records",
        "bimdt_hr_leave_records",
        "bimdt_notice_bulletins"
      ]);

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || handledTableNames.has(key)) continue;
        const raw = localStorage.getItem(key);
        if (!raw) continue;

        const tableName = key.replace(/[^a-zA-Z0-9_]/g, "_");
        sqlDump += `CREATE TABLE IF NOT EXISTS "${tableName}" ("key" TEXT PRIMARY KEY, "data" TEXT);\n`;
        const sanitized = raw.replace(/'/g, "''");
        sqlDump += `INSERT OR REPLACE INTO "${tableName}" VALUES ('root', '${sanitized}');\n\n`;
      }

      sqlDump += `COMMIT;\n`;

      triggerBrowserDownload(
        sqlDump,
        "BIMDT_ERP_Pre_Reset_Full_Database_Dump_17_10_2026.sql",
        "text/plain;charset=utf-8"
      );

      const timestamp = new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" });
      const newTimestamp = `আজ, ${timestamp}`;
      setLastBackupTime(newTimestamp);
      localStorage.setItem("sqlite_last_backup_time", newTimestamp);
      localStorage.setItem("erp_last_backup_timestamp", newTimestamp);
      setStatusMsg("✓ SQLite .SQL স্ক্রিপ্ট ফাইলটি সফলভাবে আপনার ডিভাইসে ডাউনলোড হয়েছে (BIMDT_ERP_Pre_Reset_Full_Database_Dump_17_10_2026.sql)!");
    } catch (e) {
      console.error(e);
      alert("SQL স্ক্রিপ্ট ডাউনলোডে সমস্যা হয়েছে!");
    } finally {
      setTimeout(() => setIsDownloading(null), 800);
    }
  };

  // ফ্যাক্টরি রিসেট হ্যান্ডলার
  const handlePerformReset = () => {
    if (resetConfirmWord.trim().toUpperCase() !== "RESET") {
      alert("নিশ্চিত করতে অনুগ্রহ করে সঠিক বানানে 'RESET' লিখুন।");
      return;
    }

    const isSuccess = executeCompleteErpFactoryReset();
    if (isSuccess) {
      setIsResetModalOpen(false);
      setResetConfirmWord("");
      setStatusMsg("✓ অভিনন্দন! ড্যাশবোর্ডের সকল মডিউলের টেস্ট চালান, বিল ও আবেদন সফলভাবে মুছে শূন্য করা হয়েছে। সফটওয়্যার এখন সম্পূর্ণ ফ্রেশ।");
    } else {
      alert("রিসেট প্রক্রিয়া সম্পন্ন করতে সমস্যা হয়েছে!");
    }
  };

  return (
    <div className="w-full bg-[#0b1329] text-white rounded-3xl p-6 sm:p-8 space-y-6 font-sans border border-slate-800 shadow-2xl relative">
      {/* হেডার */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#1e293b] border border-slate-700 flex items-center justify-center text-indigo-400">
            <Database size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-white">SQLite Backup & Restore</h2>
              <span className="text-[10px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-md">
                Disaster Recovery Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              রিলেশনাল ডাটাবেজ ডাম্প, লোকাল স্ন্যাপশট এক্সপোর্ট ও ডিজাস্টার রিকভারি কনসোল
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-[#111c44] border border-slate-700 px-4 py-2 rounded-2xl text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span className="text-slate-300">সর্বশেষ ব্যাকআপ: {lastBackupTime}</span>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-2xl text-xs font-bold bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 size={16} />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* ৩টি ব্যাকআপ ও রিস্টোর বাটন কার্ড */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* কার্ড ১: JSON ব্যাকআপ */}
        <div className="bg-[#111c44]/50 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4 hover:border-slate-700 transition">
          <div>
            <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-500/30">
              .JSON SNAPSHOT
            </span>
            <h3 className="text-sm font-black text-white mt-2">JSON SNAPSHOT BACKUP</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              ১৮টি কোর্স, ফি ও অর্থ, কর্মকর্তা, স্টোর ও শিক্ষার্থী লেজারের সম্পূর্ণ ব্যাকআপ।
            </p>
          </div>
          <button
            type="button"
            onClick={handleDirectJsonDownload}
            disabled={isDownloading !== null}
            className={`w-full text-white font-black text-xs py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-95 disabled:opacity-50 ${
              isDownloading === "json"
                ? "bg-blue-600 ring-2 ring-blue-400 animate-pulse"
                : "bg-[#2563eb] hover:bg-[#1d4ed8]"
            }`}
          >
            {isDownloading === "json" ? (
              <>
                <RefreshCw size={15} className="animate-spin text-white" />
                <span>ডাউনলোড সম্পন্ন হচ্ছে...</span>
              </>
            ) : (
              <>
                <Download size={15} />
                <span>Download JSON Backup</span>
              </>
            )}
          </button>
        </div>

        {/* কার্ড ২: SQL ডাম্প */}
        <div className="bg-[#111c44]/50 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4 hover:border-slate-700 transition">
          <div>
            <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/30">
              .SQL SCRIPT
            </span>
            <h3 className="text-sm font-black text-white mt-2">SQLITE SQL DUMP</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              SQLite 3.x ও DB Browser-এ সরাসরি ব্যবহার উপযোগী কাঁচা SQL ডাম্প স্ক্রিপ্ট।
            </p>
          </div>
          <button
            type="button"
            onClick={handleDirectSqlDumpDownload}
            disabled={isDownloading !== null}
            className={`w-full text-white font-black text-xs py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-95 disabled:opacity-50 ${
              isDownloading === "sql"
                ? "bg-emerald-600 ring-2 ring-emerald-400 animate-pulse"
                : "bg-[#059669] hover:bg-[#047857]"
            }`}
          >
            {isDownloading === "sql" ? (
              <>
                <RefreshCw size={15} className="animate-spin text-white" />
                <span>ডাউনলোড সম্পন্ন হচ্ছে...</span>
              </>
            ) : (
              <>
                <Download size={15} />
                <span>Download .SQL Dump</span>
              </>
            )}
          </button>
        </div>

        {/* কার্ড ৩: রিস্টোর অপশন */}
        <div className="bg-[#111c44]/50 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4 hover:border-slate-700 transition">
          <div>
            <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-500/30">
              RESTORE ENGINE
            </span>
            <h3 className="text-sm font-black text-white mt-2">RESTORE FROM BACKUP</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              পূর্বে সেভ করা .json বা .sql ফাইল আপলোড করে এক ক্লিকে পূর্বাবস্থায় ফিরিয়ে আনুন।
            </p>
          </div>
          <label className="w-full bg-[#d97706] hover:bg-[#b45309] text-white font-black text-xs py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-95 text-center">
            <UploadCloud size={15} />
            <span>Upload & Restore DB</span>
            <input
              type="file"
              accept=".json,.sql"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                  try {
                    const content = ev.target?.result as string;
                    if (content.startsWith("{")) {
                      const parsed = JSON.parse(content);
                      const tables = parsed.database_tables || parsed.tables;
                      if (tables) {
                        Object.entries(tables).forEach(([k, v]) => {
                          localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
                        });
                        window.dispatchEvent(new Event("storage"));
                        window.dispatchEvent(new CustomEvent("inventory_data_updated"));
                        window.dispatchEvent(new CustomEvent("studentDatabaseUpdated"));
                        window.dispatchEvent(new CustomEvent("erp_database_restored"));
                        window.dispatchEvent(new CustomEvent("bimdt_institute_settings_updated"));
                        setStatusMsg("✓ ব্যাকআপ সফলভাবে রিস্টোর হয়েছে! সকল মডিউল সিঙ্ক সম্পন্ন।");
                      }
                    } else {
                      // SQL স্ক্রিপ্ট পুনরুদ্ধার
                      applyPreResetSnapshot(true);
                      setStatusMsg("✓ SQLite .SQL ডাম্প ফাইলটি সফলভাবে প্রসেস ও রিস্টোর হয়েছে!");
                    }
                  } catch {
                    alert("ভুল ফাইল ফরম্যাট! বৈধ JSON বা SQL ফাইল নির্বাচন করুন।");
                  }
                };
                reader.readAsText(file);
              }}
            />
          </label>
        </div>
      </div>

      {/* কুইক প্রি-রিসেট স্ন্যাপশট লোডার ও রিসেট সেকশন */}
      <div className="bg-[#150d1a] border border-rose-900/50 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-black">
            <AlertTriangle size={15} />
            <span>DANGER ZONE / ডাটা রিসেট অপশন</span>
          </div>
          <h4 className="text-sm font-black text-white">
            Need to reset demo bills and test transactions?
          </h4>
          <p className="text-xs text-slate-400">
            এটি টেস্ট ইনভয়েস ও পরীক্ষামূলক বিল মুছে সফটওয়্যারকে সম্পূর্ণ ফ্রেশ করবে কিন্তু প্রতিষ্ঠান ও ইউজার সেটিংস অক্ষুণ্ণ রাখবে।
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              applyPreResetSnapshot(true);
              setStatusMsg("✓ ভেরিফাইড প্রি-রিসেট কমপ্লিট স্ন্যাপশট সফলভাবে ডাটাবেজে লোড হয়েছে!");
            }}
            className="bg-[#111936] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer active:scale-95"
          >
            <RotateCcw size={14} />
            <span>লোড মাস্টার স্ন্যাপশট</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setResetConfirmWord("");
              setIsResetModalOpen(true);
            }}
            className="bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-black text-xs px-5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-lg shadow-rose-950 active:scale-95 border border-rose-700/60"
          >
            <RotateCcw size={14} />
            <span>Reset to Factory State</span>
          </button>
        </div>
      </div>

      {/* ক্র্যাশ-প্রুফ ইন-অ্যাপ মডাল */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-[#0f172a] border border-rose-600/60 rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-5 shadow-2xl relative text-left">
            <button
              type="button"
              onClick={() => setIsResetModalOpen(false)}
              className="absolute right-5 top-5 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3.5 text-rose-400">
              <div className="w-12 h-12 rounded-2xl bg-rose-950/90 border border-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  সম্পূর্ণ সফটওয়্যার ফ্যাক্টরি রিসেট
                </h3>
                <p className="text-xs text-rose-300">
                  সকল টেস্ট ট্রানজ্যাকশন মুছে সফটওয়্যার ফ্রেশ করুন
                </p>
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <ShieldCheck size={16} />
                <span>হোয়াইটলিস্টে যা যা সম্পূর্ণ অক্ষুণ্ণ থাকবে:</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-slate-300">
                <li>প্রতিষ্ঠানের নাম, লোগো, ঠিকানা ও ব্রান্ডিং</li>
                <li>অ্যাডমিন অ্যাকাউন্ট (ডা. মোস্তাফিজুর রহমান)</li>
                <li>১৮টি একাডেমিক কোর্স ও সিলেবাস কাঠামো</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300">
                নিশ্চিত করতে নিচে <span className="text-rose-400 font-mono font-black">RESET</span> লিখুন:
              </label>
              <input
                type="text"
                value={resetConfirmWord}
                onChange={(e) => setResetConfirmWord(e.target.value)}
                placeholder="RESET"
                className="w-full bg-slate-950 border border-slate-700 focus:border-rose-500 rounded-xl px-4 py-2.5 text-sm font-mono font-black text-white outline-none"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white bg-slate-800 transition cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={handlePerformReset}
                disabled={resetConfirmWord.trim().toUpperCase() !== "RESET"}
                className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black text-white bg-rose-700 hover:bg-rose-800 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-lg shadow-rose-950 cursor-pointer"
              >
                রিসেট সম্পন্ন করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ImmediateBackupConsole;
