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
  UserPlus,
  Users,
  Building2,
  Camera,
  Trash2,
  Edit3,
  PlusCircle,
  FileDown,
  CheckCircle,
  Briefcase,
  Layers,
  GraduationCap,
  ShieldCheck,
  Phone,
  CreditCard,
  Search,
  Filter,
  AlertTriangle
} from "lucide-react";
import CascadingAddressSelector from "./CascadingAddressSelector";
import { useApp } from "../../context/AppContext";
import {
  PERMANENT_KEYS,
  hasPermanentData,
  isFactoryResetModeActive
} from "../../utils/globalPersistence";

export interface StaffQualification {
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

export interface StaffCustomField {
  key: string;
  label: string;
}

export interface StaffRecord {
  id: string;
  nameBn: string;
  nameEn: string;
  fatherNameBn: string;
  motherNameBn: string;
  phone: string;
  email?: string;
  salary?: string;
  experience?: string;
  nid: string;
  employeeType: "কর্মকর্তা" | "কর্মচারী";
  designation: string;
  department: string;
  joiningDate: string;
  religion: string;
  nationality: string;
  photo: string;
  presentAddress: AddressInfo;
  permanentAddress: AddressInfo;
  qualifications: StaffQualification[];
  customValues: Record<string, string>;
}

export default function StaffRecruitmentERP() {
  const { staffList, setStaffList } = useApp();
  const [activeTab, setActiveTab] = useState<"recruitment" | "staff-list">("recruitment");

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

  // এডমিন নির্ধারিত ডায়নামিক অতিরিক্ত ফিল্ড তালিকা
  const [customFields, setCustomFields] = useState<StaffCustomField[]>(() => {
    const saved = localStorage.getItem("erp_staff_custom_fields");
    return saved
      ? JSON.parse(saved)
      : [
          { key: "bloodGroup", label: "রক্তের গ্রুপ" },
          { key: "experience", label: "পূর্ববর্তী চাকুরীর অভিজ্ঞতা" },
          { key: "maritalStatus", label: "বৈবাহিক অবস্থা" }
        ];
  });
  const [newFieldLabel, setNewFieldLabel] = useState("");

  // কর্মকর্তা-কর্মচারী নিয়োগ ফরমের ব্ল্যাঙ্ক স্টেট
  const initialStaffForm: StaffRecord = {
    id: "",
    nameBn: "",
    nameEn: "",
    fatherNameBn: "",
    motherNameBn: "",
    phone: "",
    email: "",
    salary: "",
    experience: "",
    nid: "",
    employeeType: "কর্মকর্তা",
    designation: "হিসাবরক্ষক (Accountant)",
    department: "প্রশাসন ও হিসাব শাখা",
    joiningDate: new Date().toISOString().split("T")[0],
    religion: "ইসলাম",
    nationality: "বাংলাদেশী",
    photo: "",
    presentAddress: { village: "", unionWard: "", postOffice: "", upazila: "", district: "" },
    permanentAddress: { village: "", unionWard: "", postOffice: "", upazila: "", district: "" },
    qualifications: [
      { degree: "স্নাতক / ডিগ্রি / সমমান", institute: "", boardOrUniversity: "জাতীয় বিশ্ববিদ্যালয়", passingYear: "2023", result: "3.20" },
      { degree: "এইচএসসি / সমমান", institute: "", boardOrUniversity: "ঢাকা", passingYear: "2019", result: "4.50" }
    ],
    customValues: {}
  };

  const [staffFormData, setStaffFormData] = useState<StaffRecord>(initialStaffForm);
  const [customDesignation, setCustomDesignation] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // পূর্বনির্ধারিত পদবী তালিকা (গ্রুপ অনুযায়ী সাজানো)
  const designationList: Record<string, string[]> = {
    "কর্মকর্তাবৃন্দ (Officers)": [
      "রেজিস্ট্রার (Registrar)",
      "সহকারী রেজিস্ট্রার (Assistant Registrar)",
      "হিসাবরক্ষক (Accountant)",
      "প্রশাসনিক কর্মকর্তা (Administrative Officer)",
      "লাইব্রেরিয়ান (Librarian)",
      "মেডিকেল অফিসার (Medical Officer)",
      "পরীক্ষা নিয়ন্ত্রক (Controller of Examinations)",
      "সহকারী প্রকৌশলী (Assistant Engineer)",
      "স্টোর অফিসার (Store Officer)"
    ],
    "কর্মচারীবৃন্দ (Staff)": [
      "অফিস সহকারী কাম কম্পিউটার অপারেটর",
      "হিসাব সহকারী (Accounts Assistant)",
      "ল্যাব সহকারী (Lab Assistant)",
      "লাইব্রেরি সহকারী (Library Assistant)",
      "ইলেকট্রিশিয়ান (Electrician)",
      "অফিস সহায়ক / পিওন (MLSS / Peon)",
      "ড্রাইভার (Driver)",
      "নিরাপত্তা প্রহরী (Security Guard)",
      "পরিচ্ছন্নতাকর্মী (Cleaner)",
      "মালী (Gardener)"
    ]
  };

  // ডিলিট নিশ্চিতকরণ মডেল স্টেট
  const [employeeToDelete, setEmployeeToDelete] = useState<{ id: string; name: string } | null>(null);

  // প্রথমবার ডাটাবেজ খালি থাকলে ও ফ্যাক্টরি রিসেট সক্রিয় না থাকলে প্রাথমিক কর্মকর্তা-কর্মচারী তালিকা লোড
  useEffect(() => {
    if (
      staffList.length === 0 &&
      !hasPermanentData(PERMANENT_KEYS.STAFF) &&
      !isFactoryResetModeActive()
    ) {
      setStaffList([
        {
          ...initialStaffForm,
          id: "STF-2026-101",
          nameBn: "মো: আরিফুল ইসলাম",
          nameEn: "MD ARIFUL ISLAM",
          fatherNameBn: "মো: নজরুল ইসলাম",
          motherNameBn: "ফাতেমা বেগম",
          phone: "01712345678",
          email: "ariful@bimdt.edu.bd",
          salary: "25000",
          experience: "৩ বছর কম্পিউটার অপারেটর অভিজ্ঞতা",
          nid: "199587412589632",
          employeeType: "কর্মকর্তা",
          designation: "অফিস সহকারী কাম কম্পিউটার অপারেটর",
          department: "রেজিস্ট্রার শাখা",
          presentAddress: { village: "মিরপুর-১০", unionWard: "ওয়ার্ড-০২", postOffice: "মিরপুর", upazila: "মিরপুর", district: "ঢাকা" },
          permanentAddress: { village: "মিরপুর-১০", unionWard: "ওয়ার্ড-০২", postOffice: "মিরপুর", upazila: "মিরপুর", district: "ঢাকা" },
          qualifications: [
            { degree: "বিবিএ / স্নাতক", institute: "ঢাকা কলেজ", boardOrUniversity: "ঢাকা বিশ্ববিদ্যালয়", passingYear: "2022", result: "3.40" }
          ],
          customValues: { bloodGroup: "O+", experience: "৩ বছর কম্পিউটার অপারেটর অভিজ্ঞতা", maritalStatus: "বিবাহিত" }
        },
        {
          ...initialStaffForm,
          id: "STF-2026-102",
          nameBn: "শামসুল হক",
          nameEn: "SHAMSUL HOQUE",
          fatherNameBn: "আনোয়ার আলী",
          motherNameBn: "আমেনা বেগম",
          phone: "01987654321",
          email: "shamsul@bimdt.edu.bd",
          salary: "18000",
          experience: "৪ বছর হার্ডওয়্যার মেইনটেন্যান্স",
          nid: "198845612398745",
          employeeType: "কর্মচারী",
          designation: "ল্যাব সহকারী ও মেকানিক",
          department: "কম্পিউটার ল্যাব",
          presentAddress: { village: "যাত্রাবাড়ী", unionWard: "ওয়ার্ড-৫০", postOffice: "যাত্রাবাড়ী", upazila: "যাত্রাবাড়ী", district: "ঢাকা" },
          permanentAddress: { village: "যাত্রাবাড়ী", unionWard: "ওয়ার্ড-৫০", postOffice: "যাত্রাবাড়ী", upazila: "যাত্রাবাড়ী", district: "ঢাকা" },
          qualifications: [
            { degree: "এইচএসসি / ভোকেশনাল", institute: "ঢাকা পলিটেকনিক টিএসসি", boardOrUniversity: "কারিগরি বোর্ড", passingYear: "2018", result: "4.10" }
          ],
          customValues: { bloodGroup: "B+", experience: "৪ বছর হার্ডওয়্যার মেইনটেন্যান্স", maritalStatus: "বিবাহিত" }
        }
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [notification, setNotification] = useState("");

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  useEffect(() => {
    try {
      localStorage.setItem("erp_staff_custom_fields", JSON.stringify(customFields));
    } catch {}
  }, [customFields]);

  // ফটো আপলোড হ্যান্ডলার
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStaffFormData((prev) => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // স্থায়ী ঠিকানা বর্তমান ঠিকানার অনুরূপ করা
  const copyPresentAddress = () => {
    setStaffFormData((prev) => ({
      ...prev,
      permanentAddress: { ...prev.presentAddress }
    }));
    showNotification("বর্তমান ঠিকানাটি স্থায়ী ঠিকানায় অনুলিপি করা হয়েছে");
  };

  // শিক্ষাগত যোগ্যতা যোগ/মুছে ফেলা
  const handleAddQualification = () => {
    setStaffFormData((prev) => ({
      ...prev,
      qualifications: [
        ...prev.qualifications,
        { degree: "অন্যান্য ডিগ্রি / সার্টিফিকেট", institute: "", boardOrUniversity: "", passingYear: "", result: "" }
      ]
    }));
  };

  const handleDeleteQualification = (idx: number) => {
    setStaffFormData((prev) => ({
      ...prev,
      qualifications: prev.qualifications.filter((_, i) => i !== idx)
    }));
    showNotification("শিক্ষাগত যোগ্যতার সারিটি মুছে ফেলা হয়েছে");
  };

  const handleRemoveQualification = handleDeleteQualification;

  const handleQualificationChange = (idx: number, field: keyof StaffQualification, val: string) => {
    const updated = [...staffFormData.qualifications];
    updated[idx][field] = val;
    setStaffFormData((prev) => ({ ...prev, qualifications: updated }));
  };

  // ডায়নামিক ফিল্ড যুক্ত ও ডিলিট
  const handleAddCustomField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldLabel.trim()) return;
    const key = `field_${Date.now()}`;
    setCustomFields([...customFields, { key, label: newFieldLabel.trim() }]);
    setNewFieldLabel("");
    showNotification("অতিরিক্ত তথ্যের ফিল্ড সফলভাবে যুক্ত হয়েছে!");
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

  // ডাটা সেভ ও আপডেট লজিক
  const handleSaveStaff = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    const finalDesignation =
      staffFormData.designation === "অন্যান্য"
        ? (customDesignation.trim() || "অন্যান্য")
        : staffFormData.designation;

    const dataToSave: StaffRecord = {
      ...staffFormData,
      designation: finalDesignation
    };

    if (isEditing) {
      setStaffList(staffList.map((st) => (st.id === dataToSave.id ? { ...dataToSave } : st)));
      showNotification("কর্মকর্তা-কর্মচারীর তথ্য সফলভাবে আপডেট হয়েছে!");
      setIsEditing(false);
    } else {
      const newStaff: StaffRecord = {
        ...dataToSave,
        id: `STF-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`
      };
      setStaffList([newStaff, ...staffList]);
      showNotification("নতুন কর্মকর্তা-কর্মচারী সফলভাবে নিবন্ধিত হয়েছেন!");
    }
    try {
      window.dispatchEvent(new CustomEvent("staff_registered"));
    } catch {}
    setStaffFormData(initialStaffForm);
    setCustomDesignation("");
    setActiveTab("staff-list");
  };

  // কর্মী অপসারণ হ্যান্ডলার (ক্যাপচার ১ অনুযায়ী ইন-অ্যাপ নিশ্চিতকরণ)
  const handleDeleteEmployee = (employeeId: string) => {
    const emp = staffList.find((st) => st.id === employeeId);
    setEmployeeToDelete({
      id: employeeId,
      name: emp ? (emp.nameBn || emp.nameEn || emp.id) : employeeId
    });
  };

  const handleDeleteStaff = handleDeleteEmployee;

  const confirmDeleteEmployee = () => {
    if (!employeeToDelete) return;
    const updatedList = staffList.filter((st) => st.id !== employeeToDelete.id);
    setStaffList(updatedList);
    try {
      localStorage.setItem("bimdt_employee_records", JSON.stringify(updatedList));
      localStorage.setItem("bimdt_staff_list", JSON.stringify(updatedList));
      localStorage.setItem("erp_staff_list", JSON.stringify(updatedList));
      localStorage.setItem("employees_database", JSON.stringify(updatedList));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("staff_registered"));
    } catch (e) {
      console.error("Storage error:", e);
    }
    showNotification("কর্মকর্তা-কর্মচারীর প্রোফাইল সফলভাবে ডাটাবেজ থেকে মুছে ফেলা হয়েছে!");
    setEmployeeToDelete(null);
  };

  // মাইক্রোসফট ওয়ার্ড (.DOCX) এক্সপোর্ট ইঞ্জিন
  const exportStaffToDocx = async (staff: StaffRecord) => {
    try {
      const customRows = Object.entries(staff.customValues || {}).map(([key, val]) => {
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
                children: [new TextRun({ text: institution.nameBn, bold: true, size: 30, font: "Nikosh" })]
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: institution.address, size: 18, font: "Nikosh" })]
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 200, after: 300 },
                children: [new TextRun({ text: "কর্মকর্তা-কর্মচারী নিয়োগ ও ব্যক্তিগত তথ্য বিবরণী", bold: true, underline: {}, size: 24, font: "Nikosh" })]
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: `আইডি: ${staff.id}`, bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ text: `যোগদানের তারিখ: ${staff.joiningDate}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `নাম (বাংলা): ${staff.nameBn}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `Name (English): ${staff.nameEn}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `শ্রেণী/ধরন: ${staff.employeeType}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `পদবী: ${staff.designation}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `শাখা / বিভাগ: ${staff.department}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `মোবাইল: ${staff.phone}${staff.email ? ` | ইমেইল: ${staff.email}` : ""}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `এনআইডি নম্বর: ${staff.nid}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `নির্ধারিত বেতন: ${staff.salary ? `৳ ${staff.salary}` : "—"} | অভিজ্ঞতা: ${staff.experience || "—"}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `জাতীয়তা: ${staff.nationality} | ধর্ম: ${staff.religion}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `শ্রেণী/ধরন: ${staff.employeeType} | পদবী: ${staff.designation}` })] })
                    ]
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ text: `পিতার নাম: ${staff.fatherNameBn}` })] }),
                      new TableCell({ children: [new Paragraph({ text: `মাতার নাম: ${staff.motherNameBn}` })] })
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
                                text: `${staff.presentAddress.village}, ${staff.presentAddress.unionWard}, ${staff.presentAddress.postOffice}, ${staff.presentAddress.upazila}, ${staff.presentAddress.district}`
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
                                text: `${staff.permanentAddress.village}, ${staff.permanentAddress.unionWard}, ${staff.permanentAddress.postOffice}, ${staff.permanentAddress.upazila}, ${staff.permanentAddress.district}`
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
                spacing: { before: 200, after: 100 },
                children: [new TextRun({ text: "শিক্ষাগত যোগ্যতার বিবরণ:", bold: true, size: 20, font: "Nikosh" })]
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "ডিগ্রি / সার্টিফিকেট", bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "প্রতিষ্ঠান", bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "বোর্ড / বিশ্ববিদ্যালয়", bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "পাশের সন", bold: true })] })] }),
                      new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "ফলাফল", bold: true })] })] })
                    ]
                  }),
                  ...staff.qualifications.map(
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
                  new TextRun({ text: "প্রশাসনিক কর্মকর্তা / অনুমোদকের স্বাক্ষর", size: 18 })
                ]
              })
            ]
          }
        ]
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `Staff_Profile_${staff.id}_${staff.nameEn.replace(/\s+/g, "_")}.docx`);
      showNotification(`কর্মী ${staff.nameBn} এর .DOCX নথি সফলভাবে ডাউনলোড হয়েছে`);
    } catch (err) {
      console.error(err);
      showNotification("DOCX তৈরিতে ত্রুটি দেখা দিয়েছে।");
    }
  };

  const filteredStaff = staffList.filter((st) => {
    const matchType = typeFilter === "all" || st.employeeType === typeFilter;
    const matchSearch =
      st.nameBn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      st.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      st.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      st.phone.includes(searchTerm) ||
      st.nid.includes(searchTerm) ||
      st.designation.toLowerCase().includes(searchTerm.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* নোটিফিকেশন */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold animate-bounce border border-emerald-400">
          <CheckCircle size={16} /> {notification}
        </div>
      )}

      {/* মডিউল হেডার */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              এইচআর ও স্টাফ অ্যাডমিনিস্ট্রেশন
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              নিবন্ধিত কর্মকর্তা-কর্মচারী: {staffList.length} জন | প্রতিষ্ঠান: {institution.nameBn}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1.5 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            কর্মকর্তা ও কর্মচারী নিয়োগ, প্রোফাইল ডাটাবেজ ও .DOCX জেনারেটর
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            অফিস সহকারী, হিসাবরক্ষক, ল্যাব এটেন্ডেন্ট, নিরাপত্তা ও প্রশাসনিক কর্মচারীদের পূর্ণাঙ্গ বায়োডাটা এবং মাইক্রোসফট ওয়ার্ড ফাইল তৈরি।
          </p>
        </div>

        {/* ট্যাব সুইচ বাটন */}
        <div className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
          <button
            onClick={() => {
              setActiveTab("recruitment");
              setIsEditing(false);
              setStaffFormData(initialStaffForm);
              setCustomDesignation("");
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === "recruitment"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-indigo-600"
            }`}
          >
            <UserPlus size={15} />
            <span>{isEditing ? "তথ্য সম্পাদন" : "নতুন কর্মী নিয়োগ"}</span>
          </button>
          <button
            onClick={() => setActiveTab("staff-list")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === "staff-list"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-indigo-600"
            }`}
          >
            <Users size={15} />
            <span>কর্মী ডাটাবেজ ({staffList.length})</span>
          </button>
        </div>
      </div>

      {/* মডিউল ১: নিয়োগ ফরম */}
      {activeTab === "recruitment" && (
        <div className="max-w-5xl mx-auto bg-white dark:bg-[#0F172A] p-6 sm:p-8 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex justify-between items-center">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="text-indigo-600 dark:text-indigo-400" />
                {isEditing ? `কর্মকর্তা-কর্মচারীর তথ্য সম্পাদন (ID: ${staffFormData.id})` : "নতুন কর্মকর্তা-কর্মচারী নিয়োগ ফরম"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                সকল ব্যক্তিগত, পেশাগত এবং কাস্টম তথ্যাবলী সতর্কতার সাথে পূরণ করুন
              </p>
            </div>
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setStaffFormData(initialStaffForm);
                  setCustomDesignation("");
                }}
                className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-3 py-1.5 rounded-lg hover:bg-rose-100"
              >
                বাতিল করুন
              </button>
            )}
          </div>

          <form onSubmit={handleSaveStaff} className="space-y-6">
            {/* ছবি, ধরণ ও পদবী */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 items-center">
              <div className="flex items-center gap-3 col-span-1 md:col-span-2">
                <div className="w-16 h-16 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden flex items-center justify-center bg-white dark:bg-slate-900 shrink-0 shadow-inner">
                  {staffFormData.photo ? (
                    <img src={staffFormData.photo} alt="Photo" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="text-slate-400" size={24} />
                  )}
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">পাসপোর্ট সাইজ ছবি</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="text-slate-600 dark:text-slate-300 text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-950 dark:file:text-indigo-300 hover:file:bg-indigo-100 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">ক্যাটাগরি / ধরণ <span className="text-rose-500">*</span></label>
                <select
                  value={staffFormData.employeeType}
                  onChange={(e) => setStaffFormData({ ...staffFormData, employeeType: e.target.value as "কর্মকর্তা" | "কর্মচারী" })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition"
                >
                  <option value="কর্মকর্তা">কর্মকর্তা (Officer)</option>
                  <option value="কর্মচারী">কর্মচারী (Staff)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  পদবী (Designation) <span className="text-rose-500">*</span>
                </label>
                <select
                  value={staffFormData.designation}
                  onChange={(e) => {
                    const val = e.target.value;
                    setStaffFormData({ ...staffFormData, designation: val });
                    if (val !== "অন্যান্য") {
                      setCustomDesignation("");
                    }
                  }}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition"
                >
                  <option value="" disabled>-- পদবী নির্বাচন করুন --</option>
                  {Object.entries(designationList).map(([groupTitle, roles]) => (
                    <optgroup key={groupTitle} label={groupTitle} className="bg-slate-100 dark:bg-slate-800 text-indigo-700 dark:text-indigo-400 font-bold">
                      {roles.map((role, idx) => (
                        <option key={idx} value={role} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium">
                          {role}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <option value="অন্যান্য" className="bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 font-bold">
                    -- অন্যান্য (নিজে লিখুন) --
                  </option>
                </select>

                {staffFormData.designation === "অন্যান্য" && (
                  <input
                    type="text"
                    required
                    placeholder="নির্দিষ্ট পদবীটি এখানে টাইপ করুন..."
                    value={customDesignation}
                    onChange={(e) => setCustomDesignation(e.target.value)}
                    className="w-full mt-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition animate-fadeIn"
                  />
                )}
              </div>
            </div>

            {/* শাখা / ডিপার্টমেন্ট, যোগদানের তারিখ ও মাসিক নির্ধারিত বেতন */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">শাখা / দপ্তর / সেকশন <span className="text-rose-500">*</span></label>
                <select
                  value={staffFormData.department}
                  onChange={(e) => setStaffFormData({ ...staffFormData, department: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition"
                >
                  <option>প্রশাসন ও হিসাব শাখা</option>
                  <option>রেজিস্ট্রার শাখা ও ভর্তি সেল</option>
                  <option>পরীক্ষা নিয়ন্ত্রণ সেল</option>
                  <option>কেন্দ্রীয় লাইব্রেরি</option>
                  <option>কম্পিউটার ও ল্যাব সাপোর্ট</option>
                  <option>নিরাপত্তা ও রক্ষণাবেক্ষণ সেল</option>
                  <option>পরিবহন ও ড্রাইভার শাখা</option>
                  <option>মেডিক্যাল ও ফার্স্ট এইড সেল</option>
                </select>
              </div>
              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">যোগদানের তারিখ</label>
                <input
                  type="date"
                  value={staffFormData.joiningDate}
                  onChange={(e) => setStaffFormData({ ...staffFormData, joiningDate: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold font-mono outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                />
              </div>
              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">মাসিক নির্ধারিত বেতন (৳)</label>
                <input
                  type="text"
                  placeholder="যেমন: 25000"
                  value={staffFormData.salary || ""}
                  onChange={(e) => setStaffFormData({ ...staffFormData, salary: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                />
              </div>
            </div>

            {/* ব্যক্তিগত তথ্যাবলী */}
            <div className="border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <ShieldCheck size={16} /> ব্যক্তিগত তথ্যাবলী
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">নাম (বাংলায়) <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="পুরো নাম বাংলায় লিখুন"
                    value={staffFormData.nameBn}
                    onChange={(e) => setStaffFormData({ ...staffFormData, nameBn: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">Name (English Block) <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="NAME IN CAPITAL LETTERS"
                    value={staffFormData.nameEn}
                    onChange={(e) => setStaffFormData({ ...staffFormData, nameEn: e.target.value.toUpperCase() })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold uppercase outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">পিতার নাম (বাংলায়) <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="পিতার নাম লিখুন"
                    value={staffFormData.fatherNameBn}
                    onChange={(e) => setStaffFormData({ ...staffFormData, fatherNameBn: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">মাতার নাম (বাংলায়) <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="মাতার নাম লিখুন"
                    value={staffFormData.motherNameBn}
                    onChange={(e) => setStaffFormData({ ...staffFormData, motherNameBn: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">মোবাইল নম্বর <span className="text-rose-500">*</span></label>
                  <input
                    type="tel"
                    required
                    placeholder="017xxxxxxxx"
                    value={staffFormData.phone}
                    onChange={(e) => setStaffFormData({ ...staffFormData, phone: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold font-mono outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">ইমেইল এড্রেস</label>
                  <input
                    type="email"
                    placeholder="staff@example.com"
                    value={staffFormData.email || ""}
                    onChange={(e) => setStaffFormData({ ...staffFormData, email: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">জাতীয় পরিচয়পত্র (NID) নম্বর <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="জাতীয় পরিচয়পত্র নম্বর"
                    value={staffFormData.nid}
                    onChange={(e) => setStaffFormData({ ...staffFormData, nid: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold font-mono outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">ধর্ম</label>
                  <select
                    value={staffFormData.religion}
                    onChange={(e) => setStaffFormData({ ...staffFormData, religion: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer transition"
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
                    value={staffFormData.nationality}
                    onChange={(e) => setStaffFormData({ ...staffFormData, nationality: e.target.value })}
                    className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>
              </div>

              {/* অভিজ্ঞতার বিবরণ */}
              <div>
                <label className="block text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">অভিজ্ঞতার বিবরণ (Experience Details)</label>
                <textarea
                  rows={2}
                  placeholder="পূর্ববর্তী চাকুরীর প্রতিষ্ঠান, পদবী, সময়কাল ও অভিজ্ঞতার বিবরণ..."
                  value={staffFormData.experience || ""}
                  onChange={(e) => setStaffFormData({ ...staffFormData, experience: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                />
              </div>
            </div>

            {/* ঠিকানার বিবরণ (ক্যাসকেডিং ড্রপডাউন: বিভাগ -> জেলা -> উপজেলা/থানা) */}
            <div className="border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <Building2 size={16} /> ঠিকানার বিবরণ
              </span>
              <div className="space-y-4">
                <CascadingAddressSelector
                  label="বর্তমান ঠিকানা (Present Address)"
                  value={staffFormData.presentAddress}
                  onChange={(val) => setStaffFormData({ ...staffFormData, presentAddress: val })}
                  required
                />

                <CascadingAddressSelector
                  label="স্থায়ী ঠিকানা (Permanent Address)"
                  value={staffFormData.permanentAddress}
                  onChange={(val) => setStaffFormData({ ...staffFormData, permanentAddress: val })}
                  isPermanent
                  onCopyFromPresent={copyPresentAddress}
                  copyButtonText="বর্তমান ঠিকানার অনুরূপ করুন"
                  required
                />
              </div>
            </div>

            {/* শিক্ষাগত যোগ্যতা */}
            <div className="border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <GraduationCap size={16} /> শিক্ষাগত যোগ্যতা ও সনদ
                </span>
                <button type="button" onClick={handleAddQualification} className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1.5 text-xs md:text-sm hover:underline">
                  <PlusCircle size={16} /> নতুন ডিগ্রি যোগ করুন
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                  <thead className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold">
                    <tr>
                      <th className="p-3">পরীক্ষা / ডিগ্রি</th>
                      <th className="p-3">স্কুল/কলেজ/বিশ্ববিদ্যালয়</th>
                      <th className="p-3">বোর্ড / বিশ্ববিদ্যালয়</th>
                      <th className="p-3">পাশের সন</th>
                      <th className="p-3">সিজিপিএ / বিভাগ</th>
                      <th className="p-3 text-center">মুছুন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {staffFormData.qualifications.map((q, idx) => (
                      <tr key={idx}>
                        <td className="p-2">
                          <input
                            type="text"
                            value={q.degree}
                            onChange={(e) => handleQualificationChange(idx, "degree", e.target.value)}
                            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2 px-3 rounded-lg text-sm font-semibold outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-100 transition"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            required
                            placeholder="প্রতিষ্ঠানের নাম"
                            value={q.institute}
                            onChange={(e) => handleQualificationChange(idx, "institute", e.target.value)}
                            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2 px-3 rounded-lg text-sm font-semibold outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-100 transition"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={q.boardOrUniversity}
                            onChange={(e) => handleQualificationChange(idx, "boardOrUniversity", e.target.value)}
                            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2 px-3 rounded-lg text-sm font-semibold outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-100 transition"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={q.passingYear}
                            onChange={(e) => handleQualificationChange(idx, "passingYear", e.target.value)}
                            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2 px-3 rounded-lg text-sm font-semibold font-mono outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-100 transition"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            placeholder="যেমন: 3.50"
                            value={q.result}
                            onChange={(e) => handleQualificationChange(idx, "result", e.target.value)}
                            className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2 px-3 rounded-lg text-sm font-semibold outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-100 transition"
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

            {/* ডায়নামিক অতিরিক্ত তথ্য সংগ্রহ (Custom Fields) */}
            <div className="border border-indigo-100 dark:border-indigo-900/40 bg-indigo-50/30 dark:bg-indigo-950/20 p-5 rounded-2xl space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <Layers size={16} /> এডমিন নির্ধারিত অতিরিক্ত তথ্য সংগ্রহ
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customFields.map((f, idx) => (
                  <div key={f.key} className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-200">{f.label}</label>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCustomField(f.key || idx);
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer active:scale-90"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder={`${f.label} লিখুন...`}
                      value={staffFormData.customValues[f.key] || ""}
                      onChange={(e) =>
                        setStaffFormData({
                          ...staffFormData,
                          customValues: { ...staffFormData.customValues, [f.key]: e.target.value }
                        })
                      }
                      className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2 px-3 rounded-lg text-sm font-semibold outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-100 transition"
                    />
                  </div>
                ))}
              </div>

              {/* অতিরিক্ত তথ্য ফিল্ড বাড়ানোর ইনপুট */}
              <div className="flex gap-2.5 pt-3 border-t border-indigo-100 dark:border-indigo-900/40">
                <input
                  type="text"
                  placeholder="নতুন তথ্যের নাম লিখুন (যেমন: বিকল্প যোগাযোগ, রেফারেন্স, ব্যাংক হিসাব)..."
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  className="border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-950 dark:text-white placeholder:text-slate-400 placeholder:font-normal py-2.5 px-3.5 rounded-xl flex-1 text-sm md:text-base font-semibold outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                />
                <button
                  type="button"
                  onClick={handleAddCustomField}
                  className="bg-indigo-700 hover:bg-indigo-800 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition shadow-xs"
                >
                  + ফিল্ডটি যুক্ত করুন
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSaveStaff(e);
              }}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl text-base transition shadow-sm hover:shadow-md cursor-pointer"
            >
              {isEditing ? "কর্মকর্তা-কর্মচারীর তথ্য আপডেট করুন" : "নিয়োগ নিশ্চিত করুন"}
            </button>
          </form>
        </div>
      )}

      {/* মডিউল ২: কর্মকর্তা-কর্মচারী তালিকা */}
      {activeTab === "staff-list" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white dark:bg-[#0F172A] p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">কর্মকর্তা-কর্মচারী ডাটাবেজ</h2>
              <p className="text-xs text-slate-400">সকলের বায়োডাটা দেখা, এডিট, ডিলিট এবং .DOCX এক্সপোর্ট</p>
            </div>
            <div className="flex items-center gap-2">
              {/* ধরণ ফিল্টার */}
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 rounded-lg outline-none"
              >
                <option value="all">সকল ক্যাটাগরি</option>
                <option value="কর্মকর্তা">কর্মকর্তা (Officers)</option>
                <option value="কর্মচারী">কর্মচারী (Staff)</option>
              </select>

              <button
                onClick={() => {
                  setStaffFormData(initialStaffForm);
                  setIsEditing(false);
                  setCustomDesignation("");
                  setActiveTab("recruitment");
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
              >
                <PlusCircle size={15} /> নতুন কর্মী নিয়োগ
              </button>
            </div>
          </div>

          {/* সার্চ বার */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="নাম, পদবি, মোবাইল বা এনআইডি দিয়ে কর্মী খুঁজুন..."
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:border-indigo-500 shadow-xs"
            />
          </div>

          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 uppercase font-bold text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="p-3">নাম ও আইডি</th>
                    <th className="p-3">ধরণ ও পদবী</th>
                    <th className="p-3">শাখা / বিভাগ</th>
                    <th className="p-3">মোবাইল</th>
                    <th className="p-3">এনআইডি</th>
                    <th className="p-3 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStaff.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400 text-xs">
                        কোন কর্মকর্তা-কর্মচারীর তথ্য পাওয়া যায়নি
                      </td>
                    </tr>
                  ) : (
                    filteredStaff.map((st) => (
                      <tr key={st.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-850">
                        <td className="p-3 flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden border border-slate-300 dark:border-slate-600 shrink-0">
                            {st.photo ? (
                              <img src={st.photo} className="w-full h-full object-cover" alt="" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-500">
                                <Briefcase size={16} />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-100">{st.nameBn}</p>
                            <span className="text-[10px] text-slate-400 font-mono">{st.id}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            st.employeeType === "কর্মকর্তা"
                              ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          }`}>
                            {st.employeeType}
                          </span>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium mt-0.5">{st.designation}</p>
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300">{st.department}</td>
                        <td className="p-3 font-mono text-slate-700 dark:text-slate-300">{st.phone}</td>
                        <td className="p-3 font-mono text-slate-700 dark:text-slate-300">{st.nid}</td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              title=".DOCX ফাইল ডাউনলোড"
                              onClick={() => exportStaffToDocx(st)}
                              className="p-1.5 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 hover:bg-blue-100 rounded transition"
                            >
                              <FileDown size={14} />
                            </button>
                            <button
                              title="সম্পাদন করুন"
                              onClick={() => {
                                const allPredefinedRoles = Object.values(designationList).flat();
                                const isPredefined = allPredefinedRoles.includes(st.designation);
                                if (isPredefined) {
                                  setStaffFormData(st);
                                  setCustomDesignation("");
                                } else {
                                  setStaffFormData({ ...st, designation: "অন্যান্য" });
                                  setCustomDesignation(st.designation);
                                }
                                setIsEditing(true);
                                setActiveTab("recruitment");
                              }}
                              className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded transition"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              title="মুছে ফেলুন"
                              onClick={() => handleDeleteEmployee(st.id)}
                              className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded transition"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ইন-অ্যাপ কর্মী ডিলিট নিশ্চিতকরণ মডেল (ক্যাপচার ১) */}
      {employeeToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  কর্মী প্রোফাইল অপসারণ নিশ্চিতকরণ
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  আপনি কি নিশ্চিতভাবে এই কর্মীর প্রোফাইল ডাটাবেজ থেকে মুছে ফেলতে চান?
                </p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs space-y-1.5">
              <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-500 dark:text-slate-400">কর্মীর নাম:</span>
                <span className="font-bold text-slate-900 dark:text-white">{employeeToDelete.name}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-500 dark:text-slate-400">কর্মী আইডি:</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{employeeToDelete.id}</span>
              </div>
              <p className="text-[11px] text-amber-600 dark:text-amber-400 pt-1 flex items-center gap-1 border-t border-slate-200 dark:border-slate-700">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                সতর্কতা: রেকর্ডটি মুছে ফেললে ডাটাবেজ ও তালিকা থেকে স্থায়ীভাবে বাদ পড়বে।
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEmployeeToDelete(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDeleteEmployee}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition"
              >
                <Trash2 size={13} />
                <span>হ্যাঁ, মুছে ফেলুন</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
