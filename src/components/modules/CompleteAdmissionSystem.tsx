import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Maximize,
  Minimize,
  Printer,
  Edit,
  Trash2,
  Plus,
  Copy,
  Settings,
  Save,
  RotateCcw,
  CheckCircle2,
  Upload,
  UserPlus,
  BookOpen,
  Calendar,
  Phone,
  School,
  GraduationCap,
  Coins,
  Calculator,
  Filter,
  Users,
  Lock,
  AlertTriangle,
  Search,
  FileText,
  CheckCircle,
  Layers,
  ArrowRight,
  ShieldCheck,
  Camera,
  User,
  Image as ImageIcon,
  Building2,
  Award,
  ExternalLink,
  Sparkles,
  X
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import InstitutionSettingsView, { InstitutionInfo, DEFAULT_INSTITUTION_INFO } from "./InstitutionSettingsView";
import { ModuleTrashButton } from "../common/ModuleTrashButton";
import { ModuleRecycleBinModal } from "../common/ModuleRecycleBinModal";
import { addToTrash, TrashRecord } from "../../utils/recycleBinStorage";
import AdmissionPortalWithIndexedDB, {
  dbSaveRecord,
  STORE_APPLICATIONS,
  STORE_ADMISSIONS
} from "./AdmissionPortalWithIndexedDB";
import AdmissionPortalGuaranteed, {
  APP_STORAGE_MASTER,
  ADM_STORAGE_MASTER,
  getMasterData
} from "./AdmissionPortalGuaranteed";
import { loadPermanentData, PERMANENT_KEYS } from "../../utils/globalPersistence";

// বাংলা সংখ্যাকে ইংরেজি সংখ্যায় রূপান্তর
function toAsciiDigits(str: string): string {
  const bnMap: Record<string, string> = {
    "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
    "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9"
  };
  return str.replace(/[০-৯]/g, (ch) => bnMap[ch] || ch);
}

// জন্ম তারিখ বা যেকোনো তারিখের ফরম্যাট (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY, MM/DD/YYYY, বাংলা সংখ্যা, ISO) থেকে <input type="date"> এর জন্য YYYY-MM-DD রূপান্তর
function normalizeDateForInput(rawDate?: string | null): string {
  if (!rawDate) return "";
  const trimmed = toAsciiDigits(String(rawDate).trim());
  if (!trimmed || trimmed === "N/A" || trimmed === "-" || trimmed === "—") return "";

  const formatValid = (yNum: number, mNum: number, dNum: number): string => {
    if (yNum < 1900 || yNum > 2100 || mNum < 1 || mNum > 12 || dNum < 1 || dNum > 31) return "";
    return `${String(yNum).padStart(4, "0")}-${String(mNum).padStart(2, "0")}-${String(dNum).padStart(2, "0")}`;
  };

  // Already YYYY-MM-DD or YYYY/MM/DD or ISO string (e.g. 2005-03-14T00:00:00.000Z)
  const isoMatch = trimmed.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})/);
  if (isoMatch) {
    const res = formatValid(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
    if (res) return res;
  }

  // DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY (with smart MM/DD/YYYY detection if 2nd part > 12)
  const dmyMatch = trimmed.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (dmyMatch) {
    const p1 = Number(dmyMatch[1]);
    const p2 = Number(dmyMatch[2]);
    const y = Number(dmyMatch[3]);
    if (p2 > 12 && p1 <= 12) {
      // MM/DD/YYYY
      const res = formatValid(y, p1, p2);
      if (res) return res;
    } else {
      // DD/MM/YYYY
      const res = formatValid(y, p2, p1);
      if (res) return res;
    }
  }

  // Fallback JS Date parser (e.g., "05-Nov-2004", "Nov 5, 2004")
  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    const res = formatValid(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate());
    if (res) return res;
  }
  return "";
}

function normalizeAppKey(val: any): string {
  return String(val ?? "").trim().toUpperCase();
}

function getAppIdentityKeys(rec: any): string[] {
  if (!rec || typeof rec !== "object") return [];
  const candidates = [rec.serialNo, rec.formNo, rec.id, rec.temporaryId, rec.tempId];
  const keys = new Set<string>();
  candidates.forEach((c) => {
    const n = normalizeAppKey(c);
    if (n && n !== "N/A" && n !== "-" && n !== "—") {
      keys.add(n);
    }
  });
  return Array.from(keys);
}

function deduplicateApplicationsList(list: any[]): any[] {
  if (!Array.isArray(list)) return [];
  const seenKeys = new Set<string>();
  const result: any[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const keys = getAppIdentityKeys(item);
    if (keys.length === 0) {
      result.push(item);
      continue;
    }
    const isDuplicate = keys.some((k) => seenKeys.has(k));
    if (!isDuplicate) {
      keys.forEach((k) => seenKeys.add(k));
      result.push(item);
    }
  }
  return result;
}

// যেকোনো আবেদন বা শিক্ষার্থী রেকর্ড থেকে সকল বাংলা/ইংরেজি ব্যক্তিগত বিবরণ ও জন্ম তারিখ (সকল অ্যালিয়াসসহ) বের করার ইউনিভার্সাল হেল্পার
function extractPersonalDetailsFromRecord(rec: any) {
  if (!rec || typeof rec !== "object") {
    return {
      nameBn: "",
      nameEn: "",
      fatherNameBn: "",
      fatherNameEn: "",
      motherNameBn: "",
      motherNameEn: "",
      phone: "",
      birthDate: "",
    };
  }
  const pickStr = (...vals: any[]): string => {
    for (const v of vals) {
      if (v !== undefined && v !== null) {
        const s = String(v).trim();
        if (s && s !== "N/A" && s !== "-" && s !== "—") return s;
      }
    }
    return "";
  };

  return {
    nameBn: pickStr(rec.nameBn, rec.studentNameBn, rec.nameBangla, rec.studentName, rec.name),
    nameEn: pickStr(
      rec.studentNameEn,
      rec.nameEn,
      rec.englishName,
      rec.nameEnglish,
      rec.student_name_en,
      rec.fullNameEn
    ).toUpperCase(),
    fatherNameBn: pickStr(rec.fatherNameBn, rec.fatherName, rec.father_name_bn, rec.fatherBn),
    fatherNameEn: pickStr(rec.fatherNameEn, rec.fatherEn, rec.father_name_en, rec.fatherEnglish),
    motherNameBn: pickStr(rec.motherNameBn, rec.motherName, rec.mother_name_bn, rec.motherBn),
    motherNameEn: pickStr(rec.motherNameEn, rec.motherEn, rec.mother_name_en, rec.motherEnglish),
    phone: pickStr(rec.phone, rec.mobile, rec.phoneNumber, rec.contact),
    birthDate: normalizeDateForInput(
      pickStr(rec.birthDate, rec.dob, rec.dateOfBirth, rec.date_of_birth, rec.birth_date)
    ),
  };
}

// বাংলাদেশের বিভাগ, জেলা ও উপজেলার ডায়নামিক ডাটা
export const BD_LOCATIONS: Record<string, Record<string, string[]>> = {
  "ঢাকা": {
    "কিশোরগঞ্জ": ["ভৈরব", "কিশোরগঞ্জ সদর", "বাজিতপুর", "কুলিয়ারচর", "নিকলী", "করিমগঞ্জ", "তাড়াইল", "হোসেনপুর", "পাকুন্দিয়া", "কটিয়াদী", "অষ্টগ্রাম", "ইটনা", "মিঠামইন"],
    "ঢাকা": ["ধানমন্ডি", "মিরপুর", "মোহাম্মদপুর", "গুলশান", "উত্তরা", "সাভার", "তেজগাঁও", "মতিঝিল", "পল্টন", "যাত্রাবাড়ী", "কেরানীগঞ্জ", "ধামরাই"],
    "গাজীপুর": ["গাজীপুর সদর", "কালিয়াকৈর", "শ্রীপুর", "কাপাসিয়া", "কালীগঞ্জ", "টঙ্গী"],
    "নারায়ণগঞ্জ": ["নারায়ণগঞ্জ সদর", "রূপগঞ্জ", "আড়াইহাজার", "সোনারগাঁও", "বন্দর"],
    "নরসিংদী": ["নরসিংদী সদর", "বেলাবো", "মনোহরদী", "পলাশ", "রায়পুরা", "শিবপুর"],
    "টাঙ্গাইল": ["টাঙ্গাইল সদর", "মির্জাপুর", "মধুপুর", "কালিহাতী", "ঘাটাইল", "সখিপুর", "ভূঞাপুর", "নাগরপুর"],
    "মানিকগঞ্জ": ["মানিকগঞ্জ সদর", "সিংগাইর", "সাটুরিয়া", "শিবালয়"],
    "মুন্সীগঞ্জ": ["মুন্সীগঞ্জ সদর", "টংগিবাড়ী", "শ্রীনগর", "সিরাজদিখান", "গজারিয়া"],
    "ফরিদপুর": ["ফরিদপুর সদর", "বোয়ালমারী", "ভাঙ্গা", "মধুখালী", "নগরকান্দা"],
    "মাদারীপুর": ["মাদারীপুর সদর", "শিবচর", "কালকিনি", "রাজৈর"],
    "শরীয়তপুর": ["শরীয়তপুর সদর", "জাজিরা", "নড়িয়া", "ভেদরগঞ্জ", "ডামুড্যা"],
    "গোপালগঞ্জ": ["গোপালগঞ্জ সদর", "কাটালীপাড়া", "টুঙ্গিপাড়া", "কাশিয়ানী", "মুকসুদপুর"],
    "রাজবাড়ী": ["রাজবাড়ী সদর", "পাংশা", "বালিয়াকান্দি", "গোয়ালন্দ"]
  },
  "চট্টগ্রাম": {
    "ব্রাহ্মণবাড়িয়া": ["ব্রাহ্মণবাড়িয়া সদর", "আশুগঞ্জ", "সরাইল", "কসবা", "নবীনগর", "নাসিরনগর", "বাঞ্ছারামপুর", "আখাউড়া", "বিজয়নগর"],
    "চট্টগ্রাম": ["কোতোয়ালী", "পাঁচলাইশ", "পটিয়া", "সীতাকুণ্ড", "হাটহাজারী", "চন্দনাইশ", "বোয়ালখালী", "রাউজান", "ফটিকছড়ি", "আনোয়ারা", "মিরসরাই", "সন্দ্বীপ"],
    "কুমিল্লা": ["কুমিল্লা সদর", "দাউদকান্দি", "চান্দিনা", "লাকসাম", "বরুড়া", "মুরাদনগর", "বুড়িচং", "চৌদ্দগ্রাম", "দেবিদ্বার", "হোমনা", "মনোহরগঞ্জ", "তিতাস"],
    "চাঁদপুর": ["চাঁদপুর সদর", "ফরিদগঞ্জ", "হাজীগঞ্জ", "মতলব উত্তর", "মতলব দক্ষিণ", "কচুয়া", "শাহরাস্তি"],
    "ফেনী": ["ফেনী সদর", "দাগনভূঞা", "সোনাগাজী", "ছাগলনাইয়া", "পরশুরাম", "ফুলগাজী"],
    "নোয়াখালী": ["নোয়াখালী সদর", "বেগমগঞ্জ", "সেনবাগ", "চাটখিল", "কোম্পানীগঞ্জ", "হাতিয়া", "সুবর্ণচর"],
    "লক্ষ্মীপুর": ["লক্ষ্মীপুর সদর", "রায়পুর", "রামগঞ্জ", "রামগতি", "কমলনগর"],
    "কক্সবাজার": ["কক্সবাজার সদর", "চকোরিয়া", "টেকনাফ", "উখিয়া", "মহেশখালী", "রামু", "পেকুয়া"],
    "রাঙ্গামাটি": ["রাঙ্গামাটি সদর", "কাপ্তাই", "বাঘাইছড়ি", "নানিয়ারচর", "কাউখালী"],
    "খাগড়াছড়ি": ["খাগড়াছড়ি সদর", "রামগড়", "দীঘিনালা", "মাটিরাঙ্গা"],
    "বান্দরবান": ["বান্দরবান সদর", "রুমা", "থানচি", "লামা", "আলীকদম"]
  },
  "সিলেট": {
    "সিলেট": ["সিলেট সদর", "বিয়ানীবাজার", "গোলাপগঞ্জ", "ফেঞ্চুগঞ্জ", "বালাগঞ্জ", "বিশ্বনাথ", "জৈন্তাপুর", "জকিগঞ্জ", "কানাইঘাট", "কোম্পানীগঞ্জ", "দক্ষিণ সুরমা"],
    "মৌলভীবাজার": ["মৌলভীবাজার সদর", "শ্রীমঙ্গল", "কুলাউড়া", "বড়লেখা", "কমলগঞ্জ", "রাজনগর", "জুড়ী"],
    "হবিগঞ্জ": ["হবিগঞ্জ সদর", "মাধবপুর", "চুনারুঘাট", "বাহুবল", "নবীগঞ্জ", "বানিয়াচং", "লাখাই"],
    "সুনামগঞ্জ": ["সুনামগঞ্জ সদর", "ছাতক", "জগন্নাথপুর", "তাহিরপুর", "দিরাই", "ধর্মপাশা", "দোয়ারাবাজার"]
  },
  "রাজশাহী": {
    "রাজশাহী": ["বোয়ালিয়া", "মতিহার", "রাজপাড়া", "শাহ মখদুম", "পবা", "গোদাগাড়ী", "বাঘা", "চারঘাট", "পুঠিয়া", "বাগমারা", "দুর্গাপুর"],
    "বগুড়া": ["বগুড়া সদর", "শেরপুর", "শিবগঞ্জ", "ধুনট", "গাবতলী", "কাহালু", "নন্দীগ্রাম", "সারিয়াকান্দি", "দুপচাঁচিয়া"],
    "পাবনা": ["পাবনা সদর", "ঈশ্বরদী", "সাঁথিয়া", "সুজানগর", "বেড়া", "চাটমোহর", "ফরিদপুর"],
    "সিরাজগঞ্জ": ["সিরাজগঞ্জ সদর", "শাহজাদপুর", "উল্লাপাড়া", "বেলকুচি", "তাড়াশ", "কামারখন্দ", "রায়গঞ্জ"],
    "নাটোর": ["নাটোর সদর", "সিংড়া", "বড়াইগ্রাম", "গুরুদাসপুর", "লালপুর", "বাগাতিপাড়া"],
    "নওগাঁ": ["নওগাঁ সদর", "মহাদেবপুর", "পত্নীতলা", "ধামইরহাট", "বদলগাছী", "নিয়ামতপুর"],
    "চাঁপাইনবাবগঞ্জ": ["চাঁপাইনবাবগঞ্জ সদর", "শিবগঞ্জ", "নাচোল", "গোমস্তাপুর", "ভোলাহাট"],
    "জয়পুরহাট": ["জয়পুরহাট সদর", "পাঁচবিবি", "কালাই", "ক্ষেতলাল", "আক্কেলপুর"]
  },
  "রংপুর": {
    "রংপুর": ["রংপুর সদর", "মিঠাপুকুর", "পীরগঞ্জ", "কাউনিয়া", "বদরগঞ্জ", "গঙ্গাচড়া", "তারাগঞ্জ"],
    "দিনাজপুর": ["দিনাজপুর সদর", "বীরগঞ্জ", "বিরামপুর", "পার্বতীপুর", "ফুলবাড়ী", "হাকিমপুর"],
    "গাইবান্ধা": ["গাইবান্ধা সদর", "গোবিন্দগঞ্জ", "পলাশবাড়ী", "সাদুল্যাপুর", "সুন্দরগঞ্জ"],
    "কুড়িগ্রাম": ["কুড়িগ্রাম সদর", "উলিপুর", "নাগেশ্বরী", "ভূরুঙ্গামারী", "চিলমারী"],
    "নীলফামারী": ["নীলফামারী সদর", "সৈয়দপুর", "ডোমার", "জলঢাকা", "কিশোরগঞ্জ"],
    "লালমনিরহাট": ["লালমনিরহাট সদর", "হাতীবান্ধা", "পাটগ্রাম", "কালীগঞ্জ"],
    "ঠাকুরগাঁও": ["ঠাকুরগাঁও সদর", "পীরগঞ্জ", "রানীশংকৈল", "বালিয়াডাঙ্গী"],
    "পঞ্চগড়": ["পঞ্চগড় সদর", "তেঁতুলিয়া", "বোদা", "দেবীগঞ্জ", "আটোয়ারী"]
  },
  "খুলনা": {
    "খুলনা": ["খুলনা সদর", "সোনাডাঙ্গা", "খালিশপুর", "দৌলতপুর", "ডুমুরিয়া", "বটিয়াঘাটা", "রূপসা", "তেরখাদা", "পাইকগাছা", "কয়রা"],
    "যশোর": ["যশোর সদর", "ঝিকরগাছা", "মনিরামপুর", "কেশবপুর", "শার্শা", "অভয়নগর", "বাঘারপাড়া", "চৌগাছা"],
    "কুষ্টিয়া": ["কুষ্টিয়া সদর", "কুমারখালী", "মিরপুর", "ভেড়ামারা", "দৌলতপুর", "খোকসা"],
    "ঝিনাইদহ": ["ঝিনাইদহ সদর", "কালীগঞ্জ", "মহেশপুর", "শৈলকুপা", "হরিণাকুণ্ডু"],
    "সাতক্ষীরা": ["সাতক্ষীরা সদর", "কলারোয়া", "তালা", "কালিগঞ্জ", "শ্যামনগর", "আশাশুনি"],
    "বাগেরহাট": ["বাগেরহাট সদর", "মোংলা", "ফকিরহাট", "রামপাল", "মোল্লাহাট", "শরণখোলা"],
    "চুয়াডাঙ্গা": ["চুয়াডাঙ্গা সদর", "আলমডাঙ্গা", "দামুড়হুদা", "জীবননগর"],
    "মেহেরপুর": ["মেহেরপুর সদর", "গাংনী", "মুজিবনগর"],
    "নড়াইল": ["নড়াইল সদর", "লোহাগড়া", "কালিয়া"],
    "মাগুরা": ["মাগুরা সদর", "শ্রীপুর", "মহম্মদপুর", "শালিখা"]
  },
  "বরিশাল": {
    "বরিশাল": ["বরিশাল সদর", "বাবুগঞ্জ", "উজিরপুর", "বাকেরগঞ্জ", "গৌরনদী", "মুলাদী", "মেহেন্দীগঞ্জ", "বানারীপাড়া"],
    "পটুয়াখালী": ["পটুয়াখালী সদর", "গলাচিপা", "বাউফল", "কলাপাড়া", "দশমিনা", "মির্জাগঞ্জ", "দুমকি"],
    "ভোলা": ["ভোলা সদর", "বোরহানউদ্দিন", "চরফ্যাশন", "দৌলতখান", "লালমোহন", "তজুমদ্দিন", "মনপুরা"],
    "পিরোজপুর": ["পিরোজপুর সদর", "ভান্ডারিয়া", "মঠবাড়িয়া", "স্বরূপকাঠি", "নাজিরপুর"],
    "বরগুনা": ["বরগুনা সদর", "আমতলী", "পাথরঘাটা", "বেতাগী", "বামনা"],
    "ঝালকাঠি": ["ঝালকাঠি সদর", "নলছিটি", "রাজাপুর", "কাঁঠালিয়া"]
  },
  "ময়মনসিংহ": {
    "ময়মনসিংহ": ["ময়মনসিংহ সদর", "মুক্তাগাছা", "ফুলবাড়িয়া", "ত্রিশাল", "ভালুকা", "গফরগাঁও", "ঈশ্বরগঞ্জ", "নান্দাইল", "হালুয়াঘাট", "ফুলপুর", "ধোবাউড়া", "তারাকান্দা"],
    "জামালপুর": ["জামালপুর সদর", "মেলান্দহ", "মাদারগঞ্জ", "ইসলামপুর", "সরিষাবাড়ী", "দেওয়ানগঞ্জ", "বকশীগঞ্জ"],
    "নেত্রকোণা": ["নেত্রকোণা সদর", "কেন্দুয়া", "পূর্বধলা", "দুর্গাপুর", "কলমাকান্দা", "বারহাট্টা", "মদন", "মোহনগঞ্জ", "আটপাড়া"],
    "শেরপুর": ["শেরপুর সদর", "নকলা", "নালিতাবাড়ী", "শ্রীবরদী", "ঝিনাইগাতী"]
  }
};

export const DEFAULT_COURSES = [
  "ডিপ্লোমা ইন ল্যাবরেটরী",
  "ডিপ্লোমা ইন ডেন্টাল",
  "ডিপ্লোমা ইন রেডিওলোজী এন্ড ইমেজিং",
  "ডিপ্লোমা ইন রেডিওথেরাপী",
  "ডিপ্লোমা ইন ফিজিওথেরাপী",
  "ডিপ্লোমা ইন ফার্মেসী",
  "অপারেশন থিয়েটার এ্যাসিস্টেন্ট (OTA)",
  "ইসসেন্টিভ কেয়ার এ্যাসিস্টেন্ট (ICA)",
  "বিএসসি ইন ল্যাবরেটরী",
  "বিএসসি ইন ডেন্টাল",
  "বিএসসি ইন রেডিওলোজী এন্ড ইমেজিং",
  "বিএসসি ইন ফিজিওথেরাপী",
  "বিএসসি ইন ফার্মেসী"
];

export interface AddressInfo {
  division: string;
  district: string;
  upazila: string;
  village: string;
  unionWard: string;
  postOffice: string;
}

export interface EducationRow {
  id: number;
  examName: string;
  institute: string;
  board: string;
  passYear: string;
  grade: string;
}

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

export const DEFAULT_FEE_SECTORS: FeeSector[] = [
  { id: 1, sectorName: "মাসিক বেতন", amount: "1500", note: "প্রতি মাসের নিয়মিত বেতন" },
  { id: 2, sectorName: "উন্নয়ন ফি", amount: "5000", note: "এককালীন প্রতিষ্ঠান উন্নয়ন" },
  { id: 3, sectorName: "প্র্যাক্টিকেল ফি", amount: "4000", note: "ল্যাব ও ব্যবহারিক সামগ্রী বাবদ" },
  { id: 4, sectorName: "ইন্টার্নি ফি", amount: "8000", note: "হাসপাতাল ক্লিনিক্যাল প্র্যাকটিস" }
];

export interface AdmissionStudentData {
  id: number;
  formSerialNo: string; // ADM-2026-XXXX (strictly unique, non-editable once created)
  studentId: string; // STU-2026-XXXX (Permanent Student ID)
  admissionDate: string;
  batchNo: string;
  sessionYear: string;
  course: string;
  semester: string;
  currentInstituteName?: string;
  studyingInstitute?: string;
  nameBn: string;
  nameEn: string;
  fatherNameBn: string;
  fatherNameEn: string;
  motherNameBn: string;
  motherNameEn: string;
  phone: string;
  birthDate?: string;
  studentPhoto?: string; // পাসপোর্ট সাইজ ছবি (Base64)
  photo?: string; // ব্যাকওয়ার্ড কম্প্যাটিবিলিটির জন্য
  instituteExtraFields?: ExtraField[];
  personalExtraFields?: ExtraField[];
  presentAddress: AddressInfo;
  permanentAddress: AddressInfo;
  educationList: EducationRow[];
  feeDurationYears?: number;
  feeSectors?: FeeSector[];
  totalContractFee?: number;
  applicationFormNo?: string;
  createdAt?: string;
}

export interface AdmissionApplicationData {
  id: number | string;
  formNo: string; // APP-2026-XXXX (Sequential, strictly non-duplicate, locked read-only)
  temporaryId?: string; // TMP-2026-DL-01 (Auto-generated Temporary Student ID)
  tempId?: string; // Alias for backward compatibility
  studentId?: string; // Alias for cross-module compatibility
  purchaseDate: string; // ফরম ক্রয়ের তারিখ
  course: string; // কাঙ্ক্ষিত কোর্স
  currentInstituteName?: string;
  studyingInstitute?: string;
  sessionYear: string; // শিক্ষাবর্ষ
  nameBn: string; // প্রার্থীর নাম (বাংলায়)
  nameEn: string; // Applicant Name (English)
  fatherNameBn: string;
  fatherNameEn: string;
  motherNameBn: string;
  motherNameEn: string;
  phone: string;
  birthDate?: string;
  studentPhoto?: string; // পাসপোর্ট সাইজ ছবি (Base64)
  instituteExtraFields?: ExtraField[];
  personalExtraFields?: ExtraField[];
  presentAddress: AddressInfo;
  permanentAddress: AddressInfo;
  educationList: EducationRow[];
  status: "applied" | "verified" | "admitted";
  createdAt: string;
}

// অটো ইউনিক আবেদন ফরম নম্বর জেনারেটর (APP-2026-XXXX)
export const getNextAppFormNo = (apps?: AdmissionApplicationData[], currentFormNo?: string) => {
  let max = 0;
  const listToCheck: any[] = [];
  if (Array.isArray(apps)) listToCheck.push(...apps);
  const memApps = loadPermanentData<any[]>(PERMANENT_KEYS.APPS, []);
  if (Array.isArray(memApps)) listToCheck.push(...memApps);
  try {
    const raw =
      localStorage.getItem("BIMDT_SECURE_APPLICATIONS_FINAL_V1") ||
      localStorage.getItem("BIMDT_PERMANENT_APPLICATIONS_V3") ||
      localStorage.getItem("bimdt_applications_database_v2") ||
      localStorage.getItem("bimdt_applications_database") ||
      localStorage.getItem("bimdt_student_applications");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) listToCheck.push(...parsed);
    }
  } catch {}

  listToCheck.forEach((a) => {
    const match = String(a?.formNo || a?.serialNo || a?.id || "").match(/APP-\d{4}-(\d+)/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > max) max = num;
    }
  });

  if (currentFormNo) {
    const match = currentFormNo.match(/APP-\d{4}-(\d+)/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > max) max = num;
    }
  }
  return `APP-2026-${String(max + 1).padStart(4, "0")}`;
};

// অটো ইউনিক ভর্তি ফরম সিরিয়াল নম্বর জেনারেটর (ADM-2026-XXXX)
export const getNextAdmFormNo = (students?: AdmissionStudentData[], currentSerial?: string) => {
  let max = 0;
  const listToCheck: any[] = [];
  if (Array.isArray(students)) listToCheck.push(...students);
  const memAdms = loadPermanentData<any[]>(PERMANENT_KEYS.ADMS, []);
  if (Array.isArray(memAdms)) listToCheck.push(...memAdms);
  try {
    const raw =
      localStorage.getItem("BIMDT_SECURE_ADMISSIONS_FINAL_V1") ||
      localStorage.getItem("BIMDT_PERMANENT_ADMISSIONS_V3") ||
      localStorage.getItem("bimdt_student_profiles_v2") ||
      localStorage.getItem("bimdt_student_profiles") ||
      localStorage.getItem("bimdt_students_database") ||
      localStorage.getItem("bimdt_complete_admission_db");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) listToCheck.push(...parsed);
    }
  } catch {}

  listToCheck.forEach((s) => {
    const match = String(s?.formSerialNo || s?.formNo || "").match(/ADM-\d{4}-(\d+)/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > max) max = num;
    }
  });

  if (currentSerial) {
    const match = currentSerial.match(/ADM-\d{4}-(\d+)/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > max) max = num;
    }
  }
  return `ADM-2026-${String(max + 1).padStart(4, "0")}`;
};

// ডায়নামিক কোর্স টু প্রিফিক্স ম্যাপিং লজিক (Capture 65_2 & Capture 67)
export const getCourseIdPrefix = (courseName: string): string => {
  if (!courseName) return "DL";
  const trimmed = courseName.trim();
  const upper = trimmed.toUpperCase();

  // ১. বিএসসি কোর্সসমূহ (বিএসসি / বি.এস.সি / BSc)
  if (trimmed.includes("বিএসসি") || trimmed.includes("বি.এস.সি") || upper.includes("BSC") || upper.includes("B.SC")) {
    if (trimmed.includes("ল্যাবরেটর") || trimmed.includes("ল্যাব") || upper.includes("LAB")) return "BL";
    if (trimmed.includes("ডেন্টাল") || upper.includes("DENTAL")) return "BD";
    if (trimmed.includes("ফিজিওথেরাপ") || trimmed.includes("ফিজিও") || upper.includes("PHYSIO")) return "BPHY";
    if (trimmed.includes("ফার্মেস") || trimmed.includes("ফার্মাস") || trimmed.includes("ফার্মা") || upper.includes("PHARM")) return "BPH";
    if (trimmed.includes("রেডিওলোজ") || trimmed.includes("রেডিওলজ") || trimmed.includes("ইমেজিং") || upper.includes("RAD")) return "BRAD";
    return "BSC";
  }

  // ২. ডিপ্লোমা কোর্সসমূহ
  if (trimmed.includes("ডিপ্লোমা") || upper.includes("DIPLOMA")) {
    if (trimmed.includes("ডেন্টাল হাইজিন") || upper.includes("HYGIENE")) return "DH";
    if (trimmed.includes("ল্যাবরেটর") || trimmed.includes("ল্যাব") || upper.includes("LAB")) return "DL";
    if (trimmed.includes("ডেন্টাল") || upper.includes("DENTAL")) return "DD";
    if (trimmed.includes("ফিজিওথেরাপ") || trimmed.includes("ফিজিও") || upper.includes("PHYSIO")) return "DPHY";
    if (trimmed.includes("ফার্মেস") || trimmed.includes("ফার্মাস") || trimmed.includes("ফার্মা") || upper.includes("PHARM")) return "DPH";
    if (trimmed.includes("রেডিওথেরাপ")) return "DRT";
    if (trimmed.includes("রেডিওলোজ") || trimmed.includes("রেডিওলজ") || trimmed.includes("ইমেজিং") || upper.includes("RAD")) return "DRAD";
    if (upper.includes("OTA") || trimmed.includes("ওটিএ") || trimmed.includes("অপারেশন থিয়েটার")) return "OTA";
    if (upper.includes("ICA") || trimmed.includes("আইসিএ") || trimmed.includes("ইসসেন্টিভ কেয়ার")) return "ICA";
    if (trimmed.includes("স্যানিটারি") || upper.includes("SANITARY")) return "SAN";
    if (trimmed.includes("অপথ্যালমিক") || upper.includes("OPHTHAL")) return "OPH";
    if (trimmed.includes("ডায়ালাইসিস") || trimmed.includes("ডায়ালাইসিস") || upper.includes("DIALYSIS")) return "DIAL";
    if (trimmed.includes("ইসিজি") || upper.includes("ECG")) return "ECG";
    return "DL";
  }

  // ৩. অন্যান্য নির্দিষ্ট কোর্স ও ফলব্যাক
  if (trimmed.includes("ল্যাবরেটর") || trimmed.includes("ল্যাব")) return "DL";
  if (trimmed.includes("ডেন্টাল")) return "DD";
  if (trimmed.includes("ফিজিওথেরাপ")) return "DPHY";
  if (trimmed.includes("ফার্মেস") || trimmed.includes("ফার্মাস")) return "DPH";
  if (upper.includes("OTA") || trimmed.includes("ওটিএ") || trimmed.includes("অপারেশন থিয়েটার")) return "OTA";
  if (upper.includes("ICA") || trimmed.includes("আইসিএ") || trimmed.includes("ইসসেন্টিভ কেয়ার")) return "ICA";
  if (trimmed.includes("ম্যাটস") || upper.includes("MATS")) return "MATS";

  return "DL";
};

const extractYearFromDate = (dateOrYear?: string): string => {
  if (dateOrYear && typeof dateOrYear === "string") {
    const trimmed = dateOrYear.trim();
    if (trimmed.length === 4 && !isNaN(Number(trimmed))) {
      return trimmed;
    }
    const parts = trimmed.split("-");
    if (parts[0] && parts[0].length === 4 && !isNaN(Number(parts[0]))) {
      return parts[0];
    }
  }
  return "2026";
};

// কোর্স ও শিক্ষাবর্ষ ভিত্তিক স্থায়ী শিক্ষার্থী আইডি (Capture 65_2 & Capture 67)
// ফরম্যাট: [YEAR]-[COURSE_PREFIX]-[SERIAL] (যেমন: 2026-DL-01, 2026-DD-01, 2026-DPHY-01, 2026-BL-01, 2026-BD-01, 2026-BPHY-01)
export const generateSmartStudentId = (
  course: string = "ডিপ্লোমা ইন ল্যাবরেটরী",
  dateOrYear?: string,
  students?: AdmissionStudentData[]
): string => {
  const year = extractYearFromDate(dateOrYear);
  const prefix = getCourseIdPrefix(course);
  const targetPrefix = `${year}-${prefix}-`.toUpperCase();

  let maxSerial = 0;
  const recordsToCheck: any[] = [];

  const memAdms = loadPermanentData<any[]>(PERMANENT_KEYS.ADMS, []);
  if (Array.isArray(memAdms)) recordsToCheck.push(...memAdms);

  try {
    const rawProfiles =
      localStorage.getItem("BIMDT_SECURE_ADMISSIONS_FINAL_V1") ||
      localStorage.getItem("BIMDT_PERMANENT_ADMISSIONS_V3") ||
      localStorage.getItem("bimdt_student_profiles_v2") ||
      localStorage.getItem("bimdt_student_profiles");
    if (rawProfiles) {
      const parsed = JSON.parse(rawProfiles);
      if (Array.isArray(parsed)) recordsToCheck.push(...parsed);
    }
  } catch (e) {
    console.error("Error reading bimdt_student_profiles:", e);
  }

  try {
    const rawDb = localStorage.getItem("bimdt_students_database") || localStorage.getItem("bimdt_student_records");
    if (rawDb) {
      const parsed = JSON.parse(rawDb);
      if (Array.isArray(parsed)) recordsToCheck.push(...parsed);
    }
  } catch {}

  if (Array.isArray(students)) {
    recordsToCheck.push(...students);
  }

  recordsToCheck.forEach((item) => {
    if (!item) return;
    const sId = String(item.studentId || item.student_id || item.id || "").trim().toUpperCase();

    if (sId.startsWith(targetPrefix)) {
      const suffix = sId.substring(targetPrefix.length);
      const parsedNum = parseInt(suffix, 10);
      if (!isNaN(parsedNum) && parsedNum > maxSerial) {
        maxSerial = parsedNum;
      }
    }
  });

  const nextSerial = maxSerial + 1;
  return `${year}-${prefix}-${String(nextSerial).padStart(2, "0")}`;
};

// কোর্স ও শিক্ষাবর্ষ ভিত্তিক অস্থায়ী আইডি নং জেনারেটর (Capture 67 - Application Form Mode)
// ফরম্যাট: TMP-[YEAR]-[COURSE_PREFIX]-[SERIAL] (যেমন: TMP-2026-DL-01, TMP-2026-DD-01, TMP-2026-DPHY-01)
export const generateSmartTemporaryId = (
  course: string = "ডিপ্লোমা ইন ল্যাবরেটরী",
  dateOrYear?: string,
  apps?: AdmissionApplicationData[]
): string => {
  const year = extractYearFromDate(dateOrYear);
  const prefix = getCourseIdPrefix(course);
  const targetPrefix = `TMP-${year}-${prefix}-`.toUpperCase();

  let maxSerial = 0;
  const recordsToCheck: any[] = [];

  const memApps = loadPermanentData<any[]>(PERMANENT_KEYS.APPS, []);
  if (Array.isArray(memApps)) recordsToCheck.push(...memApps);

  try {
    const rawApps =
      localStorage.getItem("BIMDT_SECURE_APPLICATIONS_FINAL_V1") ||
      localStorage.getItem("BIMDT_PERMANENT_APPLICATIONS_V3") ||
      localStorage.getItem("bimdt_applications_database_v2") ||
      localStorage.getItem("bimdt_applications_database") ||
      localStorage.getItem("bimdt_student_applications");
    if (rawApps) {
      const parsed = JSON.parse(rawApps);
      if (Array.isArray(parsed)) recordsToCheck.push(...parsed);
    }
  } catch (e) {
    console.error("Error reading applications for temporary ID:", e);
  }

  if (Array.isArray(apps)) {
    recordsToCheck.push(...apps);
  }

  recordsToCheck.forEach((item) => {
    if (!item) return;
    const candidates = [item.temporaryId, item.tempId, item.studentId, item.id];
    for (const rawId of candidates) {
      const tId = String(rawId || "").trim().toUpperCase();
      if (tId.startsWith(targetPrefix)) {
        const suffix = tId.substring(targetPrefix.length);
        const parsedNum = parseInt(suffix, 10);
        if (!isNaN(parsedNum) && parsedNum > maxSerial) {
          maxSerial = parsedNum;
        }
      }
    }
  });

  const nextSerial = maxSerial + 1;
  return `TMP-${year}-${prefix}-${String(nextSerial).padStart(2, "0")}`;
};

// পূর্বের কোড কম্প্যাটিবিলিটির জন্য getNextStudentId বহাল রাখা হলো
export const getNextStudentId = (
  students?: AdmissionStudentData[],
  currentStudentId?: string,
  course?: string,
  admissionDate?: string
) => {
  return generateSmartStudentId(course || "ডিপ্লোমা ইন ল্যাবরেটরী", admissionDate || "2026-09-21", students);
};

export interface CompleteAdmissionSystemProps {
  initialSubTab?: "forms" | "database" | "testimonial" | "settings";
}

export default function CompleteAdmissionSystem({ initialSubTab = "forms" }: CompleteAdmissionSystemProps = {}) {
  const {
    setCurrentView,
    admissions: liftedAdmissions,
    setAdmissions: setLiftedAdmissions,
    applications: liftedApplications,
    setApplications: setLiftedApplications
  } = useApp();

  // ৪টি সক্রিয় সাব-ট্যাব: "forms" (ভর্তি ও আবেদন ফরম), "database" (শিক্ষার্থী ও আবেদন ডাটাবেজ), "testimonial" (প্রশংসাপত্র পোর্টাল), "settings" (প্রতিষ্ঠান সেটিংস)
  const [portalSubTab, setPortalSubTab] = useState<"forms" | "database" | "testimonial" | "settings">(() => {
    return initialSubTab || "forms";
  });

  useEffect(() => {
    if (initialSubTab) {
      setPortalSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  // ডুয়াল ফর্ম সিলেক্টর মোড: "admission" (নতুন শিক্ষার্থীর ভর্তির ফরম) বা "application" (নতুন শিক্ষার্থীর আবেদন ফরম)
  const [formMode, setFormMode] = useState<"admission" | "application">("admission");
  const [admFormNo, setAdmFormNo] = useState("");
  const [appFormNo, setAppFormNo] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("2026-09-29");
  const [activeDbTab, setActiveDbTab] = useState<"students" | "applications">("students");
  const [filterStudentId, setFilterStudentId] = useState("");
  const [filterAppSearch, setFilterAppSearch] = useState("");
  const [highlightedStudentId, setHighlightedStudentId] = useState<string | null>(null);
  const [useIndexedDbPortal, setUseIndexedDbPortal] = useState(false);

  // প্রতিষ্ঠান সেটিংস ও লোগো (erp_institution_info সিঙ্কসহ)
  const [institutionInfo, setInstitutionInfo] = useState<InstitutionInfo>(() => {
    try {
      const saved = localStorage.getItem("erp_institution_info");
      if (saved) {
        return { ...DEFAULT_INSTITUTION_INFO, ...JSON.parse(saved) };
      }
    } catch {
      // fallback
    }
    return DEFAULT_INSTITUTION_INFO;
  });

  useEffect(() => {
    const handleInstUpdate = (e: any) => {
      if (e.detail) {
        setInstitutionInfo(e.detail);
      } else {
        try {
          const saved = localStorage.getItem("erp_institution_info");
          if (saved) {
            setInstitutionInfo(JSON.parse(saved));
          }
        } catch {}
      }
    };
    window.addEventListener("erp_institution_info_updated", handleInstUpdate);
    window.addEventListener("storage", handleInstUpdate);
    return () => {
      window.removeEventListener("erp_institution_info_updated", handleInstUpdate);
      window.removeEventListener("storage", handleInstUpdate);
    };
  }, []);

  // ৩. প্রশংসাপত্র পোর্টাল স্টেটসমূহ (Image 3 অনুযায়ী)
  const DEFAULT_TESTIMONIAL_TEMPLATE = `এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, {নাম}, পিতা: {পিতার_নাম}, মাতা: {মাতার_নাম}, জন্ম তারিখ: {জন্ম_তারিখ}, গ্রাম: {গ্রাম}, ডাকঘর: {ডাকঘর}, উপজেলা: {উপজেলা}, জেলা: {জেলা}। সে এই প্রতিষ্ঠানের {কোর্স} কোর্সের {ব্যাচ} ব্যাচের এবং শিক্ষাবর্ষ {সেশন}-এর একজন নিয়মিত ও সফল শিক্ষার্থী ছিল। তার প্রাতিষ্ঠানিক আইডি নম্বর: {আইডি}।

অধ্যয়নকালে সে প্রতিষ্ঠানের যাবতীয় একাডেমিক কার্যক্রমে অত্যন্ত সক্রিয় ও নিষ্ঠার সাথে অংশগ্রহণ করেছে এবং প্রতিষ্ঠানের সকল নিয়ম-শৃঙ্খলা যথাযথভাবে পালন করেছে। তার নৈতিক চরিত্র প্রশংসনীয় এবং স্বভাব সন্তোষজনক ছিল। প্রতিষ্ঠানের কোনো আইনবিরোধী বা শৃঙ্খলাপরিপন্থী কার্যকলাপে তার সম্পৃক্ততা ছিল না।

আমরা তার জীবনের সার্বিক মঙ্গল, সুস্বাস্থ্য, উজ্জ্বল ভবিষ্যৎ এবং পেশাগত জীবনের উত্তরোত্তর সাফল্য কামনা করি।`;

  const [customTestimonialText, setCustomTestimonialText] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("bimdt_testimonial_template");
      return saved || DEFAULT_TESTIMONIAL_TEMPLATE;
    } catch {
      return DEFAULT_TESTIMONIAL_TEMPLATE;
    }
  });

  const [testimonialMemoNo, setTestimonialMemoNo] = useState("প্র/২০২৬/১১৮");
  const [testimonialIssueDate, setTestimonialIssueDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [selectedTestimonialStudentId, setSelectedTestimonialStudentId] = useState<string>("");
  const [testimonialPaperSize, setTestimonialPaperSize] = useState<"a4" | "letter">("a4");
  const [testimonialOrientation, setTestimonialOrientation] = useState<"portrait" | "landscape">("portrait");
  const [testimonialMargin, setTestimonialMargin] = useState<"normal" | "narrow" | "wide">("normal");
  const testimonialTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [courseList, setCourseList] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("bimdt_admin_courses");
      return saved ? JSON.parse(saved) : DEFAULT_COURSES;
    } catch {
      return DEFAULT_COURSES;
    }
  });

  const [selectedCourse, setSelectedCourse] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("bimdt_admin_courses");
      const list = saved ? JSON.parse(saved) : DEFAULT_COURSES;
      return list[0] || DEFAULT_COURSES[0];
    } catch {
      return DEFAULT_COURSES[0];
    }
  });

  const [showCourseModal, setShowCourseModal] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  // Capture 69: আবেদন ফরম থেকে তথ্য অনুসন্ধান ও ১-ক্লিক অটো-পূরণ স্টেট
  const [appAutoFillQuery, setAppAutoFillQuery] = useState("");
  const [isAppAutoFillOpen, setIsAppAutoFillOpen] = useState(false);
  const [autoFilledFromApp, setAutoFilledFromApp] = useState<{
    formNo: string;
    tempId: string;
    nameBn: string;
  } | null>(null);
  const appAutoFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (appAutoFillRef.current && !appAutoFillRef.current.contains(event.target as Node)) {
        setIsAppAutoFillOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem("bimdt_admin_courses", JSON.stringify(courseList));
    } catch (e) {
      console.error(e);
    }
  }, [courseList]);

  // ১. ইনস্টিটিউট ও ব্যক্তিগত তথ্য
  const [admissionDate, setAdmissionDate] = useState("2026-09-21");
  const [studentId, setStudentId] = useState(() => {
    return generateSmartStudentId(DEFAULT_COURSES[0], "2026-09-21");
  });
  const [tempStudentId, setTempStudentId] = useState(() => {
    return generateSmartTemporaryId(DEFAULT_COURSES[0], new Date().toISOString().split("T")[0]);
  });
  const [batchNo, setBatchNo] = useState("১৬তম");
  const [sessionYear, setSessionYear] = useState("২০২৫-২০২৬");
  const [semester, setSemester] = useState("১ম সেমিস্টার");
  const [currentInstituteName, setCurrentInstituteName] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [fatherNameBn, setFatherNameBn] = useState("");
  const [fatherNameEn, setFatherNameEn] = useState("");
  const [motherNameBn, setMotherNameBn] = useState("");
  const [motherNameEn, setMotherNameEn] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [studentPhoto, setStudentPhoto] = useState(""); // পাসপোর্ট সাইজ ছবি (Base64)
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const nameBnInputRef = useRef<HTMLInputElement | null>(null);

  // পাসপোর্ট সাইজ ছবি আপলোড ও কনভার্সন হ্যান্ডলার (FileReader readAsDataURL -> Base64)
  const handlePhotoUpload = (file: File) => {
    // ফাইল সাইজ ভ্যালিডেশন (সর্বোচ্চ 2 MB)
    if (file.size > 2 * 1024 * 1024) {
      alert("ছবির সাইজ অতিরিক্ত বড়! অনুগ্রহ করে ২ মেগাবাইট (2MB)-এর কম সাইজের ছবি আপলোড করুন।");
      return;
    }

    // ইমেজ টাইপ ভ্যালিডেশন
    const validExtensions = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!file.type.startsWith("image/") && !validExtensions.includes(file.type.toLowerCase())) {
      alert("অনুগ্রহ করে একটি সঠিক ছবি (JPG, PNG, WebP) নির্বাচন করুন।");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      if (base64) {
        setStudentPhoto(base64);
        triggerToast("পাসপোর্ট সাইজ ছবি সফলভাবে আপলোড হয়েছে!");
      }
    };
    reader.onerror = () => {
      alert("ছবি রিড করতে সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।");
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handlePhotoUpload(file);
    }
  };

  const handlePhotoDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handlePhotoUpload(file);
    }
  };

  const handlePhotoDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingPhoto(true);
  };

  const handlePhotoDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
  };

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStudentPhoto("");
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
    triggerToast("ছবি সফলভাবে অপসারিত হয়েছে!");
  };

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

  // ২. ঠিকানার বিবরণ (১ নং ছবি অনুযায়ী)
  const [presentAddress, setPresentAddress] = useState<AddressInfo>({
    division: "ঢাকা",
    district: "কিশোরগঞ্জ",
    upazila: "ভৈরব",
    village: "লক্ষ্মীপুর",
    unionWard: "ওয়ার্ড ৩",
    postOffice: "ভৈরব ২৩৫০"
  });

  const [permanentAddress, setPermanentAddress] = useState<AddressInfo>({
    division: "ঢাকা",
    district: "কিশোরগঞ্জ",
    upazila: "ভৈরব",
    village: "লক্ষ্মীপুর",
    unionWard: "ওয়ার্ড ৩",
    postOffice: "ভৈরব ২৩৫০"
  });

  // বর্তমান ঠিকানার অনুরূপ কপি করার ফাংশন
  const handleCopyPresentAddress = () => {
    setPermanentAddress({ ...presentAddress });
    triggerToast("বর্তমান ঠিকানা হুবহু স্থায়ী ঠিকানায় কপি করা হয়েছে!");
  };

  // ৩. শিক্ষাগত যোগ্যতা (১ নং ছবি অনুযায়ী ডায়নামিক টেবিল)
  const [educationList, setEducationList] = useState<EducationRow[]>([
    { id: 1, examName: "এসএসসি / দাখিল", institute: "ভৈরব পাইলট হাই স্কুল", board: "ঢাকা", passYear: "2024", grade: "৫.০০" }
  ]);

  const handleAddEducationRow = () => {
    setEducationList([
      ...educationList,
      { id: Date.now(), examName: "এইচএসসি / সমমান", institute: "", board: "ঢাকা", passYear: "2026", grade: "" }
    ]);
    triggerToast("শিক্ষাগত যোগ্যতায় নতুন একটি সারি যোগ করা হয়েছে!");
  };

  const handleRemoveEducationRow = (id: number) => {
    if (educationList.length === 1) {
      alert("কমপক্ষে একটি শিক্ষাগত যোগ্যতা থাকতে হবে!");
      return;
    }
    setEducationList(educationList.filter((row) => row.id !== id));
    triggerToast("সারিটি সফলভাবে মুছে ফেলা হয়েছে!");
  };

  const handleEducationChange = (id: number, field: keyof EducationRow, value: string) => {
    setEducationList(educationList.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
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

  // ৪. শিক্ষার্থী তালিকা ও এডিট স্টেট
  const [isEditing, setIsEditing] = useState(false);
  const [editingDbId, setEditingDbId] = useState<number | null>(null);
  const [editingApplicationSerial, setEditingApplicationSerial] = useState<string | null>(null);
  const [editingApplicationTempId, setEditingApplicationTempId] = useState<string | null>(null);

  // কেন্দ্রীয় শিক্ষার্থী ডাটাবেজ (লিস্ট স্টেট সরাসরি AppContext ও Global Persistence-এ লিফটেড)
  const studentList = liftedAdmissions as AdmissionStudentData[];
  const setStudentList = setLiftedAdmissions as React.Dispatch<React.SetStateAction<AdmissionStudentData[]>>;

  // আবেদন ডিলিট নিশ্চিতকরণ মডেল স্টেট (ক্যাপচার ২৩_৫)
  const [applicationToDelete, setApplicationToDelete] = useState<AdmissionApplicationData | null>(null);

  // শিক্ষার্থী ডিলিট নিশ্চিতকরণ মডেল স্টেট
  const [studentToDelete, setStudentToDelete] = useState<AdmissionStudentData | null>(null);

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল স্টেট (Capture 27_4)
  const [isTrashOpen, setIsTrashOpen] = useState<boolean>(false);

  // আবেদন ডাটাবেজ (লিস্ট স্টেট সরাসরি AppContext ও Global Persistence-এ লিফটেড — সিঙ্গেল সোর্স অব ট্রুথ)
  const applicationList = liftedApplications as AdmissionApplicationData[];
  const setApplicationList = setLiftedApplications as React.Dispatch<React.SetStateAction<AdmissionApplicationData[]>>;

  // প্রশংসাপত্রের জন্য নির্বাচিত শিক্ষার্থী
  const selectedTestimonialStudent = useMemo(() => {
    if (selectedTestimonialStudentId) {
      const found = studentList.find(s => s.studentId === selectedTestimonialStudentId);
      if (found) return found;
    }
    return studentList[0] || null;
  }, [studentList, selectedTestimonialStudentId]);

  // প্রশংসাপত্রের ডাইনামিক রিপ্লেসার ফাংশন
  const generateDynamicTestimonial = (template: string, stu: AdmissionStudentData | null) => {
    if (!stu) {
      return template
        .replace(/{নাম}/g, "তানভীর আহমেদ")
        .replace(/{ইংরেজি_নাম}/g, "Tanvir Ahmed")
        .replace(/{পিতার_নাম}/g, "আব্দুর রশিদ")
        .replace(/{মাতার_নাম}/g, "ফাতেমা বেগম")
        .replace(/{জন্ম_তারিখ}/g, "১৫/০৩/২০০৫")
        .replace(/{আইডি}/g, "STU-2026-8943")
        .replace(/{কোর্স}/g, "ডিপ্লোমা ইন ল্যাবরেটরী")
        .replace(/{ব্যাচ}/g, "১৬তম")
        .replace(/{সেশন}/g, "২০২৫-২০২৬")
        .replace(/{গ্রাম}/g, "লক্ষ্মীপুর")
        .replace(/{ডাকঘর}/g, "ভৈরব ২৩৫০")
        .replace(/{উপজেলা}/g, "ভৈরব")
        .replace(/{জেলা}/g, "কিশোরগঞ্জ")
        .replace(/{মোবাইল}/g, "০১৭XXXXXXXX");
    }

    return template
      .replace(/{নাম}/g, stu.nameBn || "---")
      .replace(/{ইংরেজি_নাম}/g, stu.nameEn || "---")
      .replace(/{পিতার_নাম}/g, stu.fatherNameBn || "---")
      .replace(/{মাতার_নাম}/g, stu.motherNameBn || "---")
      .replace(/{জন্ম_তারিখ}/g, stu.birthDate || "রেকর্ডভুক্ত নয়")
      .replace(/{আইডি}/g, stu.studentId || "---")
      .replace(/{কোর্স}/g, stu.course || "---")
      .replace(/{ব্যাচ}/g, stu.batchNo || "---")
      .replace(/{সেশন}/g, stu.sessionYear || "---")
      .replace(/{গ্রাম}/g, stu.permanentAddress?.village || "---")
      .replace(/{ডাকঘর}/g, stu.permanentAddress?.postOffice || "---")
      .replace(/{উপজেলা}/g, stu.permanentAddress?.upazila || "---")
      .replace(/{জেলা}/g, stu.permanentAddress?.district || "---")
      .replace(/{মোবাইল}/g, stu.phone || "---");
  };

  // কার্সর পজিশনে ট্যাগ ইনসার্ট
  const handleInsertTag = (tag: string) => {
    const textarea = testimonialTextareaRef.current;
    if (!textarea) {
      setCustomTestimonialText(prev => prev + " " + tag);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = customTestimonialText.substring(0, start);
    const after = customTestimonialText.substring(end);
    const newText = before + tag + after;
    setCustomTestimonialText(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + tag.length, start + tag.length);
    }, 0);
  };

  // প্রশংসাপত্র প্রিন্ট উইন্ডো ফাংশন
  const handlePrintTestimonial = () => {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজার সেটিংস থেকে পপ-আপ অনুমোদন করুন।");
      return;
    }

    const student = selectedTestimonialStudent;
    const photoUrl = student?.studentPhoto || student?.photo || "";
    const dynamicBody = generateDynamicTestimonial(customTestimonialText, student);
    const marginSize = testimonialMargin === "narrow" ? "8mm" : testimonialMargin === "wide" ? "25mm" : "15mm";

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <title>প্রশংসাপত্র - ${student?.nameBn || "Testimonial"}</title>
        <meta charset="utf-8" />
        <style>
          @page {
            size: ${testimonialPaperSize.toUpperCase()} ${testimonialOrientation};
            margin: ${marginSize};
          }
          * { box-sizing: border-box; }
          body {
            font-family: 'SolaimanLipi', 'Kalpurush', 'Nikosh', 'Hind Siliguri', 'Times New Roman', serif;
            margin: 0;
            padding: 20px;
            background: #fff;
            color: #0f172a;
            line-height: 1.8;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .outer-frame {
            border: 4px double #1e293b;
            border-radius: 12px;
            padding: 30px 38px;
            min-height: 94vh;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            position: relative;
            background: #ffffff;
          }
          .watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            opacity: 0.05;
            width: 320px;
            height: 320px;
            pointer-events: none;
            z-index: 0;
          }
          .header-section {
            position: relative;
            z-index: 1;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 12px;
            margin-bottom: 16px;
          }
          .header-logo {
            width: 80px;
            height: 80px;
            object-fit: contain;
          }
          .header-text {
            flex: 1;
            text-align: center;
            padding: 0 16px;
          }
          .header-text h1 {
            font-size: 19pt;
            font-weight: bold;
            color: #1e3a8a;
            margin: 0 0 2px 0;
          }
          .header-text h2 {
            font-size: 10.5pt;
            font-weight: 700;
            color: #0f172a;
            letter-spacing: 0.5px;
            margin: 0 0 4px 0;
          }
          .header-text p {
            font-size: 8.5pt;
            color: #475569;
            margin: 0;
          }
          .student-photo-box {
            width: 95px;
            height: 120px;
            border: 1.5px solid #64748b;
            border-radius: 4px;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f8fafc;
          }
          .student-photo-box img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          .student-photo-box .placeholder {
            font-size: 8pt;
            color: #94a3b8;
            text-align: center;
            padding: 4px;
          }
          .title-badge-container {
            text-align: center;
            margin: 14px 0 16px 0;
          }
          .title-badge {
            display: inline-block;
            border: 2px solid #1e3a8a;
            background: #f8fafc;
            color: #1e3a8a;
            font-size: 15pt;
            font-weight: bold;
            padding: 4px 30px;
            border-radius: 6px;
            letter-spacing: 2px;
            text-transform: uppercase;
          }
          .memo-date-row {
            display: flex;
            justify-content: space-between;
            font-size: 10pt;
            font-family: system-ui, sans-serif;
            color: #334155;
            border-bottom: 1px dashed #cbd5e1;
            padding-bottom: 6px;
            margin-bottom: 22px;
          }
          .memo-date-row strong {
            color: #0f172a;
          }
          .testimonial-body {
            position: relative;
            z-index: 1;
            font-size: 12.5pt;
            line-height: 2.1;
            text-align: justify;
            color: #0f172a;
            white-space: pre-line;
            margin-bottom: 24px;
            padding: 0 6px;
          }
          .signatures-container {
            position: relative;
            z-index: 1;
            margin-top: 40px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            padding: 0 10px;
          }
          .sign-block {
            text-align: center;
            width: 180px;
          }
          .sign-line {
            border-top: 1.5px solid #334155;
            padding-top: 6px;
            font-size: 9.5pt;
            font-weight: bold;
            color: #0f172a;
          }
          .seal-box {
            border: 1.5px dashed #94a3b8;
            width: 85px;
            height: 85px;
            border-radius: 50%;
            margin: 0 auto 8px auto;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 7.5pt;
            color: #94a3b8;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="outer-frame">
          <div>
            <!-- হেডার -->
            <div class="header-section">
              <img src="${institutionInfo.logo || 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=150'}" class="header-logo" alt="Logo" onerror="this.style.display='none'" />
              <div class="header-text">
                <h1>${institutionInfo.nameBn}</h1>
                <h2>${institutionInfo.nameEn}</h2>
                <p>${institutionInfo.address}</p>
                <p>${institutionInfo.emailWebsite}</p>
              </div>
              <div class="student-photo-box">
                ${photoUrl ? `<img src="${photoUrl}" alt="Student Photo" />` : `<div class="placeholder">পাসপোর্ট সাইজ ছবি</div>`}
              </div>
            </div>

            <!-- টাইটেল -->
            <div class="title-badge-container">
              <span class="title-badge">প্রশংসাপত্র / TESTIMONIAL</span>
            </div>

            <!-- স্মারক ও তারিখ -->
            <div class="memo-date-row">
              <div><strong>স্মারক নম্বর:</strong> ${testimonialMemoNo}</div>
              <div><strong>প্রদানের তারিখ:</strong> ${testimonialIssueDate}</div>
            </div>

            <!-- প্রশংসাপত্রের মূল বক্তব্য -->
            <div class="testimonial-body">
              ${dynamicBody}
            </div>
          </div>

          <!-- স্বাক্ষরকারী ব্লক -->
          <div class="signatures-container">
            <div class="sign-block">
              <div style="height: 35px;"></div>
              <div class="sign-line">শিক্ষার্থীর স্বাক্ষর</div>
            </div>
            <div class="sign-block">
              <div class="seal-box">অফিশিয়াল সিল</div>
              <div class="sign-line">পরীক্ষা নিয়ন্ত্রক / রেজিস্টার</div>
            </div>
            <div class="sign-block">
              <div style="height: 35px;"></div>
              <div class="sign-line">অধ্যক্ষ / পরিচালক</div>
            </div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 350);
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  // ফর্ম নম্বর ও স্থায়ী/অস্থায়ী আইডি ইনিশিয়ালাইজেশন (Capture 67)
  useEffect(() => {
    if (!isEditing && !editingApplicationSerial) {
      if (formMode === "admission") {
        if (!admFormNo) setAdmFormNo(getNextAdmFormNo(studentList));
        if (!studentId || studentId === "STU-2026-7321" || studentId.startsWith("STU-2026-")) {
          setStudentId(generateSmartStudentId(selectedCourse, admissionDate, studentList));
        }
      } else {
        if (!appFormNo) setAppFormNo(getNextAppFormNo(applicationList));
        if (!tempStudentId) {
          setTempStudentId(generateSmartTemporaryId(selectedCourse, purchaseDate, applicationList));
        }
      }
    }
  }, [formMode, isEditing, editingApplicationSerial, studentList, applicationList, selectedCourse, admissionDate, purchaseDate]);

  // ৫. সংরক্ষিত শিক্ষার্থী তালিকার জন্য ডাইনামিক ফিল্টারিং ও গ্রুপিং স্টেট
  const [filterCourse, setFilterCourse] = useState<string>("all");
  const [filterSession, setFilterSession] = useState<string>("all");

  // ড্রপডাউন অপশনের জন্য সকল উপলব্ধ কোর্স
  const availableCourses = useMemo(() => {
    const fromStudents = studentList.map((s) => s.course).filter(Boolean);
    return Array.from(new Set([...courseList, ...fromStudents]));
  }, [courseList, studentList]);

  // ড্রপডাউন অপশনের জন্য সকল উপলব্ধ শিক্ষাবর্ষ
  const availableSessions = useMemo(() => {
    const fromStudents = studentList.map((s) => s.sessionYear).filter(Boolean);
    const defaults = ["২০২৫-২০২৬", "২০২৪-২০২৫", "২০২৩-২০২৪", "২০২২-২০২৩", "২০২৬-২০২৭"];
    return Array.from(new Set([...fromStudents, ...defaults]));
  }, [studentList]);

  // ফিল্টার অনুযায়ী শিক্ষার্থী তালিকা (শিক্ষাবর্ষ, কোর্স ও আইডি নং দিয়ে স্বয়ংক্রিয় অনুসন্ধান)
  const filteredStudents = useMemo(() => {
    return studentList.filter((stu) => {
      const matchCourse = filterCourse === "all" || stu.course === filterCourse;
      const matchSession = filterSession === "all" || stu.sessionYear === filterSession;
      const q = filterStudentId.trim().toLowerCase();
      const matchId =
        !q ||
        (stu.studentId || "").toLowerCase().includes(q) ||
        (stu.formSerialNo || "").toLowerCase().includes(q) ||
        (stu.nameBn || "").toLowerCase().includes(q) ||
        (stu.nameEn || "").toLowerCase().includes(q) ||
        (stu.phone || "").toLowerCase().includes(q);
      return matchCourse && matchSession && matchId;
    });
  }, [studentList, filterCourse, filterSession, filterStudentId]);

  // ডুপ্লিকেট-মুক্ত আবেদন তালিকা (Capture 77: কঠোর ডিডুপ্লিকেশন)
  const uniqueApplicationList = useMemo(() => {
    return deduplicateApplicationsList(applicationList);
  }, [applicationList]);

  // ফিল্টার অনুযায়ী আবেদন তালিকা (BIMDT_SECURE_APPLICATIONS_FINAL_V1)
  const filteredApplications = useMemo(() => {
    return uniqueApplicationList.filter((app) => {
      const q = filterAppSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        (app.formNo || app.serialNo || "").toLowerCase().includes(q) ||
        (app.temporaryId || app.tempId || app.studentId || "").toLowerCase().includes(q) ||
        (app.nameBn || "").toLowerCase().includes(q) ||
        (app.nameEn || "").toLowerCase().includes(q) ||
        (app.phone || "").toLowerCase().includes(q) ||
        (app.course || "").toLowerCase().includes(q) ||
        (app.sessionYear || "").toLowerCase().includes(q)
      );
    });
  }, [uniqueApplicationList, filterAppSearch]);

  // ১ম ধাপ: কোর্সের নাম অনুযায়ী গ্রুপিং, ২য় ধাপ: শিক্ষাবর্ষ অনুযায়ী গ্রুপিং, এবং ৩য় ধাপ: আইডি দিয়ে Ascending সর্টিং
  const groupedStudents = useMemo(() => {
    const courseMap: Record<string, Record<string, AdmissionStudentData[]>> = {};

    filteredStudents.forEach((stu) => {
      const course = stu.course || "অন্যান্য কোর্স";
      const session = stu.sessionYear || "অনির্দিষ্ট শিক্ষাবর্ষ";
      if (!courseMap[course]) {
        courseMap[course] = {};
      }
      if (!courseMap[course][session]) {
        courseMap[course][session] = [];
      }
      courseMap[course][session].push(stu);
    });

    return Object.keys(courseMap)
      .sort((a, b) => a.localeCompare(b, "bn"))
      .map((course) => {
        const sessions = Object.keys(courseMap[course])
          .sort((a, b) => b.localeCompare(a, "bn"))
          .map((sessionYear) => {
            // আইডি নম্বর দিয়ে Ascending অর্ডারে সাজানো (যেমন: STU-2026-7321, STU-2026-8942)
            const sortedStudents = [...courseMap[course][sessionYear]].sort((a, b) => {
              return (a.studentId || "").localeCompare(b.studentId || "", undefined, { numeric: true });
            });
            return {
              sessionYear,
              students: sortedStudents,
            };
          });

        const totalCount = sessions.reduce((sum, s) => sum + s.students.length, 0);

        return {
          course,
          sessions,
          totalCount,
        };
      });
  }, [filteredStudents]);

  // ফর্ম রিসেট
  const handleReset = (
    customStudentList?: AdmissionStudentData[],
    customAppList?: AdmissionApplicationData[],
    showToast = false
  ) => {
    // React synthetic event হ্যান্ডলিং (ক্লিক ইভেন্ট পাস হলেও নিরাপদ রাখা)
    const validStudents = Array.isArray(customStudentList) ? customStudentList : studentList;
    const validApps = Array.isArray(customAppList) ? customAppList : applicationList;

    const todayYMD = new Date().toISOString().split("T")[0]; // "2026-10-20"
    const defCourse = DEFAULT_COURSES[0] || "ডিপ্লোমা ইন ল্যাবরেটরী";

    if (formMode === "admission") {
      setAdmFormNo(getNextAdmFormNo(validStudents, admFormNo));
      setStudentId(generateSmartStudentId(defCourse, todayYMD, validStudents));
      setAdmissionDate(todayYMD);
    } else {
      setAppFormNo(getNextAppFormNo(validApps, appFormNo));
      setTempStudentId(generateSmartTemporaryId(defCourse, todayYMD, validApps));
      setPurchaseDate(todayYMD);
    }

    // কোর্স ড্রপডাউন ডিফল্ট (ডিপ্লোমা ইন ল্যাবরেটরী)
    setSelectedCourse(defCourse);

    // টেক্সট ইনপুট ও ব্যক্তিগত তথ্য ক্লিয়ার
    setNameBn("");
    setNameEn("");
    setFatherNameBn("");
    setFatherNameEn("");
    setMotherNameBn("");
    setMotherNameEn("");
    setPhone("");
    setBirthDate("");
    setStudentPhoto("");
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
    setBatchNo("১৬তম");
    setSessionYear("২০২৫-২০২৬");
    setSemester("১ম সেমিস্টার");
    setCurrentInstituteName("");

    // কাস্টম অতিরিক্ত তথ্য ঘরসমূহ রিসেট
    setInstituteExtraFields(prev => prev.map(f => ({ ...f, value: "" })));
    setPersonalExtraFields(prev => prev.map(f => ({ ...f, value: "" })));

    // ঠিকানা রিসেট
    setPresentAddress({ division: "ঢাকা", district: "কিশোরগঞ্জ", upazila: "ভৈরব", village: "", unionWard: "", postOffice: "" });
    setPermanentAddress({ division: "ঢাকা", district: "কিশোরগঞ্জ", upazila: "ভৈরব", village: "", unionWard: "", postOffice: "" });

    // শিক্ষাগত যোগ্যতা রিসেট
    setEducationList([{ id: Date.now(), examName: "এসএসসি / দাখিল", institute: "", board: "ঢাকা", passYear: "2024", grade: "" }]);

    // চুক্তিভিত্তিক ফি কাঠামো রিসেট
    setFeeDurationYears(4);
    setFeeSectors(DEFAULT_FEE_SECTORS.map(s => ({ ...s })));

    // এডিট মোড ও অটো-পূরণ ব্যাজ বন্ধ
    setIsEditing(false);
    setEditingDbId(null);
    setEditingApplicationSerial(null);
    setEditingApplicationTempId(null);
    setAutoFilledFromApp(null);
    setAppAutoFillQuery("");
    setIsAppAutoFillOpen(false);

    // সাফল্যসূচক টোস্ট নোটিফিকেশন প্রদর্শন
    if (showToast) {
      triggerToast("✓ নতুন ফরম সফলভাবে প্রস্তুত করা হয়েছে!");
    }

    // প্রথম ইনপুট ফিল্ডে (শিক্ষার্থীর নাম বাংলায়) কিবোর্ড ফোকাস পাঠানো
    setTimeout(() => {
      nameBnInputRef.current?.focus();
    }, 60);
  };

  // ফর্ম মোড পরিবর্তন হ্যান্ডলার (Capture 67: স্থায়ী ও অস্থায়ী আইডি সুইচিং)
  const handleFormModeChange = (mode: "admission" | "application") => {
    setFormMode(mode);
    setIsEditing(false);
    setEditingDbId(null);
    setEditingApplicationSerial(null);
    setEditingApplicationTempId(null);
    setAutoFilledFromApp(null);
    setAppAutoFillQuery("");
    setIsAppAutoFillOpen(false);
    const today = new Date().toISOString().split("T")[0];
    if (mode === "application") {
      setAppFormNo(getNextAppFormNo(applicationList));
      setPurchaseDate(today);
      setTempStudentId(generateSmartTemporaryId(selectedCourse, today, applicationList));
    } else {
      setAdmFormNo(getNextAdmFormNo(studentList));
      setAdmissionDate(today);
      setStudentId(generateSmartStudentId(selectedCourse, today, studentList));
    }
    setTimeout(() => {
      nameBnInputRef.current?.focus();
    }, 60);
  };

  // ভর্তি ও আবেদন পোর্টাল সেভ বাটন হ্যান্ডলার (Capture 66: ডেটা স্থায়ী সংরক্ষণ ও পেজ রিলোড সম্পূর্ণ প্রতিরোধ)
  const handleSaveStudent = (
    eOrMode?: React.FormEvent | "admission" | "application",
    manualPayload?: any
  ) => {
    // ফর্ম সাবমিটের ক্ষেত্রে পেজ রিলোড ও বাবলিং সম্পূর্ণ রোধ
    if (eOrMode && typeof eOrMode === "object") {
      if ("preventDefault" in eOrMode && typeof (eOrMode as any).preventDefault === "function") {
        (eOrMode as any).preventDefault();
      }
      if ("stopPropagation" in eOrMode && typeof (eOrMode as any).stopPropagation === "function") {
        (eOrMode as any).stopPropagation();
      }
    }

    // যদি সরাসরি (formMode, studentPayload) হিসেবে ম্যানুয়ালি কল করা হয়
    if (typeof eOrMode === "string") {
      const mode = eOrMode;
      const studentPayload = manualPayload;
      if (!studentPayload) return;
      try {
        if (mode === "admission") {
          const existing: any[] = [...studentList];
          const updated = [
            studentPayload,
            ...existing.filter((s: any) => s.id !== studentPayload.id && s.studentId !== studentPayload.id)
          ];
          // প্রথমে লিফটেড গ্লোবাল স্টেট + window.__BIMDT_MASTER_DB__ + BIMDT_SECURE_ADMISSIONS_FINAL_V1-এ স্থায়ী সংরক্ষণ
          setStudentList(updated);

          window.dispatchEvent(
            new CustomEvent("studentDatabaseUpdated", {
              detail: { newId: studentPayload.id, type: "permanent", student: studentPayload }
            })
          );
          window.dispatchEvent(
            new CustomEvent("bimdt_student_database_updated", {
              detail: { newId: studentPayload.id, type: "permanent", student: studentPayload }
            })
          );
          window.dispatchEvent(new CustomEvent("bimdt_students_updated", { detail: updated }));
          triggerToast(`সফলভাবে সংরক্ষিত হয়েছে! স্থায়ী আইডি নং: ${studentPayload.studentId || studentPayload.id}`);
        } else {
          const existingApps: any[] = [...applicationList];
          const incomingKeys = new Set(getAppIdentityKeys(studentPayload));
          const updatedApps = deduplicateApplicationsList([
            studentPayload,
            ...existingApps.filter((a: any) => !getAppIdentityKeys(a).some((k) => incomingKeys.has(k)))
          ]);
          // প্রথমে লিফটেড গ্লোবাল স্টেট + window.__BIMDT_MASTER_DB__ + BIMDT_SECURE_APPLICATIONS_FINAL_V1-এ স্থায়ী সংরক্ষণ
          setApplicationList(updatedApps);

          window.dispatchEvent(
            new CustomEvent("studentDatabaseUpdated", {
              detail: { newId: studentPayload.temporaryId || studentPayload.id, type: "temporary", student: studentPayload }
            })
          );
          window.dispatchEvent(
            new CustomEvent("bimdt_student_database_updated", {
              detail: { newId: studentPayload.temporaryId || studentPayload.id, type: "temporary", student: studentPayload }
            })
          );
          window.dispatchEvent(new Event("bimdt_application_database_updated"));
          window.dispatchEvent(new CustomEvent("bimdt_applications_updated", { detail: updatedApps }));
          triggerToast(`আবেদন সফলভাবে সংরক্ষিত হয়েছে! অস্থায়ী আইডি নং: ${studentPayload.temporaryId || studentPayload.formNo}`);
        }
      } catch (error) {
        console.error("Error saving student data:", error);
      }
      return;
    }

    if (!nameBn.trim()) {
      triggerToast("শিক্ষার্থীর নাম বাংলায় লিখুন!");
      nameBnInputRef.current?.focus();
      return;
    }

    if (formMode === "application") {
      // আবেদন মোডে ডাটা lifted applicationList + BIMDT_MASTER_APPLICATIONS_V1 + BIMDT_SECURE_APPLICATIONS_FINAL_V1 + bimdt_applications_database + APP_STORAGE_MASTER এ কঠোর Upsert (শূন্য ডুপ্লিকেট)
      const existingApps: any[] = [...applicationList];
      const wasEditingApplication = Boolean(editingApplicationSerial);
      const targetEditSerial = editingApplicationSerial ? editingApplicationSerial.trim() : "";
      const targetEditTempId = editingApplicationTempId ? editingApplicationTempId.trim() : "";

      const finalFormNo = wasEditingApplication
        ? targetEditSerial
        : (appFormNo || getNextAppFormNo(existingApps)).trim();
      const finalTempId = (
        wasEditingApplication && targetEditTempId
          ? targetEditTempId
          : tempStudentId.trim() ||
            generateSmartTemporaryId(selectedCourse, purchaseDate || new Date().toISOString().split("T")[0], existingApps)
      ).trim();

      const matchKeysToReplace = new Set<string>();
      [targetEditSerial, targetEditTempId, finalFormNo, finalTempId].forEach((k) => {
        const norm = normalizeAppKey(k);
        if (norm && norm !== "N/A" && norm !== "-" && norm !== "—") {
          matchKeysToReplace.add(norm);
        }
      });

      const previousMatch = existingApps.find((a: any) =>
        getAppIdentityKeys(a).some((k) => matchKeysToReplace.has(k))
      );

      const cleanNameBn = nameBn.trim();
      const cleanNameEn = nameEn.trim().toUpperCase();
      const cleanFatherBn = fatherNameBn.trim();
      const cleanFatherEn = fatherNameEn.trim();
      const cleanMotherBn = motherNameBn.trim();
      const cleanMotherEn = motherNameEn.trim();
      const cleanPhone = phone ? phone.trim() : "N/A";
      const cleanDob = normalizeDateForInput(birthDate);
      const cleanInstitute = currentInstituteName.trim();
      const finalPurchaseDate = purchaseDate || previousMatch?.purchaseDate || new Date().toISOString().split("T")[0];

      const studentPayload: any = {
        id: finalFormNo,
        serialNo: finalFormNo,
        formNo: finalFormNo,
        temporaryId: finalTempId,
        tempId: finalTempId,
        studentId: finalTempId,
        purchaseDate: finalPurchaseDate,
        date: finalPurchaseDate,
        course: selectedCourse,
        courseName: selectedCourse,
        department: selectedCourse,
        currentInstituteName: cleanInstitute,
        studyingInstitute: cleanInstitute,
        appliedInstitute: cleanInstitute,
        sessionYear,
        session: sessionYear,
        nameBn: cleanNameBn,
        nameBangla: cleanNameBn,
        name: cleanNameBn,
        studentName: cleanNameBn,
        studentNameBn: cleanNameBn,
        nameEn: cleanNameEn,
        studentNameEn: cleanNameEn,
        englishName: cleanNameEn,
        fatherName: cleanFatherBn,
        fatherNameBn: cleanFatherBn,
        fatherNameEn: cleanFatherEn,
        fatherEn: cleanFatherEn,
        motherName: cleanMotherBn,
        motherNameBn: cleanMotherBn,
        motherNameEn: cleanMotherEn,
        motherEn: cleanMotherEn,
        phone: cleanPhone,
        mobile: cleanPhone,
        birthDate: cleanDob,
        dob: cleanDob,
        dateOfBirth: cleanDob,
        studentPhoto,
        photo: studentPhoto,
        instituteExtraFields,
        personalExtraFields,
        presentAddress,
        permanentAddress,
        educationList,
        status: previousMatch?.status || "applied",
        type: "temporary",
        batch: batchNo || previousMatch?.batch || "১৬তম",
        batchNo: batchNo || previousMatch?.batchNo || "১৬তম",
        createdAt: previousMatch?.createdAt || new Date().toISOString().split("T")[0],
        updatedAt: new Date().toISOString()
      };

      try {
        // প্রথমে পূর্বের সকল ম্যাচিং এন্ট্রি (serialNo / formNo / id / tempId / temporaryId) সম্পূর্ণ মুছে ফেলা, তারপর নতুন আপডেটেড রেকর্ড বসিয়ে পুরো অ্যারে ডিডুপ্লিকেট করা
        const filteredExisting = existingApps.filter(
          (a: any) => !getAppIdentityKeys(a).some((k) => matchKeysToReplace.has(k))
        );
        const updatedApps = deduplicateApplicationsList([studentPayload, ...filteredExisting]);

        // ১. সর্বাগ্রে লিফটেড স্টেট আপডেট
        setApplicationList(updatedApps);

        // ২. সকল মাস্টার ও ব্যাকআপ স্টোরেজ কী-তে একই ডিডুপ্লিকেট করা অ্যারে ওভাররাইট
        const masterAppsSnapshot = updatedApps.map((a: any) => ({
          ...a,
          id: a.serialNo || a.formNo || a.id || a.temporaryId || a.tempId,
          mode: "application",
          serialNo: a.serialNo || a.formNo || a.id,
          formNo: a.formNo || a.serialNo || a.id,
          temporaryId: a.temporaryId || a.tempId || "",
          tempId: a.tempId || a.temporaryId || "",
          courseName: a.courseName || a.course || selectedCourse,
          appliedInstitute: a.appliedInstitute || a.currentInstituteName || "",
          studentNameBn: a.studentNameBn || a.nameBn || "",
          studentNameEn: (a.studentNameEn || a.nameEn || a.englishName || "").toUpperCase(),
          fatherNameBn: a.fatherNameBn || a.fatherName || "",
          fatherNameEn: a.fatherNameEn || a.fatherEn || "",
          motherNameBn: a.motherNameBn || a.motherName || "",
          motherNameEn: a.motherNameEn || a.motherEn || "",
          mobile: a.mobile || a.phone || "",
          dob: a.dob || a.birthDate || a.dateOfBirth || "",
          birthDate: a.birthDate || a.dob || a.dateOfBirth || "",
          dateOfBirth: a.dateOfBirth || a.dob || a.birthDate || "",
          address: a.presentAddress?.village || a.address || "",
          savedAt: a.savedAt || a.createdAt || new Date().toLocaleString("bn-BD")
        }));

        try {
          const appsJson = JSON.stringify(updatedApps);
          for (const k of [
            "BIMDT_MASTER_APPLICATIONS_V1",
            "BIMDT_SECURE_APPLICATIONS_FINAL_V1",
            "bimdt_applications_database"
          ]) {
            try { localStorage.setItem(k, appsJson); } catch {}
          }
          (window as any).__BIMDT_APPS_CACHE__ = masterAppsSnapshot;
          try {
            localStorage.setItem(APP_STORAGE_MASTER, JSON.stringify(masterAppsSnapshot));
          } catch {}
        } catch {}

        // ৩. IndexedDB-তে ডিটারমিনিস্টিক কী দিয়ে Upsert (কোনো Date.now() নয়)
        const deterministicDbKey = finalFormNo || finalTempId;
        dbSaveRecord(STORE_APPLICATIONS, {
          ...studentPayload,
          id: deterministicDbKey,
          mode: "application",
          serialNo: finalFormNo,
          studentId: finalTempId,
          temporaryId: finalTempId,
          date: finalPurchaseDate,
          batchNo: studentPayload.batch || "১৬তম",
          session: studentPayload.sessionYear || "২০২৬-২০২৭",
          courseName: studentPayload.courseName || selectedCourse,
          appliedInstitute: cleanInstitute,
          studentNameBn: cleanNameBn,
          studentNameEn: cleanNameEn,
          fatherNameBn: cleanFatherBn,
          fatherNameEn: cleanFatherEn,
          motherNameBn: cleanMotherBn,
          motherNameEn: cleanMotherEn,
          mobile: cleanPhone,
          dob: cleanDob,
          address: studentPayload.presentAddress?.village || "",
          savedAt: previousMatch?.savedAt || new Date().toLocaleString("bn-BD"),
          updatedAt: new Date().toISOString()
        }).catch(console.error);

        // ৪. পরবর্তী আবেদন ফরম সিরিয়াল ও অস্থায়ী আইডি নং প্রস্তুত
        const nextAppNo = getNextAppFormNo(updatedApps, finalFormNo);
        const nextTempId = generateSmartTemporaryId(selectedCourse, purchaseDate, updatedApps);
        setAppFormNo(nextAppNo);
        setTempStudentId(nextTempId);

        // ৫. লাইভ ইভেন্ট ডেসপ্যাচ
        window.dispatchEvent(new Event("bimdt_application_database_updated"));
        window.dispatchEvent(
          new CustomEvent("studentDatabaseUpdated", {
            detail: { newId: finalTempId, type: "temporary", student: studentPayload, isUpdate: wasEditingApplication }
          })
        );
        window.dispatchEvent(
          new CustomEvent("bimdt_student_database_updated", {
            detail: { newId: finalTempId, type: "temporary", student: studentPayload, isUpdate: wasEditingApplication }
          })
        );
        window.dispatchEvent(new CustomEvent("bimdt_applications_updated", { detail: updatedApps }));

        if (wasEditingApplication) {
          triggerToast(`✓ আবেদন নং ${finalFormNo} সফলভাবে আপডেট করা হয়েছে! (মোট সংরক্ষিত আবেদন: ${updatedApps.length} টি)`);
        } else {
          triggerToast(`✓ আবেদন ফরম সফলভাবে সংরক্ষিত হয়েছে! (ফরম নং: ${finalFormNo}, অস্থায়ী আইডি: ${finalTempId} | মোট সংরক্ষিত আবেদন: ${updatedApps.length} টি)`);
        }

        // ৬. ফরমের ইনপুট ফিল্ড ক্লিয়ার ও এডিট স্টেট রিসেট
        setNameBn("");
        setNameEn("");
        setFatherNameBn("");
        setFatherNameEn("");
        setMotherNameBn("");
        setMotherNameEn("");
        setPhone("");
        setBirthDate("");
        setStudentPhoto("");
        if (photoInputRef.current) photoInputRef.current.value = "";
        setCurrentInstituteName("");
        setInstituteExtraFields(prev => prev.map(f => ({ ...f, value: "" })));
        setPersonalExtraFields(prev => prev.map(f => ({ ...f, value: "" })));
        setIsEditing(false);
        setEditingDbId(null);
        setEditingApplicationSerial(null);
        setEditingApplicationTempId(null);

        // এডিট আপডেট শেষে সরাসরি ট্যাব ২ ("আবেদন ফরম ডাটাবেজ")-এ ফিরে যাওয়া
        if (wasEditingApplication) {
          setPortalSubTab("database");
          setActiveDbTab("applications");
        } else {
          setTimeout(() => {
            nameBnInputRef.current?.focus();
          }, 60);
        }
      } catch (error) {
        console.error("Error saving application student data:", error);
      }
      return;
    }

    // পূর্ণ ভর্তি মোডে ডাটা lifted studentList + BIMDT_MASTER_ADMISSIONS_V1 + BIMDT_SECURE_ADMISSIONS_FINAL_V1 + bimdt_students_database এ স্থায়ী সংরক্ষণ
    const existingStudents: any[] = [...studentList];

    const finalFormSerialNo = isEditing && editingDbId
      ? (existingStudents.find(s => s.id === editingDbId)?.formSerialNo || admFormNo)
      : (admFormNo || getNextAdmFormNo(existingStudents));

    const finalStudentId = studentId.trim() || generateSmartStudentId(selectedCourse, admissionDate, existingStudents);
    const regNoGen = `REG-${(admissionDate || "2026").slice(0, 4)}-${finalStudentId.replace(/[^0-9]/g, "").slice(-4) || "001"}`;

    const cleanNameBn = nameBn.trim();
    const cleanNameEn = nameEn.trim().toUpperCase();
    const cleanFatherBn = fatherNameBn.trim();
    const cleanFatherEn = fatherNameEn.trim();
    const cleanMotherBn = motherNameBn.trim();
    const cleanMotherEn = motherNameEn.trim();
    const cleanPhone = phone ? phone.trim() : "N/A";
    const cleanDob = normalizeDateForInput(birthDate);
    const cleanInstitute = currentInstituteName.trim();
    const totalMonths = Math.max(1, (Number(feeDurationYears) || 4) * 12);

    // শিক্ষার্থীর চুক্তিভিত্তিক ফি কাঠামো (সেকশন ৫) হুবহু ক্যাপচার ও সংরক্ষণ
    const normalizedFeeStructure = feeSectors
      .filter((s) => (s.sectorName || "").trim() !== "" || Number(s.amount) > 0)
      .map((s) => {
        const amt = Number(s.amount) || 0;
        const cleanTitle = (s.sectorName || "").trim() || "অন্যান্য ফি";
        return {
          id: s.id,
          sectorName: cleanTitle,
          name: cleanTitle,
          amount: amt,
          monthlyRate: Math.round(amt / totalMonths),
          note: s.note || ""
        };
      });

    const computedContractTotal = normalizedFeeStructure.reduce((sum, s) => sum + s.amount, 0);
    const finalTotalContractFee = computedContractTotal > 0 ? computedContractTotal : (Number(totalContractFee) || 0);

    const sectorBreakdownMap: Record<string, number> = {};
    normalizedFeeStructure.forEach((s) => {
      sectorBreakdownMap[s.sectorName] = (sectorBreakdownMap[s.sectorName] || 0) + s.amount;
    });

    const studentPayload: any = {
      id: finalStudentId,
      studentId: finalStudentId,
      roll: finalStudentId,
      serialNo: finalFormSerialNo,
      formSerialNo: finalFormSerialNo,
      formNo: finalFormSerialNo,
      admissionDate,
      date: admissionDate,
      batchNo,
      batch: batchNo,
      sessionYear,
      session: sessionYear,
      course: selectedCourse,
      courseName: selectedCourse,
      department: selectedCourse,
      currentInstituteName: cleanInstitute,
      studyingInstitute: cleanInstitute,
      appliedInstitute: cleanInstitute,
      semester: semester || "১ম সেমিস্টার",
      nameBn: cleanNameBn,
      nameBangla: cleanNameBn,
      name: cleanNameBn,
      studentName: cleanNameBn,
      studentNameBn: cleanNameBn,
      nameEn: cleanNameEn,
      studentNameEn: cleanNameEn,
      englishName: cleanNameEn,
      fatherName: cleanFatherBn,
      fatherNameBn: cleanFatherBn,
      fatherNameEn: cleanFatherEn,
      fatherEn: cleanFatherEn,
      motherName: cleanMotherBn,
      motherNameBn: cleanMotherBn,
      motherNameEn: cleanMotherEn,
      motherEn: cleanMotherEn,
      phone: cleanPhone,
      mobile: cleanPhone,
      birthDate: cleanDob,
      dob: cleanDob,
      dateOfBirth: cleanDob,
      studentPhoto,
      photo: studentPhoto, // সকল মডিউল ও আইডি কার্ডের সাথে কম্প্যাটিবিলিটির জন্য
      instituteExtraFields,
      personalExtraFields,
      presentAddress,
      permanentAddress,
      educationList,
      feeDurationYears: Number(feeDurationYears) || 4,
      feeSectors: normalizedFeeStructure,
      feeStructure: normalizedFeeStructure,
      contractFees: normalizedFeeStructure,
      sectorBreakdown: sectorBreakdownMap,
      totalContractFee: finalTotalContractFee,
      totalFee: finalTotalContractFee,
      currentDue: finalTotalContractFee,
      dueAmount: finalTotalContractFee,
      dueFee: finalTotalContractFee,
      paidAmount: 0,
      paidFee: 0,
      regNo: regNoGen,
      type: "permanent",
      status: "Active",
      createdAt: new Date().toISOString().split("T")[0]
    };

    try {
      const updatedStudents = [
        studentPayload,
        ...existingStudents.filter(
          (s: any) =>
            s.id !== studentPayload.id &&
            s.studentId !== studentPayload.studentId &&
            (editingDbId ? s.id !== editingDbId : true)
        )
      ];

      // ১. সর্বাগ্রে লিফটেড স্টেট + window.__BIMDT_DB__ + BIMDT_PERMANENT_ADMS_V1 + BIMDT_MASTER_ADMISSIONS_V1 + BIMDT_SECURE_ADMISSIONS_FINAL_V1 + bimdt_student_profiles + bimdt_students_database-এ সেভ
      setStudentList(updatedStudents);

      // ২. শিক্ষার্থীর নির্দিষ্ট চুক্তিভিত্তিক ফি ম্যাপও সিঙ্ক করা (ফি আদায় মডিউলের জন্য)
      try {
        const existingContractMapRaw = localStorage.getItem("bimdt_student_contract_fees");
        const existingContractMap = existingContractMapRaw ? JSON.parse(existingContractMapRaw) : {};
        existingContractMap[finalStudentId] = {
          totalContractFee: finalTotalContractFee,
          feeDurationYears: Number(feeDurationYears) || 4,
          feeStructure: normalizedFeeStructure,
          sectorBreakdown: sectorBreakdownMap,
        };
        localStorage.setItem("bimdt_student_contract_fees", JSON.stringify(existingContractMap));
      } catch {}

      // ৩. IndexedDB-তে স্থায়ীভাবে সংরক্ষণ (BIMDT_ERP_OFFICIAL_DB)
      dbSaveRecord(STORE_ADMISSIONS, {
        ...studentPayload,
        id: studentPayload.id || studentPayload.studentId || `REC_${Date.now()}`,
        timestamp: Date.now(),
        mode: "admission",
        serialNo: finalFormSerialNo,
        studentId: finalStudentId,
        date: studentPayload.admissionDate || "2026-11-22",
        batchNo: studentPayload.batchNo || "১৬তম",
        session: studentPayload.sessionYear || "২০২৬-২০২৭",
        courseName: studentPayload.courseName || selectedCourse,
        appliedInstitute: cleanInstitute,
        studentNameBn: cleanNameBn,
        studentNameEn: cleanNameEn,
        fatherNameBn: cleanFatherBn,
        fatherNameEn: cleanFatherEn,
        motherNameBn: cleanMotherBn,
        motherNameEn: cleanMotherEn,
        mobile: cleanPhone,
        dob: cleanDob,
        address: studentPayload.presentAddress?.village || "",
      }).catch(console.error);

      // ৪. মাস্টার স্টোরেজে পূর্ণাঙ্গ ফি কাঠামোসহ স্থায়ী সংরক্ষণ (ক্যানোনিকাল কী ওভাররাইট না করেই)
      try {
        const masterAdmsSnapshot = updatedStudents.map((s: any) => ({
          ...s,
          mode: "admission",
          serialNo: s.formSerialNo || s.serialNo || "",
          courseName: s.courseName || s.course || selectedCourse,
          appliedInstitute: s.appliedInstitute || s.currentInstituteName || "",
          studentNameBn: s.studentNameBn || s.nameBn || "",
          studentNameEn: (s.studentNameEn || s.nameEn || s.englishName || "").toUpperCase(),
          fatherNameBn: s.fatherNameBn || s.fatherName || "",
          fatherNameEn: s.fatherNameEn || s.fatherEn || "",
          motherNameBn: s.motherNameBn || s.motherName || "",
          motherNameEn: s.motherNameEn || s.motherEn || "",
          mobile: s.mobile || s.phone || "",
          dob: s.dob || s.birthDate || s.dateOfBirth || "",
          birthDate: s.birthDate || s.dob || s.dateOfBirth || "",
          dateOfBirth: s.dateOfBirth || s.dob || s.birthDate || "",
          address: s.presentAddress?.village || s.address || "",
          savedAt: s.savedAt || s.createdAt || new Date().toLocaleString("bn-BD")
        }));
        (window as any).__BIMDT_ADMS_CACHE__ = masterAdmsSnapshot;
        try {
          localStorage.setItem(ADM_STORAGE_MASTER, JSON.stringify(masterAdmsSnapshot));
        } catch {}
      } catch {}

      // ৫. পরবর্তী ভর্তি ফরম সিরিয়াল নম্বর ও স্মার্ট স্থায়ী শিক্ষার্থী আইডি হিসাব
      const nextAdmNo = getNextAdmFormNo(updatedStudents, finalFormSerialNo);
      const nextStudentId = generateSmartStudentId(selectedCourse, admissionDate, updatedStudents);
      setAdmFormNo(nextAdmNo);
      setStudentId(nextStudentId);

      // ৬. লাইভ ইভেন্ট ডেসপ্যাচ
      window.dispatchEvent(
        new CustomEvent("studentDatabaseUpdated", {
          detail: { newId: studentPayload.id, type: "permanent", student: studentPayload }
        })
      );
      window.dispatchEvent(
        new CustomEvent("bimdt_student_database_updated", {
          detail: { newId: studentPayload.id, type: "permanent", student: studentPayload }
        })
      );
      window.dispatchEvent(new CustomEvent("bimdt_students_updated", { detail: updatedStudents }));

      triggerToast(
        isEditing
          ? `✓ শিক্ষার্থীর তথ্য সফলভাবে আপডেট করা হয়েছে! (স্থায়ী আইডি: ${studentPayload.studentId} | মোট সংরক্ষিত শিক্ষার্থী: ${updatedStudents.length} জন)`
          : `✓ ভর্তির তথ্য সফলভাবে শিক্ষার্থীর ডাটাবেজে সংরক্ষিত হয়েছে! (স্থায়ী আইডি: ${studentPayload.studentId} | মোট সংরক্ষিত শিক্ষার্থী: ${updatedStudents.length} জন)`
      );

      // ৭. ট্যাব ২ (শিক্ষার্থীর ডাটাবেজ)-এ সরাসরি সুইচ ও নতুন শিক্ষার্থী হাইলাইট
      setFilterCourse("all");
      setFilterSession("all");
      setFilterStudentId("");
      setHighlightedStudentId(studentPayload.studentId);
      setPortalSubTab("database");
      setActiveDbTab("students");
      setTimeout(() => {
        setHighlightedStudentId((curr) => (curr === studentPayload.studentId ? null : curr));
      }, 6500);

      // ফরমের ফিল্ড রিসেট কিন্তু নতুন ক্যালকুলেটেড সিরিয়াল ও স্মার্ট স্থায়ী আইডি বহাল
      setNameBn("");
      setNameEn("");
      setFatherNameBn("");
      setFatherNameEn("");
      setMotherNameBn("");
      setMotherNameEn("");
      setPhone("");
      setBirthDate("");
      setStudentPhoto("");
      if (photoInputRef.current) photoInputRef.current.value = "";
      setCurrentInstituteName("");
      setInstituteExtraFields(prev => prev.map(f => ({ ...f, value: "" })));
      setPersonalExtraFields(prev => prev.map(f => ({ ...f, value: "" })));
      setIsEditing(false);
      setEditingDbId(null);
      setAutoFilledFromApp(null);
      setAppAutoFillQuery("");
      setIsAppAutoFillOpen(false);
    } catch (error) {
      console.error("Error saving student data:", error);
    }
  };

  // আবেদন থেকে সরাসরি ভর্তি নিশ্চিতকরণ
  const handleConfirmAdmissionFromApp = (app: AdmissionApplicationData | any) => {
    setPortalSubTab("forms");
    setFormMode("admission");
    setIsEditing(false);
    setEditingDbId(null);
    const targetCourse = app.course || app.courseName || courseList[0] || DEFAULT_COURSES[0];
    const today = new Date().toISOString().split("T")[0];
    const details = extractPersonalDetailsFromRecord(app);
    setAdmFormNo(getNextAdmFormNo(studentList));
    setStudentId(generateSmartStudentId(targetCourse, today, studentList));
    setAdmissionDate(today);
    setSelectedCourse(targetCourse);
    setCurrentInstituteName(app.currentInstituteName || app.studyingInstitute || app.appliedInstitute || "");
    setSessionYear(app.sessionYear || app.session || "২০২৬-২০২৭");
    setNameBn(details.nameBn);
    setNameEn(details.nameEn);
    setFatherNameBn(details.fatherNameBn);
    setFatherNameEn(details.fatherNameEn);
    setMotherNameBn(details.motherNameBn);
    setMotherNameEn(details.motherNameEn);
    setPhone(details.phone);
    setBirthDate(details.birthDate);
    setStudentPhoto(app.studentPhoto || app.photo || "");
    if (app.instituteExtraFields && app.instituteExtraFields.length > 0) {
      setInstituteExtraFields(app.instituteExtraFields);
    }
    if (app.personalExtraFields && app.personalExtraFields.length > 0) {
      setPersonalExtraFields(app.personalExtraFields);
    }
    setPresentAddress(app.presentAddress || { division: "", district: "", upazila: "", village: "", unionWard: "", postOffice: "" });
    setPermanentAddress(app.permanentAddress || { division: "", district: "", upazila: "", village: "", unionWard: "", postOffice: "" });
    setEducationList(app.educationList && app.educationList.length > 0 ? app.educationList : [{ id: 1, examName: "এসএসসি / দাখিল", institute: "", board: "ঢাকা", passYear: "2024", grade: "" }]);
    
    // আবেদনটির স্ট্যাটাস 'admitted' আপডেট করা
    setApplicationList(prev => prev.map(a => a.id === app.id ? { ...a, status: "admitted" } : a));

    window.scrollTo({ top: 0, behavior: "smooth" });
    triggerToast(`${details.nameBn || "আবেদনকারী"}-এর আবেদন থেকে ভর্তি ফরম প্রস্তুত হয়েছে। ব্যাচ ও চুক্তিভিত্তিক ফি নির্ধারণ করুন।`);
  };

  // Capture 69: সংরক্ষিত আবেদন ফরমসমূহ (lifted state + memory + সকল স্টোরেজ কী) একত্রিত করে সার্চ তালিকা তৈরি
  const searchableApplications = useMemo(() => {
    const mergedMap = new Map<string, any>();
    const mergeUnique = (item: any) => {
      if (!item || typeof item !== "object") return;
      const key = String(
        item.formNo ||
          item.serialNo ||
          item.temporaryId ||
          item.tempId ||
          item.id ||
          ""
      )
        .trim()
        .toUpperCase();
      if (!key) return;
      const existing = mergedMap.get(key);
      const itemDetails = extractPersonalDetailsFromRecord(item);
      if (!existing) {
        mergedMap.set(key, {
          ...item,
          nameBn: itemDetails.nameBn,
          studentNameBn: itemDetails.nameBn,
          nameEn: itemDetails.nameEn,
          studentNameEn: itemDetails.nameEn,
          englishName: itemDetails.nameEn,
          fatherNameBn: itemDetails.fatherNameBn,
          fatherNameEn: itemDetails.fatherNameEn,
          fatherEn: itemDetails.fatherNameEn,
          motherNameBn: itemDetails.motherNameBn,
          motherNameEn: itemDetails.motherNameEn,
          motherEn: itemDetails.motherNameEn,
          phone: itemDetails.phone || item.phone || item.mobile || "",
          mobile: itemDetails.phone || item.mobile || item.phone || "",
          birthDate: itemDetails.birthDate,
          dob: itemDetails.birthDate,
          dateOfBirth: itemDetails.birthDate,
        });
      } else {
        const existingDetails = extractPersonalDetailsFromRecord(existing);
        const mergedNameBn = existingDetails.nameBn || itemDetails.nameBn;
        const mergedNameEn = existingDetails.nameEn || itemDetails.nameEn;
        const mergedFatherBn = existingDetails.fatherNameBn || itemDetails.fatherNameBn;
        const mergedFatherEn = existingDetails.fatherNameEn || itemDetails.fatherNameEn;
        const mergedMotherBn = existingDetails.motherNameBn || itemDetails.motherNameBn;
        const mergedMotherEn = existingDetails.motherNameEn || itemDetails.motherNameEn;
        const mergedPhone = existingDetails.phone || itemDetails.phone;
        const mergedDob = existingDetails.birthDate || itemDetails.birthDate;
        const mergedTempId =
          (existing.temporaryId && existing.temporaryId !== "N/A" ? existing.temporaryId : "") ||
          (existing.tempId && existing.tempId !== "N/A" ? existing.tempId : "") ||
          (item.temporaryId && item.temporaryId !== "N/A" ? item.temporaryId : "") ||
          (item.tempId && item.tempId !== "N/A" ? item.tempId : "") ||
          "";

        // Fill any missing English/DOB/address/tempId fields from secondary source without losing primary fields
        mergedMap.set(key, {
          ...item,
          ...existing,
          temporaryId: mergedTempId || existing.temporaryId || item.temporaryId || "",
          tempId: mergedTempId || existing.tempId || item.tempId || "",
          nameBn: mergedNameBn,
          studentNameBn: mergedNameBn,
          nameEn: mergedNameEn,
          studentNameEn: mergedNameEn,
          englishName: mergedNameEn,
          fatherNameBn: mergedFatherBn,
          fatherNameEn: mergedFatherEn,
          fatherEn: mergedFatherEn,
          motherNameBn: mergedMotherBn,
          motherNameEn: mergedMotherEn,
          motherEn: mergedMotherEn,
          phone: mergedPhone,
          mobile: mergedPhone,
          birthDate: mergedDob,
          dob: mergedDob,
          dateOfBirth: mergedDob,
          studentPhoto: existing.studentPhoto || existing.photo || item.studentPhoto || item.photo || "",
          presentAddress: existing.presentAddress || item.presentAddress,
          permanentAddress: existing.permanentAddress || item.permanentAddress,
          educationList: (existing.educationList && existing.educationList.length > 0) ? existing.educationList : item.educationList,
        });
      }
    };

    if (Array.isArray(applicationList)) {
      applicationList.forEach(mergeUnique);
    }
    try {
      const memApps = loadPermanentData<any[]>(PERMANENT_KEYS.APPS, []);
      if (Array.isArray(memApps)) memApps.forEach(mergeUnique);
    } catch {}
    for (const storageKey of [
      "BIMDT_PERMANENT_APPS_V1",
      "BIMDT_MASTER_APPLICATIONS_V1",
      "BIMDT_SECURE_APPLICATIONS_FINAL_V1",
      "bimdt_applications_database",
      APP_STORAGE_MASTER,
    ]) {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach(mergeUnique);
          }
        }
      } catch {}
    }
    try {
      const masterApps = getMasterData(APP_STORAGE_MASTER);
      if (Array.isArray(masterApps)) {
        masterApps.forEach(mergeUnique);
      }
    } catch {}
    return Array.from(mergedMap.values());
  }, [applicationList]);

  const matchedAutoFillApps = useMemo(() => {
    const q = appAutoFillQuery.trim().toLowerCase();
    if (!q) return searchableApplications.slice(0, 12);
    return searchableApplications
      .filter((app: any) => {
        const tempId = String(app.temporaryId || app.tempId || app.studentId || "").toLowerCase();
        const formNo = String(app.formNo || app.serialNo || app.id || "").toLowerCase();
        const nameBnVal = String(app.nameBn || app.studentNameBn || app.name || "").toLowerCase();
        const nameEnVal = String(app.nameEn || app.studentNameEn || app.englishName || "").toLowerCase();
        const mobileVal = String(app.phone || app.mobile || "").toLowerCase();
        const courseVal = String(app.course || app.courseName || "").toLowerCase();
        return (
          tempId.includes(q) ||
          formNo.includes(q) ||
          nameBnVal.includes(q) ||
          nameEnVal.includes(q) ||
          mobileVal.includes(q) ||
          courseVal.includes(q)
        );
      })
      .slice(0, 15);
  }, [appAutoFillQuery, searchableApplications]);

  // Capture 69 & Capture 03: ১-ক্লিক অটো-পূরণ হ্যান্ডলার (ইংরেজি বিবরণ, জন্ম তারিখ ও সকল অ্যালিয়াসসহ ১০০% সিঙ্ক)
  const handleAutoFillFromApplication = (selectedApp: any) => {
    if (!selectedApp) return;

    // সর্বাধিক সমৃদ্ধ (merged) রেকর্ডটি নিশ্চিত করা
    const appKey = String(
      selectedApp.formNo || selectedApp.serialNo || selectedApp.temporaryId || selectedApp.tempId || selectedApp.id || ""
    )
      .trim()
      .toUpperCase();
    const richMatch = searchableApplications.find((candidate: any) => {
      const cKey = String(
        candidate.formNo || candidate.serialNo || candidate.temporaryId || candidate.tempId || candidate.id || ""
      )
        .trim()
        .toUpperCase();
      return appKey && cKey === appKey;
    });
    const app = richMatch ? { ...selectedApp, ...richMatch } : selectedApp;

    const targetCourse = app.course || app.courseName || courseList[0] || DEFAULT_COURSES[0];
    if (targetCourse && !courseList.includes(targetCourse)) {
      setCourseList((prev) => [...prev, targetCourse]);
    }

    const activeAdmDate = admissionDate || new Date().toISOString().split("T")[0];
    // ভর্তি ফরম সিরিয়াল নং (যেমন: ADM-2026-0001) অক্ষুণ্ণ রাখা
    if (!admFormNo) {
      setAdmFormNo(getNextAdmFormNo(studentList));
    }
    // নির্বাচিত কোর্স অনুযায়ী স্থায়ী শিক্ষার্থী আইডি (যেমন: 2026-DL-01) স্বয়ংক্রিয়ভাবে তৈরি
    setStudentId(generateSmartStudentId(targetCourse, activeAdmDate, studentList));

    setSelectedCourse(targetCourse);
    setCurrentInstituteName(
      app.currentInstituteName || app.studyingInstitute || app.appliedInstitute || ""
    );
    if (app.batchNo || app.batch) {
      setBatchNo(app.batchNo || app.batch);
    }
    if (app.sessionYear || app.session) {
      setSessionYear(app.sessionYear || app.session);
    }

    // ২. ব্যক্তিগত বিবরণ ও জন্ম তারিখ — ফরমের ৪টি ইনপুট (nameEn, fatherNameEn, motherNameEn, birthDate) সহ সকল স্টেট সরাসরি সেট
    const details = extractPersonalDetailsFromRecord(app);
    setNameBn(details.nameBn);
    setNameEn(details.nameEn);
    setFatherNameBn(details.fatherNameBn);
    setFatherNameEn(details.fatherNameEn);
    setMotherNameBn(details.motherNameBn);
    setMotherNameEn(details.motherNameEn);
    setPhone(details.phone);
    setBirthDate(details.birthDate);

    if (app.studentPhoto || app.photo) {
      setStudentPhoto(app.studentPhoto || app.photo);
    }
    if (Array.isArray(app.instituteExtraFields) && app.instituteExtraFields.length > 0) {
      setInstituteExtraFields(app.instituteExtraFields);
    }
    if (Array.isArray(app.personalExtraFields) && app.personalExtraFields.length > 0) {
      setPersonalExtraFields(app.personalExtraFields);
    }

    if (app.presentAddress && typeof app.presentAddress === "object") {
      setPresentAddress({
        division: app.presentAddress.division || "ঢাকা",
        district: app.presentAddress.district || "কিশোরগঞ্জ",
        upazila: app.presentAddress.upazila || "ভৈরব",
        village: app.presentAddress.village || "",
        unionWard: app.presentAddress.unionWard || "",
        postOffice: app.presentAddress.postOffice || ""
      });
    } else if (typeof app.address === "string" && app.address.trim()) {
      setPresentAddress((prev) => ({
        ...prev,
        village: app.address.trim()
      }));
    }

    if (app.permanentAddress && typeof app.permanentAddress === "object") {
      setPermanentAddress({
        division: app.permanentAddress.division || "ঢাকা",
        district: app.permanentAddress.district || "কিশোরগঞ্জ",
        upazila: app.permanentAddress.upazila || "ভৈরব",
        village: app.permanentAddress.village || "",
        unionWard: app.permanentAddress.unionWard || "",
        postOffice: app.permanentAddress.postOffice || ""
      });
    } else if (typeof app.address === "string" && app.address.trim()) {
      setPermanentAddress((prev) => ({
        ...prev,
        village: app.address.trim()
      }));
    }

    if (Array.isArray(app.educationList) && app.educationList.length > 0) {
      setEducationList(app.educationList);
    }

    setAutoFilledFromApp({
      formNo: app.formNo || app.serialNo || "",
      tempId: (app.temporaryId && app.temporaryId !== "N/A" ? app.temporaryId : "") || app.tempId || "",
      nameBn: details.nameBn
    });
    setAppAutoFillQuery("");
    setIsAppAutoFillOpen(false);
    triggerToast("✓ আবেদন ফরম থেকে সকল তথ্য (ইংরেজি নাম, পিতা-মাতার নাম ও জন্ম তারিখসহ) অটো-পূরণ করা হয়েছে!");
  };

  // আবেদন এডিট বাটনে ক্লিক করলে ফর্মে সকল সংরক্ষিত তথ্য লোড (Capture 77)
  const handleEditApplication = (app: AdmissionApplicationData | any) => {
    const details = extractPersonalDetailsFromRecord(app);
    const serial = String(app.serialNo || app.formNo || app.id || "").trim();
    const tempId = String(
      app.temporaryId ||
      app.tempId ||
      (app.studentId && app.studentId !== "N/A" ? app.studentId : "") ||
      ""
    ).trim();

    setPortalSubTab("forms");
    setFormMode("application");
    setIsEditing(false);
    setEditingDbId(null);
    setEditingApplicationSerial(serial);
    setEditingApplicationTempId(tempId || null);

    setAppFormNo(serial);
    setTempStudentId(tempId);
    setPurchaseDate(
      normalizeDateForInput(app.purchaseDate || app.date || app.createdAt) ||
      new Date().toISOString().split("T")[0]
    );
    setSelectedCourse(app.course || app.courseName || app.department || courseList[0]);
    setBatchNo(app.batchNo || app.batch || "১৬তম");
    setSessionYear(app.sessionYear || app.session || "২০২৫-২০২৬");
    setCurrentInstituteName(app.appliedInstitute || app.currentInstituteName || app.studyingInstitute || "");

    setNameBn(details.nameBn);
    setNameEn(details.nameEn);
    setFatherNameBn(details.fatherNameBn);
    setFatherNameEn(details.fatherNameEn);
    setMotherNameBn(details.motherNameBn);
    setMotherNameEn(details.motherNameEn);
    setPhone(details.phone);
    setBirthDate(details.birthDate);
    setStudentPhoto(app.studentPhoto || app.photo || "");
    if (photoInputRef.current) photoInputRef.current.value = "";

    if (Array.isArray(app.instituteExtraFields) && app.instituteExtraFields.length > 0) {
      setInstituteExtraFields(app.instituteExtraFields);
    } else {
      setInstituteExtraFields((prev) => prev.map((f) => ({ ...f, value: "" })));
    }
    if (Array.isArray(app.personalExtraFields) && app.personalExtraFields.length > 0) {
      setPersonalExtraFields(app.personalExtraFields);
    } else {
      setPersonalExtraFields((prev) => prev.map((f) => ({ ...f, value: "" })));
    }
    setPresentAddress(
      app.presentAddress || { division: "", district: "", upazila: "", village: "", unionWard: "", postOffice: "" }
    );
    setPermanentAddress(
      app.permanentAddress || { division: "", district: "", upazila: "", village: "", unionWard: "", postOffice: "" }
    );
    setEducationList(
      Array.isArray(app.educationList) && app.educationList.length > 0
        ? app.educationList
        : [{ id: 1, examName: "এসএসসি / দাখিল", institute: "", board: "ঢাকা", passYear: "2024", grade: "" }]
    );

    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      nameBnInputRef.current?.focus();
    }, 80);
    triggerToast(`আবেদন নং ${serial}-এর তথ্য সম্পাদনার জন্য ফর্মে লোড করা হয়েছে!`);
  };

  // এডিট বাটনে ক্লিক করলে ফর্মে ডাটা লোড
  const handleEdit = (stu: AdmissionStudentData) => {
    const details = extractPersonalDetailsFromRecord(stu);
    setPortalSubTab("forms");
    setFormMode("admission");
    setEditingApplicationSerial(null);
    setEditingApplicationTempId(null);
    setIsEditing(true);
    setEditingDbId(stu.id);
    setAdmFormNo(stu.formSerialNo || getNextAdmFormNo(studentList));
    setStudentId(stu.studentId);
    setAdmissionDate(normalizeDateForInput(stu.admissionDate) || "2026-09-21");
    setBatchNo(stu.batchNo || "১৬তম");
    setSessionYear(stu.sessionYear || "২০২৫-২০২৬");
    setSelectedCourse(stu.course || courseList[0]);
    setSemester(stu.semester || "১ম সেমিস্টার");
    setNameBn(details.nameBn);
    setNameEn(details.nameEn);
    setFatherNameBn(details.fatherNameBn);
    setFatherNameEn(details.fatherNameEn);
    setMotherNameBn(details.motherNameBn);
    setMotherNameEn(details.motherNameEn);
    setPhone(details.phone);
    setBirthDate(details.birthDate);
    setStudentPhoto(stu.studentPhoto || stu.photo || "");
    if (stu.instituteExtraFields && stu.instituteExtraFields.length > 0) {
      setInstituteExtraFields(stu.instituteExtraFields);
    } else {
      setInstituteExtraFields(prev => prev.map(f => ({ ...f, value: "" })));
    }
    if (stu.personalExtraFields && stu.personalExtraFields.length > 0) {
      setPersonalExtraFields(stu.personalExtraFields);
    } else {
      setPersonalExtraFields(prev => prev.map(f => ({ ...f, value: "" })));
    }
    if (stu.feeDurationYears) {
      setFeeDurationYears(stu.feeDurationYears);
    }
    if (stu.feeSectors && stu.feeSectors.length > 0) {
      setFeeSectors(stu.feeSectors);
    }
    setPresentAddress(stu.presentAddress || { division: "", district: "", upazila: "", village: "", unionWard: "", postOffice: "" });
    setPermanentAddress(stu.permanentAddress || { division: "", district: "", upazila: "", village: "", unionWard: "", postOffice: "" });
    setEducationList(stu.educationList && stu.educationList.length > 0 ? stu.educationList : [{ id: 1, examName: "এসএসসি / দাখিল", institute: "", board: "ঢাকা", passYear: "2024", grade: "" }]);
    window.scrollTo({ top: 0, behavior: "smooth" });
    triggerToast(`${stu.nameBn}-এর তথ্য সম্পাদনার জন্য ফর্মে লোড হয়েছে!`);
  };

  // ডিলিট শিক্ষার্থী (ইন-অ্যাপ মডেল ওপেন)
  const handleDelete = (id: any) => {
    const found = studentList.find((s) => s.id === id || (s as any).studentId === id);
    if (found) {
      setStudentToDelete(found);
    }
  };

  const confirmDeleteStudent = () => {
    if (!studentToDelete) return;
    const targetId = studentToDelete.id;
    const targetStudentId = studentToDelete.studentId;
    const updated = studentList.filter((s) => s.id !== targetId && (s as any).studentId !== targetStudentId);
    setStudentList(updated);
    if (editingDbId === targetId) handleReset();
    
    // ট্র্যাশ ফোল্ডারে পাঠানো (Capture 27_4)
    addToTrash('admissions', {
      id: studentToDelete.id || (studentToDelete as any).studentId || `STU-${Date.now()}`,
      title: studentToDelete.nameBangla || (studentToDelete as any).nameEnglish || 'শিক্ষার্থী রেকর্ড',
      subtitle: `আইডি: ${studentToDelete.studentId || studentToDelete.id} | কোর্স: ${(studentToDelete as any).courseName || (studentToDelete as any).course || '-'} | সেশন: ${(studentToDelete as any).session || '-'}`,
      category: 'শিক্ষার্থী ডাটাবেজ',
      badge: (studentToDelete as any).courseName || 'ভর্তি শিক্ষার্থী',
      originalData: { type: 'student', data: studentToDelete },
    });

    try {
      localStorage.setItem("BIMDT_SECURE_ADMISSIONS_FINAL_V1", JSON.stringify(updated));
      localStorage.setItem("BIMDT_PERMANENT_ADMISSIONS_V3", JSON.stringify(updated));
      localStorage.setItem("bimdt_student_profiles_v2", JSON.stringify(updated));
      localStorage.setItem("bimdt_student_profiles", JSON.stringify(updated));
      localStorage.setItem("bimdt_students_database", JSON.stringify(updated));
      localStorage.setItem("bimdt_complete_admission_db", JSON.stringify(updated));
      localStorage.setItem("bimdt_student_records", JSON.stringify(updated));
      localStorage.setItem("admitted_students", JSON.stringify(updated));
      localStorage.setItem("erp_students_list", JSON.stringify(updated));
      localStorage.setItem("erp_iht_students_db", JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("bimdt_students_updated", { detail: updated }));
      window.dispatchEvent(new Event("bimdt_student_database_updated"));
      window.dispatchEvent(new Event("storage"));
    } catch (e) {
      console.error(e);
    }
    triggerToast("শিক্ষার্থীর তথ্য ট্র্যাশ ফোল্ডারে পাঠানো হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)!");
    setStudentToDelete(null);
  };

  // আবেদন ডিলিট (ক্যাপচার ২৩_৫ অনুযায়ী ইন-অ্যাপ নিশ্চিতকরণ)
  const handleDeleteApplication = (appOrId: AdmissionApplicationData | any) => {
    if (typeof appOrId === "object" && appOrId !== null) {
      setApplicationToDelete(appOrId);
    } else {
      const found = applicationList.find((a: any) => a.id === appOrId || a.formNo === appOrId);
      if (found) {
        setApplicationToDelete(found);
      }
    }
  };

  // আবেদন ডিলিট চূড়ান্ত নিশ্চিতকরণ
  const confirmDeleteApplication = () => {
    if (!applicationToDelete) return;
    const targetId = applicationToDelete.id;
    const targetFormNo = applicationToDelete.formNo;

    const updated = applicationList.filter(
      (a: any) => a.id !== targetId && a.formNo !== targetFormNo
    );

    setApplicationList(updated);

    // ট্র্যাশ ফোল্ডারে পাঠানো (Capture 27_4)
    addToTrash('admissions', {
      id: applicationToDelete.id || applicationToDelete.formNo || `APP-${Date.now()}`,
      title: (applicationToDelete as any).applicantNameBangla || applicationToDelete.applicantName || 'ভর্তি আবেদনপত্র',
      subtitle: `ফরম নং: ${applicationToDelete.formNo} | কোর্স: ${(applicationToDelete as any).course || '-'} | ফোন: ${(applicationToDelete as any).mobile || '-'}`,
      category: 'ভর্তি আবেদন',
      badge: applicationToDelete.formNo,
      originalData: { type: 'application', data: applicationToDelete },
    });

    try {
      localStorage.setItem("BIMDT_SECURE_APPLICATIONS_FINAL_V1", JSON.stringify(updated));
      localStorage.setItem("BIMDT_PERMANENT_APPLICATIONS_V3", JSON.stringify(updated));
      localStorage.setItem("bimdt_applications_database_v2", JSON.stringify(updated));
      localStorage.setItem("bimdt_applications_database", JSON.stringify(updated));
      localStorage.setItem("bimdt_student_applications", JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("bimdt_applications_updated", { detail: updated }));
      window.dispatchEvent(
        new CustomEvent("studentDatabaseUpdated", {
          detail: { removedId: targetFormNo || targetId, type: "temporary" }
        })
      );
      window.dispatchEvent(new Event("bimdt_student_database_updated"));
      window.dispatchEvent(new Event("storage"));
    } catch (e) {
      console.error("Failed to update application storage:", e);
    }

    triggerToast(`আবেদনকারী "${(applicationToDelete as any).nameBn || applicationToDelete.formNo}"-এর আবেদনটি ট্র্যাশ ফোল্ডারে সংরক্ষিত হয়েছে!`);
    setApplicationToDelete(null);
  };

  // ট্র্যাশ ফোল্ডার থেকে রিস্টোর হ্যান্ডলার (Capture 27_4)
  const handleRestoreAdmission = (record: TrashRecord) => {
    try {
      if (record.originalData?.type === 'student') {
        const student = record.originalData.data;
        const updated = [student, ...studentList.filter((s) => s.id !== student.id && (s as any).studentId !== student.studentId)];
        setStudentList(updated);
        localStorage.setItem("BIMDT_SECURE_ADMISSIONS_FINAL_V1", JSON.stringify(updated));
        localStorage.setItem("BIMDT_PERMANENT_ADMISSIONS_V3", JSON.stringify(updated));
        localStorage.setItem("bimdt_student_profiles_v2", JSON.stringify(updated));
        localStorage.setItem("bimdt_student_profiles", JSON.stringify(updated));
        localStorage.setItem("bimdt_students_database", JSON.stringify(updated));
        localStorage.setItem("bimdt_complete_admission_db", JSON.stringify(updated));
        localStorage.setItem("bimdt_student_records", JSON.stringify(updated));
        localStorage.setItem("admitted_students", JSON.stringify(updated));
        localStorage.setItem("erp_students_list", JSON.stringify(updated));
        localStorage.setItem("erp_iht_students_db", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("bimdt_students_updated", { detail: updated }));
        window.dispatchEvent(new Event("bimdt_student_database_updated"));
        window.dispatchEvent(new Event("storage"));
        triggerToast(`শিক্ষার্থী "${record.title}" সফলভাবে ডাটাবেজে সক্রিয় করা হয়েছে!`);
        return true;
      } else if (record.originalData?.type === 'application') {
        const application = record.originalData.data;
        const updated = [application, ...applicationList.filter((a: any) => a.id !== application.id && a.formNo !== application.formNo)];
        setApplicationList(updated);
        localStorage.setItem("BIMDT_SECURE_APPLICATIONS_FINAL_V1", JSON.stringify(updated));
        localStorage.setItem("BIMDT_PERMANENT_APPLICATIONS_V3", JSON.stringify(updated));
        localStorage.setItem("bimdt_applications_database_v2", JSON.stringify(updated));
        localStorage.setItem("bimdt_applications_database", JSON.stringify(updated));
        localStorage.setItem("bimdt_student_applications", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("bimdt_applications_updated", { detail: updated }));
        window.dispatchEvent(new Event("bimdt_student_database_updated"));
        window.dispatchEvent(new Event("storage"));
        triggerToast(`আবেদন "${record.title}" সফলভাবে ডাটাবেজে সক্রিয় করা হয়েছে!`);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Error restoring admission item:", e);
      return false;
    }
  };

  // আবেদন ফরম প্রিন্ট স্লিপ
  const handlePrintApplication = (app: AdmissionApplicationData) => {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজার সেটিংস থেকে পপ-আপ অনুমোদন করুন।");
      return;
    }
    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <title>ভর্তি আবেদন পত্র - ${app.formNo}</title>
        <meta charset="utf-8" />
        <style>
          @page { size: A4 portrait; margin: 12mm 15mm; }
          body { font-family: 'SolaimanLipi', 'Kalpurush', 'Hind Siliguri', sans-serif, system-ui; font-size: 11pt; color: #0f172a; padding: 12px; margin: 0; line-height: 1.5; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px; }
          .header h1 { font-size: 18pt; margin: 0 0 3px 0; color: #1e3a8a; font-weight: bold; }
          .header p { margin: 2px 0; font-size: 10pt; color: #475569; }
          .title-pill { background: #b45309; color: white; display: inline-block; padding: 4px 22px; border-radius: 4px; font-weight: bold; font-size: 11pt; margin: 8px 0 3px 0; letter-spacing: 0.5px; }
          .meta-box { display: flex; justify-content: space-between; background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; padding: 8px 14px; margin-bottom: 14px; font-size: 10.5pt; font-weight: 600; color: #78350f; }
          .section-title { font-size: 11pt; font-weight: bold; color: #1e3a8a; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 3px; margin: 14px 0 8px 0; }
          .info-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
          .info-table td { padding: 5px 8px; font-size: 10pt; vertical-align: top; }
          .info-table td.label { font-weight: bold; color: #334155; width: 25%; }
          .info-table td.val { color: #0f172a; }
          .alert-box { background: #fef2f2; border: 1px solid #fecaca; padding: 10px; border-radius: 6px; font-size: 9.5pt; color: #991b1b; margin-top: 15px; }
          .signs { margin-top: 60px; display: flex; justify-content: space-between; padding: 0 20px; }
          .sign-box { border-top: 1px dashed #334155; width: 160px; text-align: center; font-size: 9pt; padding-top: 4px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি</h1>
          <p>লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮ | ইমেইল: info.bimdt@gmail.com</p>
          <div class="title-pill">প্রাথমিক শিক্ষার্থী ভর্তি আবেদন পত্র ও রসিদ</div>
        </div>

        <div style="display: flex; gap: 14px; align-items: stretch; margin-bottom: 14px;">
          <div style="flex: 1;">
            <div class="meta-box" style="margin-bottom: 0; height: 100%; display: flex; flex-direction: column; justify-content: space-around;">
              <div style="display: flex; justify-content: space-between; gap: 10px;">
                <div>আবেদন ফরম সিরিয়াল নং: <strong style="font-family: monospace;">${app.formNo}</strong></div>
                <div>অস্থায়ী আইডি নং: <strong style="font-family: monospace; color: #92400e;">${app.temporaryId || app.tempId || app.studentId || "N/A"}</strong></div>
              </div>
              <div style="display: flex; justify-content: space-between; gap: 10px;">
                <div>কোর্স: <strong>${app.course}</strong></div>
                <div>শিক্ষাবর্ষ: <strong>${app.sessionYear}</strong> | তারিখ: <strong>${app.purchaseDate}</strong></div>
              </div>
            </div>
          </div>
          <!-- 35mm x 45mm পাসপোর্ট ছবি বক্স -->
          <div style="width: 100px; height: 125px; border: 1.5px solid #b45309; border-radius: 4px; overflow: hidden; background: #fffbeb; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            ${app.studentPhoto ? `<img src="${app.studentPhoto}" style="width: 100%; height: 100%; object-fit: cover;" />` : `<div style="text-align: center; color: #b45309; font-size: 8pt; font-weight: bold; line-height: 1.3;">পাসপোর্ট সাইজ<br/>ছবি</div>`}
          </div>
        </div>

        <div class="section-title">ব্যক্তিগত ও অভিভাবকের বিবরণ</div>
        <table class="info-table">
          <tr>
            <td class="label">আবেদনকারীর নাম (বাংলা):</td>
            <td class="val"><strong>${app.nameBn}</strong></td>
            <td class="label">Name (English):</td>
            <td class="val"><strong>${app.nameEn || "-"}</strong></td>
          </tr>
          <tr>
            <td class="label">পিতার নাম:</td>
            <td class="val">${app.fatherNameBn || "-"}</td>
            <td class="label">মাতার নাম:</td>
            <td class="val">${app.motherNameBn || "-"}</td>
          </tr>
          <tr>
            <td class="label">মোবাইল নম্বর:</td>
            <td class="val" style="font-family: monospace;"><strong>${app.phone}</strong></td>
            <td class="label">আবেদনের স্থিতি:</td>
            <td class="val"><strong style="color: #b45309;">প্রাথমিক আবেদন গৃহীত</strong></td>
          </tr>
        </table>

        <div class="section-title">ঠিকানা</div>
        <div style="font-size: 10pt; line-height: 1.6; background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 12px; border-radius: 6px;">
          <div><strong>বর্তমান ঠিকানা:</strong> গ্রাম/বাসা: ${app.presentAddress?.village || "-"}, ডাকঘর: ${app.presentAddress?.postOffice || "-"}, উপজেলা: ${app.presentAddress?.upazila || "-"}, জেলা: ${app.presentAddress?.district || "-"}</div>
          <div><strong>স্থায়ী ঠিকানা:</strong> গ্রাম/বাসা: ${app.permanentAddress?.village || "-"}, ডাকঘর: ${app.permanentAddress?.postOffice || "-"}, উপজেলা: ${app.permanentAddress?.upazila || "-"}, জেলা: ${app.permanentAddress?.district || "-"}</div>
        </div>

        <div class="alert-box">
          <strong>⚠️ ভর্তি প্রার্থীদের জ্ঞাতব্য:</strong> এটি শুধুমাত্র প্রাথমিক আবেদন পত্র। ভর্তি কমিটির সাক্ষাৎকার ও নথি যাচাইয়ের পর চূড়ান্ত ভর্তি নিশ্চিত করা হবে। ভর্তি নিশ্চিত হওয়ার পর স্থায়ী শিক্ষার্থী আইডি (STU-XXXX), নির্ধারিত ব্যাচ, সেমিস্টার ও ৪ বছরের চুক্তিভিত্তিক ফি কাঠামো ধার্য করা হবে।
        </div>

        <div class="signs">
          <div class="sign-box">আবেদনকারীর স্বাক্ষর</div>
          <div class="sign-box">ভর্তি কমিটির স্বাক্ষর</div>
          <div class="sign-box">অধ্যক্ষ / পরিচালক</div>
        </div>
      </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 400);
  };

  // কোর্স ভিত্তিক প্রিন্ট মেমো তৈরি
  const handlePrint = (stu: AdmissionStudentData) => {
    const printDurationYears = stu.feeDurationYears || 4;
    const printFeeSectors = stu.feeSectors && stu.feeSectors.length > 0 ? stu.feeSectors : feeSectors;
    const printTotalContractFee = stu.totalContractFee ?? printFeeSectors.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const printTotalMonths = printDurationYears * 12;
    const printTotalSemesters = printDurationYears * 2;
    const printMonthlyFeeAvg = printTotalMonths > 0 ? Math.round(printTotalContractFee / printTotalMonths) : 0;
    const printSemesterFeeAvg = printTotalSemesters > 0 ? Math.round(printTotalContractFee / printTotalSemesters) : 0;
    const printYearlyFeeAvg = printDurationYears > 0 ? Math.round(printTotalContractFee / printDurationYears) : 0;

    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("পপ-আপ উইন্ডো ব্লক করা হয়েছে। দয়া করে ব্রাউজার সেটিংস থেকে পপ-আপ অনুমোদন করুন।");
      return;
    }
    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <title>ভর্তি ফরম - ${stu.studentId}</title>
        <meta charset="utf-8" />
        <style>
          @page { size: A4 portrait; margin: 10mm 12mm; }
          body { font-family: 'SolaimanLipi', 'Kalpurush', 'Hind Siliguri', sans-serif, system-ui; font-size: 10.5pt; color: #0f172a; padding: 12px; margin: 0; line-height: 1.45; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
          .header h1 { font-size: 18pt; margin: 0 0 3px 0; color: #1e3a8a; font-weight: bold; }
          .header p { margin: 2px 0; font-size: 10pt; color: #475569; }
          .title-pill { background: #1e3a8a; color: white; display: inline-block; padding: 4px 22px; border-radius: 4px; font-weight: bold; font-size: 11pt; margin: 8px 0 3px 0; letter-spacing: 0.5px; }
          .meta-box { display: flex; justify-content: space-between; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 12px; margin-bottom: 12px; font-size: 10pt; font-weight: 600; }
          .meta-item { display: flex; gap: 4px; }
          .section-title { font-size: 11pt; font-weight: bold; color: #1e3a8a; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 3px; margin: 12px 0 6px 0; text-transform: uppercase; }
          .info-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
          .info-table td { padding: 4px 6px; font-size: 10pt; vertical-align: top; }
          .info-table td.label { font-weight: bold; color: #334155; width: 22%; }
          .info-table td.val { color: #0f172a; }
          .grid-address { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 10px; }
          .address-card { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; font-size: 9.5pt; }
          .address-card h4 { margin: 0 0 4px 0; font-size: 10pt; color: #1e3a8a; font-weight: bold; }
          table.data-table { width: 100%; border-collapse: collapse; margin-top: 6px; margin-bottom: 12px; }
          table.data-table th, table.data-table td { border: 1px solid #94a3b8; padding: 5px 8px; text-align: left; font-size: 9.5pt; }
          table.data-table th { background: #f1f5f9; color: #1e293b; font-weight: bold; text-align: center; }
          .footer-note { font-size: 8.5pt; color: #64748b; margin-top: 14px; border-top: 1px dashed #cbd5e1; padding-top: 5px; }
          .signs { margin-top: 55px; display: flex; justify-content: space-between; padding: 0 20px; }
          .sign-box { border-top: 1px dashed #334155; width: 150px; text-align: center; font-size: 9pt; padding-top: 4px; font-weight: bold; color: #1e293b; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি</h1>
          <p>লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮ | ইমেইল: info.bimdt@gmail.com</p>
          <div class="title-pill">অফিসিয়াল ভর্তি আবেদন ও নিবন্ধন পত্র</div>
        </div>

        <div style="display: flex; gap: 14px; align-items: stretch; margin-bottom: 12px;">
          <div style="flex: 1;">
            <div class="meta-box" style="margin-bottom: 0; height: 100%; display: flex; flex-direction: column; justify-content: space-around;">
              <div style="display: flex; justify-content: space-between;">
                <div class="meta-item"><span>আইডি:</span> <strong style="font-family: monospace;">${stu.studentId}</strong></div>
                <div class="meta-item"><span>ভর্তি ফরম নং:</span> <strong style="font-family: monospace;">${stu.formSerialNo || "-"}</strong></div>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <div class="meta-item"><span>কোর্স:</span> <strong>${stu.course}</strong></div>
                <div class="meta-item"><span>সেশন:</span> <strong>${stu.sessionYear}</strong></div>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <div class="meta-item"><span>ব্যাচ:</span> <strong>${stu.batchNo}</strong></div>
                <div class="meta-item"><span>সেমিস্টার:</span> <strong>${stu.semester}</strong></div>
              </div>
            </div>
          </div>
          <!-- 35mm x 45mm পাসপোর্ট ছবি বক্স -->
          <div style="width: 100px; height: 125px; border: 1.5px solid #1e3a8a; border-radius: 4px; overflow: hidden; background: #f8fafc; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            ${(stu.studentPhoto || stu.photo) ? `<img src="${stu.studentPhoto || stu.photo}" style="width: 100%; height: 100%; object-fit: cover;" />` : `<div style="text-align: center; color: #94a3b8; font-size: 8pt; font-weight: bold; line-height: 1.3;">পাসপোর্ট সাইজ<br/>ছবি</div>`}
          </div>
        </div>
        ${
          stu.instituteExtraFields && stu.instituteExtraFields.length > 0
            ? `<div style="display: flex; flex-wrap: wrap; gap: 12px; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 12px; margin-top: -6px; margin-bottom: 12px; font-size: 9.5pt;">
                ${stu.instituteExtraFields.map(f => `<div><span>${f.label}:</span> <strong style="color: #1e3a8a;">${f.value || "-"}</strong></div>`).join("")}
               </div>`
            : ""
        }

        <div class="section-title">ব্যক্তিগত ও অভিভাবকের বিবরণ</div>
        <table class="info-table">
          <tr>
            <td class="label">শিক্ষার্থীর নাম (বাংলা):</td>
            <td class="val"><strong>${stu.nameBn}</strong></td>
            <td class="label">Name (English):</td>
            <td class="val"><strong>${stu.nameEn || "-"}</strong></td>
          </tr>
          <tr>
            <td class="label">পিতার নাম (বাংলা):</td>
            <td class="val">${stu.fatherNameBn || "-"}</td>
            <td class="label">Father's Name (En):</td>
            <td class="val">${stu.fatherNameEn || "-"}</td>
          </tr>
          <tr>
            <td class="label">মাতার নাম (বাংলা):</td>
            <td class="val">${stu.motherNameBn || "-"}</td>
            <td class="label">Mother's Name (En):</td>
            <td class="val">${stu.motherNameEn || "-"}</td>
          </tr>
          <tr>
            <td class="label">মোবাইল নম্বর:</td>
            <td class="val" style="font-family: monospace;"><strong>${stu.phone}</strong></td>
            <td class="label">ভর্তির তারিখ:</td>
            <td class="val">${stu.admissionDate}</td>
          </tr>
          ${
            stu.personalExtraFields && stu.personalExtraFields.length > 0
              ? `<tr>
                  <td colspan="4" style="padding-top: 6px;">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; background: #f8fafc; border: 1px dashed #cbd5e1; padding: 6px 10px; border-radius: 4px;">
                      ${stu.personalExtraFields.map(f => `<div><span style="color:#475569; font-weight:bold;">${f.label}:</span> <strong>${f.value || "-"}</strong></div>`).join("")}
                    </div>
                  </td>
                </tr>`
              : ""
          }
        </table>

        <div class="section-title">ঠিকানার বিবরণ</div>
        <div class="grid-address">
          <div class="address-card">
            <h4>বর্তমান ঠিকানা (Present Address)</h4>
            <div>গ্রাম/বাসা: ${stu.presentAddress?.village || "-"}</div>
            <div>ওয়ার্ড/ইউনিয়ন: ${stu.presentAddress?.unionWard || "-"}</div>
            <div>ডাকঘর/কোড: ${stu.presentAddress?.postOffice || "-"}</div>
            <div>উপজেলা/থানা: ${stu.presentAddress?.upazila || "-"}, জেলা: ${stu.presentAddress?.district || "-"}, বিভাগ: ${stu.presentAddress?.division || "-"}</div>
          </div>
          <div class="address-card">
            <h4>স্থায়ী ঠিকানা (Permanent Address)</h4>
            <div>গ্রাম/বাসা: ${stu.permanentAddress?.village || "-"}</div>
            <div>ওয়ার্ড/ইউনিয়ন: ${stu.permanentAddress?.unionWard || "-"}</div>
            <div>ডাকঘর/কোড: ${stu.permanentAddress?.postOffice || "-"}</div>
            <div>উপজেলা/থানা: ${stu.permanentAddress?.upazila || "-"}, জেলা: ${stu.permanentAddress?.district || "-"}, বিভাগ: ${stu.permanentAddress?.division || "-"}</div>
          </div>
        </div>

        <div class="section-title">শিক্ষাগত যোগ্যতার বিবরণ</div>
        <table class="data-table">
          <thead>
            <tr>
              <th style="width: 22%;">পরীক্ষার নাম</th>
              <th>প্রতিষ্ঠান / স্কুল-কলেজ</th>
              <th style="width: 15%; text-align:center;">বোর্ড</th>
              <th style="width: 12%; text-align:center;">পাশের সন</th>
              <th style="width: 14%; text-align:center;">প্রাপ্ত গ্রেড/জিপিএ</th>
            </tr>
          </thead>
          <tbody>
            ${
              stu.educationList && stu.educationList.length > 0
                ? stu.educationList.map(e => `
                    <tr>
                      <td><strong>${e.examName}</strong></td>
                      <td>${e.institute || "-"}</td>
                      <td style="text-align:center;">${e.board}</td>
                      <td style="text-align:center; font-family: monospace;">${e.passYear}</td>
                      <td style="text-align:center; font-weight:bold; font-family: monospace;">${e.grade || "-"}</td>
                    </tr>
                  `).join("")
                : `<tr><td colspan="5" style="text-align:center; color:#94a3b8;">কোনো তথ্য পাওয়া যায়নি</td></tr>`
            }
          </tbody>
        </table>

        <div class="section-title">৫. চুক্তিভিত্তিক ফি কাঠামো ও কিস্তির বিবরণ</div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 8px; text-align: center;">
          <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 6px 4px;">
            <div style="font-size: 8pt; color: #1e40af; font-weight:600;">সর্বমোট চুক্তি ফি</div>
            <div style="font-size: 11pt; font-weight: bold; color: #1e3a8a; font-family: monospace;">৳ ${printTotalContractFee.toLocaleString('bn-BD')}</div>
            <div style="font-size: 7.5pt; color: #64748b;">সকল খাতের মোট</div>
          </div>
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 6px 4px;">
            <div style="font-size: 8pt; color: #166534; font-weight:600;">মাসিক গড় ফি (${printTotalMonths} মাস)</div>
            <div style="font-size: 11pt; font-weight: bold; color: #15803d; font-family: monospace;">৳ ${printMonthlyFeeAvg.toLocaleString('bn-BD')}</div>
            <div style="font-size: 7.5pt; color: #64748b;">প্রতি মাসের গড় কিস্তি</div>
          </div>
          <div style="background: #faf5ff; border: 1px solid #e9d5ff; border-radius: 6px; padding: 6px 4px;">
            <div style="font-size: 8pt; color: #6b21a8; font-weight:600;">সেমিস্টার গড় (${printTotalSemesters} সেমিস্টার)</div>
            <div style="font-size: 11pt; font-weight: bold; color: #7e22ce; font-family: monospace;">৳ ${printSemesterFeeAvg.toLocaleString('bn-BD')}</div>
            <div style="font-size: 7.5pt; color: #64748b;">প্রতি সেমিস্টার গড়</div>
          </div>
          <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; padding: 6px 4px;">
            <div style="font-size: 8pt; color: #92400e; font-weight:600;">বাৎসরিক গড় (${printDurationYears} বছর)</div>
            <div style="font-size: 11pt; font-weight: bold; color: #b45309; font-family: monospace;">৳ ${printYearlyFeeAvg.toLocaleString('bn-BD')}</div>
            <div style="font-size: 7.5pt; color: #64748b;">প্রতি বছর ব্যয়</div>
          </div>
        </div>

        <table class="data-table" style="margin-top: 4px; margin-bottom: 8px;">
          <thead>
            <tr>
              <th style="width: 35%;">খাতের নাম (Fee Sector)</th>
              <th style="width: 25%; text-align:right;">নির্ধারিত ফি (টাকা)</th>
              <th>বিবরণ / নোট (Note)</th>
            </tr>
          </thead>
          <tbody>
            ${
              printFeeSectors.map(s => `
                <tr>
                  <td><strong>${s.sectorName}</strong></td>
                  <td style="text-align:right; font-family: monospace; font-weight:bold;">৳ ${Number(s.amount || 0).toLocaleString('bn-BD')}</td>
                  <td style="color: #475569;">${s.note || "-"}</td>
                </tr>
              `).join("")
            }
          </tbody>
          <tfoot>
            <tr style="background: #f8fafc; font-weight: bold;">
              <td>সর্বমোট চুক্তিভিত্তিক ফি</td>
              <td style="text-align:right; font-family: monospace; color: #1e3a8a; font-size: 10pt;">৳ ${printTotalContractFee.toLocaleString('bn-BD')}</td>
              <td style="color: #64748b; font-size: 8.5pt;">${printFeeSectors.length} টি খাতের মোট চুক্তি ফি</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer-note">
          * অঙ্গীকারনামা: আমি এই মর্মে নিশ্চয়তা প্রদান করছি যে, ফরমে উল্লিখিত সকল তথ্য সঠিক ও সত্য। কোনো ভুল বা অসত্য তথ্য প্রমাণিত হলে আমার ভর্তি বাতিল বলে গণ্য হবে।
        </div>

        <div class="signs">
          <div class="sign-box">শিক্ষার্থীর স্বাক্ষর</div>
          <div class="sign-box">অভিভাবকের স্বাক্ষর</div>
          <div class="sign-box">অধ্যক্ষ / পরিচালক</div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div className="max-w-7xl mx-auto p-4 text-xs font-sans text-slate-800">
      {/* ফ্লোটিং অ্যালার্ট / টোস্ট */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 border border-indigo-500 text-xs font-bold animate-pulse">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="w-full flex flex-col space-y-6" style={{ display: "flex", flexDirection: "column", width: "100%", gap: "24px" }}>
        
        {/* =========================================================================
             টপ হেডার ও ৪টি মূল সাব-ট্যাব নেভিগেশন বার
           ========================================================================= */}
        <div className="w-full bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 rounded-3xl border border-indigo-700/50 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  কেন্দ্রীভূত ভর্তি ও প্রশংসাপত্র পোর্টাল
                </span>
                <span className="text-xs text-indigo-300">•</span>
                <span className="text-xs text-slate-300">শিক্ষাবর্ষ ২০২৬-২০২৭</span>
              </div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <UserPlus className="text-emerald-400" size={22} />
                <span>ভর্তি ও আবেদন পোর্টাল</span>
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                ভর্তি ও আবেদন ফরম, সমন্বিত শিক্ষার্থী ডাটাবেজ, অফিশিয়াল প্রশংসাপত্র জেনারেটর এবং প্রতিষ্ঠান সেটিংস
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="bg-slate-950/70 border border-indigo-500/30 px-3 py-1.5 rounded-xl text-xs flex items-center gap-2">
                <span className="text-slate-400 font-semibold">ভর্তি:</span>
                <span className="text-emerald-400 font-bold font-mono">{studentList.length} জন</span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-400 font-semibold">আবেদন:</span>
                <span className="text-amber-400 font-bold font-mono">{applicationList.length} টি</span>
              </div>

              {/* Dedicated Folder button: [📁 ট্র্যাশ ফোল্ডার (রিস্টোর বিন)] (Capture 27_4) */}
              <ModuleTrashButton
                moduleKey="admissions"
                onClick={() => setIsTrashOpen(true)}
              />

              <button
                type="button"
                onClick={toggleFullScreen}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-500/40 bg-indigo-950/60 hover:bg-indigo-900/60 text-white font-bold transition cursor-pointer text-xs shadow-xs"
                title={isFullScreen ? "ফুলস্ক্রিন থেকে বের হন (Esc)" : "সম্পূর্ণ স্ক্রিন জুড়ে দেখুন"}
              >
                {isFullScreen ? (
                  <>
                    <Minimize size={14} className="text-rose-400" />
                    <span>Leave Screen</span>
                  </>
                ) : (
                  <>
                    <Maximize size={14} className="text-emerald-400" />
                    <span>Full Screen</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setUseIndexedDbPortal(!useIndexedDbPortal)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition cursor-pointer text-xs font-bold shadow-xs ${
                  useIndexedDbPortal
                    ? "bg-emerald-600 border-emerald-400 text-white shadow-emerald-900/30"
                    : "border-emerald-500/40 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-200"
                }`}
                title="গ্যারান্টিড মাস্টার স্টোরেজ পোর্টাল ভিউ"
              >
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>{useIndexedDbPortal ? "পূর্ণাঙ্গ ভিউতে ফিরুন" : "গ্যারান্টিড মাস্টার পোর্টাল"}</span>
              </button>
            </div>
          </div>
        </div>

        {useIndexedDbPortal ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-2">
            <AdmissionPortalGuaranteed />
          </div>
        ) : (
          <>
            {/* ৪টি অ্যাক্টিভ সাব-ট্যাব বাটন বার */}
        <div className="w-full bg-white rounded-2xl border border-slate-200 p-2 shadow-xs">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setPortalSubTab("forms")}
              className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-3 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer ${
                portalSubTab === "forms"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <UserPlus size={17} className={portalSubTab === "forms" ? "text-emerald-300" : "text-indigo-600"} />
              <span>ট্যাব ১: ভর্তি ও আবেদন ফরম</span>
            </button>

            <button
              type="button"
              onClick={() => {
                // নিরাপদ নন-ডেস্ট্রাক্টিভ মার্জ: লাইভ লিফটেড স্টেট কখনোই খালি বা পুরোনো কী দিয়ে ওভাররাইট করা হবে না
                try {
                  const candidateStudentKeys = [
                    "BIMDT_PERMANENT_ADMS_V1",
                    "BIMDT_MASTER_ADMISSIONS_V1",
                    "BIMDT_SECURE_ADMISSIONS_FINAL_V1",
                    "bimdt_student_profiles",
                    "bimdt_students_database",
                  ];
                  const mergedStudentsMap = new Map<string, any>();
                  studentList.forEach((s: any) => {
                    const k = String(s.studentId || s.id || "").trim();
                    if (k) mergedStudentsMap.set(k, s);
                  });
                  let foundExtraStudents = false;
                  for (const key of candidateStudentKeys) {
                    try {
                      const raw = localStorage.getItem(key);
                      if (!raw) continue;
                      const parsed = JSON.parse(raw);
                      if (Array.isArray(parsed)) {
                        parsed.forEach((s: any, idx: number) => {
                          if (!s || typeof s !== "object") return;
                          const k = String(s.studentId || s.id || "").trim();
                          if (k && !mergedStudentsMap.has(k)) {
                            foundExtraStudents = true;
                            mergedStudentsMap.set(k, {
                              ...s,
                              studentId: s.studentId || s.id,
                              nameBn: s.nameBn || s.studentNameBn || s.name || "",
                              studentPhoto: s.studentPhoto || s.photo || "",
                              photo: s.studentPhoto || s.photo || "",
                              formSerialNo: s.formSerialNo || s.serialNo || `ADM-2026-${String(idx + 1).padStart(4, "0")}`
                            });
                          }
                        });
                      }
                    } catch {}
                  }
                  if (foundExtraStudents) {
                    setStudentList(Array.from(mergedStudentsMap.values()));
                  }

                  const candidateAppKeys = [
                    "BIMDT_PERMANENT_APPS_V1",
                    "BIMDT_MASTER_APPLICATIONS_V1",
                    "BIMDT_SECURE_APPLICATIONS_FINAL_V1",
                    "bimdt_applications_database",
                  ];
                  const mergedAppsMap = new Map<string, any>();
                  applicationList.forEach((a: any) => {
                    const k = String(a.formNo || a.serialNo || a.id || "").trim();
                    if (k) mergedAppsMap.set(k, a);
                  });
                  let foundExtraApps = false;
                  for (const key of candidateAppKeys) {
                    try {
                      const raw = localStorage.getItem(key);
                      if (!raw) continue;
                      const parsed = JSON.parse(raw);
                      if (Array.isArray(parsed)) {
                        parsed.forEach((a: any) => {
                          if (!a || typeof a !== "object") return;
                          const k = String(a.formNo || a.serialNo || a.id || "").trim();
                          if (k && !mergedAppsMap.has(k)) {
                            foundExtraApps = true;
                            mergedAppsMap.set(k, a);
                          }
                        });
                      }
                    } catch {}
                  }
                  if (foundExtraApps) {
                    setApplicationList(Array.from(mergedAppsMap.values()));
                  }
                } catch (e) {
                  console.error(e);
                }
                setPortalSubTab("database");
              }}
              className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-3 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer ${
                portalSubTab === "database"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Users size={17} className={portalSubTab === "database" ? "text-amber-300" : "text-indigo-600"} />
              <span>ট্যাব ২: শিক্ষার্থী ও আবেদন ডাটাবেজ</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                portalSubTab === "database" ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
              }`}>
                {studentList.length + applicationList.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPortalSubTab("testimonial")}
              className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-3 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer ${
                portalSubTab === "testimonial"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <FileText size={17} className={portalSubTab === "testimonial" ? "text-cyan-300" : "text-indigo-600"} />
              <span>ট্যাব ৩: প্রশংসাপত্র পোর্টাল</span>
            </button>

            <button
              type="button"
              onClick={() => setPortalSubTab("settings")}
              className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-3 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer ${
                portalSubTab === "settings"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Building2 size={17} className={portalSubTab === "settings" ? "text-pink-300" : "text-indigo-600"} />
              <span>ট্যাব ৪: প্রতিষ্ঠান সেটিংস (হেডার/লোগো)</span>
            </button>
          </div>
        </div>

        {/* =========================================================================
             ট্যাব ১: ভর্তি ও আবেদন ফরম (ডুয়াল মোড ড্রপডাউন সহ)
           ========================================================================= */}
        {portalSubTab === "forms" && (
          <div className="space-y-6">
            {/* ডুয়াল ড্রপডাউন সিলেক্টর */}
            <div className="w-full bg-slate-900 text-white p-4 rounded-2xl border border-indigo-700/50 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers size={18} className="text-emerald-400" />
                <span className="text-xs sm:text-sm font-bold text-indigo-100">
                  ফরমের ধরণ নির্বাচন করুন (Dual Form Mode):
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={formMode}
                  onChange={(e) => handleFormModeChange(e.target.value as "admission" | "application")}
                  className="bg-indigo-950 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-indigo-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer shadow"
                >
                  <option value="admission">নতুন শিক্ষার্থীর ভর্তির ফরম (Full Admission Mode)</option>
                  <option value="application">নতুন শিক্ষার্থীর আবেদন ফরম (Application Form Mode)</option>
                </select>
              </div>
            </div>

        {/* =========================================================================
                                 উপরে: মূল ফরম কার্ড (TOP Card)
           ========================================================================= */}
        <div className="w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          {/* আবেদন সম্পাদনার হলুদ সতর্কতা ব্যানার (Capture 77) */}
          {formMode === "application" && editingApplicationSerial && (
            <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5 text-amber-950 font-bold text-xs sm:text-sm">
                <AlertTriangle size={18} className="text-amber-600 shrink-0" />
                <span>
                  আপনি বর্তমানে আবেদন নং <span className="font-mono font-black bg-amber-200/80 px-2 py-0.5 rounded-md border border-amber-400">{editingApplicationSerial}</span> সম্পাদনা করছেন।
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleReset(undefined, undefined, false)}
                className="bg-white hover:bg-amber-100 text-amber-900 border border-amber-400 font-bold px-3 py-1.5 rounded-xl text-xs transition cursor-pointer flex items-center gap-1"
              >
                <X size={13} />
                <span>সম্পাদনা বাতিল</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap justify-between items-center border-b pb-3 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <UserPlus size={18} className="text-indigo-600" />
                  {formMode === "application" ? (
                    editingApplicationSerial ? (
                      <span>আবেদন তথ্য সম্পাদন ও সংশোধন (Application Edit Mode)</span>
                    ) : (
                      <span>নতুন শিক্ষার্থীর আবেদন ফরম (Application Mode)</span>
                    )
                  ) : isEditing ? (
                    <span>শিক্ষার্থী তথ্য সম্পাদন ও সংশোধন (Edit Mode)</span>
                  ) : (
                    <span>নতুন শিক্ষার্থীর ভর্তির ফরম (Full Admission Mode)</span>
                  )}
                </h2>

                {formMode === "application" ? (
                  <span className="text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-mono">
                    <Lock size={11} /> {editingApplicationSerial || appFormNo || "APP-2026-XXXX"}
                  </span>
                ) : (
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-mono">
                    <Lock size={11} /> {admFormNo || "ADM-2026-XXXX"}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {formMode === "application"
                  ? "আবেদনকারীর প্রাথমিক তথ্য ও ফরম ক্রয়ের বিবরণ। আইডি নং, ব্যাচ, সেমিস্টার ও ফি কাঠামো ভর্তি নিশ্চিতের পর প্রযোজ্য হবে।"
                  : "ইনস্টিটিউট রেকর্ড, ব্যক্তিগত বিবরণ, ঠিকানার বিবরণ, শিক্ষাগত যোগ্যতা এবং চুক্তিভিত্তিক ফি কাঠামো।"}
              </p>
            </div>

            <div className="flex items-center gap-2">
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

              <button
                type="button"
                onClick={() => handleReset(undefined, undefined, true)}
                className="bg-slate-100 hover:bg-slate-200 active:scale-95 px-3 py-1.5 rounded-lg text-slate-700 font-bold flex items-center gap-1.5 cursor-pointer transition text-xs shadow-xs"
                title="ফরমের সকল ঘর রিসেট করে নতুন ক্রমিক আইডি প্রস্তুত করুন"
              >
                <RotateCcw size={12} className="text-slate-600" /> {isEditing ? "এডিট বাতিল" : "নতুন ফরম (রিসেট)"}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {/* ================= ১. ইনস্টিটিউট রেকর্ড ================= */}
            <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-indigo-600" />
                  <span>১. ইনস্টিটিউট রেকর্ড</span>
                </span>
                <button
                  type="button"
                  onClick={handleAddInstituteField}
                  className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-bold px-3 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition active:scale-95"
                >
                  + নতুন তথ্য ঘর যোগ করুন
                </button>
              </div>

              {/* Capture 69: আবেদন ফরম থেকে তথ্য অনুসন্ধান ও ১-ক্লিক অটো-পূরণ বার (শুধুমাত্র Full Admission Mode-এ) */}
              {formMode === "admission" && (
                <div
                  ref={appAutoFillRef}
                  className="relative bg-indigo-50/80 border border-indigo-200/90 rounded-xl p-3.5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-black text-indigo-950 flex items-center gap-1.5">
                      <span>🔍 আবেদন ফরম থেকে তথ্য অনুসন্ধান ও অটো-পূরণ (Search by Temp ID / App Serial / Name / Mobile)</span>
                    </label>
                    <span className="text-[11px] font-bold text-indigo-700 bg-white border border-indigo-200 px-2.5 py-0.5 rounded-lg">
                      মোট সংরক্ষিত আবেদন: {searchableApplications.length} টি
                    </span>
                  </div>

                  <div className="relative">
                    <Search
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500 pointer-events-none"
                    />
                    <input
                      type="text"
                      value={appAutoFillQuery}
                      onFocus={() => setIsAppAutoFillOpen(true)}
                      onChange={(e) => {
                        setAppAutoFillQuery(e.target.value);
                        setIsAppAutoFillOpen(true);
                      }}
                      placeholder="অস্থায়ী আইডি (TMP-2026-DL-01), আবেদন সিরিয়াল (APP-2026-0001), নাম বা মোবাইল নম্বর লিখুন..."
                      className="w-full bg-white border border-indigo-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200 rounded-xl pl-10 pr-10 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition shadow-2xs"
                    />
                    {appAutoFillQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setAppAutoFillQuery("");
                          setIsAppAutoFillOpen(false);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 rounded-md cursor-pointer"
                        title="অনুসন্ধান মুছুন"
                      >
                        <X size={15} />
                      </button>
                    )}

                    {/* সার্চ রেজাল্ট ড্রপডাউন তালিকা */}
                    {isAppAutoFillOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white border border-indigo-200 rounded-xl shadow-xl max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {matchedAutoFillApps.length > 0 ? (
                          matchedAutoFillApps.map((app: any, idx: number) => {
                            const appTempId = (app.temporaryId && app.temporaryId !== "N/A" ? app.temporaryId : "") || app.tempId || (app.studentId && app.studentId !== "N/A" ? app.studentId : "") || "N/A";
                            const appSerial = app.formNo || app.serialNo || app.id || "";
                            const appDetails = extractPersonalDetailsFromRecord(app);
                            const appNameBn = appDetails.nameBn || "নাম নেই";
                            const appNameEn = appDetails.nameEn;
                            const appPhone = appDetails.phone || "N/A";
                            const appDob = appDetails.birthDate;
                            const appCourse = app.course || app.courseName || "";
                            return (
                              <button
                                key={`${appSerial || appTempId}-${idx}`}
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => handleAutoFillFromApplication(app)}
                                className="w-full text-left px-3.5 py-2.5 hover:bg-indigo-50/90 transition flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-mono text-[11px] font-black text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md">
                                      {appTempId}
                                    </span>
                                    {appSerial && (
                                      <span className="font-mono text-[11px] font-bold text-indigo-800 bg-indigo-100 border border-indigo-200 px-2 py-0.5 rounded-md">
                                        {appSerial}
                                      </span>
                                    )}
                                    <span className="text-sm font-black text-slate-900 truncate">
                                      {appNameBn}
                                    </span>
                                    {appNameEn && (
                                      <span className="text-xs font-semibold text-slate-600 uppercase truncate">
                                        ({appNameEn})
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
                                    <span>কোর্স: {appCourse || "নির্ধারিত নয়"}</span>
                                    <span>মোবাইল: {appPhone}</span>
                                    {appDob && <span className="font-mono">জন্ম তারিখ: {appDob}</span>}
                                  </div>
                                </div>
                                <span className="shrink-0 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-2xs">
                                  <ArrowRight size={12} /> অটো-পূরণ
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          <div className="px-4 py-4 text-center text-xs font-semibold text-slate-500">
                            {searchableApplications.length === 0
                              ? "কোনো সংরক্ষিত আবেদন ফরম পাওয়া যায়নি। প্রথমে 'আবেদন ফরম' মোডে তথ্য সংরক্ষণ করুন।"
                              : `"${appAutoFillQuery}"-এর সাথে কোনো সংরক্ষিত আবেদন ফরম মেলেনি।`}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* অটো-পূরণ কনফার্মেশন ব্যাজ */}
                  {autoFilledFromApp && (
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-300 text-emerald-900 px-3 py-2 rounded-lg text-xs font-bold shadow-2xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                        <span>✓ আবেদন ফরম থেকে তথ্য অটো-পূরণ করা হয়েছে</span>
                        {(autoFilledFromApp.tempId || autoFilledFromApp.formNo) && (
                          <span className="font-mono text-[11px] bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-md">
                            {autoFilledFromApp.tempId || autoFilledFromApp.formNo}
                            {autoFilledFromApp.formNo && autoFilledFromApp.tempId
                              ? ` • ${autoFilledFromApp.formNo}`
                              : ""}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setAutoFilledFromApp(null)}
                        className="text-emerald-700 hover:text-emerald-950 p-0.5 rounded cursor-pointer"
                        title="বার্তা বন্ধ করুন"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ফিল্ড গ্রিড: ফরম নম্বর, আইডি, তারিখ, ব্যাচ নং, শিক্ষাবর্ষ */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3.5">
                {/* ফিল্ড ১: ফরম সিরিয়াল নং (অটো জেনারেটেড ও পুরোপুরি লকড) */}
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1.5 flex items-center justify-between">
                    <span>{formMode === "application" ? "আবেদন ফরম সিরিয়াল নং" : "ভর্তি ফরম সিরিয়াল নং"}</span>
                    <span className="text-[10px] text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md font-mono font-black flex items-center gap-1 shadow-2xs">
                      <Lock size={10} /> লকড
                    </span>
                  </label>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={formMode === "application" ? appFormNo : admFormNo}
                    className="w-full bg-slate-100/90 border border-slate-300 text-slate-950 font-mono font-black text-sm rounded-xl px-3.5 py-2.5 outline-none cursor-not-allowed select-none shadow-inner"
                    title="এই ফরম সিরিয়াল নম্বরটি স্বয়ংক্রিয়ভাবে তৈরি হয়েছে এবং এটি পরিবর্তনযোগ্য নয়"
                  />
                </div>

                {/* ফিল্ড ২: স্থায়ী শিক্ষার্থী আইডি / অস্থায়ী আইডি নং (Capture 67) */}
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1.5 flex items-center justify-between">
                    <span>{formMode === "application" ? "অস্থায়ী আইডি নং *" : "স্থায়ী শিক্ষার্থী আইডি *"}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-md font-bold border ${
                        formMode === "application"
                          ? "text-amber-800 bg-amber-100 border-amber-300"
                          : "text-emerald-800 bg-emerald-100 border-emerald-300"
                      }`}
                    >
                      {formMode === "application" ? "অস্থায়ী" : "স্থায়ী"}
                    </span>
                  </label>
                  {formMode === "application" ? (
                    <input
                      type="text"
                      value={tempStudentId}
                      onChange={(e) => setTempStudentId(e.target.value)}
                      placeholder="যেমন: TMP-2026-DL-01"
                      className="w-full bg-amber-50/60 border border-amber-400 focus:border-amber-600 focus:ring-1 focus:ring-amber-300 rounded-xl px-3.5 py-2.5 font-mono font-black text-sm text-amber-950 placeholder:text-amber-700/60 placeholder:font-medium outline-none cursor-text select-text transition shadow-2xs"
                    />
                  ) : (
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="যেমন: 2026-DL-01"
                      className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 font-mono font-black text-sm text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none cursor-text select-text transition shadow-2xs"
                    />
                  )}
                </div>

                {/* ফিল্ড ৩: তারিখ (ভর্তির তারিখ বনাম ফরম ক্রয়ের তারিখ) */}
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1.5">
                    {formMode === "application" ? "ফরম ক্রয়ের তারিখ *" : "ভর্তির তারিখ *"}
                  </label>
                  <input
                    type="date"
                    value={formMode === "application" ? purchaseDate : admissionDate}
                    onChange={(e) => {
                      const newDate = e.target.value;
                      if (formMode === "application") {
                        setPurchaseDate(newDate);
                        if (!isEditing) {
                          setTempStudentId(generateSmartTemporaryId(selectedCourse, newDate, applicationList));
                        }
                      } else {
                        setAdmissionDate(newDate);
                        if (!isEditing) {
                          const newId = generateSmartStudentId(selectedCourse, newDate, studentList);
                          setStudentId(newId);
                        }
                      }
                    }}
                    className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none transition shadow-2xs cursor-pointer"
                  />
                </div>

                {/* ফিল্ড ৪: ব্যাচ নং */}
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1.5">ব্যাচ নং</label>
                  {formMode === "application" ? (
                    <div className="w-full bg-slate-100 border border-slate-300 text-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-bold select-none shadow-2xs">
                      ⚠️ প্রযোজ্য নয়
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={batchNo}
                      onChange={(e) => setBatchNo(e.target.value)}
                      placeholder="যেমন: ১৬তম"
                      className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none transition shadow-2xs"
                    />
                  )}
                </div>

                {/* ফিল্ড ৫: শিক্ষাবর্ষ */}
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1.5">শিক্ষাবর্ষ</label>
                  <input
                    type="text"
                    value={sessionYear}
                    onChange={(e) => setSessionYear(e.target.value)}
                    placeholder="যেমন: ২০২৫-২০২৬"
                    className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-black font-mono text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none transition shadow-2xs"
                  />
                </div>
              </div>

              {/* কোর্সের ড্রপডাউন ও সেমিস্টার নির্বাচন */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-black text-slate-800">কোর্সের নাম (ড্রপডাউন) *</label>
                    <button
                      type="button"
                      onClick={() => setShowCourseModal(true)}
                      className="text-indigo-600 hover:text-indigo-800 font-bold text-xs flex items-center gap-1 cursor-pointer transition"
                    >
                      <Settings size={13} /> কোর্স লিস্ট এডিট/যোগ করুন
                    </button>
                  </div>
                  <select
                    value={selectedCourse}
                    onChange={(e) => {
                      const newCourse = e.target.value;
                      setSelectedCourse(newCourse);
                      if (!isEditing) {
                        if (formMode === "admission") {
                          const newId = generateSmartStudentId(newCourse, admissionDate, studentList);
                          setStudentId(newId);
                        } else {
                          const newTempId = generateSmartTemporaryId(newCourse, purchaseDate, applicationList);
                          setTempStudentId(newTempId);
                        }
                      }
                    }}
                    className="w-full bg-white border border-indigo-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none cursor-pointer transition shadow-2xs"
                  >
                    {courseList.map((course, idx) => (
                      <option key={idx} value={course}>{course}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1.5">
                    আবেদনকৃত শিক্ষা প্রতিষ্ঠানের নাম
                  </label>
                  <input
                    type="text"
                    value={currentInstituteName}
                    onChange={(e) => setCurrentInstituteName(e.target.value)}
                    placeholder="যেমন: ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি / কাঙ্ক্ষিত প্রতিষ্ঠানের নাম..."
                    className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-950 font-bold placeholder:text-slate-500 placeholder:font-medium outline-none shadow-2xs transition"
                  />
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

            {/* ================= ২. ব্যক্তিগত বিবরণ ও জন্ম তারিখ ================= */}
            <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <div className="flex items-center gap-2">
                  <User size={15} className="text-indigo-600" />
                  <span className="text-xs font-bold text-indigo-900">২. ব্যক্তিগত বিবরণ ও জন্ম তারিখ</span>
                </div>
                <button
                  type="button"
                  onClick={handleAddPersonalField}
                  className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-bold px-3 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition active:scale-95"
                >
                  + নতুন তথ্য ঘর যোগ করুন
                </button>
              </div>

              {/* ব্যক্তিগত বিবরণ ও পাসপোর্ট ছবি আপলোড লেআউট */}
              <div className="flex flex-col lg:flex-row gap-5 items-start">
                {/* বাম পাশে: ইনপুট ফিল্ডসমূহ */}
                <div className="flex-1 w-full space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5">শিক্ষার্থীর নাম (বাংলায়) *</label>
                      <input
                        ref={nameBnInputRef}
                        type="text"
                        value={nameBn}
                        onChange={(e) => setNameBn(e.target.value)}
                        placeholder="যেমন: মো: তানভীর আহমেদ"
                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-black text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none transition shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5">Student's Name (English Block)</label>
                      <input
                        type="text"
                        value={nameEn}
                        onChange={(e) => setNameEn(e.target.value.toUpperCase())}
                        placeholder="NAME IN CAPITAL"
                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-black text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none uppercase transition shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5">পিতার নাম (বাংলায়)</label>
                      <input
                        type="text"
                        value={fatherNameBn}
                        onChange={(e) => setFatherNameBn(e.target.value)}
                        placeholder="পিতার নাম লিখুন"
                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none transition shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5">Father's Name (English)</label>
                      <input
                        type="text"
                        value={fatherNameEn}
                        onChange={(e) => setFatherNameEn(e.target.value)}
                        placeholder="Father's Name in English"
                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none transition shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5">মাতার নাম (বাংলায়)</label>
                      <input
                        type="text"
                        value={motherNameBn}
                        onChange={(e) => setMotherNameBn(e.target.value)}
                        placeholder="মাতার নাম লিখুন"
                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none transition shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5">Mother's Name (English)</label>
                      <input
                        type="text"
                        value={motherNameEn}
                        onChange={(e) => setMotherNameEn(e.target.value)}
                        placeholder="Mother's Name in English"
                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none transition shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5">মোবাইল নম্বর *</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="017xxxxxxxx"
                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-black font-mono text-slate-950 placeholder:text-slate-500 placeholder:font-medium outline-none transition shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5">জন্ম তারিখ (Date of Birth)</label>
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full bg-white border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-950 outline-none transition shadow-2xs cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* ডায়নামিক নতুন ঘরগুলো (লোকাল স্টোরেজে স্থায়ী থাকবে) */}
                  {personalExtraFields.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-dashed border-slate-300">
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

                {/* ডান পাশে: পাসপোর্ট সাইজ ছবি আপলোড ফ্রেম (W: 130px, H: 160px / 35mm x 45mm) */}
                <div className="w-full lg:w-auto flex flex-col items-center justify-center shrink-0 self-center lg:self-start pt-1 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
                  <div className="flex flex-col items-center">
                    <label className="block text-[11px] font-bold text-slate-800 mb-1.5 text-center flex items-center gap-1">
                      <Camera size={13} className="text-indigo-600" />
                      <span>পাসপোর্ট সাইজ ছবি</span>
                      <span className="text-[10px] text-slate-400 font-normal font-mono">(35×45mm)</span>
                    </label>

                    {/* ফ্রেম কন্টেইনার (W: 130px, H: 160px) */}
                    <div
                      onClick={() => photoInputRef.current?.click()}
                      onDrop={handlePhotoDrop}
                      onDragOver={handlePhotoDragOver}
                      onDragLeave={handlePhotoDragLeave}
                      className={`relative group w-[130px] h-[160px] rounded-xl overflow-hidden cursor-pointer transition-all duration-200 flex flex-col items-center justify-center select-none shadow-sm ${
                        studentPhoto
                          ? "border-2 border-indigo-600 bg-slate-100 ring-2 ring-indigo-200"
                          : isDraggingPhoto
                          ? "border-2 border-dashed border-indigo-500 bg-indigo-50 ring-4 ring-indigo-100 scale-105"
                          : "border-2 border-dashed border-slate-300 bg-slate-50/80 hover:border-indigo-400 hover:bg-indigo-50/30"
                      }`}
                      title={studentPhoto ? "ছবি পরিবর্তন করতে ক্লিক বা ড্র্যাগ করুন" : "পাসপোর্ট সাইজ ছবি আপলোড করতে ক্লিক বা ড্র্যাগ করুন"}
                    >
                      {studentPhoto ? (
                        <>
                          <img
                            src={studentPhoto}
                            alt="Student Passport Photo"
                            className="w-full h-full object-cover"
                          />
                          {/* হোভার ওভারলে ও অ্যাকশন বাটন */}
                          <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2 text-white">
                            <span className="text-[10px] font-bold flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 px-2.5 py-1 rounded-lg shadow-xs">
                              <Upload size={11} /> ছবি পরিবর্তন
                            </span>
                            <button
                              type="button"
                              onClick={handleRemovePhoto}
                              className="text-[10px] font-bold flex items-center gap-1 bg-rose-600 hover:bg-rose-700 px-2.5 py-1 rounded-lg transition shadow-xs cursor-pointer text-white"
                              title="ছবি মুছুন"
                            >
                              <Trash2 size={11} /> ছবি মুছুন
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center text-center p-2.5 space-y-2 pointer-events-none select-none">
                          <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shadow-xs">
                            <User size={22} />
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-[11px] font-bold text-slate-800 block leading-tight">
                              পাসপোর্ট সাইজ ছবি আপলোড করুন
                            </span>
                            <span className="text-[9.5px] text-slate-400 block leading-tight">
                              ক্লিক বা ড্র্যাগ করুন
                            </span>
                          </div>
                          <span className="text-[8.5px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full font-mono border border-indigo-200">
                            JPG, PNG, WebP (Max 2MB)
                          </span>
                        </div>
                      )}

                      {/* লুকায়িত ফাইল ইনপুট */}
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handlePhotoFileChange}
                        className="hidden"
                      />
                    </div>

                    {/* নিচের অ্যাকশন লিংক (ছবি থাকলে বা না থাকলে) */}
                    {studentPhoto ? (
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => photoInputRef.current?.click()}
                          className="text-[10.5px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 transition cursor-pointer flex items-center gap-1"
                        >
                          <Upload size={11} /> ছবি পরিবর্তন
                        </button>
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="text-[10.5px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 transition cursor-pointer flex items-center gap-1"
                          title="ছবি মুছুন"
                        >
                          <Trash2 size={11} /> ছবি মুছুন
                        </button>
                      </div>
                    ) : (
                      <span className="text-[9px] text-slate-400 mt-2 text-center font-mono">
                        অনুপাত: ৩৫ মিমি × ৪৫ মিমি (W: 130px, H: 160px)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* =========================================================================
                 ৩. ঠিকানার বিবরণ (১ নং ছবি অনুযায়ী ডার্ক/গ্রে স্টাইল ও কপি বাটন)
               ========================================================================= */}
            <div className="space-y-4">
              <span className="text-xs font-bold text-indigo-900 block border-b pb-1">৩. ঠিকানার বিবরণ</span>

              {/* বর্তমান ঠিকানা */}
              <div className="bg-[#6b7280]/20 border border-[#4b5563] rounded-2xl p-4 space-y-3">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span> বর্তমান ঠিকানা (Present Address) *
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-rose-600 mb-1">বিভাগ (Division) *</label>
                    <select
                      value={presentAddress.division}
                      onChange={(e) => {
                        const newDiv = e.target.value;
                        const firstDist = newDiv && BD_LOCATIONS[newDiv] ? Object.keys(BD_LOCATIONS[newDiv])[0] || "" : "";
                        const firstUpazila = newDiv && firstDist && BD_LOCATIONS[newDiv]?.[firstDist] ? BD_LOCATIONS[newDiv][firstDist][0] || "" : "";
                        setPresentAddress({ ...presentAddress, division: newDiv, district: firstDist, upazila: firstUpazila });
                      }}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-2.5 py-2 text-xs outline-none cursor-pointer"
                    >
                      <option value="">-- বিভাগ নির্বাচন করুন --</option>
                      {Object.keys(BD_LOCATIONS).map((div) => (
                        <option key={div} value={div}>{div}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-rose-600 mb-1">জেলা (District) *</label>
                    <select
                      value={presentAddress.district}
                      onChange={(e) => {
                        const newDist = e.target.value;
                        const firstUpazila = presentAddress.division && newDist && BD_LOCATIONS[presentAddress.division]?.[newDist] ? BD_LOCATIONS[presentAddress.division][newDist][0] || "" : "";
                        setPresentAddress({ ...presentAddress, district: newDist, upazila: firstUpazila });
                      }}
                      disabled={!presentAddress.division}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-2.5 py-2 text-xs outline-none cursor-pointer disabled:opacity-50"
                    >
                      <option value="">-- প্রথমে বিভাগ বেছে নিন বা জেলা নির্বাচন করুন --</option>
                      {presentAddress.division && Object.keys(BD_LOCATIONS[presentAddress.division] || {}).map((dist) => (
                        <option key={dist} value={dist}>{dist}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-rose-600 mb-1">উপজেলা / থানা (Upazila / Thana) *</label>
                    <select
                      value={presentAddress.upazila}
                      onChange={(e) => setPresentAddress({ ...presentAddress, upazila: e.target.value })}
                      disabled={!presentAddress.district}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-2.5 py-2 text-xs outline-none cursor-pointer disabled:opacity-50"
                    >
                      <option value="">প্রথমে জেলা নির্বাচন করুন</option>
                      {presentAddress.division && presentAddress.district && (BD_LOCATIONS[presentAddress.division]?.[presentAddress.district] || []).map((thana) => (
                        <option key={thana} value={thana}>{thana}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-rose-600 mb-1">গ্রাম / রাস্তা / বাসা (Village / Street) *</label>
                    <input
                      type="text"
                      placeholder="গ্রাম / পাড়া / রোড নং"
                      value={presentAddress.village}
                      onChange={(e) => setPresentAddress({ ...presentAddress, village: e.target.value })}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-3 py-2 text-xs outline-none placeholder-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">ইউনিয়ন / ওয়ার্ড (Union / Ward)</label>
                    <input
                      type="text"
                      placeholder="ইউনিয়ন বা পৌর ওয়ার্ড নং"
                      value={presentAddress.unionWard}
                      onChange={(e) => setPresentAddress({ ...presentAddress, unionWard: e.target.value })}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-3 py-2 text-xs outline-none placeholder-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">পোস্ট অফিস ও কোড (Post Office)</label>
                    <input
                      type="text"
                      placeholder="পোস্ট অফিস (ডাকঘর)"
                      value={presentAddress.postOffice}
                      onChange={(e) => setPresentAddress({ ...presentAddress, postOffice: e.target.value })}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-3 py-2 text-xs outline-none placeholder-slate-500"
                    />
                  </div>
                </div>
              </div>

              {/* স্থায়ী ঠিকানা (কপি বাটনসহ) */}
              <div className="bg-[#6b7280]/20 border border-[#4b5563] rounded-2xl p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500"></span> স্থায়ী ঠিকানা (Permanent Address) *
                  </span>
                  {/* বর্তমান ঠিকানার অনুরূপ বাটন */}
                  <button
                    type="button"
                    onClick={handleCopyPresentAddress}
                    className="bg-indigo-700 hover:bg-indigo-800 text-white font-bold px-3 py-1 rounded-xl text-[11px] flex items-center gap-1 cursor-pointer transition shadow"
                  >
                    <Copy size={12} /> বর্তমান ঠিকানার অনুরূপ
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-rose-600 mb-1">বিভাগ (Division) *</label>
                    <select
                      value={permanentAddress.division}
                      onChange={(e) => {
                        const newDiv = e.target.value;
                        const firstDist = newDiv && BD_LOCATIONS[newDiv] ? Object.keys(BD_LOCATIONS[newDiv])[0] || "" : "";
                        const firstUpazila = newDiv && firstDist && BD_LOCATIONS[newDiv]?.[firstDist] ? BD_LOCATIONS[newDiv][firstDist][0] || "" : "";
                        setPermanentAddress({ ...permanentAddress, division: newDiv, district: firstDist, upazila: firstUpazila });
                      }}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-2.5 py-2 text-xs outline-none cursor-pointer"
                    >
                      <option value="">-- বিভাগ নির্বাচন করুন --</option>
                      {Object.keys(BD_LOCATIONS).map((div) => (
                        <option key={div} value={div}>{div}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-rose-600 mb-1">জেলা (District) *</label>
                    <select
                      value={permanentAddress.district}
                      onChange={(e) => {
                        const newDist = e.target.value;
                        const firstUpazila = permanentAddress.division && newDist && BD_LOCATIONS[permanentAddress.division]?.[newDist] ? BD_LOCATIONS[permanentAddress.division][newDist][0] || "" : "";
                        setPermanentAddress({ ...permanentAddress, district: newDist, upazila: firstUpazila });
                      }}
                      disabled={!permanentAddress.division}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-2.5 py-2 text-xs outline-none cursor-pointer disabled:opacity-50"
                    >
                      <option value="">-- প্রথমে বিভাগ বেছে নিন বা জেলা নির্বাচন করুন --</option>
                      {permanentAddress.division && Object.keys(BD_LOCATIONS[permanentAddress.division] || {}).map((dist) => (
                        <option key={dist} value={dist}>{dist}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-rose-600 mb-1">উপজেলা / থানা (Upazila / Thana) *</label>
                    <select
                      value={permanentAddress.upazila}
                      onChange={(e) => setPermanentAddress({ ...permanentAddress, upazila: e.target.value })}
                      disabled={!permanentAddress.district}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-2.5 py-2 text-xs outline-none cursor-pointer disabled:opacity-50"
                    >
                      <option value="">প্রথমে জেলা নির্বাচন করুন</option>
                      {permanentAddress.division && permanentAddress.district && (BD_LOCATIONS[permanentAddress.division]?.[permanentAddress.district] || []).map((thana) => (
                        <option key={thana} value={thana}>{thana}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-rose-600 mb-1">গ্রাম / রাস্তা / বাসা (Village / Street) *</label>
                    <input
                      type="text"
                      placeholder="গ্রাম / পাড়া / রোড নং"
                      value={permanentAddress.village}
                      onChange={(e) => setPermanentAddress({ ...permanentAddress, village: e.target.value })}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-3 py-2 text-xs outline-none placeholder-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">ইউনিয়ন / ওয়ার্ড (Union / Ward)</label>
                    <input
                      type="text"
                      placeholder="ইউনিয়ন বা পৌর ওয়ার্ড নং"
                      value={permanentAddress.unionWard}
                      onChange={(e) => setPermanentAddress({ ...permanentAddress, unionWard: e.target.value })}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-3 py-2 text-xs outline-none placeholder-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">পোস্ট অফিস ও কোড (Post Office)</label>
                    <input
                      type="text"
                      placeholder="পোস্ট অফিস (ডাকঘর)"
                      value={permanentAddress.postOffice}
                      onChange={(e) => setPermanentAddress({ ...permanentAddress, postOffice: e.target.value })}
                      className="w-full bg-[#111827] text-white border border-slate-700 rounded-xl px-3 py-2 text-xs outline-none placeholder-slate-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* =========================================================================
                 ৪. শিক্ষাগত যোগ্যতা (১ নং ছবি অনুযায়ী টেবিল ও + নতুন সারি বাটন)
               ========================================================================= */}
            <div className="space-y-3">
              <div className="flex justify-between items-center border-b pb-1">
                <span className="text-xs font-bold text-indigo-900">৪. শিক্ষাগত যোগ্যতা</span>
                {/* নতুন সারি বাটন */}
                <button
                  type="button"
                  onClick={handleAddEducationRow}
                  className="text-indigo-600 hover:text-indigo-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> নতুন সারি
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left border border-slate-200 text-xs">
                  <thead className="bg-slate-50 text-slate-700 font-bold">
                    <tr>
                      <th className="border p-2">পরীক্ষার নাম</th>
                      <th className="border p-2">স্কুল/কলেজ</th>
                      <th className="border p-2">বোর্ড</th>
                      <th className="border p-2">পাশের সন</th>
                      <th className="border p-2">প্রাপ্ত গ্রেড</th>
                      <th className="border p-2 text-center">মুছুন</th>
                    </tr>
                  </thead>
                  <tbody>
                    {educationList.map((row) => (
                      <tr key={row.id}>
                        <td className="border p-1.5">
                          <input
                            type="text"
                            value={row.examName}
                            onChange={(e) => handleEducationChange(row.id, "examName", e.target.value)}
                            className="w-full bg-white border border-slate-200 p-1 rounded outline-none"
                          />
                        </td>
                        <td className="border p-1.5">
                          <input
                            type="text"
                            value={row.institute}
                            onChange={(e) => handleEducationChange(row.id, "institute", e.target.value)}
                            className="w-full bg-white border border-slate-200 p-1 rounded outline-none"
                          />
                        </td>
                        <td className="border p-1.5">
                          <input
                            type="text"
                            value={row.board}
                            onChange={(e) => handleEducationChange(row.id, "board", e.target.value)}
                            className="w-full bg-white border border-slate-200 p-1 rounded outline-none"
                          />
                        </td>
                        <td className="border p-1.5">
                          <input
                            type="text"
                            value={row.passYear}
                            onChange={(e) => handleEducationChange(row.id, "passYear", e.target.value)}
                            className="w-full bg-white border border-slate-200 p-1 rounded outline-none font-mono"
                          />
                        </td>
                        <td className="border p-1.5">
                          <input
                            type="text"
                            value={row.grade}
                            onChange={(e) => handleEducationChange(row.id, "grade", e.target.value)}
                            className="w-full bg-white border border-slate-200 p-1 rounded outline-none font-mono"
                          />
                        </td>
                        <td className="border p-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveEducationRow(row.id)}
                            className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                            title="সারিটি মুছুন"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* =========================================================================
                 ৫. শিক্ষার্থীর চুক্তিভিত্তিক ফি কাঠামো (আবেদন মোডে লকড)
               ========================================================================= */}
            {formMode === "application" ? (
              <div className="bg-amber-50/80 p-6 rounded-2xl border-2 border-dashed border-amber-300 text-center space-y-2.5">
                <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center mx-auto shadow-xs">
                  <Lock size={22} />
                </div>
                <div className="space-y-1">
                  <span className="text-sm font-bold text-amber-950 block">
                    ৫. শিক্ষার্থীর চুক্তিভিত্তিক ফি কাঠামো
                  </span>
                  <div className="inline-block bg-amber-200/90 text-amber-950 font-bold px-3 py-1 rounded-full text-xs border border-amber-400">
                    ⚠️ চুক্তিভিত্তিক ফি কাঠামো নতুন আবেদনকারীর জন্য প্রযোজ্য নয়
                  </div>
                  <p className="text-[11px] text-amber-800 max-w-md mx-auto pt-1">
                    আবেদনপত্র যাচাইকরণ ও ভর্তি নিশ্চিতকরণের পরই কেবল এই শিক্ষার্থীর জন্য ৪ বছরের চুক্তিভিত্তিক ফি কাঠামো, মাসিক বেতন ও কিস্তি নির্ধারণ প্রযোজ্য হবে।
                  </p>
                </div>
              </div>
            ) : (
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
            )}

            {/* ✅ সংরক্ষণ বাটন (type="button" দেওয়া হয়েছে যাতে কোনো অবস্থাতেই ব্রাউজার রিফ্রেশ না হয়) */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleSaveStudent(e);
                }}
                className="bg-[#059669] hover:bg-[#047857] text-white font-black px-8 py-3.5 rounded-2xl shadow-lg shadow-emerald-950/20 flex items-center gap-2 cursor-pointer transition text-xs active:scale-95"
              >
                <Save size={16} />{" "}
                <span className="inline-flex items-center gap-2">
                  {formMode === "application"
                    ? editingApplicationSerial
                      ? "সংশোধিত আবেদন আপডেট করুন"
                      : "আবেদন ফরম সংরক্ষণ করুন"
                    : isEditing
                    ? "সংশোধিত তথ্য সেভ করুন"
                    : "ভর্তির তথ্য সংরক্ষণ করুন"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

        {/* =========================================================================
             ট্যাব ২: শিক্ষার্থী ও আবেদন ডাটাবেজ (bimdt_students_database & bimdt_applications_database)
           ========================================================================= */}
        {portalSubTab === "database" && (
          <div className="w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          {/* কার্ড শীর্ষ বার ও ডাটাবেজ ট্যাব সিলেক্টর */}
          <div className="flex flex-wrap justify-between items-center border-b border-slate-100 pb-4 gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <button
                  type="button"
                  onClick={() => setActiveDbTab("students")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition cursor-pointer ${
                    activeDbTab === "students"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <GraduationCap size={16} />
                  <span>শিক্ষার্থী ডাটাবেজ (bimdt_students_database)</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    activeDbTab === "students" ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                  }`}>
                    {studentList.length} জন
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveDbTab("applications")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition cursor-pointer ${
                    activeDbTab === "applications"
                      ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <FileText size={16} />
                  <span>আবেদন ফরম ডাটাবেজ (bimdt_applications_database)</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    activeDbTab === "applications" ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                  }`}>
                    {uniqueApplicationList.length} টি আবেদন
                  </span>
                </button>
              </div>
              <p className="text-xs text-slate-500">
                {activeDbTab === "students"
                  ? "ঐতিহাসিক থেকে বর্তমানের সকল স্থায়ী শিক্ষার্থীর রেকর্ড, ফিল্টারিং ও ব্যবস্থাপনা"
                  : "নতুন আবেদনকারীদের প্রাথমিক ফরম রেকর্ড ও সরাসরি ভর্তি নিশ্চিতকরণ"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-white font-bold font-mono px-3.5 py-1.5 rounded-full text-xs shadow-xs ${
                activeDbTab === "students" ? "bg-indigo-600" : "bg-amber-600"
              }`}>
                প্রদর্শিত: {activeDbTab === "students" ? filteredStudents.length : filteredApplications.length} টি
              </span>
            </div>
          </div>

          {activeDbTab === "students" ? (
            <>
              {/* ১. ডাইনামিক ফিল্টার বার (আইডি নং অনুসন্ধান, শিক্ষাবর্ষ ও কোর্স নির্বাচন) */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
                <div className="flex flex-wrap items-center gap-4">
                  {/* আইডি নং (Student ID) বা নাম দিয়ে অনুসন্ধান */}
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 shrink-0">
                      <Search size={14} className="text-indigo-600" />
                      <span>আইডি নং (Student ID):</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="যেমন: STU-2026 বা নাম..."
                        value={filterStudentId}
                        onChange={(e) => setFilterStudentId(e.target.value)}
                        className="bg-white border border-slate-300 rounded-xl pl-3 pr-7 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs w-48 font-mono"
                      />
                      {filterStudentId && (
                        <button
                          type="button"
                          onClick={() => setFilterStudentId("")}
                          className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>

                  {/* শিক্ষাবর্ষ ফিল্টার ড্রপডাউন */}
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 shrink-0">
                      <Calendar size={14} className="text-indigo-600" />
                      <span>শিক্ষাবর্ষ (Academic Session):</span>
                    </label>
                    <select
                      value={filterSession}
                      onChange={(e) => setFilterSession(e.target.value)}
                      className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs cursor-pointer min-w-[150px]"
                    >
                      <option value="all">সকল শিক্ষাবর্ষ</option>
                      {availableSessions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* কোর্স ফিল্টার ড্রপডাউন */}
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 shrink-0">
                      <BookOpen size={14} className="text-indigo-600" />
                      <span>কোর্স নির্বাচন করুন:</span>
                    </label>
                    <select
                      value={filterCourse}
                      onChange={(e) => setFilterCourse(e.target.value)}
                      className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs cursor-pointer min-w-[190px]"
                    >
                      <option value="all">সকল কোর্স ({studentList.length})</option>
                      {availableCourses.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* রিসেট বাটন (ফিল্টার সক্রিয় থাকলে) */}
                  {(filterCourse !== "all" || filterSession !== "all" || filterStudentId.trim() !== "") && (
                    <button
                      type="button"
                      onClick={() => {
                        setFilterCourse("all");
                        setFilterSession("all");
                        setFilterStudentId("");
                      }}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-bold underline cursor-pointer py-1"
                    >
                      ফিল্টার রিসেট
                    </button>
                  )}
                </div>

                <div className="text-xs text-slate-500 font-medium">
                  গ্রুপ সংখ্যা: <strong className="text-indigo-700 font-mono">{groupedStudents.length}</strong> টি কোর্স
                </div>
              </div>

          {/* ২. শিক্ষার্থী তালিকা প্রদর্শনী (গ্রুপকৃত ও সাজানো) */}
          {studentList.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              কোনো শিক্ষার্থী সংরক্ষিত নেই। উপরের ফর্ম পূরণ করে নতুন শিক্ষার্থী ভর্তি করুন।
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
              <p className="text-sm text-slate-600 font-medium">নির্বাচিত ফিল্টারের শর্ত অনুযায়ী কোনো শিক্ষার্থী পাওয়া যায়নি।</p>
              <button
                type="button"
                onClick={() => {
                  setFilterCourse("all");
                  setFilterSession("all");
                }}
                className="text-xs text-indigo-600 hover:underline font-bold cursor-pointer"
              >
                সব ফিল্টার মুছে ফেলুন
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedStudents.map((courseGroup) => (
                <div key={courseGroup.course} className="space-y-3.5 bg-slate-50/70 p-4 sm:p-5 rounded-2xl border border-slate-200">
                  {/* ১ম ধাপ: কোর্স হেডার */}
                  <div className="flex flex-wrap justify-between items-center gap-2 pb-2.5 border-b border-slate-200">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full bg-indigo-600 shrink-0"></span>
                      <h4 className="font-bold text-sm sm:text-base text-slate-900 tracking-tight">
                        কোর্স: <span className="text-indigo-950 font-black">{courseGroup.course}</span>
                      </h4>
                    </div>
                    <span className="bg-indigo-100 text-indigo-800 font-mono font-bold text-xs px-3 py-0.5 rounded-full border border-indigo-200">
                      এই কোর্সে মোট: {courseGroup.totalCount} জন
                    </span>
                  </div>

                  {/* ২য় ধাপ: শিক্ষাবর্ষ ভিত্তিক সাব-গ্রুপ */}
                  <div className="space-y-4">
                    {courseGroup.sessions.map((sessionGroup) => (
                      <div key={sessionGroup.sessionYear} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                        {/* শিক্ষাবর্ষ হেডার বার */}
                        <div className="flex justify-between items-center bg-slate-100/70 border-b border-slate-200 px-4 py-2">
                          <div className="flex items-center gap-2">
                            <Calendar size={13} className="text-indigo-600" />
                            <span className="text-xs font-bold text-slate-700">
                              শিক্ষাবর্ষ: <strong className="text-indigo-900 font-mono">{sessionGroup.sessionYear}</strong>
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md font-semibold">
                            {sessionGroup.students.length} জন শিক্ষার্থী
                          </span>
                        </div>

                        {/* ৩য় ধাপ: ওয়াইড রেসপনসিভ টেবিল ও বিস্তারিত সারি */}
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50/90 text-slate-700 font-bold border-b border-slate-200">
                                <th className="py-2.5 px-3 w-12 text-center text-slate-500">ক্র. নং</th>
                                <th className="py-2.5 px-3 min-w-[150px]">আইডি নং</th>
                                <th className="py-2.5 px-4 min-w-[220px]">শিক্ষার্থীর নাম ও মোবাইল নম্বর</th>
                                <th className="py-2.5 px-3 min-w-[200px]">কোর্স, ব্যাচ ও সেমিস্টার</th>
                                <th className="py-2.5 px-3 min-w-[110px] text-right">চুক্তি ফি</th>
                                <th className="py-2.5 px-3 w-28 text-center">অ্যাকশন</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {sessionGroup.students.map((stu, sIdx) => (
                                <tr
                                  key={stu.id}
                                  className={`transition ${
                                    highlightedStudentId && stu.studentId === highlightedStudentId
                                      ? "bg-emerald-50 ring-2 ring-inset ring-emerald-400"
                                      : "hover:bg-indigo-50/40"
                                  }`}
                                >
                                  <td className="py-3 px-3 text-center text-slate-400 font-mono text-xs">
                                    {sIdx + 1}
                                  </td>

                                  {/* আইডি নং (বড় ও স্পষ্ট ফন্ট) */}
                                  <td className="py-3 px-3">
                                    <div className="font-mono font-bold text-sm text-indigo-700 bg-indigo-50 border border-indigo-200/90 px-3 py-1 rounded-xl inline-block shadow-2xs">
                                      {stu.studentId}
                                    </div>
                                    {stu.admissionDate && (
                                      <div className="text-[10px] text-slate-400 mt-1 font-mono">
                                        ভর্তি: {stu.admissionDate}
                                      </div>
                                    )}
                                  </td>

                                  {/* শিক্ষার্থীর নাম ও মোবাইল নম্বর (ছবিসহ) */}
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-3">
                                      {/* পাসপোর্ট সাইজ থাম্বনেইল */}
                                      <div className="w-10 h-12 rounded-lg border border-indigo-200 overflow-hidden bg-slate-100 shrink-0 shadow-2xs flex items-center justify-center">
                                        {(stu.studentPhoto || stu.photo) ? (
                                          <img
                                            src={stu.studentPhoto || stu.photo}
                                            alt={stu.nameBn}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <User size={16} className="text-slate-400" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <div className="font-bold text-slate-900 text-sm whitespace-normal break-words leading-snug">
                                          {stu.nameBn}
                                        </div>
                                        {stu.nameEn && (
                                          <div className="text-[11px] text-slate-500 uppercase font-medium whitespace-normal break-words mt-0.5">
                                            {stu.nameEn}
                                          </div>
                                        )}
                                        <div className="flex items-center gap-1.5 text-slate-700 font-mono text-xs mt-1.5 font-medium">
                                          <Phone size={12} className="text-indigo-600 shrink-0" />
                                          <span>{stu.phone || "—"}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </td>

                                  {/* কোর্স, ব্যাচ ও সেমিস্টার (ক্লিন ব্যাজ) */}
                                  <td className="py-3 px-3">
                                    <div className="flex flex-wrap gap-1.5">
                                      <span className="bg-slate-100 text-slate-800 border border-slate-200 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-normal break-words">
                                        {stu.course}
                                      </span>
                                      <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg text-xs font-bold font-mono">
                                        ব্যাচ: {stu.batchNo}
                                      </span>
                                      <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-lg text-xs font-bold font-mono">
                                        {stu.semester || "১ম সেমিস্টার"}
                                      </span>
                                    </div>
                                  </td>

                                  {/* মোট চুক্তি ফি */}
                                  <td className="py-3 px-3 text-right">
                                    {stu.totalContractFee ? (
                                      <span className="font-mono font-bold text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg inline-block">
                                        ৳{stu.totalContractFee.toLocaleString("bn-BD")}
                                      </span>
                                    ) : (
                                      <span className="text-slate-400 text-xs">—</span>
                                    )}
                                  </td>

                                  {/* অ্যাকশন বাটনসমূহ */}
                                  <td className="py-3 px-3 text-center">
                                    <div className="flex items-center justify-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedTestimonialStudentId(stu.studentId);
                                          setPortalSubTab("testimonial");
                                          triggerToast(`${stu.nameBn}-এর প্রশংসাপত্র পোর্টাল প্রস্তুত করা হয়েছে!`);
                                        }}
                                        className="text-emerald-700 hover:text-emerald-900 hover:bg-emerald-100 bg-emerald-50 px-2.5 py-1.5 rounded-xl transition cursor-pointer shadow-2xs flex items-center gap-1 font-bold text-[11px] border border-emerald-200"
                                        title="প্রশংসাপত্র তৈরি ও প্রিন্ট করুন"
                                      >
                                        <Award size={13} className="text-emerald-600" />
                                        <span>প্রশংসাপত্র</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handlePrint(stu)}
                                        className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-100 bg-indigo-50 p-2 rounded-xl transition cursor-pointer shadow-2xs"
                                        title="ভর্তি ফরম প্রিন্ট"
                                      >
                                        <Printer size={15} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleEdit(stu)}
                                        className="text-amber-600 hover:text-amber-800 hover:bg-amber-100 bg-amber-50 p-2 rounded-xl transition cursor-pointer shadow-2xs"
                                        title="তথ্য সংশোধন / এডিট"
                                      >
                                        <Edit size={15} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDelete(stu.id)}
                                        className="text-rose-500 hover:text-rose-700 hover:bg-rose-100 bg-rose-50 p-2 rounded-xl transition cursor-pointer shadow-2xs"
                                        title="মুছে ফেলুন"
                                      >
                                        <Trash2 size={15} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* =========================================================================
             আবেদন ফরম ডাটাবেজ প্রদর্শনী (bimdt_applications_database)
           ========================================================================= */
        <div className="space-y-4">
          {/* সার্চ ও ফিল্টার বার */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/70 p-4 rounded-2xl border border-amber-200">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-bold text-amber-900 flex items-center gap-1.5 shrink-0">
                <Search size={14} className="text-amber-700" />
                <span>আবেদন অনুসন্ধান (ফরম নং, নাম বা ফোন):</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="যেমন: APP-2026 বা নাম..."
                  value={filterAppSearch}
                  onChange={(e) => setFilterAppSearch(e.target.value)}
                  className="bg-white border border-amber-300 rounded-xl pl-3 pr-7 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs w-64"
                />
                {filterAppSearch && (
                  <button
                    type="button"
                    onClick={() => setFilterAppSearch("")}
                    className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>

              {filterAppSearch && (
                <button
                  type="button"
                  onClick={() => setFilterAppSearch("")}
                  className="text-xs text-amber-800 hover:text-amber-950 font-bold underline cursor-pointer py-1"
                >
                  ফিল্টার রিসেট
                </button>
              )}
            </div>

            <div className="text-xs text-amber-800 font-medium">
              সর্বমোট আবেদন: <strong className="font-mono font-bold text-amber-950">{applicationList.length}</strong> টি
            </div>
          </div>

          {/* আবেদন ডাটা টেবিল */}
          {applicationList.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
              <FileText className="mx-auto text-slate-300" size={32} />
              <p className="text-xs text-slate-500 font-medium">
                কোনো প্রাথমিক আবেদন ফরম সংরক্ষিত নেই। উপরের ফর্ম মোড পরিবর্তন করে নতুন শিক্ষার্থীর আবেদন ফরম তৈরি করুন।
              </p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
              <p className="text-sm text-slate-600 font-medium">অনুসন্ধানের শর্ত অনুযায়ী কোনো আবেদন পাওয়া যায়নি।</p>
              <button
                type="button"
                onClick={() => setFilterAppSearch("")}
                className="text-xs text-indigo-600 hover:underline font-bold cursor-pointer"
              >
                অনুসন্ধান রিসেট করুন
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-50/80 text-amber-950 font-bold border-b border-amber-200">
                    <th className="py-3 px-3 w-12 text-center text-slate-500">ক্র. নং</th>
                    <th className="py-3 px-3 min-w-[145px]">আবেদন ফরম সিরিয়াল নং</th>
                    <th className="py-3 px-3 min-w-[155px]">অস্থায়ী আইডি নং</th>
                    <th className="py-3 px-4 min-w-[220px]">আবেদনকারীর নাম ও মোবাইল নম্বর</th>
                    <th className="py-3 px-3 min-w-[200px]">কোর্স ও শিক্ষাবর্ষ</th>
                    <th className="py-3 px-3 min-w-[130px]">ফরম ক্রয়ের তারিখ</th>
                    <th className="py-3 px-3 min-w-[110px]">স্ট্যাটাস</th>
                    <th className="py-3 px-3 min-w-[220px] text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((app, idx) => {
                    const displayTempId =
                      app.temporaryId ||
                      app.tempId ||
                      (app.studentId && app.studentId !== "N/A" ? app.studentId : "") ||
                      `TMP-${(app.purchaseDate || app.createdAt || "2026").slice(0, 4)}-${getCourseIdPrefix(app.course)}-${String(idx + 1).padStart(2, "0")}`;
                    return (
                    <tr key={app.serialNo || app.formNo || app.temporaryId || app.tempId || app.id} className="hover:bg-amber-50/30 transition">
                      <td className="py-3 px-3 text-center text-slate-400 font-mono text-xs">
                        {idx + 1}
                      </td>

                      {/* আবেদন ফরম সিরিয়াল নং */}
                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-xs text-slate-800 bg-slate-100 border border-slate-300 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 shadow-2xs">
                          <Lock size={11} className="text-slate-600" />
                          <span>{app.formNo}</span>
                        </div>
                      </td>

                      {/* অস্থায়ী আইডি নং (Capture 67) */}
                      <td className="py-3 px-3">
                        <div className="font-mono font-black text-xs text-amber-900 bg-amber-100/90 border border-amber-300 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 shadow-2xs">
                          <span>{displayTempId}</span>
                        </div>
                      </td>

                      {/* আবেদনকারীর নাম ও ফোন (ছবিসহ) */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {/* পাসপোর্ট সাইজ থাম্বনেইল */}
                          <div className="w-10 h-12 rounded-lg border border-amber-300 overflow-hidden bg-amber-50 shrink-0 shadow-2xs flex items-center justify-center">
                            {app.studentPhoto ? (
                              <img
                                src={app.studentPhoto}
                                alt={app.nameBn}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <User size={16} className="text-amber-500" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 text-sm whitespace-normal break-words leading-snug">
                              {app.nameBn}
                            </div>
                            {app.nameEn && (
                              <div className="text-[11px] text-slate-500 uppercase font-medium whitespace-normal break-words mt-0.5">
                                {app.nameEn}
                              </div>
                            )}
                            <div className="flex items-center gap-1.5 text-slate-700 font-mono text-xs mt-1.5 font-medium">
                              <Phone size={12} className="text-indigo-600 shrink-0" />
                              <span>{app.phone || "—"}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* কোর্স ও শিক্ষাবর্ষ */}
                      <td className="py-3 px-3">
                        <div className="space-y-1">
                          <span className="bg-slate-100 text-slate-800 border border-slate-200 px-2 py-0.5 rounded text-[11px] font-semibold block w-fit">
                            {app.course}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono block">
                            সেশন: {app.sessionYear}
                          </span>
                        </div>
                      </td>

                      {/* ফরম ক্রয়ের তারিখ */}
                      <td className="py-3 px-3 font-mono text-xs text-slate-600">
                        {app.purchaseDate || app.createdAt || "—"}
                      </td>

                      {/* স্ট্যাটাস */}
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 inline-block">
                          প্রাথমিক আবেদন
                        </span>
                      </td>

                      {/* অ্যাকশন বাটনসমূহ */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* ভর্তি নিশ্চিত করুন বাটন */}
                          <button
                            type="button"
                            onClick={() => handleConfirmAdmissionFromApp(app)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1.5 rounded-xl transition cursor-pointer text-[11px] flex items-center gap-1 shadow-2xs"
                            title="ভর্তি নিশ্চিত করে পূর্ণ শিক্ষার্থী ফর্মে রূপান্তর করুন"
                          >
                            <UserPlus size={13} />
                            <span>ভর্তি নিশ্চিত</span>
                          </button>

                          {/* এডিট বাটন (Capture 77) */}
                          <button
                            type="button"
                            onClick={() => handleEditApplication(app)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2.5 py-1.5 rounded-xl transition cursor-pointer text-[11px] flex items-center gap-1 shadow-2xs"
                            title="আবেদন ফরম সম্পাদনা করুন"
                          >
                            <Edit size={13} />
                            <span>এডিট</span>
                          </button>

                          {/* প্রিন্ট আবেদন কপি */}
                          <button
                            type="button"
                            onClick={() => handlePrintApplication(app)}
                            className="text-amber-700 hover:text-amber-900 hover:bg-amber-100 bg-amber-50 p-2 rounded-xl transition cursor-pointer shadow-2xs border border-amber-200"
                            title="আবেদন ফরম প্রিন্ট"
                          >
                            <Printer size={14} />
                          </button>

                          {/* ডিলিট */}
                          <button
                            type="button"
                            onClick={() => handleDeleteApplication(app)}
                            className="text-rose-500 hover:text-rose-700 hover:bg-rose-100 bg-rose-50 p-2 rounded-xl transition cursor-pointer shadow-2xs border border-rose-200"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
        </div>
      )}

      {/* =========================================================================
           ট্যাব ৩: প্রশংসাপত্র পোর্টাল (Dynamic Student Testimonial Generator - Image 3)
         ========================================================================= */}
      {portalSubTab === "testimonial" && (
        <div className="space-y-6">
          {/* শীর্ষ কন্ট্রোল ও প্রিন্ট বার */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-300">
                    অফিশিয়াল প্রশংসাপত্র জেনারেটর
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500">স্বয়ংক্রিয় তথ্য রিপ্লেসমেন্ট ও প্রিন্ট</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Award className="text-indigo-600" size={20} />
                  <span>শিক্ষার্থী প্রশংসাপত্র ও চারিত্রিক প্রত্যয়ন পোর্টাল</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  শিক্ষার্থী নির্বাচন করুন, স্মারক ও তারিখ দিন, প্রয়োজনে বিবরণ এডিট করুন এবং সরাসরি প্রাতিষ্ঠানিক লেটারহেডে প্রিন্ট করুন।
                </p>
              </div>

              {/* প্রিন্ট বাটন */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrintTestimonial}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition cursor-pointer active:scale-98"
                >
                  <Printer size={16} />
                  <span>প্রিন্ট করুন (Print Testimonial)</span>
                </button>
              </div>
            </div>

            {/* ফিল্টার ও লেআউট কন্ট্রোলস */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              {/* শিক্ষার্থী নির্বাচন */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <User size={13} className="text-indigo-600" />
                  <span>শিক্ষার্থী নির্বাচন করুন:</span>
                </label>
                <select
                  value={selectedTestimonialStudent?.studentId || ""}
                  onChange={(e) => setSelectedTestimonialStudentId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
                >
                  {studentList.map((stu) => (
                    <option key={stu.id} value={stu.studentId}>
                      {stu.studentId} - {stu.nameBn} ({stu.course})
                    </option>
                  ))}
                </select>
              </div>

              {/* পেপার সাইজ */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <FileText size={13} className="text-indigo-600" />
                  <span>কাগজের আকার (Paper Size):</span>
                </label>
                <select
                  value={testimonialPaperSize}
                  onChange={(e) => setTestimonialPaperSize(e.target.value as "a4" | "letter")}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
                >
                  <option value="a4">A4 (২১০ × ২৯৭ মিমি - প্রমিত)</option>
                  <option value="letter">Letter (৮.৫ × ১১ ইঞ্চি)</option>
                </select>
              </div>

              {/* ওরিয়েন্টেশন */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <Layers size={13} className="text-indigo-600" />
                  <span>প্রিন্ট মোড (Orientation):</span>
                </label>
                <select
                  value={testimonialOrientation}
                  onChange={(e) => setTestimonialOrientation(e.target.value as "portrait" | "landscape")}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
                >
                  <option value="portrait">পোর্ট্রেট / লম্বালম্বি (Portrait)</option>
                  <option value="landscape">ল্যান্ডস্কেপ / আড়াআড়ি (Landscape)</option>
                </select>
              </div>

              {/* মার্জিন */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <Maximize size={13} className="text-indigo-600" />
                  <span>মার্জিন (Margin):</span>
                </label>
                <select
                  value={testimonialMargin}
                  onChange={(e) => setTestimonialMargin(e.target.value as "normal" | "narrow" | "wide")}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
                >
                  <option value="normal">সাধারণ / Normal (১৫ মিমি)</option>
                  <option value="narrow">সংকীর্ণ / Narrow (৮ মিমি)</option>
                  <option value="wide">প্রশস্ত / Wide (২৫ মিমি)</option>
                </select>
              </div>
            </div>
          </div>

          {/* মূল কন্টেন্ট: বামে এডিটর কার্ড এবং ডানে অফিশিয়াল লেটারহেড প্রিভিউ বক্স */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* বাম কলাম: প্রশংসাপত্র এডিটর কার্ড (xl:col-span-5) */}
            <div className="xl:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Edit className="text-indigo-600" size={17} />
                  <h4 className="font-bold text-slate-900 text-sm">
                    প্রশংসাপত্র এডিটর (স্মারক ও বডি টেক্সট)
                  </h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomTestimonialText(DEFAULT_TESTIMONIAL_TEMPLATE);
                      triggerToast("ডিফল্ট টেমপ্লেট ফিরিয়ে আনা হয়েছে!");
                    }}
                    className="flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 transition cursor-pointer"
                    title="ডিফল্ট অফিশিয়াল বয়ান আনুন"
                  >
                    <RotateCcw size={12} />
                    <span>ডিফল্ট ফরম্যাট আনুন</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        localStorage.setItem("bimdt_testimonial_template", customTestimonialText);
                        triggerToast("টেমপ্লেট সফলভাবে স্থায়ী সংরক্ষণ করা হয়েছে!");
                      } catch {
                        triggerToast("টেমপ্লেট সংরক্ষণে ত্রুটি!");
                      }
                    }}
                    className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition cursor-pointer"
                    title="বর্তমান টেক্সটটি স্থায়ী টেমপ্লেট হিসেবে সংরক্ষণ করুন"
                  >
                    <Save size={12} />
                    <span>টেমপ্লেট সংরক্ষণ (Save)</span>
                  </button>
                </div>
              </div>

              {/* স্মারক নম্বর ও প্রদানের তারিখ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">স্মারক নম্বর (Memo No):</label>
                  <input
                    type="text"
                    value={testimonialMemoNo}
                    onChange={(e) => setTestimonialMemoNo(e.target.value)}
                    placeholder="যেমন: প্র/২০২৬/১১৮"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">প্রদানের তারিখ (Issue Date):</label>
                  <input
                    type="date"
                    value={testimonialIssueDate}
                    onChange={(e) => setTestimonialIssueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* বডি টেক্সট টেক্সটেরিয়া */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-slate-700">
                    প্রশংসাপত্রের বিবরণী টেক্সট (অটো-ট্যাগ সহ সম্পূর্ণ এডিটেবল):
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {customTestimonialText.length} অক্ষর
                  </span>
                </div>
                <textarea
                  ref={testimonialTextareaRef}
                  rows={8}
                  value={customTestimonialText}
                  onChange={(e) => setCustomTestimonialText(e.target.value)}
                  placeholder="প্রশংসাপত্রের বডি টেক্সট লিখুন..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-800 leading-relaxed outline-none focus:ring-2 focus:ring-indigo-500 font-sans focus:bg-white transition"
                />
              </div>

              {/* অটো-ট্যাগ সেকশন */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                    <Sparkles size={12} className="text-amber-500" />
                    <span>উপলব্ধ অটো-ট্যাগ (ক্লিক করে লেখায় যোগ করুন):</span>
                  </span>
                  <span className="text-[10px] text-slate-400">কার্সর পজিশনে ইনসার্ট হবে</span>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
                  {[
                    { tag: "{নাম}", label: "নাম" },
                    { tag: "{ইংরেজি_নাম}", label: "ইংরেজি নাম" },
                    { tag: "{পিতার_নাম}", label: "পিতার নাম" },
                    { tag: "{মাতার_নাম}", label: "মাতার নাম" },
                    { tag: "{জন্ম_তারিখ}", label: "জন্ম তারিখ" },
                    { tag: "{আইডি}", label: "আইডি" },
                    { tag: "{কোর্স}", label: "কোর্স" },
                    { tag: "{ব্যাচ}", label: "ব্যাচ" },
                    { tag: "{সেশন}", label: "সেশন" },
                    { tag: "{গ্রাম}", label: "গ্রাম" },
                    { tag: "{ডাকঘর}", label: "ডাকঘর" },
                    { tag: "{উপজেলা}", label: "উপজেলা" },
                    { tag: "{জেলা}", label: "জেলা" },
                    { tag: "{মোবাইল}", label: "মোবাইল" },
                  ].map((item) => (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => handleInsertTag(item.tag)}
                      className="px-2 py-1 bg-white hover:bg-indigo-50 hover:border-indigo-300 border border-slate-200 rounded-lg text-[10.5px] font-mono text-indigo-700 hover:text-indigo-900 transition cursor-pointer shadow-2xs active:scale-95 flex items-center gap-1"
                      title={`${item.label} ট্যাগ ইনসার্ট করুন`}
                    >
                      <span>{item.tag}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* কুইক অ্যাকশন বাটন সারি */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (testimonialTextareaRef.current) {
                      testimonialTextareaRef.current.focus();
                    }
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
                >
                  <Edit size={13} />
                  <span>সম্পাদনা (Edit)</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintTestimonial}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition cursor-pointer shadow-sm active:scale-98"
                >
                  <Printer size={14} />
                  <span>সরাসরি প্রিন্ট (Print)</span>
                </button>
              </div>
            </div>

            {/* ডান কলাম: অফিশিয়াল লেটারহেড প্রিভিউ বক্স (Image 3 অনুযায়ী) (xl:col-span-7) */}
            <div className="xl:col-span-7 space-y-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <FileText size={16} className="text-indigo-600" />
                  <h4 className="font-bold text-slate-900 text-sm">
                    অফিশিয়াল লেটারহেড প্রিভিউ বক্স (Live Certificate Preview)
                  </h4>
                </div>
                <span className="text-[11px] text-slate-500 font-mono">
                  {selectedTestimonialStudent ? selectedTestimonialStudent.studentId : "No Student Selected"}
                </span>
              </div>

              {/* প্রিন্ট উপযোগী সার্টিফিকেট প্রিভিউ ফ্রেম */}
              <div className="bg-white border-4 border-double border-slate-800 rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden font-serif">
                <div className="relative z-10 space-y-6">
                  {/* ১. প্রাতিষ্ঠানিক হেডার (লোগো, শিরোনাম, ঠিকানা ও শিক্ষার্থীর পাসপোর্ট ছবি) */}
                  <div className="border-b-2 border-slate-900 pb-4">
                    <div className="flex items-start justify-between gap-4">
                      {/* বামে: প্রতিষ্ঠান লোগো */}
                      <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center">
                        <img
                          src={institutionInfo.logo || "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=150"}
                          alt="Institute Logo"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                      </div>

                      {/* মাঝে: প্রতিষ্ঠানের অফিশিয়াল নাম ও যোগাযোগ */}
                      <div className="flex-1 text-center px-2">
                        <h1 className="text-base sm:text-xl font-black text-blue-900 tracking-wide">
                          {institutionInfo.nameBn}
                        </h1>
                        <h2 className="text-[10px] sm:text-xs font-bold text-slate-900 uppercase tracking-widest mt-0.5">
                          {institutionInfo.nameEn}
                        </h2>
                        <p className="text-[10px] sm:text-[11px] text-slate-600 mt-1 font-sans">
                          {institutionInfo.address}
                        </p>
                        <p className="text-[9.5px] sm:text-[10px] text-slate-500 font-sans">
                          {institutionInfo.emailWebsite}
                        </p>
                      </div>

                      {/* ডানে: শিক্ষার্থীর পাসপোর্ট সাইজ ছবি */}
                      <div className="w-20 h-24 sm:w-24 sm:h-28 shrink-0 border-2 border-slate-400 rounded-md overflow-hidden bg-slate-50 flex items-center justify-center shadow-xs">
                        {selectedTestimonialStudent?.studentPhoto || selectedTestimonialStudent?.photo ? (
                          <img
                            src={selectedTestimonialStudent.studentPhoto || selectedTestimonialStudent.photo}
                            alt={selectedTestimonialStudent.nameBn}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center p-2">
                            <User size={28} className="mx-auto text-slate-300" />
                            <span className="text-[8px] font-sans text-slate-400 block mt-1">পাসপোর্ট ছবি</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ২. সার্টিফিকেট টাইটেল ব্যাজ */}
                  <div className="text-center my-3">
                    <span className="inline-block border-2 border-blue-900 bg-slate-50 text-blue-900 px-6 sm:px-10 py-1.5 rounded-lg text-sm sm:text-lg font-bold tracking-widest uppercase shadow-2xs">
                      প্রশংসাপত্র / TESTIMONIAL
                    </span>
                  </div>

                  {/* ৩. স্মারক নম্বর ও প্রদানের তারিখ */}
                  <div className="flex justify-between items-center text-xs font-sans text-slate-700 border-b border-dashed border-slate-300 pb-2">
                    <div>
                      <strong>স্মারক নং:</strong>{" "}
                      <span className="font-mono">{testimonialMemoNo}</span>
                    </div>
                    <div>
                      <strong>প্রদানের তারিখ:</strong>{" "}
                      <span className="font-mono">{testimonialIssueDate}</span>
                    </div>
                  </div>

                  {/* ৪. প্রশংসাপত্রের মূল বডি টেক্সট (লাইভ অটো-রিপ্লেসমেন্ট সহ) */}
                  <div className="text-xs sm:text-sm leading-relaxed sm:leading-loose text-slate-900 text-justify whitespace-pre-line px-1 sm:px-3 min-h-[160px]">
                    {generateDynamicTestimonial(customTestimonialText, selectedTestimonialStudent)}
                  </div>

                  {/* ৫. অফিশিয়াল সাইন ও সিল ব্লক (শিক্ষার্থী, পরীক্ষা নিয়ন্ত্রক ও অধ্যক্ষ) */}
                  <div className="pt-12 sm:pt-16 flex justify-between items-end text-xs font-sans">
                    <div className="text-center w-28 sm:w-36">
                      <div className="h-6"></div>
                      <div className="border-t border-slate-700 pt-1.5 font-bold text-slate-800 text-[11px]">
                        শিক্ষার্থীর স্বাক্ষর
                      </div>
                    </div>

                    <div className="text-center w-28 sm:w-36">
                      <div className="w-16 h-16 sm:w-18 sm:h-18 mx-auto mb-1 rounded-full border-1.5 border-dashed border-slate-400 flex items-center justify-center text-[9px] text-slate-400">
                        অফিশিয়াল সিল
                      </div>
                      <div className="border-t border-slate-700 pt-1.5 font-bold text-slate-800 text-[11px]">
                        পরীক্ষা নিয়ন্ত্রক / রেজিস্টার
                      </div>
                    </div>

                    <div className="text-center w-28 sm:w-36">
                      <div className="h-6"></div>
                      <div className="border-t border-slate-700 pt-1.5 font-bold text-slate-900 text-[11px]">
                        অধ্যক্ষ / পরিচালক
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
           ট্যাব ৪: প্রতিষ্ঠান সেটিংস (হেডার/লোগো)
         ========================================================================= */}
      {portalSubTab === "settings" && (
        <div className="space-y-4">
          <InstitutionSettingsView
            onSaved={(updated) => {
              setInstitutionInfo(updated);
              triggerToast("প্রতিষ্ঠান সেটিংস ও লোগো সফলভাবে সংরক্ষিত হয়েছে!");
            }}
          />
        </div>
      )}

          </>
        )}

      </div>

      {/* কোর্স লিস্ট ম্যানেজমেন্ট মডাল */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">কোর্স লিস্ট নিয়ন্ত্রণ ও এডিট</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="নতুন কোর্স..."
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                className="flex-1 border p-2 rounded-xl text-xs outline-none focus:border-indigo-600"
              />
              <button
                type="button"
                onClick={() => {
                  if (newCourseName.trim()) {
                    if (courseList.includes(newCourseName.trim())) {
                      alert("এই কোর্সটি ইতিমধ্যে তালিকায় রয়েছে!");
                      return;
                    }
                    setCourseList([...courseList, newCourseName.trim()]);
                    setNewCourseName("");
                    triggerToast("নতুন কোর্স যোগ করা হয়েছে!");
                  }
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-2 rounded-xl text-xs cursor-pointer transition"
              >
                যোগ করুন
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {courseList.map((c, i) => (
                <div key={i} className="flex justify-between items-center p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                  <span className="font-semibold text-slate-800">{c}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (courseList.length === 1) {
                        alert("কমপক্ষে একটি কোর্স থাকতে হবে!");
                        return;
                      }
                      setCourseList(courseList.filter((_, idx) => idx !== i));
                      triggerToast("কোর্স মুছে ফেলা হয়েছে!");
                    }}
                    className="text-rose-500 hover:text-rose-700 text-[11px] font-bold cursor-pointer"
                  >
                    মুছুন
                  </button>
                </div>
              ))}
            </div>
            <div className="text-right pt-2 border-t">
              <button
                onClick={() => setShowCourseModal(false)}
                className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ইন-অ্যাপ আবেদন ডিলিট নিশ্চিতকরণ মডেল (ক্যাপচার ২৩_৫) */}
      {applicationToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  আবেদন ফরম অপসারণ নিশ্চিতকরণ
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  আপনি কি নিশ্চিতভাবে আবেদনকারী{" "}
                  <strong className="text-slate-900 font-bold">
                    {applicationToDelete.nameBn || applicationToDelete.nameEn || "নামবিহীন"}
                  </strong>{" "}
                  (ফরম নং:{" "}
                  <strong className="font-mono text-amber-800 font-bold">
                    {applicationToDelete.formNo}
                  </strong>
                  )-এর আবেদনটি মুছে ফেলতে চান?
                </p>
              </div>
            </div>

            <div className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200 text-xs space-y-1.5">
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-semibold text-slate-500">আবেদনকারীর নাম:</span>
                <span className="font-bold text-slate-900">{applicationToDelete.nameBn || applicationToDelete.nameEn || "—"}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-semibold text-slate-500">ফরম নম্বর:</span>
                <span className="font-mono font-bold text-amber-800">{applicationToDelete.formNo}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-semibold text-slate-500">কাঙ্ক্ষিত কোর্স:</span>
                <span className="font-semibold text-slate-800">{applicationToDelete.course}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-semibold text-slate-500">মোবাইল নম্বর:</span>
                <span className="font-mono font-semibold text-indigo-700">{applicationToDelete.phone || "—"}</span>
              </div>
              <p className="text-[11px] text-rose-600 pt-1.5 flex items-center gap-1 border-t border-amber-200/80 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                সতর্কতা: রেকর্ডটি মুছে ফেললে আবেদন ডাটাবেজ (bimdt_applications_database) থেকে স্থায়ীভাবে বাদ পড়বে।
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setApplicationToDelete(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDeleteApplication}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition cursor-pointer"
              >
                <Trash2 size={13} />
                <span>হ্যাঁ, মুছে ফেলুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ইন-অ্যাপ শিক্ষার্থী ডিলিট নিশ্চিতকরণ মডেল */}
      {studentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  শিক্ষার্থী তথ্য অপসারণ নিশ্চিতকরণ
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  আপনি কি নিশ্চিতভাবে শিক্ষার্থী{" "}
                  <strong className="text-slate-900 font-bold">{studentToDelete.nameBn}</strong>{" "}
                  (আইডি: <strong className="font-mono text-indigo-700 font-bold">{studentToDelete.studentId}</strong>)-এর তথ্য মুছে ফেলতে চান?
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-semibold text-slate-500">শিক্ষার্থীর নাম:</span>
                <span className="font-bold text-slate-900">{studentToDelete.nameBn}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-semibold text-slate-500">শিক্ষার্থী আইডি:</span>
                <span className="font-mono font-bold text-indigo-700">{studentToDelete.studentId}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-semibold text-slate-500">কোর্স:</span>
                <span className="font-semibold text-slate-800">{studentToDelete.course}</span>
              </div>
              <p className="text-[11px] text-rose-600 pt-1.5 flex items-center gap-1 border-t border-slate-200 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                সতর্কতা: মুছে ফেলা হলে এই শিক্ষার্থীর তথ্য ডাটাবেজ থেকে স্থায়ীভাবে বাদ পড়বে।
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDeleteStudent}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition cursor-pointer"
              >
                <Trash2 size={13} />
                <span>হ্যাঁ, মুছে ফেলুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ইউনিভার্সাল ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল (Capture 27_4) */}
      <ModuleRecycleBinModal
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        moduleKey="admissions"
        moduleTitle="ভর্তি ও আবেদন পোর্টাল"
        onRestore={handleRestoreAdmission}
      />
    </div>
  );
}

export { AdmissionPortalModule, AdmissionPortalSystem, AdmissionPortalWithIndexedDB, AdmissionPortalGuaranteed } from "./AdmissionPortalModule";

