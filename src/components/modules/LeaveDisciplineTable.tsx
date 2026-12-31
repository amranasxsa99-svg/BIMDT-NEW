import React, { useState, useEffect, useMemo } from "react";
import { Ban, Printer, Edit3, CheckCircle, AlertTriangle, Search, X, FileDown, CheckCircle2 } from "lucide-react";

// প্রাথমিক ডেমো রেকর্ড (স্ক্রিনশটের ৪ জনের ডাটা)
export const INITIAL_RECORDS = [
  {
    id: "REC-01",
    personId: "STF-2026-187",
    empId: "STF-2026-187",
    name: "সাব্বির আহমেদ",
    role: "কর্মী",
    personType: "staff",
    designation: "অফিস সহায়ক / পিয়ন (MLSS / Peon)",
    department: "প্রশাসন ও হিসাব শাখা",
    quota: "২০ দিন",
    remaining: "১৮ দিন",
    extra: "০ দিন",
    category: "বাৎসরিক ছুটি",
    duration: "২ দিন (2026-09-10 হতে 2026-09-11)",
    note: "পারিবারিক প্রয়োজনে",
    status: "অনুমোদিত",
    statusType: "approved",
    statusCode: "APPROVED"
  },
  {
    id: "REC-02",
    personId: "TCH-2026-03",
    empId: "TCH-2026-03",
    name: "মীম আক্তার",
    role: "শিক্ষক",
    personType: "teacher",
    designation: "প্রভাষক / ইন্সট্রাক্টর",
    department: "Diploma in Medical Technology Dental",
    quota: "২০ দিন",
    remaining: "১৯ দিন",
    extra: "০ দিন",
    category: "বাৎসরিক ছুটি",
    duration: "১ দিন (2026-09-27)",
    note: "অসুস্থতা জনিত ছুটি",
    status: "অনুমোদিত",
    statusType: "approved",
    statusCode: "APPROVED"
  },
  {
    id: "REC-03",
    personId: "EMP-102",
    empId: "EMP-102",
    name: "মো: আরিফুল ইসলাম",
    role: "কর্মী",
    personType: "staff",
    designation: "অফিস সহকারী",
    department: "সাধারণ অনুষদ",
    quota: "২০ দিন",
    remaining: "প্রযোজ্য নয়",
    extra: "০ দিন",
    category: "অননুমোদনহীন / শৃঙ্খলাভঙ্গ",
    duration: "১ দিন (2026-09-15)",
    note: "বিনা অনুমতিতে কর্মস্থলে অনুপস্থিত",
    status: "বেতন কর্তন (৳500)",
    statusType: "penalty",
    statusCode: "PENALTY"
  },
  {
    id: "REC-04",
    personId: "EMP-101",
    empId: "EMP-101",
    name: "ড. মোস্তাফিজুর রহমান",
    role: "কর্মী",
    personType: "staff",
    designation: "অধ্যক্ষ",
    department: "সাধারণ অনুষদ",
    quota: "২০ দিন",
    remaining: "প্রযোজ্য নয়",
    extra: "০ দিন",
    category: "বাৎসরিক ছুটি",
    duration: "২ দিন (2026-09-18 হতে 2026-09-19)",
    note: "পারিবারিক কাজ",
    status: "অনুমোদিত",
    statusType: "approved",
    statusCode: "APPROVED"
  }
];

export default function LeaveDisciplineTable() {
  // ১. রি-অ্যাক্টিভ স্টেট
  const [leaveRecords, setLeaveRecords] = useState<any[]>([]);

  // ২. লোকাল স্টোরেজ থেকে ডাটা লোড ও রিসেট লিসেনার
  useEffect(() => {
    const handleReset = () => {
      setLeaveRecords([]);
    };

    window.addEventListener("bunc_clean_factory_reset", handleReset);
    window.addEventListener("bunc_erp_complete_reset", handleReset);
    window.addEventListener("bunc_system_data_wiped", handleReset);
    window.addEventListener("bunc_factory_reset_triggered", handleReset);

    try {
      if (
        localStorage.getItem("bunc_clean_factory_mode") === "true" ||
        localStorage.getItem("bunc_erp_factory_reset_active") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true"
      ) {
        setLeaveRecords([]);
        return () => {
          window.removeEventListener("bunc_clean_factory_reset", handleReset);
          window.removeEventListener("bunc_erp_complete_reset", handleReset);
          window.removeEventListener("bunc_system_data_wiped", handleReset);
          window.removeEventListener("bunc_factory_reset_triggered", handleReset);
        };
      }

      const stored = localStorage.getItem("bimdt_leave_records");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setLeaveRecords(parsed);
          return () => {
            window.removeEventListener("bunc_clean_factory_reset", handleReset);
            window.removeEventListener("bunc_erp_complete_reset", handleReset);
            window.removeEventListener("bunc_system_data_wiped", handleReset);
            window.removeEventListener("bunc_factory_reset_triggered", handleReset);
          };
        }
      }
    } catch (e) {
      console.error(e);
    }

    setLeaveRecords([]);
    return () => {
      window.removeEventListener("bunc_clean_factory_reset", handleReset);
      window.removeEventListener("bunc_erp_complete_reset", handleReset);
      window.removeEventListener("bunc_system_data_wiped", handleReset);
      window.removeEventListener("bunc_factory_reset_triggered", handleReset);
    };
  }, []);

  // ৩. ✅ "ছুটি বাতিল করুন" ফাংশন (⊘ বাটন) - কোনো ব্লকিং confirm ছাড়া তাৎক্ষণিক কার্যকর
  const handleCancelLeave = (recordId: string | number, index?: number) => {
    const updated = leaveRecords.map((item, i) => {
      const isTarget =
        (typeof index === "number" && i === index) ||
        item.id === recordId ||
        String(item.id) === String(recordId) ||
        (item.personId && item.personId === recordId);

      if (isTarget) {
        return {
          ...item,
          status: "বাতিলকৃত",
          statusType: "cancelled",
          statusCode: "CANCELLED"
        };
      }
      return item;
    });

    setLeaveRecords([...updated]);
    try {
      localStorage.setItem("bimdt_leave_records", JSON.stringify(updated));
      localStorage.setItem("erp_leave_records_v5", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch (e) {
      console.error(e);
    }
  };

  // ৪. ✅ "মুছে ফেলুন" ফাংশন (🗑 বাটন) - কোনো ব্লকিং confirm ছাড়া তাৎক্ষণিক কার্যকর
  const handleDeleteRecord = (recordId: string | number, index?: number) => {
    const updated = leaveRecords.filter((item, i) => {
      if (typeof index === "number" && i === index) return false;
      if (item.id === recordId || String(item.id) === String(recordId)) return false;
      if (item.personId && item.personId === recordId) return false;
      return true;
    });

    setLeaveRecords([...updated]);
    try {
      localStorage.setItem("bimdt_leave_records", JSON.stringify(updated));
      localStorage.setItem("erp_leave_records_v5", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch (e) {
      console.error(e);
    }
  };

  // ৫. সার্চ স্টেট ও গতিশীল হিসাব
  const [searchQuery, setSearchQuery] = useState("");

  const getRecordDays = (rec: any): number => {
    if (typeof rec.days === "number" && !isNaN(rec.days)) return rec.days;
    if (rec.duration) {
      const bnToEn: Record<string, string> = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
      const match = rec.duration.match(/([০-৯0-9]+)\s*দিন/);
      if (match) {
        const enStr = match[1].replace(/[০-৯]/g, (d: string) => bnToEn[d] || d);
        const parsed = parseInt(enStr, 10);
        if (!isNaN(parsed)) return parsed;
      }
    }
    return 1;
  };

  const getRecordDate = (rec: any): Date | null => {
    if (rec.startDate) {
      const d = new Date(rec.startDate);
      if (!isNaN(d.getTime())) return d;
    }
    if (rec.duration) {
      const dateMatch = rec.duration.match(/(\d{4}-\d{2}-\d{2})/);
      if (dateMatch) {
        const d = new Date(dateMatch[1]);
        if (!isNaN(d.getTime())) return d;
      }
    }
    return null;
  };

  const cleanSearchQuery = searchQuery.trim().toUpperCase();
  const isSearching = cleanSearchQuery.length > 0;

  const displayedRecords = useMemo(() => {
    if (!isSearching) return leaveRecords;
    return leaveRecords.filter((r) => {
      const pId = (r.personId || "").toUpperCase();
      const eId = (r.empId || "").toUpperCase();
      const name = (r.name || "").toUpperCase();
      const desig = (r.designation || "").toUpperCase();
      return (
        pId.includes(cleanSearchQuery) ||
        eId.includes(cleanSearchQuery) ||
        name.includes(cleanSearchQuery) ||
        desig.includes(cleanSearchQuery)
      );
    });
  }, [leaveRecords, isSearching, cleanSearchQuery]);

  const searchSummary = useMemo(() => {
    if (!isSearching || displayedRecords.length === 0) return null;

    const firstMatch = displayedRecords[0];
    const personName = firstMatch.name;
    const personDesignation = firstMatch.designation;
    const personDept = firstMatch.department;
    const personRole = firstMatch.role || (firstMatch.personType === "teacher" ? "শিক্ষক" : "কর্মী");
    const personIdDisplay = firstMatch.personId || firstMatch.empId;

    const activeLeaves = displayedRecords.filter(
      (r) =>
        r.statusCode !== "CANCELLED" &&
        r.status !== "বাতিলকৃত" &&
        r.statusType !== "cancelled"
    );

    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();

    let monthlyDays = 0;
    let yearlyDays = 0;

    activeLeaves.forEach((r) => {
      const daysCount = getRecordDays(r);
      const dateObj = getRecordDate(r);
      if (dateObj) {
        if (dateObj.getFullYear() === curYear) {
          yearlyDays += daysCount;
          if (dateObj.getMonth() === curMonth) {
            monthlyDays += daysCount;
          }
        }
      } else {
        yearlyDays += daysCount;
        monthlyDays += daysCount;
      }
    });

    const toBn = (num: number | string): string => {
      const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
      return String(num).replace(/[0-9]/g, (d) => bnDigits[parseInt(d, 10)] ?? d);
    };

    const quota =
      firstMatch.quota ||
      firstMatch["বাৎসরিক ঐচ্ছিক ছুটি"] ||
      (firstMatch.annualElectiveLeave ? `${firstMatch.annualElectiveLeave} দিন` : "২০ দিন");
    const remaining =
      firstMatch.remaining ||
      firstMatch["অবশিষ্ট পাওনা ছুটি"] ||
      (firstMatch.remainingLeave !== undefined ? `${firstMatch.remainingLeave} দিন` : "প্রযোজ্য নয়");
    const extra =
      firstMatch.extra ||
      firstMatch["অতিরিক্ত ছুটি"] ||
      firstMatch.excessLeave ||
      "০ দিন";

    return {
      name: personName,
      designation: personDesignation,
      department: personDept,
      role: personRole,
      id: personIdDisplay,
      monthlyLeaveTaken: `${toBn(monthlyDays)} দিন`,
      yearlyLeaveTaken: `${toBn(yearlyDays)} দিন`,
      annualQuota: quota,
      remainingQuota: remaining,
      extraLeaveTaken: extra,
      totalRecordsFound: displayedRecords.length
    };
  }, [isSearching, displayedRecords]);

  // ডেডিকেটেড ছুটি রেজিস্টার প্রিন্ট ও ল্যান্ডস্কেপ পিডিএফ জেনারেটর (Capture 28_2)
  const generateLeaveRegisterDocument = (mode: "pdf" | "print") => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    const titleText =
      mode === "pdf"
        ? `BIMDT_Leave_Register_${new Date().toISOString().split("T")[0]}`
        : "ছুটি আবেদন রেজিস্টার ও ডাটাবেজ - বিআইএমডিটি";

    const totalApproved = displayedRecords.filter(
      (r) => r.status !== "বাতিলকৃত" && r.statusCode !== "CANCELLED" && r.statusType !== "cancelled"
    ).length;
    const totalCancelled = displayedRecords.filter(
      (r) => r.status === "বাতিলকৃত" || r.statusCode === "CANCELLED" || r.statusType === "cancelled"
    ).length;

    const html = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8" />
        <title>${titleText}</title>
        <style>
          @page {
            size: A4 landscape;
            margin: 8mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, 'Kalpurush', 'Nikosh', 'SolaimanLipi', Arial, sans-serif;
            padding: 10px;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
            font-size: 11px;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #065f46;
            padding-bottom: 6px;
            margin-bottom: 10px;
          }
          .inst-name {
            font-size: 20px;
            font-weight: 800;
            color: #065f46;
            margin: 0;
            letter-spacing: -0.2px;
          }
          .inst-sub {
            font-size: 11px;
            color: #475569;
            margin-top: 3px;
            font-weight: 600;
          }
          .meta-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 8px;
            font-size: 11px;
            font-weight: 600;
            background: #f0fdf4;
            border: 1px solid #bbf7d0;
            padding: 5px 12px;
            border-radius: 6px;
          }
          .badge {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 700;
          }
          .badge-approved {
            background: #dcfce7;
            color: #15803d;
            border: 1px solid #86efac;
          }
          .badge-cancelled {
            background: #fee2e2;
            color: #b91c1c;
            border: 1px solid #fca5a5;
          }
          .report-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 10.5px;
          }
          .report-table th, .report-table td {
            border: 1px solid #334155;
            padding: 6px 7px;
            vertical-align: top;
          }
          .report-table th {
            background-color: #f1f5f9;
            color: #0f172a;
            font-weight: 700;
            text-align: left;
            font-size: 10.5px;
          }
          .report-table tr:nth-child(even) {
            background-color: #f8fafc;
          }
          .emp-id {
            font-family: monospace;
            font-weight: 800;
            color: #1e3a8a;
          }
          .emp-name {
            font-weight: 700;
            color: #0f172a;
          }
          .footer-signatures {
            margin-top: 32px;
            display: flex;
            justify-content: space-between;
            padding: 0 35px;
            font-size: 11px;
            page-break-inside: avoid;
          }
          .sig-box {
            text-align: center;
            border-top: 1px dashed #475569;
            padding-top: 5px;
            width: 180px;
            font-weight: 600;
            color: #1e293b;
          }
          .print-notice {
            font-size: 9.5px;
            color: #64748b;
            text-align: center;
            margin-top: 12px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="inst-name">ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি</div>
          <div class="inst-sub">লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ • ছুটি আবেদন রেজিস্টার ও ডাটাবেজ (bimdt_leave_records)</div>
          <div class="meta-bar">
            <span>সর্বমোট রেকর্ড: <strong>${displayedRecords.length} টি</strong></span>
            <span>অনুমোদিত: <strong>${totalApproved} টি</strong></span>
            <span>বাতিলকৃত: <strong>${totalCancelled} টি</strong></span>
            <span>রিপোর্ট প্রস্তুতের তারিখ: <strong>${new Date().toLocaleDateString("bn-BD")}</strong></span>
          </div>
        </div>

        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 35px; text-align: center;">ক্র.</th>
              <th style="width: 170px;">কর্মী / আইডি</th>
              <th style="width: 130px;">পদবী ও বিভাগ</th>
              <th style="width: 160px;">ছুটির ক্যাটাগরি ও কারণ</th>
              <th style="width: 130px;">ছুটির মেয়াদ / সময়কাল</th>
              <th style="width: 80px; text-align: center;">কোটা</th>
              <th style="width: 80px; text-align: center;">অবশিষ্ট</th>
              <th style="width: 85px; text-align: center;">অতিরিক্ত</th>
              <th style="width: 85px; text-align: center;">অবস্থা</th>
            </tr>
          </thead>
          <tbody>
            ${displayedRecords.map((rec, index) => {
              const isCancelled = rec.status === "বাতিলকৃত" || rec.statusCode === "CANCELLED" || rec.statusType === "cancelled";
              return `
                <tr>
                  <td style="text-align: center; font-weight: 700;">${index + 1}</td>
                  <td>
                    <div class="emp-name">${rec.name}</div>
                    <div class="emp-id">${rec.empId || rec.personId}</div>
                    <div style="font-size: 9.5px; color: #475569;">${rec.role || (rec.personType === "teacher" ? "শিক্ষক" : "কর্মী")}</div>
                  </td>
                  <td>
                    <div style="font-weight: 600;">${rec.designation}</div>
                    <div style="font-size: 9.5px; color: #475569;">${rec.department}</div>
                  </td>
                  <td>
                    <div style="font-weight: 700; color: #1e40af;">${rec.category}</div>
                    ${rec.note ? `<div style="font-size: 9.5px; color: #64748b; font-style: italic;">নোট: ${rec.note}</div>` : ""}
                  </td>
                  <td>
                    <div style="font-weight: 700; font-family: monospace;">${rec.duration}</div>
                  </td>
                  <td style="text-align: center; font-weight: 600;">${rec.quota || rec["বাৎসরিক ঐচ্ছিক ছুটি"] || (rec.annualElectiveLeave ? `${rec.annualElectiveLeave} দিন` : "২০ দিন")}</td>
                  <td style="text-align: center; font-weight: 700; color: #047857;">${rec.remaining || rec["অবশিষ্ট পাওনা ছুটি"] || "১৮ দিন"}</td>
                  <td style="text-align: center; font-weight: 600; color: ${rec.extra && rec.extra !== "০ দিন" ? "#b91c1c" : "#475569"};">${rec.extra || rec["অতিরিক্ত ছুটি"] || "০ দিন"}</td>
                  <td style="text-align: center;">
                    <span class="badge ${isCancelled ? "badge-cancelled" : "badge-approved"}">
                      ${isCancelled ? "বাতিলকৃত" : "অনুমোদিত"}
                    </span>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>

        <div class="footer-signatures">
          <div class="sig-box">
            প্রস্তুতকারী কর্মকর্তা<br />
            <span style="font-size: 9.5px; color: #64748b;">প্রশাসন ও এইচআর শাখা</span>
          </div>
          <div class="sig-box">
            যাচাইকারী ও হিসাব শাখা<br />
            <span style="font-size: 9.5px; color: #64748b;">ছুটি ও শৃঙ্খলা রেজিস্টার নিরীক্ষা</span>
          </div>
          <div class="sig-box">
            অধ্যক্ষ / নির্বাহী পরিচালক<br />
            <span style="font-size: 9.5px; color: #64748b;">বিআইএমডিটি গভর্নিং বডি</span>
          </div>
        </div>

        <div class="print-notice">
          কম্পিউটার জেনারেটেড অফিসিয়াল রেজিস্টার কপি • ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT) ERP সিস্টেম
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <div className="w-full bg-white dark:bg-[#0F172A] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
      
      {/* ডাটাবেজ শীর্ষ বার ও কাউন্টার */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">ছুটি ও শৃঙ্খলাভঙ্গ ডাটাবেজ</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">সংরক্ষিত সকল ছুটির অনুমোদন, বাতিল ও জরিমানা রেকর্ড ('bimdt_leave_records')</p>
        </div>

        {/* সার্চ ইনপুট ও মোট রেকর্ড ব্যাজ */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-80 md:w-96 min-w-[260px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="আইডি দিয়ে ছুটির হিসাব খুঁজুন (যেমন: STF-2026-187, TCH-2026-03)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer"
                title="ক্লিয়ার করুন"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <span className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold px-3 py-2 rounded-xl text-xs border border-indigo-200 dark:border-indigo-800 whitespace-nowrap">
            মোট রেকর্ড: {displayedRecords.length} টি ({displayedRecords.length} Records)
          </span>
        </div>
      </div>

      {/* সার্চ করা ব্যক্তির জন্য ক্যালকুলেটেড প্রমিনেন্ট সামারি বার */}
      {searchSummary && (
        <div className="bg-gradient-to-br from-indigo-50/90 via-slate-50 to-blue-50/80 dark:from-slate-900 dark:via-slate-800/80 dark:to-indigo-950/50 border-2 border-indigo-200 dark:border-indigo-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          {/* কর্মকর্তা/শিক্ষকের পরিচয় হেডার */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100 dark:border-indigo-900/60 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                {searchSummary.name.charAt(0) || "U"}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base sm:text-lg font-black text-slate-950 dark:text-white">
                    {searchSummary.name}
                  </span>
                  <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-700">
                    {searchSummary.id}
                  </span>
                  <span className="text-[11px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                    {searchSummary.role}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                  {searchSummary.designation} • {searchSummary.department}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 rounded-lg">
                রেকর্ড সংখ্যা: {searchSummary.totalRecordsFound} টি
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-2.5 py-1 rounded-lg transition cursor-pointer"
              >
                সব দেখুন
              </button>
            </div>
          </div>

          {/* ৫টি মূল সামারি মেট্রিক্স কার্ড */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
            <div className="bg-white dark:bg-slate-800/90 rounded-xl p-3 border-2 border-indigo-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                চলতি মাসের ভোগকৃত ছুটি
              </span>
              <div className="mt-1">
                <span className="text-lg sm:text-xl font-black text-slate-950 dark:text-white">
                  {searchSummary.monthlyLeaveTaken}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                চলতি মাস ({new Date().toLocaleDateString("bn-BD", { month: "long" })})
              </span>
            </div>

            <div className="bg-white dark:bg-slate-800/90 rounded-xl p-3 border-2 border-indigo-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                চলতি বছরের ভোগকৃত ছুটি
              </span>
              <div className="mt-1">
                <span className="text-lg sm:text-xl font-black text-slate-950 dark:text-white">
                  {searchSummary.yearlyLeaveTaken}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                চলতি বছর ({new Date().getFullYear()})
              </span>
            </div>

            <div className="bg-white dark:bg-slate-800/90 rounded-xl p-3 border-2 border-indigo-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                বাৎসরিক কোটা
              </span>
              <div className="mt-1">
                <span className="text-lg sm:text-xl font-black text-slate-950 dark:text-white">
                  {searchSummary.annualQuota}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                বার্ষিক নির্ধারিত পাওনা
              </span>
            </div>

            <div className="bg-white dark:bg-slate-800/90 rounded-xl p-3 border-2 border-emerald-200 dark:border-emerald-800/80 shadow-sm flex flex-col justify-between">
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                অবশিষ্ট পাওনা ছুটি
              </span>
              <div className="mt-1">
                <span className="text-lg sm:text-xl font-black text-emerald-700 dark:text-emerald-400">
                  {searchSummary.remainingQuota}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                অনুমোদিত অবশিষ্ট ব্যালেন্স
              </span>
            </div>

            <div className="bg-white dark:bg-slate-800/90 rounded-xl p-3 border-2 border-rose-200 dark:border-rose-900/60 shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1">
              <span className="text-xs font-bold text-rose-800 dark:text-rose-300">
                ভোগকৃত অতিরিক্ত ছুটি
              </span>
              <div className="mt-1">
                <span className={`text-lg sm:text-xl font-black ${
                  searchSummary.extraLeaveTaken !== "০ দিন"
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-950 dark:text-white"
                }`}>
                  {searchSummary.extraLeaveTaken}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                নির্ধারিত কোটার বাইরে
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ফুল-উইডথ টেবিল */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold">
              <th className="py-3 px-4">নাম ও আইডি</th>
              <th className="py-3 px-4">পদবী ও বিভাগ</th>
              <th className="py-3 px-4">ছুটির কোটা ও হিসাব</th>
              <th className="py-3 px-4">ক্যাটাগরি ও মেয়াদ</th>
              <th className="py-3 px-4">স্ট্যাটাস</th>
              <th className="py-3 px-4 text-center">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {displayedRecords.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 font-bold">
                  {isSearching ? `"${searchQuery}" আইডির বিপরীতে কোনো ছুটির রেকর্ড পাওয়া যায়নি।` : "কোনো ছুটির রেকর্ড পাওয়া যায়নি।"}
                </td>
              </tr>
            ) : (
              displayedRecords.map((item, index) => (
                <tr key={item.id || index} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                  {/* নাম ও আইডি */}
                  <td className="py-3 px-4 align-top">
                    <div className="font-bold text-slate-950 dark:text-white text-sm">{item.name}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[10.5px] font-mono font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                        {item.personId || item.empId}
                      </span>
                      <span className="text-[10px] bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded font-bold border border-amber-200 dark:border-amber-800">
                        {item.role || (item.personType === "teacher" ? "শিক্ষক" : "কর্মী")}
                      </span>
                    </div>
                  </td>

                  {/* পদবী ও বিভাগ */}
                  <td className="py-3 px-4 align-top">
                    <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">{item.designation}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.department}</div>
                  </td>

                  {/* কোটা ও হিসাব */}
                  <td className="py-3 px-4 text-[11px] align-top">
                    <div className="font-bold text-slate-700 dark:text-slate-300">
                      বাৎসরিক কোটা: {item.quota || item["বাৎসরিক ঐচ্ছিক ছুটি"] || (item.annualElectiveLeave ? `${item.annualElectiveLeave} দিন` : "২০ দিন")}
                    </div>
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">
                      অবশিষ্ট পাওনা: {item.remaining || item["অবশিষ্ট পাওনা ছুটি"] || (item.remainingLeave !== undefined ? `${item.remainingLeave} দিন` : "প্রযোজ্য নয়")}
                    </div>
                    <div className="text-slate-400 dark:text-slate-500">
                      অতিরিক্ত: {item.extra || item["অতিরিক্ত ছুটি"] || item.excessLeave || "০ দিন"}
                    </div>
                  </td>

                  {/* ক্যাটাগরি ও মেয়াদ */}
                  <td className="py-3 px-4 align-top">
                    <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold inline-block ${
                      item.category && item.category.includes("শৃঙ্খলাভঙ্গ")
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                        : "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                    }`}>
                      {item.category}
                    </span>
                    <div className="text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200 mt-1">
                      {item.duration}
                    </div>
                    {item.note && (
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 italic">নোট: {item.note}</div>
                    )}
                  </td>

                  {/* স্ট্যাটাস */}
                  <td className="py-3 px-4 align-top">
                    <span className={`px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${
                      item.statusType === "approved" || item.statusCode === "APPROVED" || item.status === "অনুমোদিত"
                        ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                        : item.statusType === "cancelled" || item.statusCode === "CANCELLED" || item.status === "বাতিলকৃত"
                        ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-300 dark:border-slate-700 line-through"
                        : "bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                    }`}>
                      {(item.statusType === "approved" || item.statusCode === "APPROVED" || item.status === "অনুমোদিত") && <CheckCircle size={12} />}
                      {(item.statusType === "penalty" || item.statusCode === "PENALTY" || (item.category && item.category.includes("শৃঙ্খলাভঙ্গ"))) && <AlertTriangle size={12} />}
                      {(item.statusType === "cancelled" || item.statusCode === "CANCELLED" || item.status === "বাতিলকৃত") && <Ban size={12} />}
                      <span>{item.status}</span>
                    </span>
                  </td>

                  {/* ✅ শতভাগ সচল অ্যাকশন বাটনসমূহ */}
                  <td className="py-3 px-4 text-center align-top">
                    <div className="flex items-center justify-center gap-2">
                      
                      {/* ১. বাতিল বাটন */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelLeave(item.id, index);
                        }}
                        disabled={item.statusType === "cancelled" || item.statusCode === "CANCELLED" || item.status === "বাতিলকৃত"}
                        className={`p-1.5 rounded-lg text-amber-600 hover:text-amber-800 hover:bg-amber-100/70 dark:hover:bg-amber-950/50 border border-amber-200 dark:border-amber-800 transition cursor-pointer pointer-events-auto active:scale-90 ${
                          item.statusType === "cancelled" || item.statusCode === "CANCELLED" || item.status === "বাতিলকৃত"
                            ? "opacity-35 cursor-not-allowed pointer-events-none"
                            : ""
                        }`}
                        title="ছুটি বাতিল করুন"
                      >
                        <Ban size={15} />
                      </button>

                      {/* ২. প্রিন্ট বাটন */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.print();
                        }}
                        className="p-1.5 rounded-lg text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 transition cursor-pointer pointer-events-auto"
                        title="প্রিন্ট ভাউচার"
                      >
                        <Printer size={15} />
                      </button>

                      {/* ৩. তথ্য সংশোধন / এডিট বাটন */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.dispatchEvent(new CustomEvent("edit_leave_record", { detail: item }));
                        }}
                        className="p-1.5 rounded-lg text-amber-600 hover:text-amber-800 hover:bg-amber-100/70 dark:hover:bg-amber-950/50 border border-amber-200 dark:border-amber-800 transition cursor-pointer pointer-events-auto active:scale-90"
                        title="তথ্য সংশোধন / এডিট করুন"
                      >
                        <Edit3 size={15} />
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ডেডিকেটেড বটম অ্যাকশন বার: [পিডিএফ মোডে সেভ করুন] ও [ছুটি রেজিস্টার প্রিন্ট করুন] (Capture 28_2) */}
      <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              ছুটি আবেদন রেজিস্টার ও ডাটাবেজ এক্সপোর্ট
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি, লক্ষ্মীপুর • ল্যান্ডস্কেপ A4 পেপারে হাই-কনট্রাস্ট প্রিন্ট বা সরকারি ফরমেটে পিডিএফ ডাউনলোড।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          {/* [পিডিএফ মোডে সেভ করুন (Save as PDF)] */}
          <button
            type="button"
            onClick={() => generateLeaveRegisterDocument("pdf")}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
            title="ল্যান্ডস্কেপ A4 মোডে ছুটি রেজিস্টার পিডিএফ হিসেবে সেভ করুন"
          >
            <FileDown size={16} />
            <span>পিডিএফ মোডে সেভ করুন (Save as PDF)</span>
          </button>

          {/* [ছুটি রেজিস্টার প্রিন্ট করুন (Print Register)] */}
          <button
            type="button"
            onClick={() => generateLeaveRegisterDocument("print")}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
            title="হাই-কনট্রাস্ট ল্যান্ডস্কেপ ছুটি রেজিস্টার সরাসরি প্রিন্ট করুন"
          >
            <Printer size={16} />
            <span>ছুটি রেজিস্টার প্রিন্ট করুন (Print Register)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
