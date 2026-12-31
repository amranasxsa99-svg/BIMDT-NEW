import React, { useMemo } from 'react';
import { MapPin, Copy, Building } from 'lucide-react';
import {
  BANGLADESH_GEO_DATA,
  getDivisionByDistrict,
  getDistrictsByDivision,
  getThanasByDistrict,
} from '../../data/bangladeshGeoData';

export interface AddressInfo {
  village: string;
  unionWard: string;
  postOffice: string;
  upazila: string;
  district: string;
  division?: string;
}

interface CascadingAddressSelectorProps {
  label: string;
  value: AddressInfo;
  onChange: (val: AddressInfo) => void;
  onCopyFromPresent?: () => void;
  copyButtonText?: string;
  required?: boolean;
  isPermanent?: boolean;
}

export const CascadingAddressSelector: React.FC<CascadingAddressSelectorProps> = ({
  label,
  value,
  onChange,
  onCopyFromPresent,
  copyButtonText = 'বর্তমান ঠিকানার অনুরূপ করুন',
  required = true,
  isPermanent = false,
}) => {
  // বিভাগ নির্বাচন ও অনুমান
  const selectedDivision = useMemo(() => {
    if (value.division) return value.division;
    if (value.district) {
      return getDivisionByDistrict(value.district);
    }
    return '';
  }, [value.division, value.district]);

  // বর্তমান নির্বাচিত বিভাগের জেলা তালিকা
  const availableDistricts = useMemo(() => {
    if (!selectedDivision) {
      // যদি বিভাগ নির্বাচন করা না থাকে, তাহলে সকল জেলা দেখাবে
      return BANGLADESH_GEO_DATA.flatMap((d) => d.districts.map((dist) => dist.name));
    }
    return getDistrictsByDivision(selectedDivision);
  }, [selectedDivision]);

  // বর্তমান নির্বাচিত জেলার উপজেলা / থানা তালিকা
  const availableThanas = useMemo(() => {
    if (!value.district) return [];
    return getThanasByDistrict(value.district, selectedDivision);
  }, [value.district, selectedDivision]);

  // বিভাগ পরিবর্তন হ্যান্ডলার
  const handleDivisionChange = (newDivision: string) => {
    const districtsForNewDiv = getDistrictsByDivision(newDivision);
    const isCurrentDistrictValid = districtsForNewDiv.includes(value.district);

    onChange({
      ...value,
      division: newDivision,
      district: isCurrentDistrictValid ? value.district : '',
      upazila: isCurrentDistrictValid ? value.upazila : '',
    });
  };

  // জেলা পরিবর্তন হ্যান্ডলার
  const handleDistrictChange = (newDistrict: string) => {
    const inferredDiv = selectedDivision || getDivisionByDistrict(newDistrict);
    const thanasForNewDistrict = getThanasByDistrict(newDistrict, inferredDiv);
    const isCurrentThanaValid = thanasForNewDistrict.includes(value.upazila);

    onChange({
      ...value,
      division: inferredDiv,
      district: newDistrict,
      upazila: isCurrentThanaValid ? value.upazila : '',
    });
  };

  // থানা পরিবর্তন হ্যান্ডলার
  const handleThanaChange = (newThana: string) => {
    onChange({
      ...value,
      division: selectedDivision,
      upazila: newThana,
    });
  };

  return (
    <div className="bg-slate-50/70 dark:bg-slate-900/50 p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
      {/* শিরোনাম ও কপি অ্যাকশন */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-2">
        <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200 text-xs sm:text-sm">
          <MapPin size={15} className="text-indigo-600 dark:text-indigo-400" />
          <span>{label}</span>
          {required && <span className="text-rose-500">*</span>}
        </div>

        {onCopyFromPresent && isPermanent && (
          <button
            type="button"
            onClick={onCopyFromPresent}
            className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:underline bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 rounded-md border border-indigo-100 dark:border-indigo-900/50 transition cursor-pointer"
          >
            <Copy size={12} />
            <span>{copyButtonText}</span>
          </button>
        )}
      </div>

      {/* ক্যাসকেডিং ড্রপডাউন সারি: বিভাগ -> জেলা -> উপজেলা / থানা */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* বিভাগ */}
        <div>
          <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
            বিভাগ (Division) {required && <span className="text-rose-500">*</span>}
          </label>
          <select
            value={selectedDivision}
            onChange={(e) => handleDivisionChange(e.target.value)}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition"
            required={required}
          >
            <option value="">-- বিভাগ নির্বাচন করুন --</option>
            {BANGLADESH_GEO_DATA.map((div) => (
              <option key={div.name} value={div.name}>
                {div.name} বিভাগ
              </option>
            ))}
          </select>
        </div>

        {/* জেলা */}
        <div>
          <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
            জেলা (District) {required && <span className="text-rose-500">*</span>}
          </label>
          <select
            value={value.district}
            onChange={(e) => handleDistrictChange(e.target.value)}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition"
            required={required}
          >
            <option value="">
              {selectedDivision ? `-- ${selectedDivision} বিভাগের জেলা নির্বাচন করুন --` : '-- প্রথমে বিভাগ বেছে নিন বা জেলা নির্বাচন করুন --'}
            </option>
            {availableDistricts.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
        </div>

        {/* উপজেলা / থানা */}
        <div>
          <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
            উপজেলা / থানা (Upazila / Thana) {required && <span className="text-rose-500">*</span>}
          </label>
          {availableThanas.length > 0 ? (
            <select
              value={value.upazila}
              onChange={(e) => handleThanaChange(e.target.value)}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition"
              required={required}
            >
              <option value="">-- উপজেলা / থানা নির্বাচন করুন --</option>
              {availableThanas.map((thana) => (
                <option key={thana} value={thana}>
                  {thana}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              placeholder={value.district ? 'উপজেলা / থানার নাম টাইপ করুন' : 'প্রথমে জেলা নির্বাচন করুন'}
              value={value.upazila}
              onChange={(e) => handleThanaChange(e.target.value)}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
              required={required}
            />
          )}
        </div>
      </div>

      {/* বিস্তারিত ঠিকানা সারি: গ্রাম / রাস্তা, ইউনিয়ন / ওয়ার্ড, পোস্ট অফিস */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
            গ্রাম / রাস্তা / বাসা (Village / Street) {required && <span className="text-rose-500">*</span>}
          </label>
          <input
            type="text"
            placeholder="গ্রাম / পাড়া / রোড নং"
            value={value.village}
            onChange={(e) => onChange({ ...value, village: e.target.value })}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
            required={required}
          />
        </div>

        <div>
          <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
            ইউনিয়ন / ওয়ার্ড (Union / Ward)
          </label>
          <input
            type="text"
            placeholder="ইউনিয়ন বা পৌর ওয়ার্ড নং"
            value={value.unionWard}
            onChange={(e) => onChange({ ...value, unionWard: e.target.value })}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5 text-xs md:text-sm">
            পোস্ট অফিস ও কোড (Post Office)
          </label>
          <input
            type="text"
            placeholder="পোস্ট অফিস (ডাকঘর)"
            value={value.postOffice}
            onChange={(e) => onChange({ ...value, postOffice: e.target.value })}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
          />
        </div>
      </div>
    </div>
  );
};

export default CascadingAddressSelector;
