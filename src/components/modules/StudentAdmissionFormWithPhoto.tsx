import React, { useState, useRef } from "react";
import { Camera, Trash2, User } from "lucide-react";

export default function StudentAdmissionFormWithPhoto() {
  // ১. ছবির স্টেট (Base64 স্ট্রিং)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ২. ছবি আপলোড ও Base64-এ রূপান্তর হ্যান্ডলার
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // ফাইল সাইজ ভ্যালিডেশন (সর্বোচ্চ 2 MB)
    if (file.size > 2 * 1024 * 1024) {
      alert("ছবির সাইজ অতিরিক্ত বড়! অনুগ্রহ করে ২ মেগাবাইট (2MB)-এর কম সাইজের ছবি আপলোড করুন।");
      return;
    }

    // ইমেজ টাইপ ভ্যালিডেশন
    if (!file.type.startsWith("image/")) {
      alert("অনুগ্রহ করে একটি সঠিক ছবি (JPG, PNG, WebP) নির্বাচন করুন।");
      return;
    }

    // FileReader দিয়ে বেস৬৪-এ কনভার্ট
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // ৩. ছবি মুছে ফেলার হ্যান্ডলার
  const handleRemovePhoto = () => {
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {/* ================= ২. ব্যক্তিগত বিবরণ ও জন্ম তারিখ (ছবি সহ) ================= */}
      <div className="border border-slate-200 rounded-2xl p-5 bg-white space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
          <h3 className="text-xs font-black text-slate-800">২. ব্যক্তিগত বিবরণ ও জন্ম তারিখ</h3>
          <span className="text-[11px] font-bold text-slate-500">পাসপোর্ট সাইজ ছবি বাধ্যতামূলক</span>
        </div>

        {/* ফ্লেক্স কন্টেইনার: বামে ব্যক্তিগত ইনপুট এবং ডানে পাসপোর্ট সাইজ ছবির বক্স */}
        <div className="flex flex-col-reverse lg:flex-row gap-6 items-start">
          {/* বামপাশের ইনপুট ফিল্ডসমূহ */}
          <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">শিক্ষার্থীর নাম (বাংলায়) *</label>
              <input
                type="text"
                placeholder="যেমন: মোঃ তানভীর আহমেদ"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-950 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">Student's Name (English Block)</label>
              <input
                type="text"
                placeholder="NAME IN CAPITAL"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-950 outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">পিতার নাম (বাংলায়)</label>
              <input
                type="text"
                placeholder="পিতার নাম"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-950 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">Father's Name (English)</label>
              <input
                type="text"
                placeholder="Father's Name"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-950 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">মাতার নাম (বাংলায়)</label>
              <input
                type="text"
                placeholder="মাতার নাম"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-950 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">মোবাইল নম্বর *</label>
              <input
                type="text"
                placeholder="017xxxxxxxx"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold font-mono text-slate-950 outline-none"
              />
            </div>
          </div>

          {/* ✅ ডানপাশে: স্ট্যান্ডার্ড পাসপোর্ট সাইজ ছবির ফ্রেম (35mm x 45mm অনুপাত) */}
          <div className="w-full lg:w-44 flex flex-col items-center shrink-0">
            <span className="text-[11px] font-bold text-slate-700 mb-1.5 flex items-center gap-1">
              <Camera size={13} className="text-indigo-600" /> পাসপোর্ট সাইজ ছবি
            </span>

            {/* হিডেন ফাইল ইনপুট */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />

            {/* ফটো ফ্রেম */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`relative w-36 h-44 rounded-2xl border-2 border-dashed transition flex flex-col items-center justify-center overflow-hidden cursor-pointer group shadow-2xs ${
                photoPreview
                  ? "border-emerald-500 bg-white"
                  : "border-slate-300 hover:border-indigo-500 bg-slate-50 hover:bg-indigo-50/30"
              }`}
              title="ছবি আপলোড করতে ক্লিক করুন"
            >
              {photoPreview ? (
                <>
                  <img
                    src={photoPreview}
                    alt="Student Passport Photo"
                    className="w-full h-full object-cover object-top"
                  />
                  {/* হোভার ওভারলে */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[11px] font-bold">
                    ছবি পরিবর্তন করুন
                  </div>
                </>
              ) : (
                <div className="p-3 text-center space-y-1.5 select-none">
                  <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <User size={24} />
                  </div>
                  <div className="text-[11px] font-bold text-slate-800">ছবি আপলোড</div>
                  <div className="text-[9px] text-slate-400 font-mono">JPG, PNG (Max 2MB)</div>
                </div>
              )}
            </div>

            {/* ছবি মুছে ফেলা বা পরিবর্তন বাটন */}
            {photoPreview && (
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-lg border border-indigo-200 transition cursor-pointer"
                >
                  পরিবর্তন
                </button>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="text-[10px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded-lg border border-rose-200 transition cursor-pointer flex items-center gap-1"
                >
                  <Trash2 size={11} /> মুছুন
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
