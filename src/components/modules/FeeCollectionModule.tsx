import React, { useState, useEffect } from "react";
import { Plus, Trash2, Printer, CheckCircle2, DollarSign, X, Receipt } from "lucide-react";

export interface FeeItem {
  id: number | string;
  feeType: string;
  semester: string;
  amount: number;
}

export interface FeeTransaction {
  voucherNo: string;
  date: string;
  studentId: string;
  studentName: string;
  courseName?: string;
  method: string;
  items: FeeItem[];
  totalAmount: number;
}

export interface InstitutionInfo {
  nameBn?: string;
  nameEn?: string;
  address?: string;
  emailWebsite?: string;
  [key: string]: any;
}

export interface StudentInfo {
  id: string;
  nameBn: string;
  nameEn?: string;
  courseName?: string;
  [key: string]: any;
}

interface FeeCollectionModuleProps {
  institution?: InstitutionInfo;
  studentsList?: StudentInfo[];
}

export default function FeeCollectionModule({ institution, studentsList }: FeeCollectionModuleProps) {
  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // নির্বাচিত শিক্ষার্থী ও সাধারণ তথ্য
  const [selectedStudentId, setSelectedStudentId] = useState(
    studentsList && studentsList.length > 0 ? studentsList[0].id : "STU-2026-1001"
  );
  const [paymentDate, setPaymentDate] = useState("2026-09-18");
  const [paymentMethod, setPaymentMethod] = useState("নগদ (Cash)");

  // একাধিক ফি আইটেমের লিস্ট স্টেট
  const [feeItems, setFeeItems] = useState<FeeItem[]>([
    { id: 1, feeType: "টিউশন ফি", semester: "১ম সেমিস্টার", amount: 5000 }
  ]);

  // লেনদেন হিস্ট্রি স্টেট
  const [transactions, setTransactions] = useState<FeeTransaction[]>(() => {
    if (
      localStorage.getItem("bunc_clean_factory_mode") === "true" ||
      localStorage.getItem("bunc_erp_factory_reset_active") === "true" ||
      localStorage.getItem("app_is_factory_reset") === "true" ||
      localStorage.getItem("bunc_system_factory_reset") === "true" ||
      localStorage.getItem("erp_fee_transactions") === "[]"
    ) {
      return [];
    }
    const saved = localStorage.getItem("erp_fee_transactions");
    return saved ? JSON.parse(saved) : [];
  });

  // রিয়্যাক্টিভ রিসেট লিসেনার
  useEffect(() => {
    const handleReset = () => {
      setTransactions([]);
    };
    window.addEventListener("bunc_clean_factory_reset", handleReset);
    window.addEventListener("bimdt_db_purged", handleReset);
    window.addEventListener("bimdt_vouchers_updated", handleReset);
    window.addEventListener("erp_database_reset", handleReset);
    return () => {
      window.removeEventListener("bunc_clean_factory_reset", handleReset);
      window.removeEventListener("bimdt_db_purged", handleReset);
      window.removeEventListener("bimdt_vouchers_updated", handleReset);
      window.removeEventListener("erp_database_reset", handleReset);
    };
  }, []);

  // প্রিন্ট ভাউচার স্টেট
  const [activePrintVoucher, setActivePrintVoucher] = useState<FeeTransaction | null>(null);

  useEffect(() => {
    localStorage.setItem("erp_fee_transactions", JSON.stringify(transactions));
  }, [transactions]);

  // নতুন ফি-এর সারি যোগ করা
  const handleAddFeeItem = () => {
    setFeeItems([
      ...feeItems,
      { id: Date.now(), feeType: "পরীক্ষা ফি", semester: "১ম সেমিস্টার", amount: 0 }
    ]);
  };

  // ফি সারি মুছে ফেলা
  const handleRemoveFeeItem = (id: number | string) => {
    if (feeItems.length === 1) {
      alert("কমপক্ষে একটি ফি-এর খাত থাকতে হবে!");
      return;
    }
    setFeeItems(feeItems.filter((item) => item.id !== id));
  };

  // নির্দিষ্ট সারির মান পরিবর্তন
  const handleFeeItemChange = (id: number | string, field: keyof FeeItem, value: any) => {
    setFeeItems(
      feeItems.map((item) =>
        item.id === id
          ? { ...item, [field]: field === "amount" ? Number(value) || 0 : value }
          : item
      )
    );
  };

  // মোট টাকার হিসাব
  const totalPayableAmount = feeItems.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  // ফি জমা ও ভাউচার তৈরি
  const handleCollectFees = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalPayableAmount <= 0) {
      alert("অনুগ্রহ করে সঠিক টাকার পরিমাণ দিন!");
      return;
    }

    const currentStudent = studentsList?.find((s) => s.id === selectedStudentId) || {
      nameBn: "রাকিবুল হাসান",
      id: selectedStudentId,
      courseName: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি"
    };

    const newVoucher: FeeTransaction = {
      voucherNo: `TRX-${Math.floor(1000 + Math.random() * 9000)}`,
      date: paymentDate,
      studentId: currentStudent.id,
      studentName: currentStudent.nameBn,
      courseName: currentStudent.courseName || "মেডিকেল টেকনোলজি",
      method: paymentMethod,
      items: [...feeItems],
      totalAmount: totalPayableAmount
    };

    const updatedTx = [newVoucher, ...transactions];
    setTransactions(updatedTx);
    showNotify("একাধিক ফি একসাথে জমা নিয়ে রসিদ তৈরি সম্পন্ন হয়েছে!");

    // ফর্ম রিসেট
    setFeeItems([{ id: Date.now(), feeType: "টিউশন ফি", semester: "১ম সেমিস্টার", amount: 0 }]);

    // সরাসরি প্রিন্ট উইন্ডো ওপেন করার জন্য সেট
    setActivePrintVoucher(newVoucher);
  };

  // সরাসরি মানি রিসিট প্রিন্ট ফাংশন
  const printMoneyReceipt = (voucher: FeeTransaction) => {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("ব্রাউজারের পপ-আপ ব্লক করা আছে! অনুগ্রহ করে পপ-আপ আনব্লক করুন।");
      return;
    }
    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>মানি রিসিট - ${voucher.voucherNo}</title>
        <style>
          @page { size: A5 landscape; margin: 10mm; }
          body { font-family: 'Kalpurush', 'Nikosh', sans-serif; color: #111; margin: 0; padding: 10px; font-size: 10.5pt; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 6px; margin-bottom: 12px; }
          .header h2 { margin: 0; color: #1e3a8a; font-size: 15pt; }
          .badge { text-align: center; margin: 5px 0 10px 0; }
          .badge span { background: #047857; color: #fff; padding: 3px 12px; border-radius: 6px; font-weight: bold; font-size: 10pt; }
          .meta-table { width: 100%; margin-bottom: 10px; }
          .meta-table td { padding: 3px 0; font-size: 10pt; }
          table.items { width: 100%; border-collapse: collapse; margin-top: 8px; }
          table.items th, table.items td { border: 1px solid #475569; padding: 6px 8px; text-align: left; }
          table.items th { background: #f1f5f9; font-weight: bold; }
          .total-row { font-weight: bold; background: #f8fafc; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; text-align: center; font-size: 9.5pt; }
          .sign-line { border-top: 1px dashed #333; width: 150px; padding-top: 4px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>${institution?.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি"}</h2>
          <p style="margin: 2px 0; font-size: 9pt;">${institution?.address || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ।"}</p>
        </div>

        <div class="badge">
          <span>অর্থ আদায়ের মানি রিসিট (ফি ভাউচার)</span>
        </div>

        <table class="meta-table">
          <tr>
            <td><strong>রশিদ নং:</strong> ${voucher.voucherNo}</td>
            <td style="text-align: right;"><strong>তারিখ:</strong> ${voucher.date}</td>
          </tr>
          <tr>
            <td><strong>শিক্ষার্থীর নাম:</strong> ${voucher.studentName} (${voucher.studentId})</td>
            <td style="text-align: right;"><strong>পরিশোধ মাধ্যম:</strong> ${voucher.method}</td>
          </tr>
        </table>

        <table class="items">
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">নং</th>
              <th>আদায়ের খাত</th>
              <th>সেমিস্টার / বর্ষ</th>
              <th style="text-align: right; width: 120px;">পরিমাণ (৳)</th>
            </tr>
          </thead>
          <tbody>
            ${voucher.items
              .map(
                (item, idx) => `
                <tr>
                  <td style="text-align: center;">${idx + 1}</td>
                  <td>${item.feeType}</td>
                  <td>${item.semester}</td>
                  <td style="text-align: right; font-weight: bold;">৳${item.amount}</td>
                </tr>
              `
              )
              .join("")}
            <tr class="total-row">
              <td colspan="3" style="text-align: right;">সর্বমোট আদায়কৃত টাকা:</td>
              <td style="text-align: right; color: #047857; font-size: 11pt;">৳${voucher.totalAmount}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <div><div class="sign-line">শিক্ষার্থী / অভিভাবকের স্বাক্ষর</div></div>
          <div><div class="sign-line">আদায়কারীর স্বাক্ষর ও সিল</div></div>
        </div>

        <script>
          window.onload = function() { window.print(); }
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

      {/* সদ্য তৈরি ভাউচারের কুইক প্রিন্ট ব্যানার */}
      {activePrintVoucher && (
        <div className="bg-emerald-50 border border-emerald-300 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
              <Receipt size={20} />
            </div>
            <div>
              <h4 className="font-bold text-emerald-950 text-sm">
                নতুন মানি রিসিট প্রস্তুত: <span className="font-mono text-emerald-800">{activePrintVoucher.voucherNo}</span>
              </h4>
              <p className="text-[11px] text-emerald-700">
                শিক্ষার্থী: {activePrintVoucher.studentName} • সর্বমোট: ৳{activePrintVoucher.totalAmount} ({activePrintVoucher.method})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => printMoneyReceipt(activePrintVoucher)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow"
            >
              <Printer size={15} /> এখনই প্রিন্ট করুন
            </button>
            <button
              onClick={() => setActivePrintVoucher(null)}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 p-2 rounded-xl transition cursor-pointer"
              title="বন্ধ করুন"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* বাম পাশ: একাধিক ফি ইনপুট ফরম */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <DollarSign className="text-emerald-600" size={18} /> ফি আদায় ফরম (মাল্টিপল এন্ট্রি)
            </h3>
            <p className="text-[11px] text-slate-500">একই তারিখে একাধিক খাতের ফি যোগ করে একটি রশিদ ভাউচার কাটুন</p>
          </div>

          <form onSubmit={handleCollectFees} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">শিক্ষার্থী নির্বাচন:</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full border border-slate-300 p-2 rounded-xl bg-white outline-none font-bold text-indigo-700"
                >
                  {studentsList && studentsList.length > 0 ? (
                    studentsList.map((stu) => (
                      <option key={stu.id} value={stu.id}>
                        {stu.nameBn} ({stu.id})
                      </option>
                    ))
                  ) : (
                    <option value="STU-2026-1001">রাকিবুল হাসান (STU-2026-1001)</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">জমার তারিখ:</label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full border border-slate-300 p-2 rounded-xl outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">পরিশোধের মাধ্যম:</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full border border-slate-300 p-2 rounded-xl bg-white outline-none"
              >
                <option>নগদ (Cash)</option>
                <option>বিকাশ (bKash)</option>
                <option>নগদ (Nagad)</option>
                <option>ব্যাংক ডিপোজিট</option>
              </select>
            </div>

            {/* একাধিক ফি খাতের ডাইনামিক তালিকা */}
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex justify-between items-center">
                <label className="font-bold text-slate-700">ফি-এর খাত ও টাকার বিবরণ:</label>
                <button
                  type="button"
                  onClick={handleAddFeeItem}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1 border border-indigo-200 cursor-pointer"
                >
                  <Plus size={13} /> আরও খাত যোগ করুন
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {feeItems.map((item, index) => (
                  <div key={item.id} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-400 w-5 text-center">{index + 1}.</span>

                    {/* খাতের ড্রপডাউন */}
                    <div className="flex-1">
                      <select
                        value={item.feeType}
                        onChange={(e) => handleFeeItemChange(item.id, "feeType", e.target.value)}
                        className="w-full border border-slate-300 p-1.5 rounded-lg bg-white outline-none text-xs"
                      >
                        <option>ভর্তির ফি</option>
                        <option>টিউশন ফি</option>
                        <option>উন্নয়ন ফি</option>
                        <option>পরীক্ষা ফি</option>
                        <option>ল্যাব ও প্র্যাকটিক্যাল ফি</option>
                        <option>সেশন ফি</option>
                        <option>সার্টিফিকেট / প্রশংসাপত্র ফি</option>
                      </select>
                    </div>

                    {/* সেমিস্টার */}
                    <div className="w-28">
                      <select
                        value={item.semester}
                        onChange={(e) => handleFeeItemChange(item.id, "semester", e.target.value)}
                        className="w-full border border-slate-300 p-1.5 rounded-lg bg-white outline-none text-xs"
                      >
                        <option>১ম সেমিস্টার</option>
                        <option>২য় সেমিস্টার</option>
                        <option>৩য় সেমিস্টার</option>
                        <option>৪র্থ সেমিস্টার</option>
                        <option>৫ম সেমিস্টার</option>
                        <option>৬ষ্ঠ সেমিস্টার</option>
                        <option>৭ম সেমিস্টার</option>
                        <option>৮ম সেমিস্টার</option>
                      </select>
                    </div>

                    {/* টাকা */}
                    <div className="w-28">
                      <input
                        type="number"
                        placeholder="টাকা"
                        value={item.amount || ""}
                        onChange={(e) => handleFeeItemChange(item.id, "amount", e.target.value)}
                        className="w-full border border-slate-300 p-1.5 rounded-lg bg-white outline-none font-bold text-right text-emerald-700"
                      />
                    </div>

                    {/* সারি মুছে ফেলা */}
                    <button
                      type="button"
                      onClick={() => handleRemoveFeeItem(item.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-lg cursor-pointer"
                      title="মুছুন"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* মোট টাকা ও সাবমিট বাটন */}
            <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex justify-between items-center">
              <span className="font-bold text-emerald-950">সর্বমোট প্রদেয় ফি:</span>
              <span className="text-base font-bold text-emerald-700 font-mono">৳{totalPayableAmount}</span>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-1.5 text-xs"
            >
              <CheckCircle2 size={15} /> টাকা জমা ও সম্মিলিত রশিদ তৈরি
            </button>
          </form>
        </div>

        {/* ডান পাশ: লেনদেনের হিস্ট্রি ও সিঙ্গেল ভাউচার প্রিন্ট */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-slate-900">লেনদেনের হিস্ট্রি ও ভাউচার রসিদ</h3>
            <p className="text-[11px] text-slate-500">যেকোনো ভাউচারের পাশে প্রিন্ট আইকনে চাপলে পূর্ণ রশিদ বের হবে</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border border-slate-200 rounded-xl overflow-hidden text-xs">
              <thead className="bg-slate-50 border-b font-bold text-slate-600">
                <tr>
                  <th className="p-3">ভাউচার নং</th>
                  <th className="p-3">শিক্ষার্থী</th>
                  <th className="p-3">আদায়ের খাতসমূহ</th>
                  <th className="p-3 text-right">মোট পরিমাণ</th>
                  <th className="p-3 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.voucherNo} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-indigo-700">{tx.voucherNo}</td>
                    <td className="p-3 font-semibold text-slate-800">
                      <div>{tx.studentName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{tx.studentId}</div>
                    </td>
                    <td className="p-3">
                      <div className="space-y-0.5">
                        {tx.items.map((it, idx) => (
                          <div key={idx} className="text-[11px] text-slate-600">
                            • {it.feeType} ({it.semester}) : <span className="font-bold">৳{it.amount}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-700">৳{tx.totalAmount}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => printMoneyReceipt(tx)}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 p-1.5 rounded-lg transition cursor-pointer"
                        title="মানি রিসিট প্রিন্ট করুন"
                      >
                        <Printer size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400">
                      কোনো লেনদেনের তথ্য পাওয়া যায়নি।
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
