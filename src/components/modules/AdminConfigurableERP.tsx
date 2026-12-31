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
  ShieldCheck,
  Building2,
  Lock,
  BookOpen,
  LogOut,
  Save,
  Plus,
  Trash2,
  FileDown,
  CheckCircle,
  KeyRound,
  GraduationCap,
  Eye,
  EyeOff,
  AlertTriangle
} from "lucide-react";
import {
  getAdminUsername,
  getAdminPassword,
  saveAdminCredentials,
  resetAdminCredentialsToDefault,
  ADMIN_SESSION_KEY,
  DEFAULT_ADMIN_USERNAME,
  DEFAULT_ADMIN_PASSWORD,
  ADMIN_CREDENTIALS_UPDATED_EVENT,
  ADMIN_PASSWORD_UPDATED_EVENT
} from "../../utils/adminCredentials";

interface SubjectItem {
  code: string;
  title: string;
  credit: number;
  type: string;
}

interface SemesterItem {
  semester: string;
  subjects: SubjectItem[];
}

interface CourseItem {
  id: string;
  name: string;
  code: string;
  duration: string;
  semesters: SemesterItem[];
}

interface InstitutionInfo {
  nameBn: string;
  nameEn: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  logo: string;
}

export default function AdminConfigurableERP() {
  // --- ১. অথেন্টিকেশন ও অ্যাডমিন স্টেট ---
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return (
        sessionStorage.getItem(ADMIN_SESSION_KEY) === "true" ||
        localStorage.getItem("erp_admin_auth") === "true"
      );
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<"institution" | "curriculum" | "security">("institution");

  // ডিফল্ট ক্রেডেনশিয়াল (একক উৎস adminCredentials.ts থেকে লোড ও সিঙ্ক হবে)
  const [adminAuth, setAdminAuth] = useState(() => ({
    username: getAdminUsername(),
    password: getAdminPassword()
  }));

  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginResetMessage, setLoginResetMessage] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [passwordChangeForm, setPasswordChangeForm] = useState(() => ({
    currentPassword: "",
    newUsername: getAdminUsername(),
    newPassword: "",
    confirmPassword: ""
  }));
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // --- ২. প্রতিষ্ঠানের তথ্য স্টেট (লোকাল স্টোরেজে স্থায়ী) ---
  const [institution, setInstitution] = useState<InstitutionInfo>(() => {
    const saved = localStorage.getItem("erp_institution_info");
    return saved
      ? JSON.parse(saved)
      : {
          nameBn: "ইনস্টিটিউট অব সাইন্স অ্যান্ড টেকনোলজি",
          nameEn: "INSTITUTE OF SCIENCE & TECHNOLOGY",
          address: "কলেজ রোড, ধানমন্ডি, ঢাকা-১২০৯",
          phone: "০১৭১১-২২৩৩৪৪",
          email: "info@ist.edu.bd",
          website: "www.ist.edu.bd",
          logo: ""
        };
  });

  // --- ৩. কোর্স ও কারিকুলাম স্টেট ---
  const [courses, setCourses] = useState<CourseItem[]>(() => {
    const saved = localStorage.getItem("erp_courses");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "CRS-1",
            name: "ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং",
            code: "DCE-101",
            duration: "৪ বছর",
            semesters: [
              {
                semester: "১ম সেমিস্টার",
                subjects: [
                  { code: "66611", title: "কম্পিউটার অ্যাপ্লিকেশন", credit: 3, type: "বাধ্যতামূলক" },
                  { code: "65911", title: "ম্যাথমেটিক্স-১", credit: 4, type: "বাধ্যতামূলক" }
                ]
              },
              {
                semester: "২য় সেমিস্টার",
                subjects: [
                  { code: "66621", title: "ডাটা স্ট্রাকচার", credit: 4, type: "বাধ্যতামূলক" }
                ]
              }
            ]
          }
        ];
  });

  // ফর্ম হ্যান্ডলার স্টেট
  const [selectedCourseIndex, setSelectedCourseIndex] = useState(0);
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newSemesterName, setNewSemesterName] = useState("");
  const [newSubject, setNewSubject] = useState<SubjectItem>({ code: "", title: "", credit: 3, type: "বাধ্যতামূলক" });
  const [selectedSemesterIndex, setSelectedSemesterIndex] = useState(0);

  const [notification, setNotification] = useState("");

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  // স্টেট পরিবর্তন হলে স্বয়ংক্রিয়ভাবে লোকাল স্টোরেজে সংরক্ষণ ও গ্লোবাল পাসওয়ার্ড সিঙ্ক
  useEffect(() => {
    localStorage.setItem("erp_admin_credentials", JSON.stringify(adminAuth));
  }, [adminAuth]);

  useEffect(() => {
    const handleCredsSync = () => {
      const latestUser = getAdminUsername();
      const latestPass = getAdminPassword();
      setAdminAuth((prev: { username: string; password: string }) =>
        prev.username === latestUser && prev.password === latestPass
          ? prev
          : { username: latestUser, password: latestPass }
      );
      setPasswordChangeForm((prev) => ({
        ...prev,
        newUsername: prev.newUsername || latestUser
      }));
    };
    window.addEventListener(ADMIN_CREDENTIALS_UPDATED_EVENT, handleCredsSync);
    window.addEventListener(ADMIN_PASSWORD_UPDATED_EVENT, handleCredsSync);
    window.addEventListener("storage", handleCredsSync);
    return () => {
      window.removeEventListener(ADMIN_CREDENTIALS_UPDATED_EVENT, handleCredsSync);
      window.removeEventListener(ADMIN_PASSWORD_UPDATED_EVENT, handleCredsSync);
      window.removeEventListener("storage", handleCredsSync);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("erp_institution_info", JSON.stringify(institution));
  }, [institution]);

  useEffect(() => {
    localStorage.setItem("erp_courses", JSON.stringify(courses));
  }, [courses]);

  // --- অথেন্টিকেশন লজিক ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginResetMessage("");
    const enteredUser = loginForm.username.trim();
    const enteredPass = loginForm.password.trim();
    const storedUser = getAdminUsername();
    const storedPass = getAdminPassword();
    const isUserValid = enteredUser.toLowerCase() === storedUser.toLowerCase();
    const isPassValid = enteredPass === storedPass;

    if (isUserValid && isPassValid) {
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
        localStorage.setItem("erp_admin_auth", "true");
      } catch {}
      setLoginForm({ username: "", password: "" });
      setLoginError("");
      setShowLoginPassword(false);
      showNotification("অ্যাডমিন লগইন সফল হয়েছে!");
    } else {
      setLoginError("ভুল ইউজারনেম অথবা পাসওয়ার্ড! সঠিক ইউজারনেম ও বর্তমান পাসওয়ার্ড দিন।");
    }
  };

  const handleResetLoginToDefault = () => {
    const defaults = resetAdminCredentialsToDefault();
    setAdminAuth(defaults);
    setPasswordChangeForm({
      currentPassword: "",
      newUsername: defaults.username,
      newPassword: "",
      confirmPassword: ""
    });
    setLoginForm({ username: DEFAULT_ADMIN_USERNAME, password: "" });
    setLoginError("");
    setLoginResetMessage("ইউজারনেম ও পাসওয়ার্ড ডিফল্ট (admin / admin123)-এ রিসেট করা হয়েছে! এখন লগইন করুন।");
    showNotification("ডিফল্ট ক্রেডেনশিয়াল (admin / admin123) পুনঃস্থাপন করা হয়েছে!");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      localStorage.removeItem("erp_admin_auth");
    } catch {}
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    const currentSaved = getAdminPassword();
    const enteredCurrent = passwordChangeForm.currentPassword.trim();
    const enteredUsername = passwordChangeForm.newUsername.trim();
    const enteredNew = passwordChangeForm.newPassword.trim();
    const enteredConfirm = passwordChangeForm.confirmPassword.trim();

    if (enteredCurrent !== currentSaved) {
      setPasswordError("বর্তমান পাসওয়ার্ডটি সঠিক নয়!");
      return;
    }
    if (enteredUsername.length < 3) {
      setPasswordError("নতুন অ্যাডমিন ইউজারনেম কমপক্ষে ৩ অক্ষরের হতে হবে!");
      return;
    }
    if (enteredNew.length < 4) {
      setPasswordError("নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে!");
      return;
    }
    if (enteredNew !== enteredConfirm) {
      setPasswordError("নতুন পাসওয়ার্ড ও নিশ্চিত পাসওয়ার্ড মিলছে না!");
      return;
    }

    const updated = saveAdminCredentials(enteredUsername, enteredNew);
    setAdminAuth(updated);
    setPasswordChangeForm({
      currentPassword: "",
      newUsername: updated.username,
      newPassword: "",
      confirmPassword: ""
    });
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setPasswordSuccess("অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড সফলভাবে আপডেট করা হয়েছে!");
    showNotification("অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড সফলভাবে আপডেট করা হয়েছে!");
    setTimeout(() => setPasswordSuccess(""), 5000);
  };

  const handleResetCredentialsInsideSecurity = () => {
    setPasswordError("");
    setPasswordSuccess("");
    const currentSaved = getAdminPassword();
    if (passwordChangeForm.currentPassword.trim() !== currentSaved) {
      setPasswordError('রিসেট করতে প্রথমে "বর্তমান পাসওয়ার্ড *" ঘরে আপনার বর্তমান পাসওয়ার্ড দিন!');
      return;
    }
    const defaults = resetAdminCredentialsToDefault();
    setAdminAuth(defaults);
    setPasswordChangeForm({
      currentPassword: "",
      newUsername: defaults.username,
      newPassword: "",
      confirmPassword: ""
    });
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setPasswordSuccess("ডিফল্ট ইউজারনেম ও পাসওয়ার্ড (admin / admin123) সফলভাবে রিসেট করা হয়েছে!");
    showNotification("ডিফল্ট ইউজারনেম ও পাসওয়ার্ড (admin / admin123) রিসেট করা হয়েছে!");
    setTimeout(() => setPasswordSuccess(""), 5000);
  };

  // --- লোগো আপলোড হ্যান্ডলার ---
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInstitution((prev) => ({ ...prev, logo: reader.result as string }));
        showNotification("প্রতিষ্ঠানের লোগো সফলভাবে আপডেট হয়েছে!");
      };
      reader.readAsDataURL(file);
    }
  };

  // --- কারিকুলাম ও কোর্স অপারেশন ---
  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    const newCourse: CourseItem = {
      id: `CRS-${Date.now().toString().slice(-4)}`,
      name: newCourseName.trim(),
      code: newCourseCode.trim() || "N/A",
      duration: "৪ বছর",
      semesters: [{ semester: "১ম সেমিস্টার", subjects: [] }]
    };
    setCourses([...courses, newCourse]);
    setNewCourseName("");
    setNewCourseCode("");
    showNotification("নতুন কোর্স সংযুক্ত হয়েছে!");
  };

  const handleDeleteCourse = (index: number) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই কোর্সটি ডিলিট করতে চান?")) {
      const updated = courses.filter((_, i) => i !== index);
      setCourses(updated);
      setSelectedCourseIndex(0);
      showNotification("কোর্সটি সফলভাবে মুছে ফেলা হয়েছে!");
    }
  };

  const handleAddSemester = () => {
    if (!newSemesterName.trim()) return;
    const updated = [...courses];
    if (!updated[selectedCourseIndex]) return;
    updated[selectedCourseIndex].semesters.push({
      semester: newSemesterName.trim(),
      subjects: []
    });
    setCourses(updated);
    setNewSemesterName("");
    showNotification("সেমিস্টার যুক্ত হয়েছে!");
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.code || !newSubject.title) return;
    const updated = [...courses];
    if (!updated[selectedCourseIndex] || !updated[selectedCourseIndex].semesters[selectedSemesterIndex]) return;
    updated[selectedCourseIndex].semesters[selectedSemesterIndex].subjects.push({
      ...newSubject,
      credit: Number(newSubject.credit)
    });
    setCourses(updated);
    setNewSubject({ code: "", title: "", credit: 3, type: "বাধ্যতামূলক" });
    showNotification("বিষয়/বই সফলভাবে তালিকায় যুক্ত হয়েছে!");
  };

  const handleDeleteSubject = (semIndex: number, subIndex: number) => {
    const updated = [...courses];
    if (!updated[selectedCourseIndex] || !updated[selectedCourseIndex].semesters[semIndex]) return;
    updated[selectedCourseIndex].semesters[semIndex].subjects = updated[
      selectedCourseIndex
    ].semesters[semIndex].subjects.filter((_, i) => i !== subIndex);
    setCourses(updated);
  };

  // --- জেনুইন .DOCX ডাউনলোড ইঞ্জিন ---
  const exportCurriculumToDocx = async () => {
    const currentCourse = courses[selectedCourseIndex];
    if (!currentCourse) return;

    const docxRows = [
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "সেমিস্টার", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "কোড", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "বিষয়ের নাম", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "ক্রেডিট", bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "ধরন", bold: true })] })] })
        ]
      })
    ];

    currentCourse.semesters.forEach((sem) => {
      sem.subjects.forEach((sub) => {
        docxRows.push(
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ text: sem.semester })] }),
              new TableCell({ children: [new Paragraph({ text: sub.code })] }),
              new TableCell({ children: [new Paragraph({ text: sub.title })] }),
              new TableCell({ children: [new Paragraph({ text: String(sub.credit) })] }),
              new TableCell({ children: [new Paragraph({ text: sub.type })] })
            ]
          })
        );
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
              children: [new TextRun({ text: institution.nameBn, bold: true, size: 32, font: "Nikosh" })]
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: institution.nameEn, bold: true, size: 20, font: "Calibri" })]
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: `${institution.address} | মোবাইল: ${institution.phone}`, size: 18, font: "Nikosh" })]
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 200, after: 200 },
              children: [new TextRun({ text: `কোর্স কারিকুলাম: ${currentCourse.name}`, bold: true, underline: {}, size: 24, font: "Nikosh" })]
            }),
            new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: docxRows })
          ]
        }
      ]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${currentCourse.name}_কারিকুলাম.docx`);
    showNotification("কারিকুলাম .DOCX ফাইলে ডাউনলোড হয়েছে!");
  };

  // --- লগইন পেজ (যদি অথেন্টিকেটেড না থাকে) ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] bg-slate-900 rounded-2xl flex justify-center items-center p-6 font-sans">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 border border-slate-700">
          <div className="text-center space-y-2 mb-6">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto">
              <ShieldCheck size={36} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">অ্যাডমিন সিকিউরিটি লগইন</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">সফটওয়্যার পরিচালনা ও তথ্য পরিবর্তনের জন্য লগইন করুন</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">অ্যাডমিন ইউজারনেম</label>
              <input
                type="text"
                required
                value={loginForm.username}
                onChange={(e) => {
                  setLoginForm({ ...loginForm, username: e.target.value });
                  if (loginError) setLoginError("");
                  if (loginResetMessage) setLoginResetMessage("");
                }}
                className="w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="যেমন: admin"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">পাসওয়ার্ড</label>
              <div className="relative">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  value={loginForm.password}
                  onChange={(e) => {
                    setLoginForm({ ...loginForm, password: e.target.value });
                    if (loginError) setLoginError("");
                    if (loginResetMessage) setLoginResetMessage("");
                  }}
                  className="w-full border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-2.5 pr-10 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="পাসওয়ার্ড লিখুন"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-1"
                  title={showLoginPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                >
                  {showLoginPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            {loginError && (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200 font-bold flex items-center gap-2">
                <AlertTriangle size={14} className="shrink-0" />
                <span>{loginError}</span>
              </div>
            )}
            {loginResetMessage && (
              <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 font-bold flex items-center gap-2">
                <CheckCircle size={14} className="shrink-0" />
                <span>{loginResetMessage}</span>
              </div>
            )}
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg text-sm transition cursor-pointer"
            >
              লগইন নিশ্চিত করুন
            </button>
          </form>
          <div className="mt-4 p-2.5 bg-slate-100 dark:bg-slate-700/50 rounded-lg text-center text-[11px] text-slate-600 dark:text-slate-300 space-y-1.5">
            <div>
              প্রাথমিক ইউজারনেম: <strong>admin</strong> | ডিফল্ট পাসওয়ার্ড: <strong>admin123</strong>
            </div>
            <button
              type="button"
              onClick={handleResetLoginToDefault}
              className="text-indigo-600 dark:text-indigo-300 hover:underline font-bold cursor-pointer"
            >
              ডিফল্ট পাসওয়ার্ডে রিসেট (Forgot?)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- অ্যাডমিন কন্ট্রোল প্যানেল ---
  return (
    <div className="bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-2xl overflow-hidden flex flex-col md:flex-row font-sans border border-slate-200 dark:border-slate-800 min-h-[750px] relative">
      {/* নোটিফিকেশন বার */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle size={16} /> {notification}
        </div>
      )}

      {/* সাইডবার */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-5 border-b border-slate-800">
          <h1 className="text-lg font-bold text-indigo-400">অ্যাডমিন কনসোল</h1>
          <p className="text-xs text-slate-400">সার্বজনীন প্রতিষ্ঠান সেটিংস</p>
        </div>
        <nav className="p-4 space-y-1.5 flex-1">
          {[
            { id: "institution" as const, label: "প্রতিষ্ঠান সেটিংস ও লোগো", icon: Building2 },
            { id: "curriculum" as const, label: "কোর্স ও কারিকুলাম কন্ট্রোল", icon: BookOpen },
            { id: "security" as const, label: "পাসওয়ার্ড ও নিরাপত্তা", icon: KeyRound }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === item.id ? "bg-indigo-600 text-white" : "hover:bg-slate-800 text-slate-300"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white p-2.5 rounded-lg text-xs font-bold transition cursor-pointer"
          >
            <LogOut size={15} /> লগআউট করুন
          </button>
        </div>
      </aside>

      {/* মূল কন্টেন্ট */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* ট্যাব ১: প্রতিষ্ঠানের তথ্য ও লোগো পরিবর্তন */}
        {activeTab === "institution" && (
          <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Building2 className="text-indigo-600 dark:text-indigo-400" /> প্রতিষ্ঠানের তথ্য একাধিকবার সম্পাদনা
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                এখানে যে তথ্য দেবেন তা সরাসরি সকল ফরম, ভাউচার, প্রশংসাপত্র ও প্রিন্ট হেডার ফাইলে কার্যকর হবে।
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="w-24 h-24 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden flex items-center justify-center bg-white dark:bg-slate-800 shrink-0">
                {institution.logo ? (
                  <img src={institution.logo} alt="Logo" className="w-full h-full object-contain p-1" />
                ) : (
                  <Building2 size={36} className="text-slate-400" />
                )}
              </div>
              <div className="space-y-1">
                <span className="block font-bold text-xs text-slate-700 dark:text-slate-300">প্রতিষ্ঠানের অফিশিয়াল লোগো</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">হেডার ও জলছাপের জন্য ডিভাইসের ছবি নির্বাচন করুন</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-950 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">প্রতিষ্ঠানের নাম (বাংলায়)</label>
                <input
                  type="text"
                  value={institution.nameBn}
                  onChange={(e) => setInstitution({ ...institution, nameBn: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Institution Name (English)</label>
                <input
                  type="text"
                  value={institution.nameEn}
                  onChange={(e) => setInstitution({ ...institution, nameEn: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ঠিকানা</label>
                <input
                  type="text"
                  value={institution.address}
                  onChange={(e) => setInstitution({ ...institution, address: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">মোবাইল / হেল্পলাইন নম্বর</label>
                <input
                  type="text"
                  value={institution.phone}
                  onChange={(e) => setInstitution({ ...institution, phone: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ইমেইল ঠিকানা</label>
                <input
                  type="email"
                  value={institution.email}
                  onChange={(e) => setInstitution({ ...institution, email: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ওয়েবসাইট লিংক</label>
                <input
                  type="text"
                  value={institution.website}
                  onChange={(e) => setInstitution({ ...institution, website: e.target.value })}
                  className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => showNotification("প্রতিষ্ঠানের তথ্য সফলভাবে সেভ হয়েছে!")}
              className="flex items-center justify-center gap-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-xs transition cursor-pointer"
            >
              <Save size={15} /> পরিবর্তনসমূহ সংরক্ষণ করুন
            </button>
          </div>
        )}

        {/* ট্যাব ২: কোর্স ও কারিকুলাম কন্ট্রোল */}
        {activeTab === "curriculum" && (
          <div className="space-y-6">
            {/* কোর্স ম্যানেজমেন্ট */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <GraduationCap className="text-indigo-600 dark:text-indigo-400" /> কোর্স ও টেকনোলজি ব্যবস্থাপনা
                  </h3>
                  <p className="text-[11px] text-slate-400">নতুন কোর্স বা বিভাগ যোগ করুন অথবা সিলেক্ট করে পরিচালনা করুন</p>
                </div>
                <button
                  type="button"
                  onClick={exportCurriculumToDocx}
                  className="flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition w-fit"
                >
                  <FileDown size={14} /> কারিকুলাম (.DOCX) ডাউনলোড
                </button>
              </div>

              {/* নতুন কোর্স যোগ করার ফর্ম */}
              <form onSubmit={handleAddCourse} className="flex flex-col sm:flex-row gap-2 text-xs">
                <input
                  type="text"
                  required
                  placeholder="কোর্সের নাম (যেমন: ডিপ্লোমা ইন সিভিল)"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  className="border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2 rounded-lg flex-1 outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  placeholder="কোর্স কোড (যেমন: DCE-102)"
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  className="border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2 rounded-lg w-full sm:w-48 font-mono outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition">
                  <Plus size={14} /> কোর্স যুক্ত করুন
                </button>
              </form>

              {/* কোর্স বাটনসমূহ */}
              <div className="flex flex-wrap gap-2 pt-2">
                {courses.map((crs, idx) => (
                  <div
                    key={crs.id}
                    onClick={() => {
                      setSelectedCourseIndex(idx);
                      setSelectedSemesterIndex(0);
                    }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer transition ${
                      selectedCourseIndex === idx
                        ? "bg-indigo-600 text-white border-indigo-600 font-bold"
                        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span>{crs.name}</span>
                    {courses.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCourse(idx);
                        }}
                        className="hover:text-red-300 p-0.5 cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* নির্বাচিত কোর্সের সেমিস্টার ও বিষয়াবলী */}
            {courses[selectedCourseIndex] && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* বিষয় যোগ করার বক্স */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
                    বিষয় / বই সংযুক্তি: {courses[selectedCourseIndex].name}
                  </h4>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">সেমিস্টার নির্বাচন করুন</label>
                      <select
                        value={selectedSemesterIndex}
                        onChange={(e) => setSelectedSemesterIndex(Number(e.target.value))}
                        className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2 rounded-lg"
                      >
                        {courses[selectedCourseIndex].semesters.map((sem, sIdx) => (
                          <option key={sIdx} value={sIdx}>{sem.semester}</option>
                        ))}
                      </select>
                    </div>

                    {/* অতিরিক্ত সেমিস্টার বাড়ানোর অপশন */}
                    <div className="flex gap-1">
                      <input
                        type="text"
                        placeholder="নতুন সেমিস্টার (যেমন: ৩য়)"
                        value={newSemesterName}
                        onChange={(e) => setNewSemesterName(e.target.value)}
                        className="border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-1.5 rounded-lg flex-1 text-xs outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddSemester}
                        className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition"
                      >
                        + সেমিস্টার
                      </button>
                    </div>

                    <form onSubmit={handleAddSubject} className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">বিষয় কোড (Code)</label>
                        <input
                          type="text"
                          required
                          placeholder="যেমন: 66611"
                          value={newSubject.code}
                          onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                          className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2 rounded-lg font-mono outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">বই বা বিষয়ের নাম</label>
                        <input
                          type="text"
                          required
                          placeholder="বিষয়ের নাম লিখুন"
                          value={newSubject.title}
                          onChange={(e) => setNewSubject({ ...newSubject, title: e.target.value })}
                          className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">ক্রেডিট</label>
                          <input
                            type="number"
                            min="1"
                            max="6"
                            value={newSubject.credit}
                            onChange={(e) => setNewSubject({ ...newSubject, credit: Number(e.target.value) })}
                            className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">ধরন</label>
                          <select
                            value={newSubject.type}
                            onChange={(e) => setNewSubject({ ...newSubject, type: e.target.value })}
                            className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2 rounded-lg"
                          >
                            <option value="বাধ্যতামূলক">বাধ্যতামূলক</option>
                            <option value="ঐচ্ছিক">ঐচ্ছিক</option>
                          </select>
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg transition cursor-pointer"
                      >
                        তালিকায় বিষয় যোগ করুন
                      </button>
                    </form>
                  </div>
                </div>

                {/* সেমিস্টারভিত্তিক অনুমোদিত বিষয়ের তালিকা */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
                    {courses[selectedCourseIndex].name} - সম্পূর্ণ কারিকুলাম রূপরেখা
                  </h4>

                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {courses[selectedCourseIndex].semesters.map((sem, sIdx) => (
                      <div key={sIdx} className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                        <div className="bg-slate-50 dark:bg-slate-800 px-3 py-2 font-bold text-slate-700 dark:text-slate-300 flex justify-between">
                          <span>{sem.semester}</span>
                          <span className="text-[11px] text-slate-400">মোট বিষয়: {sem.subjects.length} টি</span>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-400 text-[10px] uppercase font-semibold">
                              <tr>
                                <th className="p-2">কোড</th>
                                <th className="p-2">বিষয়ের নাম</th>
                                <th className="p-2">ক্রেডিট</th>
                                <th className="p-2">ধরন</th>
                                <th className="p-2 text-center">মুছুন</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                              {sem.subjects.length > 0 ? (
                                sem.subjects.map((sub, subIdx) => (
                                  <tr key={subIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                    <td className="p-2 font-mono font-bold text-indigo-600 dark:text-indigo-400">{sub.code}</td>
                                    <td className="p-2 text-slate-800 dark:text-slate-200">{sub.title}</td>
                                    <td className="p-2 text-slate-600 dark:text-slate-400">{sub.credit}</td>
                                    <td className="p-2 text-slate-600 dark:text-slate-400">{sub.type}</td>
                                    <td className="p-2 text-center">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteSubject(sIdx, subIdx)}
                                        className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td colSpan={5} className="p-3 text-center text-slate-400">
                                    এই সেমিস্টারে এখনো কোনো বিষয় যোগ করা হয়নি।
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ট্যাব ৩: পাসওয়ার্ড ও নিরাপত্তা সেটিংস */}
        {activeTab === "security" && (
          <div className="max-w-md mx-auto bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3 space-y-2">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Lock className="text-indigo-600 dark:text-indigo-400" /> অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড পরিবর্তন
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                অননুমোদিত প্রবেশ রোধে নিয়মিত ইউজারনেম ও পাসওয়ার্ড আপডেট করুন
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold text-indigo-800 dark:text-indigo-200">
                <span>বর্তমান ইউজারনেম:</span>
                <span className="font-mono text-indigo-950 dark:text-white">{adminAuth.username || DEFAULT_ADMIN_USERNAME}</span>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  বর্তমান পাসওয়ার্ড <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    required
                    value={passwordChangeForm.currentPassword}
                    onChange={(e) => {
                      setPasswordChangeForm({ ...passwordChangeForm, currentPassword: e.target.value });
                      if (passwordError) setPasswordError("");
                      if (passwordSuccess) setPasswordSuccess("");
                    }}
                    className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 pr-10 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="বর্তমান অ্যাডমিন পাসওয়ার্ড লিখুন"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-1"
                    title={showCurrentPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  >
                    {showCurrentPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  নতুন অ্যাডমিন ইউজারনেম
                </label>
                <input
                  type="text"
                  required
                  value={passwordChangeForm.newUsername}
                  onChange={(e) => {
                    setPasswordChangeForm({ ...passwordChangeForm, newUsername: e.target.value });
                    if (passwordError) setPasswordError("");
                    if (passwordSuccess) setPasswordSuccess("");
                  }}
                  className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  placeholder="কমপক্ষে ৩ অক্ষরের ইউজারনেম (যেমন: admin)"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">নতুন পাসওয়ার্ড</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={passwordChangeForm.newPassword}
                    onChange={(e) => {
                      setPasswordChangeForm({ ...passwordChangeForm, newPassword: e.target.value });
                      if (passwordError) setPasswordError("");
                      if (passwordSuccess) setPasswordSuccess("");
                    }}
                    className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 pr-10 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-1"
                    title={showNewPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  >
                    {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">নতুন পাসওয়ার্ড নিশ্চিত করুন</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={passwordChangeForm.confirmPassword}
                    onChange={(e) => {
                      setPasswordChangeForm({ ...passwordChangeForm, confirmPassword: e.target.value });
                      if (passwordError) setPasswordError("");
                      if (passwordSuccess) setPasswordSuccess("");
                    }}
                    className="w-full border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 pr-10 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="নতুন পাসওয়ার্ড পুনরায় লিখুন"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-1"
                    title={showConfirmPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  >
                    {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {passwordError && (
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200 font-bold flex items-center gap-2">
                  <AlertTriangle size={15} className="shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{passwordError}</span>
                </div>
              )}

              {passwordSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 font-bold flex items-center gap-2">
                  <CheckCircle size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-black text-white font-bold py-3 rounded-xl transition cursor-pointer"
              >
                তথ্য আপডেট করুন
              </button>

              <button
                type="button"
                onClick={handleResetCredentialsInsideSecurity}
                className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 transition cursor-pointer text-[11px]"
              >
                ডিফল্ট ইউজারনেম ও পাসওয়ার্ডে রিসেট (admin / admin123)
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
