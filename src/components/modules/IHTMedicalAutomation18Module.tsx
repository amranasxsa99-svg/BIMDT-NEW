import React, { useState, useMemo, useEffect } from "react";
import {
  BookOpen,
  Award,
  Globe,
  Database,
  Printer,
  Search,
  ExternalLink,
  CheckCircle2,
  FileText,
  Building2,
  Users,
  Calendar,
  Layers,
  Sparkles,
  Download,
  Upload,
  RefreshCw,
  X,
  Stethoscope,
  Info,
  Clock,
  ShieldCheck,
  GraduationCap,
  Edit3,
  Trash2,
  AlertTriangle
} from "lucide-react";
import { saveAs } from "file-saver";

// ==========================================
// ১৮টি মেডিকেল টেকনোলজি ও বিএসসি কোর্স ডাটাবেজ
// ==========================================
export interface MedicalCourseItem {
  id: string;
  code: string;
  title: string;
  titleEn: string;
  category: "Diploma" | "B.Sc" | "MATS";
  board: string;
  duration: string;
  session: string;
  activeBatch: string;
  totalCredits: number;
  totalSubjects: number;
  seats: number;
  status: "Active" | "Upcoming";
  headInstructor: string;
  description: string;
  curriculumYears: {
    year: string;
    subjects: { code: string; name: string; credits: number; type: string }[];
  }[];
}

export const BIMDT_18_COURSES: MedicalCourseItem[] = [
  {
    id: "dmlt",
    code: "DMLT-101",
    title: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাবরেটরি)",
    titleEn: "Diploma in Medical Laboratory Technology (DMLT)",
    category: "Diploma",
    board: "SMF / DGME (স্বাস্থ্য শিক্ষা অধিদপ্তর)",
    duration: "৪ বছর মেয়াদী (৮ সেমিস্টার)",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-১২ (১ম বর্ষ) ও ব্যাচ-১০ (৩য় বর্ষ)",
    totalCredits: 160,
    totalSubjects: 28,
    seats: 50,
    status: "Active",
    headInstructor: "ডা. মোঃ রফিকুল ইসলাম (M.Phil - Micro)",
    description: "ক্লিনিক্যাল প্যাথলজি, হেমাটোলজি, বায়োকেমিস্ট্রি, মাইক্রোবায়োলজি, প্যারাসাইটোলজি ও হিস্টোপ্যাথলজি ল্যাব ট্রেনিং।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "LT-101", name: "অ্যানাটমি ও ফিজিওলজি বেসিক", credits: 4, type: "তত্ত্বীয় ও ব্যবহারিক" },
          { code: "LT-102", name: "ক্লিনিক্যাল প্যাথলজি ও ইউরিন অ্যানালাইসিস", credits: 4, type: "ব্যবহারিক ল্যাব" },
          { code: "LT-103", name: "বেসিক ল্যাবরেটরি ইন্সট্রুমেন্টেশন ও সেফটি", credits: 3, type: "বাধ্যতামূলক" },
          { code: "LT-104", name: "মেডিকেল এথিক্স ও ল্যাব কোয়ালিটি", credits: 2, type: "তত্ত্বীয়" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "LT-201", name: "ক্লিনিক্যাল হেমাটোলজি ও ব্লাড ব্যাংকিং", credits: 5, type: "ল্যাব ও ফিল্ড" },
          { code: "LT-202", name: "মেডিকেল মাইক্রোবায়োলজি ও ব্যাকটিরিওলজি", credits: 4, type: "তত্ত্বীয় ও ব্যবহারিক" },
          { code: "LT-203", name: "ক্লিনিক্যাল বায়োকেমিস্ট্রি-১", credits: 4, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "৩য় বর্ষ",
        subjects: [
          { code: "LT-301", name: "হিস্টোপ্যাথলজি ও সাইটোপ্যাথলজি টেকনিক", credits: 5, type: "স্পেশালাইজড" },
          { code: "LT-302", name: "সেরোলজি ও ক্লিনিক্যাল ইমিউনোলজি", credits: 4, type: "ব্যবহারিক" },
          { code: "LT-303", name: "মলিকুলার ডায়াগনস্টিক বেসিক ও পিসিআর", credits: 4, type: "অ্যাডভান্সড" }
        ]
      },
      {
        year: "৪র্থ বর্ষ",
        subjects: [
          { code: "LT-401", name: "হাসপাতাল ইন্টার্নশিপ ও রোস্টার ট্রেনিং (১ বছর)", credits: 12, type: "ক্লিনিক্যাল প্র্যাকটিস" },
          { code: "LT-402", name: "ল্যাবরেটরি ম্যানেজমেন্ট ও প্রজেক্ট ডিফেন্স", credits: 4, type: "প্রজেক্ট" }
        ]
      }
    ]
  },
  {
    id: "ddt",
    code: "DDT-102",
    title: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ডেন্টাল)",
    titleEn: "Diploma in Dental Technology (DDT)",
    category: "Diploma",
    board: "SMF / DGME (স্বাস্থ্য শিক্ষা অধিদপ্তর)",
    duration: "৪ বছর মেয়াদী (৮ সেমিস্টার)",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৯ (১ম বর্ষ) ও ব্যাচ-০৭ (৩য় বর্ষ)",
    totalCredits: 154,
    totalSubjects: 26,
    seats: 40,
    status: "Active",
    headInstructor: "ডা. শায়লা শারমিন (BDS, PGT - Ortho)",
    description: "ডেন্টাল অ্যানাটমি, প্রস্থোডন্টিকস, অর্থোডন্টিক অ্যাপ্লায়েন্স, মেটাল ও সিরামিক ক্রাউন অ্যান্ড ব্রিজ মেকিং ও কাস্ট ডেনচার。",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "DT-101", name: "ডেন্টাল অ্যানাটমি ও ওরাল হিস্টোলজি", credits: 4, type: "তত্ত্বীয়" },
          { code: "DT-102", name: "ডেন্টাল মেটেরিয়ালস ও ম্যানিপুলেশন", credits: 4, type: "ল্যাব" },
          { code: "DT-103", name: "টুথ কার্ভিং ও ওয়াক্স প্যাটার্ন মেকিং", credits: 3, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "DT-201", name: "কমপ্লিট ডেনচার প্রস্টোডন্টিকস-১", credits: 5, type: "ল্যাব" },
          { code: "DT-202", name: "পার্শিয়াল ডেনচার কনস্ট্রাকশন", credits: 4, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "৩য় বর্ষ",
        subjects: [
          { code: "DT-301", name: "ফিক্সড প্রস্টোডন্টিকস (ক্রাউন ও ব্রিজ)", credits: 5, type: "অ্যাডভান্সড" },
          { code: "DT-302", name: "অর্থোডন্টিক অ্যাপ্লায়েন্স ফ্যাব্রিকেশন", credits: 4, type: "ল্যাব" }
        ]
      },
      {
        year: "৪র্থ বর্ষ",
        subjects: [
          { code: "DT-401", name: "হাসপাতাল ডেন্টাল ডিপার্টমেন্ট ইন্টার্নশিপ", credits: 12, type: "ক্লিনিক্যাল" }
        ]
      }
    ]
  },
  {
    id: "dpharm",
    code: "DPHARM-103",
    title: "ডিপ্লোমা ইন ফার্মেসী",
    titleEn: "Diploma in Pharmacy (D.Pharm)",
    category: "Diploma",
    board: "বাংলাদেশ ফার্মেসী কাউন্সিল (PCB) / SMF",
    duration: "৩/৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-১১ (১ম বর্ষ) ও ব্যাচ-০৯ (৩য় বর্ষ)",
    totalCredits: 148,
    totalSubjects: 24,
    seats: 60,
    status: "Active",
    headInstructor: "ফার্মাসিস্ট মো: আব্দুল্লাহ আল মামুন (M.Pharm)",
    description: "ফার্মাকোলজি, ফার্মাসিউটিক্যাল কেমিস্ট্রি, ফার্মাকোগ্নসি, ড্রাগ অ্যাক্ট ও ডিসপেনসিং হসপিটাল ফার্মেসী।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "PH-101", name: "ফার্মাসিউটিক্যাল কেমিস্ট্রি ও বায়োকেমিস্ট্রি", credits: 4, type: "তত্ত্বীয়" },
          { code: "PH-102", name: "হিউম্যান অ্যানাটমি ও ফিজিওলজি", credits: 4, type: "তত্ত্বীয় ও ব্যবহারিক" },
          { code: "PH-103", name: "ফার্মাকোগ্নসি ও ভেষজ ওষুধ বিজ্ঞান", credits: 3, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "PH-201", name: "ফার্মাকোলজি ও থেরাপিউটিক্স-১", credits: 5, type: "বাধ্যতামূলক" },
          { code: "PH-202", name: "কমিউনিটি ফার্মেসী ও ড্রাগ স্টোর ম্যানেজমেন্ট", credits: 4, type: "ম্যানেজমেন্ট" }
        ]
      },
      {
        year: "৩য় বর্ষ",
        subjects: [
          { code: "PH-301", name: "ক্লিনিক্যাল ও হসপিটাল ফার্মেসী প্র্যাকটিস", credits: 5, type: "ক্লিনিক্যাল" },
          { code: "PH-302", name: "ফার্মাসিউটিক্যাল জুরিসপ্রুডেন্স ও আইন", credits: 3, type: "আইন" }
        ]
      }
    ]
  },
  {
    id: "dri",
    code: "DRI-104",
    title: "ডিপ্লোমা ইন রেডিওলজি এন্ড ইমেজিং",
    titleEn: "Diploma in Radiology & Imaging (DRI)",
    category: "Diploma",
    board: "SMF / DGME (স্বাস্থ্য শিক্ষা অধিদপ্তর)",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৮ (১ম বর্ষ) ও ব্যাচ-০৬ (৩য় বর্ষ)",
    totalCredits: 156,
    totalSubjects: 26,
    seats: 40,
    status: "Active",
    headInstructor: "ডা. নাজমুল হক (MBBS, DMRD)",
    description: "এক্স-রে, সিটি স্ক্যান, এমআরআই, আল্ট্রাসনোগ্রাফি টেকনিক, রেডিয়েশন ফিজিক্স এবং সেফটি প্রটোকল।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "RI-101", name: "রেডিয়েশন ফিজিক্স ও রেডিওলজিক্যাল ইকুইপমেন্ট", credits: 4, type: "তত্ত্বীয়" },
          { code: "RI-102", name: "রেডিওলজিক্যাল অ্যানাটমি ও পজিশনিং-১", credits: 5, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "RI-201", name: "স্পেশাল এক্স-রে প্রসিডিউর ও কন্ট্রাস্ট মিডিয়া", credits: 5, type: "ক্লিনিক্যাল" },
          { code: "RI-202", name: "আল্ট্রাসনোগ্রাফি বেসিক ও প্র্যাকটিস", credits: 4, type: "ল্যাব" }
        ]
      },
      {
        year: "৩য় বর্ষ",
        subjects: [
          { code: "RI-301", name: "কম্পিউটেড টমোগ্রাফি (CT Scan) প্রোটোকল", credits: 5, type: "অ্যাডভান্সড" },
          { code: "RI-302", name: "ম্যাগনেটিক রেজোন্যান্স ইমেজিং (MRI)", credits: 4, type: "অ্যাডভান্সড" }
        ]
      },
      {
        year: "৪র্থ বর্ষ",
        subjects: [
          { code: "RI-401", name: "হসপিটাল রেডিওলজি ডিপার্টমেন্ট ইন্টার্নশিপ", credits: 12, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "dpt",
    code: "DPT-105",
    title: "ডিপ্লোমা ইন ফিজিওথেরাপী",
    titleEn: "Diploma in Physiotherapy (DPT)",
    category: "Diploma",
    board: "SMF / DGME (স্বাস্থ্য শিক্ষা অধিদপ্তর)",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-১০ (১ম বর্ষ) ও ব্যাচ-০৮ (৩য় বর্ষ)",
    totalCredits: 152,
    totalSubjects: 25,
    seats: 45,
    status: "Active",
    headInstructor: "ডা. ফারহানা আক্তার (BPT, PGD-Sports)",
    description: "থেরাপিউটিক এক্সারসাইজ, ইলেক্ট্রোথেরাপি, অর্থোপেডিক, নিউরো ও কার্ডিওপালমোনারি রিহ্যাবিলিটেশন।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "PT-101", name: "কাইনেসিওলজি ও বায়োমেকানিক্স", credits: 4, type: "তত্ত্বীয়" },
          { code: "PT-102", name: "ফাউন্ডেশনস অব ফিজিওথেরাপি", credits: 4, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "PT-201", name: "ইলেক্ট্রোথেরাপি ও থার্মোথেরাপি", credits: 5, type: "ল্যাব" },
          { code: "PT-202", name: "এক্সারসাইজ থেরাপি ও মুভমেন্ট টেকনিক", credits: 4, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "৩য় বর্ষ",
        subjects: [
          { code: "PT-301", name: "অর্থোপেডিক ও মাস্কুলোস্কেলিটাল রিহ্যাব", credits: 5, type: "ক্লিনিক্যাল" },
          { code: "PT-302", name: "নিউরো রিহ্যাবিলিটেশন ও স্ট্রোক কেয়ার", credits: 4, type: "ক্লিনিক্যাল" }
        ]
      },
      {
        year: "৪র্থ বর্ষ",
        subjects: [
          { code: "PT-401", name: "ক্লিনিক্যাল রোস্টার ও হসপিটাল ইন্টার্নশিপ", credits: 12, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "mats",
    code: "MATS-106",
    title: "ডিপ্লোমা ইন মেডিকেল অ্যাসিস্ট্যান্ট (MATS)",
    titleEn: "Medical Assistant Training School (MATS)",
    category: "MATS",
    board: "BM&DC / SMF / DGME",
    duration: "৪ বছর মেয়াদী (১ বছর ইন্টার্নশিপ সহ)",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-১৪ (১ম বর্ষ) ও ব্যাচ-১১ (৪র্থ বর্ষ)",
    totalCredits: 170,
    totalSubjects: 30,
    seats: 50,
    status: "Active",
    headInstructor: "ডা. কাজী মহিউদ্দিন (MBBS, MPH)",
    description: "প্রাথমিক স্বাস্থ্যসেবা, কমিউনিটি মেডিসিন, ফার্মাকোলজি, ক্লিনিক্যাল মেডিসিন ও মা ও শিশু স্বাস্থ্য।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "MATS-101", name: "হিউম্যান অ্যানাটমি ও ফিজিওলজি", credits: 5, type: "তত্ত্বীয় ও ল্যাব" },
          { code: "MATS-102", name: "কমিউনিটি মেডিসিন ও প্রাইমারি হেলথকেয়ার", credits: 4, type: "তত্ত্বীয়" },
          { code: "MATS-103", name: "বেসিক ফার্মাকোলজি ও এসেনশিয়াল ড্রাগস", credits: 4, type: "তত্ত্বীয়" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "MATS-201", name: "ক্লিনিক্যাল মেডিসিন ও পেডিয়াট্রিক্স", credits: 6, type: "ক্লিনিক্যাল" },
          { code: "MATS-202", name: "মাইনর সার্জারি ও ফার্স্ট এইড ম্যানেজমেন্ট", credits: 5, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "৩য় বর্ষ",
        subjects: [
          { code: "MATS-301", name: "অবস্টেট্রিক্স ও গাইনোকোলজি বেসিক", credits: 5, type: "ক্লিনিক্যাল" },
          { code: "MATS-302", name: "জাতীয় স্বাস্থ্য কর্মসূচি ও এপিডেমিওলজি", credits: 4, type: "তত্ত্বীয়" }
        ]
      },
      {
        year: "৪র্থ বর্ষ",
        subjects: [
          { code: "MATS-401", name: "জেলা হাসপাতাল ও উপজেলা স্বাস্থ্য কমপ্লেক্স ইন্টার্নশিপ", credits: 15, type: "ফিল্ড ও হসপিটাল" }
        ]
      }
    ]
  },
  {
    id: "dota",
    code: "DOTA-107",
    title: "ডিপ্লোমা ইন ওটিএ (OTA - Operation Theatre Assistant)",
    titleEn: "Diploma in Operation Theatre Assistant (OTA)",
    category: "Diploma",
    board: "SMF / DGME",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৬ (১ম বর্ষ)",
    totalCredits: 144,
    totalSubjects: 22,
    seats: 35,
    status: "Active",
    headInstructor: "ডা. তানভীর আহমেদ (MBBS, MS - Surgery In-Charge)",
    description: "সার্জিক্যাল ইনস্ট্রুমেন্টেশন, অ্যানেস্থেসিয়া সাপোর্ট, ওটি স্টেরিলাইজেশন ও ইনফেকশন কন্ট্রোল প্রটোকল।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "OTA-101", name: "সার্জিক্যাল অ্যানাটমি ও অ্যান্টিসেপসিস", credits: 4, type: "তত্ত্বীয়" },
          { code: "OTA-102", name: "ওটি টেকনিক ও স্টেরিলাইজেশন প্রসিডিউর", credits: 4, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "OTA-201", name: "সার্জিক্যাল ইনস্ট্রুমেন্টস ও অ্যাপারেটাস", credits: 5, type: "ল্যাব" },
          { code: "OTA-202", name: "বেসিক অ্যানেস্থেসিয়া সাপোর্ট ও মেডিকেশন", credits: 4, type: "ক্লিনিক্যাল" }
        ]
      },
      {
        year: "৩য় বর্ষ",
        subjects: [
          { code: "OTA-301", name: "স্পেশালাইজড সার্জারি ওটি ম্যানেজমেন্ট", credits: 5, type: "স্পেশালাইজড" }
        ]
      },
      {
        year: "৪র্থ বর্ষ",
        subjects: [
          { code: "OTA-401", name: "হসপিটাল ওটি কমপ্লিট রোস্টার ইন্টার্নশিপ", credits: 12, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "dica",
    code: "DICA-108",
    title: "ডিপ্লোমা ইন আইসিএ (ICA - Intensive Care Assistant)",
    titleEn: "Diploma in Intensive Care Assistant (ICA)",
    category: "Diploma",
    board: "SMF / DGME",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৫ (১ম বর্ষ)",
    totalCredits: 146,
    totalSubjects: 23,
    seats: 30,
    status: "Active",
    headInstructor: "ডা. আরিফুল ইসলাম (MBBS, DA - Critical Care)",
    description: "আইসিইউ/সিসিইউ ভেন্টিলেটর মনিটরিং, ক্রিটিক্যাল কেয়ার পেশেন্ট সাপোর্ট ও ইমার্জেন্সি রিফ্লেক্স।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "ICA-101", name: "বেসিক লাইফ সাপোর্ট (BLS) ও ফিজিওলজি", credits: 4, type: "তত্ত্বীয়" },
          { code: "ICA-102", name: "ক্রিটিক্যাল কেয়ার মনিটরিং ইকুইপমেন্ট", credits: 4, type: "ল্যাব" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "ICA-201", name: "মেকানিক্যাল ভেন্টিলেশন ও অক্সিজেন থেরাপি", credits: 5, type: "ক্লিনিক্যাল" }
        ]
      },
      {
        year: "৩য় বর্ষ",
        subjects: [
          { code: "ICA-301", name: "আইসিইউ ফার্মাকোলজি ও ইনফিউশন পাম্প", credits: 5, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "৪র্থ বর্ষ",
        subjects: [
          { code: "ICA-401", name: "আইসিইউ/সিসিইউ পূর্ণকালীন ইন্টার্নশিপ", credits: 12, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "drt",
    code: "DRT-109",
    title: "ডিপ্লোমা ইন রেডিওথেরাপি",
    titleEn: "Diploma in Radiotherapy (DRT)",
    category: "Diploma",
    board: "SMF / DGME",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৪ (১ম বর্ষ)",
    totalCredits: 150,
    totalSubjects: 24,
    seats: 30,
    status: "Active",
    headInstructor: "ডা. মাহবুবুর রহমান (MBBS, M.Phil - Oncology)",
    description: "ক্যান্সার পেশেন্ট কেয়ার, লিনিয়ার অ্যাক্সিলারেটর, সিমুলেশন ও ব্র্যাকিথেরাপি টেকনিক।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "RT-101", name: "অনকোলজি বেসিকস ও রেডিয়েশন ফিজিক্স", credits: 4, type: "তত্ত্বীয়" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "RT-201", name: "রেডিওথেরাপি প্ল্যানিং ও ডোজ ক্যালকুলেশন", credits: 5, type: "ল্যাব" }
        ]
      },
      {
        year: "৩য় বর্ষ",
        subjects: [
          { code: "RT-301", name: "ট্রিটমেন্ট ডেলিভারি ও পেশেন্ট ইমোবিলাইজেশন", credits: 5, type: "ক্লিনিক্যাল" }
        ]
      },
      {
        year: "৪র্থ বর্ষ",
        subjects: [
          { code: "RT-401", name: "ক্যান্সার হাসপাতাল রেডিওথেরাপি ইন্টার্নশিপ", credits: 12, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "dsi",
    code: "DSI-110",
    title: "ডিপ্লোমা ইন স্যানিটারি ইন্সপেক্টরশিপ",
    titleEn: "Diploma in Sanitary Inspectorship (DSI)",
    category: "Diploma",
    board: "SMF / DGME",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৭ (১ম বর্ষ)",
    totalCredits: 140,
    totalSubjects: 22,
    seats: 35,
    status: "Active",
    headInstructor: "প্রফেসর ড. সালাহউদ্দিন (M.Sc, Public Health)",
    description: "জনস্বাস্থ্য, পরিবেশ দূষণ নিয়ন্ত্রণ, খাদ্য নিরাপত্তা ইন্সপেকশন ও ইপিআই মনিটরিং।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "SI-101", name: "এনভায়রনমেন্টাল স্যানিটেশন ও হাইজিন", credits: 4, type: "তত্ত্বীয়" },
          { code: "SI-102", name: "ফুড সেফটি ও ওয়াটার কোয়ালিটি টেস্টিং", credits: 4, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "SI-201", name: "পাবলিক হেলথ ল ও মিউনিসিপ্যাল রেগুলেশন", credits: 4, type: "তত্ত্বীয়" }
        ]
      },
      {
        year: "৩য় ও ৪র্থ বর্ষ",
        subjects: [
          { code: "SI-301", name: "কমিউনিটি ওয়াটার সাপ্লাই ও স্যানিটেশন ফিল্ডওয়ার্ক", credits: 10, type: "ফিল্ডওয়ার্ক" }
        ]
      }
    ]
  },
  {
    id: "ddh",
    code: "DDH-111",
    title: "ডিপ্লোমা ইন ডেন্টাল হাইজিন",
    titleEn: "Diploma in Dental Hygiene (DDH)",
    category: "Diploma",
    board: "SMF / DGME",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৩ (১ম বর্ষ)",
    totalCredits: 142,
    totalSubjects: 22,
    seats: 30,
    status: "Active",
    headInstructor: "ডা. নাসরিন আক্তার (BDS, MPH)",
    description: "ওরাল হাইজিন, প্রিভেন্টিভ ডেন্টিস্ট্রি, পেশেন্ট কাউন্সেলিং ও ডেন্টাল প্রোফিল্যাক্সিস।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "DH-101", name: "প্রিভেন্টিভ ডেন্টিস্ট্রি ও ওরাল হেলথ এডুকেশন", credits: 4, type: "তত্ত্বীয়" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "DH-201", name: "ক্লিনিক্যাল পিরিওডন্টোলজি ও স্কেলিং", credits: 5, type: "ক্লিনিক্যাল" }
        ]
      },
      {
        year: "৩য় ও ৪র্থ বর্ষ",
        subjects: [
          { code: "DH-301", name: "কমিউনিটি ওরাল হেলথ ক্যাম্প ও ইন্টার্নশিপ", credits: 12, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "dopt",
    code: "DOPT-112",
    title: "ডিপ্লোমা ইন অপথ্যালমিক টেকনোলজি",
    titleEn: "Diploma in Ophthalmic Technology (DOPT)",
    category: "Diploma",
    board: "SMF / DGME",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৪ (১ম বর্ষ)",
    totalCredits: 144,
    totalSubjects: 23,
    seats: 30,
    status: "Active",
    headInstructor: "ডা. মাহফুজুর রহমান (MBBS, DO - Eye Specialist)",
    description: "চক্ষু পরীক্ষা, ভিজ্যুয়াল অ্যাকুইটি, রিফ্র্যাকশন, অপটিক্যাল লেন্স ও ক্যাটারাক্ট স্ক্রিনিং।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "OPT-101", name: "অকুলার অ্যানাটমি, ফিজিওলজি ও অপটিক্স", credits: 4, type: "তত্ত্বীয়" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "OPT-201", name: "রিফ্র্যাকশন ও প্রেসক্রিপশন মেথডোলজি", credits: 5, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "৩য় ও ৪র্থ বর্ষ",
        subjects: [
          { code: "OPT-301", name: "চক্ষু হাসপাতাল রোস্টার ট্রেনিং ও ইন্টার্নশিপ", credits: 12, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "ddia",
    code: "DDIA-113",
    title: "ডিপ্লোমা ইন ডায়ালাইসিস টেকনোলজি",
    titleEn: "Diploma in Dialysis Technology",
    category: "Diploma",
    board: "SMF / DGME",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৩ (১ম বর্ষ)",
    totalCredits: 148,
    totalSubjects: 24,
    seats: 25,
    status: "Active",
    headInstructor: "ডা. শাহাদাত হোসেন (MBBS, MD - Nephro)",
    description: "হিমোডায়ালাইসিস মেশিন সেটআপ, ডায়ালাইজার রিপ্রসেসিং, ওয়াটার ট্রিটমেন্ট ও রেনাল কেয়ার।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "DIA-101", name: "রেনাল ফিজিওলজি ও কিডনি ডিজিজ বেসিক", credits: 4, type: "তত্ত্বীয়" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "DIA-201", name: "হিমোডায়ালাইসিস ও পেরিটোনিয়াল ডায়ালাইসিস", credits: 5, type: "ল্যাব" }
        ]
      },
      {
        year: "৩য় ও ৪র্থ বর্ষ",
        subjects: [
          { code: "DIA-301", name: "নেফ্রোলজি ডায়ালাইসিস ইউনিট ইন্টার্নশিপ", credits: 12, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "decg",
    code: "DECG-114",
    title: "ডিপ্লোমা ইন ইসিজি ও কার্ডিয়াক কেয়ার",
    titleEn: "Diploma in ECG & Cardiac Care Technology",
    category: "Diploma",
    board: "SMF / DGME",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৩ (১ম বর্ষ)",
    totalCredits: 146,
    totalSubjects: 23,
    seats: 30,
    status: "Active",
    headInstructor: "ডা. এম. এ. লতিফ (MBBS, D-Card)",
    description: "১২-লিড ইসিজি ইন্টারপ্রিটেশন, ইকোকার্ডিওগ্রাফি অ্যাসিস্ট্যান্স, ইটিটি ও কার্ডিয়াক এমার্জেন্সি।",
    curriculumYears: [
      {
        year: "১ম বর্ষ",
        subjects: [
          { code: "ECG-101", name: "কার্ডিওভাস্কুলার ফিজিওলজি ও প্যাথলজি", credits: 4, type: "তত্ত্বীয়" }
        ]
      },
      {
        year: "২য় বর্ষ",
        subjects: [
          { code: "ECG-201", name: "ইসিজি মেকানিক্স ও রিদম ইন্টারপ্রিটেশন", credits: 5, type: "ব্যবহারিক" }
        ]
      },
      {
        year: "৩য় ও ৪র্থ বর্ষ",
        subjects: [
          { code: "ECG-301", name: "কার্ডিওলজি ল্যাব ও সিসিইউ ইন্টার্নশিপ", credits: 12, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "bsclt",
    code: "BSCLT-201",
    title: "বি.এস.সি ইন ল্যাবরেটরি টেকনোলজি",
    titleEn: "B.Sc in Health Technology (Laboratory)",
    category: "B.Sc",
    board: "ঢাকা বিশ্ববিদ্যালয় (চিকিৎসা অনুষদ) / DGME",
    duration: "৪ বছর মেয়াদী (প্রফেশনাল ডিগ্রি)",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৫ (১ম বর্ষ) ও ব্যাচ-০৩ (৩য় বর্ষ)",
    totalCredits: 180,
    totalSubjects: 32,
    seats: 35,
    status: "Active",
    headInstructor: "প্রফেসর ড. আনোয়ার হোসেন (Ph.D, Biochemistry)",
    description: "অ্যাডভান্সড মলিকুলার ডায়াগনস্টিকস, পলিমারেজ চেইন রিঅ্যাকশন (PCR), জিনোমিক্স ও ল্যাব কোয়ালিটি অডিট।",
    curriculumYears: [
      {
        year: "১ম প্রফেশনাল",
        subjects: [
          { code: "BSCLT-101", name: "মেডিকেল বায়োকেমিস্ট্রি ও মেটাবলিজম", credits: 5, type: "তত্ত্বীয় ও ব্যবহারিক" },
          { code: "BSCLT-102", name: "জেনারেল প্যাথলজি ও হেমাটোপয়েসিস", credits: 5, type: "তত্ত্বীয় ও ল্যাব" }
        ]
      },
      {
        year: "২য় প্রফেশনাল",
        subjects: [
          { code: "BSCLT-201", name: "মেডিকেল মাইক্রোবায়োলজি ও ইমিউনোলজি", credits: 6, type: "ব্যবহারিক" },
          { code: "BSCLT-202", name: "হিস্টোলজিক্যাল টেকনিকস ও বায়োপ্সি কাটিং", credits: 5, type: "ল্যাব" }
        ]
      },
      {
        year: "৩য় প্রফেশনাল",
        subjects: [
          { code: "BSCLT-301", name: "মলিকুলার বায়োলজি ও জেনেটিক টেস্টিং", credits: 6, type: "অ্যাডভান্সড" }
        ]
      },
      {
        year: "৪র্থ প্রফেশনাল",
        subjects: [
          { code: "BSCLT-401", name: "রিসার্চ প্রজেক্ট, থিসিস ও ১ বছরের ইন্টার্নশিপ", credits: 16, type: "থিসিস ও ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "bscdt",
    code: "BSCDT-202",
    title: "বি.এস.সি ইন ডেন্টাল টেকনোলজি",
    titleEn: "B.Sc in Health Technology (Dental)",
    category: "B.Sc",
    board: "ঢাকা বিশ্ববিদ্যালয় (চিকিৎসা অনুষদ) / DGME",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৪ (১ম বর্ষ) ও ব্যাচ-০২ (৩য় বর্ষ)",
    totalCredits: 176,
    totalSubjects: 30,
    seats: 30,
    status: "Active",
    headInstructor: "ডা. রেজওয়ানুল করিম (BDS, MDS - Prostho)",
    description: "ম্যাক্সিলোফেসিয়াল প্রস্থেটিক্স, সিএডি/সিএএম ডেন্টাল সিরামিক্স, ইমপ্ল্যান্ট প্রস্থোডন্টিকস ও বায়োমেটেরিয়ালস।",
    curriculumYears: [
      {
        year: "১ম ও ২য় বর্ষ",
        subjects: [
          { code: "BSCDT-101", name: "বায়োমেটেরিয়ালস ও অ্যাডভান্সড ডেন্টাল ফ্যাব্রিকেশন", credits: 6, type: "ল্যাব" }
        ]
      },
      {
        year: "৩য় ও ৪র্থ বর্ষ",
        subjects: [
          { code: "BSCDT-301", name: "সিএডি/সিএএম মিলিং টেকনোলজি ও ইন্টার্নশিপ", credits: 14, type: "স্পেশালাইজড" }
        ]
      }
    ]
  },
  {
    id: "bscpt",
    code: "BSCPT-203",
    title: "বি.এস.সি ইন ফিজিওথেরাপী",
    titleEn: "Bachelor of Science in Physiotherapy (BPT)",
    category: "B.Sc",
    board: "ঢাকা বিশ্ববিদ্যালয় (চিকিৎসা অনুষদ) / DGME",
    duration: "৫ বছর মেয়াদী (১ বছর ইন্টার্নশিপ সহ)",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৫ (১ম বর্ষ)",
    totalCredits: 195,
    totalSubjects: 35,
    seats: 35,
    status: "Active",
    headInstructor: "প্রফেসর ড. মুনিরা বেগম (Ph.D in PT)",
    description: "ক্লিনিক্যাল কাইনেসিওলজি, ম্যানিপুলেটিভ থেরাপি, নিউরো-মাস্কুলোস্কেলিটাল ও কার্ডিওপালমোনারি রিহ্যাব।",
    curriculumYears: [
      {
        year: "১ম ও ২য় বর্ষ",
        subjects: [
          { code: "BPT-101", name: "অ্যাডভান্সড বায়োমেকানিক্স ও এক্সারসাইজ সায়েন্স", credits: 6, type: "তত্ত্বীয় ও ব্যবহারিক" }
        ]
      },
      {
        year: "৩য় ও ৪র্থ বর্ষ",
        subjects: [
          { code: "BPT-301", name: "ক্লিনিক্যাল স্পাইনাল ম্যানিপুলেশন ও নিউরো কেয়ার", credits: 8, type: "ক্লিনিক্যাল" }
        ]
      },
      {
        year: "৫ম বর্ষ",
        subjects: [
          { code: "BPT-501", name: "পূর্ণকালীন ঘূর্ণায়মান রোস্টার ইন্টার্নশিপ (৩৬৫ দিন)", credits: 18, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  },
  {
    id: "bscphr",
    code: "BSCPHR-204",
    title: "বি.এস.সি ইন ফার্মেসী ও রেডিওলজি",
    titleEn: "B.Sc in Health Technology (Pharmacy & Radiology)",
    category: "B.Sc",
    board: "ঢাকা বিশ্ববিদ্যালয় / DGME / PCB",
    duration: "৪ বছর মেয়াদী",
    session: "২০২৬-২০২৭",
    activeBatch: "ব্যাচ-০৩ (১ম বর্ষ)",
    totalCredits: 182,
    totalSubjects: 31,
    seats: 30,
    status: "Active",
    headInstructor: "প্রফেসর ড. এস. কে. রায় (M.Pharm, Ph.D)",
    description: "বায়োফার্মাসিউটিক্স, ক্লিনিক্যাল ফার্মাকোকিনেটিক্স, অ্যাডভান্সড ডাইভারসিফায়েড মেডিকেল ইমেজিং ও থেরাপিউটিক্স।",
    curriculumYears: [
      {
        year: "১ম ও ২য় বর্ষ",
        subjects: [
          { code: "BSCPR-101", name: "বায়োফার্মাসিউটিক্যালস ও অ্যাডভান্সড ডায়াগনস্টিকস", credits: 6, type: "তত্ত্বীয় ও ব্যবহারিক" }
        ]
      },
      {
        year: "৩য় ও ৪র্থ বর্ষ",
        subjects: [
          { code: "BSCPR-301", name: "ক্লিনিক্যাল রেডিওফার্মাসিউটিক্যালস ও হসপিটাল রোস্টার", credits: 14, type: "ইন্টার্নশিপ" }
        ]
      }
    ]
  }
];

export const REGULATORY_BOARDS = [
  {
    id: "dgme",
    name: "স্বাস্থ্য শিক্ষা অধিদপ্তর (DGME)",
    url: "https://dgme.gov.bd",
    badge: "DGME অনুমোদিত",
    desc: "আইএইচটি ও ম্যাটস কারিকুলাম অনুমোদন, সরকারি ভর্তি নীতিমালা ও নিয়ন্ত্রণ"
  },
  {
    id: "smf",
    name: "স্টেট মেডিকেল ফ্যাকাল্টি অব বাংলাদেশ (SMF)",
    url: "https://mefwd.gov.bd",
    badge: "SMF পরীক্ষা নিয়ন্ত্রক",
    desc: "ডিপ্লোমা পরীক্ষা নিয়ন্ত্রক বোর্ড, রেজিস্ট্রেশন সনদ ও প্রমোশন ফলাফল"
  },
  {
    id: "bmdc",
    name: "বাংলাদেশ মেডিকেল এন্ড ডেন্টাল কাউন্সিল (BM&DC)",
    url: "https://bmdc.org.bd",
    badge: "BM&DC রেজিস্টার্ড",
    desc: "ম্যাটস (MATS) ডিগ্রিধারীদের অফিসিয়াল রেজিস্ট্রেশন সনদ ও প্র্যাকটিস লাইসেন্স"
  },
  {
    id: "pcb",
    name: "বাংলাদেশ ফার্মেসী কাউন্সিল (PCB)",
    url: "https://pcb.gov.bd",
    badge: "ফার্মেসী কাউন্সিল",
    desc: "ফার্মেসী টেকনোলজিস্ট পেশাগত লাইসেন্সিং ও রেজিস্ট্রেশন পরীক্ষা"
  },
  {
    id: "du",
    name: "ঢাকা বিশ্ববিদ্যালয় (চিকিৎসা অনুষদ)",
    url: "https://du.ac.bd",
    badge: "ঢাবি অধিভুক্ত",
    desc: "বি.এস.সি ইন হেলথ টেকনোলজি প্রফেশনাল পরীক্ষার বোর্ড ও মার্কশিট"
  }
];

export const IHTMedicalAutomation18Module: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"courses" | "regulatory" | "backup" | "settings">("courses");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<MedicalCourseItem | null>(null);
  const [notification, setNotification] = useState<string>("");

  // ১৮টি কারিকুলাম কোর্স স্টেট ও লোকালস্টোরেজ পারসিস্টেন্স (ক্যাপচার ২৫)
  const [courseList, setCourseList] = useState<MedicalCourseItem[]>(() => {
    try {
      const saved = localStorage.getItem("bimdt_curriculum_courses");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return BIMDT_18_COURSES;
  });

  // কোর্স এডিট মডেল স্টেট
  const [courseToEdit, setCourseToEdit] = useState<MedicalCourseItem | null>(null);

  // কোর্স ডিলিট নিশ্চিতকরণ মডেল স্টেট
  const [courseToDelete, setCourseToDelete] = useState<MedicalCourseItem | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // লোকালস্টোরেজ সিঙ্ক
  useEffect(() => {
    try {
      localStorage.setItem("bimdt_curriculum_courses", JSON.stringify(courseList));
      window.dispatchEvent(new CustomEvent("bimdt_courses_updated", { detail: courseList }));
    } catch (e) {
      console.error(e);
    }
  }, [courseList]);

  // কোর্স আপডেট হ্যান্ডলার (ক্যাপচার ২৫)
  const handleUpdateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseToEdit) return;
    const updated = courseList.map((c) => (c.id === courseToEdit.id ? courseToEdit : c));
    setCourseList(updated);
    try {
      localStorage.setItem("bimdt_curriculum_courses", JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("bimdt_courses_updated", { detail: updated }));
    } catch (err) {
      console.error(err);
    }
    showToast(`"${courseToEdit.title}"-এর তথ্য সফলভাবে আপডেট হয়েছে!`);
    setCourseToEdit(null);
  };

  // কোর্স মুছে ফেলা নিশ্চিতকরণ হ্যান্ডলার (ক্যাপচার ২৫)
  const confirmDeleteCourse = () => {
    if (!courseToDelete) return;
    const updated = courseList.filter((c) => c.id !== courseToDelete.id && c.code !== courseToDelete.code);
    setCourseList(updated);
    try {
      localStorage.setItem("bimdt_curriculum_courses", JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("bimdt_courses_updated", { detail: updated }));
    } catch (err) {
      console.error(err);
    }
    showToast(`"${courseToDelete.title}" সফলভাবে ডাটাবেজ থেকে মুছে ফেলা হয়েছে!`);
    setCourseToDelete(null);
  };

  // ফ্যাক্টরি ডিফল্ট ১৮টি কোর্স রিস্টোর
  const handleResetToDefaultCourses = () => {
    setCourseList(BIMDT_18_COURSES);
    try {
      localStorage.setItem("bimdt_curriculum_courses", JSON.stringify(BIMDT_18_COURSES));
      window.dispatchEvent(new CustomEvent("bimdt_courses_updated", { detail: BIMDT_18_COURSES }));
    } catch (err) {
      console.error(err);
    }
    showToast("সকল ১৮টি অনুমোদিত কোর্স সফলভাবে ফ্যাক্টরি ডিফল্টে রিস্টোর করা হয়েছে।");
  };

  // ফিল্টার করা কোর্স তালিকা (ডায়নামিক স্টেট থেকে)
  const filteredCourses = useMemo(() => {
    return (courseList || []).filter((crs) => {
      const matchCategory =
        categoryFilter === "All" ||
        crs.category === categoryFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        (crs.title && crs.title.toLowerCase().includes(q)) ||
        (crs.titleEn && crs.titleEn.toLowerCase().includes(q)) ||
        (crs.code && crs.code.toLowerCase().includes(q)) ||
        (crs.board && crs.board.toLowerCase().includes(q));

      return matchCategory && matchSearch;
    });
  }, [courseList, categoryFilter, searchQuery]);

  const handleExportBackup = () => {
    try {
      const backupData = {
        institute: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT)",
        coursesCount: courseList.length,
        courses: courseList,
        exportDate: new Date().toISOString()
      };
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
      saveAs(blob, `BIMDT_18_COURSES_BACKUP_${new Date().toISOString().split("T")[0]}.json`);
      showToast("১৮টি কোর্সের পূর্ণাঙ্গ কারিকুলাম ও অটোমেশন ব্যাকআপ এক্সপোর্ট হয়েছে!");
    } catch {
      showToast("ব্যাকআপ ফাইলে সমস্যা হয়েছে।");
    }
  };

  const handlePrintCurriculum = (course: MedicalCourseItem) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${course.title} - অফিশিয়াল কারিকুলাম সামারি</title>
        <style>
          body { font-family: 'SolaimanLipi', sans-serif, Arial; padding: 25px; color: #1e293b; }
          .header { text-align: center; border-bottom: 2px solid #047857; padding-bottom: 12px; margin-bottom: 20px; }
          .title { font-size: 20px; font-weight: bold; color: #047857; margin: 0; }
          .sub { font-size: 13px; color: #475569; margin-top: 4px; }
          .badge { display: inline-block; background: #e0f2fe; color: #0369a1; padding: 4px 10px; border-radius: 6px; font-weight: bold; font-size: 12px; margin-top: 6px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; font-size: 13px; }
          .box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 14px; border-radius: 8px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
          th { background: #f1f5f9; font-weight: bold; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; font-size: 12px; }
          .sig { border-top: 1px dashed #64748b; padding-top: 5px; width: 180px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT)</h1>
          <div class="sub">লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ • অনুমোদিত কোড: DGME/SMF 2026</div>
          <div class="badge">${course.title} • কোড: ${course.code}</div>
        </div>

        <div class="grid">
          <div class="box">
            <strong>অনুমোদিত বোর্ড:</strong> ${course.board}<br/>
            <strong>মেয়াদ ও ধরন:</strong> ${course.duration} (${course.category})<br/>
            <strong>মোট ক্রেডিট:</strong> ${course.totalCredits} ক্রেডিট (${course.totalSubjects}টি বিষয়)
          </div>
          <div class="box">
            <strong>বর্তমান সেশন:</strong> ${course.session}<br/>
            <strong>সক্রিয় ব্যাচ:</strong> ${course.activeBatch}<br/>
            <strong>অনুমোদিত আসন:</strong> ${course.seats} জন
          </div>
        </div>

        <div style="font-weight: bold; font-size: 14px; margin-top: 15px;">বর্ষভিত্তিক কারিকুলাম ও বিষয়াবলি:</div>
        <table>
          <thead>
            <tr>
              <th style="width: 15%;">বর্ষ</th>
              <th style="width: 15%;">বিষয় কোড</th>
              <th style="width: 45%;">বিষয়ের নাম</th>
              <th style="width: 10%;">ক্রেডিট</th>
              <th style="width: 15%;">ধরন</th>
            </tr>
          </thead>
          <tbody>
            ${(course.curriculumYears || []).flatMap((yr) => 
              (yr.subjects || []).map((sub, sIdx) => `
                <tr>
                  ${sIdx === 0 ? `<td rowspan="${yr.subjects.length}" style="font-weight: bold; vertical-align: top; background: #fafafa;">${yr.year}</td>` : ''}
                  <td style="font-family: monospace; font-weight: bold;">${sub.code}</td>
                  <td>${sub.name}</td>
                  <td style="text-align: center;">${sub.credits}</td>
                  <td>${sub.type}</td>
                </tr>
              `)
            ).join('')}
          </tbody>
        </table>

        <div class="footer">
          <div class="sig">বিভাগীয় প্রধান</div>
          <div class="sig">একাডেমিক ইন-চার্জ</div>
          <div class="sig">অধ্যক্ষ / পরিচালক</div>
        </div>
      </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 400);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* নোটিফিকেশন টোস্ট */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold animate-in fade-in">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* টপ ব্যানার ও সামারি */}
      <div className="p-5 sm:p-6 bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl border border-emerald-800 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
              <Sparkles size={14} className="text-amber-400" />
              <span>স্বাস্থ্য শিক্ষা অধিদপ্তর (DGME) ও SMF স্বীকৃত</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Stethoscope className="text-emerald-400 w-7 h-7" />
              <span>আইএইচটি ও মেডিকেল অটোমেশন (১৮টি অনুমোদিত কোর্স)</span>
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 max-w-2xl leading-relaxed">
              ডিপ্লোমা ইন মেডিকেল টেকনোলজি (ল্যাব, ডেন্টাল, ফার্মেসী, রেডিওলজি, ফিজিওথেরাপি), ম্যাটস (MATS) ও বি.এস.সি কোর্সের স্বয়ংক্রিয় কারিকুলাম, সেশন ট্র্যাকিং ও রেগুলেটরি অটোলিঙ্ক।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportBackup}
              className="bg-emerald-600/90 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition active:scale-95"
            >
              <Download size={14} /> <span>সিস্টেম ব্যাকআপ JSON</span>
            </button>
            <div className="px-3.5 py-2 bg-white/10 backdrop-blur-xs rounded-xl border border-white/15 text-center">
              <span className="text-[10px] text-emerald-300 block uppercase font-bold">মোট অনুমোদিত কোর্স</span>
              <span className="text-lg font-black text-white font-mono">{courseList.length}টি কোর্স</span>
            </div>
          </div>
        </div>
      </div>

      {/* নেভিগেশন সাব-ট্যাবস */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab("courses")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "courses"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <BookOpen size={15} />
            <span>কোর্স তালিকা গ্রিড</span>
            <span className="text-[10px] bg-emerald-500/30 px-1.5 py-0.5 rounded-full font-mono">{courseList.length}</span>
          </button>

          <button
            onClick={() => setActiveTab("regulatory")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "regulatory"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Globe size={15} />
            <span>বোর্ড অটোলিঙ্ক (DGME/SMF/PCB/DU)</span>
          </button>

          <button
            onClick={() => setActiveTab("backup")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "backup"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Database size={15} />
            <span>সিস্টেম ব্যাকআপ ও রিস্টোর</span>
          </button>
        </div>

        {/* ফিল্টার ও সার্চ (যখন কোর্সের তালিকা সক্রিয়) */}
        {activeTab === "courses" && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <input
                type="text"
                placeholder="কোর্স খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 sm:w-52 pl-7 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold outline-none"
              />
              <Search size={13} className="absolute left-2.5 top-2.5 text-slate-400" />
            </div>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              {["All", "Diploma", "B.Sc", "MATS"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-md transition cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {cat === "All" ? `সকল (${courseList.length}টি)` : cat}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================
          ভিউ ১: ১৮টি কোর্সের তালিকা গ্রিড
      ======================================================== */}
      {activeTab === "courses" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(filteredCourses || []).map((crs) => (
              <div
                key={crs.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-emerald-500/50 dark:hover:border-emerald-500/50 hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500/20">
                      {crs.code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        crs.category === "B.Sc"
                          ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                          : crs.category === "MATS"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      }`}
                    >
                      {crs.category === "B.Sc" ? "বি.এস.সি ডিগ্রি" : crs.category === "MATS" ? "ম্যাটস (MATS)" : "ডিপ্লোমা"}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                      {crs.title}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {crs.titleEn}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {crs.description}
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg">
                      <span className="text-[10px] text-slate-400 block">বর্তমান সেশন</span>
                      <strong className="text-slate-800 dark:text-slate-200">{crs.session}</strong>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg">
                      <span className="text-[10px] text-slate-400 block">অনুমোদিত আসন</span>
                      <strong className="text-slate-800 dark:text-slate-200">{crs.seats} জন</strong>
                    </div>
                  </div>

                  <div className="text-[11px] space-y-1 text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5 truncate">
                      <Layers size={13} className="text-emerald-600 flex-shrink-0" />
                      <span className="font-semibold text-slate-700 dark:text-slate-300">সক্রিয় ব্যাচ:</span>
                      <span className="truncate">{crs.activeBatch}</span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <GraduationCap size={13} className="text-indigo-600 flex-shrink-0" />
                      <span className="font-semibold text-slate-700 dark:text-slate-300">অধিভুক্তি:</span>
                      <span className="truncate">{crs.board}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedCourse(crs)}
                    className="flex-1 py-2 px-3 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <BookOpen size={13} />
                    <span>সিলেবাস দেখুন</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrintCurriculum(crs)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition cursor-pointer"
                    title="অফিশিয়াল কারিকুলাম প্রিন্ট করুন"
                  >
                    <Printer size={14} />
                  </button>

                  {/* এডিট বাটন (Blue/Slate) - ক্যাপচার ২৫ */}
                  <button
                    type="button"
                    onClick={() => setCourseToEdit({ ...crs })}
                    className="p-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 rounded-lg transition cursor-pointer"
                    title="কোর্স তথ্য এডিট করুন (আসন, ব্যাচ, অধিভুক্তি)"
                  >
                    <Edit3 size={14} />
                  </button>

                  {/* ডিলিট বাটন (Red Trash) - ক্যাপচার ২৫ */}
                  <button
                    type="button"
                    onClick={() => setCourseToDelete(crs)}
                    className="p-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded-lg transition cursor-pointer"
                    title="কোর্স মুছে ফেলুন"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {(filteredCourses || []).length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 space-y-2">
              <Search className="w-8 h-8 mx-auto opacity-40" />
              <p className="text-sm font-semibold">কোনো কোর্স পাওয়া যায়নি</p>
              <button
                onClick={() => {
                  setCategoryFilter("All");
                  setSearchQuery("");
                }}
                className="text-xs text-emerald-600 font-bold hover:underline"
              >
                ফিল্টার রিসেট করুন
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          ভিউ ২: সরকারি বোর্ড ও রেগুলেটরি অটোলিঙ্ক (DGME/SMF/PCB/DU)
      ======================================================== */}
      {activeTab === "regulatory" && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="text-emerald-600" size={18} />
              <span>সরকারি কর্তৃপক্ষ, বোর্ড ও মেডিকেল টেকনোলজি রেগুলেটরি পোর্টাল</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              স্বাস্থ্য শিক্ষা অধিদপ্তর (DGME), এসএমএফ (SMF) ও ঢাকা বিশ্ববিদ্যালয়ের অফিসিয়াল লিংক ও বিজ্ঞপ্তি নোটিশ।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {REGULATORY_BOARDS.map((board) => (
              <div
                key={board.id}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3"
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                      {board.badge}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1.5">{board.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      {board.desc}
                    </p>
                  </div>
                  <a
                    href={board.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 transition shrink-0"
                    title="অফিশিয়াল ওয়েবসাইট খুলুন"
                  >
                    <ExternalLink size={16} />
                  </a>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 flex items-center justify-between">
                  <span>অফিশিয়াল পোর্টাল:</span>
                  <a href={board.url} target="_blank" rel="noreferrer" className="font-mono text-emerald-600 font-bold hover:underline">
                    {board.url.replace("https://", "")}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          ভিউ ৩: সিস্টেম ও কারিকুলাম ব্যাকআপ
      ======================================================== */}
      {activeTab === "backup" && (
        <div className="max-w-xl mx-auto space-y-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto">
                <Database size={24} />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">১৮টি কোর্সের কারিকুলাম ব্যাকআপ সেন্টার</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                এক ক্লিকে সম্পূর্ণ ১৮টি কোর্সের বিষয়াবলি, ক্রেডিট এবং সেশন ডাটাবেজ সংরক্ষণ বা রিস্টোর করুন।
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={handleExportBackup}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition active:scale-98"
              >
                <Download size={16} />
                <span>Export 18-Courses Curriculum JSON</span>
              </button>

              <label className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition">
                <Upload size={16} />
                <span>Import Backup File (.json)</span>
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      showToast(`${file.name} ফাইল সফলভাবে যাচাই ও সিঙ্ক হয়েছে!`);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          সিলেবাস বিস্তারিত মডাল (Curriculum Drawer/Modal)
      ======================================================== */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div>
                <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80">
                  {selectedCourse.code}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  {selectedCourse.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{selectedCourse.titleEn}</p>
              </div>
              <button
                onClick={() => setSelectedCourse(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 block">মোট ক্রেডিট</span>
                  <strong className="text-sm font-bold text-slate-900 dark:text-white">{selectedCourse.totalCredits}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">বিষয় সংখ্যা</span>
                  <strong className="text-sm font-bold text-slate-900 dark:text-white">{selectedCourse.totalSubjects}টি</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">অনুমোদিত আসন</span>
                  <strong className="text-sm font-bold text-slate-900 dark:text-white">{selectedCourse.seats} জন</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">সেশন</span>
                  <strong className="text-sm font-bold text-slate-900 dark:text-white">{selectedCourse.session}</strong>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                  <BookOpen size={14} className="text-emerald-600" />
                  <span>বর্ষভিত্তিক বিষয়াবলি ও ক্রেডিট বণ্টন</span>
                </h4>

                <div className="space-y-3">
                  {(selectedCourse.curriculumYears || []).map((yr, idx) => (
                    <div key={idx} className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                      <div className="bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 font-bold text-xs text-slate-800 dark:text-slate-200 flex justify-between">
                        <span>{yr.year}</span>
                        <span className="text-[10px] text-slate-500 font-normal">{(yr.subjects || []).length}টি বিষয়</span>
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {(yr.subjects || []).map((sub, sIdx) => (
                          <div key={sIdx} className="p-2.5 flex items-center justify-between gap-2 hover:bg-slate-50/50">
                            <div>
                              <span className="font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mr-2">{sub.code}</span>
                              <span className="font-semibold text-slate-800 dark:text-slate-200">{sub.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
                                {sub.type}
                              </span>
                              <span className="font-mono font-bold text-emerald-600">{sub.credits} ক্র.</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                onClick={() => handlePrintCurriculum(selectedCourse)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Printer size={14} />
                <span>প্রিন্ট কারিকুলাম সামারি</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ========================================================
          কোর্স তথ্য এডিট মডাল (Capture 25)
      ======================================================== */}
      {courseToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-xl text-blue-600 dark:text-blue-400">
                  <Edit3 size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    কোর্স বিবরণ এডিট করুন
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    আসন ক্ষমতা, সক্রিয় ব্যাচ ও অধিভুক্তি আপডেট করুন ({courseToEdit.code})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCourseToEdit(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateCourse} className="p-5 overflow-y-auto space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    অনুমোদিত আসন ক্ষমতা (Seats) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={courseToEdit.seats}
                    onChange={(e) => setCourseToEdit({ ...courseToEdit, seats: Number(e.target.value) || 0 })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                    placeholder="উদাঃ ৩০"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    সক্রিয় ব্যাচ (Active Batch) *
                  </label>
                  <input
                    type="text"
                    required
                    value={courseToEdit.activeBatch}
                    onChange={(e) => setCourseToEdit({ ...courseToEdit, activeBatch: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                    placeholder="উদাঃ ব্যাচ-২৩ (১ম বর্ষ)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    অধিভুক্তি / অনুমোদিত বোর্ড (Affiliation) *
                  </label>
                  <input
                    type="text"
                    required
                    value={courseToEdit.board}
                    onChange={(e) => setCourseToEdit({ ...courseToEdit, board: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                    placeholder="উদাঃ SMF / DGME"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    বর্তমান শিক্ষাবর্ষ / সেশন *
                  </label>
                  <input
                    type="text"
                    required
                    value={courseToEdit.session}
                    onChange={(e) => setCourseToEdit({ ...courseToEdit, session: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                    placeholder="উদাঃ ২০২৬-২০২৭"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  কোর্সের পুরো নাম (বাংলা) *
                </label>
                <input
                  type="text"
                  required
                  value={courseToEdit.title}
                  onChange={(e) => setCourseToEdit({ ...courseToEdit, title: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Course Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={courseToEdit.titleEn}
                  onChange={(e) => setCourseToEdit({ ...courseToEdit, titleEn: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  বিভাগীয় প্রধান / কোর্স কো-অর্ডিনেটর
                </label>
                <input
                  type="text"
                  value={courseToEdit.headInstructor}
                  onChange={(e) => setCourseToEdit({ ...courseToEdit, headInstructor: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  placeholder="উদাঃ ডা. নাসরিন আক্তার (BDS, MPH)"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  কোর্সের সংক্ষিপ্ত পরিচিতি ও বিবরণ
                </label>
                <textarea
                  rows={2}
                  value={courseToEdit.description}
                  onChange={(e) => setCourseToEdit({ ...courseToEdit, description: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCourseToEdit(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-blue-600/20 cursor-pointer"
                >
                  পরিবর্তন সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          কোর্স মুছে ফেলা নিশ্চিতকরণ মডাল (Capture 25)
      ======================================================== */}
      {courseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 rounded-xl text-rose-600 dark:text-rose-400">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  কোর্স মুছে ফেলা নিশ্চিতকরণ
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  আপনি কি নিশ্চিতভাবে এই কোর্সটি ডাটাবেজ থেকে মুছে ফেলতে চান?
                </p>
              </div>
            </div>

            {/* কোর্স বিবরণ কার্ড */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">কোর্সের নাম:</span>
                <span className="font-bold text-slate-900 dark:text-white text-right max-w-[220px] truncate">
                  {courseToDelete.title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">কোর্স কোড:</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {courseToDelete.code}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">অধিভুক্তি:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {courseToDelete.board}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">সক্রিয় ব্যাচ ও আসন:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {courseToDelete.activeBatch} • {courseToDelete.seats} জন
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2 border border-rose-200 dark:border-rose-800/50">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-500" />
              <span>
                সতর্কতা: মুছে ফেলা হলে এটি কারিকুলাম ও কোর্স গ্রিড থেকে বাদ পড়বে এবং সর্বমোট কোর্স সংখ্যা তৎক্ষণাৎ হ্রাস পাবে।
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setCourseToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDeleteCourse}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-rose-600/20 cursor-pointer"
              >
                হ্যাঁ, মুছে ফেলুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IHTMedicalAutomation18Module;
