import React, { useState, useEffect, useMemo, useRef } from "react";
import { verifyAdminPassword } from "../../utils/adminAuth";
import {
  Boxes,
  PackagePlus,
  Plus,
  Trash2,
  Edit,
  Printer,
  Search,
  CheckCircle2,
  AlertTriangle,
  FolderPlus,
  Filter,
  Save,
  SlidersHorizontal,
  Truck,
  RotateCcw,
  ClipboardCheck,
  Send,
  Calendar,
  User,
  Building,
  FileText,
  BadgeAlert,
  ArrowRight,
  FileDown,
  Download,
  BarChart3,
  TrendingUp,
  Layers,
  Info,
  Calculator,
  Lock,
  X,
  Check,
  KeyRound,
  ShieldAlert
} from "lucide-react";
import { INSTITUTE_CONFIG } from "../../data/instituteConfig";
import { useDynamicInstituteSettings } from "../../utils/instituteSettings";
import {
  generateInventoryStockPdfBlob,
  generateDepartmentDeliveryPdfBlob,
  generateDamagedReturnPdfBlob,
  generateAuditReportPdfBlob,
  downloadPdfBlob,
  formatDateDDMMYYYY,
  type InventoryPdfItem
} from "../../utils/canvasPdfGenerator";
export { formatDateDDMMYYYY };
export { ItemMasterWithDirectPDFDownload } from "./ItemMasterWithDirectPDFDownload";
import { CAPTURE_49_RESET_INVENTORY } from "./CentralErpResetEngine";
import { ModuleTrashButton } from "../common/ModuleTrashButton";
import { ModuleRecycleBinModal } from "../common/ModuleRecycleBinModal";
import { addToTrash, TrashRecord } from "../../utils/recycleBinStorage";
import { useApp } from "../../context/AppContext";
import {
  PERMANENT_KEYS,
  hasPermanentData,
  isFactoryResetModeActive
} from "../../utils/globalPersistence";

export interface InventoryItem {
  id: number;
  code: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  roomLocation: string;
  unitPrice: number;
  minAlertQty: number;
  lastUpdated: string;
  itemCode?: string;
  itemName?: string;
  entryDate?: string;
  challanNo?: string;
  chalanNo?: string;
  registerPageNo?: string;
  receiverName?: string;
  receiverDesignation?: string;
  openingBalance?: number;
  previousStock?: number;
  prevStock?: number;
  cumulativePurchasesBefore?: number;
  receivedQuantity?: number;
  newReceived?: number;
  received_qty?: number;
  stock?: number;
  totalStock?: number;
  totalCumulativeStock?: number;
  distributedQuantity?: number;
  distributed_qty?: number;
  damagedQuantity?: number;
  damaged_qty?: number;
  closing_balance?: number;
  estimatedValue?: number;
  remarks?: string;
}

export interface EntryItemRow {
  id: number;
  code: string;
  name: string;
  category: string;
  previousStock: number | string;
  quantity: number | string; // নতুন প্রাপ্তির পরিমাণ
  totalCumulativeStock: number | string; // মোট মজুদের পরিমাণ (Previous + Received)
  unit: string;
}

// বিভাগীয় ডেলিভারি একাধিক পণ্যের রো ইন্টারফেস (Multi-Item per Challan)
export interface DeliveryEntryItemRow {
  id: number;
  itemCode: string;
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
}

// চালান ও সংগ্রহ সংক্রান্ত মেটাডাটা ইন্টারফেস
export interface ChallanMetaData {
  date: string;
  challanNo: string;
  registerPageNo: string;
  receiverName: string;
  designation: string;
}

// বিভাগীয় ডেলিভারি ও রিকুইজিশন বিতরণ রেকর্ড ইন্টারফেস
export interface DepartmentDeliveryRecord {
  id: string;
  itemCode: string;
  itemName: string;
  category: string;
  department: string;
  receiverName: string;
  receiverDesignation: string;
  quantity: number;
  unit: string;
  deliveryDate: string;
  challanNo?: string;
  registerPageNo?: string;
  deliveredBy: string;
  distributorDesignation?: string;
  requisitionNo?: string;
  remarks?: string;
  purpose?: string;
  status: "বিতরণ সম্পন্ন" | "চলমান অনুমোদন";
}

// নষ্ট ও ফেরত মাল (Damaged & Returned Goods / Wastage Log) ইন্টারফেস
export interface DamagedReturnRecord {
  id: string;
  itemCode: string;
  itemName: string;
  category: string;
  type: "নষ্ট ও অকেজো" | "মেরামত ও ব্যবহারযোগ্য" | "স্টোরে ফেরত" | string;
  department: string;
  reportedBy: string;
  quantity: number;
  unit: string;
  date: string;
  reason: string;
  condition?: "সম্পূর্ণ অকেজো / স্ক্র্যাপ" | "মেরামতযোগ্য" | "ব্যবহারযোগ্য" | string;
  actionTaken?: string;
}

// নষ্ট ও ফেরত মাল ডায়নামিক এন্ট্রি সারির ইন্টারফেস (Multi-Item Dynamic Return Row)
export interface DamagedReturnItemRow {
  id: number;
  itemCode: string;
  itemName: string;
  category: string;
  type: "নষ্ট ও অকেজো" | "মেরামত ও ব্যবহারযোগ্য" | "স্টোরে ফেরত";
  quantity: number | string;
  unit: string;
  reason: string;
}

// প্রাথমিক ডিফল্ট স্টোর খাতসমূহ
const DEFAULT_CATEGORIES: string[] = [
  "ক্লাসরুম ও অফিস ফার্নিচার",
  "ব্যবহারিক ও অফিস স্টেশনারী",
  "ইলেকট্রিক ও লাইটিং সামগ্রী",
  "মেডিকেল ল্যাব ও প্র্যাকটিক্যাল সামগ্রী",
  "কম্পিউটার ও আইটি যন্ত্রাংশ",
  "পরিষ্কার-পরিচ্ছন্নতা দ্রব্যাদি",
  "অন্যান্য সাধারণ স্টোর মালামাল"
];

// প্রাথমিক ইনভেনটরি ডাটা (নো ডামি ডাটা)
const INITIAL_ITEMS: InventoryItem[] = [];

const INITIAL_DELIVERIES: DepartmentDeliveryRecord[] = [];

const INITIAL_DAMAGED: DamagedReturnRecord[] = [];

export default function StoreInventoryModule() {
  const {
    storeInventory: inventoryList,
    setStoreInventory: setInventoryList,
    deliveryLogs: deliveryRecords,
    setDeliveryLogs: setDeliveryRecords,
    damagedLogs: damagedRecords,
    setDamagedLogs: setDamagedRecords
  } = useApp();

  // ডাইনামিক প্রতিষ্ঠানের তথ্য (Settings Module ও bimdt_institute_settings হতে লাইভ সিংক্রোনাইজড)
  const dynamicInstitute = useDynamicInstituteSettings();
  const institution = {
    nameBn: dynamicInstitute.instituteNameBn,
    nameEn: dynamicInstitute.instituteNameEn,
    address: dynamicInstitute.address,
    emailWebsite: `${dynamicInstitute.email} | ${dynamicInstitute.mobile}`,
    logo: dynamicInstitute.logoUrl
  };

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল স্টেট (Capture 27_4)
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  // ক্যাটাগরি স্টেট
  const [categories, setCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("erp_inventory_categories");
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  // ইনভেনটরি স্টক, ডেলিভারি ও নষ্ট/ফেরত মাল স্টেট গ্লোবাল AppContext থেকে পরিচালিত
  useEffect(() => {
    if (
      inventoryList.length === 0 &&
      !hasPermanentData(PERMANENT_KEYS.STORE_INVENTORY) &&
      !isFactoryResetModeActive()
    ) {
      setInventoryList(CAPTURE_49_RESET_INVENTORY as any);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // সাব-ট্যাব স্টেট ('item_master' | 'department_delivery' | 'damaged_returned' | 'audit_report')
  const [activeSubTab, setActiveSubTab] = useState<
    "item_master" | "department_delivery" | "damaged_returned" | "audit_report"
  >("item_master");

  // বিভাগীয় ডেলিভারি মাস্টার/হেডার ফর্ম স্টেট
  const [deliveryForm, setDeliveryForm] = useState({
    deliveryDate: new Date().toISOString().split("T")[0],
    challanNo: "",
    registerPageNo: "",
    department: "",
    requisitionNo: "",
    receiverName: "",
    receiverDesignation: "",
    distributorName: "মো: কামরুল হাসান",
    distributorDesignation: "স্টোর কিপার / ইনচার্জ",
    remarks: ""
  });

  // নিয়ন্ত্রিত স্টেট (departmentRoom, setDepartmentRoom)
  const departmentRoom = deliveryForm.department;
  const setDepartmentRoom = (val: string) => {
    setDeliveryForm((prev) => ({ ...prev, department: val }));
  };

  // বিভাগীয় ডেলিভারি একাধিক পণ্যের ডায়নামিক রো স্টেট (Repeatable multi-item rows)
  const [deliveryItems, setDeliveryItems] = useState<DeliveryEntryItemRow[]>([
    {
      id: 1,
      itemCode: "",
      itemName: "",
      category: "",
      quantity: 1,
      unit: "পিস"
    }
  ]);

  // নতুন পণ্য সারি যোগ করা
  const handleAddDeliveryItemRow = () => {
    setDeliveryItems((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        itemCode: "",
        itemName: "",
        category: "",
        quantity: 1,
        unit: "পিস"
      }
    ]);
  };

  // পণ্য সারি মুছে ফেলা
  const handleRemoveDeliveryItemRow = (id: number) => {
    if (deliveryItems.length <= 1) return;
    setDeliveryItems((prev) => prev.filter((it) => it.id !== id));
  };

  // পণ্য সারির তথ্য পরিবর্তন করা
  const handleDeliveryItemRowChange = (
    id: number,
    field: keyof DeliveryEntryItemRow,
    value: any
  ) => {
    setDeliveryItems((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        if (field === "itemCode") {
          const selected = inventoryList.find((it) => it.code === value);
          return {
            ...row,
            itemCode: value,
            itemName: selected ? selected.name : "",
            category: selected ? selected.category : row.category,
            unit: selected ? selected.unit : row.unit
          };
        }
        return { ...row, [field]: value };
      })
    );
  };

  // নষ্ট ও ফেরত মাল মাস্টার হেডার মেটাডাটা স্টেট (Section 1)
  const [damagedMasterMeta, setDamagedMasterMeta] = useState({
    date: new Date().toISOString().split("T")[0],
    reportedBy: "",
    logId: `RET-${new Date().getFullYear()}-${String(damagedRecords.length + 1).padStart(3, "0")}`,
    department: ""
  });

  // নষ্ট ও ফেরত মাল মাল্টি-আইটেম ডায়নামিক রো স্টেট (Section 2 - Repeatable return items)
  const [damagedReturnRows, setDamagedReturnRows] = useState<DamagedReturnItemRow[]>([
    {
      id: 1,
      itemCode: "",
      itemName: "",
      category: "",
      type: "নষ্ট ও অকেজো",
      quantity: 1,
      unit: "পিস",
      reason: ""
    }
  ]);

  // আরও খাত / পণ্য সারি যোগ করা
  const handleAddDamagedReturnRow = () => {
    setDamagedReturnRows((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        itemCode: "",
        itemName: "",
        category: "",
        type: "নষ্ট ও অকেজো",
        quantity: 1,
        unit: "পিস",
        reason: ""
      }
    ]);
  };

  // নষ্ট ও ফেরত পণ্য সারি মুছে ফেলা
  const handleRemoveDamagedReturnRow = (id: number) => {
    if (damagedReturnRows.length <= 1) return;
    setDamagedReturnRows((prev) => prev.filter((r) => r.id !== id));
  };

  // নষ্ট ও ফেরত পণ্য সারির মান পরিবর্তন
  const handleDamagedReturnRowChange = (
    id: number,
    field: keyof DamagedReturnItemRow,
    value: any
  ) => {
    setDamagedReturnRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        if (field === "itemCode") {
          const selected = inventoryList.find((it) => it.code === value);
          return {
            ...row,
            itemCode: value,
            itemName: selected ? selected.name : "",
            category: selected ? selected.category : row.category,
            unit: selected ? selected.unit : row.unit
          };
        }
        return { ...row, [field]: value };
      })
    );
  };

// বিভাগীয় ডেলিভারি ফিল্টার, সার্চ ও এক্সপোর্ট স্টেট
  const [deliverySearch, setDeliverySearch] = useState("");
  const [deliveryDeptFilter, setDeliveryDeptFilter] = useState("সকল বিভাগ");
  const [isExportingDeliveryPdf, setIsExportingDeliveryPdf] = useState(false);

  // পণ্যভিত্তিক ও পর্যায়ক্রমিক বিতরণ অ্যানালিটিক্স স্টেট (Analytics & Aggregation Panel)
  const [analyticsPeriod, setAnalyticsPeriod] = useState<"daily" | "range" | "monthly" | "yearly">("range");
  const [analyticsItemCode, setAnalyticsItemCode] = useState<string>("ALL");
  const [analyticsStartDate, setAnalyticsStartDate] = useState(
    () => `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-01`
  );
  const [analyticsEndDate, setAnalyticsEndDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [analyticsMonth, setAnalyticsMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [analyticsYear, setAnalyticsYear] = useState(new Date().getFullYear().toString()); // YYYY

  // নষ্ট ও ফেরত মালামালের পর্যায়ক্রমিক অ্যানালিটিক্স ও ফিল্টার স্টেট (Capture 02)
  const [damagedAnalyticsPeriod, setDamagedAnalyticsPeriod] = useState<
    "all" | "daily" | "range" | "monthly" | "yearly"
  >("all");
  const [damagedStartDate, setDamagedStartDate] = useState(
    () => `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-01`
  );
  const [damagedEndDate, setDamagedEndDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [damagedMonth, setDamagedMonth] = useState(
    () => new Date().toISOString().slice(0, 7)
  );
  const [damagedYear, setDamagedYear] = useState(
    () => new Date().getFullYear().toString()
  );
  const [damagedSearch, setDamagedSearch] = useState("");
  const [damagedTypeFilter, setDamagedTypeFilter] = useState("সকল ধরণ");
  const [isExportingDamagedPdf, setIsExportingDamagedPdf] = useState(false);

  // ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশন ফিল্টার স্টেট (Capture 05_2)
  const [auditPeriod, setAuditPeriod] = useState<
    "all" | "daily" | "range" | "monthly" | "yearly"
  >("yearly");
  const [auditStartDate, setAuditStartDate] = useState(
    () => `${new Date().getFullYear()}-01-01`
  );
  const [auditEndDate, setAuditEndDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [auditMonth, setAuditMonth] = useState(
    () => new Date().toISOString().slice(0, 7)
  );
  const [auditYear, setAuditYear] = useState(
    () => new Date().getFullYear().toString()
  );
  const [auditCategory, setAuditCategory] = useState("সব খাত");
  const [auditSearch, setAuditSearch] = useState("");
  const [isExportingAuditPdf, setIsExportingAuditPdf] = useState(false);
  const [showAuditFormula, setShowAuditFormula] = useState(false);

  // ফিল্টার ও সার্চ স্টেট
  const [filterCat, setFilterCat] = useState("সব খাত");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState("");
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // আইটেম মাস্টার ও স্টক ইনভেনটরি পিরিয়ডিক ফিল্টার স্টেট (Capture 17_2 Periodic Toolbar)
  const [itemMasterPeriod, setItemMasterPeriod] = useState<
    "daily" | "range" | "monthly" | "yearly"
  >("range");
  const [itemMasterStartDate, setItemMasterStartDate] = useState("2026-10-01");
  const [itemMasterEndDate, setItemMasterEndDate] = useState("2026-10-09");
  const [itemMasterMonth, setItemMasterMonth] = useState("2026-10");
  const [itemMasterYear, setItemMasterYear] = useState("2026");

  // পাসওয়ার্ড-সুরক্ষিত "তথ্য মুছুন / রিসেট" স্টেট ও হ্যান্ডলার (Capture 56, 57 & 58)
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const deliverySearchInputRef = useRef<HTMLInputElement | null>(null);
  const damagedSearchInputRef = useRef<HTMLInputElement | null>(null);
  const auditSearchInputRef = useRef<HTMLInputElement | null>(null);

  const [isSecurityResetModalOpen, setIsSecurityResetModalOpen] = useState(false);
  const [resetModalTarget, setResetModalTarget] = useState<
    "item_master" | "department_delivery" | "damaged_returned" | "audit_report"
  >("item_master");
  const [securityPin, setSecurityPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [isPinVerified, setIsPinVerified] = useState(false);
  const [showPinPassword, setShowPinPassword] = useState(false);

  const [isAuditPurged, setIsAuditPurged] = useState<boolean>(() => {
    try {
      return localStorage.getItem("bimdt_inventory_audit_purged") === "true";
    } catch {
      return false;
    }
  });

  // Capture 56 Master Wiped Inventory Data (4 Items with 0 balances & "-" challans)
  const CAPTURE_56_WIPED_ITEMS: InventoryItem[] = [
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
      minAlertQty: 5,
      lastUpdated: "2026-10-01",
      entryDate: "2026-10-01",
      challanNo: "-",
      chalanNo: "-",
      registerPageNo: "-",
      receiverName: "-",
      receiverDesignation: "-",
      previousStock: 0,
      prevStock: 0,
      cumulativePurchasesBefore: 0,
      openingBalance: 0,
      receivedQuantity: 0,
      newReceived: 0,
      received_qty: 0,
      quantity: 0,
      stock: 0,
      totalStock: 0,
      totalCumulativeStock: 0,
      distributedQuantity: 0,
      distributed_qty: 0,
      damagedQuantity: 0,
      damaged_qty: 0,
      closing_balance: 0,
      estimatedValue: 0,
      remarks: "স্বল্প স্টক"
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
      minAlertQty: 5,
      lastUpdated: "2026-10-04",
      entryDate: "2026-10-04",
      challanNo: "-",
      chalanNo: "-",
      registerPageNo: "-",
      receiverName: "-",
      receiverDesignation: "-",
      previousStock: 0,
      prevStock: 0,
      cumulativePurchasesBefore: 0,
      openingBalance: 0,
      receivedQuantity: 0,
      newReceived: 0,
      received_qty: 0,
      quantity: 0,
      stock: 0,
      totalStock: 0,
      totalCumulativeStock: 0,
      distributedQuantity: 0,
      distributed_qty: 0,
      damagedQuantity: 0,
      damaged_qty: 0,
      closing_balance: 0,
      estimatedValue: 0,
      remarks: "স্বল্প স্টক"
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
      minAlertQty: 5,
      lastUpdated: "2026-10-08",
      entryDate: "2026-10-08",
      challanNo: "-",
      chalanNo: "-",
      registerPageNo: "-",
      receiverName: "-",
      receiverDesignation: "-",
      previousStock: 0,
      prevStock: 0,
      cumulativePurchasesBefore: 0,
      openingBalance: 0,
      receivedQuantity: 0,
      newReceived: 0,
      received_qty: 0,
      quantity: 0,
      stock: 0,
      totalStock: 0,
      totalCumulativeStock: 0,
      distributedQuantity: 0,
      distributed_qty: 0,
      damagedQuantity: 0,
      damaged_qty: 0,
      closing_balance: 0,
      estimatedValue: 0,
      remarks: "স্বল্প স্টক"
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
      minAlertQty: 5,
      lastUpdated: "2026-10-09",
      entryDate: "2026-10-09",
      challanNo: "-",
      chalanNo: "-",
      registerPageNo: "-",
      receiverName: "-",
      receiverDesignation: "-",
      previousStock: 0,
      prevStock: 0,
      cumulativePurchasesBefore: 0,
      openingBalance: 0,
      receivedQuantity: 0,
      newReceived: 0,
      received_qty: 0,
      quantity: 0,
      stock: 0,
      totalStock: 0,
      totalCumulativeStock: 0,
      distributedQuantity: 0,
      distributed_qty: 0,
      damagedQuantity: 0,
      damaged_qty: 0,
      closing_balance: 0,
      estimatedValue: 0,
      remarks: "স্বল্প স্টক"
    }
  ];

  // দ্রুত সার্চ মুছুন (আইটেম মাস্টার - পাসওয়ার্ড ছাড়া অবিলম্বে কার্যকর)
  const handleQuickClearSearch = () => {
    setSearchQuery("");
    if (searchInputRef.current) {
      searchInputRef.current.value = "";
      searchInputRef.current.focus();
    }
    showNotify("সার্চ কুয়েরি মুছে সম্পূর্ণ ক্যাটালগ দৃশ্যমান করা হয়েছে।");
  };

  // দ্রুত সার্চ মুছুন (বিভাগীয় ডেলিভারি - Capture 57_2 & 59)
  const handleClearDeliverySearch = () => {
    setDeliverySearch("");
    if (deliverySearchInputRef.current) {
      deliverySearchInputRef.current.value = "";
      deliverySearchInputRef.current.focus();
    }
    showNotify("ডেলিভারি সার্চ ফিল্টার অবিলম্বে মুছে ফেলা হয়েছে।");
  };

  // দ্রুত সার্চ মুছুন (নষ্ট ও ফেরত মালামাল - Capture 57_2 & 58_2)
  const handleClearDamagedSearch = () => {
    setDamagedSearch("");
    if (damagedSearchInputRef.current) {
      damagedSearchInputRef.current.value = "";
      damagedSearchInputRef.current.focus();
    }
    showNotify("নষ্ট ও ফেরত মালামালের সার্চ ফিল্টার অবিলম্বে মুছে ফেলা হয়েছে।");
  };

  // দ্রুত সার্চ মুছুন (পর্যায়ক্রমিক নিরীক্ষা ও অডিট - Capture 57_2 & 60)
  const handleClearAuditSearch = () => {
    setAuditSearch("");
    if (auditSearchInputRef.current) {
      auditSearchInputRef.current.value = "";
      auditSearchInputRef.current.focus();
    }
    setIsAuditPurged(false);
    try {
      localStorage.removeItem("bimdt_inventory_audit_purged");
    } catch {}
    showNotify("অডিট সার্চ ফিল্টার মুছে সম্পূর্ণ অডিট মূল্যায়ন দৃশ্যমান করা হয়েছে।");
  };

  // নিরাপত্তা রিসেট মডাল ওপেন হেল্পার
  const openSecurityResetModal = (
    target: "item_master" | "department_delivery" | "damaged_returned" | "audit_report"
  ) => {
    setResetModalTarget(target);
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
    setShowPinPassword(false);
    setIsSecurityResetModalOpen(true);
  };

  // তারিখ মাস-নাম ফরম্যাটর (e.g., 2026-10-01 -> 01-Oct-2026)
  const formatMonthNameDate = (dStr: string): string => {
    if (!dStr) return "";
    const clean = dStr.split("T")[0];
    const parts = clean.split("-");
    if (parts.length === 3) {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const mIdx = parseInt(parts[1], 10) - 1;
      if (mIdx >= 0 && mIdx < 12) {
        return `${parts[2]}-${months[mIdx]}-${parts[0]}`;
      }
    }
    return formatDateDDMMYYYY(dStr);
  };

  // অ্যাডমিন পাসওয়ার্ড ভেরিফিকেশন হেল্পার (একক উৎস adminAuth.ts)
  const verifyAdminPin = (inputPin: string): boolean => {
    return verifyAdminPassword(inputPin);
  };

  const handleVerifyPinOnly = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (verifyAdminPin(securityPin)) {
      setIsPinVerified(true);
      setPinError("");
    } else {
      setPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
    }
  };

  // Option A: সার্চ ও ফিল্টার মুছুন এবং পূর্ণ ক্যাটালগ/রেজিস্টার ভিউ পুনঃস্থাপন করুন
  const handleExecuteOptionA = () => {
    if (!isPinVerified && !verifyAdminPin(securityPin)) {
      setPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
      return;
    }

    if (resetModalTarget === "item_master") {
      setSearchQuery("");
      if (searchInputRef.current) searchInputRef.current.value = "";
      setFilterCat("সব খাত");
      setItemMasterStartDate("2026-10-01");
      setItemMasterEndDate("2026-10-09");
      showNotify("সার্চ ফিল্টার মুছে সম্পূর্ণ ইনভেনটরি ক্যাটালগ ভিউ পুনঃস্থাপন করা হয়েছে!");
    } else if (resetModalTarget === "department_delivery") {
      setDeliverySearch("");
      if (deliverySearchInputRef.current) deliverySearchInputRef.current.value = "";
      setDeliveryDeptFilter("সকল বিভাগ");
      showNotify("ডেলিভারি সার্চ ফিল্টার মুছে সম্পূর্ণ রেজিস্টার পুনঃস্থাপন করা হয়েছে!");
    } else if (resetModalTarget === "damaged_returned") {
      setDamagedSearch("");
      if (damagedSearchInputRef.current) damagedSearchInputRef.current.value = "";
      setDamagedTypeFilter("সকল ধরণ");
      showNotify("নষ্ট ও ফেরত মালামালের ফিল্টার মুছে সম্পূর্ণ রেজিস্টার পুনঃস্থাপন করা হয়েছে!");
    } else if (resetModalTarget === "audit_report") {
      setAuditSearch("");
      if (auditSearchInputRef.current) auditSearchInputRef.current.value = "";
      setAuditCategory("সব খাত");
      setIsAuditPurged(false);
      try {
        localStorage.removeItem("bimdt_inventory_audit_purged");
      } catch {}
      showNotify("অডিট সার্চ ফিল্টার মুছে সম্পূর্ণ অডিট মূল্যায়ন তালিকা পুনঃস্থাপন করা হয়েছে!");
    }

    setIsSecurityResetModalOpen(false);
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
  };

  // Option B / Force Reset Engine for Item Master (Capture 56 State)
  const executeForceWipeReset = () => {
    // ১) Force wipe search text state ও DOM input element
    setSearchQuery("");
    if (searchInputRef.current) {
      searchInputRef.current.value = "";
    }

    // ২) Force reset selected category dropdown to default: "সব খাত (সকল মালামাল)"
    setFilterCat("সব খাত");
    setItemMasterPeriod("range");
    setItemMasterStartDate("2026-10-01");
    setItemMasterEndDate("2026-10-09");

    // ৩) Force overwrite localStorage.setItem("bimdt_store_inventory", ...) with all 4 items having prevStock: 0, newReceived: 0, totalStock: 0, chalanNo: "-"
    try {
      localStorage.setItem("bimdt_store_inventory", JSON.stringify(CAPTURE_56_WIPED_ITEMS));
      localStorage.setItem("erp_inventory_stock_items", JSON.stringify(CAPTURE_56_WIPED_ITEMS));
      localStorage.setItem("bimdt_store_deliveries", "[]");
      localStorage.setItem("erp_inventory_delivery_records", "[]");
      localStorage.setItem("bimdt_damaged_return_logs", "[]");
      localStorage.setItem("erp_inventory_damaged_records", "[]");

      const centralPayload = {
        inventoryList: CAPTURE_56_WIPED_ITEMS,
        deliveryRecords: [],
        damagedRecords: [],
        lastSynced: new Date().toISOString()
      };
      localStorage.setItem("bunc_central_inventory_system", JSON.stringify(centralPayload));
    } catch (e) {
      console.error("Storage error:", e);
    }

    // ৪) Directly update component state setInventoryList(...)
    setInventoryList(CAPTURE_56_WIPED_ITEMS);
    setDeliveryRecords([]);
    setDamagedRecords([]);

    // ৫) Dispatch window.dispatchEvent(new Event("storage")) for live cross-module sync
    try {
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("bunc_inventory_sync_event"));
      window.dispatchEvent(new Event("bimdt_inventory_updated"));
    } catch (e) {
      console.error("Dispatch error:", e);
    }

    setIsSecurityResetModalOpen(false);
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
    showNotify("ইনভেনটরি টেস্ট ডাটা ও ব্যালেন্স সম্পূর্ণ রিসেট করে ০ করা হয়েছে (Capture 56)!");
  };

  // Option B / Targeted Data Purge Engine for All Modules (Captures 56, 57_2, 58_2, 59, 60)
  const handleExecuteOptionB = () => {
    if (!isPinVerified && !verifyAdminPin(securityPin)) {
      setPinError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড প্রবেশ করান।");
      return;
    }

    if (resetModalTarget === "item_master") {
      executeForceWipeReset();
      return;
    }

    if (resetModalTarget === "department_delivery") {
      // বিভাগীয় ডেলিভারি ও রিকুইজিশন বিতরণ টেস্ট ডাটা ওয়াইপ (Capture 59)
      setDeliverySearch("");
      if (deliverySearchInputRef.current) {
        deliverySearchInputRef.current.value = "";
      }
      setDeliveryRecords([]);
      try {
        localStorage.setItem("bimdt_delivery_records", "[]");
        localStorage.setItem("bimdt_store_deliveries", "[]");
        localStorage.setItem("erp_inventory_delivery_records", "[]");
        const centralSaved = localStorage.getItem("bunc_central_inventory_system");
        if (centralSaved) {
          const parsed = JSON.parse(centralSaved);
          parsed.deliveryRecords = [];
          parsed.lastSynced = new Date().toISOString();
          localStorage.setItem("bunc_central_inventory_system", JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Delivery purge storage error:", e);
      }
      try {
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new Event("bunc_inventory_sync_event"));
        window.dispatchEvent(new Event("bimdt_inventory_updated"));
      } catch (e) {
        console.error("Dispatch error:", e);
      }
      showNotify("বিভাগীয় ডেলিভারির টেস্ট রেকর্ড সম্পূর্ণ রিসেট করা হয়েছে (০ টি রেকর্ড)!");
    } else if (resetModalTarget === "damaged_returned") {
      // নষ্ট ও ফেরত মালামালের টেস্ট রেকর্ড ওয়াইপ (Capture 58_2)
      setDamagedSearch("");
      if (damagedSearchInputRef.current) {
        damagedSearchInputRef.current.value = "";
      }
      setDamagedRecords([]);
      try {
        localStorage.setItem("bimdt_damaged_return_logs", "[]");
        localStorage.setItem("erp_inventory_damaged_records", "[]");
        localStorage.setItem("bimdt_damaged_records", "[]");
        const centralSaved = localStorage.getItem("bunc_central_inventory_system");
        if (centralSaved) {
          const parsed = JSON.parse(centralSaved);
          parsed.damagedRecords = [];
          parsed.lastSynced = new Date().toISOString();
          localStorage.setItem("bunc_central_inventory_system", JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Damaged purge storage error:", e);
      }
      try {
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new Event("bunc_inventory_sync_event"));
        window.dispatchEvent(new Event("bimdt_inventory_updated"));
      } catch (e) {
        console.error("Dispatch error:", e);
      }
      showNotify("নষ্ট ও ফেরত মালামালের টেস্ট ডাটা সফলভাবে মুছে ০ করা হয়েছে (Capture 58: 0, 0, 0)!");
    } else if (resetModalTarget === "audit_report") {
      // পর্যায়ক্রমিক নিরীক্ষা ও অডিট রিপোর্ট টেস্ট রেকর্ড ওয়াইপ (Capture 60)
      setAuditSearch("");
      if (auditSearchInputRef.current) {
        auditSearchInputRef.current.value = "";
      }
      setIsAuditPurged(true);
      try {
        localStorage.setItem("bimdt_inventory_audit_records", "[]");
        localStorage.setItem("erp_inventory_audit_records", "[]");
        localStorage.setItem("bimdt_inventory_audit_purged", "true");
      } catch (e) {
        console.error("Audit purge storage error:", e);
      }
      try {
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new Event("bunc_inventory_sync_event"));
        window.dispatchEvent(new Event("bimdt_inventory_updated"));
      } catch (e) {
        console.error("Dispatch error:", e);
      }
      showNotify("ইনভেনটরি অডিট টেস্ট ডাটা মুছে সফলভাবে ০ করা হয়েছে (Capture 60)!");
    }

    setIsSecurityResetModalOpen(false);
    setSecurityPin("");
    setPinError("");
    setIsPinVerified(false);
  };

  // নতুন ক্যাটাগরি তৈরির স্টেট
  const [newCatInput, setNewCatInput] = useState("");
  const [showAddCatModal, setShowAddCatModal] = useState(false);

  // এডিটিং স্টেট
  const [editingItemId, setEditingItemId] = useState<number | null>(null);

  // চালান ও সংগ্রহ সংক্রান্ত মেটাডাটা স্টেট (Upper Section)
  const [challanMeta, setChallanMeta] = useState<ChallanMetaData>({
    date: new Date().toISOString().split("T")[0],
    challanNo: "",
    registerPageNo: "",
    receiverName: "",
    designation: ""
  });

  // একাধিক আইটেম ডায়নামিক এন্ট্রি ফর্মের স্টেট (Item Table Row - Repeatable/Multi-Entry with Cumulative Stock)
  const [entryItems, setEntryItems] = useState<EntryItemRow[]>([
    {
      id: 1,
      code: `ITEM-${Math.floor(100 + Math.random() * 900)}`,
      name: "",
      category: categories[0] || "অন্যান্য সাধারণ স্টোর মালামাল",
      previousStock: 0,
      quantity: 1,
      totalCumulativeStock: 1,
      unit: "পিস"
    }
  ]);

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // কেন্দ্রীয় ৪-মডিউল সিঙ্ক হেল্পার ফাংশন (Full Cross-Module Live Synchronization)
  const syncCentralStore = (
    newInventory: InventoryItem[],
    newDeliveries: DepartmentDeliveryRecord[],
    newDamaged: DamagedReturnRecord[]
  ) => {
    try {
      const centralPayload = {
        inventoryList: newInventory,
        deliveryRecords: newDeliveries,
        damagedRecords: newDamaged,
        lastSynced: new Date().toISOString()
      };
      localStorage.setItem("bunc_central_inventory_system", JSON.stringify(centralPayload));
      localStorage.setItem("bimdt_store_inventory", JSON.stringify(newInventory));
      localStorage.setItem("erp_inventory_stock_items", JSON.stringify(newInventory));
      localStorage.setItem("bimdt_store_deliveries", JSON.stringify(newDeliveries));
      localStorage.setItem("erp_inventory_delivery_records", JSON.stringify(newDeliveries));
      localStorage.setItem("erp_inventory_damaged_records", JSON.stringify(newDamaged));

      // রিয়েল-টাইম ইভেন্ট বাস ব্রডকাস্ট (লিফটেড স্টেট সুরক্ষিত রেখে)
      window.dispatchEvent(new Event("bunc_inventory_sync_event"));
    } catch (err) {
      console.error("Central inventory sync error:", err);
    }
  };

  // ফ্যাক্টরি রিসেট লিসেনার (লিফটেড স্টেট AppContext-এ সিঙ্গেল সোর্স অব ট্রুথ — স্টোরেজ ওভাররাইট প্রতিরোধ)
  useEffect(() => {
    const handleFactoryReset = () => {
      setInventoryList(CAPTURE_49_RESET_INVENTORY as any);
      setDeliveryRecords([]);
      setDamagedRecords([]);
    };

    window.addEventListener("bimdt_db_purged", handleFactoryReset);
    window.addEventListener("bunc_clean_factory_reset", handleFactoryReset);
    window.addEventListener("bunc_erp_complete_reset", handleFactoryReset);
    window.addEventListener("bunc_factory_reset_triggered", handleFactoryReset);
    window.addEventListener("bunc_system_data_wiped", handleFactoryReset);
    window.addEventListener("erp_database_reset", handleFactoryReset);

    return () => {
      window.removeEventListener("bimdt_db_purged", handleFactoryReset);
      window.removeEventListener("bunc_clean_factory_reset", handleFactoryReset);
      window.removeEventListener("bunc_erp_complete_reset", handleFactoryReset);
      window.removeEventListener("bunc_factory_reset_triggered", handleFactoryReset);
      window.removeEventListener("bunc_system_data_wiped", handleFactoryReset);
      window.removeEventListener("erp_database_reset", handleFactoryReset);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("erp_inventory_categories", JSON.stringify(categories));
    } catch {}
  }, [categories]);

  // নতুন খাত (Category) যোগ করার হ্যান্ডলার
  const handleAddCategory = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    const cat = newCatInput.trim();
    if (!cat) return;
    if (categories.includes(cat)) return alert("এই খাতটি ইতিমধ্যে তালিকায় বিদ্যমান রয়েছে!");

    const updated = [...categories, cat];
    setCategories(updated);
    setNewCatInput("");
    setShowAddCatModal(false);
    showNotify(`"${cat}" খাতটি সফলভাবে যোগ করা হয়েছে!`);
  };

  // বিভাগীয় ডেলিভারি সাবমিট হ্যান্ডলার (একই চালানে একাধিক পণ্যের স্টক বিয়োজন ও অটো-রিসেট)
  const handleSaveDelivery = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();

    // ভ্যালিডেশন ১: হেডার ফিল্ডস
    if (!deliveryForm.department.trim()) {
      return alert("দয়া করে বিতরণকৃত বিভাগ বা রুমের নাম উল্লেখ করুন!");
    }
    if (!deliveryForm.receiverName.trim()) {
      return alert("দয়া করে গ্রহীতার নাম প্রদান করুন!");
    }
    if (deliveryItems.length === 0) {
      return alert("অন্তত একটি মালামাল বা আইটেম অন্তর্ভুক্ত করুন!");
    }

    // ভ্যালিডেশন ২: আইটেম রো ভ্যালিডেশন
    for (let i = 0; i < deliveryItems.length; i++) {
      const row = deliveryItems[i];
      if (!row.itemCode) {
        return alert(`সারি নং ${i + 1}-এ কোনো মালামাল নির্বাচন করা হয়নি!`);
      }
      const qty = Number(row.quantity);
      if (qty <= 0) {
        return alert(`"${row.itemName || row.itemCode}"-এর বিতরণের পরিমাণ ১ বা তার বেশি হতে হবে!`);
      }
      const targetItem = inventoryList.find((it) => it.code === row.itemCode);
      if (!targetItem) {
        return alert(`সারি নং ${i + 1}-এর আইটেমটি ইনভেনটরিতে পাওয়া যায়নি!`);
      }
      if (targetItem.quantity < qty) {
        return alert(
          `পর্যাপ্ত স্টক নেই! "${targetItem.name}" বর্তমানে স্টকে রয়েছে মাত্র ${targetItem.quantity} ${targetItem.unit}। আপনি বিতরণ করতে চেয়েছেন ${qty} ${targetItem.unit}।`
        );
      }
    }

    const challanCode = deliveryForm.challanNo.trim() || `DCH-${Date.now().toString().slice(-4)}`;
    const regPage = deliveryForm.registerPageNo.trim() || "ডেলিভারি খাতা-১, পৃ-২৮";
    const reqNo = deliveryForm.requisitionNo.trim() || `REQ-${Date.now().toString().slice(-4)}`;

    // ১. প্রতিটি আইটেমের জন্য ইনভেনটরি স্টক বিয়োজন
    const updatedInventory = [...inventoryList];
    const newRecords: DepartmentDeliveryRecord[] = [];

    deliveryItems.forEach((row, index) => {
      const qty = Number(row.quantity);
      const itemIndex = updatedInventory.findIndex((it) => it.code === row.itemCode);
      if (itemIndex !== -1) {
        updatedInventory[itemIndex] = {
          ...updatedInventory[itemIndex],
          quantity: Math.max(0, updatedInventory[itemIndex].quantity - qty)
        };
      }

      const targetItem = inventoryList.find((it) => it.code === row.itemCode);

      newRecords.push({
        id: `${challanCode}-${index + 1}`,
        challanNo: challanCode,
        registerPageNo: regPage,
        itemCode: row.itemCode,
        itemName: targetItem ? targetItem.name : row.itemName,
        category: targetItem ? targetItem.category : row.category,
        department: deliveryForm.department,
        receiverName: deliveryForm.receiverName.trim(),
        receiverDesignation: deliveryForm.receiverDesignation.trim() || "কর্মকর্তা / ইনচার্জ",
        quantity: qty,
        unit: targetItem ? targetItem.unit : row.unit,
        deliveryDate: deliveryForm.deliveryDate,
        deliveredBy: deliveryForm.distributorName.trim() || "মো: কামরুল হাসান",
        distributorDesignation: deliveryForm.distributorDesignation.trim() || "স্টোর কিপার / ইনচার্জ",
        requisitionNo: reqNo,
        remarks: deliveryForm.remarks.trim() || "বিভাগীয় ব্যবহার ও ডেলিভারি",
        purpose: deliveryForm.remarks.trim() || "বিভাগীয় ব্যবহার ও ডেলিভারি",
        status: "বিতরণ সম্পন্ন"
      });
    });

    // ইনভেনটরি ও লোকালস্টোরেজ আপডেট (৪-মডিউল সেন্ট্রাল সিঙ্ক)
    setInventoryList(updatedInventory);
    const updatedDeliveries = [...newRecords, ...deliveryRecords];
    setDeliveryRecords(updatedDeliveries);
    syncCentralStore(updatedInventory, updatedDeliveries, damagedRecords);

    showNotify(
      `চালান "${challanCode}"-এর অধীনে ${deliveryItems.length}টি মালামালের ডেলিভারি সফলভাবে সম্পন্ন ও স্টক বিয়োজন করা হয়েছে!`
    );

    // ফর্ম রিসেট (Auto-reset header and 1 fresh blank item row)
    setDeliveryForm({
      deliveryDate: new Date().toISOString().split("T")[0],
      challanNo: "",
      registerPageNo: "",
      department: "",
      requisitionNo: "",
      receiverName: "",
      receiverDesignation: "",
      distributorName: "মো: কামরুল হাসান",
      distributorDesignation: "স্টোর কিপার / ইনচার্জ",
      remarks: ""
    });

    setDeliveryItems([
      {
        id: 1,
        itemCode: "",
        itemName: "",
        category: "",
        quantity: 1,
        unit: "পিস"
      }
    ]);

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  // নষ্ট ও ফেরত মাল লগ সাবমিট হ্যান্ডলার (Multi-Item Dynamic Return Submission)
  const handleSaveDamagedReturn = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();

    // হেডার ভ্যালিডেশন
    if (!damagedMasterMeta.reportedBy.trim()) {
      return alert("দয়া করে রিপোর্টকারী বা প্রদানকারীর নাম ও পদবী লিখুন!");
    }
    if (!damagedMasterMeta.department.trim()) {
      return alert("দয়া করে উৎপত্তিস্থল বা বিভাগের নাম উল্লেখ করুন!");
    }
    if (damagedReturnRows.length === 0) {
      return alert("অন্তত একটি মালামাল বা আইটেমের তথ্য যুক্ত করুন!");
    }

    // রো ভ্যালিডেশন
    for (let i = 0; i < damagedReturnRows.length; i++) {
      const row = damagedReturnRows[i];
      if (!row.itemCode) {
        return alert(`সারি নং ${i + 1}-এ কোনো মালামাল নির্বাচন করা হয়নি!`);
      }
      const qty = Number(row.quantity);
      if (qty <= 0) {
        return alert(`সারি নং ${i + 1}-এর মালামালের পরিমাণ ১ বা তার বেশি হতে হবে!`);
      }
    }

    const logRefId =
      damagedMasterMeta.logId.trim() ||
      `RET-${new Date().getFullYear()}-${Date.now().toString().slice(-3)}`;
    const updatedInventory = [...inventoryList];
    const newRecords: DamagedReturnRecord[] = [];

    damagedReturnRows.forEach((row, idx) => {
      const targetItem = updatedInventory.find((it) => it.code === row.itemCode);
      const qty = Number(row.quantity) || 1;
      const itemName = targetItem ? targetItem.name : row.itemName || row.itemCode;
      const itemCategory = targetItem
        ? targetItem.category
        : row.category || "অন্যান্য সাধারণ স্টোর মালামাল";
      const itemUnit = targetItem ? targetItem.unit : row.unit || "পিস";

      // ইনভেনটরি স্টক সমন্বয়:
      // ১. 'স্টোরে ফেরত' হলে স্টকে পুনঃসংযোজন (quantity += qty)
      if (row.type === "স্টোরে ফেরত" && targetItem) {
        targetItem.quantity += qty;
      } else if (row.type === "নষ্ট ও অকেজো" && targetItem) {
        // ২. 'নষ্ট ও অকেজো' হলে সক্রিয় স্টক থেকে সমন্বয় (স্টকে থাকলে বিয়োজন)
        targetItem.quantity = Math.max(0, targetItem.quantity - qty);
      }

      newRecords.push({
        id: damagedReturnRows.length > 1 ? `${logRefId}-${idx + 1}` : logRefId,
        itemCode: row.itemCode,
        itemName,
        category: itemCategory,
        type: row.type,
        department: damagedMasterMeta.department.trim(),
        reportedBy: damagedMasterMeta.reportedBy.trim(),
        quantity: qty,
        unit: itemUnit,
        date: damagedMasterMeta.date,
        reason:
          row.reason.trim() ||
          (row.type === "স্টোরে ফেরত"
            ? "স্টোরে জমা ও পরিদর্শন"
            : "ব্যবহারজনিত ত্রুটি বা ক্ষতি"),
        condition:
          row.type === "নষ্ট ও অকেজো"
            ? "সম্পূর্ণ অকেজো / স্ক্র্যাপ"
            : row.type === "মেরামত ও ব্যবহারযোগ্য"
            ? "মেরামতযোগ্য"
            : "ব্যবহারযোগ্য",
        actionTaken:
          row.type === "স্টোরে ফেরত"
            ? "স্টকে জমা ও পরিদর্শন সম্পন্ন"
            : row.type === "মেরামত ও ব্যবহারযোগ্য"
            ? "মেরামতের জন্য প্রেরণ"
            : "স্ক্র্যাপ রেজিস্টারে অন্তর্ভুক্ত"
      });
    });

    // ইনভেনটরি ও লগ স্টেট আপডেট (৪-মডিউল সেন্ট্রাল সিঙ্ক)
    setInventoryList(updatedInventory);
    const updatedDamaged = [...newRecords, ...damagedRecords];
    setDamagedRecords(updatedDamaged);
    syncCentralStore(updatedInventory, deliveryRecords, updatedDamaged);

    showNotify(
      `"${logRefId}"-এর অধীনে ${damagedReturnRows.length}টি নষ্ট ও ফেরত মালের রেকর্ড সফলভাবে সংরক্ষণ করা হয়েছে!`
    );

    // ফর্ম রিসেট
    setDamagedMasterMeta({
      date: new Date().toISOString().split("T")[0],
      reportedBy: "",
      logId: `RET-${new Date().getFullYear()}-${String(updatedDamaged.length + 1).padStart(3, "0")}`,
      department: ""
    });

    setDamagedReturnRows([
      {
        id: Date.now(),
        itemCode: "",
        itemName: "",
        category: "",
        type: "নষ্ট ও অকেজো",
        quantity: 1,
        unit: "পিস",
        reason: ""
      }
    ]);
  };

  // ফর্মের ভিতরে ডায়নামিক অতিরিক্ত রো/ঘর যোগ (+ + আরও আইটেমের ঘর যোগ করুন)
  const handleAddRow = () => {
    setEntryItems([
      ...entryItems,
      {
        id: Date.now(),
        code: `ITEM-${Math.floor(100 + Math.random() * 900)}`,
        name: "",
        category: categories[0] || "অন্যান্য সাধারণ স্টোর মালামাল",
        previousStock: 0,
        quantity: 1,
        totalCumulativeStock: 1,
        unit: "পিস"
      }
    ]);
  };

  // ফর্মের ভেতর থেকে রো/ঘর মুছে ফেলা
  const handleRemoveRow = (id: number) => {
    if (entryItems.length === 1) return alert("কমপক্ষে একটি আইটেম রাখা আবশ্যক!");
    setEntryItems(entryItems.filter((it) => it.id !== id));
  };

  // বিদ্যমান মালামাল নির্বাচন হ্যান্ডলার (Dropdown to select existing or type new)
  const handleSelectExistingItem = (id: number, itemCodeOrName: string) => {
    if (itemCodeOrName === "NEW" || !itemCodeOrName) {
      setEntryItems((prev) =>
        prev.map((it) => {
          if (it.id !== id) return it;
          const qty = Number(it.quantity) || 1;
          return {
            ...it,
            previousStock: 0,
            totalCumulativeStock: qty
          };
        })
      );
      return;
    }

    const selected = inventoryList.find(
      (inv) =>
        inv.code.trim().toUpperCase() === itemCodeOrName.trim().toUpperCase() ||
        inv.name.trim().toLowerCase() === itemCodeOrName.trim().toLowerCase()
    );

    if (selected) {
      setEntryItems((prev) =>
        prev.map((it) => {
          if (it.id !== id) return it;
          const prevStock = Number(selected.quantity) || 0;
          const receivedQty = Number(it.quantity) || 1;
          return {
            ...it,
            code: selected.code,
            name: selected.name,
            category: selected.category,
            unit: selected.unit,
            previousStock: prevStock,
            quantity: receivedQty,
            totalCumulativeStock: prevStock + receivedQty
          };
        })
      );
    }
  };

  // ফর্ম ফিল্ড আপডেট ও রিয়েল-টাইম কিউমুলেটিভ স্টক হিসাব
  const handleItemFieldChange = (id: number, field: keyof EntryItemRow, value: any) => {
    setEntryItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: value };

        // কোড পরিবর্তন করলে বিদ্যমান কোনো আইটেমের সাথে মিল থাকলে অটো-পুল
        if (field === "code" && typeof value === "string") {
          const match = inventoryList.find(
            (inv) => inv.code.trim().toUpperCase() === value.trim().toUpperCase()
          );
          if (match) {
            updated.name = match.name;
            updated.category = match.category;
            updated.unit = match.unit;
            updated.previousStock = match.quantity;
            const prev = Number(match.quantity) || 0;
            const qty = Number(updated.quantity) || 0;
            updated.totalCumulativeStock = prev + qty;
            return updated;
          }
        }

        // পূর্ববর্তী মোট ক্রয়/মজুদ বা নতুন প্রাপ্তির পরিমাণ পরিবর্তন হলে মোট কিউমুলেটিভ স্টক রি-ক্যালকুলেট
        if (field === "previousStock" || field === "quantity") {
          const prev = Number(field === "previousStock" ? value : updated.previousStock) || 0;
          const qty = Number(field === "quantity" ? value : updated.quantity) || 0;
          updated.totalCumulativeStock = prev + qty;
        }

        return updated;
      })
    );
  };

  // নতুন মালামাল এন্ট্রি নিশ্চিতকরণ ও স্টক আপডেট (স্টোর মালামাল সেভ ও স্টক আপডেট করুন -> bimdt_store_inventory)
  const handleSaveBatchInventory = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    // ভ্যালিডেশন
    for (const it of entryItems) {
      if (!it.name.trim()) return alert("দয়া করে প্রতিটি আইটেমের নাম ও বিবরণ সঠিকভাবে লিখুন!");
      if (Number(it.quantity) <= 0) return alert("নতুন প্রাপ্তির পরিমাণ ১ বা তার বেশি হতে হবে!");
    }

    const today = new Date().toISOString().split("T")[0];
    let updatedInventory = [...inventoryList];
    let incrementedCount = 0;
    let addedCount = 0;

    for (const it of entryItems) {
      const codeTrimmed = it.code.trim();
      const nameTrimmed = it.name.trim();
      const prevStockNum = Number(it.previousStock) || 0;
      const receivedQty = Number(it.quantity) || 1;
      const computedTotalCumulative = prevStockNum + receivedQty;

      // ১. কোড বা নাম দিয়ে বিদ্যমান আইটেম শনাক্ত করা
      const existingIndex = updatedInventory.findIndex(
        (existing) =>
          (codeTrimmed && existing.code.trim().toUpperCase() === codeTrimmed.toUpperCase()) ||
          existing.name.trim().toLowerCase() === nameTrimmed.toLowerCase()
      );

      if (existingIndex !== -1) {
        const existing = updatedInventory[existingIndex];
        const prevLifetime =
          existing.cumulativePurchasesBefore !== undefined
            ? existing.cumulativePurchasesBefore
            : (existing.quantity || 0);

        updatedInventory[existingIndex] = {
          ...existing,
          // কিউমুলেটিভ মোট স্টকটি পরবর্তী চালানের জন্য নতুন বেসলাইন পূর্ববর্তী স্টক হয়ে যাবে
          openingBalance: existing.quantity, // পূর্বের সমাপনী ব্যালেন্স বর্তমানের প্রারম্ভিক জের
          receivedQuantity: receivedQty, // বর্তমান সময়ের ক্রয়/প্রাপ্তি
          cumulativePurchasesBefore: prevLifetime, // প্রতিষ্ঠানের শুরু হতে পূর্বের মোট ক্রয়
          quantity: computedTotalCumulative,
          lastUpdated: challanMeta.date || today,
          entryDate: challanMeta.date || today,
          challanNo: challanMeta.challanNo.trim() || existing.challanNo,
          registerPageNo: challanMeta.registerPageNo.trim() || existing.registerPageNo,
          receiverName: challanMeta.receiverName.trim() || existing.receiverName,
          receiverDesignation: challanMeta.designation.trim() || existing.receiverDesignation,
          name: nameTrimmed || existing.name,
          category: it.category || existing.category,
          unit: it.unit.trim() || existing.unit
        };
        incrementedCount++;
      } else {
        // ২. নতুন পণ্য হলে কিউমুলেটিভ টোটাল সহ ইনভেনটরি মাস্টার টেবিলে নতুন সারি হিসেবে সংযোজন করা
        const newItem: InventoryItem = {
          id: Date.now() + Math.floor(Math.random() * 1000),
          code: codeTrimmed || `ITEM-${Math.floor(100 + Math.random() * 900)}`,
          name: nameTrimmed,
          category: it.category || categories[0] || "অন্যান্য সাধারণ স্টোর মালামাল",
          openingBalance: prevStockNum,
          receivedQuantity: receivedQty,
          cumulativePurchasesBefore: prevStockNum,
          quantity: computedTotalCumulative,
          unit: it.unit.trim() || "পিস",
          roomLocation: "মূল স্টোর রুম",
          unitPrice: 0,
          minAlertQty: 5,
          lastUpdated: challanMeta.date || today,
          entryDate: challanMeta.date || today,
          challanNo: challanMeta.challanNo.trim(),
          registerPageNo: challanMeta.registerPageNo.trim(),
          receiverName: challanMeta.receiverName.trim(),
          receiverDesignation: challanMeta.designation.trim()
        };
        updatedInventory = [newItem, ...updatedInventory];
        addedCount++;
      }
    }

    setInventoryList(updatedInventory);
    syncCentralStore(updatedInventory, deliveryRecords, damagedRecords);

    // ১. স্বয়ংক্রিয় রিসেট (Auto-Reset on Save to fresh blank state ready for next entry with today's date)
    setChallanMeta({
      date: new Date().toISOString().split("T")[0],
      challanNo: "",
      registerPageNo: "",
      receiverName: "",
      designation: ""
    });

    // নতুন অনন্য কোড এবং সিঙ্গেল ক্লিন রোতে রিসেট
    const nextFreshCode = `ITEM-${Math.floor(100 + Math.random() * 900)}`;
    setEntryItems([
      {
        id: Date.now(),
        code: nextFreshCode,
        name: "",
        category: categories[0] || "অন্যান্য সাধারণ স্টোর মালামাল",
        previousStock: 0,
        quantity: 1,
        totalCumulativeStock: 1,
        unit: "পিস"
      }
    ]);

    // ২. ফিল্ডসমূহকে ব্লার করে নিষ্ক্রিয়/স্বাভাবিক রেস্টিং স্টেটে ফিরিয়ে আনা
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    // নোটিফিকেশন অ্যালার্ট
    if (incrementedCount > 0 && addedCount > 0) {
      showNotify(`বিদ্যমান ${incrementedCount}টি পণ্যের মোট কিউমুলেটিভ স্টক হালনাগাদ ও নতুন ${addedCount}টি পণ্য সফলভাবে সংরক্ষিত হয়েছে!`);
    } else if (incrementedCount > 0) {
      showNotify(`বিদ্যমান পণ্যের মোট কিউমুলেটিভ স্টক সফলভাবে হালনাগাদ করা হয়েছে! (বেসলাইন স্টক আপডেট সম্পন্ন)`);
    } else {
      showNotify("নতুন মালামাল ও মোট কিউমুলেটিভ স্টক সফলভাবে সংরক্ষিত হয়েছে!");
    }
  };

  // আইটেম ডিলিট
  const handleDeleteItem = (id: number, name: string) => {
    if (window.confirm(`আপনি কি নিশ্চিতভাবে "${name}" আইটেমটি ইনভেনটরি থেকে মুছে ফেলতে চান?`)) {
      const target = inventoryList.find((item) => item.id === id);
      if (target) {
        addToTrash('store_inventory', {
          id: target.itemCode || String(target.id),
          title: target.itemName,
          subtitle: `ক্যাটাগরি: ${target.category} | স্টক: ${target.currentStock} ${target.unit} | দর: ৳${target.unitPrice} | মোট: ৳${target.totalValue}`,
          category: target.category || 'স্টোর আইটেম',
          badge: `${target.currentStock} ${target.unit}`,
          originalData: target,
        });
      }
      const updated = inventoryList.filter((item) => item.id !== id);
      setInventoryList(updated);
      try {
        localStorage.setItem("bimdt_store_inventory", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      showNotify(`"${name}" আইটেমটি ট্র্যাশ ফোল্ডারে পাঠানো হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)!`);
    }
  };

  // ট্র্যাশ ফোল্ডার থেকে রিস্টোর হ্যান্ডলার (Capture 27_4)
  const handleRestoreStoreItem = (record: TrashRecord) => {
    try {
      const item = record.originalData as InventoryItem;
      const updated = [item, ...inventoryList.filter((i) => i.id !== item.id && i.itemCode !== item.itemCode)];
      setInventoryList(updated);
      localStorage.setItem("bimdt_store_inventory", JSON.stringify(updated));
      showNotify(`আইটেম "${record.title}" সফলভাবে ইনভেনটরিতে রিস্টোর করা হয়েছে!`);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // এডিট শুরু
  const handleStartEdit = (item: InventoryItem) => {
    setEditingItemId(item.id);
  };

  // এডিট সংরক্ষণ
  const handleSaveEdit = (id: number, updatedFields: Partial<InventoryItem>) => {
    setInventoryList(
      inventoryList.map((it) => (it.id === id ? { ...it, ...updatedFields } : it))
    );
    setEditingItemId(null);
    showNotify("আইটেমের তথ্য সফলভাবে আপডেট করা হয়েছে!");
  };

  /**
   * তারিখকে YYYY-MM-DD ফরম্যাটে নরমালাইজ করে তুলনা করার জন্য সহায়ক ফাংশন
   */
  const normalizeDateToYYYYMMDD = (dStr?: string): string => {
    if (!dStr) return "";
    const trimmed = dStr.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      return trimmed.slice(0, 10);
    }
    const parts = trimmed.split(/[-/]/);
    if (parts.length === 3 && parts[2].length === 4) {
      const day = parts[0].padStart(2, "0");
      const month = parts[1].padStart(2, "0");
      const year = parts[2];
      return `${year}-${month}-${day}`;
    }
    try {
      const d = new Date(trimmed);
      if (!isNaN(d.getTime())) {
        return d.toISOString().split("T")[0];
      }
    } catch {}
    return trimmed;
  };

  // ফিল্টারকৃত ইনভেনটরি তালিকা (খাত, সার্চ ও পিরিয়ডিক ডেট ফিল্টারিং - Capture 17_2)
  const filteredList = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];

    return inventoryList.filter((item) => {
      // ১. খাত ফিল্টার
      const matchCat = filterCat === "সব খাত" || item.category === filterCat;

      // ২. সার্চ ফিল্টার
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.roomLocation.toLowerCase().includes(q) ||
        (item.challanNo && item.challanNo.toLowerCase().includes(q)) ||
        (item.receiverName && item.receiverName.toLowerCase().includes(q));

      // ৩. পিরিয়ডিক ডেট ফিল্টারিং (Capture 17_2)
      const rawDate = item.entryDate || item.lastUpdated || todayStr;
      const normalizedDate = normalizeDateToYYYYMMDD(rawDate);

      let matchPeriod = true;
      if (itemMasterPeriod === "daily") {
        matchPeriod = normalizedDate === todayStr;
      } else if (itemMasterPeriod === "range") {
        const start = itemMasterStartDate ? itemMasterStartDate : "0000-00-00";
        const end = itemMasterEndDate ? itemMasterEndDate : "9999-99-99";
        matchPeriod = normalizedDate >= start && normalizedDate <= end;
      } else if (itemMasterPeriod === "monthly") {
        matchPeriod = normalizedDate.startsWith(itemMasterMonth);
      } else if (itemMasterPeriod === "yearly") {
        matchPeriod = normalizedDate.startsWith(itemMasterYear);
      }

      return matchCat && matchSearch && matchPeriod;
    });
  }, [
    inventoryList,
    filterCat,
    searchQuery,
    itemMasterPeriod,
    itemMasterStartDate,
    itemMasterEndDate,
    itemMasterMonth,
    itemMasterYear
  ]);

  // মোট পণ্যের হিসাব
  const totalStockCount = inventoryList.reduce((sum, it) => sum + it.quantity, 0);
  const totalStockValue = inventoryList.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
  const lowStockItems = inventoryList.filter((it) => it.quantity <= it.minAlertQty);

  // অডিট হিসাবকৃত মালামালের তালিকা (Reconciled Audit Rows - Capture 05_2 & 60)
  const auditCalculatedRows = useMemo(() => {
    if (isAuditPurged) {
      return [];
    }
    const todayStr = new Date().toISOString().split("T")[0];

    // ১. ফিল্টারকৃত আইটেমসমূহ
    const baseItems = inventoryList.filter((item) => {
      const matchCat = auditCategory === "সব খাত" || item.category === auditCategory;
      const q = auditSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.roomLocation.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    return baseItems.map((it) => {
      // বিতরণ হিসাব (নির্ধারিত পিরিয়ডে)
      const itemDeliveries = deliveryRecords.filter((d) => {
        const matchCode = d.itemCode.trim().toUpperCase() === it.code.trim().toUpperCase();
        const matchName = d.itemName.trim().toLowerCase() === it.name.trim().toLowerCase();
        if (!matchCode && !matchName) return false;
        if (auditPeriod === "daily") return d.deliveryDate === todayStr;
        if (auditPeriod === "range") return d.deliveryDate >= auditStartDate && d.deliveryDate <= auditEndDate;
        if (auditPeriod === "monthly") return d.deliveryDate.startsWith(auditMonth);
        if (auditPeriod === "yearly") return d.deliveryDate.startsWith(auditYear);
        return true;
      });
      const distributed = itemDeliveries.reduce((sum, d) => sum + d.quantity, 0);

      // নষ্ট ও অকেজো হিসাব (নির্ধারিত পিরিয়ডে)
      const itemDamaged = damagedRecords.filter((dmg) => {
        const matchCode = dmg.itemCode.trim().toUpperCase() === it.code.trim().toUpperCase();
        const matchName = dmg.itemName.trim().toLowerCase() === it.name.trim().toLowerCase();
        if (!matchCode && !matchName) return false;
        const isWaste = dmg.type.includes("নষ্ট") || dmg.type.includes("অকেজো");
        if (!isWaste) return false;
        if (auditPeriod === "daily") return dmg.date === todayStr;
        if (auditPeriod === "range") return dmg.date >= auditStartDate && dmg.date <= auditEndDate;
        if (auditPeriod === "monthly") return dmg.date.startsWith(auditMonth);
        if (auditPeriod === "yearly") return dmg.date.startsWith(auditYear);
        return true;
      });
      const damaged = itemDamaged.reduce((sum, dmg) => sum + dmg.quantity, 0);

      // ১. প্রারম্ভিক জের (পূর্বের মাসের ক্লোজিং ব্যালেন্স)
      const previousMonthClosingBalance =
        it.openingBalance !== undefined
          ? it.openingBalance
          : Math.max(0, it.quantity - (it.receivedQuantity || 0) + distributed + damaged);
      const openingBalance = Number(previousMonthClosingBalance) || 0;

      // ২. বর্তমান সময়ের ক্রয়/প্রাপ্তি
      const currentReceived =
        Number(
          it.receivedQuantity !== undefined
            ? it.receivedQuantity
            : Math.max(0, it.quantity + distributed + damaged - openingBalance)
        ) || 0;

      // ৩. মোট পরিমাণ (বর্তমান সময়ের উপলব্ধ স্টক)
      const totalQuantity = openingBalance + currentReceived;

      // ৪. পূর্ববর্তী মজুদ (প্রতিষ্ঠানের শুরু হতে পূর্বের মোট ক্রয়)
      const previousLifetimeStock =
        Number(
          it.cumulativePurchasesBefore !== undefined
            ? it.cumulativePurchasesBefore
            : openingBalance
        ) || 0;

      // ৫. মোট মজুদের পরিমাণ (প্রতিষ্ঠানের শুরু থেকে বর্তমান পর্যন্ত সর্বমোট ক্রয়)
      const totalCumulativeStock = previousLifetimeStock + currentReceived;

      // ৬. বিতরণ ও নষ্ট মালামাল
      const distributedQuantity = Number(distributed) || 0;
      const damagedQuantity = Number(damaged) || 0;

      // ৭. সমাপনী জের (যা পরবর্তী মাসের প্রারম্ভিক জের হবে)
      const closingBalance = totalQuantity - (distributedQuantity + damagedQuantity);

      // মন্তব্য / নিরীক্ষা স্ট্যাটাস
      let remarks = "মজুদ নিরীক্ষিত ও সন্তোষজনক";
      if (closingBalance <= it.minAlertQty) {
        remarks = "স্বল্প স্টক (তাৎক্ষণিক ক্রয় প্রয়োজন)";
      } else if (damagedQuantity > 0) {
        remarks = "ক্ষতিগ্রস্ত মাল সমন্বয় সম্পন্ন";
      }

      return {
        id: it.code,
        name: it.name,
        category: it.category,
        unit: it.unit,
        unitPrice: it.unitPrice,
        previousMonthClosingBalance,
        openingBalance,
        opening: openingBalance,
        currentReceived,
        receivedQuantity: currentReceived,
        received: currentReceived,
        totalQuantity,
        previousLifetimeStock,
        prevStock: previousLifetimeStock,
        totalCumulativeStock,
        distributedQuantity,
        distributed: distributedQuantity,
        damagedQuantity,
        damaged: damagedQuantity,
        closingBalance,
        closing: closingBalance,
        remarks,
        minAlertQty: it.minAlertQty
      };
    });
  }, [
    inventoryList,
    deliveryRecords,
    damagedRecords,
    auditPeriod,
    auditStartDate,
    auditEndDate,
    auditMonth,
    auditYear,
    auditCategory,
    auditSearch,
    isAuditPurged
  ]);

  // অডিট শীর্ষ ৪টি মেট্রিক হিসাব (4 Top Metric Cards)
  const auditSummaryMetrics = useMemo(() => {
    const totalVariants = auditCalculatedRows.length;
    const totalPhysicalUnits = auditCalculatedRows.reduce((sum, r) => sum + r.closing, 0);
    const totalAuditedValue = auditCalculatedRows.reduce((sum, r) => sum + r.closing * r.unitPrice, 0);
    const lowStockCount = auditCalculatedRows.filter((r) => r.closing <= r.minAlertQty).length;
    const totalOpeningReceived = auditCalculatedRows.reduce((sum, r) => sum + r.totalQuantity, 0);
    const totalDistributedDamaged = auditCalculatedRows.reduce((sum, r) => sum + r.distributed + r.damaged, 0);

    return {
      totalVariants,
      totalPhysicalUnits,
      totalAuditedValue,
      lowStockCount,
      totalOpeningReceived,
      totalDistributedDamaged
    };
  }, [auditCalculatedRows]);

  // সরাসরি ক্লায়েন্ট-সাইড অডিট রিপোর্ট পিডিএফ ডাউনলোড
  const handleDownloadAuditPDF = async () => {
    try {
      setIsExportingAuditPdf(true);
      showNotify("অডিট রিপোর্টের সরাসরি পিডিএফ ফাইল প্রস্তুত হচ্ছে...");

      const periodLabel =
        auditPeriod === "daily"
          ? `দৈনিক (${new Date().toISOString().split("T")[0]})`
          : auditPeriod === "range"
          ? `${auditStartDate} হতে ${auditEndDate}`
          : auditPeriod === "monthly"
          ? `মাসিক (${auditMonth})`
          : auditPeriod === "yearly"
          ? `বাৎসরিক (${auditYear})`
          : "সকল সময়কাল";

      const pdfBlob = await generateAuditReportPdfBlob({
        items: auditCalculatedRows,
        instituteConfig: {
          nameBangla: dynamicInstitute.instituteNameBn,
          nameEnglish: dynamicInstitute.instituteNameEn,
          logoUrl: dynamicInstitute.logoUrl,
          address: dynamicInstitute.address,
          mobile: dynamicInstitute.mobile,
          email: dynamicInstitute.email
        },
        filterPeriod: periodLabel,
        filterCategory: auditCategory,
        summaryMetrics: auditSummaryMetrics
      });

      const filePrefix = dynamicInstitute.instituteNameEn ? dynamicInstitute.instituteNameEn.replace(/\s+/g, "_") : "BIMDT";
      downloadPdfBlob(pdfBlob, `${filePrefix}_Inventory_Audit_Report.pdf`);
      showNotify("ইনভেনটরি অডিট রিপোর্ট সরাসরি ডাউনলোড সম্পন্ন হয়েছে!");
    } catch (err) {
      console.error("Audit report PDF error:", err);
      alert("অডিট রিপোর্ট পিডিএফ ডাউনলোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsExportingAuditPdf(false);
    }
  };

  // প্রাতিষ্ঠানিক ইনভেনটরি অডিট রিপোর্ট প্রিন্ট (লে-আউট সহ)
  const handlePrintAuditReport = () => {
    const reportDateTime = new Date().toLocaleString("bn-BD", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const periodLabel =
      auditPeriod === "daily"
        ? `দৈনিক (${new Date().toISOString().split("T")[0]})`
        : auditPeriod === "range"
        ? `${auditStartDate} হতে ${auditEndDate}`
        : auditPeriod === "monthly"
        ? `মাসিক (${auditMonth})`
        : auditPeriod === "yearly"
        ? `বাৎসরিক (${auditYear})`
        : "সকল সময়কাল";

    const totalClosing = auditCalculatedRows.reduce((sum, r) => sum + r.closing, 0);
    const totalDist = auditCalculatedRows.reduce((sum, r) => sum + r.distributed, 0);
    const totalDam = auditCalculatedRows.reduce((sum, r) => sum + r.damaged, 0);

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশন রিপোর্ট — ${dynamicInstitute.instituteNameBn}</title>
        <style>
          @page { size: A4 landscape; margin: 10mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', 'Nikosh', 'SolaimanLipi', sans-serif; color: #0f172a; margin: 0; padding: 6px; font-size: 9.5pt; }
          .header { text-align: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 6px; margin-bottom: 10px; }
          .header h1 { margin: 0; color: #0f172a; font-size: 18pt; font-weight: 900; }
          .header p { margin: 2px 0; font-size: 9.5pt; color: #334155; }
          .badge-wrap { text-align: center; margin: 8px 0 10px 0; }
          .badge { background: #0f766e; color: #fff; padding: 4px 18px; border-radius: 6px; font-weight: bold; font-size: 10.5pt; display: inline-block; }
          .meta-grid { display: flex; justify-content: space-between; border-bottom: 1px dashed #94a3b8; padding-bottom: 6px; margin-bottom: 10px; font-size: 9pt; }
          table { width: 100%; border-collapse: collapse; margin-top: 4px; }
          th, td { border: 1px solid #475569; padding: 5px 6px; text-align: left; font-size: 8.5pt; }
          th { background: #f0fdfa; font-weight: 900; color: #0f766e; text-align: center; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .code-tag { color: #0f766e; font-family: monospace; font-weight: bold; font-size: 8pt; }
          .total-row { background: #ccfbf1; font-weight: 900; color: #0f172a; }
          .footer-signs { margin-top: 50px; display: flex; justify-content: space-between; text-align: center; font-size: 9pt; }
          .sign-line { border-top: 1.2px dashed #334155; width: 180px; padding-top: 4px; font-weight: bold; }
          .print-footer { text-align: center; margin-top: 25px; font-size: 8pt; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 4px;">
            ${dynamicInstitute.logoUrl ? `<img src="${dynamicInstitute.logoUrl}" alt="Logo" style="height: 56px; max-width: 75px; object-fit: contain;" />` : ""}
            <div>
              <h1 style="margin: 0; color: #0f172a; font-size: 18pt; font-weight: 900;">${dynamicInstitute.instituteNameBn}</h1>
              ${dynamicInstitute.instituteNameEn ? `<div style="font-size: 9pt; font-weight: bold; color: #475569; letter-spacing: 0.5px;">${dynamicInstitute.instituteNameEn}</div>` : ""}
            </div>
          </div>
          <p>${dynamicInstitute.address} | মোবাইল: ${dynamicInstitute.mobile} | ই-মেইল: ${dynamicInstitute.email}</p>
          <p style="font-weight: bold; color: #0f766e;">প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি শাখা — নিরীক্ষিত ইনভেনটরি ও সম্পদের মূল্যায়ন</p>
        </div>

        <div class="badge-wrap">
          <span class="badge">ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশন রিপোর্ট</span>
        </div>

        <div class="meta-grid">
          <div><strong>প্রিন্ট তারিখ ও সময়:</strong> ${reportDateTime}</div>
          <div><strong>সময়কাল:</strong> ${periodLabel}</div>
          <div><strong>খাত:</strong> ${auditCategory}</div>
          <div><strong>মোট ভ্যারিয়েন্ট:</strong> ${auditSummaryMetrics.totalVariants} টি</div>
          <div><strong>শারীরিক একক:</strong> ${auditSummaryMetrics.totalPhysicalUnits} টি</div>
          <div><strong>সম্পদের নিরীক্ষিত মূল্য:</strong> ৳${auditSummaryMetrics.totalAuditedValue.toLocaleString()}</div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 28px;">ক্র.</th>
              <th>পণ্যের নাম ও কোড</th>
              <th style="width: 70px;">প্রারম্ভিক জের</th>
              <th style="width: 70px;">ক্রয়/প্রাপ্তি</th>
              <th style="width: 75px;">মোট পরিমাণ</th>
              <th style="width: 75px;">পূর্ববর্তী মজুদ</th>
              <th style="width: 80px;">মোট মজুদের পরিমাণ</th>
              <th style="width: 80px;">বিতরণ ও বহির্গমন</th>
              <th style="width: 75px;">নষ্ট ও অকেজো</th>
              <th style="width: 85px;">সমাপনী জের</th>
              <th style="width: 140px;">মন্তব্য / অবস্থা</th>
            </tr>
          </thead>
          <tbody>
            ${auditCalculatedRows
              .map(
                (rec, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td>
                  <strong>${rec.name}</strong><br/>
                  <span class="code-tag">কোড: ${rec.id} ${rec.category ? `| ${rec.category}` : ""}</span>
                </td>
                <td class="text-center">${rec.opening} ${rec.unit}</td>
                <td class="text-center" style="color: #15803d; font-weight: bold;">+${rec.received} ${rec.unit}</td>
                <td class="text-center font-bold">${rec.totalQuantity} ${rec.unit}</td>
                <td class="text-center">${rec.prevStock} ${rec.unit}</td>
                <td class="text-center font-bold" style="color: #0f766e;">${rec.totalCumulativeStock} ${rec.unit}</td>
                <td class="text-center font-bold" style="color: #4338ca;">-${rec.distributed} ${rec.unit}</td>
                <td class="text-center" style="color: ${rec.damaged > 0 ? "#b91c1c" : "#64748b"}; font-weight: bold;">${rec.damaged} ${rec.unit}</td>
                <td class="text-center" style="font-weight: 900; font-size: 9.5pt; color: #0f172a;">${rec.closing} ${rec.unit}</td>
                <td>${rec.remarks}</td>
              </tr>
            `
              )
              .join("")}
            ${
              auditCalculatedRows.length === 0
                ? `<tr><td colspan="11" class="text-center" style="padding: 20px;">কোনো ইনভেনটরি অডিট রেকর্ড পাওয়া যায়নি।</td></tr>`
                : ""
            }
            <tr class="total-row">
              <td colspan="7" class="text-right"><strong>সর্বমোট হিসাব:  বিতরণ: ${totalDist} টি  |  নষ্ট: ${totalDam} টি  |  মোট সমাপনী জের:</strong></td>
              <td class="text-center"><strong>${totalDist} টি</strong></td>
              <td class="text-center"><strong>${totalDam} টি</strong></td>
              <td class="text-center"><strong>${totalClosing} টি</strong></td>
              <td>✓ ফিজিক্যাল ভেরিফিকেশন সম্পন্ন</td>
            </tr>
          </tbody>
        </table>

        <div class="footer-signs">
          <div class="sign-line">যাচাইকারী স্টোর অফিসার</div>
          <div class="sign-line">অডিট কর্মকর্তা</div>
          <div class="sign-line">সহকারী পরিচালক</div>
          <div class="sign-line">অধ্যক্ষ / সভাপতি</div>
        </div>

        <div class="print-footer">
          এই অডিট রিপোর্টটি ${dynamicInstitute.instituteNameBn} স্টোর ম্যানেজমেন্ট সিস্টেম থেকে সরাসরি মুদ্রিত।
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.open();
      printWin.document.write(htmlContent);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => {
        try {
          printWin.print();
        } catch (e) {
          console.error(e);
        }
      }, 500);
    } else {
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();
        iframe.contentWindow?.focus();
        setTimeout(() => {
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    }
  };

  // সরাসরি ক্লায়েন্ট-সাইড পিডিএফ ডাউনলোড (১০০% অফলাইন, সিএসপি নিরাপদ ও প্রিন্ট ডায়ালগ ছাড়া)
  const handleDownloadDirectPDF = async () => {
    try {
      setIsExportingPdf(true);
      showNotify("পিডিএফ ফাইল তৈরি ও ডাউনলোড শুরু হচ্ছে...");

      // Map filteredList to InventoryPdfItem format with 12 structured fields
      const pdfItems: InventoryPdfItem[] = filteredList.map((it) => {
        const prevStock =
          it.cumulativePurchasesBefore !== undefined
            ? Number(it.cumulativePurchasesBefore)
            : it.openingBalance !== undefined
            ? Number(it.openingBalance)
            : Math.max(0, it.quantity - (Number(it.receivedQuantity) || 0));
        const received = Number(it.receivedQuantity) || 0;
        const totalCumulativeStock = prevStock + received;

        return {
          id: it.code,
          name: it.name,
          category: it.category,
          stock: it.quantity,
          unit: it.unit,
          minLimit: it.minAlertQty,
          challanNo: it.challanNo || "-",
          registerPageNo: it.registerPageNo || "-",
          date: formatDateDDMMYYYY(it.lastUpdated) !== "—" ? formatDateDDMMYYYY(it.lastUpdated) : formatDateDDMMYYYY(new Date().toISOString()),
          collectorName: it.receiverName || "-",
          designation: it.receiverDesignation || "-",
          prevStock,
          received,
          totalCumulativeStock
        };
      });

      const pdfBlob = await generateInventoryStockPdfBlob({
        items: pdfItems,
        instituteConfig: {
          nameBangla: dynamicInstitute.instituteNameBn,
          nameEnglish: dynamicInstitute.instituteNameEn,
          logoUrl: dynamicInstitute.logoUrl,
          address: dynamicInstitute.address,
          mobile: dynamicInstitute.mobile,
          email: dynamicInstitute.email
        },
        filterCategory: filterCat
      });

      const filePrefix = dynamicInstitute.instituteNameEn ? dynamicInstitute.instituteNameEn.replace(/\s+/g, "_") : "BIMDT";
      downloadPdfBlob(pdfBlob, `${filePrefix}_Item_Master_Stock_Inventory.pdf`);
      showNotify("আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা সরাসরি ডাউনলোড সম্পন্ন হয়েছে!");
    } catch (err) {
      console.error("PDF download error:", err);
      alert("পিডিএফ ডাউনলোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsExportingPdf(false);
    }
  };

  // আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা সরাসরি প্রিন্ট (১২-কলাম ও ৪টি প্রাতিষ্ঠানিক স্বাক্ষর সহ)
  const handlePrintCatalog = () => {
    const reportDateTime = new Date().toLocaleString("bn-BD", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const totalPrevStock = filteredList.reduce((sum, it) => {
      const prev =
        it.cumulativePurchasesBefore !== undefined
          ? Number(it.cumulativePurchasesBefore)
          : it.openingBalance !== undefined
          ? Number(it.openingBalance)
          : Math.max(0, it.quantity - (Number(it.receivedQuantity) || 0));
      return sum + prev;
    }, 0);

    const totalReceived = filteredList.reduce((sum, it) => sum + (Number(it.receivedQuantity) || 0), 0);
    const totalLifetimeStock = totalPrevStock + totalReceived;
    const lowStockCount = filteredList.filter((it) => it.quantity <= it.minAlertQty).length;

    const periodLabel =
      itemMasterPeriod === "daily"
        ? `দৈনিক হিসাব (${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])})`
        : itemMasterPeriod === "range"
        ? `তারিখ পরিসীমা (${formatDateDDMMYYYY(itemMasterStartDate)} হতে ${formatDateDDMMYYYY(itemMasterEndDate)})`
        : itemMasterPeriod === "monthly"
        ? `মাসিক হিসাব (${itemMasterMonth})`
        : `বাৎসরিক হিসাব (${itemMasterYear} সাল)`;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা — ${dynamicInstitute.instituteNameBn}</title>
        <style>
          @page { size: A4 landscape; margin: 10mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', 'Nikosh', 'SolaimanLipi', sans-serif; color: #0f172a; margin: 0; padding: 6px; font-size: 9.5pt; }
          .header { text-align: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 6px; margin-bottom: 10px; }
          .header h1 { margin: 0; color: #0f172a; font-size: 18pt; font-weight: 900; }
          .header p { margin: 2px 0; font-size: 9.5pt; color: #334155; }
          .badge-wrap { text-align: center; margin: 8px 0 10px 0; }
          .badge { background: #0f766e; color: #fff; padding: 4px 18px; border-radius: 6px; font-weight: bold; font-size: 10.5pt; display: inline-block; }
          .meta-grid { display: flex; justify-content: space-between; border-bottom: 1px dashed #94a3b8; padding-bottom: 6px; margin-bottom: 10px; font-size: 9pt; }
          table { width: 100%; border-collapse: collapse; margin-top: 4px; }
          th, td { border: 1px solid #475569; padding: 5px 6px; text-align: left; font-size: 8.5pt; }
          th { background: #f0fdfa; font-weight: 900; color: #0f766e; text-align: center; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .badge-low { color: #b91c1c; font-weight: bold; background: #fee2e2; padding: 2px 6px; border-radius: 4px; font-size: 8pt; border: 1px solid #fca5a5; display: inline-block; white-space: nowrap; }
          .badge-ok { color: #15803d; font-weight: bold; background: #dcfce7; padding: 2px 6px; border-radius: 4px; font-size: 8pt; border: 1px solid #86efac; display: inline-block; white-space: nowrap; }
          .code-tag { color: #0f766e; font-family: monospace; font-weight: bold; font-size: 8pt; }
          .total-row { background: #ccfbf1; font-weight: 900; color: #0f172a; }
          .footer-signs { margin-top: 50px; display: flex; justify-content: space-between; text-align: center; font-size: 9pt; }
          .sign-line { border-top: 1.2px dashed #334155; width: 180px; padding-top: 4px; font-weight: bold; }
          .print-footer { text-align: center; margin-top: 25px; font-size: 8pt; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 4px;">
            ${dynamicInstitute.logoUrl ? `<img src="${dynamicInstitute.logoUrl}" alt="Logo" style="height: 56px; max-width: 75px; object-fit: contain;" />` : ""}
            <div>
              <h1 style="margin: 0; color: #0f172a; font-size: 18pt; font-weight: 900;">${dynamicInstitute.instituteNameBn}</h1>
              ${dynamicInstitute.instituteNameEn ? `<div style="font-size: 9pt; font-weight: bold; color: #475569; letter-spacing: 0.5px;">${dynamicInstitute.instituteNameEn}</div>` : ""}
            </div>
          </div>
          <p>${dynamicInstitute.address} | মোবাইল: ${dynamicInstitute.mobile} | ই-মেইল: ${dynamicInstitute.email}</p>
          <p style="font-weight: bold; color: #0f766e;">প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি শাখা — আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা</p>
        </div>

        <div class="badge-wrap">
          <span class="badge">আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা রেজিস্টার</span>
        </div>

        <div class="meta-grid">
          <div><strong>সময়কাল:</strong> ${periodLabel}</div>
          <div><strong>নির্বাচিত খাত:</strong> ${filterCat} (মোট: ${filteredList.length} টি পণ্য)</div>
          <div><strong>প্রিন্ট তারিখ ও সময়:</strong> ${reportDateTime}</div>
          <div><strong>মোট পূর্ববর্তী মজুদ:</strong> ${totalPrevStock} টি</div>
          <div><strong>মোট নতুন প্রাপ্তি:</strong> +${totalReceived} টি</div>
          <div><strong>সর্বমোট কিউমুলেটিভ স্টক:</strong> ${totalLifetimeStock} টি ${lowStockCount > 0 ? `(${lowStockCount} টি স্বল্প স্টকে)` : ""}</div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 70px;">তারিখ</th>
              <th style="width: 80px;">চালান নং</th>
              <th style="width: 85px;">রেজিষ্ট্রার ও পেজ</th>
              <th style="width: 105px;">সংগ্রহকারীর নাম</th>
              <th style="width: 90px;">পদবী</th>
              <th style="width: 70px;">পণ্যের কোড</th>
              <th>পণ্যের নাম ও বিবরণ</th>
              <th style="width: 75px;">পূর্ববর্তী মজুদ</th>
              <th style="width: 75px;">নতুন প্রাপ্তি</th>
              <th style="width: 80px;">মোট মজুদ</th>
              <th style="width: 55px;">একক</th>
              <th style="width: 85px;">স্ট্যাটাস</th>
            </tr>
          </thead>
          <tbody>
            ${filteredList
              .map((item) => {
                const isLow = item.quantity <= item.minAlertQty;
                const prev =
                  item.cumulativePurchasesBefore !== undefined
                    ? Number(item.cumulativePurchasesBefore)
                    : item.openingBalance !== undefined
                    ? Number(item.openingBalance)
                    : Math.max(0, item.quantity - (Number(item.receivedQuantity) || 0));
                const rec = Number(item.receivedQuantity) || 0;
                const total = prev + rec;

                return `
              <tr>
                <td class="text-center font-mono">${formatDateDDMMYYYY(item.lastUpdated)}</td>
                <td class="text-center"><span class="code-tag">${item.challanNo || "-"}</span></td>
                <td class="text-center">${item.registerPageNo || "-"}</td>
                <td><strong>${item.receiverName || "-"}</strong></td>
                <td>${item.receiverDesignation || "-"}</td>
                <td class="text-center font-mono" style="font-weight: bold; color: #0f766e;">${item.code}</td>
                <td>
                  <strong>${item.name}</strong><br/>
                  <span style="font-size: 8pt; color: #64748b;">খাত: ${item.category}</span>
                </td>
                <td class="text-center font-mono">${prev} ${item.unit}</td>
                <td class="text-center font-mono" style="color: #16a34a; font-weight: bold;">+${rec} ${item.unit}</td>
                <td class="text-center font-mono" style="font-weight: 900; color: #0f766e; font-size: 9.5pt;">${total} ${item.unit}</td>
                <td class="text-center">${item.unit}</td>
                <td class="text-center">
                  ${
                    isLow
                      ? '<span class="badge-low">স্বল্প স্টক</span>'
                      : '<span class="badge-ok">পর্যাপ্ত মজুদ</span>'
                  }
                </td>
              </tr>
            `;
              })
              .join("")}
            ${
              filteredList.length === 0
                ? `<tr><td colspan="12" class="text-center" style="padding: 20px;">কোনো মালামাল বা স্টক রেকর্ড পাওয়া যায়নি।</td></tr>`
                : ""
            }
            <tr class="total-row">
              <td colspan="7" class="text-right"><strong>সর্বমোট কিউমুলেটিভ হিসাব:</strong></td>
              <td class="text-center"><strong>${totalPrevStock} টি</strong></td>
              <td class="text-center" style="color: #16a34a;"><strong>+${totalReceived} টি</strong></td>
              <td class="text-center" style="color: #0f766e;"><strong>${totalLifetimeStock} টি</strong></td>
              <td colspan="2" class="text-center"><strong>${filteredList.length} ভ্যারিয়েন্ট</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="footer-signs">
          <div class="sign-line">যাচাইকারী স্টোর অফিসার</div>
          <div class="sign-line">অডিট কর্মকর্তা</div>
          <div class="sign-line">সহকারী পরিচালক</div>
          <div class="sign-line">অধ্যক্ষ / সভাপতি</div>
        </div>

        <div class="print-footer">
          এই আইটেম মাস্টার ও ইনভেনটরি তালিকাটি ${dynamicInstitute.instituteNameBn} সেন্ট্রাল স্টোর ম্যানেজমেন্ট সিস্টেম থেকে সরাসরি মুদ্রিত।
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.open();
      printWin.document.write(htmlContent);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => {
        try {
          printWin.print();
        } catch (e) {
          console.error(e);
        }
      }, 500);
    } else {
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();
        iframe.contentWindow?.focus();
        setTimeout(() => {
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    }
  };

  // বিভাগীয় ডেলিভারি ফিল্টারকৃত তালিকা (বিভাগ, সার্চ এবং পর্যায়ক্রমিক ফিল্টার)
  const filteredDeliveryRecords = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];

    return deliveryRecords.filter((rec) => {
      // ১. বিভাগ ফিল্টার
      const matchDept =
        deliveryDeptFilter === "সকল বিভাগ" || rec.department === deliveryDeptFilter;

      // ২. সার্চ কুয়েরি ফিল্টার
      const q = deliverySearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        rec.itemName.toLowerCase().includes(q) ||
        rec.itemCode.toLowerCase().includes(q) ||
        rec.department.toLowerCase().includes(q) ||
        rec.receiverName.toLowerCase().includes(q) ||
        (rec.challanNo && rec.challanNo.toLowerCase().includes(q)) ||
        (rec.registerPageNo && rec.registerPageNo.toLowerCase().includes(q)) ||
        (rec.requisitionNo && rec.requisitionNo.toLowerCase().includes(q)) ||
        rec.category.toLowerCase().includes(q);

      // ৩. পর্যায়ক্রমিক পিরিয়ড ফিল্টার (Capture 17)
      let matchPeriod = true;
      if (analyticsPeriod === "daily") {
        matchPeriod = rec.deliveryDate === todayStr;
      } else if (analyticsPeriod === "range") {
        matchPeriod = rec.deliveryDate >= analyticsStartDate && rec.deliveryDate <= analyticsEndDate;
      } else if (analyticsPeriod === "monthly") {
        matchPeriod = rec.deliveryDate.startsWith(analyticsMonth);
      } else if (analyticsPeriod === "yearly") {
        matchPeriod = rec.deliveryDate.startsWith(analyticsYear);
      }

      return matchDept && matchSearch && matchPeriod;
    });
  }, [
    deliveryRecords,
    deliveryDeptFilter,
    deliverySearch,
    analyticsPeriod,
    analyticsStartDate,
    analyticsEndDate,
    analyticsMonth,
    analyticsYear
  ]);

  // ফিল্টারের জন্য অনন্য বিভাগসমূহ
  const uniqueDepartments = useMemo(() => {
    const set = new Set<string>();
    deliveryRecords.forEach((r) => {
      if (r.department) set.add(r.department);
    });
    return Array.from(set);
  }, [deliveryRecords]);

  // মাস্টার ইনভেনটরি থেকে পণ্য নির্বাচন তালিকা (Auto-populate directly from Item Master inventoryList & live store)
  const masterInventoryProducts = useMemo(() => {
    const map = new Map<string, { code: string; name: string }>();

    // ১. লাইভ আইটেম মাস্টার (bimdt_store_inventory) থেকে সমস্ত সক্রিয় পণ্য লোড
    inventoryList.forEach((it) => {
      if (it.code) {
        map.set(it.code.trim(), { code: it.code.trim(), name: it.name.trim() });
      }
    });

    // ২. ডেলিভারি রেকর্ডে যদি কোনো পূর্ববর্তী পণ্য থাকে তাও অন্তর্ভুক্ত করা
    deliveryRecords.forEach((r) => {
      if (r.itemCode && !map.has(r.itemCode.trim())) {
        map.set(r.itemCode.trim(), { code: r.itemCode.trim(), name: r.itemName.trim() });
      }
    });

    return Array.from(map.values());
  }, [inventoryList, deliveryRecords]);

  // পর্যায়ক্রমিক ও পণ্যভিত্তিক বিতরণ পরিসংখ্যান হিসাব (Item-wise Periodic Aggregation Metrics)
  const analyticsMetrics = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];

    const recordsInPeriod = deliveryRecords.filter((rec) => {
      // ১. আইটেম ফিল্টার: নির্বাচিত আইটেম কোড অথবা নামের সাথে মিল
      if (analyticsItemCode !== "ALL") {
        const selectedMaster = masterInventoryProducts.find(
          (it) => it.code.trim().toUpperCase() === analyticsItemCode.trim().toUpperCase()
        );
        const matchCode =
          rec.itemCode.trim().toUpperCase() === analyticsItemCode.trim().toUpperCase();
        const matchName = selectedMaster
          ? rec.itemName.trim().toLowerCase() === selectedMaster.name.trim().toLowerCase()
          : false;

        if (!matchCode && !matchName) {
          return false;
        }
      }

      // ২. সময় ভিত্তিক ফিল্টার
      if (analyticsPeriod === "daily") {
        return rec.deliveryDate === todayStr;
      }
      if (analyticsPeriod === "range") {
        return rec.deliveryDate >= analyticsStartDate && rec.deliveryDate <= analyticsEndDate;
      }
      if (analyticsPeriod === "monthly") {
        return rec.deliveryDate.startsWith(analyticsMonth);
      }
      if (analyticsPeriod === "yearly") {
        return rec.deliveryDate.startsWith(analyticsYear);
      }
      return true;
    });

    const totalChallanCount = recordsInPeriod.length;
    const totalDeliveredQty = recordsInPeriod.reduce((sum, r) => sum + r.quantity, 0);

    // ইউনিট নির্ধারণ (একক আইটেম হলে তার একক, একাধিক হলে 'পিস/সেট')
    const selectedMasterItem = inventoryList.find(
      (it) => it.code.trim().toUpperCase() === analyticsItemCode.trim().toUpperCase()
    );
    const primaryUnit =
      analyticsItemCode !== "ALL"
        ? selectedMasterItem?.unit || recordsInPeriod[0]?.unit || "পিস"
        : recordsInPeriod.length > 0
        ? recordsInPeriod[0].unit
        : "টি";

    // শীর্ষ প্রাপক বিভাগ হিসাব
    const deptCountMap: Record<string, number> = {};
    recordsInPeriod.forEach((r) => {
      deptCountMap[r.department] = (deptCountMap[r.department] || 0) + r.quantity;
    });

    let topDept = "প্রযোজ্য নয়";
    let maxDeptQty = 0;
    Object.entries(deptCountMap).forEach(([dept, qty]) => {
      if (qty > maxDeptQty) {
        maxDeptQty = qty;
        topDept = dept;
      }
    });

    return {
      filteredRecords: recordsInPeriod,
      totalChallans: totalChallanCount,
      totalQty: totalDeliveredQty,
      unit: primaryUnit,
      topDepartment: topDept,
      topDeptQty: maxDeptQty
    };
  }, [
    deliveryRecords,
    analyticsItemCode,
    analyticsPeriod,
    analyticsStartDate,
    analyticsEndDate,
    analyticsMonth,
    analyticsYear
  ]);

  // সরাসরি ক্লায়েন্ট-সাইড পিডিএফ ডাউনলোড (বিভাগীয় ডেলিভারি রেজিস্টার)
  const handleDownloadDeliveryPDF = async () => {
    try {
      setIsExportingDeliveryPdf(true);
      showNotify("বিভাগীয় ডেলিভারি রেজিস্টারের সরাসরি পিডিএফ প্রস্তুত হচ্ছে...");

      const pdfBlob = await generateDepartmentDeliveryPdfBlob({
        records: filteredDeliveryRecords.map((r) => ({
          id: r.id,
          itemCode: r.itemCode,
          itemName: r.itemName,
          category: r.category,
          department: r.department,
          receiverName: r.receiverName,
          receiverDesignation: r.receiverDesignation,
          quantity: r.quantity,
          unit: r.unit,
          deliveryDate: formatDateDDMMYYYY(r.deliveryDate),
          challanNo: r.challanNo,
          registerPageNo: r.registerPageNo,
          deliveredBy: r.deliveredBy,
          distributorDesignation: r.distributorDesignation,
          requisitionNo: r.requisitionNo,
          remarks: r.remarks || r.purpose,
          status: r.status
        })),
        instituteConfig: {
          nameBangla: dynamicInstitute.instituteNameBn,
          nameEnglish: dynamicInstitute.instituteNameEn,
          logoUrl: dynamicInstitute.logoUrl,
          address: dynamicInstitute.address,
          mobile: dynamicInstitute.mobile,
          email: dynamicInstitute.email
        },
        filterDepartment: deliveryDeptFilter
      });

      const filePrefix = dynamicInstitute.instituteNameEn ? dynamicInstitute.instituteNameEn.replace(/\s+/g, "_") : "BIMDT";
      downloadPdfBlob(pdfBlob, `${filePrefix}_Departmental_Delivery_Report.pdf`);
      showNotify("বিভাগীয় ডেলিভারি রেজিস্টার সরাসরি ডাউনলোড সম্পন্ন হয়েছে!");
    } catch (err) {
      console.error("Delivery register PDF download error:", err);
      alert("পিডিএফ ডাউনলোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsExportingDeliveryPdf(false);
    }
  };

  // বিভাগীয় ডেলিভারি রেজিস্টার প্রিন্ট (লে-আউট সহ)
  const handlePrintDeliveryRegister = () => {
    const reportDateTime = new Date().toLocaleString("bn-BD", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const totalDeliveredQty = filteredDeliveryRecords.reduce((sum, r) => sum + r.quantity, 0);

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>বিভাগীয় মালামাল ডেলিভারি ও রিকুইজিশন বিতরণ রেজিস্টার — ${dynamicInstitute.instituteNameBn}</title>
        <style>
          @page { size: A4 landscape; margin: 10mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', 'Nikosh', 'SolaimanLipi', sans-serif; color: #0f172a; margin: 0; padding: 6px; font-size: 9.5pt; }
          .header { text-align: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 6px; margin-bottom: 10px; }
          .header h1 { margin: 0; color: #0f172a; font-size: 18pt; font-weight: 900; }
          .header p { margin: 2px 0; font-size: 9.5pt; color: #334155; }
          .badge-wrap { text-align: center; margin: 8px 0 10px 0; }
          .badge { background: #0f766e; color: #fff; padding: 4px 18px; border-radius: 6px; font-weight: bold; font-size: 10.5pt; display: inline-block; }
          .meta-grid { display: flex; justify-content: space-between; border-bottom: 1px dashed #94a3b8; padding-bottom: 6px; margin-bottom: 10px; font-size: 9pt; }
          table { width: 100%; border-collapse: collapse; margin-top: 4px; }
          th, td { border: 1px solid #475569; padding: 5px 6px; text-align: left; font-size: 8.5pt; }
          th { background: #f1f5f9; font-weight: 900; color: #0f172a; text-align: center; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .code-tag { color: #4338ca; font-family: monospace; font-weight: bold; font-size: 8pt; }
          .challan-tag { color: #0f766e; font-weight: bold; font-family: monospace; }
          .total-row { background: #f8fafc; font-weight: 900; }
          .footer-signs { margin-top: 50px; display: flex; justify-content: space-between; text-align: center; font-size: 9pt; }
          .sign-line { border-top: 1.2px dashed #334155; width: 180px; padding-top: 4px; font-weight: bold; }
          .print-footer { text-align: center; margin-top: 25px; font-size: 8pt; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 4px;">
            ${dynamicInstitute.logoUrl ? `<img src="${dynamicInstitute.logoUrl}" alt="Logo" style="height: 56px; max-width: 75px; object-fit: contain;" />` : ""}
            <div>
              <h1 style="margin: 0; color: #0f172a; font-size: 18pt; font-weight: 900;">${dynamicInstitute.instituteNameBn}</h1>
              ${dynamicInstitute.instituteNameEn ? `<div style="font-size: 9pt; font-weight: bold; color: #475569; letter-spacing: 0.5px;">${dynamicInstitute.instituteNameEn}</div>` : ""}
            </div>
          </div>
          <p>${dynamicInstitute.address} | মোবাইল: ${dynamicInstitute.mobile} | ই-মেইল: ${dynamicInstitute.email}</p>
          <p style="font-weight: bold; color: #0f766e;">প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি শাখা</p>
        </div>

        <div class="badge-wrap">
          <span class="badge">বিভাগীয় মালামাল ডেলিভারি ও রিকুইজিশন বিতরণ রেজিস্টার</span>
        </div>

        <div class="meta-grid">
          <div><strong>প্রিন্ট তারিখ ও সময়:</strong> ${reportDateTime}</div>
          <div><strong>ফিল্টারকৃত বিভাগ:</strong> ${deliveryDeptFilter}</div>
          <div><strong>সময়কাল:</strong> ${
            analyticsPeriod === "daily"
              ? `দৈনিক (${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])})`
              : analyticsPeriod === "range"
              ? `${formatDateDDMMYYYY(analyticsStartDate)} হতে ${formatDateDDMMYYYY(analyticsEndDate)}`
              : analyticsPeriod === "monthly"
              ? `মাসিক (${analyticsMonth})`
              : analyticsPeriod === "yearly"
              ? `বাৎসরিক (${analyticsYear} সাল)`
              : "সকল সময়কাল"
          }</div>
          <div><strong>মোট চালান রেকর্ড:</strong> ${filteredDeliveryRecords.length} টি</div>
          <div><strong>মোট বিতরণকৃত মালামাল:</strong> ${totalDeliveredQty} টি</div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 28px;">ক্র.</th>
              <th style="width: 75px;">ডেলিভারি তারিখ</th>
              <th style="width: 95px;">ডেলিভারি চালান ও রেজি নং</th>
              <th style="width: 95px;">রেজিস্ট্রার বুক ও পেজ</th>
              <th>মালামালের নাম ও কোড</th>
              <th>খাত / ক্যাটাগরি</th>
              <th>বিতরণকৃত বিভাগ</th>
              <th style="width: 65px;">পরিমাণ ও একক</th>
              <th>গ্রহীতার নাম ও পদবী</th>
              <th>বিতরনকারীর নাম ও পদবী</th>
              <th style="width: 95px;">স্ট্যাটাস / রেফারেন্স</th>
            </tr>
          </thead>
          <tbody>
            ${filteredDeliveryRecords
              .map(
                (rec, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td class="text-center font-mono font-bold">${formatDateDDMMYYYY(rec.deliveryDate)}</td>
                <td>
                  <div class="challan-tag">${rec.challanNo || rec.id}</div>
                  <div style="font-size: 7.5pt; color: #64748b;">আইডি: ${rec.id}</div>
                </td>
                <td>${rec.registerPageNo || "ডেলিভারি খাতা-১"}</td>
                <td>
                  <strong>${rec.itemName}</strong><br/>
                  <span class="code-tag">কোড: ${rec.itemCode}</span>
                </td>
                <td>${rec.category}</td>
                <td>${rec.department}</td>
                <td class="text-center"><strong>${rec.quantity} ${rec.unit}</strong></td>
                <td>
                  <strong>${rec.receiverName}</strong><br/>
                  <span style="font-size: 7.5pt; color: #64748b;">${rec.receiverDesignation || "কর্মকর্তা"}</span>
                </td>
                <td>
                  <strong>${rec.deliveredBy}</strong><br/>
                  <span style="font-size: 7.5pt; color: #64748b;">${rec.distributorDesignation || "স্টোর কিপার"}</span>
                </td>
                <td class="text-center">
                  <div style="color: #047857; font-weight: bold;">${rec.status}</div>
                  ${rec.requisitionNo ? `<div style="font-size: 7.5pt; color: #475569;">রেফ: ${rec.requisitionNo}</div>` : ""}
                </td>
              </tr>
            `
              )
              .join("")}
            ${
              filteredDeliveryRecords.length === 0
                ? `<tr><td colspan="11" class="text-center" style="padding: 20px;">কোনো বিভাগীয় ডেলিভারি রেকর্ড পাওয়া যায়নি।</td></tr>`
                : ""
            }
            <tr class="total-row">
              <td colspan="7" class="text-right"><strong>সর্বমোট বিতরণ সংখ্যা:</strong></td>
              <td class="text-center"><strong>${totalDeliveredQty}</strong></td>
              <td colspan="3"></td>
            </tr>
          </tbody>
        </table>

        <div class="footer-signs">
          <div class="sign-line">গ্রহীতার স্বাক্ষর</div>
          <div class="sign-line">বিতরনকারী / স্টোর কিপার</div>
          <div class="sign-line">হিসাব কর্মকর্তা</div>
          <div class="sign-line">অধ্যক্ষ / পরিচালক</div>
        </div>

        <div class="print-footer">
          এই রেজিস্টার কপিটি ${dynamicInstitute.instituteNameBn} স্টোর ম্যানেজমেন্ট সিস্টেম থেকে সরাসরি মুদ্রিত।
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    // ডেডিকেটেড প্রিন্টেবল HTML উইন্ডো তৈরি (Dedicated Printable HTML Window)
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.open();
      printWin.document.write(htmlContent);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => {
        try {
          printWin.print();
        } catch (e) {
          console.error(e);
        }
      }, 500);
    } else {
      // ব্রাউজার পপআপ ব্লক থাকলে বিকল্প আইফ্রেম ব্যবহার
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();
        iframe.contentWindow?.focus();
        setTimeout(() => {
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    }
  };

  // ফিল্টারকৃত নষ্ট ও ফেরত রেকর্ড (Capture 02 Reactive Filtering)
  const filteredDamagedRecords = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];

    return damagedRecords.filter((rec) => {
      // ১. সার্চ কুয়েরি ফিল্টার
      const q = damagedSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        rec.itemName.toLowerCase().includes(q) ||
        rec.itemCode.toLowerCase().includes(q) ||
        rec.department.toLowerCase().includes(q) ||
        rec.reportedBy.toLowerCase().includes(q) ||
        rec.id.toLowerCase().includes(q) ||
        rec.reason.toLowerCase().includes(q) ||
        (rec.actionTaken && rec.actionTaken.toLowerCase().includes(q)) ||
        rec.type.toLowerCase().includes(q);

      // ২. ধরণ ফিল্টার
      const matchType =
        damagedTypeFilter === "সকল ধরণ" || rec.type === damagedTypeFilter;

      // ৩. পর্যায়ক্রমিক পিরিয়ড ফিল্টার
      let matchPeriod = true;
      if (damagedAnalyticsPeriod === "daily") {
        matchPeriod = rec.date === todayStr;
      } else if (damagedAnalyticsPeriod === "range") {
        matchPeriod = rec.date >= damagedStartDate && rec.date <= damagedEndDate;
      } else if (damagedAnalyticsPeriod === "monthly") {
        matchPeriod = rec.date.startsWith(damagedMonth);
      } else if (damagedAnalyticsPeriod === "yearly") {
        matchPeriod = rec.date.startsWith(damagedYear);
      }

      return matchSearch && matchType && matchPeriod;
    });
  }, [
    damagedRecords,
    damagedSearch,
    damagedTypeFilter,
    damagedAnalyticsPeriod,
    damagedStartDate,
    damagedEndDate,
    damagedMonth,
    damagedYear
  ]);

  // নষ্ট ও ফেরত পর্যায়ক্রমিক সামারি অ্যানালিটিক্স মেট্রিক্স (3 Summary Cards)
  const damagedSummaryMetrics = useMemo(() => {
    const totalLogs = filteredDamagedRecords.length;
    const damagedQty = filteredDamagedRecords
      .filter((r) => r.type.includes("নষ্ট") || r.type.includes("অকেজো"))
      .reduce((sum, r) => sum + r.quantity, 0);
    const returnedRepairedQty = filteredDamagedRecords
      .filter((r) => !r.type.includes("নষ্ট") && !r.type.includes("অকেজো"))
      .reduce((sum, r) => sum + r.quantity, 0);

    return {
      totalLogs,
      damagedQty,
      returnedRepairedQty
    };
  }, [filteredDamagedRecords]);

  // নষ্ট ও ফেরত মালামালের সরাসরি অফলাইন পিডিএফ ডাউনলোড
  const handleDownloadDamagedPDF = async () => {
    try {
      setIsExportingDamagedPdf(true);
      showNotify("নষ্ট ও ফেরত মালামালের স্থায়ী লগ রেজিস্টারের সরাসরি পিডিএফ প্রস্তুত হচ্ছে...");

      const periodLabel =
        damagedAnalyticsPeriod === "daily"
          ? `দৈনিক (${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])})`
          : damagedAnalyticsPeriod === "range"
          ? `${formatDateDDMMYYYY(damagedStartDate)} হতে ${formatDateDDMMYYYY(damagedEndDate)}`
          : damagedAnalyticsPeriod === "monthly"
          ? `মাসিক (${damagedMonth})`
          : damagedAnalyticsPeriod === "yearly"
          ? `বাৎসরিক (${damagedYear} সাল)`
          : "সকল সময়কাল";

      const pdfBlob = await generateDamagedReturnPdfBlob({
        records: filteredDamagedRecords.map((r) => ({
          id: r.id,
          date: formatDateDDMMYYYY(r.date),
          reportedBy: r.reportedBy,
          itemCode: r.itemCode,
          itemName: r.itemName,
          department: r.department,
          type: r.type,
          quantity: r.quantity,
          unit: r.unit,
          reason: r.reason,
          actionTaken: r.actionTaken || r.condition
        })),
        instituteConfig: {
          nameBangla: dynamicInstitute.instituteNameBn,
          nameEnglish: dynamicInstitute.instituteNameEn,
          logoUrl: dynamicInstitute.logoUrl,
          address: dynamicInstitute.address,
          mobile: dynamicInstitute.mobile,
          email: dynamicInstitute.email
        },
        filterPeriod: periodLabel
      });

      const filePrefix = dynamicInstitute.instituteNameEn ? dynamicInstitute.instituteNameEn.replace(/\s+/g, "_") : "BIMDT";
      downloadPdfBlob(pdfBlob, `${filePrefix}_Damaged_Returned_Goods_Register.pdf`);
      showNotify("নষ্ট ও ফেরত মালামালের রেজিস্টার সরাসরি ডাউনলোড সম্পন্ন হয়েছে!");
    } catch (err) {
      console.error("Damaged register PDF download error:", err);
      alert("পিডিএফ ডাউনলোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsExportingDamagedPdf(false);
    }
  };

  // নষ্ট ও ফেরত মালামালের রেজিস্টার প্রিন্ট (লে-আউট সহ)
  const handlePrintDamagedRegister = () => {
    const reportDateTime = new Date().toLocaleString("bn-BD", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const totalQty = filteredDamagedRecords.reduce((sum, r) => sum + r.quantity, 0);

    const periodLabel =
      damagedAnalyticsPeriod === "daily"
        ? `দৈনিক (${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])})`
        : damagedAnalyticsPeriod === "range"
        ? `${formatDateDDMMYYYY(damagedStartDate)} হতে ${formatDateDDMMYYYY(damagedEndDate)}`
        : damagedAnalyticsPeriod === "monthly"
        ? `মাসিক (${damagedMonth})`
        : damagedAnalyticsPeriod === "yearly"
        ? `বাৎসরিক (${damagedYear} সাল)`
        : "সকল সময়কাল";

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>নষ্ট ও ফেরত মালামালের স্থায়ী লগ রেজিস্টার — ${dynamicInstitute.instituteNameBn}</title>
        <style>
          @page { size: A4 landscape; margin: 10mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', 'Nikosh', 'SolaimanLipi', sans-serif; color: #0f172a; margin: 0; padding: 6px; font-size: 9.5pt; }
          .header { text-align: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 6px; margin-bottom: 10px; }
          .header h1 { margin: 0; color: #0f172a; font-size: 18pt; font-weight: 900; }
          .header p { margin: 2px 0; font-size: 9.5pt; color: #334155; }
          .badge-wrap { text-align: center; margin: 8px 0 10px 0; }
          .badge { background: #be123c; color: #fff; padding: 4px 18px; border-radius: 6px; font-weight: bold; font-size: 10.5pt; display: inline-block; }
          .meta-grid { display: flex; justify-content: space-between; border-bottom: 1px dashed #94a3b8; padding-bottom: 6px; margin-bottom: 10px; font-size: 9pt; }
          table { width: 100%; border-collapse: collapse; margin-top: 4px; }
          th, td { border: 1px solid #475569; padding: 5px 6px; text-align: left; font-size: 8.5pt; }
          th { background: #ffe4e6; font-weight: 900; color: #881337; text-align: center; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .code-tag { color: #4338ca; font-family: monospace; font-weight: bold; font-size: 8pt; }
          .id-tag { color: #be123c; font-weight: bold; font-family: monospace; }
          .total-row { background: #fff1f2; font-weight: 900; }
          .footer-signs { margin-top: 50px; display: flex; justify-content: space-between; text-align: center; font-size: 9pt; }
          .sign-line { border-top: 1.2px dashed #334155; width: 180px; padding-top: 4px; font-weight: bold; }
          .print-footer { text-align: center; margin-top: 25px; font-size: 8pt; color: #64748b; }
          .type-tag { padding: 2px 6px; border-radius: 4px; font-size: 8pt; font-weight: bold; display: inline-block; }
          .type-damaged { background: #ffe4e6; color: #9f1239; border: 1px solid #fda4af; }
          .type-repair { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
          .type-return { background: #d1fae5; color: #065f46; border: 1px solid #a7f3d0; }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 4px;">
            ${dynamicInstitute.logoUrl ? `<img src="${dynamicInstitute.logoUrl}" alt="Logo" style="height: 56px; max-width: 75px; object-fit: contain;" />` : ""}
            <div>
              <h1 style="margin: 0; color: #0f172a; font-size: 18pt; font-weight: 900;">${dynamicInstitute.instituteNameBn}</h1>
              ${dynamicInstitute.instituteNameEn ? `<div style="font-size: 9pt; font-weight: bold; color: #475569; letter-spacing: 0.5px;">${dynamicInstitute.instituteNameEn}</div>` : ""}
            </div>
          </div>
          <p>${dynamicInstitute.address} | মোবাইল: ${dynamicInstitute.mobile} | ই-মেইল: ${dynamicInstitute.email}</p>
          <p style="font-weight: bold; color: #be123c;">প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি শাখা — নষ্ট ও ফেরত মালামাল রেজিস্টার</p>
        </div>

        <div class="badge-wrap">
          <span class="badge">নষ্ট ও ফেরত মালামালের স্থায়ী লগ রেজিস্টার</span>
        </div>

        <div class="meta-grid">
          <div><strong>প্রিন্ট তারিখ ও সময়:</strong> ${reportDateTime}</div>
          <div><strong>সময়কাল / ফিল্টার:</strong> ${periodLabel}</div>
          <div><strong>মোট লগ চালান:</strong> ${filteredDamagedRecords.length} টি</div>
          <div><strong>নষ্ট ও অকেজো:</strong> ${damagedSummaryMetrics.damagedQty} টি</div>
          <div><strong>ফেরত ও মেরামতযোগ্য:</strong> ${damagedSummaryMetrics.returnedRepairedQty} টি</div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 30px;">ক্র.</th>
              <th style="width: 75px;">তারিখ</th>
              <th style="width: 140px;">রিপোর্টকারী / প্রদানকারীর নাম ও পদবী</th>
              <th style="width: 100px;">লগ রেজিস্টার আইডি</th>
              <th>মালামালের নাম ও কোড</th>
              <th style="width: 130px;">উৎপত্তিস্থল / বিভাগ</th>
              <th style="width: 110px;">লগিং ধরণ</th>
              <th style="width: 70px;">পরিমাণ ও একক</th>
              <th>কারণ / মন্তব্য</th>
              <th style="width: 120px;">স্ট্যাটাস / অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            ${filteredDamagedRecords
              .map(
                (rec, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td class="text-center font-mono font-bold">${formatDateDDMMYYYY(rec.date)}</td>
                <td><strong>${rec.reportedBy}</strong></td>
                <td><span class="id-tag">${rec.id}</span></td>
                <td>
                  <strong>${rec.itemName}</strong><br/>
                  <span class="code-tag">কোড: ${rec.itemCode}</span>
                </td>
                <td>${rec.department}</td>
                <td class="text-center">
                  <span class="type-tag ${
                    rec.type.includes("নষ্ট") || rec.type.includes("অকেজো")
                      ? "type-damaged"
                      : rec.type.includes("মেরামত")
                      ? "type-repair"
                      : "type-return"
                  }">${rec.type}</span>
                </td>
                <td class="text-center"><strong>${rec.quantity} ${rec.unit}</strong></td>
                <td>${rec.reason || "—"}</td>
                <td class="text-center">
                  <span style="color: #047857; font-weight: bold;">${rec.actionTaken || rec.condition || "লগ এন্ট্রি সম্পন্ন"}</span>
                </td>
              </tr>
            `
              )
              .join("")}
            ${
              filteredDamagedRecords.length === 0
                ? `<tr><td colspan="10" class="text-center" style="padding: 20px;">কোনো নষ্ট বা ফেরত মালের রেকর্ড পাওয়া যায়নি।</td></tr>`
                : ""
            }
            <tr class="total-row">
              <td colspan="7" class="text-right"><strong>মোট নষ্ট ও ফেরত মালামাল সংখ্যা:</strong></td>
              <td class="text-center"><strong>${totalQty}</strong></td>
              <td colspan="2"></td>
            </tr>
          </tbody>
        </table>

        <div class="footer-signs">
          <div class="sign-line">রিপোর্টকারী / প্রদানকারী</div>
          <div class="sign-line">স্টোর ইনচার্জ / কিপার</div>
          <div class="sign-line">হিসাব কর্মকর্তা</div>
          <div class="sign-line">অধ্যক্ষ / পরিচালক</div>
        </div>

        <div class="print-footer">
          এই রেজিস্টার কপিটি ${dynamicInstitute.instituteNameBn} স্টোর ম্যানেজমেন্ট সিস্টেম থেকে সরাসরি মুদ্রিত।
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.open();
      printWin.document.write(htmlContent);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => {
        try {
          printWin.print();
        } catch (e) {
          console.error(e);
        }
      }, 500);
    } else {
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();
        iframe.contentWindow?.focus();
        setTimeout(() => {
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    }
  };

  return (
    <div className="space-y-6 text-xs text-slate-800 font-sans">
      {/* নোটিফিকেশন অ্যালার্ট */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* শীর্ষ হেডার ও সামারি কার্ডস */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Boxes className="text-indigo-600" size={22} /> প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি ম্যানেজমেন্ট
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            ফার্নিচার, প্র্যাকটিক্যাল ল্যাব সামগ্রী, স্টেশনারী ও ইলেকট্রিক মালামালের স্বয়ংক্রিয় হিসাব
          </p>
        </div>

        {/* অ্যাকশন বাটনসমূহ */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Dedicated Folder button: [📁 ট্র্যাশ ফোল্ডার (রিস্টোর বিন)] (Capture 27_4) */}
          <ModuleTrashButton
            moduleKey="store_inventory"
            onClick={() => setIsTrashOpen(true)}
          />

          {/* নতুন খাত তৈরির বাটন */}
          <button
            type="button"
            onClick={() => setShowAddCatModal(true)}
            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-3.5 py-2 rounded-xl border border-indigo-200 flex items-center gap-1.5 transition cursor-pointer"
          >
            <FolderPlus size={15} /> + নতুন খাত তৈরি
          </button>
        </div>
      </div>

      {/* শীর্ষ সাব-ন্যাভিগেশন ট্যাব বার (CAPTURE 04_3 SUB-TABS) */}
      <div className="bg-white dark:bg-slate-900 p-2 sm:p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          {/* Tab 1: আইটেম মাস্টার (Item Master) */}
          <button
            type="button"
            onClick={() => setActiveSubTab("item_master")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "item_master"
                ? "bg-teal-800 text-white shadow-md font-black"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 font-bold"
            }`}
          >
            <Boxes className="w-4 h-4 shrink-0" />
            <span>আইটেম মাস্টার</span>
            {lowStockItems.length > 0 && (
              <span
                className={`ml-1 px-2 py-0.5 rounded-full text-[11px] font-black tracking-tight ${
                  activeSubTab === "item_master"
                    ? "bg-rose-500 text-white"
                    : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                }`}
              >
                {lowStockItems.length} কম
              </span>
            )}
          </button>

          {/* Tab 2: বিভাগীয় ডেলিভারি (Departmental Delivery / Requisition Distribution) */}
          <button
            type="button"
            onClick={() => setActiveSubTab("department_delivery")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "department_delivery"
                ? "bg-teal-800 text-white shadow-md font-black"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 font-bold"
            }`}
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span>বিভাগীয় ডেলিভারি</span>
            <span
              className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                activeSubTab === "department_delivery"
                  ? "bg-teal-900/60 text-teal-100"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              {deliveryRecords.length}
            </span>
          </button>

          {/* Tab 3: নষ্ট ও ফেরত মাল (Damaged & Returned Goods / Wastage Log) */}
          <button
            type="button"
            onClick={() => setActiveSubTab("damaged_returned")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "damaged_returned"
                ? "bg-teal-800 text-white shadow-md font-black"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 font-bold"
            }`}
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>নষ্ট ও ফেরত মাল</span>
            <span
              className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                activeSubTab === "damaged_returned"
                  ? "bg-teal-900/60 text-teal-100"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              {damagedRecords.length}
            </span>
          </button>

          {/* Tab 4: অডিট রিপোর্ট (Audit Report & Physical Stock Verification) */}
          <button
            type="button"
            onClick={() => setActiveSubTab("audit_report")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "audit_report"
                ? "bg-teal-800 text-white shadow-md font-black"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 font-bold"
            }`}
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" />
            <span>অডিট রিপোর্ট</span>
          </button>
        </div>
      </div>

      {/* স্ট্যাটাস সামারি ৩টি কার্ড */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 p-4 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-[11px] font-bold text-blue-800 dark:text-blue-300 uppercase">মোট স্টোর আইটেম সংখ্যা</span>
            <h3 className="text-xl font-black text-blue-900 dark:text-blue-100 font-mono mt-0.5">{totalStockCount.toLocaleString()} টি</h3>
            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">নিবন্ধিত ভ্যারিয়েন্ট: {inventoryList.length} টি</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
            <Boxes size={20} />
          </div>
        </div>

        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-4 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase">মোট সম্পদের মূল্য (আনুমানিক)</span>
            <h3 className="text-xl font-black text-emerald-900 dark:text-emerald-100 font-mono mt-0.5">৳{totalStockValue.toLocaleString()}</h3>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">বর্তমান স্টকের মোট অর্থমূল্য</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
            ৳
          </div>
        </div>

        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 p-4 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-[11px] font-bold text-rose-800 dark:text-rose-300 uppercase">স্বল্প স্টক সতর্কতা (Low Stock)</span>
            <h3 className="text-xl font-black text-rose-900 dark:text-rose-100 font-mono mt-0.5">{lowStockItems.length} টি পণ্য</h3>
            <span className="text-[10px] text-rose-600 dark:text-rose-400 font-medium">পুনরায় ক্রয় বা সংগ্রহ প্রয়োজন</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold">
            <AlertTriangle size={20} />
          </div>
        </div>
      </div>

      {/* =========================================================================
          TAB 1: আইটেম মাস্টার (ITEM MASTER - BATCH ENTRY & MASTER LIST)
      ========================================================================= */}
      {activeSubTab === "item_master" && (
        <div className="space-y-6">
          {/* নতুন মালামাল এন্ট্রি ফরম (ডায়নামিক মাল্টি-রো সংযোজন সুবিধাসহ) */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 rounded-lg">
                  <PackagePlus size={16} />
                </span>
                <h3 className="text-sm font-black text-slate-950 dark:text-slate-100">
                  নতুন মালামাল / স্টক এন্ট্রি ফরম (একসাথে একাধিক আইটেম)
                </h3>
              </div>

              <button
                type="button"
                onClick={handleAddRow}
                className="bg-emerald-50 dark:bg-emerald-950 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 font-bold px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-800 flex items-center gap-1 transition cursor-pointer text-xs"
              >
                <Plus size={14} /> + আরও আইটেমের ঘর যোগ করুন
              </button>
            </div>

            <form onSubmit={handleSaveBatchInventory} className="space-y-4">
              {/* Upper Section (চালান ও সংগ্রহ সংক্রান্ত তথ্য) */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700/80">
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200/80 dark:border-slate-700/60">
                  <FileText size={15} className="text-teal-700 dark:text-teal-400" />
                  <span className="text-xs font-black text-slate-950 dark:text-slate-200 uppercase tracking-wider">
                    চালান ও সংগ্রহ সংক্রান্ত তথ্য
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                  {/* ১. তারিখ */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      তারিখ <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={challanMeta.date}
                      onChange={(e) => setChallanMeta({ ...challanMeta, date: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40 cursor-pointer"
                    />
                  </div>

                  {/* ২. চালান নং */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      চালান নং
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: CH-2026/045"
                      value={challanMeta.challanNo}
                      onChange={(e) => setChallanMeta({ ...challanMeta, challanNo: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                    />
                  </div>

                  {/* ৩. রেজিষ্ট্রার ও পেজ নং */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      রেজিষ্ট্রার ও পেজ নং
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: খাতা নং ০৩, পৃ: ১২"
                      value={challanMeta.registerPageNo}
                      onChange={(e) => setChallanMeta({ ...challanMeta, registerPageNo: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                    />
                  </div>

                  {/* ৪. সংগ্রহকারীর নাম */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      সংগ্রহকারীর নাম
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: মো: রফিকুল ইসলাম"
                      value={challanMeta.receiverName}
                      onChange={(e) => setChallanMeta({ ...challanMeta, receiverName: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                    />
                  </div>

                  {/* ৫. পদবী */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      পদবী
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: স্টোর কিপার / সহকারী"
                      value={challanMeta.designation}
                      onChange={(e) => setChallanMeta({ ...challanMeta, designation: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-500 placeholder:font-semibold transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                    />
                  </div>
                </div>
              </div>

              {/* Item Table Row (মালামাল এন্ট্রি সারি - Repeatable/Multi-Entry) */}
              <div className="space-y-2.5">
                <datalist id="store-item-units">
                  <option value="পিস" />
                  <option value="বক্স" />
                  <option value="কেজি" />
                  <option value="প্যাকেট" />
                  <option value="সেট" />
                  <option value="রিম" />
                  <option value="ডজন" />
                  <option value="লিটার" />
                  <option value="মিটার" />
                  <option value="কার্টুন" />
                </datalist>

                {entryItems.map((item) => {
                  const prevStockNum = Number(item.previousStock || 0);
                  const receivedQtyNum = Number(item.quantity || 0);
                  const totalComputed = prevStockNum + receivedQtyNum;
                  const isExistingInStore = inventoryList.some(
                    (inv) => inv.code.trim().toUpperCase() === item.code.trim().toUpperCase()
                  );

                  return (
                    <div
                      key={item.id}
                      className="bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 rounded-xl space-y-3 transition hover:border-slate-300 dark:hover:border-slate-600 shadow-2xs"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-12 gap-3 items-end">
                        {/* ১. পণ্যের কোড (Item Code) */}
                        <div className="xl:col-span-2">
                          <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                            পণ্যের কোড
                          </label>
                          <input
                            type="text"
                            placeholder="যেমন: ELE-12"
                            value={item.code}
                            onChange={(e) => handleItemFieldChange(item.id, "code", e.target.value)}
                            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-mono font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                          />
                        </div>

                        {/* ২. পণ্যের নাম ও বিবরণ (Item Name / Dropdown to select existing or type new) */}
                        <div className="xl:col-span-3">
                          <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                            পণ্যের নাম ও বিবরণ <span className="text-rose-600 font-black">*</span>
                          </label>
                          <div className="space-y-1.5">
                            {/* ড্রপডাউন থেকে বিদ্যমান পণ্য দ্রুত নির্বাচন */}
                            <select
                              value={
                                inventoryList.some(
                                  (inv) =>
                                    inv.code.trim().toUpperCase() === item.code.trim().toUpperCase() &&
                                    inv.name.trim().toLowerCase() === item.name.trim().toLowerCase()
                                )
                                  ? item.code
                                  : "CUSTOM"
                              }
                              onChange={(e) => {
                                if (e.target.value === "CUSTOM") {
                                  handleSelectExistingItem(item.id, "NEW");
                                } else {
                                  handleSelectExistingItem(item.id, e.target.value);
                                }
                              }}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-900 dark:text-slate-100 outline-none cursor-pointer focus:border-teal-600 shadow-2xs"
                              title="বিদ্যমান ইনভেনটরি মালামাল নির্বাচন করুন অথবা নিচে নতুন আইটেমের নাম লিখুন"
                            >
                              <option value="CUSTOM">-- বিদ্যমান পণ্য নির্বাচন (বা নিচে নতুন টাইপ করুন) --</option>
                              <optgroup label="বিদ্যমান স্টোর ইনভেনটরি মালামাল">
                                {inventoryList.map((inv) => (
                                  <option key={inv.code} value={inv.code}>
                                    {inv.name} [{inv.code}] (মজুদ: {inv.quantity} {inv.unit})
                                  </option>
                                ))}
                              </optgroup>
                            </select>

                            {/* ম্যানুয়াল টাইপ বা নাম সম্পাদনা ইনপুট */}
                            <input
                              type="text"
                              required
                              placeholder="যেমন: A4 সাইজ ফটোকপি ও প্রিন্টিং পেপার"
                              value={item.name}
                              onChange={(e) => {
                                const val = e.target.value;
                                handleItemFieldChange(item.id, "name", val);
                                const matched = inventoryList.find(
                                  (inv) => inv.name.trim().toLowerCase() === val.trim().toLowerCase()
                                );
                                if (matched) {
                                  handleSelectExistingItem(item.id, matched.code);
                                }
                              }}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                            />
                          </div>
                        </div>

                        {/* ৩. খাত ও ক্যাটাগরি (Sector / Category) */}
                        <div className="xl:col-span-2">
                          <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                            খাত ও ক্যাটাগরি
                          </label>
                          <select
                            value={item.category}
                            onChange={(e) => handleItemFieldChange(item.id, "category", e.target.value)}
                            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold outline-none cursor-pointer text-slate-950 dark:text-white transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                          >
                            {categories.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* ৪. পূর্ববর্তী মোট ক্রয়/মজুদ (Previous Lifetime Stock - auto-filled if existing, editable if new) */}
                        <div className="xl:col-span-1">
                          <label
                            className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5"
                            title="পূর্বে কেনা বা স্টকে থাকা মোট মালামালের পরিমাণ (যেমন: ১০০০)"
                          >
                            পূর্ববর্তী মজুদ
                          </label>
                          <input
                            type="number"
                            min="0"
                            placeholder="০"
                            value={item.previousStock ?? 0}
                            onChange={(e) =>
                              handleItemFieldChange(
                                item.id,
                                "previousStock",
                                e.target.value === "" ? "" : Number(e.target.value)
                              )
                            }
                            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-mono font-black outline-none text-slate-950 dark:text-white text-center transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                          />
                        </div>

                        {/* ৫. নতুন প্রাপ্তির পরিমাণ (New Received Quantity - entered in current challan, e.g. 100) */}
                        <div className="xl:col-span-1">
                          <label
                            className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5"
                            title="বর্তমান চালানে নতুন ক্রয় বা প্রাপ্তির পরিমাণ (যেমন: ১০০)"
                          >
                            নতুন প্রাপ্তি <span className="text-rose-600 font-black">*</span>
                          </label>
                          <input
                            type="number"
                            min="1"
                            required
                            placeholder="যেমন: ১০০"
                            value={item.quantity}
                            onChange={(e) =>
                              handleItemFieldChange(
                                item.id,
                                "quantity",
                                e.target.value === "" ? "" : Number(e.target.value)
                              )
                            }
                            className="w-full bg-white dark:bg-slate-900 border border-emerald-400 dark:border-emerald-600 p-2.5 rounded-xl text-sm font-mono font-black outline-none text-emerald-800 dark:text-emerald-300 text-center transition-all focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:focus:ring-emerald-950"
                          />
                        </div>

                        {/* ৬. মোট মজুদের পরিমাণ (Total Cumulative Stock - automatically computed: Previous + Received = 1100) */}
                        <div className="xl:col-span-1">
                          <label
                            className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5"
                            title="পূর্ববর্তী মজুদ + নতুন প্রাপ্তি = মোট কিউমুলেটিভ স্টক (যেমন: ১১০০)"
                          >
                            মোট মজুদ
                          </label>
                          <input
                            type="number"
                            readOnly
                            value={totalComputed}
                            className="w-full bg-teal-100/80 dark:bg-teal-950/70 border border-teal-300 dark:border-teal-700 p-2.5 rounded-xl text-sm font-mono font-black outline-none text-teal-950 dark:text-teal-200 text-center cursor-not-allowed select-none shadow-2xs"
                          />
                        </div>

                        {/* ৭. একক (Unit: পিস, সেট, রিম etc.) */}
                        <div className="xl:col-span-1">
                          <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                            একক
                          </label>
                          <input
                            type="text"
                            list="store-item-units"
                            placeholder="পিস"
                            value={item.unit}
                            onChange={(e) => handleItemFieldChange(item.id, "unit", e.target.value)}
                            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold outline-none text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal text-center transition-all focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-900/40"
                          />
                        </div>

                        {/* ৮. ডিলিট বাটন (Trash icon) */}
                        <div className="xl:col-span-1 flex justify-center pb-1">
                          <button
                            type="button"
                            disabled={entryItems.length <= 1}
                            onClick={() => handleRemoveRow(item.id)}
                            className="text-slate-400 hover:text-rose-600 p-2.5 rounded-xl transition hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            title="এই আইটেমের সারিটি মুছে ফেলুন"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>

                      {/* লাইভ কিউমুলেটিভ স্টক হিসাব নোটিশ বার */}
                      <div className="p-2.5 rounded-lg border bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between text-xs font-bold gap-2 text-slate-700 dark:text-slate-300">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span>
                            পূর্ববর্তী মোট ক্রয়/মজুদ:{" "}
                            <strong className="text-slate-950 dark:text-white font-mono">
                              {prevStockNum} {item.unit}
                            </strong>
                          </span>
                          <span>+</span>
                          <span>
                            নতুন চালানে প্রাপ্তি:{" "}
                            <strong className="text-emerald-700 dark:text-emerald-400 font-mono">
                              {receivedQtyNum} {item.unit}
                            </strong>
                          </span>
                          <span>=</span>
                          <span>
                            মোট কিউমুলেটিভ স্টক:{" "}
                            <strong className="text-teal-800 dark:text-teal-300 font-mono text-sm">
                              {totalComputed} {item.unit}
                            </strong>
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {isExistingInStore
                            ? "✓ বিদ্যমান পণ্যের বেসলাইন স্টক বৃদ্ধি পাবে"
                            : "★ নতুন পণ্য হিসেবে মোট স্টকে অন্তর্ভুক্ত হবে"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* বটম সাবমিট ও লাইভ সামারি বার */}
              <div className="flex flex-wrap items-center justify-between pt-2 gap-3">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  মোট এন্ট্রি আইটেম: <strong className="text-slate-950 dark:text-white">{entryItems.length} টি</strong> | 
                  নতুন চালানে মোট প্রাপ্তি: <strong className="text-emerald-700 dark:text-emerald-400 font-mono">{entryItems.reduce((sum, it) => sum + Number(it.quantity || 0), 0)} টি</strong> | 
                  সর্বমোট কিউমুলেটিভ মজুদ: <strong className="text-teal-800 dark:text-teal-300 font-mono text-sm">{entryItems.reduce((sum, it) => sum + (Number(it.previousStock || 0) + Number(it.quantity || 0)), 0)} টি</strong>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSaveBatchInventory(e);
                  }}
                  className="bg-teal-800 hover:bg-teal-900 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition cursor-pointer text-sm active:scale-95"
                >
                  <Save size={16} /> স্টোর মালামাল সেভ ও স্টক আপডেট করুন
                </button>
              </div>
            </form>
          </div>

          {/* ইনভেনটরি তালিকা ও ব্যবস্থাপনা টেবিল */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            {/* সময়কাল নির্বাচনকারী হেডার ও পিরিয়ডিক বাটন গ্রুপ (Capture 17_2) */}
            <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 rounded-xl">
                  <SlidersHorizontal size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-slate-100">
                    আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    নির্দিষ্ট সময়কাল ও খাত অনুযায়ী স্টোরের সামগ্রিক স্টক ও পণ্য বিবরণ
                  </p>
                </div>
              </div>

              {/* পিরিয়ডিক ট্যাব বাটন গ্রুপ (Capture 17_2 Periodic Tabs) */}
              <div className="flex flex-wrap items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl gap-1 border border-slate-200/80 dark:border-slate-700/60 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setItemMasterPeriod("daily")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    itemMasterPeriod === "daily"
                      ? "bg-teal-800 text-white dark:bg-teal-700 shadow-sm ring-1 ring-teal-500/50"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  দৈনিক হিসাব (আজ)
                </button>

                <button
                  type="button"
                  onClick={() => setItemMasterPeriod("range")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    itemMasterPeriod === "range"
                      ? "bg-teal-800 text-white dark:bg-teal-700 shadow-sm ring-1 ring-teal-500/50"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  তারিখ পরিসীমা
                </button>

                <button
                  type="button"
                  onClick={() => setItemMasterPeriod("monthly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    itemMasterPeriod === "monthly"
                      ? "bg-teal-800 text-white dark:bg-teal-700 shadow-sm ring-1 ring-teal-500/50"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  মাসিক হিসাব
                </button>

                <button
                  type="button"
                  onClick={() => setItemMasterPeriod("yearly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    itemMasterPeriod === "yearly"
                      ? "bg-teal-800 text-white dark:bg-teal-700 shadow-sm ring-1 ring-teal-500/50"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  বাৎসরিক হিসাব
                </button>
              </div>
            </div>

            {/* ফিল্টার কন্ট্রোল সারি (খাত অনুযায়ী ড্রপডাউন, সার্চ বক্স ও সময়ভিত্তিক নির্দিষ্ট ইনপুটসমূহ) */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* বাম পাশ: খাত ও সার্চ ফিল্টার */}
              <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[300px]">
                {/* খাত অনুযায়ী ফিল্টার */}
                <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs shadow-2xs">
                  <Filter size={13} className="text-teal-700 dark:text-teal-400" />
                  <span className="font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">খাত:</span>
                  <select
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                    className="bg-transparent font-bold text-slate-950 dark:text-slate-200 outline-none cursor-pointer text-xs"
                  >
                    <option value="সব খাত">সব খাত (সকল মালামাল)</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* সার্চ বক্স */}
                <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs shadow-2xs flex-1 max-w-[280px]">
                  <Search size={13} className="text-slate-400 shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="নাম, কোড বা অবস্থান খুঁজুন..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent outline-none w-full text-slate-950 dark:text-slate-100 placeholder-slate-400 font-bold"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleQuickClearSearch}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-0.5 rounded transition shrink-0"
                      title="সার্চ লেখা মুছুন"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* তাৎক্ষণিক "সার্চ মুছুন" কুইক অ্যাকশন বাটন (পাসওয়ার্ড ছাড়া অবিলম্বে কার্যকর) */}
                <button
                  type="button"
                  onClick={handleQuickClearSearch}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                  title="সার্চ ফিল্টার অবিলম্বে মুছুন (কোনো পাসওয়ার্ড প্রয়োজন নেই)"
                >
                  <X size={12} className="text-slate-500 dark:text-slate-400" />
                  <span>সার্চ মুছুন</span>
                </button>

                {/* লাল-থিমযুক্ত পাসওয়ার্ড-লকড "তথ্য মুছুন (লক রিসেট)" বাটন (Capture 56) */}
                <button
                  type="button"
                  onClick={() => openSecurityResetModal("item_master")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                  title="পাসওয়ার্ড-সুরক্ষিত ডাটা রিসেট বা ক্যাটালগ রিস্টোর (Capture 56)"
                >
                  <Lock size={12} className="text-rose-600 dark:text-rose-400" />
                  <Trash2 size={12} className="text-rose-600 dark:text-rose-400" />
                  <span>তথ্য মুছুন (লক রিসেট)</span>
                </button>
              </div>

              {/* ডান পাশ: সময়ভিত্তিক নির্দিষ্ট ইনপুটসমূহ (Date Pickers alongside category dropdown) */}
              <div className="flex flex-wrap items-center gap-2">
                {itemMasterPeriod === "range" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl shadow-2xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300">হতে:</span>
                      <input
                        type="date"
                        value={itemMasterStartDate}
                        onChange={(e) => setItemMasterStartDate(e.target.value)}
                        className="bg-transparent font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs cursor-pointer font-mono"
                      />
                      <span className="text-[11px] font-mono font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-200 dark:border-teal-800">
                        {formatMonthNameDate(itemMasterStartDate)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl shadow-2xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300">পর্যন্ত:</span>
                      <input
                        type="date"
                        value={itemMasterEndDate}
                        onChange={(e) => setItemMasterEndDate(e.target.value)}
                        className="bg-transparent font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs cursor-pointer font-mono"
                      />
                      <span className="text-[11px] font-mono font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-200 dark:border-teal-800">
                        {formatMonthNameDate(itemMasterEndDate)}
                      </span>
                    </div>
                  </div>
                )}

                {itemMasterPeriod === "daily" && (
                  <div className="flex items-center gap-2 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 px-3 py-1.5 rounded-xl border border-teal-200 dark:border-teal-900 font-bold text-xs shadow-2xs">
                    <Calendar size={14} />
                    <span>আজকের তারিখ: <strong className="font-mono text-teal-900 dark:text-teal-100">{formatDateDDMMYYYY(new Date().toISOString().split("T")[0])}</strong></span>
                  </div>
                )}

                {itemMasterPeriod === "monthly" && (
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl shadow-2xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300">মাস নির্বাচন:</span>
                    <input
                      type="month"
                      value={itemMasterMonth}
                      onChange={(e) => setItemMasterMonth(e.target.value)}
                      className="bg-transparent font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs cursor-pointer font-mono"
                    />
                  </div>
                )}

                {itemMasterPeriod === "yearly" && (
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl shadow-2xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300">সাল নির্বাচন:</span>
                    <select
                      value={itemMasterYear}
                      onChange={(e) => setItemMasterYear(e.target.value)}
                      className="bg-transparent font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs cursor-pointer font-mono"
                    >
                      {[2024, 2025, 2026, 2027, 2028].map((y) => (
                        <option key={y} value={y.toString()}>
                          {y} সাল
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* তালিকা টেবিল - ১২টি কলাম কঠোরভাবে ক্রমানুসারে (Capture 14_2 Sequence) */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                <thead className="bg-slate-100/90 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-black text-slate-950 dark:text-slate-200 text-xs">
                  <tr>
                    <th className="p-3 text-center whitespace-nowrap">তারিখ</th>
                    <th className="p-3 text-center whitespace-nowrap">চালান নং</th>
                    <th className="p-3 text-center whitespace-nowrap">রেজিষ্ট্রার ও পেজ নং</th>
                    <th className="p-3 whitespace-nowrap">সংগ্রহকারীর নাম</th>
                    <th className="p-3 whitespace-nowrap">পদবী</th>
                    <th className="p-3 text-center whitespace-nowrap">পণ্যের কোড</th>
                    <th className="p-3 min-w-[200px]">পণ্যের নাম ও বিবরণ</th>
                    <th className="p-3 text-center whitespace-nowrap">পূর্ববর্তী মজুদ</th>
                    <th className="p-3 text-center whitespace-nowrap">নতুন প্রাপ্তি</th>
                    <th className="p-3 text-center whitespace-nowrap">মোট মজুদ</th>
                    <th className="p-3 text-center whitespace-nowrap">একক</th>
                    <th className="p-3 text-center whitespace-nowrap">স্ট্যাটাস</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredList.map((item) => {
                    const isLow = item.quantity <= item.minAlertQty;
                    const prevStock =
                      item.cumulativePurchasesBefore !== undefined
                        ? Number(item.cumulativePurchasesBefore)
                        : item.openingBalance !== undefined
                        ? Number(item.openingBalance)
                        : Math.max(0, item.quantity - (Number(item.receivedQuantity) || 0));
                    const receivedQty = Number(item.receivedQuantity) || 0;
                    const totalStock = prevStock + receivedQty;

                    return (
                      <tr
                        key={item.id}
                        className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition border-b border-slate-100 dark:border-slate-800 ${
                          isLow ? "bg-rose-50/20 dark:bg-rose-950/20" : ""
                        }`}
                      >
                        {/* ১. তারিখ (Challan Entry Date) */}
                        <td className="p-3 text-center whitespace-nowrap font-mono text-slate-700 dark:text-slate-300 font-bold">
                          {formatDateDDMMYYYY(item.lastUpdated)}
                        </td>

                        {/* ২. চালান নং (Challan No) */}
                        <td className="p-3 text-center whitespace-nowrap font-mono font-bold text-teal-800 dark:text-teal-300">
                          {item.challanNo && item.challanNo !== "-" ? (
                            <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                              {item.challanNo}
                            </span>
                          ) : (
                            <span className="text-slate-500 font-mono font-bold">-</span>
                          )}
                        </td>

                        {/* ৩. রেজিষ্ট্রার ও পেজ নং (Register & Page No) */}
                        <td className="p-3 text-center whitespace-nowrap font-medium text-slate-600 dark:text-slate-400">
                          {item.registerPageNo || "-"}
                        </td>

                        {/* ৪. সংগ্রহকারীর নাম (Collector Name) */}
                        <td className="p-3 whitespace-nowrap font-bold text-slate-900 dark:text-slate-100">
                          {item.receiverName || "-"}
                        </td>

                        {/* ৫. পদবী (Designation) */}
                        <td className="p-3 whitespace-nowrap text-slate-600 dark:text-slate-400 font-medium">
                          {item.receiverDesignation || "-"}
                        </td>

                        {/* ৬. পণ্যের কোড (Item Code) */}
                        <td className="p-3 text-center whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 font-mono font-black text-[11px] border border-teal-200 dark:border-teal-800">
                            {item.code}
                          </span>
                        </td>

                        {/* ৭. পণ্যের নাম ও বিবরণ (Item Name & Description) */}
                        <td className="p-3 min-w-[200px]">
                          <strong className="text-slate-950 dark:text-slate-100 block text-xs sm:text-sm font-black">
                            {item.name}
                          </strong>
                          <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">
                            খাত: {item.category}
                          </span>
                        </td>

                        {/* ৮. পূর্ববর্তী মজুদ (Previous Cumulative Lifetime Stock) */}
                        <td className="p-3 text-center whitespace-nowrap font-mono font-bold text-slate-600 dark:text-slate-400">
                          {prevStock}
                        </td>

                        {/* ৯. নতুন প্রাপ্তি (Latest Received Quantity: e.g. +18) */}
                        <td className="p-3 text-center whitespace-nowrap font-mono font-black text-emerald-700 dark:text-emerald-400">
                          +{receivedQty}
                        </td>

                        {/* ১০. মোট মজুদ (Total Cumulative Stock: Previous + Received) */}
                        <td className="p-3 text-center whitespace-nowrap font-mono font-black text-teal-800 dark:text-teal-300 bg-teal-50/50 dark:bg-teal-950/40 text-sm">
                          {totalStock}
                        </td>

                        {/* ১১. একক (Unit: পিস, সেট, রিম) */}
                        <td className="p-3 text-center whitespace-nowrap font-bold text-slate-700 dark:text-slate-300">
                          {item.unit}
                        </td>

                        {/* ১২. স্ট্যাটাস (Status Badge: পর্যাপ্ত মজুদ / স্বল্প স্টক) */}
                        <td className="p-3 text-center whitespace-nowrap">
                          {isLow ? (
                            <span className="bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 px-2.5 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1 shadow-2xs">
                              <AlertTriangle size={11} /> স্বল্প স্টক
                            </span>
                          ) : (
                            <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-2xs">
                              পর্যাপ্ত মজুদ
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredList.length === 0 && (
                    <tr>
                      <td colSpan={12} className="p-8 text-center text-slate-400 font-bold bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 text-xs">
                        কোনো টেস্ট চালান বা মালামালের রেকর্ড নেই। নতুন এন্ট্রি করুন।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* বটম অ্যাকশনস (PDF & Print Controls) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                তালিকায় প্রদর্শিত আইটেম: <strong className="text-slate-950 dark:text-slate-200">{filteredList.length} টি</strong> | 
                বর্তমান মোট মজুদ: <strong className="text-slate-950 dark:text-slate-200">{filteredList.reduce((sum, it) => sum + it.quantity, 0)} টি</strong>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadDirectPDF}
                  disabled={isExportingPdf}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-2xs active:scale-95 disabled:opacity-60"
                  title="ব্রাউজার প্রিন্ট ডায়ালগ ছাড়াই সরাসরি পিডিএফ ফাইল ডাউনলোড করুন"
                >
                  <Download size={14} className="text-rose-600 dark:text-rose-400" />
                  <span>{isExportingPdf ? "পিডিএফ প্রস্তুত হচ্ছে..." : "পিডিএফ মোডে সেভ করুন (.PDF)"}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintCatalog}
                  className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-md active:scale-95"
                  title="সম্পূর্ণ ১২-কলাম লেআউট ও ৪টি প্রাতিষ্ঠানিক স্বাক্ষরসহ সরাসরি প্রিন্ট করুন (লে-আউট সহ)"
                >
                  <Printer size={15} />
                  <span>তালিকা প্রিন্ট করুন (লে-আউট সহ)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: বিভাগীয় ডেলিভারি (DEPARTMENTAL DELIVERY / REQUISITION DISTRIBUTION)
      ========================================================================= */}
      {activeSubTab === "department_delivery" && (
        <div className="space-y-6 animate-in fade-in">
          {/* ডেলিভারি ও বিতরণ এন্ট্রি ফরম */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 gap-2">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 rounded-xl">
                  <Truck size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-slate-100">
                    বিভাগীয় মালামাল ডেলিভারি ও রিকুইজিশন বিতরণ এন্ট্রি
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    বিভিন্ন ডিপার্টমেন্ট ও ল্যাবরেটরিতে স্টোর মালামাল বিতরণের পর স্বয়ংক্রিয় স্টক সমন্বয়
                  </p>
                </div>
              </div>

              <span className="text-xs font-bold px-3 py-1 bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 rounded-lg">
                মোট বিতরণ রেকর্ড: {deliveryRecords.length} টি
              </span>
            </div>

            <form onSubmit={handleSaveDelivery} className="space-y-4">
              {/* Line / Section 1: চালান, মেটা রেফারেন্স ও প্রাপক বিভাগ (Master Header Information) */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700/60 pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                  <h4 className="text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 uppercase tracking-wide">
                    ১. চালান, মেটা রেফারেন্স ও বিতরণকৃত বিভাগ
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                  {/* ডেলিভারি তারিখ */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      ডেলিভারি তারিখ <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={deliveryForm.deliveryDate}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, deliveryDate: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs cursor-pointer"
                    />
                  </div>

                  {/* ডেলিভারি চালান নং */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      ডেলিভারি চালান নং
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: DCH-2026/102"
                      value={deliveryForm.challanNo}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, challanNo: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs font-mono"
                    />
                  </div>

                  {/* ডেলিভারি রেজিস্ট্রার ও পেজ নং */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      ডেলিভারি রেজিস্ট্রার ও পেজ নং
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: ডেলিভারি খাতা-১, পৃ-২৮"
                      value={deliveryForm.registerPageNo}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, registerPageNo: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs"
                    />
                  </div>

                  {/* বিতরণকৃত বিভাগ / রুম */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      বিতরণকৃত বিভাগ / রুম <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: নার্সিং স্কিল ল্যাব / রুম নং ২০২"
                      value={departmentRoom}
                      onChange={(e) => setDepartmentRoom(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Line / Section 2: অনুমোদন ও দায়িত্বপ্রাপ্ত ব্যক্তিবর্গ (Authorization & Personnel Header) */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700/60 pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                  <h4 className="text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 uppercase tracking-wide">
                    ২. অনুমোদন, গ্রহীতা ও বিতরণকারীর বিবরণ
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3.5">
                  {/* রিকুইজিশন নং / রেফারেন্স */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      রিকুইজিশন নং / রেফারেন্স
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: REQ-2026/045"
                      value={deliveryForm.requisitionNo}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, requisitionNo: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs font-mono"
                    />
                  </div>

                  {/* গ্রহীতার নাম */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      গ্রহীতার নাম <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: ডা: মো: নাজমুল হাসান"
                      value={deliveryForm.receiverName}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, receiverName: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs"
                    />
                  </div>

                  {/* গ্রহীতার পদবী */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      গ্রহীতার পদবী
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: ল্যাব ইন-চার্জ / প্রভাষক"
                      value={deliveryForm.receiverDesignation}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, receiverDesignation: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs"
                    />
                  </div>

                  {/* বিতরনকারীর নাম ও পদবী */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      বিতরনকারীর নাম ও পদবী <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: মো: কামরুল হাসান (স্টোর কিপার)"
                      value={deliveryForm.distributorName}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, distributorName: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs"
                    />
                  </div>

                  {/* মন্তব্য / নোট */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      মন্তব্য / নোট
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: নিয়মিত ল্যাব ক্লাসের জন্য"
                      value={deliveryForm.remarks}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, remarks: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Line / Section 3: চালানের অধীনে বিতরণযোগ্য মালামালের তালিকা (Repeatable Multi-Item Table) */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-2 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                    <h4 className="text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 uppercase tracking-wide">
                      ৩. চালানের অধীনে বিতরণযোগ্য মালামালের তালিকা ({deliveryItems.length}টি আইটেম)
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddDeliveryItemRow}
                    className="bg-teal-700 hover:bg-teal-800 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs active:scale-95"
                  >
                    <Plus size={14} /> আরও পণ্য যোগ করুন
                  </button>
                </div>

                {/* ডায়নামিক রো সমূহ */}
                <div className="space-y-3">
                  {deliveryItems.map((itemRow, index) => {
                    const currentInventoryItem = inventoryList.find((it) => it.code === itemRow.itemCode);
                    const isExceeded = currentInventoryItem
                      ? Number(itemRow.quantity) > currentInventoryItem.quantity
                      : false;

                    return (
                      <div
                        key={itemRow.id}
                        className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-3.5 rounded-xl shadow-2xs space-y-2 transition hover:border-teal-500"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                          {/* ক্রমিক নং */}
                          <div className="sm:col-span-1 flex items-center justify-center pb-2">
                            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-slate-100 font-mono font-black text-xs flex items-center justify-center border border-slate-200 dark:border-slate-700">
                              #{index + 1}
                            </span>
                          </div>

                          {/* মালামালের নাম ও কোড */}
                          <div className="sm:col-span-5">
                            <label className="block text-xs font-black text-slate-950 dark:text-slate-100 mb-1">
                              মালামালের নাম ও কোড <span className="text-rose-600 font-black">*</span>
                            </label>
                            <select
                              required
                              value={itemRow.itemCode}
                              onChange={(e) => handleDeliveryItemRowChange(itemRow.id, "itemCode", e.target.value)}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 dark:text-white outline-none cursor-pointer transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs"
                            >
                              <option value="">-- আইটেম নির্বাচন করুন (বর্তমান স্টক) --</option>
                              {inventoryList.map((it) => (
                                <option key={it.code} value={it.code}>
                                  {it.name} [{it.code}] — স্টক: {it.quantity} {it.unit}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* খাত / ক্যাটাগরি */}
                          <div className="sm:col-span-3">
                            <label className="block text-xs font-black text-slate-950 dark:text-slate-100 mb-1">
                              খাত / ক্যাটাগরি
                            </label>
                            <input
                              type="text"
                              readOnly
                              placeholder="স্বয়ংক্রিয় আসবে..."
                              value={itemRow.category}
                              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 outline-none shadow-2xs cursor-not-allowed"
                            />
                          </div>

                          {/* বিতরণ পরিমাণ */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-black text-slate-950 dark:text-slate-100 mb-1">
                              বিতরণ পরিমাণ <span className="text-rose-600 font-black">*</span>
                            </label>
                            <div className="flex items-center">
                              <input
                                type="number"
                                min="1"
                                required
                                value={itemRow.quantity}
                                onChange={(e) =>
                                  handleDeliveryItemRowChange(itemRow.id, "quantity", Number(e.target.value))
                                }
                                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-l-xl text-xs sm:text-sm font-mono font-black text-slate-950 dark:text-white outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:focus:ring-teal-950 shadow-2xs"
                              />
                              <span className="bg-slate-100 dark:bg-slate-800 border-y border-r border-slate-300 dark:border-slate-700 px-2.5 py-2.5 rounded-r-xl text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0">
                                {itemRow.unit || "পিস"}
                              </span>
                            </div>
                          </div>

                          {/* ডিলিট / ট্র্যাশ বাটন */}
                          <div className="sm:col-span-1 flex justify-center pb-1">
                            <button
                              type="button"
                              disabled={deliveryItems.length <= 1}
                              onClick={() => handleRemoveDeliveryItemRow(itemRow.id)}
                              className="text-slate-400 hover:text-rose-600 p-2.5 rounded-xl transition hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                              title="এই পণ্য সারিটি মুছে ফেলুন"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>

                        {/* একক সারির লাইভ স্টক ভ্যালিডেশন নোটিশ */}
                        {currentInventoryItem && (
                          <div
                            className={`p-2 rounded-lg border flex items-center justify-between text-xs font-bold ${
                              isExceeded
                                ? "bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200"
                                : "bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900 text-teal-800 dark:text-teal-200"
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              {isExceeded ? (
                                <AlertTriangle size={14} className="text-rose-600 dark:text-rose-400 shrink-0" />
                              ) : (
                                <CheckCircle2 size={14} className="text-teal-600 dark:text-teal-400 shrink-0" />
                              )}
                              <span>
                                স্টোরে বর্তমান মজুদ: <strong className="font-mono">{currentInventoryItem.quantity} {currentInventoryItem.unit}</strong>
                              </span>
                            </div>
                            {isExceeded && (
                              <span className="bg-rose-600 text-white px-2 py-0.5 rounded-full text-[10px] font-black animate-pulse">
                                ⚠️ অপর্যাপ্ত স্টক! স্টকে থাকা পরিমাণের চেয়ে বেশি প্রদান সম্ভব নয়।
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* সাবমিট বাটন */}
              <div className="flex items-center justify-between pt-2">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  চালানের মোট আইটেম: <strong className="text-slate-950 dark:text-white">{deliveryItems.length} টি</strong> | 
                  মোট পরিমাণ: <strong className="text-slate-950 dark:text-white font-mono">{deliveryItems.reduce((sum, it) => sum + Number(it.quantity || 0), 0)} টি</strong>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSaveDelivery(e);
                  }}
                  className="bg-teal-800 hover:bg-teal-900 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition cursor-pointer text-sm active:scale-95"
                >
                  <Send size={16} /> চালান সম্পন্ন ও স্টক বিয়োজন করুন
                </button>
              </div>
            </form>
          </div>

          {/* =========================================================================
              নির্দিষ্ট পণ্যের পর্যায়ক্রমিক বিতরণ হিসাব ও অ্যানালিটিক্স প্যানেল
              (Item-wise Periodic Aggregation & Delivery Analytics Panel)
          ========================================================================= */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 gap-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-xl">
                  <BarChart3 size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-slate-100 flex items-center gap-2">
                    পণ্যভিত্তিক পর্যায়ক্রমিক বিতরণ হিসাব ও অ্যানালিটিক্স
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    দৈনিক, তারিখ পরিসীমা, মাসিক ও বাৎসরিক ফিল্টারে নির্দিষ্ট পণ্য বা সামগ্রিক বিতরণ মেট্রিক্স
                  </p>
                </div>
              </div>

              {/* সময়কাল নির্বাচনকারী বাটন গ্রুপ */}
              <div className="flex flex-wrap items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl gap-1">
                <button
                  type="button"
                  onClick={() => setAnalyticsPeriod("daily")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    analyticsPeriod === "daily"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  দৈনিক হিসাব (আজ)
                </button>

                <button
                  type="button"
                  onClick={() => setAnalyticsPeriod("range")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    analyticsPeriod === "range"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  তারিখ পরিসীমা
                </button>

                <button
                  type="button"
                  onClick={() => setAnalyticsPeriod("monthly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    analyticsPeriod === "monthly"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  মাসিক হিসাব
                </button>

                <button
                  type="button"
                  onClick={() => setAnalyticsPeriod("yearly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    analyticsPeriod === "yearly"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  বাৎসরিক হিসাব
                </button>
              </div>
            </div>

            {/* ফিল্টার কন্ট্রোল সারি (পণ্য নির্বাচন ও তারিখ/মাস/বছর কন্ট্রোল) */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* পণ্য নির্বাচন ড্রপডাউন */}
              <div className="flex items-center gap-2 flex-1 min-w-[260px]">
                <span className="font-black text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  পণ্য নির্বাচন:
                </span>
                <select
                  value={analyticsItemCode}
                  onChange={(e) => setAnalyticsItemCode(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2 rounded-xl text-sm font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 cursor-pointer shadow-2xs"
                >
                  <option value="ALL">-- বিতরণকৃত সকল পণ্য (একত্রে মোট হিসাব) --</option>
                  {masterInventoryProducts.map((it) => (
                    <option key={it.code} value={it.code}>
                      {it.name} [{it.code}]
                    </option>
                  ))}
                </select>
              </div>

              {/* সময়ভিত্তিক নির্দিষ্ট ইনপুটসমূহ */}
              {analyticsPeriod === "daily" && (
                <div className="flex items-center gap-2 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 px-3 py-2 rounded-xl border border-teal-200 dark:border-teal-900 font-bold">
                  <Calendar size={14} />
                  <span>আজকের তারিখ: {new Date().toISOString().split("T")[0]}</span>
                </div>
              )}

              {analyticsPeriod === "range" && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-600 dark:text-slate-400">হতে:</span>
                    <input
                      type="date"
                      value={analyticsStartDate}
                      onChange={(e) => setAnalyticsStartDate(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-600 dark:text-slate-400">পর্যন্ত:</span>
                    <input
                      type="date"
                      value={analyticsEndDate}
                      onChange={(e) => setAnalyticsEndDate(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600"
                    />
                  </div>
                </div>
              )}

              {analyticsPeriod === "monthly" && (
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-600 dark:text-slate-400">মাস নির্বাচন:</span>
                  <input
                    type="month"
                    value={analyticsMonth}
                    onChange={(e) => setAnalyticsMonth(e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600"
                  />
                </div>
              )}

              {analyticsPeriod === "yearly" && (
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-600 dark:text-slate-400">বছর নির্বাচন:</span>
                  <select
                    value={analyticsYear}
                    onChange={(e) => setAnalyticsYear(e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 cursor-pointer"
                  >
                    {[2024, 2025, 2026, 2027, 2028].map((y) => (
                      <option key={y} value={y.toString()}>
                        {y} সাল
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* ডায়নামিক সামারি মেট্রিক কার্ডসমূহ (Dynamic Summary Metric Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              {/* মেট্রিক ১: মোট ডেলিভারি চালান সংখ্যা */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    মোট ডেলিভারি চালান সংখ্যা
                  </p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-teal-800 dark:text-teal-400 mt-1">
                    {analyticsMetrics.totalChallans} <span className="text-xs font-sans font-bold">টি</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    নির্বাচিত পর্যায়ক্রমিক পরিসীমায়
                  </p>
                </div>
                <div className="p-3 bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 rounded-xl">
                  <FileText size={22} />
                </div>
              </div>

              {/* মেট্রিক ২: মোট বিতরণকৃত পরিমাণ (Quantity & Unit) */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    মোট বিতরণকৃত পরিমাণ
                  </p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-indigo-700 dark:text-indigo-400 mt-1">
                    {analyticsMetrics.totalQty}{" "}
                    <span className="text-xs font-sans font-bold">{analyticsMetrics.unit}</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {analyticsItemCode === "ALL" ? "সকল আইটেম মিলিয়ে" : "নির্দিষ্ট পণ্যের মোট ডেলিভারি"}
                  </p>
                </div>
                <div className="p-3 bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 rounded-xl">
                  <Boxes size={22} />
                </div>
              </div>

              {/* মেট্রিক ৩: প্রধান প্রাপক বিভাগ */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div className="max-w-[70%]">
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    প্রধান প্রাপক বিভাগ
                  </p>
                  <p className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100 mt-1 truncate" title={analyticsMetrics.topDepartment}>
                    {analyticsMetrics.topDepartment}
                  </p>
                  <p className="text-[10px] text-teal-700 dark:text-teal-400 font-bold mt-0.5">
                    বিতরণ: {analyticsMetrics.topDeptQty} {analyticsMetrics.unit}
                  </p>
                </div>
                <div className="p-3 bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 rounded-xl shrink-0">
                  <Building size={22} />
                </div>
              </div>
            </div>
          </div>

          {/* বিভাগীয় ডেলিভারি ও রিকুইজিশন বিতরণ রেজিস্টার টেবিল */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            {/* হেডার ও সার্চ বার */}
            <div className="flex flex-wrap justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 gap-3">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-teal-700 dark:text-teal-400" />
                <h3 className="text-sm font-black text-slate-950 dark:text-slate-100">
                  বিভাগীয় ডেলিভারি ও রিকুইজিশন বিতরণ রেজিস্টার
                </h3>
                <span className="text-xs font-bold px-2 py-0.5 bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 rounded-lg">
                  {filteredDeliveryRecords.length} টি রেকর্ড
                </span>
              </div>

              {/* সার্চ ইনপুট ও অ্যাকশন কন্ট্রোলসমূহ (Capture 57_2 & 59) */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[240px]">
                  <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    ref={deliverySearchInputRef}
                    type="text"
                    placeholder="খুঁজুন (মালামাল, কোড, বিভাগ, চালান)..."
                    value={deliverySearch}
                    onChange={(e) => setDeliverySearch(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 pl-8 pr-8 py-1.5 rounded-xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-teal-600 shadow-2xs"
                  />
                  {deliverySearch && (
                    <button
                      type="button"
                      onClick={handleClearDeliverySearch}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      title="সার্চ লেখা মুছুন"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Button 1: [✕ সার্চ মুছুন] */}
                <button
                  type="button"
                  onClick={handleClearDeliverySearch}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                  title="ডেলিভারি সার্চ ফিল্টার অবিলম্বে মুছুন"
                >
                  <X size={12} className="text-slate-500 dark:text-slate-400" />
                  <span>সার্চ মুছুন</span>
                </button>

                {/* Button 2: [🔒 🗑️ তথ্য মুছুন (লক রিসেট)] */}
                <button
                  type="button"
                  onClick={() => openSecurityResetModal("department_delivery")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                  title="পাসওয়ার্ড-সুরক্ষিত বিভাগীয় ডেলিভারি রেকর্ড রিসেট (Capture 59)"
                >
                  <Lock size={12} className="text-rose-600 dark:text-rose-400" />
                  <Trash2 size={12} className="text-rose-600 dark:text-rose-400" />
                  <span>তথ্য মুছুন (লক রিসেট)</span>
                </button>
              </div>
            </div>

            {/* পর্যায়ক্রমিক নির্বাচন বার (Capture 17 Periodic Selection Bar Above the Table) */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* পর্যায়ক্রমিক ট্যাবসমূহ */}
              <div className="flex flex-wrap items-center bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl gap-1">
                <button
                  type="button"
                  onClick={() => setAnalyticsPeriod("daily")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    analyticsPeriod === "daily"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  দৈনিক হিসাব (আজ)
                </button>

                <button
                  type="button"
                  onClick={() => setAnalyticsPeriod("range")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    analyticsPeriod === "range"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  তারিখ পরিসীমা
                </button>

                <button
                  type="button"
                  onClick={() => setAnalyticsPeriod("monthly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    analyticsPeriod === "monthly"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  মাসিক হিসাব
                </button>

                <button
                  type="button"
                  onClick={() => setAnalyticsPeriod("yearly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    analyticsPeriod === "yearly"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  বাৎসরিক হিসাব
                </button>
              </div>

              {/* বিভাগ ড্রপডাউন এবং এর পাশে তারিখ ইনপুটসমূহ (হতে ও পর্যন্ত) */}
              <div className="flex flex-wrap items-center gap-2.5">
                {/* বিভাগ ফিল্টার ড্রপডাউন */}
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-700 dark:text-slate-300">বিভাগ:</span>
                  <select
                    value={deliveryDeptFilter}
                    onChange={(e) => setDeliveryDeptFilter(e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-teal-600 cursor-pointer shadow-2xs"
                  >
                    <option value="সকল বিভাগ">সকল বিভাগ ({deliveryRecords.length})</option>
                    {uniqueDepartments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* হতে: dd/mm/yyyy এবং পর্যন্ত: dd/mm/yyyy তারিখ ফিল্টার ইনপুটসমূহ */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl shadow-2xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300">হতে:</span>
                    <input
                      type="date"
                      value={analyticsStartDate}
                      onChange={(e) => {
                        setAnalyticsStartDate(e.target.value);
                        if (analyticsPeriod !== "range") setAnalyticsPeriod("range");
                      }}
                      className="bg-transparent font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs shadow-2xs cursor-pointer font-mono"
                    />
                    <span className="text-[11px] font-mono font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-200 dark:border-teal-800">
                      {formatDateDDMMYYYY(analyticsStartDate)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl shadow-2xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300">পর্যন্ত:</span>
                    <input
                      type="date"
                      value={analyticsEndDate}
                      onChange={(e) => {
                        setAnalyticsEndDate(e.target.value);
                        if (analyticsPeriod !== "range") setAnalyticsPeriod("range");
                      }}
                      className="bg-transparent font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs shadow-2xs cursor-pointer font-mono"
                    />
                    <span className="text-[11px] font-mono font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-200 dark:border-teal-800">
                      {formatDateDDMMYYYY(analyticsEndDate)}
                    </span>
                  </div>
                </div>

                {analyticsPeriod === "daily" && (
                  <div className="flex items-center gap-1.5 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 px-3 py-1.5 rounded-xl border border-teal-200 dark:border-teal-900 font-bold text-xs">
                    <Calendar size={13} />
                    <span>আজকের তারিখ: <strong className="font-mono text-teal-900 dark:text-teal-100">{formatDateDDMMYYYY(new Date().toISOString().split("T")[0])}</strong></span>
                  </div>
                )}

                {analyticsPeriod === "monthly" && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">মাস:</span>
                    <input
                      type="month"
                      value={analyticsMonth}
                      onChange={(e) => setAnalyticsMonth(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs shadow-2xs cursor-pointer"
                    />
                  </div>
                )}

                {analyticsPeriod === "yearly" && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">সাল:</span>
                    <select
                      value={analyticsYear}
                      onChange={(e) => setAnalyticsYear(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs shadow-2xs cursor-pointer"
                    >
                      {[2024, 2025, 2026, 2027, 2028].map((y) => (
                        <option key={y} value={y.toString()}>
                          {y} সাল
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* রেজিস্টার টেবিল - যথাযথ ১১টি কলাম */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/90 dark:bg-slate-800 text-slate-950 dark:text-slate-100 font-black border-b border-slate-200 dark:border-slate-700 text-xs">
                    <th className="p-3 w-10 text-center">ক্র.</th>
                    <th className="p-3 text-center">ডেলিভারি তারিখ</th>
                    <th className="p-3">ডেলিভারি চালান ও রেজি নং</th>
                    <th className="p-3">ডেলিভারি রেজিস্ট্রার বুক ও পেজ নং</th>
                    <th className="p-3">মালামালের নাম ও কোড</th>
                    <th className="p-3">খাত / ক্যাটাগরি</th>
                    <th className="p-3">বিতরণকৃত বিভাগ</th>
                    <th className="p-3 text-center">পরিমাণ ও একক</th>
                    <th className="p-3">গ্রহীতার নাম ও পদবী</th>
                    <th className="p-3">বিতরনকারীর নাম ও পদবী</th>
                    <th className="p-3 text-center">স্ট্যাটাস / রিকুইজিশন রেফারেন্স</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredDeliveryRecords.map((rec, idx) => (
                    <tr key={rec.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      {/* ১. ক্র. */}
                      <td className="p-3 text-center text-slate-400 font-mono font-bold">{idx + 1}</td>

                      {/* ২. ডেলিভারি তারিখ */}
                      <td className="p-3 text-center text-slate-950 dark:text-white font-mono font-bold whitespace-nowrap">
                        {formatDateDDMMYYYY(rec.deliveryDate)}
                      </td>

                      {/* ৩. ডেলিভারি চালান ও রেজি নং */}
                      <td className="p-3">
                        <div className="font-mono font-bold text-teal-800 dark:text-teal-400">{rec.challanNo || rec.id}</div>
                        <div className="text-[10px] text-slate-500 font-mono">আইডি: {rec.id}</div>
                      </td>

                      {/* ৪. ডেলিভারি রেজিস্ট্রার বুক ও পেজ নং */}
                      <td className="p-3">
                        <div className="font-bold text-slate-800 dark:text-slate-200">
                          {rec.registerPageNo || "ডেলিভারি খাতা-১, পৃ-২৮"}
                        </div>
                      </td>

                      {/* ৫. মালামালের নাম ও কোড */}
                      <td className="p-3">
                        <div className="font-bold text-slate-950 dark:text-slate-100">{rec.itemName}</div>
                        <div className="text-[10px] text-indigo-700 dark:text-indigo-400 font-mono font-bold">কোড: {rec.itemCode}</div>
                      </td>

                      {/* ৬. খাত / ক্যাটাগরি */}
                      <td className="p-3 font-bold text-slate-700 dark:text-slate-300">
                        {rec.category}
                      </td>

                      {/* ৭. বিতরণকৃত বিভাগ */}
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-200">
                        {rec.department}
                      </td>

                      {/* ৮. পরিমাণ ও একক */}
                      <td className="p-3 text-center font-mono font-black text-slate-950 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/50">
                        {rec.quantity} {rec.unit}
                      </td>

                      {/* ৯. গ্রহীতার নাম ও পদবী */}
                      <td className="p-3">
                        <div className="font-bold text-slate-950 dark:text-slate-100">{rec.receiverName}</div>
                        <div className="text-[10px] text-slate-500 font-medium">{rec.receiverDesignation || "কর্মকর্তা"}</div>
                      </td>

                      {/* ১০. বিতরনকারীর নাম ও পদবী */}
                      <td className="p-3">
                        <div className="font-bold text-slate-950 dark:text-slate-100">{rec.deliveredBy}</div>
                        <div className="text-[10px] text-slate-500 font-medium">{rec.distributorDesignation || "স্টোর কিপার / ইনচার্জ"}</div>
                      </td>

                      {/* ১১. স্ট্যাটাস / রিকুইজিশন রেফারেন্স */}
                      <td className="p-3 text-center">
                        <span className="bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-900 px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1">
                          <CheckCircle2 size={10} /> {rec.status}
                        </span>
                        {rec.requisitionNo && (
                          <div className="text-[10px] text-slate-500 font-mono font-bold mt-0.5">
                            রেফ: {rec.requisitionNo}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredDeliveryRecords.length === 0 && (
                    <tr>
                      <td colSpan={11} className="p-8 text-center text-slate-400 font-medium text-xs">
                        কোনো বিভাগীয় ডেলিভারি রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                </tbody>

                {/* টেবিল ফুটার সামারি সারি (Capture 14 - Table Footer Summary Row) */}
                {filteredDeliveryRecords.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-100/95 dark:bg-slate-800/90 font-black text-slate-950 dark:text-slate-100 border-t-2 border-slate-300 dark:border-slate-700 text-xs">
                      <td colSpan={7} className="p-3 text-right">
                        <span>মোট ডেলিভারি চালান সংখ্যা: <strong className="text-teal-800 dark:text-teal-400 font-mono text-sm">{filteredDeliveryRecords.length} টি</strong> | সর্বমোট বিতরণকৃত পরিমাণ:</span>
                      </td>
                      <td className="p-3 text-center bg-teal-50 dark:bg-teal-950/70 text-teal-900 dark:text-teal-300 font-mono font-black text-sm border-x border-teal-200 dark:border-teal-900">
                        {filteredDeliveryRecords.reduce((sum, r) => sum + r.quantity, 0)} টি
                      </td>
                      <td colSpan={3} className="p-3 text-slate-500 text-[11px] font-bold">
                        (ফিল্টার অনুযায়ী মোট হিসাব)
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* বটম অ্যাকশন ও সারসংক্ষেপ বার (Capture 14 Bottom Actions) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 font-medium">
              <div>
                প্রদর্শিত ডেলিভারি চালান: <strong className="text-slate-950 dark:text-slate-100">{filteredDeliveryRecords.length} টি</strong> | 
                সর্বমোট বিতরণকৃত মালামাল: <strong className="text-slate-950 dark:text-slate-100">{filteredDeliveryRecords.reduce((sum, r) => sum + r.quantity, 0)} টি</strong> | 
                বিভাগ: <strong className="text-teal-700 dark:text-teal-300">{deliveryDeptFilter}</strong> | 
                সময়কাল: <strong className="text-teal-700 dark:text-teal-300 font-mono font-bold">{analyticsPeriod === "daily" ? `আজ (${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])})` : analyticsPeriod === "range" ? `${formatDateDDMMYYYY(analyticsStartDate)} হতে ${formatDateDDMMYYYY(analyticsEndDate)}` : analyticsPeriod === "monthly" ? analyticsMonth : `${analyticsYear} সাল`}</strong>
              </div>

              <div className="flex items-center gap-2.5">
                {/* সরাসরি ক্লায়েন্ট-সাইড পিডিএফ ডাউনলোড বাটন */}
                <button
                  type="button"
                  onClick={handleDownloadDeliveryPDF}
                  disabled={isExportingDeliveryPdf}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-2xs active:scale-95 disabled:opacity-60"
                  title="কোনো প্রিন্ট ডায়ালগ ছাড়াই সরাসরি পিডিএফ ফাইল ডাউনলোড করুন"
                >
                  <Download size={15} className="text-rose-600 dark:text-rose-400" />
                  <span>{isExportingDeliveryPdf ? "পিডিএফ প্রস্তুত হচ্ছে..." : "পিডিএফ মোডে সেভ ও ডাউনলোড (.PDF)"}</span>
                </button>

                {/* রেজিস্টার প্রিন্ট বাটন (লে-আউট সহ) */}
                <button
                  type="button"
                  onClick={handlePrintDeliveryRegister}
                  className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-md active:scale-95"
                  title="লেটারহেড ও স্বাক্ষর ব্লকসহ সম্পূর্ণ A4 ল্যান্ডস্কেপ ফরম্যাটে রেজিস্টার প্রিন্ট করুন"
                >
                  <Printer size={15} />
                  <span>বিতরণ রেজিস্টার প্রিন্ট করুন (লে-আউট সহ)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: নষ্ট ও ফেরত মাল (DAMAGED & RETURNED GOODS / WASTAGE LOG)
      ========================================================================= */}
      {activeSubTab === "damaged_returned" && (
        <div className="space-y-6 animate-in fade-in">
          {/* নষ্ট ও ফেরত মাল এন্ট্রি ফরম */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 rounded-xl">
                  <RotateCcw size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-slate-100">
                    নষ্ট ও ফেরত মাল (Damaged & Returned Goods Log)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    অকেজো মালামালের ওয়েস্টেজ ট্র্যাকিং এবং স্টোরে ব্যবহৃত মাল ফেরত জমা
                  </p>
                </div>
              </div>

              <span className="text-xs font-bold px-3 py-1 bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 rounded-lg">
                মোট রেজিস্টার রেকর্ড: {damagedRecords.length} টি
              </span>
            </div>

            <form onSubmit={handleSaveDamagedReturn} className="space-y-4">
              {/* Section 1: মাস্টার হেডার মেটাডাটা (Header / Master Meta Fields) */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700/60 pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
                  <h4 className="text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 uppercase tracking-wide">
                    ১. নষ্ট ও ফেরত লগ রেফারেন্স (Master Log Info)
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                  {/* তারিখ */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      তারিখ <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={damagedMasterMeta.date}
                      onChange={(e) => setDamagedMasterMeta({ ...damagedMasterMeta, date: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-950 shadow-2xs cursor-pointer"
                    />
                  </div>

                  {/* রিপোর্টকারী / প্রদানকারীর নাম ও পদবী */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      রিপোর্টকারী / প্রদানকারীর নাম ও পদবী <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: মো: সাইফুল ইসলাম (ল্যাব ইনচার্জ)"
                      value={damagedMasterMeta.reportedBy}
                      onChange={(e) => setDamagedMasterMeta({ ...damagedMasterMeta, reportedBy: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-950 shadow-2xs"
                    />
                  </div>

                  {/* নষ্ট ও ফেরত লগ রেজিস্টার আইডি */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      নষ্ট ও ফেরত লগ রেজিস্টার আইডি
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: RET-2026-002"
                      value={damagedMasterMeta.logId}
                      onChange={(e) => setDamagedMasterMeta({ ...damagedMasterMeta, logId: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-950 shadow-2xs font-mono"
                    />
                  </div>

                  {/* উৎপত্তিস্থল / বিভাগ */}
                  <div>
                    <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                      উৎপত্তিস্থল / বিভাগ <span className="text-rose-600 font-black">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: নার্সিং স্কিল ল্যাব / ক্লাসরুম ২০২"
                      value={damagedMasterMeta.department}
                      onChange={(e) => setDamagedMasterMeta({ ...damagedMasterMeta, department: e.target.value })}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-950 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: একাধিক মালামাল ফেরত ও লগ ডায়নামিক সারি (Multi-Item Dynamic Return Rows) */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-2 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
                    <h4 className="text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 uppercase tracking-wide">
                      ২. ফেরত ও নষ্ট মালামালের তালিকা ({damagedReturnRows.length}টি পণ্য)
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddDamagedReturnRow}
                    className="bg-rose-700 hover:bg-rose-800 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs active:scale-95"
                  >
                    <Plus size={14} /> + আরও খাত যোগ করুন
                  </button>
                </div>

                {/* ডায়নামিক রো সমূহ */}
                <div className="space-y-3">
                  {damagedReturnRows.map((row, index) => {
                    const currentInventoryItem = inventoryList.find((it) => it.code === row.itemCode);

                    return (
                      <div
                        key={row.id}
                        className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-3.5 rounded-xl shadow-2xs space-y-2 transition hover:border-rose-400"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                          {/* ক্রমিক নং */}
                          <div className="sm:col-span-1 flex items-center justify-center pb-2">
                            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-slate-100 font-mono font-black text-xs flex items-center justify-center border border-slate-200 dark:border-slate-700">
                              #{index + 1}
                            </span>
                          </div>

                          {/* মালামালের নাম ও কোড */}
                          <div className="sm:col-span-4">
                            <label className="block text-xs font-black text-slate-950 dark:text-slate-100 mb-1">
                              মালামালের নাম ও কোড <span className="text-rose-600 font-black">*</span>
                            </label>
                            <select
                              required
                              value={row.itemCode}
                              onChange={(e) => handleDamagedReturnRowChange(row.id, "itemCode", e.target.value)}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 dark:text-white outline-none cursor-pointer transition focus:border-rose-600 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-950 shadow-2xs"
                            >
                              <option value="">-- আইটেম নির্বাচন করুন --</option>
                              {inventoryList.map((it) => (
                                <option key={it.code} value={it.code}>
                                  {it.name} [{it.code}] — বর্তমান স্টক: {it.quantity} {it.unit}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* লগিং ধরণ */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-black text-slate-950 dark:text-slate-100 mb-1">
                              লগিং ধরণ <span className="text-rose-600 font-black">*</span>
                            </label>
                            <select
                              value={row.type}
                              onChange={(e) => handleDamagedReturnRowChange(row.id, "type", e.target.value)}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 dark:text-white outline-none cursor-pointer transition focus:border-rose-600 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-950 shadow-2xs"
                            >
                              <option value="নষ্ট ও অকেজো">নষ্ট ও অকেজো</option>
                              <option value="মেরামত ও ব্যবহারযোগ্য">মেরামত ও ব্যবহারযোগ্য</option>
                              <option value="স্টোরে ফেরত">স্টোরে ফেরত</option>
                            </select>
                          </div>

                          {/* পরিমাণ ও একক */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-black text-slate-950 dark:text-slate-100 mb-1">
                              পরিমাণ ও একক <span className="text-rose-600 font-black">*</span>
                            </label>
                            <div className="flex items-center">
                              <input
                                type="number"
                                min="1"
                                required
                                value={row.quantity}
                                onChange={(e) => handleDamagedReturnRowChange(row.id, "quantity", Number(e.target.value))}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-l-xl text-xs sm:text-sm font-mono font-black text-slate-950 dark:text-white outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-950 shadow-2xs"
                              />
                              <span className="bg-slate-100 dark:bg-slate-800 border-y border-r border-slate-300 dark:border-slate-700 px-2.5 py-2.5 rounded-r-xl text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0">
                                {row.unit || "পিস"}
                              </span>
                            </div>
                          </div>

                          {/* কারণ / মন্তব্য */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-black text-slate-950 dark:text-slate-100 mb-1">
                              কারণ / মন্তব্য
                            </label>
                            <input
                              type="text"
                              placeholder="যেমন: ক্ষতিগ্রস্থ / জমা"
                              value={row.reason}
                              onChange={(e) => handleDamagedReturnRowChange(row.id, "reason", e.target.value)}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal outline-none transition focus:border-rose-600 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-950 shadow-2xs"
                            />
                          </div>

                          {/* ডিলিট বাটন */}
                          <div className="sm:col-span-1 flex justify-center pb-1">
                            <button
                              type="button"
                              disabled={damagedReturnRows.length <= 1}
                              onClick={() => handleRemoveDamagedReturnRow(row.id)}
                              className="text-slate-400 hover:text-rose-600 p-2.5 rounded-xl transition hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                              title="এই পণ্য সারিটি মুছে ফেলুন"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>

                        {/* লাইভ তথ্য নোটিশ */}
                        {currentInventoryItem && (
                          <div className="p-2 rounded-lg border bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                            <div className="flex items-center gap-2">
                              <span>খাত: <strong className="text-slate-950 dark:text-white">{currentInventoryItem.category}</strong></span>
                              <span>|</span>
                              <span>বর্তমান মজুদ: <strong className="text-teal-700 dark:text-teal-400 font-mono">{currentInventoryItem.quantity} {currentInventoryItem.unit}</strong></span>
                            </div>
                            <span className="text-[11px] font-semibold text-slate-500">
                              {row.type === "স্টোরে ফেরত" ? "✓ স্টকে পুনরায় যুক্ত হবে" : row.type === "নষ্ট ও অকেজো" ? "⚠ স্ক্র্যাপ লগে সংরক্ষিত ও সমন্বয়" : "ℹ মেরামতের জন্য তালিকাভুক্ত"}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* সাবমিট বাটন */}
              <div className="flex items-center justify-between pt-2">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  মোট ফেরত আইটেম: <strong className="text-slate-950 dark:text-white">{damagedReturnRows.length} টি</strong> | 
                  মোট পরিমাণ: <strong className="text-slate-950 dark:text-white font-mono">{damagedReturnRows.reduce((sum, r) => sum + Number(r.quantity || 0), 0)} টি</strong>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSaveDamagedReturn(e);
                  }}
                  className="bg-rose-700 hover:bg-rose-800 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition cursor-pointer text-sm active:scale-95"
                >
                  <BadgeAlert size={16} /> রেকর্ড সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>

          {/* =========================================================================
              নষ্ট ও ফেরত মালামালের পর্যায়ক্রমিক হিসাব ও অ্যানালিটিক্স প্যানেল (Capture 02 Analytics)
          ========================================================================= */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 gap-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 rounded-xl">
                  <BarChart3 size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-slate-100 flex items-center gap-2">
                    নষ্ট ও ফেরত মালামালের পর্যায়ক্রমিক হিসাব ও অ্যানালিটিক্স
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    দৈনিক, তারিখ পরিসীমা, মাসিক ও বাৎসরিক ফিল্টারে নষ্ট, ফেরত ও মেরামতযোগ্য মালামালের হিসাব
                  </p>
                </div>
              </div>

              {/* সময়কাল নির্বাচনকারী বাটন গ্রুপ */}
              <div className="flex flex-wrap items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl gap-1">
                <button
                  type="button"
                  onClick={() => setDamagedAnalyticsPeriod("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    damagedAnalyticsPeriod === "all"
                      ? "bg-white dark:bg-slate-900 text-rose-800 dark:text-rose-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  সকল রেকর্ড
                </button>

                <button
                  type="button"
                  onClick={() => setDamagedAnalyticsPeriod("daily")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    damagedAnalyticsPeriod === "daily"
                      ? "bg-white dark:bg-slate-900 text-rose-800 dark:text-rose-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  দৈনিক হিসাব (আজ)
                </button>

                <button
                  type="button"
                  onClick={() => setDamagedAnalyticsPeriod("range")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    damagedAnalyticsPeriod === "range"
                      ? "bg-white dark:bg-slate-900 text-rose-800 dark:text-rose-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  তারিখ পরিসীমা
                </button>

                <button
                  type="button"
                  onClick={() => setDamagedAnalyticsPeriod("monthly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    damagedAnalyticsPeriod === "monthly"
                      ? "bg-white dark:bg-slate-900 text-rose-800 dark:text-rose-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  মাসিক হিসাব
                </button>

                <button
                  type="button"
                  onClick={() => setDamagedAnalyticsPeriod("yearly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    damagedAnalyticsPeriod === "yearly"
                      ? "bg-white dark:bg-slate-900 text-rose-800 dark:text-rose-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  বাৎসরিক হিসাব
                </button>
              </div>
            </div>

            {/* ফিল্টার কন্ট্রোল সারি (সার্চ, লগিং ধরণ ও তারিখ/মাস/বছর কন্ট্রোল) */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* সার্চ ইনপুট ও অ্যাকশন কন্ট্রোলসমূহ (Capture 57_2 & 58_2) */}
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[320px]">
                <div className="relative flex-1 min-w-[200px]">
                  <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    ref={damagedSearchInputRef}
                    type="text"
                    placeholder="খুঁজুন (আইডি, পণ্য, কোড, বিভাগ, কারণ)..."
                    value={damagedSearch}
                    onChange={(e) => setDamagedSearch(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 pl-8 pr-8 py-1.5 rounded-xl text-xs font-bold text-slate-950 dark:text-white outline-none focus:border-rose-600 shadow-2xs"
                  />
                  {damagedSearch && (
                    <button
                      type="button"
                      onClick={handleClearDamagedSearch}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      title="সার্চ লেখা মুছুন"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Button 1: [✕ সার্চ মুছুন] */}
                <button
                  type="button"
                  onClick={handleClearDamagedSearch}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                  title="নষ্ট ও ফেরত মালামালের সার্চ ফিল্টার অবিলম্বে মুছুন"
                >
                  <X size={12} className="text-slate-500 dark:text-slate-400" />
                  <span>সার্চ মুছুন</span>
                </button>

                {/* Button 2: [🔒 🗑️ তথ্য মুছুন (লক রিসেট)] */}
                <button
                  type="button"
                  onClick={() => openSecurityResetModal("damaged_returned")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                  title="পাসওয়ার্ড-সুরক্ষিত নষ্ট ও ফেরত মালামাল রেকর্ড রিসেট (Capture 58_2)"
                >
                  <Lock size={12} className="text-rose-600 dark:text-rose-400" />
                  <Trash2 size={12} className="text-rose-600 dark:text-rose-400" />
                  <span>তথ্য মুছুন (লক রিসেট)</span>
                </button>
              </div>

              {/* লগিং ধরণ ফিল্টার ড্রপডাউন */}
              <div className="flex items-center gap-1.5">
                <span className="font-black text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  লগিং ধরণ:
                </span>
                <select
                  value={damagedTypeFilter}
                  onChange={(e) => setDamagedTypeFilter(e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-950 dark:text-white outline-none focus:border-rose-600 shadow-2xs cursor-pointer"
                >
                  <option value="সকল ধরণ">সকল ধরণ</option>
                  <option value="নষ্ট ও অকেজো">নষ্ট ও অকেজো</option>
                  <option value="মেরামত ও ব্যবহারযোগ্য">মেরামত ও ব্যবহারযোগ্য</option>
                  <option value="স্টোরে ফেরত">স্টোরে ফেরত</option>
                </select>
              </div>

              {/* তারিখ ইনপুটসমূহ */}
              <div className="flex flex-wrap items-center gap-2">
                {damagedAnalyticsPeriod === "range" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl shadow-2xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300">হতে:</span>
                      <input
                        type="date"
                        value={damagedStartDate}
                        onChange={(e) => setDamagedStartDate(e.target.value)}
                        className="bg-transparent font-bold text-slate-950 dark:text-white outline-none focus:border-rose-600 text-xs shadow-2xs cursor-pointer font-mono"
                      />
                      <span className="text-[11px] font-mono font-bold text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                        {formatDateDDMMYYYY(damagedStartDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl shadow-2xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300">পর্যন্ত:</span>
                      <input
                        type="date"
                        value={damagedEndDate}
                        onChange={(e) => setDamagedEndDate(e.target.value)}
                        className="bg-transparent font-bold text-slate-950 dark:text-white outline-none focus:border-rose-600 text-xs shadow-2xs cursor-pointer font-mono"
                      />
                      <span className="text-[11px] font-mono font-bold text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                        {formatDateDDMMYYYY(damagedEndDate)}
                      </span>
                    </div>
                  </div>
                )}

                {damagedAnalyticsPeriod === "daily" && (
                  <div className="flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900 font-bold text-xs">
                    <Calendar size={13} />
                    <span>আজকের তারিখ: <strong className="font-mono text-rose-950 dark:text-rose-100">{formatDateDDMMYYYY(new Date().toISOString().split("T")[0])}</strong></span>
                  </div>
                )}

                {damagedAnalyticsPeriod === "monthly" && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">মাস:</span>
                    <input
                      type="month"
                      value={damagedMonth}
                      onChange={(e) => setDamagedMonth(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-rose-600 text-xs shadow-2xs cursor-pointer"
                    />
                  </div>
                )}

                {damagedAnalyticsPeriod === "yearly" && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">সাল:</span>
                    <select
                      value={damagedYear}
                      onChange={(e) => setDamagedYear(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-rose-600 text-xs shadow-2xs cursor-pointer"
                    >
                      {[2024, 2025, 2026, 2027, 2028].map((y) => (
                        <option key={y} value={y.toString()}>
                          {y} সাল
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* ৩টি ডায়নামিক সামারি মেট্রিক কার্ড (3 Summary Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              {/* কার্ড ১: মোট নষ্ট/ফেরত চালান বা লগ সংখ্যা */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    মোট নষ্ট/ফেরত চালান বা লগ সংখ্যা
                  </p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-rose-800 dark:text-rose-400 mt-1">
                    {damagedSummaryMetrics.totalLogs} <span className="text-xs font-sans font-bold">টি</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    নির্বাচিত পর্যায়ক্রমিক পরিসীমায়
                  </p>
                </div>
                <div className="p-3 bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 rounded-xl">
                  <FileText size={22} />
                </div>
              </div>

              {/* কার্ড ২: মোট নষ্ট ও অকেজো পরিমাণ */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    মোট নষ্ট ও অকেজো পরিমাণ
                  </p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-rose-700 dark:text-rose-400 mt-1">
                    {damagedSummaryMetrics.damagedQty}{" "}
                    <span className="text-xs font-sans font-bold">টি/একক</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    স্ক্র্যাপ ও বাতিলকৃত সামগ্রী
                  </p>
                </div>
                <div className="p-3 bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 rounded-xl">
                  <AlertTriangle size={22} />
                </div>
              </div>

              {/* কার্ড ৩: মোট স্টোরে ফেরত ও মেরামতযোগ্য পরিমাণ */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    মোট স্টোরে ফেরত ও মেরামতযোগ্য পরিমাণ
                  </p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400 mt-1">
                    {damagedSummaryMetrics.returnedRepairedQty}{" "}
                    <span className="text-xs font-sans font-bold">টি/একক</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    পুনঃব্যবহার ও মেরামতযোগ্য সামগ্রী
                  </p>
                </div>
                <div className="p-3 bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 rounded-xl">
                  <RotateCcw size={22} />
                </div>
              </div>
            </div>
          </div>

          {/* নষ্ট ও ফেরত মালামালের স্থায়ী লগ রেজিস্টার টেবিল (Capture 02 Table) */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 gap-3">
              <div className="flex items-center gap-2">
                <RotateCcw size={18} className="text-rose-700 dark:text-rose-400" />
                <h3 className="text-sm font-black text-slate-950 dark:text-slate-100">
                  নষ্ট ও ফেরত মালামালের স্থায়ী লগ রেজিস্টার
                </h3>
                <span className="text-xs font-bold px-2 py-0.5 bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 rounded-lg">
                  {filteredDamagedRecords.length} টি রেকর্ড
                </span>
              </div>

              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                সময়কাল:{" "}
                <span className="text-rose-700 dark:text-rose-400 font-mono font-bold">
                  {damagedAnalyticsPeriod === "daily"
                    ? `দৈনিক (${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])})`
                    : damagedAnalyticsPeriod === "range"
                    ? `${formatDateDDMMYYYY(damagedStartDate)} হতে ${formatDateDDMMYYYY(damagedEndDate)}`
                    : damagedAnalyticsPeriod === "monthly"
                    ? `মাসিক (${damagedMonth})`
                    : damagedAnalyticsPeriod === "yearly"
                    ? `বাৎসরিক (${damagedYear} সাল)`
                    : "সকল সময়কাল"}
                </span>
              </div>
            </div>

            {/* টেবিল - যথাযথ ১০টি কলাম কঠোরভাবে ক্রমানুসারে */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/90 dark:bg-slate-800 text-slate-950 dark:text-slate-100 font-black border-b border-slate-200 dark:border-slate-700 text-xs">
                    <th className="p-3 w-10 text-center">ক্র.</th>
                    <th className="p-3 text-center">তারিখ</th>
                    <th className="p-3">রিপোর্টকারী / প্রদানকারীর নাম ও পদবী</th>
                    <th className="p-3">নষ্ট ও ফেরত লগ রেজিস্টার আইডি</th>
                    <th className="p-3">মালামালের নাম ও কোড</th>
                    <th className="p-3">উৎপত্তিস্থল / বিভাগ</th>
                    <th className="p-3 text-center">লগিং ধরণ</th>
                    <th className="p-3 text-center">পরিমাণ ও একক</th>
                    <th className="p-3">কারণ / মন্তব্য</th>
                    <th className="p-3 text-center">স্ট্যাটাস / অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredDamagedRecords.map((rec, idx) => {
                    const isDamaged = rec.type.includes("নষ্ট") || rec.type.includes("অকেজো");
                    const isRepair = rec.type.includes("মেরামত");
                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                        {/* ১. ক্র. */}
                        <td className="p-3 text-center text-slate-400 font-mono font-bold">{idx + 1}</td>

                        {/* ২. তারিখ */}
                        <td className="p-3 text-center text-slate-950 dark:text-white font-mono font-bold whitespace-nowrap">
                          {formatDateDDMMYYYY(rec.date)}
                        </td>

                        {/* ৩. রিপোর্টকারী / প্রদানকারীর নাম ও পদবী */}
                        <td className="p-3 font-bold text-slate-950 dark:text-slate-100">
                          {rec.reportedBy}
                        </td>

                        {/* ৪. নষ্ট ও ফেরত লগ রেজিস্টার আইডি */}
                        <td className="p-3">
                          <div className="font-mono font-bold text-rose-800 dark:text-rose-400">{rec.id}</div>
                        </td>

                        {/* ৫. মালামালের নাম ও কোড */}
                        <td className="p-3">
                          <div className="font-bold text-slate-950 dark:text-slate-100">{rec.itemName}</div>
                          <div className="text-[10px] text-indigo-700 dark:text-indigo-400 font-mono font-bold">
                            কোড: {rec.itemCode}
                          </div>
                        </td>

                        {/* ৬. উৎপত্তিস্থল / বিভাগ */}
                        <td className="p-3 font-bold text-slate-900 dark:text-slate-200">
                          {rec.department}
                        </td>

                        {/* ৭. লগিং ধরণ (Logging Type Badge) */}
                        <td className="p-3 text-center">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black inline-block whitespace-nowrap ${
                              isDamaged
                                ? "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200 border border-rose-300 dark:border-rose-800"
                                : isRepair
                                ? "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800"
                                : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800"
                            }`}
                          >
                            {rec.type}
                          </span>
                        </td>

                        {/* ৮. পরিমাণ ও একক */}
                        <td className="p-3 text-center font-mono font-black text-slate-950 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/50">
                          {rec.quantity} {rec.unit}
                        </td>

                        {/* ৯. কারণ / মন্তব্য */}
                        <td className="p-3 text-slate-700 dark:text-slate-300 max-w-[200px]">
                          <div className="font-medium">{rec.reason || "—"}</div>
                        </td>

                        {/* ১০. স্ট্যাটাস / অ্যাকশন */}
                        <td className="p-3 text-center">
                          <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 px-2 py-0.5 rounded-full text-[10px] font-black inline-block">
                            {rec.actionTaken || rec.condition || "লগ সংরক্ষিত"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredDamagedRecords.length === 0 && (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-slate-400 font-medium">
                        কোনো নষ্ট বা ফেরত মালের রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                </tbody>

                {/* টেবিল ফুটার সামারি সারি */}
                {filteredDamagedRecords.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-100/95 dark:bg-slate-800/90 font-black text-slate-950 dark:text-slate-100 border-t-2 border-slate-300 dark:border-slate-700 text-xs">
                      <td colSpan={7} className="p-3 text-right">
                        <span>মোট নষ্ট ও ফেরত লগ চালান: <strong className="text-rose-800 dark:text-rose-400 font-mono text-sm">{filteredDamagedRecords.length} টি</strong> | সর্বমোট মালামাল:</span>
                      </td>
                      <td className="p-3 text-center bg-rose-50 dark:bg-rose-950/70 text-rose-900 dark:text-rose-300 font-mono font-black text-sm border-x border-rose-200 dark:border-rose-900">
                        {filteredDamagedRecords.reduce((sum, r) => sum + r.quantity, 0)} টি
                      </td>
                      <td colSpan={2} className="p-3 text-slate-500 text-[11px] font-bold">
                        (ফিল্টার অনুযায়ী মোট হিসাব)
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* বটম অ্যাকশন বার ও বাটনসমূহ (Bottom Action Buttons) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 font-medium">
              <div>
                প্রদর্শিত লগ রেকর্ড: <strong className="text-slate-950 dark:text-slate-100">{filteredDamagedRecords.length} টি</strong> | 
                সর্বমোট মালামাল: <strong className="text-slate-950 dark:text-slate-100">{filteredDamagedRecords.reduce((sum, r) => sum + r.quantity, 0)} টি</strong> | 
                ধরণ: <strong className="text-rose-700 dark:text-rose-400">{damagedTypeFilter}</strong> | 
                সময়কাল: <strong className="text-rose-700 dark:text-rose-400 font-mono font-bold">{damagedAnalyticsPeriod === "daily" ? `আজ (${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])})` : damagedAnalyticsPeriod === "range" ? `${formatDateDDMMYYYY(damagedStartDate)} হতে ${formatDateDDMMYYYY(damagedEndDate)}` : damagedAnalyticsPeriod === "monthly" ? damagedMonth : damagedAnalyticsPeriod === "yearly" ? `${damagedYear} সাল` : "সকল সময়কাল"}</strong>
              </div>

              <div className="flex items-center gap-2.5">
                {/* সরাসরি ক্লায়েন্ট-সাইড অফলাইন পিডিএফ ডাউনলোড বাটন */}
                <button
                  type="button"
                  onClick={handleDownloadDamagedPDF}
                  disabled={isExportingDamagedPdf}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-2xs active:scale-95 disabled:opacity-60"
                  title="কোনো প্রিন্ট ডায়ালগ ছাড়াই সরাসরি পিডিএফ ফাইল ডাউনলোড করুন"
                >
                  <Download size={15} className="text-rose-600 dark:text-rose-400" />
                  <span>{isExportingDamagedPdf ? "পিডিএফ প্রস্তুত হচ্ছে..." : "পিডিএফ মোডে সেভ ও ডাউনলোড (.PDF)"}</span>
                </button>

                {/* রেজিস্টার প্রিন্ট বাটন (লে-আউট সহ) */}
                <button
                  type="button"
                  onClick={handlePrintDamagedRegister}
                  className="bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-md active:scale-95"
                  title="লেটারহেড ও ৪টি স্বাক্ষর ব্লকসহ সম্পূর্ণ A4 ল্যান্ডস্কেপ ফরম্যাটে রেজিস্টার প্রিন্ট করুন"
                >
                  <Printer size={15} />
                  <span>রেজিস্টার প্রিন্ট করুন (লে-আউট সহ)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 4: অডিট রিপোর্ট (AUDIT REPORT & PHYSICAL STOCK VERIFICATION)
      ========================================================================= */}
      {activeSubTab === "audit_report" && (
        <div className="space-y-6 animate-in fade-in">
          {/* ১. অডিট হেডার প্যানেল */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="p-2.5 bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 rounded-xl">
                <ClipboardCheck size={22} />
              </span>
              <div>
                <h3 className="text-base font-black text-slate-950 dark:text-slate-100 flex items-center gap-2">
                  ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশন রিপোর্ট
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {INSTITUTE_CONFIG.name} — বার্ষিক ও পর্যায়ক্রমিক স্টোর নিরীক্ষা ও ফিজিক্যাল স্টক ভেরিফিকেশন
                </p>
              </div>
            </div>
          </div>

          {/* ২. পর্যায়ক্রমিক হিসাব ও অ্যানালিটিক্স প্যানেল (Periodic Summary Analytics Panel) */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 gap-3">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 rounded-xl">
                  <BarChart3 size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-black text-slate-950 dark:text-slate-100">
                    পর্যায়ক্রমিক নিরীক্ষা ও ইনভেনটরি অ্যানালিটিক্স
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    দৈনিক, তারিখ পরিসীমা, মাসিক ও বাৎসরিক ফিল্টারে প্রারম্ভিক, প্রাপ্তি, বিতরণ ও সমাপনী জের বিশ্লেষণ
                  </p>
                </div>
              </div>

              {/* Periodic Tabs (দৈনিক, তারিখ পরিসীমা, মাসিক, বাৎসরিক, সকল রেকর্ড) */}
              <div className="flex flex-wrap items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl gap-1">
                <button
                  type="button"
                  onClick={() => setAuditPeriod("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    auditPeriod === "all"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  সকল অডিট রেকর্ড
                </button>

                <button
                  type="button"
                  onClick={() => setAuditPeriod("daily")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    auditPeriod === "daily"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  দৈনিক হিসাব (আজ)
                </button>

                <button
                  type="button"
                  onClick={() => setAuditPeriod("range")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    auditPeriod === "range"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  তারিখ পরিসীমা
                </button>

                <button
                  type="button"
                  onClick={() => setAuditPeriod("monthly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    auditPeriod === "monthly"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  মাসিক হিসাব
                </button>

                <button
                  type="button"
                  onClick={() => setAuditPeriod("yearly")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    auditPeriod === "yearly"
                      ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  বাৎসরিক হিসাব
                </button>
              </div>
            </div>

            {/* ফিল্টার কন্ট্রোল সারি (সার্চ, খাত নির্বাচন ও তারিখ পরিসীমা ইনপুটসমূহ) */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* সার্চ ইনপুট ও অ্যাকশন কন্ট্রোলসমূহ (Capture 57_2 & 60) */}
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[320px]">
                <div className="relative flex-1 min-w-[200px]">
                  <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    ref={auditSearchInputRef}
                    type="text"
                    placeholder="খুঁজুন (পণ্যের নাম, আইটেম কোড, রুম নম্বর)..."
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 pl-8 pr-8 py-1.5 rounded-xl text-xs font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 shadow-2xs"
                  />
                  {auditSearch && (
                    <button
                      type="button"
                      onClick={handleClearAuditSearch}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      title="সার্চ লেখা মুছুন"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Button 1: [✕ সার্চ মুছুন] */}
                <button
                  type="button"
                  onClick={handleClearAuditSearch}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                  title="অডিট রিপোর্ট সার্চ ফিল্টার অবিলম্বে মুছুন"
                >
                  <X size={12} className="text-slate-500 dark:text-slate-400" />
                  <span>সার্চ মুছুন</span>
                </button>

                {/* Button 2: [🔒 🗑️ তথ্য মুছুন (লক রিসেট)] */}
                <button
                  type="button"
                  onClick={() => openSecurityResetModal("audit_report")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 whitespace-nowrap"
                  title="পাসওয়ার্ড-সুরক্ষিত অডিট রেকর্ড রিসেট (Capture 60)"
                >
                  <Lock size={12} className="text-rose-600 dark:text-rose-400" />
                  <Trash2 size={12} className="text-rose-600 dark:text-rose-400" />
                  <span>তথ্য মুছুন (লক রিসেট)</span>
                </button>
              </div>

              {/* খাত ফিল্টার ড্রপডাউন */}
              <div className="flex items-center gap-1.5">
                <span className="font-black text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  খাত / ক্যাটাগরি:
                </span>
                <select
                  value={auditCategory}
                  onChange={(e) => setAuditCategory(e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 shadow-2xs cursor-pointer"
                >
                  <option value="সব খাত">সব খাত (সকল মালামাল)</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* তারিখ ইনপুটসমূহ (Periodic Date Inputs) */}
              <div className="flex flex-wrap items-center gap-2">
                {auditPeriod === "range" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-700 dark:text-slate-300">হতে:</span>
                      <input
                        type="date"
                        value={auditStartDate}
                        onChange={(e) => setAuditStartDate(e.target.value)}
                        className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs shadow-2xs cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-700 dark:text-slate-300">পর্যন্ত:</span>
                      <input
                        type="date"
                        value={auditEndDate}
                        onChange={(e) => setAuditEndDate(e.target.value)}
                        className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs shadow-2xs cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {auditPeriod === "daily" && (
                  <div className="flex items-center gap-1.5 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 px-3 py-1.5 rounded-xl border border-teal-200 dark:border-teal-900 font-bold text-xs">
                    <Calendar size={13} />
                    <span>আজকের তারিখ: {new Date().toISOString().split("T")[0]}</span>
                  </div>
                )}

                {auditPeriod === "monthly" && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">মাস:</span>
                    <input
                      type="month"
                      value={auditMonth}
                      onChange={(e) => setAuditMonth(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs shadow-2xs cursor-pointer"
                    />
                  </div>
                )}

                {auditPeriod === "yearly" && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">সাল:</span>
                    <select
                      value={auditYear}
                      onChange={(e) => setAuditYear(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-xl font-bold text-slate-950 dark:text-white outline-none focus:border-teal-600 text-xs shadow-2xs cursor-pointer"
                    >
                      {[2024, 2025, 2026, 2027, 2028].map((y) => (
                        <option key={y} value={y.toString()}>
                          {y} সাল
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* ৪টি ডায়নামিক সামারি মেট্রিক কার্ড (4 Summary Metric Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 pt-1">
              {/* কার্ড ১: মোট নিরীক্ষিত পণ্যের প্রকারভেদ */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    মোট নিরীক্ষিত পণ্যের প্রকারভেদ
                  </p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-teal-800 dark:text-teal-300 mt-1">
                    {auditSummaryMetrics.totalVariants} <span className="text-xs font-sans font-bold">টি আইটেম</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">সব ক্যাটাগরি সমন্বিত</p>
                </div>
                <div className="p-3 bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 rounded-xl">
                  <Boxes size={22} />
                </div>
              </div>

              {/* কার্ড ২: মোট প্রারম্ভিক ও ক্রয়কৃত প্রাপ্তি */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    মোট প্রারম্ভিক ও ক্রয়কৃত প্রাপ্তি
                  </p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400 mt-1">
                    {auditSummaryMetrics.totalOpeningReceived}{" "}
                    <span className="text-xs font-sans font-bold">টি একক</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">প্রারম্ভিক জের ও ক্রয় প্রাপ্তি</p>
                </div>
                <div className="p-3 bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 rounded-xl">
                  <TrendingUp size={22} />
                </div>
              </div>

              {/* কার্ড ৩: মোট বিতরণ ও নষ্ট সামগ্রী */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    মোট বিতরণ ও নষ্ট সামগ্রী
                  </p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-indigo-700 dark:text-indigo-400 mt-1">
                    {auditSummaryMetrics.totalDistributedDamaged}{" "}
                    <span className="text-xs font-sans font-bold">টি একক</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">বিতরণকৃত ও বিনষ্ট সামগ্রী</p>
                </div>
                <div className="p-3 bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 rounded-xl">
                  <Truck size={22} />
                </div>
              </div>

              {/* কার্ড ৪: সমাপনী শারীরিক মজুদ */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    সমাপনী শারীরিক মজুদ
                  </p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-slate-950 dark:text-white mt-1">
                    {auditSummaryMetrics.totalPhysicalUnits}{" "}
                    <span className="text-xs font-sans font-bold">টি একক</span>
                  </p>
                  <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold mt-0.5">
                    মূল্য: ৳{auditSummaryMetrics.totalAuditedValue.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 rounded-xl">
                  <ClipboardCheck size={22} />
                </div>
              </div>
            </div>

            {/* ৭-ধাপের ইনভেনটরি রিকনসিলিয়েশন ও গাণিতিক সূত্রাবলী প্যানেল */}
            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowAuditFormula(!showAuditFormula)}
                className="flex items-center gap-2 text-xs font-black text-teal-800 dark:text-teal-300 hover:text-teal-950 dark:hover:text-white transition cursor-pointer"
              >
                <Calculator size={14} className="text-teal-700 dark:text-teal-400" />
                <span>৭-ধাপের ইনভেনটরি অডিট হিসাবায়ন সূত্রাবলী (Audit Calculation Formula Guide)</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 font-bold">
                  {showAuditFormula ? "লুকান ▲" : "দেখুন ▼"}
                </span>
              </button>

              {showAuditFormula && (
                <div className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-teal-200 dark:border-teal-900/60 space-y-3 text-xs animate-in fade-in">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800 font-black text-slate-950 dark:text-slate-100">
                    <Info size={15} className="text-teal-700 dark:text-teal-400" />
                    <span>অডিট টেবিলের কলাম সমূহের জন্য নির্ধারিত ৭টি গাণিতিক রিকনসিলিয়েশন সূত্র:</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 font-mono">
                    <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs">
                      <span className="text-[11px] font-sans font-black text-teal-800 dark:text-teal-300 block mb-1">
                        ১. প্রারম্ভিক জের (Opening Balance)
                      </span>
                      <code className="text-[11px] text-slate-900 dark:text-slate-200 font-bold block">
                        openingBalance = previousMonthClosingBalance
                      </code>
                      <span className="text-[10px] font-sans text-slate-500 mt-1 block">পূর্বের মাসের সমাপনী জের</span>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs">
                      <span className="text-[11px] font-sans font-black text-emerald-800 dark:text-emerald-300 block mb-1">
                        ২. বর্তমান সময়ের ক্রয়/প্রাপ্তি
                      </span>
                      <code className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold block">
                        currentReceived = item.receivedQuantity
                      </code>
                      <span className="text-[10px] font-sans text-slate-500 mt-1 block">চলতি মেয়াদে চালানের নতুন প্রাপ্তি</span>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs">
                      <span className="text-[11px] font-sans font-black text-blue-800 dark:text-blue-300 block mb-1">
                        ৩. মোট পরিমাণ (উপলব্ধ স্টক)
                      </span>
                      <code className="text-[11px] text-blue-700 dark:text-blue-400 font-bold block">
                        totalQuantity = openingBalance + currentReceived
                      </code>
                      <span className="text-[10px] font-sans text-slate-500 mt-1 block">বর্তমান সময়ে স্টোরে লভ্য মোট পরিমাণ</span>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs">
                      <span className="text-[11px] font-sans font-black text-slate-800 dark:text-slate-300 block mb-1">
                        ৪. পূর্ববর্তী মজুদ (Previous Stock)
                      </span>
                      <code className="text-[11px] text-slate-700 dark:text-slate-300 font-bold block">
                        previousLifetimeStock = item.cumulativePurchasesBefore
                      </code>
                      <span className="text-[10px] font-sans text-slate-500 mt-1 block">প্রতিষ্ঠানের শুরু হতে পূর্বের মোট ক্রয়</span>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-teal-200 dark:border-teal-800 shadow-2xs">
                      <span className="text-[11px] font-sans font-black text-teal-800 dark:text-teal-300 block mb-1">
                        ৫. মোট মজুদের পরিমাণ (সর্বমোট ক্রয়)
                      </span>
                      <code className="text-[11px] text-teal-700 dark:text-teal-400 font-bold block">
                        totalCumulativeStock = previousLifetimeStock + currentReceived
                      </code>
                      <span className="text-[10px] font-sans text-slate-500 mt-1 block">প্রতিষ্ঠানের শুরু হতে বর্তমান পর্যন্ত মোট ক্রয়</span>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs">
                      <span className="text-[11px] font-sans font-black text-rose-800 dark:text-rose-300 block mb-1">
                        ৬. বিতরণ ও নষ্ট মালামাল
                      </span>
                      <code className="text-[11px] text-indigo-700 dark:text-indigo-400 font-bold block">
                        distributed + damaged
                      </code>
                      <span className="text-[10px] font-sans text-slate-500 mt-1 block">বিভাগীয় বিতরণ + অকেজো বিনষ্ট মালামাল</span>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-teal-300 dark:border-teal-700 shadow-2xs md:col-span-2 lg:col-span-3">
                      <span className="text-[11px] font-sans font-black text-teal-900 dark:text-teal-200 block mb-1">
                        ৭. সমাপনী জের (Closing Balance - পরবর্তী মাসের প্রারম্ভিক জের)
                      </span>
                      <code className="text-xs text-teal-800 dark:text-teal-300 font-black block">
                        closingBalance = totalQuantity - (distributed + damaged)
                      </code>
                      <span className="text-[10px] font-sans text-slate-600 dark:text-slate-400 mt-1 block">
                        উপলব্ধ স্টক হতে বিতরণ ও নষ্ট বাদ দিয়ে চূড়ান্ত ফিজিক্যাল ব্যালেন্স (যা পরবর্তী মাসের প্রারম্ভিক জের হবে)
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ৩. খাতভিত্তিক নিরীক্ষিত ইনভেনটরি ও সম্পদের মূল্যায়ন টেবিল (Capture 05_2 Restructured Table) */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 gap-3">
              <div className="flex items-center gap-2">
                <Boxes size={18} className="text-teal-800 dark:text-teal-400" />
                <h3 className="text-sm font-black text-slate-950 dark:text-slate-100">
                  খাতভিত্তিক নিরীক্ষিত ইনভেনটরি ও সম্পদের মূল্যায়ন
                </h3>
                <span className="text-xs font-bold px-2 py-0.5 bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 rounded-lg">
                  {auditCalculatedRows.length} টি আইটেম
                </span>
              </div>

              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                সময়কাল:{" "}
                <span className="text-teal-800 dark:text-teal-300 font-bold">
                  {auditPeriod === "daily"
                    ? `দৈনিক (${new Date().toISOString().split("T")[0]})`
                    : auditPeriod === "range"
                    ? `${auditStartDate} হতে ${auditEndDate}`
                    : auditPeriod === "monthly"
                    ? `মাসিক (${auditMonth})`
                    : auditPeriod === "yearly"
                    ? `বাৎসরিক (${auditYear})`
                    : "সকল অডিট সময়কাল"}
                </span>{" "}
                | খাত: <span className="text-slate-950 dark:text-white font-bold">{auditCategory}</span>
              </div>
            </div>

            {/* টেবিল - ১১টি কলাম কঠোরভাবে ক্রমানুসারে (Capture 05_2 Sequence) */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/90 dark:bg-slate-800 text-slate-950 dark:text-slate-100 font-black border-b border-slate-200 dark:border-slate-700 text-xs">
                    <th className="p-3 w-10 text-center">ক্র.</th>
                    <th className="p-3 min-w-[200px]">পণ্যের নাম</th>
                    <th className="p-3 text-center">প্রারম্ভিক জের</th>
                    <th className="p-3 text-center">ক্রয়/প্রাপ্তি</th>
                    <th className="p-3 text-center">মোট পরিমাণ</th>
                    <th className="p-3 text-center">পূর্ববর্তী মজুদ</th>
                    <th className="p-3 text-center">মোট মজুদের পরিমাণ</th>
                    <th className="p-3 text-center">বিতরণ ও বহির্গমন</th>
                    <th className="p-3 text-center">নষ্ট ও অকেজো মালামাল</th>
                    <th className="p-3 text-center bg-teal-50/70 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200">
                      সমাপনী জের
                    </th>
                    <th className="p-3 min-w-[170px]">মন্তব্য</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {auditCalculatedRows.map((rec, idx) => (
                    <tr key={rec.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      {/* ১. ক্র. */}
                      <td className="p-3 text-center text-slate-400 font-mono font-bold">{idx + 1}</td>

                      {/* ২. পণ্যের নাম (Item Name & Code) */}
                      <td className="p-3">
                        <div className="font-black text-slate-950 dark:text-slate-100">{rec.name}</div>
                        <div className="text-[10px] text-teal-700 dark:text-teal-400 font-mono font-bold flex items-center gap-1.5 mt-0.5">
                          <span>কোড: {rec.id}</span>
                          <span>|</span>
                          <span className="text-slate-500 font-sans font-semibold">{rec.category}</span>
                        </div>
                      </td>

                      {/* ৩. প্রারম্ভিক জের (Opening Balance) */}
                      <td className="p-3 text-center font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {rec.opening} {rec.unit}
                      </td>

                      {/* ৪. ক্রয়/প্রাপ্তি (New Purchase / Received) */}
                      <td className="p-3 text-center font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        +{rec.received} {rec.unit}
                      </td>

                      {/* ৫. মোট পরিমাণ (Total Quantity: Opening + Received) */}
                      <td className="p-3 text-center font-black text-slate-950 dark:text-slate-100 whitespace-nowrap">
                        {rec.totalQuantity} {rec.unit}
                      </td>

                      {/* ৬. পূর্ববর্তী মজুদ (Previous Stock) */}
                      <td className="p-3 text-center font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {rec.prevStock} {rec.unit}
                      </td>

                      {/* ৭. মোট মজুদের পরিমাণ (Total Cumulative Stock) */}
                      <td className="p-3 text-center font-black text-teal-800 dark:text-teal-300 bg-slate-50 dark:bg-slate-800/50 whitespace-nowrap">
                        {rec.totalCumulativeStock} {rec.unit}
                      </td>

                      {/* ৮. বিতরণ ও বহির্গমন (Distributed / Issued) */}
                      <td className="p-3 text-center font-bold text-indigo-700 dark:text-indigo-400 whitespace-nowrap">
                        -{rec.distributed} {rec.unit}
                      </td>

                      {/* ৯. নষ্ট ও অকেজো মালামাল (Damaged / Wastage) */}
                      <td className="p-3 text-center font-bold whitespace-nowrap">
                        {rec.damaged > 0 ? (
                          <span className="text-rose-700 dark:text-rose-400 font-black">
                            {rec.damaged} {rec.unit}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-normal">০ {rec.unit}</span>
                        )}
                      </td>

                      {/* ১০. সমাপনী জের (Closing Balance = Total Stock - Distributed - Wastage) */}
                      <td className="p-3 text-center font-mono font-black text-sm text-slate-950 dark:text-slate-100 bg-teal-50/80 dark:bg-teal-950/60 border-x border-teal-100 dark:border-teal-900 whitespace-nowrap">
                        {rec.closing} {rec.unit}
                      </td>

                      {/* ১১. মন্তব্য (Remarks / Status) */}
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          {rec.closing <= rec.minAlertQty ? (
                            <span className="bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200 border border-rose-300 dark:border-rose-800 px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 whitespace-nowrap">
                              <AlertTriangle size={11} /> {rec.remarks}
                            </span>
                          ) : rec.damaged > 0 ? (
                            <span className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800 px-2 py-0.5 rounded-full text-[10px] font-black whitespace-nowrap">
                              {rec.remarks}
                            </span>
                          ) : (
                            <span className="bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 whitespace-nowrap">
                              <CheckCircle2 size={11} /> {rec.remarks}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {auditCalculatedRows.length === 0 && (
                    <tr>
                      <td colSpan={11} className="p-8 text-center text-slate-400 font-medium">
                        কোনো নিরীক্ষিত ইনভেনটরি অডিট রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                </tbody>

                {/* টেবিল ফুটার সামারি সারি (Capture 05_2 Table Footer Summary) */}
                {auditCalculatedRows.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-100/95 dark:bg-slate-800/90 font-black text-slate-950 dark:text-slate-100 border-t-2 border-slate-300 dark:border-slate-700 text-xs">
                      <td colSpan={7} className="p-3 text-right">
                        <span>
                          সর্বমোট হিসাব: বিতরণ:{" "}
                          <strong className="text-indigo-700 dark:text-indigo-400 font-mono">
                            {auditCalculatedRows.reduce((sum, r) => sum + r.distributed, 0)} টি
                          </strong>{" "}
                          | নষ্ট:{" "}
                          <strong className="text-rose-700 dark:text-rose-400 font-mono">
                            {auditCalculatedRows.reduce((sum, r) => sum + r.damaged, 0)} টি
                          </strong>{" "}
                          | মোট সমাপনী শারীরিক জের:
                        </span>
                      </td>
                      <td className="p-3 text-center bg-indigo-50 dark:bg-indigo-950/70 text-indigo-900 dark:text-indigo-300 font-mono font-black text-xs border-x border-indigo-200 dark:border-indigo-900">
                        {auditCalculatedRows.reduce((sum, r) => sum + r.distributed, 0)} টি
                      </td>
                      <td className="p-3 text-center bg-rose-50 dark:bg-rose-950/70 text-rose-900 dark:text-rose-300 font-mono font-black text-xs border-x border-rose-200 dark:border-rose-900">
                        {auditCalculatedRows.reduce((sum, r) => sum + r.damaged, 0)} টি
                      </td>
                      <td className="p-3 text-center bg-teal-100 dark:bg-teal-950 text-teal-950 dark:text-teal-200 font-mono font-black text-sm border-x border-teal-300 dark:border-teal-800">
                        {auditCalculatedRows.reduce((sum, r) => sum + r.closing, 0)} টি
                      </td>
                      <td className="p-3 text-teal-800 dark:text-teal-300 text-[11px] font-black">
                        ✓ ফিজিক্যাল ভেরিফিকেশন সম্পন্ন
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* বটম অ্যাকশন ও স্ট্যাটাস বার (Capture 05_2 Bottom Action Bar) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 font-medium">
              <div>
                প্রদর্শিত অডিট রেকর্ড: <strong className="text-slate-950 dark:text-slate-100">{auditCalculatedRows.length} টি</strong> | 
                সমাপনী ফিজিক্যাল স্টক: <strong className="text-slate-950 dark:text-slate-100 font-mono">{auditSummaryMetrics.totalPhysicalUnits} টি</strong> | 
                নিরীক্ষিত মূল্য: <strong className="text-emerald-700 dark:text-emerald-400 font-mono">৳{auditSummaryMetrics.totalAuditedValue.toLocaleString()}</strong>
              </div>

              <div className="flex items-center gap-2.5">
                {/* সরাসরি ক্লায়েন্ট-সাইড অফলাইন পিডিএফ ডাউনলোড বাটন */}
                <button
                  type="button"
                  onClick={handleDownloadAuditPDF}
                  disabled={isExportingAuditPdf}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-2xs active:scale-95 disabled:opacity-60"
                  title="কোনো প্রিন্ট ডায়ালগ ছাড়াই সরাসরি এ৪ ল্যান্ডস্কেপ ফরম্যাটে অডিট পিডিএফ ডাউনলোড করুন"
                >
                  <Download size={15} className="text-teal-700 dark:text-teal-400" />
                  <span>{isExportingAuditPdf ? "পিডিএফ প্রস্তুত হচ্ছে..." : "অডিট রিপোর্ট পিডিএফ ডাউনলোড (.PDF)"}</span>
                </button>

                {/* ডেডিকেটেড প্রিন্ট বাটন (লে-আউট ও ৪টি স্বাক্ষর ব্লক সহ) */}
                <button
                  type="button"
                  onClick={handlePrintAuditReport}
                  className="bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition cursor-pointer active:scale-95"
                  title="অফিসিয়াল লেটারহেড ও ৪টি অডিট স্বাক্ষর ব্লকসহ সম্পূর্ণ A4 ল্যান্ডস্কেপ রিপোর্ট প্রিন্ট করুন"
                >
                  <Printer size={15} />
                  <span>অফিসিয়াল অডিট রিপোর্ট প্রিন্ট করুন (লে-আউট সহ)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* নতুন খাত / ক্যাটাগরি তৈরি মডাল */}
      {showAddCatModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-scale-in">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
                <FolderPlus size={16} className="text-indigo-600" /> নতুন ইনভেনটরি খাত যোগ
              </h4>
              <button
                type="button"
                onClick={() => setShowAddCatModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-3">
              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-950 dark:text-slate-100 mb-1.5">
                  খাতের নাম লিখুন <span className="text-rose-600 font-black">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: সায়েন্স ল্যাব কেমিক্যালস"
                  value={newCatInput}
                  onChange={(e) => setNewCatInput(e.target.value)}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white p-2.5 rounded-xl text-sm font-bold outline-none placeholder:text-slate-500 placeholder:font-semibold focus:border-indigo-600 shadow-2xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCatModal(false)}
                  className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleAddCategory(e);
                  }}
                  className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-indigo-700 cursor-pointer shadow-xs active:scale-95"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* =========================================================================
          পাসওয়ার্ড-লকড "তথ্য মুছুন / রিসেট" ডায়ালগ (PIN Verification Modal - Capture 56)
      ========================================================================= */}
      {isSecurityResetModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in select-text"
          onClick={() => setIsSecurityResetModalOpen(false)}
        >
          <div
            className="bg-slate-900 border-2 border-rose-600/70 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl text-slate-100 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950 border-b border-rose-800/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-600/20 text-rose-400 border border-rose-500/40">
                  <Lock size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <span>
                      {resetModalTarget === "department_delivery"
                        ? "বিভাগীয় ডেলিভারি রেজিস্টার নিরাপত্তা লক"
                        : resetModalTarget === "damaged_returned"
                        ? "নষ্ট ও ফেরত মাল রেজিস্টার নিরাপত্তা লক"
                        : resetModalTarget === "audit_report"
                        ? "ইনভেনটরি অডিট মূল্যায়ন নিরাপত্তা লক"
                        : "তথ্য মুছুন / রিসেট নিরাপত্তা লক"}
                    </span>
                    <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/40 px-1.5 py-0.2 rounded font-mono font-bold">
                      {resetModalTarget === "department_delivery"
                        ? "Capture 59"
                        : resetModalTarget === "damaged_returned"
                        ? "Capture 58_2"
                        : resetModalTarget === "audit_report"
                        ? "Capture 60"
                        : "Capture 56"}
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    মাস্টার অ্যাডমিন অথেন্টিকেশন ও নিরাপত্তা নিশ্চিতকরণ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSecurityResetModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
                title="বন্ধ করুন"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-4 text-xs">
              {/* PIN Input Section */}
              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                <label className="block text-xs font-bold text-slate-200">
                  মাস্টার অ্যাডমিন পিন কোড দিন <span className="text-rose-400">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showPinPassword ? "text" : "password"}
                      autoFocus
                      placeholder="বর্তমান অ্যাডমিন পাসওয়ার্ড লিখুন"
                      value={securityPin}
                      onChange={(e) => {
                        setSecurityPin(e.target.value);
                        if (pinError) setPinError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleVerifyPinOnly(e);
                        }
                      }}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 text-white font-mono font-bold text-xs rounded-xl px-3.5 py-2.5 outline-none transition"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyPinOnly}
                    className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <Check size={14} />
                    <span>{isPinVerified ? "যাচাইকৃত ✓" : "ভেরিফাই করুন"}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1 text-slate-300 font-mono">
                    🔑 অ্যাডমিন কনসোলে নির্ধারিত পাসওয়ার্ড ব্যবহার করুন
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPinPassword(!showPinPassword)}
                    className="text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    {showPinPassword ? "লুকান" : "দেখুন"}
                  </button>
                </div>

                {pinError && (
                  <div className="p-2 rounded-lg bg-rose-950/80 border border-rose-700 text-rose-300 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
                    <AlertTriangle size={13} className="shrink-0 text-rose-400" />
                    <span>{pinError}</span>
                  </div>
                )}

                {isPinVerified && (
                  <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-600 text-emerald-300 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
                    <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                    <span>মাস্টার অ্যাডমিন অনুমোদন সম্পন্ন! নিচের যে কোনো একটি অপশন প্রয়োগ করুন:</span>
                  </div>
                )}
              </div>

              {/* Action Options A & B */}
              <div className="space-y-3">
                {/* Option A */}
                <div className="p-3.5 rounded-xl border border-slate-700 bg-slate-800/40 hover:border-slate-600 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-white text-xs flex items-center gap-1.5">
                      <RotateCcw size={14} className="text-sky-400" />
                      <span>
                        {resetModalTarget === "department_delivery"
                          ? "অপশন ক: সার্চ ও বিভাগ ফিল্টার ক্লিয়ার (Restore Delivery List)"
                          : resetModalTarget === "damaged_returned"
                          ? "অপশন ক: সার্চ ও লগিং ফিল্টার ক্লিয়ার (Restore Damaged Logs)"
                          : resetModalTarget === "audit_report"
                          ? "অপশন ক: সার্চ ও অডিট ফিল্টার ক্লিয়ার (Restore Audit Report)"
                          : "অপশন ক: সার্চ ও ফিল্টার ক্লিয়ার (Restore Full Catalog)"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      {resetModalTarget === "department_delivery"
                        ? "সক্রিয় ডেলিভারি সার্চ কোয়েরি এবং বিভাগ ফিল্টার খালি করে সকল ডেলিভারি চালানের তালিকা সম্পূর্ণ দৃশ্যমান করুন।"
                        : resetModalTarget === "damaged_returned"
                        ? "সক্রিয় সার্চ কোয়েরি এবং লগিং ধরণ ফিল্টার খালি করে সকল নষ্ট ও ফেরত মালামালের তালিকা সম্পূর্ণ দৃশ্যমান করুন।"
                        : resetModalTarget === "audit_report"
                        ? "সক্রিয় অডিট সার্চ কোয়েরি খালি করে ইনভেনটরি অডিট রিকনসিলিয়েশন ও মূল্যায়ন তালিকা সম্পূর্ণ দৃশ্যমান করুন।"
                        : `সক্রিয় সার্চ কোয়েরি (${searchQuery ? `"${searchQuery}"` : "কোনো সার্চ নেই"}) এবং ক্যাটাগরি ফিল্টার খালি করে ইনভেনটরি ক্যাটালগের ৪টি মাস্টার পণ্য পুনরায় সম্পূর্ণ দৃশ্যমান করুন।`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExecuteOptionA}
                    className="w-full sm:w-auto px-4 py-2 bg-sky-700 hover:bg-sky-600 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                  >
                    <RotateCcw size={13} />
                    <span>ফিল্টার মুছুন</span>
                  </button>
                </div>

                {/* Option B */}
                <div className="p-3.5 rounded-xl border-2 border-rose-500/50 bg-rose-950/20 hover:border-rose-400 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-rose-300 text-xs flex items-center gap-1.5">
                      <Trash2 size={14} className="text-rose-400" />
                      <span>
                        {resetModalTarget === "department_delivery"
                          ? "অপশন খ: ডেলিভারির টেস্ট রেকর্ড মুছে ০ করুন (Capture 59 State)"
                          : resetModalTarget === "damaged_returned"
                          ? "অপশন খ: নষ্ট ও ফেরত মাল টেস্ট ডাটা মুছে ০ করুন (Capture 58_2 State)"
                          : resetModalTarget === "audit_report"
                          ? "অপশন খ: অডিট টেস্ট রেকর্ড মুছে শূন্য (০) করুন (Capture 60 State)"
                          : "অপশন খ: টেস্ট স্টক মুছে ব্যালেন্স ০ করুন (Capture 56 State)"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      {resetModalTarget === "department_delivery"
                        ? "বিভাগীয় ডেলিভারি ও রিকুইজিশন বিতরণের সকল টেস্ট চালান ও বিতরণ রেকর্ড (bimdt_delivery_records) সম্পূর্ণ মুছে শীর্ষ কাউন্টার ০ টি রেকর্ড রিসেট করুন।"
                        : resetModalTarget === "damaged_returned"
                        ? "নষ্ট ও অকেজো মালামালের সকল টেস্ট চালান ও স্ক্র্যাপ লগ (bimdt_damaged_return_logs) সম্পূর্ণ মুছে শীর্ষ ৩টি ব্যাজ (Capture 58: 0, 0, 0) ও রেকর্ড ০ রিসেট করুন।"
                        : resetModalTarget === "audit_report"
                        ? "ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশনের টেস্ট ট্রানজ্যাকশন ও সমন্বয় রেকর্ড (bimdt_inventory_audit_records) মুছে সম্পূর্ণ ০ রিসেট করুন।"
                        : "ক্যাটালগের ৪টি আইটেম (FUR-01, STA-04, ELE-12, LAB-02) ১০০% সুরক্ষিত রেখে টেস্ট স্টক, ট্রানজ্যাকশন ও চালানের ব্যালেন্স ০ এবং '-' এ রিসেট করুন।"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExecuteOptionB}
                    className="w-full sm:w-auto px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-sm active:scale-95"
                  >
                    <Trash2 size={13} />
                    <span>
                      {resetModalTarget === "department_delivery"
                        ? "ডেলিভারি রেকর্ড মুছুন"
                        : resetModalTarget === "damaged_returned"
                        ? "লগ রেকর্ড মুছুন"
                        : resetModalTarget === "audit_report"
                        ? "অডিট ডাটা মুছুন"
                        : "স্টক ০ করুন"}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="text-[10px]">সিস্টেম মাস্টার সেটিংস, কোর্স ম্যাট্রিক্স ও অধ্যক্ষ প্রোফাইল ১০০% সুরক্ষিত</span>
              <button
                type="button"
                onClick={() => setIsSecurityResetModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition cursor-pointer border border-slate-700"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ইউনিভার্সাল ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল (Capture 27_4) */}
      <ModuleRecycleBinModal
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        moduleKey="store_inventory"
        moduleTitle="প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি"
        onRestore={handleRestoreStoreItem}
      />
    </div>
  );
}

export const StoreInventoryView = StoreInventoryModule;
