/**
 * BIMDT ইআরপি - কেন্দ্রীয় ফ্যাক্টরি রিসেট ইঞ্জিন
 * এটি সম্পূর্ণ ড্যাশবোর্ডের সকল মডিউল থেকে টেস্ট ডাটা ও ট্রানজ্যাকশন পরিষ্কার করে সফটওয়্যারকে ফ্রেশ করে তোলে।
 * প্রতিষ্ঠান সেটিংস, অ্যাডমিন অথ, ১৮টি কোর্স কারিকুলাম, প্রশ্ন ব্যাংক, কাস্টম ফিল্ড ও ফি স্ট্রাকচার ১০০% অক্ষুণ্ণ রাখে।
 */

// ১. সুরক্ষিত সিস্টেম সেটিংস, মাস্টার ডেফিনিশন ও অ্যাডমিন লগইন কি-সমূহ (যা কোনো অবস্থাতেই মোছা যাবে না)
export const ERP_WHITELIST_PROTECTED_KEYS = [
  // ক) প্রতিষ্ঠান সেটিংস, ক্যাম্পাস ও প্রিন্ট কনফিগারেশন
  "bimdt_institute_settings",
  "erp_institution_info",
  "bunc_system_settings",
  "institute_config",
  "bimdt_branding_logo",
  "bimdt_branding",
  "bimdt_app_categories",
  "erp_theme",
  "bimdt_print_configs",
  "bimdt_print_layout_settings",
  "a4_print_config",

  // খ) অ্যাডমিন ও ইউজার অ্যাকাউন্ট (ডা. মোস্তাফিজুর রহমান, 01333-365590)
  "bimdt_system_auth_user",
  "bunc_auth_user",
  "currentUser",
  "user_role",
  "user_accounts",
  "bimdt_users",
  "erp_system_users",
  "erp_user_roles",
  "auth_token",
  "admin_session",
  "active_admin_session",
  "bimdt_admin_session",
  "bimdt_session",

  // গ) কোর্স ও কারিকুলাম মাস্টার ডেফিনিশন (অনুমোদিত ১৮টি কোর্স কাঠামো)
  "bimdt_curriculum_courses",
  "bimdt_courses_curriculum",
  "bimdt_courses",
  "curriculum_structure",
  "bimdt_academic_courses",
  "bunc_courses",
  "bimdt_curriculum",
  "academic_sessions_setup",
  "grade_scale_rules",
  "bimdt_admin_courses",
  "curriculum_archive_courses",
  "bimdt_course_list",

  // ঘ) সিস্টেম রাউটিং ও সাইডবার নেভিগেশন স্টেট (Capture 27)
  "bimdt_active_tab",
  "bimdt_sidebar_state",
  "erp_active_module",
  "erp_sidebar_menu",
  "erp_navigation_state",
  "bimdt_active_nav",
  "bimdt_navigation",
  "activeModule",
  "activeTab",
  "bimdt_current_screen",
  "active_erp_tab",

  // ঙ) ভর্তি ও আবেদন পোর্টাল কাঠামো এবং ডায়নামিক কাস্টম ফিল্ড
  "bimdt_institute_custom_fields",
  "bimdt_personal_custom_fields",
  "erp_teacher_custom_fields",
  "erp_staff_custom_fields",
  "admission_form_config",
  "bimdt_admission_form_config",
  "bimdt_form_custom_fields",
  "bimdt_custom_fields_config",

  // চ) ডিজিটাল প্রশ্ন ব্যাংক ও পরীক্ষা স্ট্রাকচার
  "bimdt_question_bank",
  "digital_questions",
  "digital_question_bank",
  "bimdt_questions",
  "bimdt_exams_setup",
  "bimdt_exam_questions",
  "exam_questions_bank",

  // ছ) খাতভিত্তিক ফি স্ট্রাকচার ও মাস্টার টেমপ্লেট
  "bimdt_fee_sectors_master",
  "bimdt_student_contract_fees",
  "bimdt_contract_fee_matrix",
  "fee_sectors_master",
  "bimdt_fee_categories",
  "bimdt_annual_leave_quota",
  "erp_inventory_categories",
  "bimdt_testimonial_template"
];

// ২. ড্যাশবোর্ডের সকল টেস্ট ট্রানজ্যাকশন, চালান, ভাউচার ও আবেদন তালিকার সম্পূর্ণ তালিকা (Purge Targets)
export const ALL_MODULE_TRANSACTION_KEYS = [
  // ক) Capture 28_3: কর্মকর্তা ও এইচআর ছুটির রেজিস্টার
  "bimdt_leave_records",
  "bimdt_hr_leave_records",
  "bimdt_leave_applications",
  "bimdt_employee_leaves",
  "bunc_leave_applications",
  "bunc_leave_requests",
  "employee_leave_requests",
  "leave_requests",
  "erp_leave_records_v5",

  // খ) Capture 29_4: শৃঙ্খলাভঙ্গ ও কারণ দর্শাও রেজিস্টার
  "bimdt_disciplinary_records",
  "bunc_disciplinary_records",
  "disciplinary_records",
  "bimdt_staff_attendance_logs",

  // গ) Capture 30_2: ডেমো শিক্ষক রেজিস্টার
  "bimdt_teacher_records",
  "bimdt_teachers_list",
  "erp_teachers_list",
  "teachers_database",
  "bimdt_faculty_records",

  // ঘ) Capture 31_2: ডেমো কর্মকর্তা ও কর্মচারী রেজিস্টার
  "bimdt_employee_records",
  "bimdt_staff_list",
  "erp_staff_list",
  "employees_database",

  // ঙ) Capture 33: বিভাগীয় ডেলিভারি রেকর্ড
  "bimdt_delivery_records",
  "bunc_delivery_records",
  "bimdt_store_deliveries",
  "erp_inventory_delivery_records",
  "delivery_logs",

  // চ) Capture 34: নষ্ট ও ফেরত মাল (Damaged & Returned Goods / Wastage Log)
  "bimdt_damaged_return_logs",
  "bunc_damaged_logs",
  "erp_inventory_damaged_records",
  "damaged_items",

  // ছ) Capture 35: ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশন রেকর্ড
  "bimdt_inventory_audit_records",
  "bimdt_inventory_audit_items",
  "audit_records",
  "inventory_audit_records",

  // জ) Captures 44, 45, 45_2: মানি রিসিট, স্টুডেন্ট লেজার ও আয় ভাউচার
  "bimdt_student_ledger_vouchers",
  "bimdt_student_fee_vouchers",
  "bimdt_student_fee_vouchers_db",
  "bunc_student_vouchers",
  "bimdt_billing_ledgers",
  "bimdt_fee_collections",
  "bunc_fee_collections",
  "bunc_invoices",
  "bimdt_invoices",
  "bimdt_income_records",
  "income_records",
  "erp_modern_income_db",
  "income_vouchers",
  "bimdt_income_vouchers",
  "student_transactions",
  "daily_cash_register",
  "bimdt_sector_audit_summary",
  "sector_audit_summary",
  "bimdt_sector_collection_history",
  "sector_collection_history",
  "bimdt_course_reconciliation_audit",
  "course_reconciliation_audit",
  "bimdt_course_fee_audit_records",
  "course_fee_audit_records",
  "erp_course_fee_audit_records",
  "bimdt_cashbook_records",
  "cashbook_entries",
  "erp_fee_transactions",

  // ঝ) Captures 44, 45, 45_2: ব্যয় ভাউচার ও ক্যাশ রেজিস্টার
  "bimdt_expense_vouchers",
  "erp_manual_expense_vouchers",
  "erp_integrated_expense_vouchers",
  "erp_expense_records",
  "expense_records",
  "erp_modern_expense_db",
  "erp_daily_cashbook_db",
  "erp_expense_vouchers_list",
  "bimdt_expense_audit_logs",

  // ঞ) Captures 44, 45, 45_2: ভর্তি ও আবেদন ডাটাবেজ
  "bimdt_applications_database",
  "bimdt_student_applications",
  "bunc_applications",
  "bimdt_admission_records",
  "bunc_applicant_pool",
  "bunc_admission_applications",
  "admission_applications",
  "student_admissions",
  "admitted_students",
  "bimdt_complete_admission_db",
  "erp_students_list",
  "bimdt_students_database",
  "bunc_students_database",
  "bimdt_student_records",
  "bimdt_student_accounts_db",
  "students_database",
  "bimdt_admitted_students",
  "bimdt_student_profiles",

  // ট) লাইব্রেরী ও অন্যান্য টেস্ট ট্রানজ্যাকশন
  "bimdt_library_issue_records",
  "bimdt_book_borrow_returns",
  "bunc_book_issues",
  "bimdt_library_books_issued",
  "bunc_library_issue_registers",
  "library_issue_records",
  "library_issue_register",
  "bimdt_library_issues",
  "bimdt_notice_bulletins",
  "bimdt_sms_logs",
  "bunc_notices",
  "bimdt_notice_broadcasts",
  "broadcast_notices",
  "erp_notices",
  "bimdt_notices"
];

// ব্যাকওয়ার্ড কম্প্যাটিবিলিটির জন্য এলিয়াসসমূহ
export const PRESERVED_CONFIG_KEYS = ERP_WHITELIST_PROTECTED_KEYS;
export const PRESERVED_SETTINGS_KEYS = ERP_WHITELIST_PROTECTED_KEYS;
export const TRANSACTIONAL_DATA_KEYS = ALL_MODULE_TRANSACTION_KEYS;
export const PROTECTED_SYSTEM_KEYS = ERP_WHITELIST_PROTECTED_KEYS;
export const PROTECTED_SYSTEM_SETTINGS_KEYS = ERP_WHITELIST_PROTECTED_KEYS;
export const SYSTEM_STORAGE_KEYS = Array.from(new Set([...ALL_MODULE_TRANSACTION_KEYS, ...ERP_WHITELIST_PROTECTED_KEYS]));

/**
 * গ্লোবাল হেল্পার: সফটওয়্যার ফ্যাক্টরি জিরো মোডে সক্রিয় রয়েছে কিনা
 */
export function isCleanFactoryMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    localStorage.getItem("bunc_clean_factory_mode") === "true" ||
    localStorage.getItem("bunc_erp_factory_reset_active") === "true" ||
    localStorage.getItem("bunc_system_factory_reset") === "true" ||
    localStorage.getItem("app_is_factory_reset") === "true"
  );
}

// Capture 49: ইনভেনটরি ক্যাটালগ আইটেমসমূহ (FUR-01, STA-04, ELE-12, LAB-02) অক্ষত রেখে ট্রানজ্যাকশন ০ ও '-' করা
export const CAPTURE_49_RESET_INVENTORY = [
  {
    id: 101,
    code: "FUR-01",
    itemCode: "FUR-01",
    name: "শিক্ষার্থী হাই-বেঞ্চ ও লো-বেঞ্চ সেট",
    itemName: "শিক্ষার্থী হাই-বেঞ্চ ও লো-বেঞ্চ সেট",
    category: "ক্লাসরুম ও অফিস ফার্নিচার",
    unit: "সেট",
    roomLocation: "ক্লাসরুম ও অফিস",
    unitPrice: 3500,
    minAlertQty: 0,
    lastUpdated: "2026-10-01",
    entryDate: "2026-10-01",
    challanNo: "-",
    registerPageNo: "-",
    receiverName: "-",
    receiverDesignation: "-",
    previousStock: 0,
    cumulativePurchasesBefore: 0,
    openingBalance: 0,
    receivedQuantity: 0,
    received_qty: 0,
    quantity: 0,
    stock: 0,
    totalCumulativeStock: 0,
    distributedQuantity: 0,
    distributed_qty: 0,
    damagedQuantity: 0,
    damaged_qty: 0,
    closing_balance: 0,
    estimatedValue: 0,
    remarks: "পর্যাপ্ত মজুদ ও স্বাভাবিক"
  },
  {
    id: 102,
    code: "STA-04",
    itemCode: "STA-04",
    name: "অফিসিয়াল A4 সাইজ কাগজ (রিম)",
    itemName: "অফিসিয়াল A4 সাইজ কাগজ (রিম)",
    category: "ব্যবহারিক ও অফিস স্টেশনারী",
    unit: "রিম",
    roomLocation: "অফিস স্টোর",
    unitPrice: 420,
    minAlertQty: 0,
    lastUpdated: "2026-10-04",
    entryDate: "2026-10-04",
    challanNo: "-",
    registerPageNo: "-",
    receiverName: "-",
    receiverDesignation: "-",
    previousStock: 0,
    cumulativePurchasesBefore: 0,
    openingBalance: 0,
    receivedQuantity: 0,
    received_qty: 0,
    quantity: 0,
    stock: 0,
    totalCumulativeStock: 0,
    distributedQuantity: 0,
    distributed_qty: 0,
    damagedQuantity: 0,
    damaged_qty: 0,
    closing_balance: 0,
    estimatedValue: 0,
    remarks: "স্বল্প স্টক সতর্কতা"
  },
  {
    id: 103,
    code: "ELE-12",
    itemCode: "ELE-12",
    name: "LED টিউব লাইট (১৮ ওয়াট)",
    itemName: "LED টিউব লাইট (১৮ ওয়াট)",
    category: "ইলেকট্রিক ও লাইটিং সামগ্রী",
    unit: "পিস",
    roomLocation: "ইলেকট্রিক স্টোর",
    unitPrice: 280,
    minAlertQty: 0,
    lastUpdated: "2026-10-08",
    entryDate: "2026-10-08",
    challanNo: "-",
    registerPageNo: "-",
    receiverName: "-",
    receiverDesignation: "-",
    previousStock: 0,
    cumulativePurchasesBefore: 0,
    openingBalance: 0,
    receivedQuantity: 0,
    received_qty: 0,
    quantity: 0,
    stock: 0,
    totalCumulativeStock: 0,
    distributedQuantity: 0,
    distributed_qty: 0,
    damagedQuantity: 0,
    damaged_qty: 0,
    closing_balance: 0,
    estimatedValue: 0,
    remarks: "১টি অকেজো বিনষ্টকৃত"
  },
  {
    id: 104,
    code: "LAB-02",
    itemCode: "LAB-02",
    name: "ডিজিটাল বিপি মেশিন (BP Apparatus)",
    itemName: "ডিজিটাল বিপি মেশিন (BP Apparatus)",
    category: "মেডিকেল ল্যাব ও প্র্যাকটিক্যাল সামগ্রী",
    unit: "পিস",
    roomLocation: "ল্যাব স্টোর",
    unitPrice: 2200,
    minAlertQty: 0,
    lastUpdated: "2026-10-09",
    entryDate: "2026-10-09",
    challanNo: "-",
    registerPageNo: "-",
    receiverName: "-",
    receiverDesignation: "-",
    previousStock: 0,
    cumulativePurchasesBefore: 0,
    openingBalance: 0,
    receivedQuantity: 0,
    received_qty: 0,
    quantity: 0,
    stock: 0,
    totalCumulativeStock: 0,
    distributedQuantity: 0,
    distributed_qty: 0,
    damagedQuantity: 0,
    damaged_qty: 0,
    closing_balance: 0,
    estimatedValue: 0,
    remarks: "নিয়মিত ব্যবহারে সক্রিয়"
  }
];

/**
 * সম্পূর্ণ ইআরপির টেস্ট ডাটা রিসেট করার ফাংশন (TOTAL WIPEOUT OF TRANSACTIONS - PRESERVE MASTER CONFIGS)
 */
export function executeCompleteErpFactoryReset(onSuccess?: () => void): boolean {
  try {
    // ০. সংরক্ষিত প্রতিষ্ঠান সেটিংস, কোর্স কারিকুলাম, প্রশ্ন ব্যাংক ও ইউজার একাউন্ট স্ন্যাপশট সংরক্ষণ
    const preservedSettings: Record<string, string | null> = {};
    ERP_WHITELIST_PROTECTED_KEYS.forEach((key) => {
      preservedSettings[key] = localStorage.getItem(key);
    });

    // ১. পার্মানেন্ট লক ফ্ল্যাগ সংরক্ষণ (যাতে টেস্ট ডাটা স্বয়ংক্রিয়ভাবে ফিরে না আসে)
    localStorage.setItem("bunc_clean_factory_mode", "true");
    localStorage.setItem("bunc_erp_factory_reset_active", "true");
    localStorage.setItem("bunc_system_factory_reset", "true");
    localStorage.setItem("app_is_factory_reset", "true");
    localStorage.removeItem("bimdt_snapshot_state_applied");

    // ২. Capture 49 & Capture 27_5: ইনভেনটরি মালামালের স্টক ০ করা (FUR-01, STA-04, ELE-12, LAB-02 অক্ষত রেখে সমস্ত লেনদেন ০ ও '-' করা)
    localStorage.setItem("bimdt_store_inventory", JSON.stringify(CAPTURE_49_RESET_INVENTORY));
    localStorage.setItem("erp_inventory_stock_items", JSON.stringify(CAPTURE_49_RESET_INVENTORY));
    localStorage.setItem("bimdt_inventory_audit_items", JSON.stringify(CAPTURE_49_RESET_INVENTORY));
    localStorage.setItem(
      "bunc_central_inventory_system",
      JSON.stringify({
        inventoryList: CAPTURE_49_RESET_INVENTORY,
        deliveryRecords: [],
        damagedRecords: []
      })
    );
    localStorage.setItem("bimdt_delivery_records", JSON.stringify([]));
    localStorage.setItem("bunc_delivery_records", JSON.stringify([]));
    localStorage.setItem("bimdt_store_deliveries", JSON.stringify([]));
    localStorage.setItem("erp_inventory_delivery_records", JSON.stringify([]));
    localStorage.setItem("bimdt_damaged_return_logs", JSON.stringify([]));
    localStorage.setItem("bunc_damaged_logs", JSON.stringify([]));
    localStorage.setItem("erp_inventory_damaged_records", JSON.stringify([]));
    localStorage.setItem("bimdt_inventory_audit_records", JSON.stringify([]));
    localStorage.setItem("audit_records", JSON.stringify([]));
    localStorage.setItem("inventory_audit_records", JSON.stringify([]));

    // ৩. নির্দিষ্ট সকল টেস্ট ট্রানজ্যাকশন টেবিল কঠোরভাবে খালি অ্যারে '[]' সেট করা
    ALL_MODULE_TRANSACTION_KEYS.forEach((key) => {
      localStorage.setItem(key, JSON.stringify([]));
    });

    // ৪. ব্যালেন্স অবজেক্ট, রানিং লেজার স্টেট ও ট্রানজ্যাকশন কাউন্ট ০ করা
    localStorage.setItem("bimdt_student_ledger_balances", JSON.stringify({}));
    localStorage.setItem("bimdt_student_ledger_dates", JSON.stringify({}));
    localStorage.setItem("bimdt_student_contract_balances", JSON.stringify({}));
    localStorage.setItem("bimdt_sector_audit_summary", JSON.stringify([]));
    localStorage.setItem("sector_audit_summary", JSON.stringify([]));
    localStorage.setItem("bimdt_sector_collection_history", JSON.stringify([]));
    localStorage.setItem("sector_collection_history", JSON.stringify([]));
    const cleanCourseAuditBaseline = [
      {
        courseId: "DMLT-101",
        courseName: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)",
        tag: "ডিপ্লোমা",
        studentCount: 0,
        totalPayable: 0,
        totalCollected: 0,
        totalDue: 0,
        collectionRate: "0.0%"
      }
    ];
    localStorage.setItem("bimdt_course_reconciliation_audit", JSON.stringify(cleanCourseAuditBaseline));
    localStorage.setItem("course_reconciliation_audit", JSON.stringify(cleanCourseAuditBaseline));
    localStorage.setItem("bimdt_course_fee_audit_records", JSON.stringify([]));
    localStorage.setItem("course_fee_audit_records", JSON.stringify([]));
    localStorage.setItem("erp_course_fee_audit_records", JSON.stringify([]));
    localStorage.setItem("bimdt_delivery_records", JSON.stringify([]));
    localStorage.setItem("bimdt_damaged_return_logs", JSON.stringify([]));
    localStorage.setItem("bimdt_inventory_audit_records", JSON.stringify([]));
    localStorage.setItem("bimdt_student_ledger_vouchers", JSON.stringify([]));
    localStorage.setItem("bimdt_student_fee_vouchers", JSON.stringify([]));
    localStorage.setItem("bimdt_student_fee_vouchers_db", JSON.stringify([]));
    localStorage.setItem("bimdt_income_vouchers", JSON.stringify([]));
    localStorage.setItem("bimdt_expense_vouchers", JSON.stringify([]));
    localStorage.setItem("bimdt_applications_database", JSON.stringify([]));
    localStorage.setItem("erp_income_records", JSON.stringify([]));
    localStorage.setItem("erp_expense_records", JSON.stringify([]));
    localStorage.setItem("erp_fee_transactions", JSON.stringify([]));
    localStorage.setItem("erp_modern_income_db", JSON.stringify([]));
    localStorage.setItem("erp_modern_expense_db", JSON.stringify([]));
    localStorage.setItem("bimdt_total_transactions", "0");
    localStorage.setItem("total_transactions_count", "0");
    localStorage.setItem("bimdt_total_income", "0");
    localStorage.setItem("bimdt_total_expense", "0");
    localStorage.setItem("bimdt_total_due", "0");

    // ৫. ব্যক্তিগত পার্সিস্টেন্ট লেজার কি-সমূহ পরিষ্কার (Dynamic single-student ledger balances)
    try {
      const allKeys = Object.keys(localStorage);
      allKeys.forEach((key) => {
        if (
          key.startsWith("bimdt_last_payment_dates_") ||
          key.startsWith("bimdt_contract_balance_") ||
          key.startsWith("student_ledger_") ||
          key.startsWith("student_history_")
        ) {
          localStorage.removeItem(key);
        }
      });
    } catch {}

    // ৬. সংরক্ষিত প্রতিষ্ঠান সেটিংস, কারিকুলাম, প্রশ্ন ব্যাংক ও অথ ১০০% অক্ষুণ্ণ নিশ্চিত করা
    Object.entries(preservedSettings).forEach(([key, val]) => {
      if (val !== null && val !== undefined) {
        localStorage.setItem(key, val);
      }
    });

    const nowFormatted = new Date().toLocaleTimeString("bn-BD");
    localStorage.setItem("sqlite_last_backup_time", `আজ, ${nowFormatted} (ফ্যাক্টরি রিসেটকৃত - ০ রেকর্ড)`);

    // ৭. ড্যাশবোর্ডের প্রতিটি লাইভ মডিউলে সিগন্যাল ও রি-অ্যাক্টিভ ইভেন্ট ব্রডকাস্ট করা
    window.dispatchEvent(new CustomEvent("bimdt_db_purged", { detail: { timestamp: new Date().toISOString() } }));
    window.dispatchEvent(new CustomEvent("bunc_clean_factory_reset"));
    window.dispatchEvent(new CustomEvent("bunc_erp_complete_reset"));
    window.dispatchEvent(new CustomEvent("bunc_system_data_wiped"));
    window.dispatchEvent(new CustomEvent("bunc_factory_reset_triggered"));
    window.dispatchEvent(new Event("bunc_factory_reset_triggered"));
    window.dispatchEvent(new Event("bunc_inventory_updated"));
    window.dispatchEvent(new Event("bunc_inventory_sync_event"));
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new Event("bimdt_vouchers_updated"));
    window.dispatchEvent(new CustomEvent("bimdt_vouchers_updated"));
    window.dispatchEvent(new CustomEvent("inventory_data_updated"));
    window.dispatchEvent(new CustomEvent("studentDatabaseUpdated"));
    window.dispatchEvent(
      new CustomEvent("erp_database_reset", {
        detail: { timestamp: new Date().toISOString() }
      })
    );
    window.dispatchEvent(new CustomEvent("erp_database_restored"));
    window.dispatchEvent(new CustomEvent("bimdt_institute_settings_updated"));
    window.dispatchEvent(new CustomEvent("erp_institution_info_updated"));
    window.dispatchEvent(new CustomEvent("bimdt_teachers_updated"));
    window.dispatchEvent(new CustomEvent("bimdt_employees_updated"));
    window.dispatchEvent(new CustomEvent("bimdt_leaves_updated"));
    window.dispatchEvent(new CustomEvent("bimdt_expenses_updated"));
    window.dispatchEvent(new Event("bimdt_income_updated"));
    window.dispatchEvent(new Event("bimdt_students_updated"));

    if (onSuccess) {
      onSuccess();
    }
    return true;
  } catch (err) {
    console.error("ফ্যাক্টরি রিসেট প্রক্রিয়াকরণে ত্রুটি:", err);
    return false;
  }
}

// ব্যাকওয়ার্ড কম্প্যাটিবিলিটির জন্য ফাংশন এলিয়াস
export const purgeAllTransactionalData = executeCompleteErpFactoryReset;
export const executeBulletproofFactoryReset = executeCompleteErpFactoryReset;
export const executeFactoryReset = executeCompleteErpFactoryReset;
