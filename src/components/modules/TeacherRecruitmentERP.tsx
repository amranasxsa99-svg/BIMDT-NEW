import React, { useState, useEffect } from "react";
import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  PageOrientation
} from "docx";
import {
  UserCheck,
  UserPlus,
  Users,
  Camera,
  Trash2,
  Edit3,
  PlusCircle,
  FileDown,
  CheckCircle,
  Briefcase,
  Layers,
  GraduationCap,
  Building2,
  Search,
  Phone,
  CreditCard,
  FileText,
  Printer,
  Save,
  AlertTriangle
} from "lucide-react";
import CascadingAddressSelector from "./CascadingAddressSelector";
import { ModuleTrashButton } from "../common/ModuleTrashButton";
import { ModuleRecycleBinModal } from "../common/ModuleRecycleBinModal";
import { addToTrash, TrashRecord } from "../../utils/recycleBinStorage";
import { useApp } from "../../context/AppContext";
import {
  PERMANENT_KEYS,
  hasPermanentData,
  isFactoryResetModeActive
} from "../../utils/globalPersistence";

export interface TeacherQualification {
  degree: string;
  institute: string;
  boardOrUniversity: string;
  passingYear: string;
  result: string;
}

export interface AddressInfo {
  village: string;
  unionWard: string;
  postOffice: string;
  upazila: string;
  district: string;
}

export interface CustomField {
  key: string;
  label: string;
  type: string;
}

export interface TeacherRecord {
  id: string;
  name?: string;
  nameBn: string;
  nameEn: string;
  fatherNameBn: string;
  motherNameBn: string;
  phone: string;
  email?: string;
  nid: string;
  designation: string;
  department: string;
  joiningDate: string;
  religion: string;
  nationality: string;
  photo: string;
  education?: string;
  salary?: number | string;
  address?: string;
  presentAddress: AddressInfo;
  permanentAddress: AddressInfo;
  qualifications: TeacherQualification[];
  customValues: Record<string, string>;
  createdAt?: string;
}

export default function TeacherRecruitmentERP() {
  const { teachersList: teachers, setTeachersList: setTeachers } = useApp();
  const [activeTab, setActiveTab] = useState<"recruitment" | "teacher-list">("recruitment");

  // প্রতিষ্ঠানের তথ্য (লোকাল স্টোরেজ সমর্থিত)
  const [institution, setInstitution] = useState(() => {
    const saved = localStorage.getItem("erp_institution_info");
    return saved
      ? JSON.parse(saved)
      : {
          nameBn: "ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি",
          nameEn: "INSTITUTE OF SCIENCE & TECHNOLOGY",
          address: "কলেজ রোড, ধানমন্ডি, ঢাকা-১২০৯ | ফোন: +৮৮০ ২-৯৯৮৮৭৭৬৬"
        };
  });

  // রিলোড / স্টোরেজ আপডেট লিসেনার
  useEffect(() => {
    const updateInst = () => {
      const saved = localStorage.getItem("erp_institution_info");
      if (saved) {
        try {
          setInstitution(JSON.parse(saved));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", updateInst);
    window.addEventListener("erp_institution_info_updated", updateInst);
    return () => {
      window.removeEventListener("storage", updateInst);
      window.removeEventListener("erp_institution_info_updated", updateInst);
    };
  }, []);

  // এডমিন দ্বারা ডায়নামিক অতিরিক্ত ফিল্ড তৈরির তালিকা
  const [customFields, setCustomFields] = useState<CustomField[]>(() => {
    const saved = localStorage.getItem("erp_teacher_custom_fields");
    return saved
      ? JSON.parse(saved)
      : [
          { key: "experience", label: "পূর্ববর্তী অভিজ্ঞতার বিবরণ", type: "text" },
          { key: "bloodGroup", label: "রক্তের গ্রুপ", type: "text" }
        ];
  });
  const [newFieldLabel, setNewFieldLabel] = useState("");

  // শিক্ষক নিয়োগের ব্ল্যাঙ্ক ফর্ম স্টেট
  const initialTeacherForm: TeacherRecord = {
    id: "",
    name: "",
    nameBn: "",
    nameEn: "",
    fatherNameBn: "",
    motherNameBn: "",
    phone: "",
    email: "",
    nid: "",
    designation: "প্রভাষক (Lecturer)",
    department: "Diploma in Medical Technology Laboratory",
    joiningDate: new Date().toISOString().split("T")[0],
    religion: "ইসলাম",
    nationality: "বাংলাদেশী",
    photo: "",
    education: "বিএসসি / ডিপ্লোমা",
    salary: "",
    address: "",
    presentAddress: { village: "", unionWard: "", postOffice: "", upazila: "", district: "" },
    permanentAddress: { village: "", unionWard: "", postOffice: "", upazila: "", district: "" },
    qualifications: [
      { degree: "বিএসসি ইন ইঞ্জিনিয়ারিং / অনার্স", institute: "", boardOrUniversity: "", passingYear: "2024", result: "" },
      { degree: "এইচএসসি / সমমান", institute: "", boardOrUniversity: "ঢাকা", passingYear: "2019", result: "" }
    ],
    customValues: {}
  };

  const [teacherFormData, setTeacherFormData] = useState<TeacherRecord>(initialTeacherForm);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDept, setFilterDept] = useState("all");

  // ডিলিট নিশ্চিতকরণ মডেল স্টেট
  const [teacherToDelete, setTeacherToDelete] = useState<{ id: string; name: string } | null>(null);

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল স্টেট (Capture 27_4)
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  // প্রথমবার ডাটাবেজ খালি থাকলে ও ফ্যাক্টরি রিসেট সক্রিয় না থাকলে প্রাথমিক শিক্ষক তালিকা লোড
  useEffect(() => {
    if (
      teachers.length === 0 &&
      !hasPermanentData(PERMANENT_KEYS.TEACHERS) &&
      !isFactoryResetModeActive()
    ) {
      setTeachers([
        {
          ...initialTeacherForm,
          id: "TCH-2026-01",
          nameBn: "ইঞ্জি. মো: তানভীর আহমেদ",
          nameEn: "ENGR. MD TANVIR AHMED",
          fatherNameBn: "মো: রফিকুল ইসলাম",
          motherNameBn: "রোকেয়া বেগম",
          phone: "01711001122",
          nid: "199452147896325",
          designation: "বিভাগীয় প্রধান",
          department: "Diploma in Medical Technology Laboratory",
          presentAddress: { village: "ধানমন্ডি", unionWard: "ওয়ার্ড-১৫", postOffice: "ধানমন্ডি", upazila: "ধানমন্ডি", district: "ঢাকা" },
          permanentAddress: { village: "ধানমন্ডি", unionWard: "ওয়ার্ড-১৫", postOffice: "ধানমন্ডি", upazila: "ধানমন্ডি", district: "ঢাকা" },
          qualifications: [
            { degree: "বিএসসি ইন সিএসই", institute: "ডুয়েট", boardOrUniversity: "ডুয়েট", passingYear: "2018", result: "3.85" },
            { degree: "ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং", institute: "ঢাকা পলিটেকনিক", boardOrUniversity: "কারিগরি শিক্ষা বোর্ড", passingYear: "2014", result: "3.90" }
          ],
          customValues: { experience: "৫ বছর পলিটেকনিক টিচিং", bloodGroup: "B+" }
        },
        {
          ...initialTeacherForm,
          id: "TCH-2026-02",
          nameBn: "মোছা: নাজমুন নাহার",
          nameEn: "NAZMUN NAHAR",
          fatherNameBn: "মোঃ শফিকুল ইসলাম",
          motherNameBn: "হোসনে আরা",
          phone: "01822334455",
          nid: "199652147896111",
          designation: "প্রভাষক (Lecturer)",
          department: "Diploma in Medical Technology Dental",
          presentAddress: { village: "মিরপুর-১০", unionWard: "ওয়ার্ড-৩", postOffice: "মিরপুর", upazila: "মিরপুর", district: "ঢাকা" },
          permanentAddress: { village: "মিরপুর-১০", unionWard: "ওয়ার্ড-৩", postOffice: "মিরপুর", upazila: "মিরপুর", district: "ঢাকা" },
          qualifications: [
            { degree: "বিএসসি ইন ট্রিপলই (EEE)", institute: "আইইউটি", boardOrUniversity: "আইইউটি", passingYear: "2021", result: "3.78" }
          ],
          customValues: { experience: "২ বছর ল্যাব ইনস্ট্রাক্টর", bloodGroup: "A+" }
        }
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [notification, setNotification] = useState("");
  const [successAlertModal, setSuccessAlertModal] = useState<string | null>(null);

  const safeAlert = (msg: string) => {
    try {
      window.alert(msg);
    } catch (e) {
      console.warn("window.alert blocked in iframe:", e);
    }
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  useEffect(() => {
    try {
      localStorage.setItem("erp_teacher_custom_fields", JSON.stringify(customFields));
    } catch {}
  }, [customFields]);

  // ফটো আপলোড হ্যান্ডলার
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTeacherFormData((prev) => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // স্থায়ী ঠিকানা কপি করা
  const copyPresentAddress = () => {
    setTeacherFormData((prev) => ({
      ...prev,
      permanentAddress: { ...prev.presentAddress }
    }));
    showNotification("বর্তমান ঠিকানাটি স্থায়ী ঠিকানায় অনুলিপি করা হয়েছে");
  };

  // শিক্ষাগত যোগ্যতা সারি যোগ/বিয়োগ
  const handleAddQualification = () => {
    setTeacherFormData((prev) => ({
      ...prev,
      qualifications: [
        ...prev.qualifications,
        { degree: "অন্যান্য ডিগ্রি", institute: "", boardOrUniversity: "", passingYear: "", result: "" }
      ]
    }));
  };

  const handleDeleteQualification = (idx: number) => {
    setTeacherFormData((prev) => ({
      ...prev,
      qualifications: prev.qualifications.filter((_, i) => i !== idx)
    }));
    showNotification("শিক্ষাগত যোগ্যতার ডিগ্রিটি মুছে ফেলা হয়েছে");
  };

  const handleRemoveQualification = handleDeleteQualification;

  const handleQualificationChange = (idx: number, field: keyof TeacherQualification, val: string) => {
    const updated = [...teacherFormData.qualifications];
    updated[idx][field] = val;
    setTeacherFormData((prev) => ({ ...prev, qualifications: updated }));
  };

  // এডমিন অতিরিক্ত ফিল্ড যোগ করার লজিক
  const handleAddCustomField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldLabel.trim()) return;
    const key = `field_${Date.now()}`;
    setCustomFields([...customFields, { key, label: newFieldLabel.trim(), type: "text" }]);
    setNewFieldLabel("");
    showNotification("নতুন তথ্যের ফিল্ড সফলভাবে যুক্ত হয়েছে!");
  };

  const handleDeleteCustomField = (keyOrIndex: string | number) => {
    setCustomFields((prev) =>
      prev.filter((f, idx) => {
        if (typeof keyOrIndex === "number") return idx !== keyOrIndex;
        return f.key !== keyOrIndex;
      })
    );
    showNotification("অতিরিক্ত তথ্যের ফিল্ডটি সফলভাবে মুছে ফেলা হয়েছে!");
  };

  // শিক্ষক সংরক্ষণ / আপডেট লজিক
  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();

    // ১. ভ্যালিডেশন (Teacher Name, Designation, Phone/Contact)
    const teacherName = (teacherFormData.nameBn || teacherFormData.nameEn || teacherFormData.name || "").trim();
    if (!teacherName) {
      alert("অনুগ্রহ করে শিক্ষকের পুরো নাম প্রদান করুন!");
      return;
    }
    if (!teacherFormData.designation) {
      alert("অনুগ্রহ করে শিক্ষকের পদবী নির্বাচন করুন!");
      return;
    }
    if (!teacherFormData.phone || !teacherFormData.phone.trim()) {
      alert("অনুগ্রহ করে শিক্ষকের যোগাযোগ / মোবাইল নম্বর প্রদান করুন!");
      return;
    }

    if (isEditing) {
      const updatedList = teachers.map((t) => (t.id === teacherFormData.id ? { ...teacherFormData } : t));
      setTeachers(updatedList);
      localStorage.setItem("bimdt_teachers_list", JSON.stringify(updatedList));
      localStorage.setItem("teachers_database", JSON.stringify(updatedList));
      localStorage.setItem("erp_teachers_list", JSON.stringify(updatedList));
      window.dispatchEvent(new Event("storage"));
      showNotification("শিক্ষকের তথ্য সফলভাবে আপডেট হয়েছে!");
      alert("শিক্ষকের তথ্য সফলভাবে আপডেট হয়েছে!");
      setIsEditing(false);
    } else {
      // ২. শিক্ষকের ইউনিক আইডি তৈরি (e.g., TCH-2026-003)
      let currentStored: any[] = [];
      try {
        const raw1 = localStorage.getItem("bimdt_teachers_list");
        if (raw1) {
          const parsed = JSON.parse(raw1);
          if (Array.isArray(parsed)) currentStored = parsed;
        }
      } catch {}
      if (currentStored.length === 0) {
        try {
          const raw2 = localStorage.getItem("teachers_database");
          if (raw2) {
            const parsed = JSON.parse(raw2);
            if (Array.isArray(parsed)) currentStored = parsed;
          }
        } catch {}
      }

      let maxSeq = 0;
      currentStored.forEach((t) => {
        if (t && typeof t.id === "string") {
          const m = t.id.match(/TCH-2026-(\d+)/i) || t.id.match(/TCH-(\d+)/i);
          if (m) {
            const num = parseInt(m[1], 10);
            if (!isNaN(num) && num > maxSeq) maxSeq = num;
          }
        }
      });
      teachers.forEach((t) => {
        if (t && typeof t.id === "string") {
          const m = t.id.match(/TCH-2026-(\d+)/i) || t.id.match(/TCH-(\d+)/i);
          if (m) {
            const num = parseInt(m[1], 10);
            if (!isNaN(num) && num > maxSeq) maxSeq = num;
          }
        }
      });
      const nextSeq = Math.max(maxSeq + 1, currentStored.length + 1, teachers.length + 1);
      const newTeacherId = `TCH-2026-${String(nextSeq).padStart(3, "0")}`;

      const primaryName = (teacherFormData.nameBn || teacherFormData.nameEn || teacherFormData.name || "").trim();
      const formattedAddress = typeof teacherFormData.presentAddress === "object"
        ? [teacherFormData.presentAddress.village, teacherFormData.presentAddress.unionWard, teacherFormData.presentAddress.postOffice, teacherFormData.presentAddress.upazila, teacherFormData.presentAddress.district].filter(Boolean).join(", ")
        : String(teacherFormData.address || "");

      const newTeacher: TeacherRecord = {
        ...teacherFormData,
        id: newTeacherId,
        name: primaryName,
        nameBn: teacherFormData.nameBn || primaryName,
        nameEn: teacherFormData.nameEn || primaryName,
        address: formattedAddress || "ভৈরব, কিশোরগঞ্জ",
        education: teacherFormData.education || (teacherFormData.qualifications?.[0]?.degree || "বিএসসি / ডিপ্লোমা"),
        createdAt: new Date().toISOString()
      };

      const updatedList = [newTeacher, ...teachers.filter((t) => t.id !== newTeacherId)];
      setTeachers(updatedList);
      localStorage.setItem("bimdt_teachers_list", JSON.stringify(updatedList));
      localStorage.setItem("teachers_database", JSON.stringify(updatedList));
      localStorage.setItem("erp_teachers_list", JSON.stringify(updatedList));
      window.dispatchEvent(new Event("storage"));

      showNotification(`অভিনন্দন! শিক্ষক ${newTeacher.name} (${newTeacher.id}) সফলভাবে নিবন্ধিত হয়েছেন।`);
      alert(`অভিনন্দন! শিক্ষক ${newTeacher.name} (${newTeacher.id}) সফলভাবে নিবন্ধিত হয়েছেন।`);
    }

    // ৩. ফর্ম রিসেট ও শিক্ষক তালিকায় অটো-রিডাইরেক্ট
    setTeacherFormData(initialTeacherForm);
    setActiveTab("teacher-list");
  };

  // ১. পিডিএফ মোডে সেভ করুন (A4 প্রিন্ট ও পিডিএফ প্রিভিউ)
  const handlePrintPdfBiodata = () => {
    const domName = (
      (document.querySelector('input[placeholder*="ডা. মো: সাইফুল ইসলাম"]') as HTMLInputElement)?.value ||
      (document.querySelector('input[placeholder*="মো: তানভীর আহমেদ"]') as HTMLInputElement)?.value ||
      (document.querySelector('input[name="name"]') as HTMLInputElement)?.value ||
      ""
    ).trim();

    const nameVal = (
      teacherFormData.nameBn ||
      teacherFormData.nameEn ||
      teacherFormData.name ||
      domName ||
      "শিক্ষকের নাম"
    ).trim();

    const desigVal = teacherFormData.designation || "প্রভাষক (Lecturer)";
    const deptVal = teacherFormData.department || "ডেন্টাল টেকনোলজি";
    const phoneVal = (
      teacherFormData.phone ||
      (document.querySelector('input[type="tel"]') as HTMLInputElement)?.value ||
      "—"
    ).trim();
    const emailVal = teacherFormData.email || "—";
    const eduVal = teacherFormData.education || (teacherFormData.qualifications?.[0]?.degree || "বিএসসি / ডিপ্লোমা");
    const joinDateVal = teacherFormData.joiningDate || new Date().toISOString().split("T")[0];
    const photoVal = teacherFormData.photo || "";

    const formattedAddress = typeof teacherFormData.presentAddress === "object"
      ? [teacherFormData.presentAddress?.village, teacherFormData.presentAddress?.unionWard, teacherFormData.presentAddress?.postOffice, teacherFormData.presentAddress?.upazila, teacherFormData.presentAddress?.district].filter(Boolean).join(", ")
      : String(teacherFormData.address || "ভৈরব, কিশোরগঞ্জ");

    const permAddress = typeof teacherFormData.permanentAddress === "object"
      ? [teacherFormData.permanentAddress?.village, teacherFormData.permanentAddress?.unionWard, teacherFormData.permanentAddress?.postOffice, teacherFormData.permanentAddress?.upazila, teacherFormData.permanentAddress?.district].filter(Boolean).join(", ")
      : formattedAddress;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="UTF-8">
        <title>শিক্ষক_বায়োডাটা_${nameVal}</title>
        <style>
          @page { size: A4 portrait; margin: 12mm 15mm; }
          * { box-sizing: border-box; }
          body {
            font-family: 'SolaimanLipi', 'Nikosh', 'Arial', sans-serif;
            color: #1e293b;
            line-height: 1.5;
            margin: 0;
            padding: 10px;
            background: #fff;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 12px;
            margin-bottom: 18px;
          }
          .header h1 {
            font-size: 20px;
            margin: 0;
            color: #1e3a8a;
            font-weight: 800;
          }
          .header h2 {
            font-size: 13px;
            margin: 4px 0 0;
            color: #475569;
            font-weight: 600;
          }
          .badge {
            display: inline-block;
            background: #eff6ff;
            color: #1d4ed8;
            border: 1px solid #bfdbfe;
            padding: 3px 14px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 700;
            margin-top: 8px;
          }
          .biodata-grid {
            display: flex;
            gap: 20px;
            margin-bottom: 16px;
          }
          .photo-box {
            width: 120px;
            height: 140px;
            border: 1.5px dashed #94a3b8;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            background: #f8fafc;
            font-size: 11px;
            color: #64748b;
            flex-shrink: 0;
            text-align: center;
          }
          .photo-box img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          .info-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
          }
          .info-table th, .info-table td {
            border: 1px solid #cbd5e1;
            padding: 6px 10px;
            vertical-align: middle;
          }
          .info-table th {
            background-color: #f1f5f9;
            color: #334155;
            text-align: left;
            width: 28%;
            font-weight: 700;
          }
          .section-title {
            font-size: 13px;
            font-weight: 700;
            color: #1e3a8a;
            margin: 14px 0 6px;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 4px;
          }
          .signatures {
            margin-top: 40px;
            display: flex;
            justify-content: space-between;
            padding-top: 20px;
          }
          .sign-col {
            text-align: center;
            width: 200px;
          }
          .sign-line {
            border-top: 1px dashed #475569;
            margin-bottom: 5px;
          }
          .sign-text {
            font-size: 11px;
            font-weight: 700;
            color: #334155;
          }
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>বাংলাদেশ ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)</h1>
          <h2>মানবসম্পদ ও অনুষদ উন্নয়ন সেল • শিক্ষক ও ফ্যাকাল্টি ডাটাবেজ</h2>
          <div class="badge">শিক্ষক জীবনবৃত্তান্ত (Teacher Bio-Data)</div>
        </div>

        <div class="biodata-grid">
          <div style="flex: 1;">
            <table class="info-table">
              <tr>
                <th>শিক্ষকের নাম (বাংলা)</th>
                <td style="font-weight: bold; font-size: 13px; color: #1e3a8a;">${nameVal}</td>
              </tr>
              <tr>
                <th>Name (English)</th>
                <td style="text-transform: uppercase;">${teacherFormData.nameEn || nameVal}</td>
              </tr>
              <tr>
                <th>প্রাতিষ্ঠানিক পদবী</th>
                <td><strong>${desigVal}</strong></td>
              </tr>
              <tr>
                <th>অনুষদ / বিভাগ</th>
                <td>${deptVal}</td>
              </tr>
              <tr>
                <th>যোগদানের তারিখ</th>
                <td>${joinDateVal}</td>
              </tr>
            </table>
          </div>
          <div class="photo-box">
            ${photoVal ? `<img src="${photoVal}" alt="Photo" />` : `<span>পাসপোর্ট সাইজ ছবি</span>`}
          </div>
        </div>

        <div class="section-title">ব্যক্তিগত ও যোগাযোগ বিবরণী</div>
        <table class="info-table">
          <tr>
            <th>মোবাইল নম্বর</th>
            <td><strong>${phoneVal}</strong></td>
            <th style="width: 20%;">ইমেইল অ্যাড্রেস</th>
            <td>${emailVal}</td>
          </tr>
          <tr>
            <th>জাতীয় পরিচয়পত্র / NID</th>
            <td>${teacherFormData.nid || "—"}</td>
            <th>ধর্ম ও নাগরিকত্ব</th>
            <td>${teacherFormData.religion || "ইসলাম"}, ${teacherFormData.nationality || "বাংলাদেশী"}</td>
          </tr>
          <tr>
            <th>বর্তমান ঠিকানা</th>
            <td colspan="3">${formattedAddress}</td>
          </tr>
          <tr>
            <th>স্থায়ী ঠিকানা</th>
            <td colspan="3">${permAddress}</td>
          </tr>
        </table>

        <div class="section-title">শিক্ষাগত যোগ্যতা ও ডিগ্রি বিবরণী</div>
        <table class="info-table" style="text-align: center;">
          <thead>
            <tr style="background: #f8fafc;">
              <th style="text-align: center; width: 30%;">ডিগ্রি / সনদ</th>
              <th style="text-align: center; width: 40%;">প্রতিষ্ঠান / বিশ্ববিদ্যালয়</th>
              <th style="text-align: center; width: 15%;">পাসের সাল</th>
              <th style="text-align: center; width: 15%;">ফলাফল (CGPA)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="text-align: left; font-weight: 600;">${eduVal}</td>
              <td style="text-align: left;">মেডিকেল টেকনোলজি / স্বাস্থ্য বিজ্ঞান ইনস্টিটিউট</td>
              <td>২০২২</td>
              <td>প্রথম বিভাগ / ৩.৭৫</td>
            </tr>
          </tbody>
        </table>

        <div class="signatures">
          <div class="sign-col">
            <div class="sign-line"></div>
            <div class="sign-text">শিক্ষকের পূর্ণ স্বাক্ষর ও তারিখ</div>
          </div>
          <div class="sign-col">
            <div class="sign-line"></div>
            <div class="sign-text">প্রশাসনিক কর্মকর্তা / ডিন স্বাক্ষর</div>
          </div>
          <div class="sign-col">
            <div class="sign-line"></div>
            <div class="sign-text">অধ্যক্ষ / পরিচালক মহোদয়</div>
          </div>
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
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  // ২. সংরক্ষণ করুন হ্যান্ডলার (নাম, পদবী, বিভাগ, মোবাইল ভ্যালিডেশন, সিকোয়েন্সিয়াল আইডি জেনারেট, bimdt_teachers_list প্রিপেন্ড ও রিডাইরেক্ট)
  const handleSaveTeacherDirect = (e?: React.MouseEvent | React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    try {
      // ১. আবশ্যকীয় ফিল্ড ভ্যালিডেশন (Teacher Name, Designation, Department, Phone)
      const domName = (
        (document.querySelector('input[placeholder*="ডা. মো: সাইফুল ইসলাম"]') as HTMLInputElement)?.value ||
        (document.querySelector('input[placeholder*="মো: তানভীর আহমেদ"]') as HTMLInputElement)?.value ||
        (document.querySelector('input[name="nameBn"]') as HTMLInputElement)?.value ||
        (document.querySelector('input[name="name"]') as HTMLInputElement)?.value ||
        ""
      ).trim();

      const nameVal = (
        teacherFormData.nameBn ||
        teacherFormData.nameEn ||
        teacherFormData.name ||
        domName
      ).trim();

      if (!nameVal) {
        showNotification("অনুগ্রহ করে শিক্ষকের পুরো নাম প্রদান করুন!");
        safeAlert("অনুগ্রহ করে শিক্ষকের পুরো নাম প্রদান করুন!");
        return;
      }

      const domDesignation = (
        (document.querySelector('select[name="designation"]') as HTMLSelectElement)?.value ||
        ""
      ).trim();
      const designationVal = (teacherFormData.designation || domDesignation || "প্রভাষক (Lecturer)").trim();
      if (!designationVal) {
        showNotification("অনুগ্রহ করে শিক্ষকের পদবী নির্বাচন করুন!");
        safeAlert("অনুগ্রহ করে শিক্ষকের পদবী নির্বাচন করুন!");
        return;
      }

      const domDept = (
        (document.querySelector('input[list="bimdt-course-options"]') as HTMLInputElement)?.value ||
        (document.querySelector('input[name="department"]') as HTMLInputElement)?.value ||
        ""
      ).trim();
      const deptVal = (teacherFormData.department || domDept || "Diploma in Medical Technology Laboratory").trim();
      if (!deptVal) {
        showNotification("অনুগ্রহ করে শিক্ষকের বিভাগ / টেকনোলজি প্রদান বা নির্বাচন করুন!");
        safeAlert("অনুগ্রহ করে শিক্ষকের বিভাগ / টেকনোলজি প্রদান বা নির্বাচন করুন!");
        return;
      }

      const domPhone = (
        (document.querySelector('input[type="tel"]') as HTMLInputElement)?.value ||
        (document.querySelector('input[name="phone"]') as HTMLInputElement)?.value ||
        ""
      ).trim();
      const phoneVal = (teacherFormData.phone || domPhone).trim();
      if (!phoneVal) {
        showNotification("অনুগ্রহ করে শিক্ষকের মোবাইল / যোগাযোগ নম্বর প্রদান করুন!");
        safeAlert("অনুগ্রহ করে শিক্ষকের মোবাইল / যোগাযোগ নম্বর প্রদান করুন!");
        return;
      }

      // ২. একক ইউনিফাইড কি 'bimdt_teachers_list' থেকে বিদ্যমান তালিকা লোড
      let existingTeachers: TeacherRecord[] = [];
      try {
        const stored = localStorage.getItem("bimdt_teachers_list");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) existingTeachers = parsed;
        }
      } catch (err) {
        console.error("Storage read error:", err);
      }
      if (existingTeachers.length === 0 && teachers.length > 0) {
        existingTeachers = [...teachers];
      }

      if (isEditing && teacherFormData.id) {
        const updatedList = existingTeachers.map((t) =>
          t.id === teacherFormData.id
            ? {
                ...teacherFormData,
                name: nameVal,
                nameBn: teacherFormData.nameBn || nameVal,
                nameEn: (teacherFormData.nameEn || nameVal).toUpperCase(),
                designation: designationVal,
                department: deptVal,
                phone: phoneVal
              }
            : t
        );
        setTeachers(updatedList);
        localStorage.setItem("bimdt_teachers_list", JSON.stringify(updatedList));
        localStorage.setItem("teachers_database", JSON.stringify(updatedList));
        localStorage.setItem("erp_teachers_list", JSON.stringify(updatedList));
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new CustomEvent("teacher_registered", { detail: teacherFormData }));

        setIsEditing(false);
        setTeacherFormData(initialTeacherForm);
        setActiveTab("teacher-list");

        const msg = "শিক্ষকের তথ্য সফলভাবে ডাটাবেজে সংরক্ষিত হয়েছে!";
        showNotification(msg);
        setSuccessAlertModal(msg);
        safeAlert(msg);
        return;
      }

      // ৩. ধারাবাহিক সিকোয়েন্সিয়াল শিক্ষক আইডি তৈরি (যেমন: TCH-2026-03)
      let maxNum = 0;
      const allTeachersToCheck = [...existingTeachers, ...teachers];
      allTeachersToCheck.forEach((t: any) => {
        if (t && typeof t.id === "string") {
          const m = t.id.match(/TCH-2026-(\d+)/i) || t.id.match(/TCH-(\d+)/i) || t.id.match(/(\d+)$/);
          if (m) {
            const num = parseInt(m[1], 10);
            if (!isNaN(num) && num > maxNum) maxNum = num;
          }
        }
      });

      const nextSeq = Math.max(maxNum + 1, existingTeachers.length + 1, teachers.length + 1);
      const newTeacherId = `TCH-2026-${String(nextSeq).padStart(2, "0")}`;

      const formattedAddress =
        typeof teacherFormData.presentAddress === "object"
          ? [
              teacherFormData.presentAddress?.village,
              teacherFormData.presentAddress?.unionWard,
              teacherFormData.presentAddress?.postOffice,
              teacherFormData.presentAddress?.upazila,
              teacherFormData.presentAddress?.district
            ]
              .filter(Boolean)
              .join(", ")
          : String(teacherFormData.address || "");

      const newTeacher: TeacherRecord = {
        ...teacherFormData,
        id: newTeacherId,
        name: nameVal,
        nameBn: teacherFormData.nameBn || nameVal,
        nameEn: (teacherFormData.nameEn || nameVal).toUpperCase(),
        designation: designationVal,
        department: deptVal,
        phone: phoneVal,
        address: formattedAddress || "ভৈরব, কিশোরগঞ্জ",
        education: teacherFormData.education || (teacherFormData.qualifications?.[0]?.degree || "বিএসসি / ডিপ্লোমা"),
        qualifications:
          teacherFormData.qualifications && teacherFormData.qualifications.length > 0
            ? teacherFormData.qualifications
            : [
                {
                  degree: teacherFormData.education || "বিএসসি ইন মেডিকেল টেকনোলজি",
                  institute: "বিআইএমডিটি",
                  boardOrUniversity: "কারিগরি শিক্ষা বোর্ড",
                  passingYear: "2024",
                  result: "4.00"
                }
              ],
        createdAt: new Date().toISOString()
      };

      // ৪. নতুন শিক্ষক রেকর্ড অ্যারেতে অগ্রভাগে যুক্ত (Prepend)
      const updatedList = [newTeacher, ...existingTeachers.filter((t) => t.id !== newTeacherId)];

      // ৫. লোকাল স্টোরেজে একক কি 'bimdt_teachers_list'-এ সংরক্ষণ
      localStorage.setItem("bimdt_teachers_list", JSON.stringify(updatedList));
      localStorage.setItem("teachers_database", JSON.stringify(updatedList));
      localStorage.setItem("erp_teachers_list", JSON.stringify(updatedList));

      // ৬. তাৎক্ষণিক স্টেট আপডেট (হেডার কাউন্টার ব্যাজ সাথে সাথে বৃদ্ধি পাবে ও টেবিল আপডেট হবে)
      setTeachers(updatedList);

      // ৭. কাস্টম উইন্ডো স্টোরেজ ও সিঙ্ক ইভেন্ট ট্রিগার
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("teacher_registered", { detail: newTeacher }));

      // ৮. ফরম ইনপুট ফিল্ড ক্লিয়ার / রিসেট
      setTeacherFormData(initialTeacherForm);
      setIsEditing(false);

      // ৯. স্বয়ংক্রিয়ভাবে শিক্ষক তালিকা টেবিলে ভিউ সুইচ
      setActiveTab("teacher-list");

      // ১০. সফল নিশ্চিতকরণ অ্যালার্ট
      const successMsg = "শিক্ষকের তথ্য সফলভাবে ডাটাবেজে সংরক্ষিত হয়েছে!";
      showNotification(successMsg);
      setSuccessAlertModal(successMsg);
      safeAlert(successMsg);
    } catch (err) {
      console.error("Save teacher error:", err);
      showNotification("শিক্ষকের তথ্য প্রক্রিয়াকরণে ত্রুটি হয়েছে!");
    }
  };

  const handleForceRegisterTeacher = handleSaveTeacherDirect;
  const handleRegisterTeacher = handleSaveTeacherDirect;

  // শিক্ষক অপসারণ হ্যান্ডলার (ক্যাপচার ২ অনুযায়ী ইন-অ্যাপ নিশ্চিতকরণ)
  const handleDeleteTeacher = (teacherId: string) => {
    const tch = teachers.find((t) => t.id === teacherId);
    setTeacherToDelete({
      id: teacherId,
      name: tch ? (tch.nameBn || tch.nameEn || tch.id) : teacherId
    });
  };

  const confirmDeleteTeacher = () => {
    if (!teacherToDelete) return;
    const targetObj = teachers.find((t) => t.id === teacherToDelete.id);
    if (targetObj) {
      addToTrash('hr', {
        id: targetObj.id,
        title: `${targetObj.nameBn || targetObj.name || teacherToDelete.name} (${targetObj.id})`,
        subtitle: `পদবী: ${targetObj.designation || '-'} | বিভাগ: ${targetObj.department || '-'} | ফোন: ${targetObj.phone || '-'}`,
        category: 'শিক্ষক ডাটাবেজ',
        badge: targetObj.department || 'অনুষদ',
        originalData: targetObj,
      });
    }

    const updatedList = teachers.filter((t) => t.id !== teacherToDelete.id);
    setTeachers(updatedList);
    try {
      localStorage.setItem("bimdt_teacher_records", JSON.stringify(updatedList));
      localStorage.setItem("bimdt_teachers_list", JSON.stringify(updatedList));
      localStorage.setItem("teachers_database", JSON.stringify(updatedList));
      localStorage.setItem("erp_teachers_list", JSON.stringify(updatedList));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("teacher_registered"));
    } catch (e) {
      console.error("Storage error:", e);
    }
    showNotification("শিক্ষকের প্রোফাইল ট্র্যাশ ফোল্ডারে পাঠানো হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)!");
    setTeacherToDelete(null);
  };

  // ট্র্যাশ ফোল্ডার থেকে রিস্টোর হ্যান্ডলার (Capture 27_4)
  const handleRestoreTeacher = (record: TrashRecord) => {
    try {
      const tch = record.originalData as TeacherRecord;
      const updatedList = [tch, ...teachers.filter((t) => t.id !== tch.id)];
      setTeachers(updatedList);
      localStorage.setItem("bimdt_teacher_records", JSON.stringify(updatedList));
      localStorage.setItem("bimdt_teachers_list", JSON.stringify(updatedList));
      localStorage.setItem("teachers_database", JSON.stringify(updatedList));
      localStorage.setItem("erp_teachers_list", JSON.stringify(updatedList));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("teacher_registered"));
      showNotification(`শিক্ষক "${record.title}" সফলভাবে ডাটাবেজে সক্রিয় করা হয়েছে!`);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // --- জেনুইন .DOCX ডাউনলোড ইঞ্জিন ---
  const exportTeacherToDocx = async (teacher: TeacherRecord) => {
    try {
      const customRows = Object.entries(teacher.customValues || {})
        .map(([key, val]) => {
          const fieldDef = customFields.find((f) => f.key === key);
          const label = fieldDef ? fieldDef.label : key;
          return new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: label, bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ text: String(val || "—") })] })
            ]
          });
        });

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                size: { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT },
                margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 }
              }
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: institution.nameBn || "ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি", bold: true, size: 30, font: "Nikosh" })]
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: institution.address || "কলেজ রোড, ধানমন্ডি, ঢাকা", size: 18, font: "Nikosh" })]
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 200, after: 300 },
                children: [new TextRun({ text: "শিক্ষক নিয়োগ ও পূর্ণাঙ্গ বায়োডাটা বিবরণী", bold: true, underline: {}, size: 24, font: "Nikosh" })]
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: `আইডি: ${teacher.id}`, bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ text: `যোগদানের তারিখ: ${teacher.joiningDate}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `শিক্ষকের নাম (বাংলা): ${teacher.nameBn}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `Name (English): ${teacher.nameEn}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `পদবী: ${teacher.designation}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `বিভাগ: ${teacher.department}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `মোবাইল: ${teacher.phone}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `এনআইডি নম্বর: ${teacher.nid}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `পিতার নাম: ${teacher.fatherNameBn}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `মাতার নাম: ${teacher.motherNameBn}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `জাতীয়তা: ${teacher.nationality}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `ধর্ম: ${teacher.religion}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [
                          new Paragraph({
                            children: [
                              new TextRun({ text: "বর্তমান ঠিকানা: ", bold: true }),
                              new TextRun({
                                text: `${teacher.presentAddress.village}, ${teacher.presentAddress.unionWard}, ${teacher.presentAddress.postOffice}, ${teacher.presentAddress.upazila}, ${teacher.presentAddress.district}`
                              })
                            ]
                          })
                        ]
                      }),
                      new TableCell({
                        children: [
                          new Paragraph({
                            children: [
                              new TextRun({ text: "স্থায়ী ঠিকানা: ", bold: true }),
                              new TextRun({
                                text: `${teacher.permanentAddress.village}, ${teacher.permanentAddress.unionWard}, ${teacher.permanentAddress.postOffice}, ${teacher.permanentAddress.upazila}, ${teacher.permanentAddress.district}`
                              })
                            ]
                          })
                        ]
                      })
                    ]
                  }),
                  ...customRows
                ]
              }),
              new Paragraph({
                spacing: { before: 250, after: 100 },
                children: [new TextRun({ text: "শিক্ষাগত যোগ্যতার বিবরণ:", bold: true, size: 20, font: "Nikosh" })]
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "ডিগ্রি", bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "প্রতিষ্ঠান / বিশ্ববিদ্যালয়", bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "বোর্ড / বিশ্ববিদ্যালয়", bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "পাশের সন", bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "প্রাপ্ত ফলাফল", bold: true })] })] })
                    ]
                  }),
                  ...teacher.qualifications.map(
                    (q) =>
                      new TableRow({
                        children: [
                          new TableCell({ children: [new Paragraph({ text: q.degree || "—" })] }),
                          new TableCell({ children: [new Paragraph({ text: q.institute || "—" })] }),
                          new TableCell({ children: [new Paragraph({ text: q.boardOrUniversity || "—" })] }),
                          new TableCell({ children: [new Paragraph({ text: q.passingYear || "—" })] }),
                          new TableCell({ children: [new Paragraph({ text: q.result || "—" })] })
                        ]
                      })
                  )
                ]
              }),
              new Paragraph({
                spacing: { before: 500 },
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({ text: "___________________________\n", bold: true }),
                  new TextRun({ text: "অনুমোদনকারী অধ্যক্ষের স্বাক্ষর ও সিল", size: 18 })
                ]
              })
            ]
          }
        ]
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `Teacher_Profile_${teacher.id}_${teacher.nameEn.replace(/\s+/g, "_")}.docx`);
      showNotification(`শিক্ষক ${teacher.nameBn} এর .DOCX বায়োডাটা ডাউনলোড সম্পন্ন হয়েছে`);
    } catch (err) {
      console.error(err);
      showNotification("DOCX ফাইল তৈরিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    }
  };

  // ফিল্টারকৃত শিক্ষক তালিকা
  const filteredTeachers = teachers.filter((t) => {
    const matchDept = (() => {
      if (!filterDept || filterDept === "all" || filterDept === "সকল বিভাগ") return true;
      if (!t.department) return false;
      const dept = t.department.toLowerCase().trim();
      const target = filterDept.toLowerCase().trim();
      if (dept === target) return true;
      if (dept.includes(target) || target.includes(dept)) return true;

      // Smart domain keywords matching (Laboratory/ল্যাবরেটরি, Dental/ডেন্টাল, Radiology/রেডিওলজি, etc.)
      const domainKeywords: [string[], string[]][] = [
        [["laboratory", "lab"], ["ল্যাবরেটরি", "ল্যাব", "laboratory"]],
        [["dental"], ["ডেন্টাল", "dental"]],
        [["radiology", "imaging"], ["রেডিওলজি", "ইমেজিং", "radiology", "imaging"]],
        [["radiotherapy"], ["রেডিওথেরাপি", "radiotherapy"]],
        [["physiotherapy"], ["ফিজিওথেরাপি", "physiotherapy"]],
        [["pharmacy"], ["ফার্মেসি", "ফার্মাসী", "pharmacy"]],
        [["operation theatre", "ota"], ["অপারেশন থিয়েটার", "ওটিএ", "ota"]],
        [["intensive care", "ica"], ["ইনটেনসিভ কেয়ার", "আইসিএ", "ica"]],
        [["sanitary"], ["স্যানিটারি", "sanitary"]]
      ];

      for (const [enKeys, allKeys] of domainKeywords) {
        const matchesTarget = enKeys.some((k) => target.includes(k));
        if (matchesTarget) {
          const matchesDept = allKeys.some((k) => dept.includes(k));
          if (matchesDept) return true;
        }
      }

      return false;
    })();

    const searchLower = searchTerm.toLowerCase();
    const matchSearch =
      (t.nameBn || "").toLowerCase().includes(searchLower) ||
      (t.nameEn || "").toLowerCase().includes(searchLower) ||
      (t.name || "").toLowerCase().includes(searchLower) ||
      (t.id || "").toLowerCase().includes(searchLower) ||
      (t.phone || "").includes(searchTerm) ||
      (t.department || "").toLowerCase().includes(searchLower) ||
      (t.nid || "").includes(searchTerm);
    return matchDept && matchSearch;
  });

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* নোটিফিকেশন ব্যানার */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold animate-bounce border border-emerald-400">
          <CheckCircle size={16} /> {notification}
        </div>
      )}

      {/* সাকসেস অ্যালার্ট মোডাল */}
      {successAlertModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">সফল নিশ্চিতকরণ</h3>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mt-1">
                  {successAlertModal}
                </p>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSuccessAlertModal(null)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs sm:text-sm cursor-pointer transition shadow-xs"
              >
                ঠিক আছে
              </button>
            </div>
          </div>
        </div>
      )}

      {/* মডিউল হেডার ও স্ট্যাটাস */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              এইচআর ও শিক্ষক রিক্রুটমেন্ট
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              নিবন্ধিত শিক্ষক: {teachers.length} জন | প্রতিষ্ঠান: {institution.nameBn}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1.5 flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            শিক্ষক নিয়োগ, তথ্যভাণ্ডার ও সরকারি ফরম্যাট (.DOCX)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            শিক্ষকের পূর্ণাঙ্গ বায়োডাটা, শিক্ষাগত সনদ, বর্তমান-স্থায়ী ঠিকানা, কাস্টম ফিল্ড এবং অফিশিয়াল ডক ফাইল জেনারেশন।
          </p>
        </div>

        {/* ট্যাব সুইচ বাটন ও ট্র্যাশ ফোল্ডার বাটন */}
        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          <ModuleTrashButton
            moduleKey="hr"
            onClick={() => setIsTrashOpen(true)}
          />

          <div className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => {
                setActiveTab("recruitment");
                setIsEditing(false);
                setTeacherFormData(initialTeacherForm);
              }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === "recruitment"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-indigo-600"
            }`}
          >
            <UserPlus size={15} />
            <span>{isEditing ? "তথ্য সম্পাদন" : "নতুন শিক্ষক নিয়োগ"}</span>
          </button>
          <button
            onClick={() => setActiveTab("teacher-list")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === "teacher-list"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-indigo-600"
            }`}
          >
            <Users size={15} />
            <span>শিক্ষক তালিকা ({teachers.length})</span>
          </button>
        </div>
        </div>
      </div>

      {/* মডিউল ১: শিক্ষক নিয়োগ ফরম */}
      {activeTab === "recruitment" && (
        <div className="max-w-5xl mx-auto bg-white dark:bg-[#0F172A] p-6 sm:p-8 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex justify-between items-center">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserCheck className="text-indigo-600 dark:text-indigo-400" />
                {isEditing ? `শিক্ষক তথ্য সম্পাদন (ID: ${teacherFormData.id})` : "নতুন শিক্ষক নিয়োগ ও বায়োডাটা এন্ট্রি ফরম"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                শিক্ষকের ব্যক্তিগত, পেশাগত, প্রাতিষ্ঠানিক ও শিক্ষাগত সকল তথ্য নির্ভুলভাবে পূরণ করুন
              </p>
            </div>
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setTeacherFormData(initialTeacherForm);
                }}
                className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-3 py-1.5 rounded-lg hover:bg-rose-100"
              >
                বাতিল করুন
              </button>
            )}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleForceRegisterTeacher(); }} className="space-y-6 text-xs">
            {/* প্রাতিষ্ঠানিক পদবী, বিভাগ ও ছবি */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 items-center">
              <div className="flex items-center gap-3 col-span-1 md:col-span-2">
                <div className="w-16 h-16 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg overflow-hidden flex items-center justify-center bg-white dark:bg-slate-900 shrink-0">
                  {teacherFormData.photo ? (
                    <img src={teacherFormData.photo} alt="Teacher" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="text-slate-400" size={24} />
                  )}
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">শিক্ষকের ছবি (পাসপোর্ট সাইজ)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="text-slate-500 dark:text-slate-400 text-[11px] file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-950 dark:file:text-indigo-300 hover:file:bg-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">পদবী (Designation) *</label>
                <select
                  value={teacherFormData.designation}
                  onChange={(e) => setTeacherFormData({ ...teacherFormData, designation: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition"
                >
                  <option>প্রভাষক (Lecturer)</option>
                  <option>জুনিয়র ইনস্ট্রাক্টর</option>
                  <option>ইনস্ট্রাক্টর</option>
                  <option>বিভাগীয় প্রধান (Head of Dept)</option>
                  <option>সহকারী অধ্যাপক</option>
                  <option>সহযোগী অধ্যাপক</option>
                  <option>অধ্যাপক / ডিন</option>
                  <option>অধ্যক্ষ / উপাধ্যক্ষ</option>
                </select>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">বিভাগ / টেকনোলজি *</label>
                <input
                  type="text"
                  placeholder="বিভাগ / কোর্স নির্বাচন করুন বা লিখুন..."
                  value={teacherFormData.department}
                  onChange={(e) => setTeacherFormData({ ...teacherFormData, department: e.target.value })}
                  list="bimdt-course-options"
                  className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                />
                <datalist id="bimdt-course-options">
                  <option value="Diploma in Medical Technology Laboratory" />
                  <option value="Diploma in Medical Technology Dental" />
                  <option value="Radiology & Imaging" />
                  <option value="Radiotherapy" />
                  <option value="Physiotherapy" />
                  <option value="Pharmacy" />
                  <option value="Operation Theatre Assistant (OTA)" />
                  <option value="Intensive Care Assistant (ICA)" />
                  <option value="Sanitary Inspectorship" />
                  <option value="B.Sc. in Laboratory" />
                  <option value="B.Sc. in Dental" />
                  <option value="B.Sc. in Radiology & Imaging" />
                  <option value="B.Sc. in Radiotherapy" />
                  <option value="B.Sc. in Physiotherapy" />
                  <option value="B.Sc. in Pharmacy" />
                  <option value="B.Sc. in Operation Theatre Assistant (OTA)" />
                  <option value="B.Sc. in Intensive Care Assistant (ICA)" />
                  <option value="B.Sc. in Sanitary Inspectorship" />
                </datalist>
              </div>
            </div>

            {/* ব্যক্তিগত তথ্য */}
            <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-3">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Briefcase size={14} /> ব্যক্তিগত তথ্যাবলী
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">শিক্ষকের নাম (বাংলায়) *</label>
                  <input
                    type="text"
                    placeholder="যেমন: মো: তানভীর আহমেদ / ডা. মো: সাইফুল ইসলাম"
                    value={teacherFormData.nameBn}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, nameBn: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">Teacher's Name (English) *</label>
                  <input
                    type="text"
                    placeholder="NAME IN CAPITAL"
                    value={teacherFormData.nameEn}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, nameEn: e.target.value.toUpperCase() })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold uppercase font-sans outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">পিতার নাম (বাংলায়)</label>
                  <input
                    type="text"
                    placeholder="পিতার নাম লিখুন"
                    value={teacherFormData.fatherNameBn}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, fatherNameBn: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">মাতার নাম (বাংলায়)</label>
                  <input
                    type="text"
                    placeholder="মাতার নাম লিখুন"
                    value={teacherFormData.motherNameBn}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, motherNameBn: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">মোবাইল নম্বর *</label>
                  <input
                    type="tel"
                    placeholder="017xxxxxxxx"
                    value={teacherFormData.phone}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, phone: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold font-mono outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">ইমেইল ঠিকানা</label>
                  <input
                    type="email"
                    placeholder="teacher@email.com"
                    value={teacherFormData.email || ""}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, email: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">জাতীয় পরিচয়পত্র (NID)</label>
                  <input
                    type="text"
                    placeholder="জাতীয় পরিচয়পত্র নম্বর"
                    value={teacherFormData.nid}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, nid: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold font-mono outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">নির্ধারিত মাসিক বেতন (টাকা)</label>
                  <input
                    type="number"
                    placeholder="যেমন: ৩৫০০০"
                    value={teacherFormData.salary || ""}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, salary: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold font-mono outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">যোগদানের তারিখ</label>
                  <input
                    type="date"
                    value={teacherFormData.joiningDate}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, joiningDate: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 font-mono transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">ধর্ম</label>
                  <select
                    value={teacherFormData.religion}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, religion: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition cursor-pointer"
                  >
                    <option>ইসলাম</option>
                    <option>হিন্দু</option>
                    <option>বৌদ্ধ</option>
                    <option>খ্রিষ্টান</option>
                    <option>অন্যান্য</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">জাতীয়তা</label>
                  <input
                    type="text"
                    value={teacherFormData.nationality}
                    onChange={(e) => setTeacherFormData({ ...teacherFormData, nationality: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
              </div>
            </div>

            {/* ঠিকানার বিবরণ (ক্যাসকেডিং ড্রপডাউন: বিভাগ -> জেলা -> উপজেলা/থানা) */}
            <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-4">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Building2 size={14} /> ঠিকানার বিবরণ
              </span>
              <div className="space-y-4">
                <CascadingAddressSelector
                  label="বর্তমান ঠিকানা (Present Address)"
                  value={teacherFormData.presentAddress}
                  onChange={(val) => setTeacherFormData({ ...teacherFormData, presentAddress: val })}
                />

                <CascadingAddressSelector
                  label="স্থায়ী ঠিকানা (Permanent Address)"
                  value={teacherFormData.permanentAddress}
                  onChange={(val) => setTeacherFormData({ ...teacherFormData, permanentAddress: val })}
                  isPermanent
                  onCopyFromPresent={copyPresentAddress}
                  copyButtonText="বর্তমান ঠিকানার অনুরূপ করুন"
                />
              </div>
            </div>

            {/* শিক্ষাগত যোগ্যতা */}
            <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <GraduationCap size={15} /> শিক্ষাগত যোগ্যতা ও ডিগ্রিসমূহ
                </span>
                <button
                  type="button"
                  onClick={handleAddQualification}
                  className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1 hover:underline"
                >
                  <PlusCircle size={14} /> নতুন ডিগ্রি যোগ করুন
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border border-slate-200 dark:border-slate-700 rounded-lg">
                  <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    <tr>
                      <th className="p-2.5">পরীক্ষা / ডিগ্রি</th>
                      <th className="p-2.5">স্কুল/কলেজ/বিশ্ববিদ্যালয়</th>
                      <th className="p-2.5">বোর্ড / বিশ্ববিদ্যালয়</th>
                      <th className="p-2.5">পাশের সন</th>
                      <th className="p-2.5">সিজিপিএ / বিভাগ</th>
                      <th className="p-2.5 text-center">মুছুন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {teacherFormData.qualifications.map((q, idx) => (
                      <tr key={idx}>
                        <td className="p-2">
                          <input
                            type="text"
                            placeholder="যেমন: বিএসসি / ডিপ্লোমা"
                            value={q.degree}
                            onChange={(e) => handleQualificationChange(idx, "degree", e.target.value)}
                            className="w-full py-2.5 px-3 border border-slate-300 dark:border-slate-700 rounded-lg text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 bg-white dark:bg-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            placeholder="যেমন: বুয়েট / ঢাবি"
                            value={q.institute}
                            onChange={(e) => handleQualificationChange(idx, "institute", e.target.value)}
                            className="w-full py-2.5 px-3 border border-slate-300 dark:border-slate-700 rounded-lg text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 bg-white dark:bg-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            placeholder="যেমন: ঢাকা"
                            value={q.boardOrUniversity}
                            onChange={(e) => handleQualificationChange(idx, "boardOrUniversity", e.target.value)}
                            className="w-full py-2.5 px-3 border border-slate-300 dark:border-slate-700 rounded-lg text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 bg-white dark:bg-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            placeholder="2024"
                            value={q.passingYear}
                            onChange={(e) => handleQualificationChange(idx, "passingYear", e.target.value)}
                            className="w-full py-2.5 px-3 border border-slate-300 dark:border-slate-700 rounded-lg text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 bg-white dark:bg-slate-900 rounded font-mono outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            placeholder="যেমন: 3.80"
                            value={q.result}
                            onChange={(e) => handleQualificationChange(idx, "result", e.target.value)}
                            className="w-full py-2.5 px-3 border border-slate-300 dark:border-slate-700 rounded-lg text-sm md:text-base font-semibold text-slate-950 dark:text-white placeholder:text-slate-500 bg-white dark:bg-slate-900 rounded font-mono outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteQualification(idx);
                            }}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 transition cursor-pointer active:scale-90 inline-flex items-center justify-center"
                            title="সারিটি মুছুন"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* অ্যাডমিন দ্বারা অতিরিক্ত তথ্য সংগ্রহ বক্স (Custom Fields) */}
            <div className="border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Layers size={14} /> এডমিন নির্ধারিত অতিরিক্ত তথ্য সংগ্রহ (Custom Fields)
                </span>
                <span className="text-[10px] text-slate-500">প্রয়োজনে যেকোনো অতিরিক্ত ফিল্ড যুক্ত বা বাদ দিতে পারেন</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customFields.map((f, idx) => (
                  <div key={f.key} className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200">{f.label}</label>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCustomField(f.key || idx);
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer active:scale-90"
                        title="ফিল্ডটি মুছুন"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder={`${f.label} লিখুন...`}
                      value={teacherFormData.customValues[f.key] || ""}
                      onChange={(e) =>
                        setTeacherFormData({
                          ...teacherFormData,
                          customValues: { ...teacherFormData.customValues, [f.key]: e.target.value }
                        })
                      }
                      className="w-full border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                    />
                  </div>
                ))}
              </div>

              {/* নতুন অতিরিক্ত ফিল্ড বাড়ানোর কন্ট্রোল */}
              <div className="flex gap-2 pt-2 border-t border-indigo-200 dark:border-indigo-900/40">
                <input
                  type="text"
                  placeholder="নতুন তথ্যের নাম লিখুন (যেমন: বৈবাহিক অবস্থা, জরুরি ফোন নম্বর, ব্লাড গ্রুপ)..."
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  className="border border-slate-300 dark:border-slate-700 py-2.5 px-3.5 rounded-xl flex-1 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-500 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                />
                <button
                  type="button"
                  onClick={handleAddCustomField}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition flex items-center gap-1.5 shrink-0 text-xs sm:text-sm"
                >
                  <PlusCircle size={15} /> ফিল্ডটি যুক্ত করুন
                </button>
              </div>
            </div>

            {/* একশন বাটনসমূহ: ১. পিডিএফ মোডে সেভ করুন, ২. সংরক্ষণ করুন */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handlePrintPdfBiodata}
                className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 font-bold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-xs"
              >
                <Printer size={16} className="text-indigo-600 dark:text-indigo-400" />
                <span>পিডিএফ মোডে সেভ করুন</span>
              </button>

              <button
                type="button"
                onClick={handleSaveTeacherDirect}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-sm"
              >
                <Save size={16} />
                <span>{isEditing ? "তথ্য সংরক্ষণ ও আপডেট করুন" : "সংরক্ষণ করুন"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* মডিউল ২: শিক্ষক তালিকা ও ডাটাবেজ */}
      {activeTab === "teacher-list" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#0F172A] p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="text-indigo-600" />
                নিযুক্ত শিক্ষক ডাটাবেজ ও .DOCX ফরম্যাট
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                সকল শিক্ষকের পূর্ণাঙ্গ বিবরণী, এডিট, ডিলিট এবং সরকারি স্ট্যান্ডার্ড .DOCX বায়োডাটা ডাউনলোড
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setTeacherFormData(initialTeacherForm);
                  setIsEditing(false);
                  setActiveTab("recruitment");
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
              >
                <PlusCircle size={15} /> নতুন শিক্ষক নিয়োগ
              </button>
            </div>
          </div>

          {/* ফিল্টার এবং সার্চ বার */}
          <div className="bg-white dark:bg-[#0F172A] p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1 max-w-sm relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="নাম, আইডি, মোবাইল বা এনআইডি দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">বিভাগ:</span>
              <select
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                className="p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none text-slate-800 dark:text-slate-100 max-w-xs font-medium cursor-pointer"
              >
                <option value="all">সকল বিভাগ</option>
                <optgroup label="Diploma Courses">
                  <option value="Diploma in Medical Technology Laboratory">Diploma in Medical Technology Laboratory</option>
                  <option value="Diploma in Medical Technology Dental">Diploma in Medical Technology Dental</option>
                  <option value="Radiology & Imaging">Radiology & Imaging</option>
                  <option value="Radiotherapy">Radiotherapy</option>
                  <option value="Physiotherapy">Physiotherapy</option>
                  <option value="Pharmacy">Pharmacy</option>
                  <option value="Operation Theatre Assistant (OTA)">Operation Theatre Assistant (OTA)</option>
                  <option value="Intensive Care Assistant (ICA)">Intensive Care Assistant (ICA)</option>
                  <option value="Sanitary Inspectorship">Sanitary Inspectorship</option>
                </optgroup>
                <optgroup label="B.Sc. Courses">
                  <option value="B.Sc. in Laboratory">B.Sc. in Laboratory</option>
                  <option value="B.Sc. in Dental">B.Sc. in Dental</option>
                  <option value="B.Sc. in Radiology & Imaging">B.Sc. in Radiology & Imaging</option>
                  <option value="B.Sc. in Radiotherapy">B.Sc. in Radiotherapy</option>
                  <option value="B.Sc. in Physiotherapy">B.Sc. in Physiotherapy</option>
                  <option value="B.Sc. in Pharmacy">B.Sc. in Pharmacy</option>
                  <option value="B.Sc. in Operation Theatre Assistant (OTA)">B.Sc. in Operation Theatre Assistant (OTA)</option>
                  <option value="B.Sc. in Intensive Care Assistant (ICA)">B.Sc. in Intensive Care Assistant (ICA)</option>
                  <option value="B.Sc. in Sanitary Inspectorship">B.Sc. in Sanitary Inspectorship</option>
                </optgroup>
              </select>
            </div>
          </div>

          {/* শিক্ষক তালিকা টেবিল */}
          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 uppercase font-bold text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="p-3">শিক্ষকের নাম ও আইডি</th>
                    <th className="p-3">পদবী ও বিভাগ</th>
                    <th className="p-3">যোগাযোগ ও এনআইডি</th>
                    <th className="p-3">শিক্ষাগত যোগ্যতা</th>
                    <th className="p-3 text-center">অ্যাকশন (.DOCX)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTeachers.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="p-3 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center">
                          {t.photo ? (
                            <img src={t.photo} className="w-full h-full object-cover" alt="" />
                          ) : (
                            <Briefcase className="text-slate-400 p-1" size={20} />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white leading-tight">{t.nameBn}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.nameEn}</p>
                          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-mono font-semibold">
                            {t.id} • যোগ: {t.joiningDate}
                          </span>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="inline-block font-semibold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded text-[11px]">
                          {t.designation}
                        </span>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{t.department}</p>
                      </td>
                      <td className="p-3 font-mono">
                        <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                          <Phone size={12} className="text-slate-400" />
                          <span>{t.phone}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                          <CreditCard size={12} className="text-slate-400" />
                          <span>{t.nid}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-[11px] text-slate-700 dark:text-slate-300">
                          {t.qualifications[0]?.degree || "—"}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {t.qualifications[0]?.institute || ""} ({t.qualifications[0]?.passingYear || ""})
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            title="সরকারি ফরম্যাট .DOCX বায়োডাটা ডাউনলোড"
                            onClick={() => exportTeacherToDocx(t)}
                            className="p-1.5 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg flex items-center gap-1 font-semibold text-[11px] px-2.5 transition"
                          >
                            <FileDown size={14} />
                            <span className="hidden sm:inline">.DOCX</span>
                          </button>
                          <button
                            title="তথ্য সম্পাদন করুন"
                            onClick={() => {
                              setTeacherFormData(t);
                              setIsEditing(true);
                              setActiveTab("recruitment");
                            }}
                            className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            title="রেকর্ড মুছে ফেলুন"
                            onClick={() => handleDeleteTeacher(t.id)}
                            className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredTeachers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400">
                        কোনো শিক্ষক রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ইন-অ্যাপ শিক্ষক ডিলিট নিশ্চিতকরণ মডেল (ক্যাপচার ২) */}
      {teacherToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  শিক্ষক প্রোফাইল অপসারণ নিশ্চিতকরণ
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  আপনি কি নিশ্চিতভাবে এই শিক্ষকের প্রোফাইল ডাটাবেজ থেকে মুছে ফেলতে চান?
                </p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs space-y-1.5">
              <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-500 dark:text-slate-400">শিক্ষকের নাম:</span>
                <span className="font-bold text-slate-900 dark:text-white">{teacherToDelete.name}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-500 dark:text-slate-400">শিক্ষক আইডি:</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{teacherToDelete.id}</span>
              </div>
              <p className="text-[11px] text-amber-600 dark:text-amber-400 pt-1 flex items-center gap-1 border-t border-slate-200 dark:border-slate-700">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                সতর্কতা: এই তথ্যটি মুছে ফেললে ডাটাবেজ ও অনুষদ তালিকা থেকে স্থায়ীভাবে বাদ পড়বে।
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setTeacherToDelete(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDeleteTeacher}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition"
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
        moduleKey="hr"
        moduleTitle="শিক্ষক ও কর্মকর্তা তালিকা"
        onRestore={handleRestoreTeacher}
      />
    </div>
  );
}
