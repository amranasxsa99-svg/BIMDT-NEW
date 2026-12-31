import React, { useState, useEffect } from "react";
import { Building2, Save, CheckCircle2, Upload, Trash2 } from "lucide-react";

export interface InstitutionInfo {
  nameBn: string;
  nameEn: string;
  address: string;
  emailWebsite: string;
  logo: string;
}

export function InstitutionSettingsModule() {
  const [institution, setInstitution] = useState<InstitutionInfo>(() => {
    const saved = localStorage.getItem("erp_institution_info");
    return saved
      ? JSON.parse(saved)
      : {
          nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
          nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
          address: "ভৈরব,কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
          emailWebsite: "info@bimdt.edu.bd | www.bimdt.edu.bd",
          logo: ""
        };
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  // লোগো আপলোড হ্যান্ডলার (Base64)
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInstitution((prev) => ({ ...prev, logo: (reader.result as string) || "" }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setInstitution((prev) => ({ ...prev, logo: "" }));
  };

  // লোকাল স্টোরেজে স্থায়ী সংরক্ষণ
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

    // রিয়েলটাইমে সকল মডিউলে আপডেট ছড়িয়ে দেওয়া
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("erp_institution_info_updated", { detail: institution }));
      window.dispatchEvent(new CustomEvent("bimdt_institute_settings_updated", { detail: dynamicPayload }));
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition">
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
        <Building2 className="text-indigo-600 dark:text-indigo-400" size={24} />
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">প্রতিষ্ঠানের অফিশিয়াল প্যাড ও প্রিন্ট সেটিংস</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">লোগো ও তথ্য আপডেট করে নিচে "সংরক্ষণ করুন" বাটনে চাপুন</p>
        </div>
      </div>

      {savedSuccess && (
        <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-lg flex items-center gap-2">
          <CheckCircle2 size={16} /> প্রতিষ্ঠানের নাম, ঠিকানা ও লোগো স্থায়ীভাবে সংরক্ষণ হয়েছে!
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">প্রতিষ্ঠানের নাম (বাংলায়)</label>
          <input
            type="text"
            required
            value={institution.nameBn}
            onChange={(e) => setInstitution({ ...institution, nameBn: e.target.value })}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 rounded-lg text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Institution Name (English)</label>
          <input
            type="text"
            required
            value={institution.nameEn}
            onChange={(e) => setInstitution({ ...institution, nameEn: e.target.value })}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 rounded-lg text-slate-800 dark:text-slate-100 font-sans outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ঠিকানা ও ফোন নম্বর</label>
          <input
            type="text"
            required
            value={institution.address}
            onChange={(e) => setInstitution({ ...institution, address: e.target.value })}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 rounded-lg text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ইমেইল ও ওয়েবসাইট</label>
          <input
            type="text"
            value={institution.emailWebsite}
            onChange={(e) => setInstitution({ ...institution, emailWebsite: e.target.value })}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 rounded-lg text-slate-800 dark:text-slate-100 font-mono outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* লোগো সংযুক্তি সেকশন */}
        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">প্রতিষ্ঠানের লোগো (হেডার ও জলছাপের জন্য)</label>
          <div className="flex items-center gap-4 p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-800/50">
            <div className="w-20 h-20 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden shrink-0">
              {institution.logo ? (
                <img src={institution.logo} alt="Logo" className="w-full h-full object-contain p-1" />
              ) : (
                <Building2 className="text-slate-300 dark:text-slate-600" size={32} />
              )}
            </div>

            <div className="space-y-1">
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-indigo-50 dark:file:bg-indigo-950/80 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 cursor-pointer"
              />
              {institution.logo && (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="flex items-center gap-1 text-[11px] text-rose-600 hover:underline pt-1 cursor-pointer"
                >
                  <Trash2 size={12} /> লোগো মুছে ফেলুন
                </button>
              )}
            </div>
          </div>
        </div>

        {/* সংরক্ষণ বাটন */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-lg text-sm transition shadow cursor-pointer"
          >
            <Save size={16} /> সংরক্ষণ করুন (Save Settings)
          </button>
        </div>
      </form>
    </div>
  );
}

export default InstitutionSettingsModule;
