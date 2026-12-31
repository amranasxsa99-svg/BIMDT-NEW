import React, { useState, useEffect } from "react";
import { Building2, Save, CheckCircle2, Upload, Trash2, Phone, Mail, Globe, Image as ImageIcon } from "lucide-react";

export interface InstitutionInfo {
  nameBn: string;
  nameEn: string;
  address: string;
  emailWebsite: string;
  logo: string;
}

export const DEFAULT_INSTITUTION_INFO: InstitutionInfo = {
  nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
  nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
  address: "ভৈরব,কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
  emailWebsite: "info@ist.edu.bd | www.ist.edu.bd",
  logo: ""
};

interface InstitutionSettingsViewProps {
  onSaved?: (updated: InstitutionInfo) => void;
  className?: string;
}

export function InstitutionSettingsView({ onSaved, className = "" }: InstitutionSettingsViewProps) {
  // লোকাল স্টোরেজ থেকে ডেটা লোড
  const [institution, setInstitution] = useState<InstitutionInfo>(() => {
    const saved = localStorage.getItem("erp_institution_info");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_INSTITUTION_INFO, ...parsed };
      } catch {
        // ignore
      }
    }
    return DEFAULT_INSTITUTION_INFO;
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  // লোগো হ্যান্ডলার
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const resultStr = (reader.result as string) || "";
        setInstitution((prev) => ({ ...prev, logo: resultStr }));
      };
      reader.readAsDataURL(file);
    }
  };

  // স্থায়ীভাবে লোকাল স্টোরেজে সংরক্ষণের ফাংশন
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("erp_institution_info", JSON.stringify(institution));
    
    // bimdt_institute_settings কি-তে নির্দিষ্ট ফরম্যাটে সংরক্ষণ
    let mobileNum = "";
    if (institution.address && institution.address.includes("ফোন:")) {
      mobileNum = institution.address.split("ফোন:")[1].trim();
    }
    let emailStr = "";
    if (institution.emailWebsite) {
      emailStr = institution.emailWebsite.split("|")[0]?.trim() || "";
    }

    const dynamicPayload = {
      instituteNameBn: institution.nameBn,
      instituteNameEn: institution.nameEn,
      logoUrl: institution.logo,
      address: institution.address,
      mobile: mobileNum || "01333-365590",
      email: emailStr || "info.bimdt@gmail.com"
    };
    localStorage.setItem("bimdt_institute_settings", JSON.stringify(dynamicPayload));

    // Dispatch custom event to notify all components using this state in real time
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("erp_institution_info_updated", { detail: institution }));
      window.dispatchEvent(new CustomEvent("bimdt_institute_settings_updated", { detail: dynamicPayload }));
    }

    if (onSaved) {
      onSaved(institution);
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  return (
    <div className={`max-w-4xl mx-auto bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition ${className}`}>
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
        <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-200 dark:border-indigo-800/40">
          <Building2 size={24} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">প্রতিষ্ঠানের অফিশিয়াল প্যাড ও প্রিন্ট সেটিংস</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">সকল তথ্য স্থায়ীভাবে সংরক্ষণ করতে নিচে সেভ বাটনে চাপুন</p>
        </div>
      </div>

      {savedSuccess && (
        <div className="mb-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
          <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>প্রতিষ্ঠানের যাবতীয় তথ্য স্থায়ীভাবে সংরক্ষণ করা হয়েছে!</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-5 text-xs">
        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">প্রতিষ্ঠানের নাম (বাংলায়)</label>
          <input
            type="text"
            required
            value={institution.nameBn}
            onChange={(e) => setInstitution({ ...institution, nameBn: e.target.value })}
            placeholder="বাংলায় প্রতিষ্ঠানের নাম লিখুন..."
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-2.5 rounded-lg text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Institution Name (English)</label>
          <input
            type="text"
            required
            value={institution.nameEn}
            onChange={(e) => setInstitution({ ...institution, nameEn: e.target.value })}
            placeholder="ENGLISH INSTITUTION NAME..."
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-2.5 rounded-lg text-slate-800 dark:text-slate-100 font-sans outline-none focus:ring-2 focus:ring-indigo-500 uppercase tracking-wide"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">ঠিকানা ও ফোন নম্বর</label>
          <input
            type="text"
            required
            value={institution.address}
            onChange={(e) => setInstitution({ ...institution, address: e.target.value })}
            placeholder="ক্যাম্পাসের পূর্ণ ঠিকানা ও যোগাযোগ নম্বর..."
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-2.5 rounded-lg text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">ইমেইল ও ওয়েবসাইট</label>
          <input
            type="text"
            value={institution.emailWebsite}
            onChange={(e) => setInstitution({ ...institution, emailWebsite: e.target.value })}
            placeholder="info@ist.edu.bd | www.ist.edu.bd"
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-2.5 rounded-lg text-slate-800 dark:text-slate-100 font-mono outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">প্রতিষ্ঠানের লোগো (হেডার ও জলছাপের জন্য)</label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-slate-50 dark:bg-slate-800/40">
            <div className="w-20 h-20 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
              {institution.logo ? (
                <img src={institution.logo} alt="Logo" className="w-full h-full object-contain p-1" />
              ) : (
                <Building2 className="text-slate-300 dark:text-slate-600" size={32} />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg text-xs font-semibold cursor-pointer transition shadow-xs">
                  <Upload size={14} />
                  <span>নতুন লোগো আপলোড করুন</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {institution.logo && (
                  <button
                    type="button"
                    onClick={() => setInstitution((prev) => ({ ...prev, logo: "" }))}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-lg text-xs font-semibold cursor-pointer transition shadow-xs"
                  >
                    <Trash2 size={14} />
                    <span>লোগো মুছুন (Remove)</span>
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                সমর্থিত ফাইল: PNG, JPG, WebP বা SVG (স্বচ্ছ ব্যাকগ্রাউন্ড সম্বলিত লোগো জলছাপের জন্য সবচেয়ে উপযোগী)।
              </p>
            </div>
          </div>
        </div>

        {/* কাঙ্ক্ষিত সেভ বাটন */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-lg text-sm transition shadow-md hover:shadow-lg cursor-pointer active:scale-98"
          >
            <Save size={16} /> সংরক্ষণ করুন (Save Settings)
          </button>
        </div>
      </form>
    </div>
  );
}

export default InstitutionSettingsView;
