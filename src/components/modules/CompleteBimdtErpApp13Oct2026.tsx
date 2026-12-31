import React, { useState, useMemo } from "react";
import {
  Boxes,
  Truck,
  RotateCcw,
  FileCheck2,
  Calendar,
  Download,
  Printer,
  CreditCard,
  UserCheck,
  Plus,
  Clock,
  Database,
  RefreshCw,
  FileCode,
  FileJson,
  UploadCloud,
  CheckCircle2,
  Lock,
  Layers,
  BookOpen,
  Users,
  LayoutGrid
} from "lucide-react";

export default function CompleteBimdtErpApp13Oct2026() {
  // সক্রিয় মডিউল ও সাব-ট্যাব স্টেট
  const [activeModule, setActiveModule] = useState<"ledger" | "inventory" | "database">("ledger");
  const [inventorySubTab, setInventorySubTab] = useState<"item_master" | "delivery" | "damaged" | "audit">("item_master");

  // প্রাতিষ্ঠানিক সেটিংস (১৩-১০-২০২৬ সংস্করণ)
  const instituteSettings = {
    nameBangla: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
    nameEnglish: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ",
    mobile: "01333-365590",
    email: "info@bimdt.edu.bd"
  };

  // শিক্ষার্থী মাস্টার প্রোফাইল (Capture 19 অনুযায়ী)
  const studentMaster = {
    idType: "স্থায়ী আইডি নং (ভর্তি সম্পন্ন)",
    studentId: "STU-2026-L002",
    studentName: "আদিবা সুলতানা",
    courseName: "ডিপ্লোমা ইন ল্যাবরেটরি",
    batch: "১৬তম",
    regNo: "REG-2026-6002",
    semester: "১ম সেমিস্টার",
    fourYearContractFee: 344000,
    baseContractRemaining: 46000 // চার বছরের চুক্তির অবশিষ্ট বকেয়া
  };

  // =========================================================================
  // শিক্ষার্থী লেজার: ডুয়েল লজিক টেবিল স্টেট (Capture 19)
  // =========================================================================
  const [feeCategoryTab, setFeeCategoryTab] = useState<"contract_fee" | "extended_fee">("contract_fee");

  // ১. চার বছরের চুক্তির ফি ফরম
  const [contractForm, setContractForm] = useState({
    voucherNo: "INC-4471",
    challanNo: "",
    paymentMethod: "নগদ (Cash)",
    paymentDate: "13-10-2026",
    sector: "মাসিক বেতন",
    lastPaymentDate: "২৪/০৯/২০২৬",
    currentPaymentDate: "13-10-2026",
    totalMonths: 0,
    feePerMonth: 2000,
    collectedAmount: 0,
    waiverAmount: 0
  });

  // ২. অতিরিক্ত সেমিস্টার ফি ফরম
  const [extendedForm, setExtendedForm] = useState({
    sector: "অতিরিক্ত সেমিস্টার ফি",
    lastPaymentDate: "২৪/০৯/২০২৬",
    currentPaymentDate: "13-10-2026",
    totalMonthsOrSemester: 0,
    feePerUnit: 2000,
    initialExtendedDue: 0,
    collectedAmount: 0,
    waiverAmount: 0
  });

  // চার বছরের চুক্তির গাণিতিক হিসাব
  const contractCalculations = useMemo(() => {
    const months = Number(contractForm.totalMonths) || 0;
    const rate = Number(contractForm.feePerMonth) || 0;
    const runningDue = months * rate; // চলতি বকেয়া টাকা
    const collected = Number(contractForm.collectedAmount) || 0;
    const waiver = Number(contractForm.waiverAmount) || 0;

    const remaining = Math.max(0, (studentMaster.baseContractRemaining + runningDue) - (collected + waiver));
    return { runningDue, remaining };
  }, [contractForm, studentMaster.baseContractRemaining]);

  // অতিরিক্ত সেমিস্টার ফির গাণিতিক হিসাব
  const extendedCalculations = useMemo(() => {
    const units = Number(extendedForm.totalMonthsOrSemester) || 0;
    const rate = Number(extendedForm.feePerUnit) || 0;
    const runningDue = units * rate;
    const initialDue = Number(extendedForm.initialExtendedDue) || 0;
    const collected = Number(extendedForm.collectedAmount) || 0;
    const waiver = Number(extendedForm.waiverAmount) || 0;

    const remaining = Math.max(0, (initialDue + runningDue) - (collected + waiver));
    return { runningDue, remaining };
  }, [extendedForm]);

  // ডাউনলোড হেল্পার
  const triggerBrowserDownload = (content: string, fileName: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const snapshot: Record<string, any> = {
      meta: {
        app: "BIMDT ইআরপি — একাডেমিক ও অর্থ প্রশাসন",
        date: "13-10-2026",
        version: "13-10-2026-stable"
      },
      tables: {} as Record<string, any>
    };
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) {
        try { snapshot.tables[k] = JSON.parse(localStorage.getItem(k) || ""); }
        catch { snapshot.tables[k] = localStorage.getItem(k); }
      }
    }
    triggerBrowserDownload(
      JSON.stringify(snapshot, null, 2),
      "BIMDT_ERP_Pre_Reset_Full_Backup_17_10_2026.json",
      "application/json;charset=utf-8"
    );
  };

  const handleDownloadSql = () => {
    let sqlDump = `-- BIMDT ERP Relational SQLite Dump (13-10-2026)\nBEGIN TRANSACTION;\n`;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      const v = (localStorage.getItem(k) || "").replace(/'/g, "''");
      const tbl = k.replace(/[^a-zA-Z0-9_]/g, "_");
      sqlDump += `CREATE TABLE IF NOT EXISTS "${tbl}" ("key" TEXT PRIMARY KEY, "data" TEXT);\n`;
      sqlDump += `INSERT OR REPLACE INTO "${tbl}" VALUES ('root', '${v}');\n`;
    }
    sqlDump += `COMMIT;\n`;
    triggerBrowserDownload(
      sqlDump,
      "BIMDT_ERP_Pre_Reset_Full_Database_Dump_17_10_2026.sql",
      "text/plain;charset=utf-8"
    );
  };

  // ১৩-১০-২০২৬ সংস্করণের ক্লিন প্রিন্ট ফাংশন
  const handlePrintReceipt = () => {
    try {
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        window.print();
        return;
      }

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>ফি আদায় রশিদ - ${studentMaster.studentName}</title>
            <style>
              @page { size: A4 portrait; margin: 12mm 15mm; }
              body { font-family: 'SolaimanLipi', Arial, sans-serif; color: #0f172a; margin: 0; }
              .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
              .header h1 { margin: 0; font-size: 20px; font-weight: 900; }
              .header p { margin: 3px 0 0 0; font-size: 11px; color: #475569; }
              .title { text-align: center; font-weight: bold; font-size: 13px; margin: 10px 0; border: 1px solid #cbd5e1; padding: 5px; background: #f8fafc; border-radius: 6px; }
              .table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 10px; }
              .table th, .table td { border: 1px solid #cbd5e1; padding: 6px 8px; }
              .table th { background: #f1f5f9; text-align: left; }
              .footer-sig { margin-top: 60px; display: flex; justify-content: space-between; font-size: 11.5px; font-weight: bold; }
              .sig-line { border-top: 1px dashed #64748b; padding-top: 5px; width: 150px; text-align: center; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${instituteSettings.nameBangla}</h1>
              <div style="font-size: 12px; font-weight: bold; color: #334155;">${instituteSettings.nameEnglish}</div>
              <p>${instituteSettings.address} | মোবাইল: ${instituteSettings.mobile}</p>
            </div>
            <div class="title">ফি আদায় রশিদ / ক্রেডিট ভাউচার</div>
            <table class="table">
              <tr>
                <td style="font-weight: bold; width: 25%;">ভাউচার নং:</td>
                <td style="font-family: monospace;">${contractForm.voucherNo}</td>
                <td style="font-weight: bold; width: 25%;">তারিখ:</td>
                <td style="font-family: monospace;">${contractForm.paymentDate}</td>
              </tr>
              <tr>
                <td style="font-weight: bold;">শিক্ষার্থীর নাম:</td>
                <td>${studentMaster.studentName}</td>
                <td style="font-weight: bold;">আইডি নং:</td>
                <td style="font-family: monospace;">${studentMaster.studentId}</td>
              </tr>
            </table>
            <table class="table" style="margin-top: 12px;">
              <thead>
                <tr>
                  <th style="width: 40px; text-align: center;">ক্রম</th>
                  <th>আদায়ের খাত</th>
                  <th>বিবরণ/ধরন</th>
                  <th style="text-align: right;">আদায়কৃত টাকা</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="text-align: center;">১</td>
                  <td style="font-weight: bold;">${feeCategoryTab === "contract_fee" ? contractForm.sector : extendedForm.sector}</td>
                  <td>${feeCategoryTab === "contract_fee" ? "৪ বছরের নিয়মিত চুক্তি" : "অতিরিক্ত সেমিস্টার ফি"}</td>
                  <td style="text-align: right; font-weight: bold; font-family: monospace;">৳${(feeCategoryTab === "contract_fee" ? contractForm.collectedAmount : extendedForm.collectedAmount).toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
            <div style="margin-top: 15px; border: 1px solid #cbd5e1; padding: 8px; font-size: 11px; font-weight: bold; display: flex; justify-content: space-between; background: #f8fafc;">
              <span>চার বছরের চুক্তি ফি: ৳৩,৪৪,০০০</span>
              <span>বর্তমান অবশিষ্ট বকেয়া: ৳${(feeCategoryTab === "contract_fee" ? contractCalculations.remaining : extendedCalculations.remaining).toLocaleString()}</span>
            </div>
            <div class="footer-sig">
              <div class="sig-line">শিক্ষার্থী / অভিভাবক</div>
              <div class="sig-line">আদায়কারীর স্বাক্ষর</div>
              <div class="sig-line">অধ্যক্ষ / পরিচালক</div>
            </div>
            <script>window.onload = function() { window.print(); window.close(); };</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } catch {
      window.print();
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-900 select-none overflow-hidden">
      
      {/* ================= ড্যাশবোর্ড সাইডবার (Capture 23) ================= */}
      <aside className="w-64 bg-[#0a1024] text-white flex flex-col justify-between p-3.5 border-r border-slate-800 shrink-0 overflow-y-auto">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-teal-600 flex items-center justify-center font-black">
                <LayoutGrid size={18} />
              </div>
              <div>
                <h1 className="text-sm font-black text-white">BIMDT ইআরপি</h1>
                <span className="text-[10px] text-teal-400 font-bold">একাডেমিক ও অর্থ প্রশাসন</span>
              </div>
            </div>
            <span className="text-[10px] bg-teal-950 text-teal-300 border border-teal-800 px-1.5 py-0.2 rounded font-bold">
              ডায়নামিক
            </span>
          </div>

          <nav className="space-y-1">
            <button className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800/60 transition">
              <div className="flex items-center gap-2">
                <Users size={15} />
                <span>ভর্তি ও আবেদন পোর্টাল</span>
              </div>
              <span className="text-[10px] bg-indigo-950 text-indigo-200 px-1.5 rounded">নতুন</span>
            </button>

            <button className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800/60 transition">
              <div className="flex items-center gap-2">
                <BookOpen size={15} />
                <span>কারিকুলাম ও সিলেবাস</span>
              </div>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 rounded">১৮ কোর্স</span>
            </button>

            <div className="pt-2">
              <span className="text-[10px] uppercase font-black text-slate-400 px-3 block mb-1">ফি ও অর্থ ব্যবস্থাপনা</span>
              <button
                onClick={() => setActiveModule("ledger")}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
                  activeModule === "ledger" ? "bg-teal-700 text-white" : "text-slate-300 hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <CreditCard size={15} />
                  <span>ফি কালেকশন (মাল্টি-ফি)</span>
                </div>
                <span className="text-[10px] bg-teal-950 text-teal-300 px-1.5 rounded">মাল্টি-ফি</span>
              </button>
            </div>

            <div className="pt-2">
              <span className="text-[10px] uppercase font-black text-slate-400 px-3 block mb-1">লাইব্রেরী ও স্টোর ব্যবস্থাপনা</span>
              <button
                onClick={() => setActiveModule("inventory")}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
                  activeModule === "inventory" ? "bg-teal-700 text-white" : "text-slate-300 hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Boxes size={15} />
                  <span>স্টোর ও ইনভেনটরি</span>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 rounded">স্টক ও মাল</span>
              </button>
            </div>

            <div className="pt-2">
              <span className="text-[10px] uppercase font-black text-slate-400 px-3 block mb-1">যোগাযোগ ও সেটিংস</span>
              <button
                onClick={() => setActiveModule("database")}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
                  activeModule === "database" ? "bg-indigo-700 text-white" : "text-slate-300 hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Database size={15} />
                  <span>ডাটাবেজ ব্যাকআপ ও রিকভারি</span>
                </div>
              </button>
            </div>
          </nav>
        </div>

        {/* ইউজার কার্ড: ডা. মোস্তাফিজুর রহমান [Capture 23] */}
        <div className="bg-[#111936] p-3 rounded-2xl border border-slate-800 mt-4 space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-800 text-white flex items-center justify-center font-bold">
              ডা
            </div>
            <div>
              <div className="text-xs font-black text-white">ডা. মোস্তাফিজুর রহমান</div>
              <div className="text-[10px] text-teal-400 font-mono">01333-365590</div>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-1.5 flex justify-between items-center">
            <span>মেডিকেল ও ডেন্টাল প্রশাসন</span>
            <span className="text-rose-400 cursor-pointer font-bold">[লগআউট]</span>
          </div>
        </div>
      </aside>

      {/* ================= মূল কন্টেন্ট উইন্ডো ================= */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-500">শিক্ষাবর্ষ: <strong>2026-2027</strong></span>
            <span className="text-slate-300">|</span>
            <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              লক্ষ্মীপুর মূল ক্যাম্পাস (ভৈরব)
            </span>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500">ভার্সন: ১৩-১০-২০২৬</span>
        </header>

        <div className="p-6 space-y-6">

          {/* =================================================================
              ১. নতুন আয় / প্রাপ্তি এন্ট্রি ও শিক্ষার্থী লেজার (Capture 19)
          ================================================================= */}
          {activeModule === "ledger" && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 shadow-xs font-sans">
              
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <h2 className="text-base font-black text-slate-950">নতুন আয় / প্রাপ্তি এন্ট্রি ও শিক্ষার্থী লেজার</h2>
                  <span className="bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold px-3 py-0.5 rounded-full font-mono">
                    বকেয়া বিদ্যমান: ৳{(feeCategoryTab === "contract_fee" ? contractCalculations.remaining : extendedCalculations.remaining).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* শিক্ষার্থী তথ্য বার */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block font-bold">শিক্ষার্থীর নাম</span>
                  <div className="font-black text-slate-950 mt-0.5">{studentMaster.studentName}</div>
                </div>
                <div>
                  <span className="text-slate-500 block font-bold">কোর্সের নাম</span>
                  <div className="font-black text-slate-950 mt-0.5">{studentMaster.courseName}</div>
                </div>
                <div>
                  <span className="text-slate-500 block font-bold">রেজিস্ট্রেশন নং</span>
                  <div className="font-mono font-bold text-slate-950 mt-0.5">{studentMaster.regNo}</div>
                </div>
                <div>
                  <span className="text-slate-500 block font-bold">চার বছরের সর্বমোট চুক্তি ফি</span>
                  <div className="font-mono font-black text-indigo-950 mt-0.5">৳{studentMaster.fourYearContractFee.toLocaleString()}</div>
                </div>
              </div>

              {/* আয়ের খাতসমূহ ও ডুয়েল লজিক ট্যাব (Capture 19) */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs sm:text-sm font-black text-slate-950 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                      আয়ের খাতসমূহ (ডুয়েল লজিক টেবিল):
                    </span>

                    {/* দুটি অপশন বাটন */}
                    <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-black shadow-2xs">
                      <button
                        type="button"
                        onClick={() => setFeeCategoryTab("contract_fee")}
                        className={`px-4 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                          feeCategoryTab === "contract_fee"
                            ? "bg-teal-700 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <CheckCircle2 size={13} />
                        <span>চার বছরের চুক্তির ফি</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFeeCategoryTab("extended_fee")}
                        className={`px-4 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                          feeCategoryTab === "extended_fee"
                            ? "bg-amber-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Clock size={13} />
                        <span>অতিরিক্ত সেমিস্টার ফি</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (feeCategoryTab === "contract_fee") {
                        setContractForm(prev => ({ ...prev, totalMonths: prev.totalMonths + 1 }));
                      } else {
                        setExtendedForm(prev => ({ ...prev, totalMonthsOrSemester: prev.totalMonthsOrSemester + 1 }));
                      }
                    }}
                    className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-3.5 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer hover:bg-teal-100 transition shadow-2xs"
                  >
                    <Plus size={13} />
                    <span>+ ++ খাত যোগ (Add Multi-Entry)</span>
                  </button>
                </div>

                {/* অপশন ১: চার বছরের চুক্তির ফি ফরম (Capture 19 অনুযায়ী) */}
                {feeCategoryTab === "contract_fee" && (
                  <div className="bg-slate-50/80 border border-slate-200 rounded-3xl p-5 space-y-4 shadow-2xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-black">
                        1
                      </span>
                      <div className="min-w-[180px]">
                        <select
                          value={contractForm.sector}
                          onChange={(e) => setContractForm({ ...contractForm, sector: e.target.value })}
                          className="w-full bg-white border border-slate-300 font-bold text-xs text-slate-950 rounded-xl px-3 py-1.5 outline-none cursor-pointer"
                        >
                          <option value="মাসিক বেতন">মাসিক বেতন</option>
                          <option value="সেমিস্টার পরীক্ষা ফি">সেমিস্টার পরীক্ষা ফি</option>
                          <option value="ল্যাব ও প্র্যাকটিক্যাল ফি">ল্যাব ও প্র্যাকটিক্যাল ফি</option>
                        </select>
                      </div>
                      <span className="text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-lg">
                        সর্বশেষ জমা: মাসিক ইনক্রিমেন্টাল
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-1">
                          সর্বশেষ জমার তারিখ <span className="bg-slate-200 text-slate-800 px-1.5 py-0.2 rounded text-[10px] ml-1">{contractForm.lastPaymentDate}</span>
                        </span>
                        <select className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none">
                          <option>সর্বশেষ: {contractForm.lastPaymentDate}</option>
                        </select>
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-1">বর্তমান জমার তারিখ</span>
                        <input
                          type="text"
                          value={contractForm.currentPaymentDate}
                          onChange={(e) => setContractForm({ ...contractForm, currentPaymentDate: e.target.value })}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none"
                        />
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-1">মোট মাস</span>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            value={contractForm.totalMonths}
                            onChange={(e) => setContractForm({ ...contractForm, totalMonths: Number(e.target.value) })}
                            className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 text-center outline-none"
                          />
                          <span className="absolute right-3 top-2 text-[10px] text-slate-400">মাস</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-1">প্রতি মাসের ফি</span>
                        <input
                          type="number"
                          min="0"
                          value={contractForm.feePerMonth}
                          onChange={(e) => setContractForm({ ...contractForm, feePerMonth: Number(e.target.value) })}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 text-center outline-none"
                        />
                      </div>
                    </div>

                    {/* গাণিতিক ৫টি বক্স (Capture 19) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-200">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">চলতি বকেয়া টাকা</label>
                        <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 text-center">
                          ৳{contractCalculations.runningDue}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">চার বছরের চুক্তির অবশিষ্ট বকেয়া</label>
                        <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 text-center">
                          {studentMaster.baseContractRemaining}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-black text-slate-950 mb-1">আদায়কৃত টাকা *</label>
                        <input
                          type="number"
                          min="0"
                          value={contractForm.collectedAmount}
                          onChange={(e) => setContractForm({ ...contractForm, collectedAmount: Number(e.target.value) })}
                          className="w-full bg-white border border-teal-600 rounded-xl px-3 py-2 text-sm font-mono font-black text-teal-950 text-center outline-none"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-amber-700 mb-1">আর্থিক মওকুফ</label>
                        <input
                          type="number"
                          min="0"
                          value={contractForm.waiverAmount}
                          onChange={(e) => setContractForm({ ...contractForm, waiverAmount: Number(e.target.value) })}
                          className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-sm font-mono font-bold text-slate-950 text-center outline-none"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-black text-rose-800 mb-1">বর্তমান বকেয়া</label>
                        <div className="w-full bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-sm font-mono font-black text-rose-950 text-center">
                          ৳{contractCalculations.remaining.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* অপশন ২: অতিরিক্ত সেমিস্টার ফি ফরম */}
                {feeCategoryTab === "extended_fee" && (
                  <div className="bg-amber-50/40 border border-amber-200 rounded-3xl p-5 space-y-4 shadow-2xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-xs font-black">
                        2
                      </span>
                      <div className="min-w-[180px]">
                        <select
                          value={extendedForm.sector}
                          onChange={(e) => setExtendedForm({ ...extendedForm, sector: e.target.value })}
                          className="w-full bg-white border border-amber-300 font-bold text-xs text-slate-950 rounded-xl px-3 py-1.5 outline-none cursor-pointer"
                        >
                          <option value="অতিরিক্ত সেমিস্টার ফি">অতিরিক্ত সেমিস্টার ফি</option>
                          <option value="বিলম্বিত সেশন চার্জ">বিলম্বিত সেশন চার্জ</option>
                        </select>
                      </div>
                      <span className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                        <Clock size={11} />
                        <span>কোর্স মেয়াদোত্তীর্ণ অতিরিক্ত হিসাব</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-1">সর্বশেষ জমার তারিখ</span>
                        <select className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none">
                          <option>সর্বশেষ: {extendedForm.lastPaymentDate}</option>
                        </select>
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-1">বর্তমান জমার তারিখ</span>
                        <input
                          type="text"
                          value={extendedForm.currentPaymentDate}
                          onChange={(e) => setExtendedForm({ ...extendedForm, currentPaymentDate: e.target.value })}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 outline-none"
                        />
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-1">অতিরিক্ত মোট মাস / সেমিস্টার</span>
                        <input
                          type="number"
                          min="0"
                          value={extendedForm.totalMonthsOrSemester}
                          onChange={(e) => setExtendedForm({ ...extendedForm, totalMonthsOrSemester: Number(e.target.value) })}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 text-center outline-none"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-1">প্রতি মাসের / সেমিস্টারের ফি</span>
                        <input
                          type="number"
                          min="0"
                          value={extendedForm.feePerUnit}
                          onChange={(e) => setExtendedForm({ ...extendedForm, feePerUnit: Number(e.target.value) })}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-950 text-center outline-none"
                          placeholder="2000"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-amber-200/80">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">চলতি বকেয়া টাকা</label>
                        <div className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 text-center">
                          ৳{extendedCalculations.runningDue}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-amber-950 mb-1">অতিরিক্ত মেয়াদের পূর্বের বকেয়া</label>
                        <input
                          type="number"
                          min="0"
                          value={extendedForm.initialExtendedDue}
                          onChange={(e) => setExtendedForm({ ...extendedForm, initialExtendedDue: Number(e.target.value) })}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 text-center outline-none"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-black text-slate-950 mb-1">আদায়কৃত টাকা *</label>
                        <input
                          type="number"
                          min="0"
                          value={extendedForm.collectedAmount}
                          onChange={(e) => setExtendedForm({ ...extendedForm, collectedAmount: Number(e.target.value) })}
                          className="w-full bg-white border border-teal-600 rounded-xl px-3 py-2 text-sm font-mono font-black text-teal-950 text-center outline-none"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-amber-700 mb-1">আর্থিক মওকুফ</label>
                        <input
                          type="number"
                          min="0"
                          value={extendedForm.waiverAmount}
                          onChange={(e) => setExtendedForm({ ...extendedForm, waiverAmount: Number(e.target.value) })}
                          className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-sm font-mono font-bold text-slate-950 text-center outline-none"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-black text-rose-800 mb-1">বর্তমান বকেয়া (অতিরিক্ত)</label>
                        <div className="w-full bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-sm font-mono font-black text-rose-950 text-center">
                          ৳{extendedCalculations.remaining.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ফুটার বাটন */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  className="bg-slate-900 hover:bg-black text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer shadow-sm transition"
                >
                  <Printer size={15} />
                  <span>রশিদ প্রিন্ট করুন</span>
                </button>
              </div>

            </div>
          )}

          {/* =================================================================
              ২. প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি ম্যানেজমেন্ট (Capture 20)
          ================================================================= */}
          {activeModule === "inventory" && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-black text-slate-950 flex items-center gap-2">
                    <Boxes className="text-indigo-600" size={18} />
                    <span>প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি ম্যানেজমেন্ট</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">ফার্নিচার, প্র্যাকটিক্যাল ল্যাব সামগ্রী, স্টেশনারী ও ইলেকট্রিক মালামালের স্বয়ংক্রিয় হিসাব</p>
                </div>
                <button className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold px-3.5 py-1.5 rounded-xl">
                  + নতুন খাত তৈরি
                </button>
              </div>

              {/* সাব-ট্যাবসমূহ [Capture 20] */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setInventorySubTab("item_master")}
                  className={`px-4 py-2 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
                    inventorySubTab === "item_master" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  <Boxes size={14} />
                  <span>আইটেম মাস্টার</span>
                  <span className="bg-rose-100 text-rose-700 text-[10px] px-1.5 rounded-full">2 কম</span>
                </button>

                <button
                  onClick={() => setInventorySubTab("delivery")}
                  className={`px-4 py-2 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
                    inventorySubTab === "delivery" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  <Truck size={14} />
                  <span>বিভাগীয় ডেলিভারী</span>
                  <span className="bg-slate-200 text-slate-700 text-[10px] px-1.5 rounded-full">4</span>
                </button>

                <button
                  onClick={() => setInventorySubTab("damaged")}
                  className={`px-4 py-2 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
                    inventorySubTab === "damaged" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  <RotateCcw size={14} />
                  <span>নষ্ট ও ফেরত মাল</span>
                  <span className="bg-slate-200 text-slate-700 text-[10px] px-1.5 rounded-full">2</span>
                </button>

                <button
                  onClick={() => setInventorySubTab("audit")}
                  className={`px-4 py-2 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
                    inventorySubTab === "audit" ? "bg-teal-800 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  <FileCheck2 size={14} />
                  <span>অডিট রিপোর্ট</span>
                </button>
              </div>

              {/* কন্টেন্ট বক্স */}
              <div className="p-8 text-center text-slate-500 font-bold border border-slate-200 rounded-2xl bg-slate-50">
                আইটেম মাস্টার ও অডিট মডিউল সক্রিয় রয়েছে।
              </div>
            </div>
          )}

          {/* =================================================================
              ৩. SQLite Backup & Restore Console (Capture 21)
          ================================================================= */}
          {activeModule === "database" && (
            <div className="bg-[#0b1329] text-white rounded-3xl p-6 sm:p-8 space-y-6 font-sans border border-slate-800 shadow-2xl">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
                <Database size={24} className="text-indigo-400" />
                <div>
                  <h2 className="text-lg font-black text-white">SQLite Backup & Restore</h2>
                  <p className="text-xs text-slate-400 mt-0.5">রিলেশনাল ডাটাবেজ ডাম্প ও ডিজাস্টার রিকভারি কনসোল</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[#111c44]/50 border border-slate-800 rounded-3xl p-5 space-y-3">
                  <h3 className="text-sm font-black text-white">JSON SNAPSHOT BACKUP</h3>
                  <p className="text-xs text-slate-400">১৮টি কোর্স ও শিক্ষার্থী লেজারের সম্পূর্ণ ব্যাকআপ।</p>
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-black text-xs py-2.5 rounded-xl cursor-pointer transition active:scale-95"
                  >
                    Download JSON Backup
                  </button>
                </div>

                <div className="bg-[#111c44]/50 border border-slate-800 rounded-3xl p-5 space-y-3">
                  <h3 className="text-sm font-black text-white">SQLITE SQL DUMP</h3>
                  <p className="text-xs text-slate-400">SQLite 3.x স্ট্যান্ডার্ড রিলেশনাল স্ক্রিপ্ট।</p>
                  <button
                    type="button"
                    onClick={handleDownloadSql}
                    className="w-full bg-[#059669] hover:bg-[#047857] text-white font-black text-xs py-2.5 rounded-xl cursor-pointer transition active:scale-95"
                  >
                    Download .SQL Dump
                  </button>
                </div>

                <div className="bg-[#111c44]/50 border border-slate-800 rounded-3xl p-5 space-y-3">
                  <h3 className="text-sm font-black text-white">RESTORE FROM BACKUP FILE</h3>
                  <p className="text-xs text-slate-400">পূর্বের ব্যাকআপ স্ন্যাপশট আপলোড করে পুনরুদ্ধার করুন।</p>
                  <label className="w-full bg-[#d97706] hover:bg-[#b45309] text-white font-black text-xs py-2.5 rounded-xl cursor-pointer transition active:scale-95 block text-center">
                    Upload & Restore DB
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          try {
                            const parsed = JSON.parse(ev.target?.result as string);
                            if (parsed.tables) {
                              Object.entries(parsed.tables).forEach(([k, v]) => {
                                localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
                              });
                              alert("✓ ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!");
                              window.dispatchEvent(new Event("storage"));
                            }
                          } catch {
                            alert("ভুল ফাইল ফরম্যাট!");
                          }
                        };
                        reader.readAsText(file);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

    </div>
  );
}
