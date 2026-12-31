import React, { useState } from "react";
import { AddressSelector } from "./AddressSelector";
import { CheckCircle2, User, Phone, CreditCard, Calendar, BookOpen, Save, Check } from "lucide-react";

interface TeacherAdmissionFormProps {
  onRegistered?: () => void;
}

export function TeacherAdmissionForm({ onRegistered }: TeacherAdmissionFormProps) {
  const [photo, setPhoto] = useState<string>("");
  const [designation, setDesignation] = useState("প্রভাষক (Lecturer)");
  const [department, setDepartment] = useState("");

  const initialFormData = {
    nameBn: "",
    nameEn: "",
    fatherNameBn: "",
    motherNameBn: "",
    phone: "",
    nid: "",
    religion: "ইসলাম",
    nationality: "বাংলাদেশী",
    education: "বিএসসি / এমবিবিএস / ডিপ্লোমা",
    joiningDate: "2026-09-25",
    presentAddress: { village: "", unionWard: "", division: "", district: "", thana: "" },
    permanentAddress: { village: "", unionWard: "", division: "", district: "", thana: "" }
  };

  const [formData, setFormData] = useState(initialFormData);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{ id: string; name: string } | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // বর্তমান ঠিকানার মান পরিবর্তন
  const handlePresentAddressChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      presentAddress: { ...prev.presentAddress, [field]: value }
    }));
  };

  // স্থায়ী ঠিকানার মান পরিবর্তন
  const handlePermanentAddressChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      permanentAddress: { ...prev.permanentAddress, [field]: value }
    }));
  };

  // বর্তমান ঠিকানার অনুরূপ করা
  const copyPresentToPermanent = () => {
    setFormData((prev) => ({
      ...prev,
      permanentAddress: { ...prev.presentAddress }
    }));
  };

  // ✅ "সংরক্ষণ করুন" (Save/Submit) হ্যান্ডলার
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // ১. আবশ্যকীয় ফিল্ড ভ্যালিডেশন (Mandatory fields with *)
    if (!formData.nameBn || !formData.nameBn.trim()) {
      alert("অনুগ্রহ করে শিক্ষকের নাম (বাংলায়) প্রদান করুন!");
      return;
    }
    if (!formData.nameEn || !formData.nameEn.trim()) {
      alert("অনুগ্রহ করে Teacher Name (English) প্রদান করুন!");
      return;
    }
    if (!designation || !designation.trim()) {
      alert("অনুগ্রহ করে পদবী (Designation) নির্বাচন করুন!");
      return;
    }
    if (!department || !department.trim()) {
      alert("অনুগ্রহ করে বিভাগ / টেকনোলজি প্রদান করুন!");
      return;
    }
    if (!formData.phone || !formData.phone.trim()) {
      alert("অনুগ্রহ করে মোবাইল নম্বর প্রদান করুন!");
      return;
    }

    // ২. ইউনিক শিক্ষক আইডি জেনারেশন (e.g., TCH-2026-001, TCH-2026-002, etc.)
    let existingList: any[] = [];
    try {
      const raw1 = localStorage.getItem("bimdt_teachers_list");
      if (raw1) {
        const parsed = JSON.parse(raw1);
        if (Array.isArray(parsed)) existingList = parsed;
      }
    } catch (err) {
      console.error(err);
    }

    if (existingList.length === 0) {
      try {
        const raw2 = localStorage.getItem("teachers_database");
        if (raw2) {
          const parsed = JSON.parse(raw2);
          if (Array.isArray(parsed)) existingList = parsed;
        }
      } catch (err) {
        console.error(err);
      }
    }

    let maxSeq = 0;
    existingList.forEach((t) => {
      if (t && typeof t.id === "string") {
        const match = t.id.match(/TCH-2026-(\d+)/i) || t.id.match(/TCH-(\d+)/i);
        if (match) {
          const num = parseInt(match[1], 10);
          if (!isNaN(num) && num > maxSeq) maxSeq = num;
        }
      }
    });

    const nextSeq = Math.max(maxSeq + 1, existingList.length + 1);
    const newTeacherId = `TCH-2026-${String(nextSeq).padStart(3, "0")}`;

    // ঠিকানা টেক্সট তৈরি
    const addressFormatted = typeof formData.presentAddress === "object"
      ? [formData.presentAddress.village, formData.presentAddress.unionWard, formData.presentAddress.thana, formData.presentAddress.district, formData.presentAddress.division].filter(Boolean).join(", ")
      : String(formData.presentAddress || "");

    const newTeacherRecord = {
      id: newTeacherId,
      name: formData.nameBn.trim(),
      nameBn: formData.nameBn.trim(),
      nameEn: formData.nameEn.trim().toUpperCase(),
      fatherNameBn: (formData.fatherNameBn || "").trim(),
      motherNameBn: (formData.motherNameBn || "").trim(),
      phone: formData.phone.trim(),
      nid: (formData.nid || "").trim(),
      religion: formData.religion || "ইসলাম",
      nationality: formData.nationality || "বাংলাদেশী",
      joiningDate: formData.joiningDate || new Date().toISOString().split("T")[0],
      designation: designation.trim(),
      department: department.trim(),
      photo: photo || "",
      education: (formData.education || "এমবিবিএস / বিএসসি").trim(),
      address: addressFormatted || "ভৈরব, কিশোরগঞ্জ",
      presentAddress: formData.presentAddress,
      permanentAddress: formData.permanentAddress,
      qualifications: [
        {
          degree: formData.education || "বিএসসি / ডিপ্লোমা",
          institute: "মেডিকেল টেকনোলজি ইনস্টিটিউট",
          boardOrUniversity: "কারিগরি শিক্ষা বোর্ড",
          passingYear: "2022",
          result: "3.80"
        }
      ],
      customValues: {},
      createdAt: new Date().toISOString()
    };

    // ৩. localStorage-এ "bimdt_teachers_list" এবং "teachers_database"-এ সেভ
    const updatedList = [newTeacherRecord, ...existingList.filter((t) => t.id !== newTeacherId)];
    localStorage.setItem("bimdt_teachers_list", JSON.stringify(updatedList));
    localStorage.setItem("teachers_database", JSON.stringify(updatedList));
    localStorage.setItem("erp_teachers_list", JSON.stringify(updatedList));
    localStorage.setItem("erp_teachers", JSON.stringify(updatedList));
    window.dispatchEvent(new Event("storage"));

    // ৪. সাকসেস মেসেজ ও অ্যালার্ট প্রদর্শন
    setSuccessInfo({ id: newTeacherId, name: newTeacherRecord.nameBn });
    setIsSuccess(true);
    alert(`শিক্ষকের তথ্য সফলভাবে সংরক্ষিত ও নিবন্ধিত হয়েছে!\n\nশিক্ষক আইডি: ${newTeacherId}\nনাম: ${newTeacherRecord.nameBn}\nপদবী: ${newTeacherRecord.designation}\nবিভাগ: ${newTeacherRecord.department}`);

    // ৫. ফর্ম রিসেট
    setFormData(initialFormData);
    setPhoto("");
    setDepartment("");

    // ৬. স্বয়ংক্রিয়ভাবে শিক্ষক তালিকায় রিডাইরেক্ট (যদি হ্যান্ডলার দেওয়া থাকে)
    if (onRegistered) {
      setTimeout(() => {
        onRegistered();
      }, 300);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-xl border border-slate-200 dark:border-slate-800 text-xs shadow-sm">
      {/* ফর্মের পরিচিতি */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <User className="text-indigo-600 dark:text-indigo-400" size={20} />
          <span>শিক্ষক নিয়োগ ও ভর্তি ফরম (Teacher Admission Form)</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          শিক্ষকের ব্যক্তিগত তথ্য, শিক্ষাগত যোগ্যতা ও বিভাগীয় ক্যাসকেডিং ঠিকানা পূরণ করুন
        </p>
      </div>

      {isSuccess && successInfo && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 rounded-xl flex items-center justify-between gap-3 font-medium text-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <strong>শিক্ষকের তথ্য সফলভাবে সংরক্ষিত ও নিবন্ধিত হয়েছে!</strong> আইডি: <span className="font-mono font-bold text-emerald-950 dark:text-emerald-100">{successInfo.id}</span> ({successInfo.name})
            </span>
          </div>
          {onRegistered && (
            <button
              type="button"
              onClick={onRegistered}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg transition text-xs flex items-center gap-1 shrink-0 cursor-pointer shadow-xs"
            >
              <span>শিক্ষক তালিকা দেখুন</span> ➔
            </button>
          )}
        </div>
      )}

      {/* প্রাতিষ্ঠানিক পদবী, বিভাগ ও শিক্ষকের ছবি আপলোড */}
      <div className="bg-[#0e1626]/80 p-5 rounded-2xl border border-slate-800 flex flex-wrap items-center gap-5">
        {/* শিক্ষকের ছবি আপলোড */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 overflow-hidden">
            {photo ? (
              <img src={photo} alt="Teacher" className="w-full h-full object-cover" />
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )}
          </div>
          <div>
            <span className="block text-xs font-bold text-slate-300 mb-1">শিক্ষকের ছবি (পাসপোর্ট সাইজ)</span>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handlePhotoChange}
              className="text-xs text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
            />
          </div>
        </div>

        {/* পদবী (Designation) */}
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs md:text-sm font-bold text-slate-200 mb-1.5">
            পদবী (Designation) <span className="text-rose-400">*</span>
          </label>
          <select
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            className="w-full bg-[#070b14] border border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-100 outline-none cursor-pointer transition"
          >
            <option value="প্রভাষক (Lecturer)">প্রভাষক (Lecturer)</option>
            <option value="সহকারী অধ্যাপক">সহকারী অধ্যাপক</option>
            <option value="সহযোগী অধ্যাপক">সহযোগী অধ্যাপক</option>
            <option value="বিভাগীয় প্রধান">বিভাগীয় প্রধান</option>
            <option value="প্রদর্শক (Demonstrator)">প্রদর্শক (Demonstrator)</option>
            <option value="ইন্সট্রাক্টর">ইন্সট্রাক্টর</option>
          </select>
        </div>

        {/* বিভাগ / টেকনোলজি */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs md:text-sm font-bold text-slate-200 mb-1.5">
            বিভাগ / টেকনোলজি <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="যেমন: কম্পিউটার টেকনোলজি / ডেন্টাল / ল্যাব"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full bg-[#070b14] border border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl py-2.5 px-3.5 text-sm md:text-base font-semibold text-slate-100 placeholder:text-slate-500 outline-none transition"
          />
        </div>
      </div>

      {/* ১. ব্যক্তিগত সাধারণ তথ্য */}
      <div className="border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-xl space-y-4">
        <span className="font-bold text-indigo-700 dark:text-indigo-400 text-sm flex items-center gap-1.5">
          <User size={15} /> ১. ব্যক্তিগত তথ্য (Personal Information)
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
              শিক্ষকের নাম (বাংলায়) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="উদা: ড. মো: রফিকুল ইসলাম"
              value={formData.nameBn}
              onChange={(e) => setFormData({ ...formData, nameBn: e.target.value })}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
              Teacher Name (English) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Md. Rafiqul Islam"
              value={formData.nameEn}
              onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold uppercase font-sans text-slate-950 dark:text-white placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
              পিতার নাম (বাংলায়)
            </label>
            <input
              type="text"
              placeholder="পিতার নাম লিখুন"
              value={formData.fatherNameBn}
              onChange={(e) => setFormData({ ...formData, fatherNameBn: e.target.value })}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
              মাতার নাম (বাংলায়)
            </label>
            <input
              type="text"
              placeholder="মাতার নাম লিখুন"
              value={formData.motherNameBn}
              onChange={(e) => setFormData({ ...formData, motherNameBn: e.target.value })}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
              মোবাইল নম্বর <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                type="tel"
                required
                placeholder="01XXXXXXXXX"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
              জাতীয় পরিচয়পত্র (NID)
            </label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="১০ / ১৩ / ১৭ সংখ্যার NID নম্বর"
                value={formData.nid}
                onChange={(e) => setFormData({ ...formData, nid: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
              শিক্ষাগত যোগ্যতা (Educational Qualification)
            </label>
            <div className="relative">
              <BookOpen className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="যেমন: এমবিবিএস, বিডিএস, বিএসসি"
                value={formData.education}
                onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">ধর্ম (Religion)</label>
            <select
              value={formData.religion}
              onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold text-slate-950 dark:text-white outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition"
            >
              <option value="ইসলাম">ইসলাম</option>
              <option value="হিন্দু">হিন্দু</option>
              <option value="বৌদ্ধ">বৌদ্ধ</option>
              <option value="খ্রিস্টান">খ্রিস্টান</option>
              <option value="অন্যান্য">অন্যান্য</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">জাতীয়তা (Nationality)</label>
            <input
              type="text"
              value={formData.nationality}
              onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">যোগদানের তারিখ (Joining Date)</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                type="date"
                value={formData.joiningDate}
                onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-sm md:text-base font-semibold font-mono text-slate-950 dark:text-white outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ২. ঠিকানার বিবরণ সেকশন */}
      <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-4">
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
          <span className="font-bold text-indigo-700 dark:text-indigo-400 text-sm">ঠিকানার বিবরণ (বিভাগ ➔ জেলা ➔ থানা)</span>
          <button
            type="button"
            onClick={copyPresentToPermanent}
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold text-xs cursor-pointer"
          >
            বর্তমান ঠিকানার অনুরূপ করুন
          </button>
        </div>

        {/* বর্তমান ঠিকানা ক্যাসকেডিং ড্রপডাউন */}
        <AddressSelector
          label="বর্তমান ঠিকানা (Present Address)"
          addressData={formData.presentAddress}
          onChange={handlePresentAddressChange}
        />

        {/* স্থায়ী ঠিকানা ক্যাসকেডিং ড্রপডাউন */}
        <AddressSelector
          label="স্থায়ী ঠিকানা (Permanent Address)"
          addressData={formData.permanentAddress}
          onChange={handlePermanentAddressChange}
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-lg text-sm transition shadow-sm cursor-pointer"
        >
          <Save size={16} /> সংরক্ষণ করুন
        </button>
      </div>
    </form>
  );
}

export default TeacherAdmissionForm;
