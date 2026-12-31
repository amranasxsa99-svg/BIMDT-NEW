import React, { useState, useEffect } from "react";
import { CheckCircle2, AlertTriangle, ChevronDown } from "lucide-react";

export interface IncomeStudentLedgerProps {
  className?: string;
  onStudentSelect?: (student: any) => void;
}

export default function IncomeStudentLedger({ className = "", onStudentSelect }: IncomeStudentLedgerProps = {}) {
  // ১. আইডির ধরন: 'permanent' (স্থায়ী) অথবা 'temporary' (অস্থায়ী)
  const [idType, setIdType] = useState<"permanent" | "temporary">("permanent");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");

  // ডাটাবেজের তালিকা স্টেট
  const [permanentStudents, setPermanentStudents] = useState<any[]>([]);
  const [temporaryStudents, setTemporaryStudents] = useState<any[]>([]);
  const [currentStudentData, setCurrentStudentData] = useState<any>(null);
  const [manualSemester, setManualSemester] = useState<string>("১ম বর্ষ / ১ম সেমিস্টার");

  // ডাটাবেজ থেকে তথ্য রিফ্রেশ করার সার্বজনীন ফাংশন
  const syncDatabase = () => {
    try {
      const pData = JSON.parse(localStorage.getItem("bimdt_students_database") || "[]");
      const tData = JSON.parse(localStorage.getItem("bimdt_applications_database") || "[]");

      setPermanentStudents(pData);
      setTemporaryStudents(tData);

      // সক্রিয় মোড অনুযায়ী সর্বশেষ এন্ট্রিটি ডিফল্ট হিসেবে অটো-সিলেক্ট করা
      if (idType === "permanent" && pData.length > 0) {
        if (!selectedStudentId || !pData.some((s: any) => (s.id === selectedStudentId || s.studentId === selectedStudentId))) {
          const first = pData[0];
          const firstId = first.id || first.studentId;
          setSelectedStudentId(firstId);
          setCurrentStudentData(first);
          if (onStudentSelect) onStudentSelect(first);
        }
      } else if (idType === "temporary" && tData.length > 0) {
        if (!selectedStudentId || !tData.some((s: any) => (s.id === selectedStudentId || s.formNo === selectedStudentId))) {
          const first = tData[0];
          const firstId = first.id || first.formNo;
          setSelectedStudentId(firstId);
          setCurrentStudentData(first);
          if (onStudentSelect) onStudentSelect(first);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // লাইভ লিসেনার (ভর্তি পোর্টাল থেকে সেভ হওয়া মাত্রই পেজ রিলোড ছাড়াই ডাটা আসবে)
  useEffect(() => {
    syncDatabase();

    const handleCustomUpdate = (e: any) => {
      syncDatabase();
      if (e.detail?.newId) {
        if (e.detail.type === "permanent") {
          setIdType("permanent");
          setSelectedStudentId(e.detail.newId);
          setCurrentStudentData(e.detail.student);
          if (onStudentSelect) onStudentSelect(e.detail.student);
        } else {
          setIdType("temporary");
          setSelectedStudentId(e.detail.newId);
          setCurrentStudentData(e.detail.student);
          if (onStudentSelect) onStudentSelect(e.detail.student);
        }
      }
    };

    window.addEventListener("studentDatabaseUpdated", handleCustomUpdate);
    window.addEventListener("storage", syncDatabase);
    window.addEventListener("focus", syncDatabase);

    return () => {
      window.removeEventListener("studentDatabaseUpdated", handleCustomUpdate);
      window.removeEventListener("storage", syncDatabase);
      window.removeEventListener("focus", syncDatabase);
    };
  }, [idType]);

  // আইডির ধরন (Dropdown) পরিবর্তন করলে
  const handleIdTypeChange = (type: "permanent" | "temporary") => {
    setIdType(type);
    if (type === "permanent") {
      const first = permanentStudents[0];
      const firstId = first ? (first.id || first.studentId) : "";
      setSelectedStudentId(firstId);
      setCurrentStudentData(first || null);
      if (onStudentSelect) onStudentSelect(first || null);
    } else {
      const first = temporaryStudents[0];
      const firstId = first ? (first.id || first.formNo) : "";
      setSelectedStudentId(firstId);
      setCurrentStudentData(first || null);
      if (onStudentSelect) onStudentSelect(first || null);
    }
  };

  // শিক্ষার্থী আইডি নির্বাচন করলে অটো-ফিল
  const handleIdSelect = (id: string) => {
    setSelectedStudentId(id);
    const targetList = idType === "permanent" ? permanentStudents : temporaryStudents;
    const match = targetList.find((s: any) => {
      const sId = String(s.id || s.studentId || s.formNo || "").trim().toUpperCase();
      return sId === id.trim().toUpperCase();
    });
    setCurrentStudentData(match || null);
    if (match) {
      setManualSemester(match.semester || match.currentSemester || match.yearSemester || "১ম বর্ষ / ১ম সেমিস্টার");
    }
    if (onStudentSelect) onStudentSelect(match || null);
  };

  // বর্তমান মোড অনুযায়ী তালিকা নির্বাচন
  const currentAvailableList = idType === "permanent" ? permanentStudents : temporaryStudents;

  return (
    <div className={`w-full bg-white rounded-3xl border border-slate-200 p-6 space-y-5 font-sans ${className}`}>
      
      {/* ================= ফিল্ড ১ ও ২: আইডির ধরন ও শিক্ষার্থীর আইডি নং ================= */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-50/70 p-4 rounded-2xl border border-slate-200">
        
        {/* ১. আইডির ধরন নির্বাচন করুন * */}
        <div className="md:col-span-4">
          <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
            আইডির ধরন নির্বাচন করুন *
          </label>
          <select
            value={idType}
            onChange={(e) => handleIdTypeChange(e.target.value as any)}
            className="w-full bg-white border border-slate-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 outline-none cursor-pointer shadow-xs"
          >
            <option value="permanent">স্থায়ী আইডি নং (ভর্তি সম্পন্ন)</option>
            <option value="temporary">অস্থায়ী আইডি নং (নতুন ভর্তির আবেদন)</option>
          </select>
        </div>

        {/* ২. শিক্ষার্থীর আইডি নং প্রদান করুন * (স্বয়ংক্রিয় ড্রপডাউন ও টাইপ অপশন) */}
        <div className="md:col-span-4">
          <label className="block text-xs sm:text-sm font-black text-slate-900 mb-1.5">
            শিক্ষার্থীর আইডি নং প্রদান করুন *
          </label>
          <div className="relative">
            <select
              value={selectedStudentId}
              onChange={(e) => handleIdSelect(e.target.value)}
              className="w-full bg-white border border-slate-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-black font-mono text-slate-950 outline-none cursor-pointer shadow-xs appearance-none pr-9"
            >
              {currentAvailableList.length === 0 ? (
                <option value="">কোনো সংরক্ষিত আইডি পাওয়া যায়নি</option>
              ) : (
                currentAvailableList.map((st: any, idx: number) => {
                  const sid = st.id || st.studentId || st.formNo;
                  return (
                    <option key={idx} value={sid}>
                      {sid} — {st.name || st.nameBangla || st.nameBn} ({st.course || st.courseName})
                    </option>
                  );
                })
              )}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-3 text-slate-500 pointer-events-none" />
          </div>
        </div>

        {/* ৩. শিক্ষার্থী চিহ্নিত নোটিফিকেশন কার্ড */}
        <div className="md:col-span-4">
          {currentStudentData ? (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-700 shrink-0" />
              <span>
                চিহ্নিত হয়েছে: {currentStudentData.name || currentStudentData.nameBangla || currentStudentData.nameBn} (
                {currentStudentData.course || currentStudentData.courseName}) — আনলক ও অটো-ফিল্ড।
              </span>
            </div>
          ) : (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-bold flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-600 shrink-0" />
              <span>ডাটাবেজে কোনো শিক্ষার্থী পাওয়া যায়নি।</span>
            </div>
          )}
        </div>

      </div>

      {/* ================= অটোমেটিক পূরণ হওয়া ঘরসমূহ ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">শিক্ষার্থীর নাম</label>
          <input
            type="text"
            readOnly
            value={currentStudentData?.name || currentStudentData?.nameBangla || currentStudentData?.nameBn || ""}
            placeholder="স্বয়ংক্রিয় নাম আসবে"
            className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-950 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">কোর্সের নাম</label>
          <input
            type="text"
            readOnly
            value={currentStudentData?.course || currentStudentData?.courseName || ""}
            placeholder="স্বয়ংক্রিয় কোর্সের নাম"
            className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-950 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">কোন বর্ষ / সেমিস্টার</label>
          <input
            type="text"
            value={manualSemester}
            onChange={(e) => setManualSemester(e.target.value)}
            placeholder="যেমন: ১ম বর্ষ / ১ম সেমিস্টার"
            className="w-full bg-white border border-slate-300 focus:border-emerald-600 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-950 outline-none shadow-xs transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">চার বছরের সর্বমোট চুক্তি ফি</label>
          <input
            type="text"
            readOnly
            value={
              typeof currentStudentData?.totalContractFee === "number"
                ? `৳${currentStudentData.totalContractFee.toLocaleString("bn-BD")}`
                : (currentStudentData?.totalContractFee || "৳২০৪,০০০")
            }
            className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-black font-mono text-slate-950 outline-none"
          />
        </div>
      </div>

    </div>
  );
}
