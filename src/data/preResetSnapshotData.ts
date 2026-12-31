/**
 * BIMDT ERP - ভেরিফাইড প্রি-রিসেট কমপ্লিট স্ন্যাপশট ডাটা
 * স্টেট টাইপ: PRE_RESET_COMPLETE_STATE (17-10-2026)
 * ডা. মোস্তাফিজুর রহমান | ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি
 */

export interface PreResetSnapshotType {
  snapshot_metadata: {
    app_title: string;
    institution: {
      nameBangla: string;
      nameEnglish: string;
      address: string;
      mobile: string;
      email: string;
      established: string;
    };
    backup_date: string;
    state_type: string;
    active_user: {
      name: string;
      phone: string;
      role: string;
      auth_status: string;
    };
  };
  tables: {
    bimdt_institute_settings: {
      nameBangla: string;
      nameEnglish: string;
      address: string;
      mobile: string;
      email: string;
      logoUrl: string;
    };
    bimdt_system_auth_user: {
      userId: string;
      name: string;
      mobile: string;
      role: string;
      designation: string;
    };
    bimdt_curriculum_courses: Array<{
      id: string;
      name: string;
      duration: string;
      totalContractFee: number;
    }>;
    bimdt_student_profiles: Array<{
      id: string;
      name: string;
      course: string;
      batch: string;
      regNo: string;
      semester: string;
      tenure_status: string;
      fourYearContractFee: number;
      fourYearRemainingBalance: number;
    }>;
    bimdt_student_ledger_vouchers: Array<{
      voucherNo: string;
      challanNo: string;
      paymentDate: string;
      paymentMethod: string;
      studentId: string;
      studentName: string;
      sectorName: string;
      feeType: string;
      collectedAmount: number;
      previousDue: number;
      currentRemainingDue: number;
    }>;
    bimdt_store_inventory: Array<{
      id: string;
      itemCode: string;
      itemName: string;
      category: string;
      openingBalance: number;
      receivedQuantity: number;
      previousStock: number;
      distributedQuantity: number;
      damagedQuantity: number;
      unit: string;
      estimatedValue: number;
      remarks: string;
    }>;
    bimdt_delivery_records: Array<{
      id: string;
      date: string;
      department: string;
      recipient: string;
      itemName: string;
      quantity: number;
      unit: string;
      status: string;
    }>;
    bimdt_damaged_return_logs: Array<{
      id: string;
      date: string;
      itemCode: string;
      itemName: string;
      quantity: number;
      reason: string;
      action: string;
    }>;
    bimdt_library_issue_records: Array<{
      id: string;
      bookTitle: string;
      studentId: string;
      studentName: string;
      issueDate: string;
      dueDate: string;
      status: string;
    }>;
    bimdt_hr_leave_records: Array<{
      id: string;
      employeeName: string;
      leaveType: string;
      days: number;
      status: string;
    }>;
    bimdt_notice_bulletins: Array<{
      id: string;
      date: string;
      title: string;
      target: string;
      status: string;
    }>;
  };
}

export const BIMDT_PRE_RESET_SNAPSHOT: PreResetSnapshotType = {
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
  tables: {
    bimdt_institute_settings: {
      nameBangla: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
      nameEnglish: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
      address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ",
      mobile: "01333-365590",
      email: "info@bimdt.edu.bd",
      logoUrl: ""
    },
    bimdt_system_auth_user: {
      userId: "ADMIN-01",
      name: "ডা. মোস্তাফিজুর রহমান",
      mobile: "01333-365590",
      role: "মেডিকেল ও ডেন্টাল প্রশাসন",
      designation: "প্রশাসনিক প্রধান"
    },
    bimdt_curriculum_courses: [
      {
        id: "CRS-01",
        name: "ডিপ্লোমা ইন ল্যাবরেটরি মেডিসিন",
        duration: "৪ বছর",
        totalContractFee: 344000
      },
      {
        id: "CRS-02",
        name: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
        duration: "৪ বছর",
        totalContractFee: 344000
      },
      {
        id: "CRS-03",
        name: "ডিপ্লোমা ইন নার্সিং সায়েন্স এন্ড মিডওয়াইফারি",
        duration: "৩ বছর",
        totalContractFee: 280000
      },
      {
        id: "CRS-04",
        name: "বিএসসি ইন নার্সিং (বেসিক)",
        duration: "৪ বছর",
        totalContractFee: 420000
      },
      {
        id: "CRS-05",
        name: "ডিপ্লোমা ইন ফার্মেসি",
        duration: "৩ বছর",
        totalContractFee: 240000
      },
      {
        id: "CRS-06",
        name: "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং",
        duration: "৪ বছর",
        totalContractFee: 344000
      },
      {
        id: "CRS-07",
        name: "ডিপ্লোমা ইন ফিজিওথেরাপি",
        duration: "৪ বছর",
        totalContractFee: 344000
      },
      {
        id: "CRS-08",
        name: "কমিউনিটি প্যারামেডিক",
        duration: "২ বছর",
        totalContractFee: 160000
      },
      {
        id: "CRS-09",
        name: "ডিপ্লোমা ইন মিডওয়াইফারি",
        duration: "৩ বছর",
        totalContractFee: 260000
      },
      {
        id: "CRS-10",
        name: "পোস্ট বেসিক বিএসসি ইন নার্সিং",
        duration: "২ বছর",
        totalContractFee: 190000
      },
      {
        id: "CRS-11",
        name: "ডিপ্লোমা ইন অপটোমেট্রি",
        duration: "৪ বছর",
        totalContractFee: 320000
      },
      {
        id: "CRS-12",
        name: "ডিপ্লোমা ইন এনেস্থেশিয়া টেকনোলজি",
        duration: "৩ বছর",
        totalContractFee: 290000
      },
      {
        id: "CRS-13",
        name: "ডিপ্লোমা ইন কার্ডিয়াক কেয়ার",
        duration: "৩ বছর",
        totalContractFee: 310000
      },
      {
        id: "CRS-14",
        name: "ডিপ্লোমা ইন ডায়ালাইসিস টেকনোলজি",
        duration: "৩ বছর",
        totalContractFee: 310000
      },
      {
        id: "CRS-15",
        name: "ডিপ্লোমা ইন ওটি টেকনোলজি",
        duration: "৩ বছর",
        totalContractFee: 290000
      },
      {
        id: "CRS-16",
        name: "ডিপ্লোমা ইন ব্লাড ট্রান্সফিউশন",
        duration: "৩ বছর",
        totalContractFee: 300000
      },
      {
        id: "CRS-17",
        name: "ডিপ্লোমা ইন মেডিকেল রেকর্ড ম্যানেজমেন্ট",
        duration: "২ বছর",
        totalContractFee: 140000
      },
      {
        id: "CRS-18",
        name: "ডিপ্লোমা ইন ক্লিনিক্যাল সাইকোলজি টেকনোলজি",
        duration: "৩ বছর",
        totalContractFee: 270000
      }
    ],
    bimdt_student_profiles: [
      {
        id: "STU-2026-L002",
        name: "আদিবা সুলতানা",
        course: "ডিপ্লোমা ইন ল্যাবরেটরি",
        batch: "১৬তম",
        regNo: "REG-2026-6002",
        semester: "১ম সেমিস্টার",
        tenure_status: "বর্ধিত মেয়াদী (ইয়ার ড্রপ)",
        fourYearContractFee: 344000,
        fourYearRemainingBalance: 46000
      }
    ],
    bimdt_student_ledger_vouchers: [
      {
        voucherNo: "INC-4469",
        challanNo: "MR-8314",
        paymentDate: "2026-10-08",
        paymentMethod: "নগদ (Cash)",
        studentId: "STU-2026-L002",
        studentName: "আদিবা সুলতানা",
        sectorName: "মাসিক বেতন",
        feeType: "রিকারিং চুক্তি",
        collectedAmount: 2000,
        previousDue: 344000,
        currentRemainingDue: 311335
      },
      {
        voucherNo: "INC-4471",
        challanNo: "",
        paymentDate: "14-10-2026",
        paymentMethod: "নগদ (Cash)",
        studentId: "STU-2026-L002",
        studentName: "আদিবা সুলতানা",
        sectorName: "মাসিক বেতন",
        feeType: "চার বছরের চুক্তির ফি",
        collectedAmount: 0,
        previousDue: 46000,
        currentRemainingDue: 46000
      }
    ],
    bimdt_store_inventory: [
      {
        id: "FUR-01",
        itemCode: "FUR-01",
        itemName: "শিক্ষার্থী হাই-বেঞ্চ ও লো-বেঞ্চ সেট",
        category: "ক্লাসরুম ও অফিস ফার্নিচার",
        openingBalance: 32,
        receivedQuantity: 18,
        previousStock: 32,
        distributedQuantity: 5,
        damagedQuantity: 0,
        unit: "সেট",
        estimatedValue: 157500,
        remarks: "পর্যাপ্ত মজুদ ও স্বাভাবিক"
      },
      {
        id: "STA-04",
        itemCode: "STA-04",
        itemName: "অফিসিয়াল A4 সাইজ কাগজ (রিম)",
        category: "ব্যবহারিক ও অফিস স্টেশনারী",
        openingBalance: 12,
        receivedQuantity: 5,
        previousStock: 12,
        distributedQuantity: 4,
        damagedQuantity: 0,
        unit: "রিম",
        estimatedValue: 5040,
        remarks: "স্বল্প স্টক সতর্কতা"
      },
      {
        id: "ELE-12",
        itemCode: "ELE-12",
        itemName: "LED টিউব লাইট (১৮ ওয়াট)",
        category: "ইলেকট্রিক ও লাইটিং সামগ্রী",
        openingBalance: 8,
        receivedQuantity: 3,
        previousStock: 8,
        distributedQuantity: 2,
        damagedQuantity: 1,
        unit: "পিস",
        estimatedValue: 2240,
        remarks: "১টি অকেজো বিনষ্টকৃত"
      },
      {
        id: "LAB-02",
        itemCode: "LAB-02",
        itemName: "ডিজিটাল বিপি মেশিন (BP Apparatus)",
        category: "মেডিকেল ল্যাব ও প্র্যাকটিক্যাল সামগ্রী",
        openingBalance: 5,
        receivedQuantity: 2,
        previousStock: 5,
        distributedQuantity: 1,
        damagedQuantity: 0,
        unit: "পিস",
        estimatedValue: 13200,
        remarks: "নিয়মিত ব্যবহারে সক্রিয়"
      }
    ],
    bimdt_delivery_records: [
      {
        id: "DEL-101",
        date: "10-10-2026",
        department: "ল্যাবরেটরি মেডিসিন শাখা",
        recipient: "ল্যাব ইনচার্জ",
        itemName: "ডিজিটাল বিপি মেশিন (BP Apparatus)",
        quantity: 1,
        unit: "পিস",
        status: "সম্পন্ন"
      },
      {
        id: "DEL-102",
        date: "12-10-2026",
        department: "প্রশাসনিক শাখা",
        recipient: "অফিস সহকারী",
        itemName: "অফিসিয়াল A4 সাইজ কাগজ (রিম)",
        quantity: 4,
        unit: "রিম",
        status: "সম্পন্ন"
      }
    ],
    bimdt_damaged_return_logs: [
      {
        id: "DMG-01",
        date: "08-10-2026",
        itemCode: "ELE-12",
        itemName: "LED টিউব লাইট (১৮ ওয়াট)",
        quantity: 1,
        reason: "সার্কিট বার্ন ও অকেজো",
        action: "নিষ্ক্রিয় ও বিনষ্টকৃত"
      }
    ],
    bimdt_library_issue_records: [
      {
        id: "LIB-001",
        bookTitle: "Robbins Basic Pathology",
        studentId: "STU-2026-L002",
        studentName: "আদিবা সুলতানা",
        issueDate: "05-10-2026",
        dueDate: "20-10-2026",
        status: "ইস্যুকৃত"
      }
    ],
    bimdt_hr_leave_records: [
      {
        id: "LEV-01",
        employeeName: "ডা. মোস্তাফিজুর রহমান",
        leaveType: "নৈমিত্তিক ছুটি",
        days: 2,
        status: "অনুমোদিত"
      }
    ],
    bimdt_notice_bulletins: [
      {
        id: "NOT-01",
        date: "14-10-2026",
        title: "সেমিস্টার ফাইনাল পরীক্ষার সময়সূচী ঘোষণা",
        target: "সকল শিক্ষার্থী ও শিক্ষক",
        status: "সক্রিয়"
      }
    ]
  }
};

/**
 * এই ভেরিফাইড প্রি-রিসেট কমপ্লিট স্ন্যাপশট লোকালস্টোরেজে রিস্টোর ও সক্রিয় করার ফাংশন
 */
export function applyPreResetSnapshot(force = false): boolean {
  if (typeof window === "undefined") return false;

  try {
    // যদি ইতোমধ্যে ফ্যাক্টরি রিসেট কার্যকর থাকে এবং ফোর্স রিকোয়েস্ট না হয়, তবে স্কিপ
    if (!force) {
      const isResetActive =
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("bunc_erp_factory_reset_active") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true";
      if (isResetActive) return false;

      // যদি অলরেডি ইনিশিয়ালাইজড থাকে তবে স্কিপ
      if (localStorage.getItem("bimdt_snapshot_state_applied") === "PRE_RESET_COMPLETE_STATE") {
        return false;
      }
    }

    // রিসেট ফ্ল্যাগ তুলে নেওয়া
    localStorage.removeItem("bunc_clean_factory_mode");
    localStorage.removeItem("app_is_factory_reset");
    localStorage.removeItem("bunc_system_factory_reset");
    localStorage.removeItem("bunc_erp_factory_reset_active");

    const tables = BIMDT_PRE_RESET_SNAPSHOT.tables;

    // ১. প্রতিষ্ঠান সেটিংস
    localStorage.setItem("bimdt_institute_settings", JSON.stringify(tables.bimdt_institute_settings));
    localStorage.setItem("bunc_system_settings", JSON.stringify(tables.bimdt_institute_settings));
    localStorage.setItem(
      "erp_institution_info",
      JSON.stringify({
        nameBn: tables.bimdt_institute_settings.nameBangla,
        nameEn: tables.bimdt_institute_settings.nameEnglish,
        address: tables.bimdt_institute_settings.address,
        mobile: tables.bimdt_institute_settings.mobile,
        email: tables.bimdt_institute_settings.email,
        logo: tables.bimdt_institute_settings.logoUrl
      })
    );

    // ২. সিস্টেম অ্যাডমিন ইউজার
    localStorage.setItem("bimdt_system_auth_user", JSON.stringify(tables.bimdt_system_auth_user));
    localStorage.setItem("bunc_auth_user", JSON.stringify(tables.bimdt_system_auth_user));
    localStorage.setItem(
      "currentUser",
      JSON.stringify({
        id: tables.bimdt_system_auth_user.userId,
        name: tables.bimdt_system_auth_user.name,
        role: "admin",
        designation: tables.bimdt_system_auth_user.designation,
        phone: tables.bimdt_system_auth_user.mobile
      })
    );

    // ৩. কারিকুলাম ও ১৮টি কোর্স
    localStorage.setItem("bimdt_curriculum_courses", JSON.stringify(tables.bimdt_curriculum_courses));
    localStorage.setItem("bimdt_courses_curriculum", JSON.stringify(tables.bimdt_curriculum_courses));
    localStorage.setItem("bimdt_courses", JSON.stringify(tables.bimdt_curriculum_courses));

    // ৪. শিক্ষার্থী প্রোফাইল (আদিবা সুলতানা)
    localStorage.setItem("bimdt_student_profiles", JSON.stringify(tables.bimdt_student_profiles));
    localStorage.setItem("bimdt_students_database", JSON.stringify(tables.bimdt_student_profiles));

    // ৫. স্টুডেন্ট লেজার ভাউচার
    localStorage.setItem("bimdt_student_ledger_vouchers", JSON.stringify(tables.bimdt_student_ledger_vouchers));
    localStorage.setItem("bimdt_fee_collections", JSON.stringify(tables.bimdt_student_ledger_vouchers));
    localStorage.setItem("bimdt_income_vouchers", JSON.stringify(tables.bimdt_student_ledger_vouchers));

    // লেজার ব্যালেন্স ক্যাশ
    const ledgerBalances: Record<string, number> = {};
    const ledgerDates: Record<string, string> = {};
    tables.bimdt_student_profiles.forEach((p) => {
      ledgerBalances[p.id] = p.fourYearRemainingBalance;
    });
    tables.bimdt_student_ledger_vouchers.forEach((v) => {
      ledgerBalances[v.studentId] = v.currentRemainingDue;
      ledgerDates[v.studentId] = v.paymentDate;
    });
    localStorage.setItem("bimdt_student_ledger_balances", JSON.stringify(ledgerBalances));
    localStorage.setItem("bimdt_student_ledger_dates", JSON.stringify(ledgerDates));

    // ৬. স্টোর ও ইনভেনটরি
    localStorage.setItem("bimdt_store_inventory", JSON.stringify(tables.bimdt_store_inventory));
    localStorage.setItem("bimdt_inventory_audit_items", JSON.stringify(tables.bimdt_store_inventory));
    localStorage.setItem("bimdt_delivery_records", JSON.stringify(tables.bimdt_delivery_records));
    localStorage.setItem("bimdt_damaged_return_logs", JSON.stringify(tables.bimdt_damaged_return_logs));

    // ৭. লাইব্রেরী
    localStorage.setItem("bimdt_library_issue_records", JSON.stringify(tables.bimdt_library_issue_records));
    localStorage.setItem("bunc_book_issues", JSON.stringify(tables.bimdt_library_issue_records));

    // ৮. এইচআর ও নোটিশ
    localStorage.setItem("bimdt_hr_leave_records", JSON.stringify(tables.bimdt_hr_leave_records));
    localStorage.setItem("bimdt_notice_bulletins", JSON.stringify(tables.bimdt_notice_bulletins));

    // ফ্ল্যাগ সংরক্ষণ
    localStorage.setItem("bimdt_snapshot_state_applied", "PRE_RESET_COMPLETE_STATE");
    localStorage.setItem("sqlite_last_backup_time", "আজ, 17-10-2026");

    // ৯. ডিসপ্যাচ গ্লোবাল রিস্টোর সিগন্যালস
    window.dispatchEvent(new Event("bunc_inventory_updated"));
    window.dispatchEvent(new Event("bunc_inventory_sync_event"));
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("inventory_data_updated"));
    window.dispatchEvent(new CustomEvent("studentDatabaseUpdated"));
    window.dispatchEvent(new CustomEvent("erp_database_restored"));
    window.dispatchEvent(new CustomEvent("erp_institution_info_updated"));
    window.dispatchEvent(new CustomEvent("bimdt_institute_settings_updated"));
    window.dispatchEvent(new Event("bimdt_income_updated"));
    window.dispatchEvent(new Event("bimdt_students_updated"));

    return true;
  } catch (err) {
    console.error("Failed to apply pre-reset snapshot:", err);
    return false;
  }
}

export const BIMDT_SQLITE_RELATIONAL_DUMP = `-- ========================================================
-- BIMDT ইআরপি (একাডেমিক ও অর্থ প্রশাসন)
-- SQLite 3.x Relational Database Full Snapshot Dump
-- State: PRE-RESET COMPLETE BACKUP
-- Date: 17-10-2026
-- Active Auth: ডা. মোস্তাফিজুর রহমান (01333-365590)
-- ========================================================

PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

-- Table 1: Institute Settings & Configuration
CREATE TABLE IF NOT EXISTS "bimdt_institute_settings" (
  "key" TEXT PRIMARY KEY,
  "name_bangla" TEXT,
  "name_english" TEXT,
  "address" TEXT,
  "mobile" TEXT,
  "email" TEXT
);

INSERT OR REPLACE INTO "bimdt_institute_settings" VALUES (
  'main_config',
  'ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি',
  'BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY',
  'লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ',
  '01333-365590',
  'info@bimdt.edu.bd'
);

-- Table 2: User Authentication & Profile
CREATE TABLE IF NOT EXISTS "bimdt_system_auth_user" (
  "user_id" TEXT PRIMARY KEY,
  "name" TEXT,
  "mobile" TEXT,
  "role" TEXT,
  "status" TEXT
);

INSERT OR REPLACE INTO "bimdt_system_auth_user" VALUES (
  'ADMIN-01',
  'ডা. মোস্তাফিজুর রহমান',
  '01333-365590',
  'মেডিকেল ও ডেন্টাল প্রশাসন',
  'ACTIVE'
);

-- Table 3: Courses & Curriculum (18 Courses Master)
CREATE TABLE IF NOT EXISTS "bimdt_courses" (
  "course_id" TEXT PRIMARY KEY,
  "course_name" TEXT,
  "duration" TEXT,
  "contract_fee" INTEGER
);

INSERT OR REPLACE INTO "bimdt_courses" VALUES
('CRS-01', 'ডিপ্লোমা ইন ল্যাবরেটরি মেডিসিন', '৪ বছর', 344000),
('CRS-02', 'ডিপ্লোমা ইন ডেন্টাল টেকনোলজি', '৪ বছর', 344000),
('CRS-03', 'ডিপ্লোমা ইন নার্সিং সায়েন্স এন্ড মিডওয়াইফারি', '৩ বছর', 280000),
('CRS-04', 'বিএসসি ইন নার্সিং (বেসিক)', '৪ বছর', 420000),
('CRS-05', 'ডিপ্লোমা ইন ফার্মেসি', '৩ বছর', 240000),
('CRS-06', 'ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং', '৪ বছর', 344000),
('CRS-07', 'ডিপ্লোমা ইন ফিজিওথেরাপি', '৪ বছর', 344000),
('CRS-08', 'কমিউিনিটি প্যারামেডিক', '২ বছর', 160000),
('CRS-09', 'ডিপ্লোমা ইন মিডওয়াইফারি', '৩ বছর', 260000),
('CRS-10', 'পোস্ট বেসিক বিএসসি ইন নার্সিং', '২ বছর', 190000),
('CRS-11', 'ডিপ্লোমা ইন অপটোমেট্রি', '৪ বছর', 320000),
('CRS-12', 'ডিপ্লোমা ইন এনেস্থেশিয়া টেকনোলজি', '৩ বছর', 290000),
('CRS-13', 'ডিপ্লোমা ইন কার্ডিয়াক কেয়ার', '৩ বছর', 310000),
('CRS-14', 'ডিপ্লোমা ইন ডায়ালাইসিস টেকনোলজি', '৩ বছর', 310000),
('CRS-15', 'ডিপ্লোমা ইন ওটি টেকনোলজি', '৩ বছর', 290000),
('CRS-16', 'ডিপ্লোমা ইন ব্লাড ট্রান্সফিউশন', '৩ বছর', 300000),
('CRS-17', 'ডিপ্লোমা ইন মেডিকেল রেকর্ড ম্যানেজমেন্ট', '২ বছর', 140000),
('CRS-18', 'ডিপ্লোমা ইন ক্লিনিক্যাল সাইকোলজি টেকনোলজি', '৩ বছর', 270000);

-- Table 4: Student Profiles & Dual Logic Tenure
CREATE TABLE IF NOT EXISTS "bimdt_student_profiles" (
  "student_id" TEXT PRIMARY KEY,
  "name" TEXT,
  "course" TEXT,
  "batch" TEXT,
  "reg_no" TEXT,
  "semester" TEXT,
  "contract_fee" INTEGER,
  "base_remaining_due" INTEGER
);

INSERT OR REPLACE INTO "bimdt_student_profiles" VALUES (
  'STU-2026-L002',
  'আদিবা সুলতানা',
  'ডিপ্লোমা ইন ল্যাবরেটরি',
  '১৬তম',
  'REG-2026-6002',
  '১ম সেমিস্টার',
  344000,
  46000
);

-- Table 5: Student Billing & Ledger Vouchers
CREATE TABLE IF NOT EXISTS "bimdt_student_ledger_vouchers" (
  "voucher_no" TEXT PRIMARY KEY,
  "challan_no" TEXT,
  "payment_date" TEXT,
  "payment_method" TEXT,
  "student_id" TEXT,
  "sector_name" TEXT,
  "fee_type" TEXT,
  "collected_amount" INTEGER,
  "remaining_due" INTEGER
);

INSERT OR REPLACE INTO "bimdt_student_ledger_vouchers" VALUES
('INC-4469', 'MR-8314', '2026-10-08', 'নগদ (Cash)', 'STU-2026-L002', 'মাসিক বেতন', 'রিকারিং চুক্তি', 2000, 311335),
('INC-4471', 'INV-2026-01', '14-10-2026', 'নগদ (Cash)', 'STU-2026-L002', 'মাসিক বেতন', 'চার বছরের চুক্তির ফি', 0, 46000);

-- Table 6: Store & Inventory Master & Audit
CREATE TABLE IF NOT EXISTS "bimdt_store_inventory" (
  "item_code" TEXT PRIMARY KEY,
  "item_name" TEXT,
  "category" TEXT,
  "opening_balance" INTEGER,
  "received_qty" INTEGER,
  "distributed_qty" INTEGER,
  "damaged_qty" INTEGER,
  "closing_balance" INTEGER,
  "unit" TEXT,
  "estimated_value" INTEGER,
  "remarks" TEXT
);

INSERT OR REPLACE INTO "bimdt_store_inventory" VALUES
('FUR-01', 'শিক্ষার্থী হাই-বেঞ্চ ও লো-বেঞ্চ সেট', 'ক্লাসরুম ও অফিস ফার্নিচার', 32, 18, 5, 0, 45, 'সেট', 157500, 'পর্যাপ্ত মজুদ ও স্বাভাবিক'),
('STA-04', 'অফিসিয়াল A4 সাইজ কাগজ (রিম)', 'ব্যবহারিক ও অফিস স্টেশনারী', 12, 5, 4, 0, 13, 'রিম', 5040, 'স্বল্প স্টক সতর্কতা'),
('ELE-12', 'LED টিউব লাইট (১৮ ওয়াট)', 'ইলেকট্রিক ও লাইটিং সামগ্রী', 8, 3, 2, 1, 8, 'পিস', 2240, '১টি অকেজো বিনষ্টকৃত'),
('LAB-02', 'ডিজিটাল বিপি মেশিন (BP Apparatus)', 'মেডিকেল ল্যাব ও প্র্যাকটিক্যাল সামগ্রী', 5, 2, 1, 0, 6, 'পিস', 13200, 'নিয়মিত ব্যবহারে সক্রিয়');

-- Table 7: Departmental Delivery Records
CREATE TABLE IF NOT EXISTS "bimdt_delivery_records" (
  "delivery_id" TEXT PRIMARY KEY,
  "delivery_date" TEXT,
  "department" TEXT,
  "recipient" TEXT,
  "item_name" TEXT,
  "quantity" INTEGER,
  "unit" TEXT,
  "status" TEXT
);

INSERT OR REPLACE INTO "bimdt_delivery_records" VALUES
('DEL-101', '10-10-2026', 'ল্যাবরেটরি মেডিসিন শাখা', 'ল্যাব ইনচার্জ', 'ডিজিটাল বিপি মেশিন (BP Apparatus)', 1, 'পিস', 'সম্পন্ন'),
('DEL-102', '12-10-2026', 'প্রশাসনিক শাখা', 'অফিস সহকারী', 'অফিসিয়াল A4 সাইজ কাগজ (রিম)', 4, 'রিম', 'সম্পন্ন');

-- Table 8: Damaged & Return Logs
CREATE TABLE IF NOT EXISTS "bimdt_damaged_return_logs" (
  "log_id" TEXT PRIMARY KEY,
  "log_date" TEXT,
  "item_code" TEXT,
  "item_name" TEXT,
  "quantity" INTEGER,
  "reason" TEXT,
  "action" TEXT
);

INSERT OR REPLACE INTO "bimdt_damaged_return_logs" VALUES
('DMG-01', '08-10-2026', 'ELE-12', 'LED টিউব লাইট (১৮ ওয়াট)', 1, 'সার্কিট বার্ন ও অকেজো', 'নিষ্ক্রিয় ও বিনষ্টকৃত');

COMMIT;
`;
