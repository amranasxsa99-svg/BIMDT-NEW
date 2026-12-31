import React, { useMemo } from 'react';
import { MapPin, Copy } from 'lucide-react';
import {
  BANGLADESH_GEO_DATA,
  getDivisionByDistrict,
  getDistrictsByDivision,
  getThanasByDistrict,
} from '../../data/bangladeshGeoData';

export interface AddressData {
  village?: string;
  unionWard?: string;
  division?: string;
  district?: string;
  thana?: string;
  upazila?: string;
  postOffice?: string;
}

interface AddressSelectorProps {
  label: string;
  addressData: AddressData;
  onChange: (field: string, value: string) => void;
  onCopyFromPresent?: () => void;
  copyButtonText?: string;
  required?: boolean;
  className?: string;
}

export const AddressSelector: React.FC<AddressSelectorProps> = ({
  label,
  addressData,
  onChange,
  onCopyFromPresent,
  copyButtonText = 'বর্তমান ঠিকানার অনুরূপ করুন',
  required = true,
  className = '',
}) => {
  // বর্তমান বিভাগ নির্ধারণ বা জেলা থেকে স্বয়ংক্রিয় সনাক্তকরণ
  const selectedDivision = useMemo(() => {
    if (addressData.division) return addressData.division;
    if (addressData.district) {
      return getDivisionByDistrict(addressData.district);
    }
    return '';
  }, [addressData.division, addressData.district]);

  // নির্বাচিত বিভাগের জেলাসমূহ
  const availableDistricts = useMemo(() => {
    if (!selectedDivision) {
      return BANGLADESH_GEO_DATA.flatMap((d) => d.districts.map((dist) => dist.name));
    }
    return getDistrictsByDivision(selectedDivision);
  }, [selectedDivision]);

  // নির্বাচিত জেলার উপজেলা / থানাসমূহ
  const availableThanas = useMemo(() => {
    if (!addressData.district) return [];
    return getThanasByDistrict(addressData.district, selectedDivision);
  }, [addressData.district, selectedDivision]);

  const currentThanaValue = addressData.thana || addressData.upazila || '';

  // বিভাগ পরিবর্তন
  const handleDivisionChange = (newDiv: string) => {
    onChange('division', newDiv);
    const districtsForNewDiv = getDistrictsByDivision(newDiv);
    if (addressData.district && !districtsForNewDiv.includes(addressData.district)) {
      onChange('district', '');
      onChange('thana', '');
      onChange('upazila', '');
    }
  };

  // জেলা পরিবর্তন
  const handleDistrictChange = (newDistrict: string) => {
    const inferredDiv = selectedDivision || getDivisionByDistrict(newDistrict);
    if (!addressData.division && inferredDiv) {
      onChange('division', inferredDiv);
    }
    onChange('district', newDistrict);
    const thanasForNewDistrict = getThanasByDistrict(newDistrict, inferredDiv);
    if (currentThanaValue && !thanasForNewDistrict.includes(currentThanaValue)) {
      onChange('thana', '');
      onChange('upazila', '');
    }
  };

  // থানা পরিবর্তন
  const handleThanaChange = (newThana: string) => {
    onChange('thana', newThana);
    onChange('upazila', newThana);
  };

  return (
    <div className={`bg-slate-50/70 dark:bg-slate-900/50 p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 ${className}`}>
      {/* শিরোনাম ও কপি বাটন */}
      <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-2">
        <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200 text-xs sm:text-sm">
          <MapPin size={15} className="text-indigo-600 dark:text-indigo-400" />
          <span>{label}</span>
          {required && <span className="text-rose-500">*</span>}
        </div>
        {onCopyFromPresent && (
          <button
            type="button"
            onClick={onCopyFromPresent}
            className="flex items-center gap-1 text-[11px] px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800 transition font-medium cursor-pointer"
          >
            <Copy size={12} />
            <span>{copyButtonText}</span>
          </button>
        )}
      </div>

      {/* ক্যাসকেডিং ড্রপডাউন: বিভাগ -> জেলা -> উপজেলা / থানা */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        {/* বিভাগ */}
        <div>
          <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1 text-[11px]">
            বিভাগ (Division) {required && <span className="text-rose-500">*</span>}
          </label>
          <select
            value={selectedDivision}
            onChange={(e) => handleDivisionChange(e.target.value)}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-2 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer font-medium"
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
          <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1 text-[11px]">
            জেলা (District) {required && <span className="text-rose-500">*</span>}
          </label>
          <select
            value={addressData.district || ''}
            onChange={(e) => handleDistrictChange(e.target.value)}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-2 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer font-medium"
            required={required}
          >
            <option value="">
              {selectedDivision ? `-- ${selectedDivision} বিভাগের জেলা নির্বাচন করুন --` : '-- জেলা নির্বাচন করুন --'}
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
          <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1 text-[11px]">
            উপজেলা / থানা (Upazila / Thana) {required && <span className="text-rose-500">*</span>}
          </label>
          {availableThanas.length > 0 ? (
            <select
              value={currentThanaValue}
              onChange={(e) => handleThanaChange(e.target.value)}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-2 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer font-medium"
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
              placeholder={addressData.district ? 'উপজেলা / থানার নাম লিখুন' : 'প্রথমে জেলা নির্বাচন করুন'}
              value={currentThanaValue}
              onChange={(e) => handleThanaChange(e.target.value)}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-2 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              required={required}
            />
          )}
        </div>
      </div>

      {/* গ্রাম ও ইউনিয়ন / ওয়ার্ড */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div>
          <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1 text-[11px]">
            গ্রাম / রাস্তা / পাড়া (Village / Street) {required && <span className="text-rose-500">*</span>}
          </label>
          <input
            type="text"
            placeholder="গ্রাম / রাস্তা নং / হোল্ডিং নং"
            value={addressData.village || ''}
            onChange={(e) => onChange('village', e.target.value)}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-2 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            required={required}
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1 text-[11px]">
            ইউনিয়ন / পৌর ওয়ার্ড (Union / Ward)
          </label>
          <input
            type="text"
            placeholder="ইউনিয়ন বা পৌর ওয়ার্ড নং"
            value={addressData.unionWard || ''}
            onChange={(e) => onChange('unionWard', e.target.value)}
            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-2 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>
    </div>
  );
};

export default AddressSelector;
