import React, { useState, useEffect } from "react";
import {
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Trash2,
  ShieldAlert,
  Award,
  Plus,
  Printer,
  FileText
} from "lucide-react";

export interface EmployeeLeaveQuota {
  id: string;
  name: string;
  designation: string;
  annualLeaveTotal: number;
  annualLeaveTaken: number;
  optionalLeaveTotal: number;
  optionalLeaveTaken: number;
  unauthorizedDays: number;
  disciplinaryFine: number;
}

export interface LeaveRecord {
  recordId: string;
  empId: string;
  name: string;
  category: string;
  days: number;
  date: string;
  reason: string;
  penalty: string;
  fine: number;
}

export default function LeaveManagementModule() {
  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // কর্মকর্তা ও কর্মচারীদের প্রাথমিক তালিকা ও ছুটির কোটা
  const [employees, setEmployees] = useState<EmployeeLeaveQuota[]>(() => {
    try {
      const saved = localStorage.getItem("erp_employee_leave_quota");
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: "EMP-101",
              name: "ড. মোস্তাফিজুর রহমান",
              designation: "অধ্যক্ষ",
              annualLeaveTotal: 20,
              annualLeaveTaken: 4,
              optionalLeaveTotal: 5,
              optionalLeaveTaken: 1,
              unauthorizedDays: 0,
              disciplinaryFine: 0
            },
            {
              id: "EMP-102",
              name: "মো: আরিফুল ইসলাম",
              designation: "অফিস সহকারী",
              annualLeaveTotal: 15,
              annualLeaveTaken: 5,
              optionalLeaveTotal: 3,
              optionalLeaveTaken: 2,
              unauthorizedDays: 1,
              disciplinaryFine: 500
            },
            {
              id: "EMP-103",
              name: "ফারহানা সুলতানা",
              designation: "অ্যাডমিন অফিসার",
              annualLeaveTotal: 15,
              annualLeaveTaken: 2,
              optionalLeaveTotal: 3,
              optionalLeaveTaken: 0,
              unauthorizedDays: 0,
              disciplinaryFine: 0
            }
          ];
    } catch {
      return [];
    }
  });

  // ছুটির আবেদন ও শৃঙ্খলাভঙ্গ এন্ট্রি স্টেট
  const [selectedEmpId, setSelectedEmpId] = useState("EMP-102");
  const [leaveCategory, setLeaveCategory] = useState("বাৎসরিক ছুটি"); // 'বাৎসরিক ছুটি' | 'ঐচ্ছিক ছুটি' | 'অনুমোদনহীন / শৃঙ্খলাভঙ্গ'
  const [startDate, setStartDate] = useState("2026-09-19");
  const [totalDays, setTotalDays] = useState(1);
  const [reason, setReason] = useState("");
  const [penaltyAction, setPenaltyAction] = useState("কোনো শাস্তি নয়"); // 'বেতন কর্তন' | 'শোকজ নোটিশ' | 'সতর্কীকরণ'
  const [fineAmount, setFineAmount] = useState(0);

  // ছুটির ইতিহাস ও রেকর্ড
  const [leaveRecords, setLeaveRecords] = useState<LeaveRecord[]>(() => {
    try {
      if (
        localStorage.getItem("bunc_erp_factory_reset_active") === "true" ||
        localStorage.getItem("bunc_system_factory_reset") === "true" ||
        localStorage.getItem("app_is_factory_reset") === "true"
      ) {
        return [];
      }
      const saved = localStorage.getItem("erp_leave_records_log");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handleReset = () => {
      setLeaveRecords([]);
    };
    window.addEventListener("bunc_erp_complete_reset", handleReset);
    window.addEventListener("bunc_system_data_wiped", handleReset);
    window.addEventListener("bunc_factory_reset_triggered", handleReset);
    return () => {
      window.removeEventListener("bunc_erp_complete_reset", handleReset);
      window.removeEventListener("bunc_system_data_wiped", handleReset);
      window.removeEventListener("bunc_factory_reset_triggered", handleReset);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("erp_employee_leave_quota", JSON.stringify(employees));
    } catch {}
  }, [employees]);

  useEffect(() => {
    try {
      localStorage.setItem("erp_leave_records_log", JSON.stringify(leaveRecords));
    } catch {}
  }, [leaveRecords]);

  // নতুন ছুটির আবেদন / শৃঙ্খলাভঙ্গের শাস্তি নিশ্চিতকরণ
  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((item) => item.id === selectedEmpId);
    if (!emp) return;

    const days = Number(totalDays) || 1;

    // ছুটির ব্যালেন্স ও শৃঙ্খলাভঙ্গ আপডেট
    const updatedEmployees = employees.map((item) => {
      if (item.id === selectedEmpId) {
        if (leaveCategory === "বাৎসরিক ছুটি") {
          return { ...item, annualLeaveTaken: item.annualLeaveTaken + days };
        } else if (leaveCategory === "ঐচ্ছিক ছুটি") {
          return { ...item, optionalLeaveTaken: item.optionalLeaveTaken + days };
        } else {
          // শৃঙ্খলাভঙ্গ
          return {
            ...item,
            unauthorizedDays: item.unauthorizedDays + days,
            disciplinaryFine: item.disciplinaryFine + (Number(fineAmount) || 0)
          };
        }
      }
      return item;
    });

    const newLog: LeaveRecord = {
      recordId: `LR-${Math.floor(100 + Math.random() * 900)}`,
      empId: emp.id,
      name: emp.name,
      category: leaveCategory,
      days: days,
      date: startDate,
      reason: reason || "ব্যক্তিগত কারণ",
      penalty: penaltyAction,
      fine: Number(fineAmount) || 0
    };

    setEmployees(updatedEmployees);
    setLeaveRecords([newLog, ...leaveRecords]);
    setReason("");
    setFineAmount(0);
    showNotify("ছুটি ও শৃঙ্খলাভঙ্গের রেকর্ড সফলভাবে সংরক্ষিত হয়েছে!");
  };

  // হিস্ট্রি থেকে রেকর্ড মুছে ফেলা
  const handleDeleteLog = (recordId: string) => {
    if (window.confirm("আপনি কি এই রেকর্ডটি মুছে ফেলতে চান?")) {
      const filtered = leaveRecords.filter((r) => r.recordId !== recordId);
      setLeaveRecords(filtered);
      showNotify("রেকর্ডটি মুছে ফেলা হয়েছে!");
    }
  };

  // ছুটির অনুমোদন পত্র বা শৃঙ্খলাভঙ্গের নোটিশ প্রিন্ট
  const handlePrintRecord = (log: LeaveRecord) => {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("ব্রাউজারের পপ-আপ ব্লক করা আছে! দয়া করে পপ-আপ চালু করুন।");
      return;
    }

    const isDisciplinary = log.category === "অনুমোদনহীন / শৃঙ্খলাভঙ্গ";

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${isDisciplinary ? "শৃঙ্খলাভঙ্গ ও শাস্তিমূলক নোটিশ" : "ছুটি অনুমোদন পত্র"} - ${log.recordId}</title>
        <style>
          @page { size: A5 landscape; margin: 10mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Kalpurush', 'Nikosh', sans-serif; color: #0f172a; margin: 0; padding: 12px; font-size: 11pt; line-height: 1.5; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 6px; margin-bottom: 12px; }
          .header h2 { margin: 0; color: #1e3a8a; font-size: 16pt; }
          .header p { margin: 2px 0; font-size: 9.5pt; color: #475569; }
          .badge-box { text-align: center; margin: 10px 0 14px 0; }
          .badge { padding: 4px 16px; border-radius: 6px; font-weight: bold; font-size: 11pt; text-transform: uppercase; }
          .badge-leave { background: #047857; color: #fff; }
          .badge-penalty { background: #b91c1c; color: #fff; }
          .info-table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          .info-table td { padding: 6px 8px; border: 1px solid #cbd5e1; }
          .info-table td.label { width: 30%; background: #f8fafc; font-weight: bold; }
          .footer-signs { margin-top: 50px; display: flex; justify-content: space-between; text-align: center; font-size: 10pt; }
          .sign-line { border-top: 1px dashed #333; width: 140px; padding-top: 4px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি</h2>
          <p>লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮ | ইমেইল: info.bimdt@gmail.com</p>
        </div>

        <div class="badge-box">
          <span class="badge ${isDisciplinary ? "badge-penalty" : "badge-leave"}">
            ${isDisciplinary ? "শৃঙ্খলাভঙ্গ ও শাস্তিমূলক আদেশনামা" : "অফিশিয়াল ছুটি অনুমোদন পত্র"}
          </span>
        </div>

        <table class="info-table">
          <tr>
            <td class="label">রেকর্ড রেফারেন্স নং:</td>
            <td><strong>${log.recordId}</strong></td>
          </tr>
          <tr>
            <td class="label">কর্মকর্তা / কর্মচারীর নাম:</td>
            <td><strong>${log.name}</strong> (আইডি: ${log.empId})</td>
          </tr>
          <tr>
            <td class="label">ক্যাটাগরি / প্রকৃতি:</td>
            <td><strong>${log.category}</strong></td>
          </tr>
          <tr>
            <td class="label">দিন সংখ্যা ও শুরুর তারিখ:</td>
            <td>${log.days} দিন (শুরু: ${log.date})</td>
          </tr>
          <tr>
            <td class="label">কারণ / বিবরণ:</td>
            <td>${log.reason}</td>
          </tr>
          <tr>
            <td class="label">গৃহীত প্রশাসনিক ব্যবস্থা:</td>
            <td>${log.penalty} ${log.fine > 0 ? `| জরিমানা / কর্তন: ৳${log.fine}` : ""}</td>
          </tr>
        </table>

        <div class="footer-signs">
          <div><div class="sign-line">কর্মকর্তা/কর্মচারীর স্বাক্ষর</div></div>
          <div><div class="sign-line">এইচআর / শাখা প্রধান</div></div>
          <div><div class="sign-line">অধ্যক্ষ / পরিচালক</div></div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 300);
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div className="space-y-6 text-xs text-slate-800">
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* শীর্ষ শিরোনাম */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="text-indigo-600" size={20} /> কর্মচারী ছুটি ও শৃঙ্খলাভঙ্গ ব্যবস্থাপনা
          </h2>
          <p className="text-[11px] text-slate-500">ঐচ্ছিক, বাৎসরিক ছুটি নির্ধারণ ও শৃঙ্খলাভঙ্গে শাস্তিমূলক ব্যবস্থার রেকর্ড</p>
        </div>
      </div>

      {/* ১. ছুটির কোটা ও রিয়েল-টাইম ব্যালেন্স কার্ড (আইকনিক গ্রিড) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {employees.map((emp) => {
          const annualRemaining = emp.annualLeaveTotal - emp.annualLeaveTaken;
          const optionalRemaining = emp.optionalLeaveTotal - emp.optionalLeaveTaken;

          return (
            <div
              key={emp.id}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-400 transition space-y-3"
            >
              <div className="flex justify-between items-start border-b border-slate-100 pb-2">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{emp.name}</h4>
                  <p className="text-[10px] text-slate-400">{emp.designation} • ID: {emp.id}</p>
                </div>
                {emp.unauthorizedDays > 0 && (
                  <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                    <ShieldAlert size={12} /> {emp.unauthorizedDays} দিন বিনা অনুমতি
                  </span>
                )}
              </div>

              {/* ছুটির কোটা প্রগ্রেস */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <Award size={13} className="text-indigo-600" /> বাৎসরিক ছুটি অবশিষ্ট:
                  </span>
                  <span className="font-bold text-slate-900">{annualRemaining} / {emp.annualLeaveTotal} দিন</span>
                </div>

                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                    <Clock size={13} className="text-emerald-600" /> ঐচ্ছিক ছুটি অবশিষ্ট:
                  </span>
                  <span className="font-bold text-slate-900">{optionalRemaining} / {emp.optionalLeaveTotal} দিন</span>
                </div>

                {emp.disciplinaryFine > 0 && (
                  <div className="flex justify-between items-center text-[11px] bg-rose-50 p-2 rounded-xl border border-rose-200">
                    <span className="text-rose-700 font-bold flex items-center gap-1">
                      <AlertTriangle size={13} /> মোট জরিমানা/কর্তন:
                    </span>
                    <span className="font-bold text-rose-700 font-mono">৳{emp.disciplinaryFine}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ২. নতুন ছুটি ও শৃঙ্খলাভঙ্গ এন্ট্রি ফরম এবং হিস্ট্রি টেবিল */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ফর্ম সেকশন */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Plus className="text-indigo-600" size={16} /> ছুটি বা শৃঙ্খলাভঙ্গ এন্ট্রি
            </h3>
          </div>

          <form onSubmit={handleApplyLeave} className="space-y-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">কর্মকর্তা / কর্মচারী নির্বাচন:</label>
              <select
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="w-full border border-slate-300 p-2 rounded-xl outline-none font-bold text-indigo-700 bg-white"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.designation})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">ছুটির ধরন / ক্যাটাগরি:</label>
              <select
                value={leaveCategory}
                onChange={(e) => setLeaveCategory(e.target.value)}
                className="w-full border border-slate-300 p-2 rounded-xl outline-none font-semibold bg-white"
              >
                <option>বাৎসরিক ছুটি</option>
                <option>ঐচ্ছিক ছুটি</option>
                <option>অনুমোদনহীন / শৃঙ্খলাভঙ্গ</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">শুরুর তারিখ:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-slate-300 p-2 rounded-xl outline-none font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">দিনের সংখ্যা:</label>
                <input
                  type="number"
                  min="1"
                  value={totalDays}
                  onChange={(e) => setTotalDays(Number(e.target.value) || 1)}
                  className="w-full border border-slate-300 p-2 rounded-xl outline-none font-bold"
                />
              </div>
            </div>

            {/* শৃঙ্খলাভঙ্গ হলে শাস্তিমূলক ব্যবস্থা প্রদর্শন */}
            {leaveCategory === "অনুমোদনহীন / শৃঙ্খলাভঙ্গ" && (
              <div className="p-3 bg-rose-50/80 border border-rose-200 rounded-xl space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-rose-800 text-[11px]">
                  <ShieldAlert size={14} /> শৃঙ্খলাভঙ্গজনিত শাস্তিমূলক ব্যবস্থা
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">শাস্তির ধরন:</label>
                    <select
                      value={penaltyAction}
                      onChange={(e) => setPenaltyAction(e.target.value)}
                      className="w-full border border-rose-300 p-1.5 rounded-lg text-xs bg-white"
                    >
                      <option>বেতন কর্তন</option>
                      <option>শোকজ নোটিশ</option>
                      <option>লিখিত সতর্কীকরণ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">জরিমানা/কর্তন (৳):</label>
                    <input
                      type="number"
                      placeholder="টাকার পরিমাণ"
                      value={fineAmount}
                      onChange={(e) => setFineAmount(Number(e.target.value) || 0)}
                      className="w-full border border-rose-300 p-1.5 rounded-lg text-xs font-bold text-rose-700"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">ছুটির সুনির্দিষ্ট কারণ / নোট:</label>
              <textarea
                rows={2}
                placeholder="ছুটি বা অনুপস্থিতির কারণ লিখুন..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border border-slate-300 p-2 rounded-xl outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 size={15} /> ছুটি / শাস্তির রেকর্ড সেভ করুন
            </button>
          </form>
        </div>

        {/* ছুটির লগ ও শৃঙ্খলাভঙ্গ হিস্ট্রি টেবিল */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <FileText size={16} className="text-indigo-600" /> ছুটির রেকর্ড ও শৃঙ্খলা রিপোর্ট
            </h3>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-lg border border-indigo-200">
              মোট রেকর্ড: {leaveRecords.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 border-b font-bold text-slate-600">
                <tr>
                  <th className="p-2.5">কর্মকর্তা</th>
                  <th className="p-2.5">ক্যাটাগরি</th>
                  <th className="p-2.5">দিন ও তারিখ</th>
                  <th className="p-2.5">শাস্তিমূলক ব্যবস্থা</th>
                  <th className="p-2.5 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaveRecords.map((log) => (
                  <tr key={log.recordId} className="hover:bg-slate-50">
                    <td className="p-2.5">
                      <span className="font-bold text-slate-800 block">{log.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{log.empId}</span>
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                          log.category === "অনুমোদনহীন / শৃঙ্খলাভঙ্গ"
                            ? "bg-rose-100 text-rose-700"
                            : log.category === "ঐচ্ছিক ছুটি"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-indigo-100 text-indigo-700"
                        }`}
                      >
                        {log.category}
                      </span>
                      <p className="text-[10px] text-slate-500 mt-0.5">{log.reason}</p>
                    </td>
                    <td className="p-2.5 font-mono">
                      <span className="font-bold">{log.days} দিন</span>
                      <span className="block text-[10px] text-slate-400">{log.date}</span>
                    </td>
                    <td className="p-2.5">
                      {log.penalty !== "কোনো শাস্তি নয়" ? (
                        <div className="text-[10px] text-rose-700 font-bold">
                          • {log.penalty} {log.fine > 0 && `(৳${log.fine})`}
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400">অনুমোদিত</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handlePrintRecord(log)}
                          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 p-1.5 rounded-lg transition cursor-pointer border border-indigo-200"
                          title="আদেশনামা / অনুমোদনপত্র প্রিন্ট"
                        >
                          <Printer size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteLog(log.recordId)}
                          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg transition cursor-pointer"
                          title="রেকর্ড মুছুন"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
