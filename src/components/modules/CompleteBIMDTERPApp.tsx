import React, { useState } from "react";
import {
  Users,
  Printer,
  CheckCircle2,
  Camera,
  X,
  Sliders,
  Wallet,
} from "lucide-react";
import ExpenseManagementModule from "./ExpenseManagementModule";

export default function CompleteBIMDTERPApp() {
  const [activeSubTab, setActiveSubTab] = useState("students");
  const [notification, setNotification] = useState("");

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // প্রতিষ্ঠানের অফিশিয়াল তথ্য
  const [institution, setInstitution] = useState(() => {
    try {
      const saved = localStorage.getItem("erp_institution_info");
      return saved
        ? JSON.parse(saved)
        : {
            nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
            nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
            address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ।",
            emailWebsite: "info.bimdt@gmail.com",
            logo: ""
          };
    } catch (e) {
      return {
        nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
        nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
        address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ।",
        emailWebsite: "info.bimdt@gmail.com",
        logo: ""
      };
    }
  });

  // শিক্ষার্থী তালিকা
  const [studentsList, setStudentsList] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("erp_students_list");
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: "STU-2026-1001",
              nameBn: "রাকিবুল হাসান",
              nameEn: "RAKIBUL HASAN",
              courseName: "ডিপ্লোমা ইন কম্পিউটার ইঞ্জিনিয়ারিং",
              batch: "১৬তম",
              session: "২০২৫-২০২৬",
              admissionDate: "2026-09-17",
              dob: "2006-05-14",
              fatherNameBn: "মো: রফিকুল ইসলাম",
              motherNameBn: "মোসা: রোকেয়া বেগম",
              studentPhone: "01711223344",
              guardianPhone: "01811556677",
              bloodGroup: "A+",
              religion: "ইসলাম",
              presentAddress: "শান্তিনগর, পল্টন, ঢাকা",
              permanentAddress: "কমলপুর, ভৈরব, কিশোরগঞ্জ",
              photo: ""
            }
          ];
    } catch (e) {
      return [];
    }
  });

  // মোডাল ও প্রিন্ট সেটিংস
  const [activeStudentModal, setActiveStudentModal] = useState<any | null>(null);
  const [modalSubTab, setModalSubTab] = useState<"profile" | "testimonial">("profile");
  const [printLayout, setPrintLayout] = useState({
    size: "A4",
    orientation: "portrait",
    margin: "15mm"
  });

  // =========================================================
  // নিরাপদ ও কম্প্রেসড ইমেজ আপলোডার (ক্র্যাশ প্রতিরোধক)
  // =========================================================
  const processAndCompressImage = (file: File, callback: (dataUrl: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 300; // সাইজ সীমাবদ্ধ রাখা হচ্ছে যেন মেমোরি ক্র্যাশ না করে
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          // অপ্টিমাইজড লাইটওয়েট ইমেজ ডাটা
          const optimizedDataUrl = canvas.toDataURL("image/jpeg", 0.8);
          callback(optimizedDataUrl);
        }
      };
      if (e.target?.result) {
        img.src = e.target.result as string;
      }
    };
    reader.readAsDataURL(file);
  };

  // প্রতিষ্ঠানের লোগো আপলোড
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    processAndCompressImage(file, (optimizedImg) => {
      const updatedInst = { ...institution, logo: optimizedImg };
      setInstitution(updatedInst);
      try {
        localStorage.setItem("erp_institution_info", JSON.stringify(updatedInst));
      } catch (err) {}
      showNotify("লোগো সফলভাবে যুক্ত হয়েছে!");
    });
  };

  // শিক্ষার্থীর ছবি আপলোড
  const handleStudentPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !activeStudentModal) return;

    processAndCompressImage(file, (optimizedImg) => {
      const updatedStudent = { ...activeStudentModal, photo: optimizedImg };
      setActiveStudentModal(updatedStudent);

      const updatedList = studentsList.map((stu) =>
        stu.id === activeStudentModal.id ? updatedStudent : stu
      );
      setStudentsList(updatedList);
      try {
        localStorage.setItem("erp_students_list", JSON.stringify(updatedList));
      } catch (err) {}
      showNotify("শিক্ষার্থীর ছবি সফলভাবে আপডেট হয়েছে!");
    });
  };

  // ইউনিভার্সাল নিরাপদ প্রিন্ট ড্রাইভার
  const executePrint = () => {
    const targetElement = document.getElementById("printable-student-card-area");
    if (!targetElement) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("ব্রাউজারের পপ-আপ ব্লক করা! পপ-আপ অ্যালাউ করুন।");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>শিক্ষার্থী প্রোফাইল - ${institution.nameBn}</title>
        <style>
          @page { size: ${printLayout.size} ${printLayout.orientation}; margin: ${printLayout.margin}; }
          body { font-family: Arial, sans-serif; margin: 0; padding: 10px; color: #111; }
          .no-print { display: none !important; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #777; padding: 6px 10px; font-size: 11pt; text-align: left; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 12px; }
        </style>
      </head>
      <body>
        ${targetElement.innerHTML}
        <script>
          window.onload = function() { setTimeout(function(){ window.print(); window.close(); }, 300); };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="flex h-screen bg-slate-100 text-slate-800 font-sans overflow-hidden">
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {/* সাইডবার মেনু */}
      <aside className="w-60 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-indigo-300">একাডেমিক ইআরপি</h2>
          <p className="text-[10px] text-slate-400">অফিসিয়াল লেটারহেড সিস্টেম</p>
        </div>

        <nav className="p-3 space-y-1 text-xs font-semibold flex-1">
          <button
            onClick={() => setActiveSubTab("students")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left cursor-pointer transition ${
              activeSubTab === "students"
                ? "bg-indigo-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Users size={16} /> <span>শিক্ষার্থী ডাটাবেজ</span>
          </button>

          <button
            onClick={() => setActiveSubTab("expenses")}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left cursor-pointer transition ${
              activeSubTab === "expenses"
                ? "bg-rose-600 text-white font-bold shadow"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Wallet size={16} /> <span>ব্যয় ভাউচার ও রসিদ</span>
          </button>
        </nav>
      </aside>

      {/* মূল কনটেন্ট এরিয়া */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <div className="p-6 flex-1 space-y-5">
          {activeSubTab === "students" && (
            <>
              <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                  <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <Users className="text-indigo-600" size={20} /> শিক্ষার্থী ডাটাবেজ ও প্রোফাইল
                  </h2>
                  <p className="text-[11px] text-slate-400">শিক্ষার্থীর তথ্য, লোগো এবং ছবি সরাসরি এন্ট্রি করুন</p>
                </div>
              </div>

              {/* শিক্ষার্থী তালিকা */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                  <thead className="bg-slate-50 border-b font-bold text-slate-600">
                    <tr>
                      <th className="p-3">আইডি ও নাম</th>
                      <th className="p-3">কোর্স ও ব্যাচ</th>
                      <th className="p-3">মোবাইল</th>
                      <th className="p-3 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentsList.map((stu) => (
                      <tr key={stu.id} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-indigo-700">
                          {stu.nameBn} <span className="font-normal text-slate-400">({stu.id})</span>
                        </td>
                        <td className="p-3">{stu.courseName} - {stu.batch}</td>
                        <td className="p-3 font-mono">{stu.studentPhone}</td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => {
                              setActiveStudentModal(stu);
                              setModalSubTab("profile");
                            }}
                            className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Printer size={14} /> ভর্তি ফরম ও প্রোফাইল
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeSubTab === "expenses" && (
            <ExpenseManagementModule />
          )}
        </div>
      </main>

      {/* =========================================================
          ভর্তি ফরম, প্রোফাইল ও ফটো আপলোড মোডাল
      ========================================================= */}
      {activeStudentModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full border border-slate-300 shadow-2xl p-6 space-y-4 my-auto">
            {/* শীর্ষ ট্যাব ও ক্লোজ বাটন */}
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setModalSubTab("profile")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    modalSubTab === "profile"
                      ? "bg-indigo-600 text-white shadow-md"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  ভর্তি ফরম ও প্রোফাইল
                </button>
                <button
                  onClick={() => setModalSubTab("testimonial")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    modalSubTab === "testimonial"
                      ? "bg-indigo-600 text-white shadow-md"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  প্রশংসাপত্র
                </button>
              </div>

              <button
                onClick={() => setActiveStudentModal(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* প্রিন্ট লেআউট কন্ট্রোল */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-700 flex items-center gap-1">
                  <Sliders size={14} /> প্রিন্ট লেআউট:
                </span>
                <select
                  value={printLayout.size}
                  onChange={(e) => setPrintLayout({ ...printLayout, size: e.target.value })}
                  className="border p-1.5 rounded-lg bg-white outline-none"
                >
                  <option value="A4">A4 (পেপার)</option>
                  <option value="legal">Legal (লিগ্যাল)</option>
                </select>
                <select
                  value={printLayout.orientation}
                  onChange={(e) => setPrintLayout({ ...printLayout, orientation: e.target.value })}
                  className="border p-1.5 rounded-lg bg-white outline-none"
                >
                  <option value="portrait">পোর্ট্রেট (Portrait)</option>
                  <option value="landscape">ল্যান্ডস্কেপ (Landscape)</option>
                </select>
              </div>

              <button
                onClick={executePrint}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-2 shadow cursor-pointer"
              >
                <Printer size={15} /> প্রিন্ট করুন
              </button>
            </div>

            {/* প্রিন্টযোগ্য কার্ড কনটেন্ট */}
            <div
              id="printable-student-card-area"
              className="bg-white p-8 rounded-2xl border border-slate-300 shadow-sm space-y-6"
            >
              {/* লেটারহেড ও প্রতিষ্ঠানের লোগো ইনপুট */}
              <div className="text-center space-y-1 pb-4 border-b-2 border-slate-900">
                <div className="flex items-center justify-center gap-3">
                  {/* লোগো আপলোড ফ্রেম */}
                  <label
                    className="relative w-14 h-14 rounded-xl border-2 border-dashed border-emerald-600 flex items-center justify-center cursor-pointer overflow-hidden bg-slate-50 hover:bg-emerald-50 transition shadow-sm group"
                    title="ক্লিক করে লোগো আপলোড করুন"
                  >
                    {institution.logo ? (
                      <img src={institution.logo} alt="Logo" className="w-full h-full object-contain p-1" />
                    ) : (
                      <div className="w-full h-full bg-emerald-700 flex items-center justify-center text-white font-bold text-2xl">
                        B
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition no-print">
                      <Camera size={16} />
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>

                  <div>
                    <h2 className="text-lg font-black text-slate-900 leading-tight">{institution.nameBn}</h2>
                    <p className="text-[11px] font-bold text-slate-700 tracking-wider font-sans">{institution.nameEn}</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600">{institution.address}</p>
                <p className="text-[10px] text-slate-500 font-mono">{institution.emailWebsite}</p>
              </div>

              {/* টাইটেল */}
              <div className="text-center">
                <span className="text-xs font-bold text-emerald-800 border-b-2 border-emerald-800 pb-0.5 uppercase tracking-wide">
                  {modalSubTab === "profile" ? "শিক্ষার্থী ভর্তি বিবরণী" : "প্রশংসাপত্র"}
                </span>
              </div>

              {/* শিক্ষার্থীর ছবি ও তথ্য */}
              {modalSubTab === "profile" && (
                <div className="space-y-6 text-xs">
                  <div className="flex justify-between items-start border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-4">
                      {/* স্টুডেন্ট ফটো আপলোড ফ্রেম */}
                      <label
                        className="relative w-24 h-28 border-2 border-dashed border-slate-400 rounded-xl bg-slate-100 overflow-hidden flex flex-col items-center justify-center cursor-pointer hover:border-indigo-600 transition shadow-inner group"
                        title="ক্লিক করে ছবি আপলোড করুন"
                      >
                        {activeStudentModal.photo ? (
                          <img
                            src={activeStudentModal.photo}
                            alt="Student"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-slate-400 space-y-1">
                            <Camera size={24} />
                            <span className="text-[9px] font-bold">ছবি দিন</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-indigo-950/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[10px] font-bold transition no-print">
                          <Camera size={16} />
                          <span>পরিবর্তন</span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleStudentPhotoUpload}
                          className="hidden"
                        />
                      </label>

                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-slate-900">{activeStudentModal.nameBn}</h3>
                        <p className="text-xs font-mono font-bold text-slate-600 uppercase">{activeStudentModal.nameEn}</p>
                        <p className="text-xs font-mono font-bold text-indigo-700">আইডি: {activeStudentModal.id}</p>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <p><strong>কোর্স:</strong> <span className="text-indigo-900 font-bold">{activeStudentModal.courseName}</span></p>
                      <p><strong>ব্যাচ:</strong> {activeStudentModal.batch} | <strong>সেশন:</strong> {activeStudentModal.session}</p>
                      <p><strong>ভর্তির তারিখ:</strong> {activeStudentModal.admissionDate}</p>
                    </div>
                  </div>

                  {/* অন্যান্য তথ্য */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/50">
                      <h4 className="font-bold text-indigo-900 border-b pb-1 text-xs">ব্যক্তিগত ও পারিবারিক তথ্য</h4>
                      <p><strong>জন্ম তারিখ:</strong> {activeStudentModal.dob}</p>
                      <p><strong>পিতার নাম:</strong> {activeStudentModal.fatherNameBn}</p>
                      <p><strong>মাতার নাম:</strong> {activeStudentModal.motherNameBn}</p>
                      <p><strong>মোবাইল নম্বর:</strong> {activeStudentModal.studentPhone}</p>
                      <p><strong>রক্তের গ্রুপ:</strong> {activeStudentModal.bloodGroup} | <strong>ধর্ম:</strong> {activeStudentModal.religion}</p>
                    </div>

                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/50">
                      <h4 className="font-bold text-indigo-900 border-b pb-1 text-xs">ঠিকানা ও অভিভাবক</h4>
                      <p><strong>বর্তমান ঠিকানা:</strong> {activeStudentModal.presentAddress}</p>
                      <p><strong>স্থায়ী ঠিকানা:</strong> {activeStudentModal.permanentAddress}</p>
                      <p><strong>অভিভাবকের মোবাইল:</strong> {activeStudentModal.guardianPhone}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
