import React, { useState, useEffect } from "react";
import {
  UserCheck,
  Users,
  RefreshCw,
  Edit2,
  ShieldAlert,
  CheckCircle,
  GraduationCap,
  Briefcase,
  Search,
  Copy,
  Check
} from "lucide-react";
import { useApp } from "../../context/AppContext";

export interface SimpleEntity {
  id: string;
  name: string;
  role: "শিক্ষার্থী" | "কর্মকর্তা-কর্মচারী";
  department?: string;
}

export const IdManagementModule: React.FC = () => {
  const { students: appStudents, showToast } = useApp();
  const currentYear = new Date().getFullYear();

  // ডাটাবেজ স্টেট (স্থানীয় স্টোরেজ ও ইনিশিয়াল ফলব্যাক)
  const [students, setStudents] = useState<SimpleEntity[]>(() => {
    const saved = localStorage.getItem("erp_id_mgmt_students");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    if (appStudents && appStudents.length > 0) {
      return appStudents.map((s) => ({
        id: s.enrollmentNo || `STU-${currentYear}-${Math.floor(1000 + Math.random() * 9000)}`,
        name: `${s.firstName} ${s.lastName}`,
        role: "শিক্ষার্থী" as const,
        department: s.department
      }));
    }
    return [
      { id: `STU-${currentYear}-1001`, name: "রাকিবুল হাসান", role: "শিক্ষার্থী", department: "কম্পিউটার সায়েন্স" },
      { id: `STU-${currentYear}-1002`, name: "সুমাইয়া আক্তার", role: "শিক্ষার্থী", department: "ব্যবসায় প্রশাসন" }
    ];
  });

  const [staffList, setStaffList] = useState<SimpleEntity[]>(() => {
    const saved = localStorage.getItem("erp_id_mgmt_staff");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    const staffFromERP = localStorage.getItem("erp_staff_list");
    if (staffFromERP) {
      try {
        const parsed = JSON.parse(staffFromERP);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((st: { id?: string; nameBn?: string; designation?: string }) => ({
            id: st.id || `STF-${currentYear}-${Math.floor(5000 + Math.random() * 4000)}`,
            name: st.nameBn || "কর্মকর্তা/কর্মচারী",
            role: "কর্মকর্তা-কর্মচারী" as const,
            department: st.designation || "প্রশাসন"
          }));
        }
      } catch {
        // ignore
      }
    }
    return [
      { id: `STF-${currentYear}-5001`, name: "মো: কামরুল হাসান", role: "কর্মকর্তা-কর্মচারী", department: "হিসাব শাখা" },
      { id: `STF-${currentYear}-5002`, name: "মো: আরিফুল ইসলাম", role: "কর্মকর্তা-কর্মচারী", department: "রেজিস্ট্রার শাখা" }
    ];
  });

  // ফর্ম ফিল্ড স্টেট
  const [entryType, setEntryType] = useState<"student" | "staff">("student");
  const [fullName, setFullName] = useState("");
  const [currentId, setCurrentId] = useState("");
  const [isManualEdit, setIsManualEdit] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // লোকাল স্টোরেজ সিঙ্ক
  useEffect(() => {
    try {
      localStorage.setItem("erp_id_mgmt_students", JSON.stringify(students));
    } catch {}
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem("erp_id_mgmt_staff", JSON.stringify(staffList));
    } catch {}
  }, [staffList]);

  // নতুন ইউনিক আইডি তৈরি করার ফাংশন
  const generateUniqueId = (type: "student" | "staff") => {
    const prefix = type === "student" ? "STU" : "STF";
    const existingList = type === "student" ? students : staffList;

    let nextId = "";
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 200) {
      attempts++;
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      nextId = `${prefix}-${currentYear}-${randomNum}`;
      if (!existingList.some((item) => item.id.toUpperCase() === nextId.toUpperCase())) {
        isUnique = true;
      }
    }
    return nextId;
  };

  // টাইপ পরিবর্তন হলে নতুন আইডি জেনারেট
  useEffect(() => {
    setCurrentId(generateUniqueId(entryType));
    setIsManualEdit(false);
    setErrorMessage("");
  }, [entryType]);

  // কপি টু ক্লিপবোর্ড
  const handleCopy = (idText: string) => {
    navigator.clipboard.writeText(idText);
    setCopiedId(idText);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // ফর্ম সাবমিট হ্যান্ডলার
  const handleAddEntity = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    setErrorMessage("");
    setSuccessMessage("");

    const targetList = entryType === "student" ? students : staffList;
    const cleanId = currentId.trim().toUpperCase();

    if (!cleanId) {
      setErrorMessage("দয়া করে একটি বৈধ আইডি নম্বর প্রদান করুন।");
      return;
    }

    // ১. আইডি ইতিমধ্যে ব্যবহার হয়েছে কি না তা চেক
    const isIdDuplicate = targetList.some((item) => item.id.trim().toUpperCase() === cleanId);
    if (isIdDuplicate) {
      setErrorMessage(`এই আইডি নম্বরটি (${cleanId}) ইতিমধ্যে সংরক্ষিত আছে! দয়া করে অন্য আইডি দিন।`);
      return;
    }

    if (!fullName.trim()) {
      setErrorMessage("দয়া করে পুরো নাম লিখুন।");
      return;
    }

    // ২. ডাটাবেজে যুক্ত করা
    const newEntry: SimpleEntity = {
      id: cleanId,
      name: fullName.trim(),
      role: entryType === "student" ? "শিক্ষার্থী" : "কর্মকর্তা-কর্মচারী"
    };

    if (entryType === "student") {
      setStudents((prev) => [newEntry, ...prev]);
    } else {
      setStaffList((prev) => [newEntry, ...prev]);
    }

    setSuccessMessage(`${newEntry.role} "${newEntry.name}" সফলভাবে যুক্ত হয়েছে! (আইডি: ${newEntry.id})`);
    if (showToast) {
      showToast("আইডি সফলভাবে তৈরি", `${newEntry.name} (${newEntry.id}) ডাটাবেজে যুক্ত হয়েছে`, "success");
    }
    setFullName("");
    setCurrentId(generateUniqueId(entryType));
    setIsManualEdit(false);
  };

  // সার্চ ফিল্টার
  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredStaff = staffList.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 font-sans text-xs transition">
      {/* হেডার */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
            <UserCheck size={20} /> আইডি ম্যানেজমেন্ট ও সংযুক্তি (ID Management Module)
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
            শিক্ষার্থী এবং কর্মকর্তা-কর্মচারীদের জন্য অটো/ম্যানুয়াল ইউনিক আইডি কনফিগারেশন
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="আইডি বা নাম দিয়ে খুঁজুন..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg text-xs border border-slate-200 dark:border-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 w-48 sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* এরর বা সাকসেস মেসেজ */}
      {errorMessage && (
        <div className="bg-rose-50 dark:bg-rose-900/40 border border-rose-300 dark:border-rose-500/50 text-rose-700 dark:text-rose-300 p-3 rounded-lg flex items-center gap-2 mb-4 font-semibold">
          <ShieldAlert size={16} /> {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="bg-emerald-50 dark:bg-emerald-900/40 border border-emerald-300 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-300 p-3 rounded-lg flex items-center gap-2 mb-4 font-semibold">
          <CheckCircle size={16} /> {successMessage}
        </div>
      )}

      {/* নতুন এন্ট্রি ফর্ম */}
      <form onSubmit={handleAddEntity} className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4 mb-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {/* ক্যাটাগরি নির্বাচন */}
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1.5">ব্যক্তির ধরণ</label>
            <select
              value={entryType}
              onChange={(e) => setEntryType(e.target.value as "student" | "staff")}
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-lg text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="student">শিক্ষার্থী (Student)</option>
              <option value="staff">কর্মকর্তা-কর্মচারী (Staff)</option>
            </select>
          </div>

          {/* নাম ইনপুট */}
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1.5">পূর্ণ নাম</label>
            <input
              type="text"
              required
              placeholder="নাম লিখুন..."
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2.5 rounded-lg text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* আইডি নং কন্ট্রোল (অটো + ম্যানুয়াল এডিট অপশন) */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-slate-700 dark:text-slate-300 font-bold">আইডি নং (ID Number)</label>
              <button
                type="button"
                onClick={() => setIsManualEdit(!isManualEdit)}
                className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center gap-1 font-semibold"
              >
                <Edit2 size={11} /> {isManualEdit ? "লক করুন" : "কাস্টমাইজ"}
              </button>
            </div>

            <div className="flex gap-1.5">
              <input
                type="text"
                required
                readOnly={!isManualEdit}
                value={currentId}
                onChange={(e) => setCurrentId(e.target.value)}
                className={`w-full border p-2.5 rounded-lg font-mono font-bold tracking-wider outline-none ${
                  isManualEdit
                    ? "bg-white dark:bg-slate-900 border-indigo-500 text-indigo-600 dark:text-indigo-300 focus:ring-1 focus:ring-indigo-500"
                    : "bg-slate-100 dark:bg-slate-950/80 border-slate-300 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 cursor-not-allowed"
                }`}
              />
              <button
                type="button"
                title="নতুন আইডি জেনারেট করুন"
                onClick={() => {
                  setCurrentId(generateUniqueId(entryType));
                  setErrorMessage("");
                }}
                className="bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 p-2.5 rounded-lg transition"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => handleAddEntity(e)}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg transition shadow-sm cursor-pointer"
        >
          + নতুন {entryType === "student" ? "শিক্ষার্থী" : "কর্মকর্তা-কর্মচারী"} যুক্ত করুন
        </button>
      </form>

      {/* ডাটাবেজে সংরক্ষিত আইডি তালিকা */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* শিক্ষার্থী তালিকা */}
        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60">
          <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2.5 flex justify-between items-center">
            <span className="flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-emerald-500" /> সকল শিক্ষার্থীর আইডি তালিকা
            </span>
            <span className="text-indigo-600 dark:text-indigo-400 font-mono text-[11px] bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800/50">
              ({filteredStudents.length} জন)
            </span>
          </h3>
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {filteredStudents.length === 0 ? (
              <p className="text-center py-4 text-slate-400 text-xs">কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি</p>
            ) : (
              filteredStudents.map((stu) => (
                <div
                  key={stu.id}
                  className="flex justify-between items-center p-2 bg-white dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800 font-mono hover:border-indigo-300 dark:hover:border-indigo-800 transition"
                >
                  <div className="flex flex-col">
                    <span className="text-slate-700 dark:text-slate-300 font-sans font-medium text-xs">{stu.name}</span>
                    {stu.department && (
                      <span className="text-[10px] text-slate-400 font-sans">{stu.department}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold text-[11px] bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800/40">
                      {stu.id}
                    </span>
                    <button
                      type="button"
                      title="আইডি কপি করুন"
                      onClick={() => handleCopy(stu.id)}
                      className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                    >
                      {copiedId === stu.id ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* কর্মকর্তা-কর্মচারী তালিকা */}
        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60">
          <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2.5 flex justify-between items-center">
            <span className="flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-indigo-500" /> সকল কর্মকর্তা-কর্মচারীর আইডি তালিকা
            </span>
            <span className="text-indigo-600 dark:text-indigo-400 font-mono text-[11px] bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800/50">
              ({filteredStaff.length} জন)
            </span>
          </h3>
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {filteredStaff.length === 0 ? (
              <p className="text-center py-4 text-slate-400 text-xs">কোনো কর্মীর তথ্য পাওয়া যায়নি</p>
            ) : (
              filteredStaff.map((staff) => (
                <div
                  key={staff.id}
                  className="flex justify-between items-center p-2 bg-white dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800 font-mono hover:border-indigo-300 dark:hover:border-indigo-800 transition"
                >
                  <div className="flex flex-col">
                    <span className="text-slate-700 dark:text-slate-300 font-sans font-medium text-xs">{staff.name}</span>
                    {staff.department && (
                      <span className="text-[10px] text-slate-400 font-sans">{staff.department}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-indigo-700 dark:text-indigo-400 font-bold text-[11px] bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-300 dark:border-indigo-800/40">
                      {staff.id}
                    </span>
                    <button
                      type="button"
                      title="আইডি কপি করুন"
                      onClick={() => handleCopy(staff.id)}
                      className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                    >
                      {copiedId === staff.id ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdManagementModule;
