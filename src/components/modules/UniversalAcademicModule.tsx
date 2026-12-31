import React, { useState, useEffect } from "react";
import {
  UserPlus,
  Users,
  FileSpreadsheet,
  Building2,
  Printer,
  FileText,
  Search,
  CheckCircle2
} from "lucide-react";

export default function UniversalAcademicModule() {
  // ডিফল্ট সক্রিয় সাব-ট্যাব হিসেবে 'students' (শিক্ষার্থী ডাটাবেজ) সেট করা হলো
  const [activeSubTab, setActiveSubTab] = useState<string>("students");
  const [searchQuery, setSearchQuery] = useState("");

  // ব্রাউজারের পুরোনো ক্যাশ মেমোরি থেকে কারিকুলাম বা ফি কালেকশন থাকলে তা স্বয়ংক্রিয়ভাবে মুছে দেওয়া
  useEffect(() => {
    if (activeSubTab === "curriculum" || activeSubTab === "fees") {
      setActiveSubTab("students");
    }
  }, [activeSubTab]);

  // ডামি শিক্ষার্থী ডাটা
  const studentsData = [
    {
      id: "STU-2026-1001",
      name: "রাকিবুল হাসান",
      course: "ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং",
      batch: "১৬তম",
      session: "২০২৫-২০২৬",
      phone: "01711223344",
      status: "নিয়মিত"
    },
    {
      id: "STU-2026-1002",
      name: "ফারহানা আক্তার",
      course: "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি",
      batch: "১৫তম",
      session: "২০২৪-২০২৫",
      phone: "01822334455",
      status: "নিয়মিত"
    }
  ];

  const filteredStudents = studentsData.filter(
    (stu) =>
      stu.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stu.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stu.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stu.phone.includes(searchQuery)
  );

  return (
    <div className="flex h-full w-full bg-slate-50 text-slate-800 text-xs overflow-hidden">
      {/* ভেতরের সাব-সাইডবার প্যানেল (এখানে কোনো 'কারিকুলাম ও বইয়ের তালিকা' বা 'ফি কালেকশন' নেই) */}
      <aside className="w-60 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800 select-none">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-indigo-300">একাডেমিক ইআরপি</h2>
          <p className="text-[10px] text-slate-400">অফিসিয়াল লেটারহেড ও জলছাপ সিস্টেম</p>
        </div>

        <nav className="p-3 space-y-1.5 font-semibold flex-1">
          {/* ১. শিক্ষার্থী ডাটাবেজ */}
          <button
            type="button"
            onClick={() => setActiveSubTab("students")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${
              activeSubTab === "students"
                ? "bg-indigo-600 text-white font-bold shadow-md"
                : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
            }`}
          >
            <Users size={15} />
            <span>শিক্ষার্থী ডাটাবেজ</span>
          </button>

          {/* ৩. প্রতিষ্ঠান সেটিংস */}
          <button
            type="button"
            onClick={() => setActiveSubTab("settings")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${
              activeSubTab === "settings"
                ? "bg-indigo-600 text-white font-bold shadow-md"
                : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
            }`}
          >
            <Building2 size={15} />
            <span>প্রতিষ্ঠান সেটিংস (হেডার/লোগো)</span>
          </button>
        </nav>
      </aside>

      {/* ডান পাশের মূল কনটেন্ট এরিয়া */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ১. শিক্ষার্থী ডাটাবেজ ভিউ */}
        {activeSubTab === "students" && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-200 pb-3 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Users className="text-indigo-600" size={18} /> শিক্ষার্থী ডাটাবেজ তালিকা
                </h3>
                <p className="text-[11px] text-slate-500">নিবন্ধিত সকল শিক্ষার্থীর প্রাতিষ্ঠানিক তথ্য</p>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                <Search size={14} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="নাম বা আইডি দিয়ে খুঁজুন..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent outline-none text-xs w-44"
                />
              </div>
            </div>

            <table className="w-full text-left border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 border-b font-bold text-slate-600">
                <tr>
                  <th className="p-3">আইডি ও নাম</th>
                  <th className="p-3">কোর্স ও শিক্ষাবর্ষ</th>
                  <th className="p-3">মোবাইল</th>
                  <th className="p-3 text-center">অবস্থা</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50">
                    <td className="p-3">
                      <strong className="text-indigo-700 block">{stu.name}</strong>
                      <span className="text-[10px] text-slate-400 font-mono">{stu.id}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-slate-700 font-medium block">{stu.course}</span>
                      <span className="text-[10px] text-slate-400">{stu.batch} ব্যাচ ({stu.session})</span>
                    </td>
                    <td className="p-3 font-mono text-slate-600">{stu.phone}</td>
                    <td className="p-3 text-center">
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                        {stu.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ২. প্রতিষ্ঠান সেটিংস */}
        {activeSubTab === "settings" && (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
            <Building2 size={40} className="mx-auto text-indigo-600 mb-2" />
            <h3 className="font-bold text-slate-800 text-sm">প্রতিষ্ঠান সেটিংস (হেডার/লোগো কনফিগারেশন)</h3>
          </div>
        )}
      </main>
    </div>
  );
}
