import { useState, useEffect } from "react";
import { INSTITUTE_CONFIG } from "../data/instituteConfig";

export interface DynamicInstituteSettings {
  // Tab 1: প্রাতিষ্ঠানিক পরিচিতি ও ব্র্যান্ডিং
  instituteNameBn: string;
  instituteNameEn: string;
  logoUrl: string; // base64 or URL
  address: string;
  mobile: string;
  email: string;

  // Tab 2: প্রিন্ট ও ডকুমেন্ট কনফিগারেশন
  letterheadPaddingMm: number; // e.g., 8, 10, 12, 15
  showHeaderLogo: boolean;     // true / false
  zeroWatermarkRule: boolean;  // strictly true for clean white printouts

  // Tab 3: একাডেমিক সেশন ও মুদ্রা
  academicSession: string;    // "2026-2027"
  currencySymbol: string;     // "৳"
  dateFormat: string;         // "DD-MM-YYYY"
}

export const DEFAULT_DYNAMIC_SETTINGS: DynamicInstituteSettings = {
  instituteNameBn: INSTITUTE_CONFIG.name || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
  instituteNameEn: INSTITUTE_CONFIG.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
  logoUrl: "",
  address: INSTITUTE_CONFIG.address?.fullAddress || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ",
  mobile: INSTITUTE_CONFIG.contacts?.primaryPhone || "01333-365590",
  email: INSTITUTE_CONFIG.contacts?.email || "info@bimdt.edu.bd",
  letterheadPaddingMm: 8,
  showHeaderLogo: true,
  zeroWatermarkRule: true,
  academicSession: "2026-2027",
  currencySymbol: "৳",
  dateFormat: "DD-MM-YYYY"
};

/**
 * Retrieves the current dynamic institute profile from localStorage.
 * Checks primary key `bimdt_institute_settings`, fallback to `erp_institution_info`,
 * then fallback to default `INSTITUTE_CONFIG`.
 */
export function getDynamicInstituteSettings(): DynamicInstituteSettings {
  if (typeof window === "undefined") {
    return { ...DEFAULT_DYNAMIC_SETTINGS };
  }

  // 1. Primary storage key as specified: bimdt_institute_settings
  try {
    const rawBimdt = localStorage.getItem("bimdt_institute_settings");
    if (rawBimdt) {
      const parsed = JSON.parse(rawBimdt);
      if (parsed && typeof parsed === "object") {
        return {
          instituteNameBn:
            parsed.instituteNameBn ||
            parsed.nameBangla ||
            parsed.nameBn ||
            parsed.name ||
            DEFAULT_DYNAMIC_SETTINGS.instituteNameBn,
          instituteNameEn:
            parsed.instituteNameEn ||
            parsed.nameEnglish ||
            parsed.nameEn ||
            DEFAULT_DYNAMIC_SETTINGS.instituteNameEn,
          logoUrl: parsed.logoUrl || parsed.logo || "",
          address: parsed.address || DEFAULT_DYNAMIC_SETTINGS.address,
          mobile:
            parsed.mobile ||
            parsed.phone ||
            parsed.primaryPhone ||
            DEFAULT_DYNAMIC_SETTINGS.mobile,
          email: parsed.email || DEFAULT_DYNAMIC_SETTINGS.email,
          letterheadPaddingMm:
            typeof parsed.letterheadPaddingMm === "number"
              ? parsed.letterheadPaddingMm
              : DEFAULT_DYNAMIC_SETTINGS.letterheadPaddingMm,
          showHeaderLogo:
            parsed.showHeaderLogo !== undefined
              ? Boolean(parsed.showHeaderLogo)
              : DEFAULT_DYNAMIC_SETTINGS.showHeaderLogo,
          zeroWatermarkRule:
            parsed.zeroWatermarkRule !== undefined
              ? Boolean(parsed.zeroWatermarkRule)
              : DEFAULT_DYNAMIC_SETTINGS.zeroWatermarkRule,
          academicSession:
            parsed.academicSession ||
            parsed.academicYear ||
            DEFAULT_DYNAMIC_SETTINGS.academicSession,
          currencySymbol:
            parsed.currencySymbol || DEFAULT_DYNAMIC_SETTINGS.currencySymbol,
          dateFormat:
            parsed.dateFormat || DEFAULT_DYNAMIC_SETTINGS.dateFormat
        };
      }
    }
  } catch (err) {
    console.error("Error reading bimdt_institute_settings:", err);
  }

  // 2. Secondary key from ERP Institution Settings: erp_institution_info
  try {
    const rawErp = localStorage.getItem("erp_institution_info");
    if (rawErp) {
      const parsed = JSON.parse(rawErp);
      if (parsed && typeof parsed === "object") {
        let phoneFromErp = parsed.mobile || parsed.phone || "";
        if (!phoneFromErp && parsed.address && parsed.address.includes("ফোন:")) {
          phoneFromErp = parsed.address.split("ফোন:")[1].trim();
        }

        let emailFromErp = parsed.email || "";
        if (!emailFromErp && parsed.emailWebsite) {
          const parts = parsed.emailWebsite.split("|");
          emailFromErp = parts[0]?.trim() || "";
        }

        return {
          instituteNameBn: parsed.nameBn || parsed.instituteNameBn || DEFAULT_DYNAMIC_SETTINGS.instituteNameBn,
          instituteNameEn: parsed.nameEn || parsed.instituteNameEn || DEFAULT_DYNAMIC_SETTINGS.instituteNameEn,
          logoUrl: parsed.logo || parsed.logoUrl || "",
          address: parsed.address || DEFAULT_DYNAMIC_SETTINGS.address,
          mobile: phoneFromErp || DEFAULT_DYNAMIC_SETTINGS.mobile,
          email: emailFromErp || DEFAULT_DYNAMIC_SETTINGS.email,
          letterheadPaddingMm: DEFAULT_DYNAMIC_SETTINGS.letterheadPaddingMm,
          showHeaderLogo: DEFAULT_DYNAMIC_SETTINGS.showHeaderLogo,
          zeroWatermarkRule: DEFAULT_DYNAMIC_SETTINGS.zeroWatermarkRule,
          academicSession: DEFAULT_DYNAMIC_SETTINGS.academicSession,
          currencySymbol: DEFAULT_DYNAMIC_SETTINGS.currencySymbol,
          dateFormat: DEFAULT_DYNAMIC_SETTINGS.dateFormat
        };
      }
    }
  } catch (err) {
    console.error("Error reading erp_institution_info:", err);
  }

  return { ...DEFAULT_DYNAMIC_SETTINGS };
}

/**
 * Persists dynamic institute settings and synchronizes across all modules in real time
 */
export function saveDynamicInstituteSettings(settings: Partial<DynamicInstituteSettings>): void {
  if (typeof window === "undefined") return;

  const current = getDynamicInstituteSettings();
  const updated: DynamicInstituteSettings = {
    ...current,
    ...settings
  };

  try {
    // 1. Primary key: bimdt_institute_settings
    localStorage.setItem("bimdt_institute_settings", JSON.stringify(updated));

    // 2. Sync bunc_system_settings & erp_institution_info
    localStorage.setItem("bunc_system_settings", JSON.stringify(updated));

    const erpPayload = {
      nameBn: updated.instituteNameBn,
      nameEn: updated.instituteNameEn,
      address: `${updated.address}${updated.mobile ? `। ফোন: ${updated.mobile}` : ""}`,
      emailWebsite: `${updated.email}${updated.email ? " | www.bimdt.edu.bd" : ""}`,
      logo: updated.logoUrl
    };
    localStorage.setItem("erp_institution_info", JSON.stringify(erpPayload));

    // 3. Sync erp_print_setup_config
    try {
      const existingPrint = localStorage.getItem("erp_print_setup_config");
      const printObj = existingPrint ? JSON.parse(existingPrint) : {};
      printObj.marginMm = updated.letterheadPaddingMm;
      printObj.showHeaderLogo = updated.showHeaderLogo;
      printObj.showWatermark = !updated.zeroWatermarkRule; // strictly false for zero watermark
      localStorage.setItem("erp_print_setup_config", JSON.stringify(printObj));
    } catch {
      // ignore
    }

    // 4. Also sync session with erp_active_global_session
    if (updated.academicSession) {
      localStorage.setItem("erp_active_global_session", updated.academicSession);
    }

    // 5. Dispatch broadcast events for instant live reactivity
    window.dispatchEvent(new CustomEvent("bimdt_institute_settings_updated", { detail: updated }));
    window.dispatchEvent(new CustomEvent("erp_institution_info_updated", { detail: erpPayload }));
    window.dispatchEvent(new CustomEvent("erp_print_setup_updated", { detail: updated }));
    window.dispatchEvent(new CustomEvent("erp_session_updated", { detail: updated.academicSession }));
  } catch (err) {
    console.error("Error saving dynamic institute settings:", err);
  }
}

/**
 * Reactive React Hook for dynamic institute settings
 */
export function useDynamicInstituteSettings(): DynamicInstituteSettings {
  const [settings, setSettings] = useState<DynamicInstituteSettings>(getDynamicInstituteSettings);

  useEffect(() => {
    const handleUpdate = () => {
      setSettings(getDynamicInstituteSettings());
    };

    window.addEventListener("storage", handleUpdate);
    window.addEventListener("bimdt_institute_settings_updated", handleUpdate);
    window.addEventListener("erp_institution_info_updated", handleUpdate);
    window.addEventListener("erp_print_setup_updated", handleUpdate);

    return () => {
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("bimdt_institute_settings_updated", handleUpdate);
      window.removeEventListener("erp_institution_info_updated", handleUpdate);
      window.removeEventListener("erp_print_setup_updated", handleUpdate);
    };
  }, []);

  return settings;
}
