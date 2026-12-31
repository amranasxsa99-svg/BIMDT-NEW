import React, { useState, useEffect } from "react";
import {
  Maximize,
  Minimize,
  Plus,
  Trash2,
  Settings,
  UserPlus,
  Coins,
  Calculator
} from "lucide-react";

export interface ExtraField {
  id: number;
  label: string;
  value: string;
}

export interface FeeSector {
  id: number;
  sectorName: string;
  amount: string;
  note: string;
}

export default function StudentAdmissionEnhanced() {
  // ফুলস্ক্রিন স্টেট
  const [isFullScreen, setIsFullScreen] = useState(false);

  // ফুলস্ক্রিন টগল ফাংশন (FullScreen / Leave Screen)
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullScreen(true);
      }).catch((err) => {
        console.error("Fullscreen error: ", err);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => {
          setIsFullScreen(false);
        });
      }
    }
  };

  // কীবোর্ডের Esc চাপলে ফুলস্ক্রিন স্টেট সিঙ্ক রাখা
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // ১. ইনস্টিটিউট রেকর্ডে এডমিনের নতুন তথ্য বাড়ানোর স্টেট (bimdt_institute_custom_fields কী দিয়ে লোকাল স্টোরেজে স্থায়ী থাকবে)
  const [instituteExtraFields, setInstituteExtraFields] = useState<ExtraField[]>(() => {
    try {
      const saved = localStorage.getItem("bimdt_institute_custom_fields") || localStorage.getItem("admission_institute_extra_fields");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Error loading bimdt_institute_custom_fields from localStorage:", e);
    }
    return [];
  });

  // ২. ব্যক্তিগত বিবরণে এডমিনের নতুন তথ্য বাড়ানোর স্টেট (bimdt_personal_custom_fields কী দিয়ে লোকাল স্টোরেজে স্থায়ী থাকবে)
  const [personalExtraFields, setPersonalExtraFields] = useState<ExtraField[]>(() => {
    try {
      const saved = localStorage.getItem("bimdt_personal_custom_fields") || localStorage.getItem("admission_personal_extra_fields");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Error loading bimdt_personal_custom_fields from localStorage:", e);
    }
    return [];
  });

  // লোকাল স্টোরেজে ডায়নামিক ঘরগুলোর সংযোজন, লেবেল/মান পরিবর্তন বা মুছে ফেলা তাৎক্ষণিক সিঙ্ক ও স্থায়ী রাখা
  useEffect(() => {
    try {
      localStorage.setItem("bimdt_institute_custom_fields", JSON.stringify(instituteExtraFields));
    } catch (e) {
      console.error("Error saving bimdt_institute_custom_fields to localStorage:", e);
    }
  }, [instituteExtraFields]);

  useEffect(() => {
    try {
      localStorage.setItem("bimdt_personal_custom_fields", JSON.stringify(personalExtraFields));
    } catch (e) {
      console.error("Error saving bimdt_personal_custom_fields to localStorage:", e);
    }
  }, [personalExtraFields]);

  // হ্যান্ডলার: ১ নং কলামে নতুন তথ্য ঘর যোগ
  const handleAddInstituteField = () => {
    setInstituteExtraFields(prev => [
      ...prev,
      { id: Date.now(), label: "", value: "" }
    ]);
  };

  // হ্যান্ডলার: ১ নং কলামের তথ্য ঘর মুছে ফেলা
  const handleRemoveInstituteField = (id: number) => {
    setInstituteExtraFields(prev => prev.filter(f => f.id !== id));
  };

  // হ্যান্ডলার: ২ নং কলামে নতুন তথ্য ঘর যোগ
  const handleAddPersonalField = () => {
    setPersonalExtraFields(prev => [
      ...prev,
      { id: Date.now(), label: "", value: "" }
    ]);
  };

  // হ্যান্ডলার: ২ নং কলামের তথ্য ঘর মুছে ফেলা
  const handleRemovePersonalField = (id: number) => {
    setPersonalExtraFields(prev => prev.filter(f => f.id !== id));
  };

  // ৫. চুক্তিভিত্তিক ফি কাঠামোর স্টেট (localStorage সহ)
  const [feeDurationYears, setFeeDurationYears] = useState(4); // ৪ বছরের ডিপ্লোমা/বিএসসি কোর্স
  const [feeSectors, setFeeSectors] = useState<FeeSector[]>(() => {
    try {
      const saved = localStorage.getItem("bimdt_student_contract_fees");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return [
      { id: 1, sectorName: "মাসিক বেতন", amount: "1500", note: "প্রতি মাসের নিয়মিত বেতন" },
      { id: 2, sectorName: "উন্নয়ন ফি", amount: "5000", note: "এককালীন প্রতিষ্ঠান উন্নয়ন" },
      { id: 3, sectorName: "প্র্যাক্টিকেল ফি", amount: "4000", note: "ল্যাব ও ব্যবহারিক সামগ্রী বাবদ" },
      { id: 4, sectorName: "ইন্টার্নি ফি", amount: "8000", note: "হাসপাতাল ক্লিনিক্যাল প্র্যাকটিস" }
    ];
  });

  // প্রতি পরিবর্তনে localStorage-এ সেভ
  useEffect(() => {
    try {
      localStorage.setItem("bimdt_student_contract_fees", JSON.stringify(feeSectors));
    } catch (e) {
      console.error(e);
    }
  }, [feeSectors]);

  // নতুন খাতের ঘর যোগ করার হ্যান্ডলার
  const handleAddFeeSector = () => {
    setFeeSectors(prev => [
      ...prev,
      { id: Date.now(), sectorName: "নতুন খাতের নাম", amount: "", note: "" }
    ]);
  };

  // খাত মুছে ফেলার হ্যান্ডলার
  const handleRemoveFeeSector = (id: number) => {
    if (feeSectors.length === 1) return alert("কমপক্ষে একটি খাতের তথ্য থাকা আবশ্যক!");
    setFeeSectors(prev => prev.filter(item => item.id !== id));
  };

  // খাতের মান পরিবর্তন হ্যান্ডলার
  const handleFeeSectorChange = (id: number, field: keyof FeeSector, value: string) => {
    setFeeSectors(prev =>
      prev.map(item => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  // স্বয়ংক্রিয় মোট, মাসিক, সেমিস্টার ও বাৎসরিক হিসাব
  const totalContractFee = feeSectors.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const totalMonths = feeDurationYears * 12; // যেমন: ৪৮ মাস
  const totalSemesters = feeDurationYears * 2; // যেমন: ৮টি সেমিস্টার
  const monthlyFeeAvg = totalMonths > 0 ? Math.round(totalContractFee / totalMonths) : 0;
  const semesterFeeAvg = totalSemesters > 0 ? Math.round(totalContractFee / totalSemesters) : 0;
  const yearlyFeeAvg = feeDurationYears > 0 ? Math.round(totalContractFee / feeDurationYears) : 0;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6 text-xs text-slate-800">
      
      {/* শীর্ষ হেডার ও Full Screen / Leave Screen কন্ট্রোল বাটন */}
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="text-indigo-600" size={20} /> শিক্ষার্থী ভর্তি ফরম
          </h2>
          <p className="text-[11px] text-slate-400">
            বাংলা ও ইংরেজিতে তথ্য এন্ট্রি, ড্রপডাউন কোর্স নিয়ন্ত্রণ ও ঠিকানা
          </p>
        </div>

        {/* Full Screen / Leave Screen বাটন */}
        <button
          type="button"
          onClick={toggleFullScreen}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold transition cursor-pointer text-xs shadow-xs"
          title={isFullScreen ? "ফুলস্ক্রিন থেকে বের হন (Esc)" : "সম্পূর্ণ স্ক্রিন জুড়ে দেখুন"}
        >
          {isFullScreen ? (
            <>
              <Minimize size={14} className="text-rose-600" />
              <span>Leave Screen</span>
            </>
          ) : (
            <>
              <Maximize size={14} className="text-indigo-600" />
              <span>Full Screen</span>
            </>
          )}
        </button>
      </div>

      {/* ================= ১. ইনস্টিটিউট রেকর্ড ================= */}
      <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex justify-between items-center border-b pb-2">
          <span className="text-xs font-bold text-indigo-900">১. ইনস্টিটিউট রেকর্ড</span>
          <button
            type="button"
            onClick={handleAddInstituteField}
            className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-bold px-3 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition active:scale-95"
          >
            + নতুন তথ্য ঘর যোগ করুন
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">শিক্ষার্থী আইডি *</label>
            <input
              type="text"
              defaultValue="STU-2026-7321"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-mono font-black text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none select-text cursor-text shadow-2xs transition"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">ভর্তির তারিখ</label>
            <input
              type="date"
              defaultValue="2026-09-21"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none font-mono shadow-2xs transition cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">ব্যাচ নং</label>
            <input
              type="text"
              defaultValue="১৬তম"
              placeholder="যেমন: ১৬তম"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none shadow-2xs transition"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">শিক্ষাবর্ষ</label>
            <input
              type="text"
              defaultValue="২০২৫-২০২৬"
              placeholder="যেমন: ২০২৫-২০২৬"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-black font-mono text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none shadow-2xs transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">কোর্সের নাম (ড্রপডাউন) *</label>
            <select className="w-full bg-white border border-indigo-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none cursor-pointer shadow-2xs transition">
              <option>ডিপ্লোমা ইন ল্যাবরেটরী</option>
              <option>ডিপ্লোমা ইন ডেন্টাল</option>
              <option>ডিপ্লোমা ইন রেডিওলোজী এন্ড ইমেজিং</option>
              <option>ডিপ্লোমা ইন ফিজিওথেরাপী</option>
              <option>ডিপ্লোমা ইন ফার্মেসী</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">বর্তমান সেমিস্টার</label>
            <select className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none cursor-pointer shadow-2xs transition">
              <option>১ম সেমিস্টার</option>
              <option>২য় সেমিস্টার</option>
              <option>৩য় সেমিস্টার</option>
              <option>৪র্থ সেমিস্টার</option>
            </select>
          </div>
        </div>

        {/* ডায়নামিক নতুন ঘরগুলো (লোকাল স্টোরেজে স্থায়ী থাকবে) */}
        {instituteExtraFields.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-3 border-t border-dashed border-slate-300">
            {instituteExtraFields.map((field) => (
              <div key={field.id} className="bg-white p-3 rounded-xl border border-indigo-200 shadow-2xs space-y-1.5">
                <div className="flex justify-between items-center">
                  <input
                    type="text"
                    value={field.label}
                    placeholder="ঘরের নাম লিখুন..."
                    onChange={(e) => {
                      const label = e.target.value;
                      setInstituteExtraFields(prev => prev.map(f => f.id === field.id ? { ...f, label } : f));
                    }}
                    className="font-bold text-xs text-indigo-900 border-b border-dashed border-indigo-300 outline-none w-4/5 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveInstituteField(field.id)}
                    className="text-rose-500 hover:text-rose-700 text-xs font-bold cursor-pointer"
                    title="মুছে ফেলুন"
                  >
                    ✕
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="তথ্য লিখুন..."
                  value={field.value}
                  onChange={(e) => {
                    const val = e.target.value;
                    setInstituteExtraFields(prev => prev.map(f => f.id === field.id ? { ...f, value: val } : f));
                  }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none focus:bg-white focus:border-indigo-500 transition shadow-2xs"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================= ২. ব্যক্তিগত বিবরণ ================= */}
      <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex justify-between items-center border-b pb-2">
          <span className="text-xs font-bold text-indigo-900">২. ব্যক্তিগত বিবরণ ও জন্ম তারিখ</span>
          <button
            type="button"
            onClick={handleAddPersonalField}
            className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-bold px-3 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition active:scale-95"
          >
            + নতুন তথ্য ঘর যোগ করুন
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">শিক্ষার্থীর নাম (বাংলায়) *</label>
            <input
              type="text"
              placeholder="যেমন: মো: তানভীর আহমেদ"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-black text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none shadow-2xs transition"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">Student's Name (English Block)</label>
            <input
              type="text"
              placeholder="NAME IN CAPITAL"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-black text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none uppercase shadow-2xs transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">পিতার নাম (বাংলায়)</label>
            <input
              type="text"
              placeholder="পিতার নাম লিখুন"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none shadow-2xs transition"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">Father's Name (English)</label>
            <input
              type="text"
              placeholder="Father's Name in English"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none shadow-2xs transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">মাতার নাম (বাংলায়)</label>
            <input
              type="text"
              placeholder="মাতার নাম লিখুন"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none shadow-2xs transition"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">Mother's Name (English)</label>
            <input
              type="text"
              placeholder="Mother's Name in English"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none shadow-2xs transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">মোবাইল নম্বর *</label>
            <input
              type="text"
              placeholder="017xxxxxxxx"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-black font-mono text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none shadow-2xs transition"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">জন্ম তারিখ (Date of Birth)</label>
            <input
              type="date"
              className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none shadow-2xs transition cursor-pointer"
            />
          </div>
        </div>

        {/* ডায়নামিক নতুন ঘরগুলো (লোকাল স্টোরেজে স্থায়ী থাকবে) */}
        {personalExtraFields.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-dashed border-slate-300">
            {personalExtraFields.map((field) => (
              <div key={field.id} className="bg-white p-3 rounded-xl border border-indigo-200 shadow-2xs space-y-1.5">
                <div className="flex justify-between items-center">
                  <input
                    type="text"
                    value={field.label}
                    placeholder="ঘরের নাম লিখুন (যেমন: রক্তের গ্রুপ)..."
                    onChange={(e) => {
                      const label = e.target.value;
                      setPersonalExtraFields(prev => prev.map(f => f.id === field.id ? { ...f, label } : f));
                    }}
                    className="font-bold text-xs text-indigo-900 border-b border-dashed border-indigo-300 outline-none w-4/5 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePersonalField(field.id)}
                    className="text-rose-500 hover:text-rose-700 text-xs font-bold cursor-pointer"
                    title="মুছে ফেলুন"
                  >
                    ✕
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="তথ্য লিখুন..."
                  value={field.value}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPersonalExtraFields(prev => prev.map(f => f.id === field.id ? { ...f, value: val } : f));
                  }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none focus:bg-white focus:border-indigo-500 transition shadow-2xs"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* =========================================================================
           ৫. শিক্ষার্থীর চুক্তিভিত্তিক ফি কাঠামো (হিসাব কার্ড ও মেয়াদ ড্রপডাউন ছাড়া)
         ========================================================================= */}
      <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/90 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-200/80 pb-2">
          <div>
            <span className="text-xs font-bold text-indigo-900 block">
              ৫. শিক্ষার্থীর চুক্তিভিত্তিক ফি কাঠামো
            </span>
            <span className="text-[10px] text-slate-500">
              চুক্তি অনুযায়ী শিক্ষার্থীদের বিভিন্ন ফি এর খাত ও টাকার পরিমাণ এন্ট্রি করুন
            </span>
          </div>

          {/* এডমিনের নতুন খাত বাড়ানোর বাটন */}
          <button
            type="button"
            onClick={handleAddFeeSector}
            className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition active:scale-95"
          >
            <Plus size={13} /> + আরও নতুন খাত যোগ করুন
          </button>
        </div>

        {/* খাত ও টাকার ম্যানুয়াল এন্ট্রি তালিকা */}
        <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
          {feeSectors.map((sec, idx) => (
            <div
              key={sec.id}
              className="bg-white border border-slate-200 hover:border-indigo-300 p-2.5 rounded-xl flex flex-wrap items-center gap-2.5 shadow-2xs transition"
            >
              <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-[10px] shrink-0">
                {idx + 1}
              </span>

              {/* খাতের নাম */}
              <div className="flex-1 min-w-[150px]">
                <input
                  type="text"
                  value={sec.sectorName}
                  onChange={(e) => handleFeeSectorChange(sec.id, "sectorName", e.target.value)}
                  placeholder="খাতের নাম (যেমন: মাসিক বেতন, উন্নয়ন ফি)..."
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none"
                />
              </div>

              {/* টাকার পরিমাণের ম্যানুয়াল ইনপুট ঘর */}
              <div className="relative w-36 shrink-0">
                <span className="absolute left-2.5 top-1.5 text-slate-400 font-bold">৳</span>
                <input
                  type="number"
                  value={sec.amount}
                  onChange={(e) => handleFeeSectorChange(sec.id, "amount", e.target.value)}
                  placeholder="টাকার পরিমাণ"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-lg pl-6 pr-2.5 py-1.5 text-xs font-mono font-bold text-indigo-700 outline-none"
                />
              </div>

              {/* খাতের সাধারণ বিবরণ/শর্ত */}
              <div className="flex-1 min-w-[140px]">
                <input
                  type="text"
                  value={sec.note}
                  onChange={(e) => handleFeeSectorChange(sec.id, "note", e.target.value)}
                  placeholder="শর্ত বা মন্তব্য..."
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-lg px-2 py-1.5 text-[11px] text-slate-600 outline-none"
                />
              </div>

              {/* খাত মুছে ফেলার বাটন */}
              {feeSectors.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveFeeSector(sec.id)}
                  className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                  title="খাতটি বাদ দিন"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
