import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Mail,
  Phone,
  Award,
  BookOpen,
  Calendar,
  Sparkles,
  CheckCircle2,
  UserPlus,
  FileText,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FACULTY_STAFF } from '../../data/mockData';
import TeacherRecruitmentERP from './TeacherRecruitmentERP';
import StaffRecruitmentERP from './StaffRecruitmentERP';
import IdManagementModule from './IdManagementModule';
import LeaveDisciplineModule from './LeaveDisciplineModule';
import { ModuleTrashButton } from '../common/ModuleTrashButton';
import { ModuleRecycleBinModal } from '../common/ModuleRecycleBinModal';
import { TrashRecord } from '../../utils/recycleBinStorage';

export const HRFacultyManagement: React.FC = () => {
  const { showToast, setTeachersList, setStaffList } = useApp();
  const [activeTab, setActiveTab] = useState<'teacher_recruitment' | 'staff_recruitment' | 'id_mgmt' | 'leave_mgmt' | 'directory'>('teacher_recruitment');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  const handleRestoreHR = (record: TrashRecord) => {
    try {
      const item = record.originalData;
      if (item && item.id) {
        const isStaff =
          record.category?.includes('কর্মচারী') ||
          record.category?.includes('কর্মকর্তা') ||
          String(item.id).toUpperCase().startsWith('EMP') ||
          String(item.id).toUpperCase().startsWith('STF');
        if (isStaff) {
          setStaffList((prev: any[]) => [item, ...(prev || []).filter((x: any) => x.id !== item.id)]);
        } else {
          setTeachersList((prev: any[]) => [item, ...(prev || []).filter((x: any) => x.id !== item.id)]);
        }
        window.dispatchEvent(new CustomEvent("teacher_registered"));
        showToast("রিস্টোর সফল", `"${record.title}" সফলভাবে অনুষদ ডাটাবেজে সক্রিয় হয়েছে।`, "success");
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const filteredFaculty = FACULTY_STAFF.filter((f) => {
    const matchDept = selectedDept === 'All' || f.department.includes(selectedDept);
    const matchSearch =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchDept && matchSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Tab Bar */}
      <div className="bg-white dark:bg-[#0F172A] p-2 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('teacher_recruitment')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'teacher_recruitment'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>শিক্ষক নিয়োগ ও .DOCX ডাটাবেজ</span>
          </button>
          <button
            onClick={() => setActiveTab('staff_recruitment')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'staff_recruitment'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <UserPlus className="w-4 h-4 text-emerald-400" />
            <span>কর্মকর্তা-কর্মচারী নিয়োগ ও .DOCX ডাটাবেজ</span>
          </button>
          <button
            onClick={() => setActiveTab('id_mgmt')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'id_mgmt'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-indigo-400" />
            <span>আইডি ম্যানেজমেন্ট ও সংযুক্তি</span>
          </button>
          <button
            onClick={() => setActiveTab('leave_mgmt')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'leave_mgmt'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4 text-rose-400" />
            <span>ছুটি ও শৃঙ্খলাভঙ্গ ব্যবস্থাপনা</span>
          </button>
          <button
            onClick={() => setActiveTab('directory')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'directory'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>অনুষদ ও কর্মকর্তা ডিরেক্টরি ({FACULTY_STAFF.length})</span>
          </button>
        </div>

        {/* Dedicated Folder button: [📁 ট্র্যাশ ফোল্ডার (রিস্টোর বিন)] (Capture 27_4) */}
        <ModuleTrashButton
          moduleKey="hr"
          onClick={() => setIsTrashOpen(true)}
        />
      </div>

      {activeTab === 'teacher_recruitment' && <TeacherRecruitmentERP />}
      {activeTab === 'staff_recruitment' && <StaffRecruitmentERP />}
      {activeTab === 'id_mgmt' && <IdManagementModule />}
      {activeTab === 'leave_mgmt' && <LeaveDisciplineModule />}
      {activeTab === 'directory' && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  মানবসম্পদ ও অনুষদ ডিন দপ্তর
                </span>
                <span className="text-xs text-slate-400">মোট শিক্ষক-কর্মী: {FACULTY_STAFF.length} জন</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                শিক্ষক ও কর্মী ডিরেক্টরি, প্রোফাইল ও পারফরম্যান্স রিভিউ
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                শিক্ষাগত যোগ্যতা, গবেষণা প্রকাশনা, বিভাগীয় বণ্টন এবং শিক্ষক মূল্যায়ন রেকর্ড।
              </p>
            </div>

            <button
              onClick={() => setActiveTab('teacher_recruitment')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-sm shadow-indigo-500/20 flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন শিক্ষক নিয়োগ করুন</span>
            </button>
          </div>

          {/* Search and Filters */}
          <div className="p-4 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex-1 max-w-md relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="নাম, পদবি বা বিশেষত্ব অনুযায়ী শিক্ষক খুঁজুন..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
            >
              <option value="All">সকল বিভাগ</option>
              <option value="Computer Science">কম্পিউটার সায়েন্স</option>
              <option value="Electronics">ইলেকট্রনিক্স</option>
              <option value="Mechanical">মেকানিক্যাল</option>
              <option value="Business">বিজনেস</option>
            </select>
          </div>

          {/* Faculty Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFaculty.map((fac) => (
              <div
                key={fac.id}
                className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 font-bold text-lg flex items-center justify-center border border-emerald-500/20">
                    {fac.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">{fac.name}</h3>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{fac.designation}</p>
                    <div className="text-[10px] text-slate-400">{fac.department}</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50">
                  <div className="flex justify-between">
                    <span className="text-slate-400">শিক্ষাগত যোগ্যতা:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate">{fac.qualification}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">অভিজ্ঞতা:</span>
                    <span>{fac.experienceYears} বছরের শিক্ষকতা</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">রেটিং:</span>
                    <span className="font-mono font-bold text-emerald-500">★ {fac.rating} / ৫.০</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1 text-[11px] truncate">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" /> {fac.email}
                  </span>
                  <button
                    onClick={() => showToast('প্রোফাইল ওপেন', `${fac.name} এর মূল্যায়ন রেকর্ড পর্যালোচনা করা হচ্ছে`, 'info')}
                    className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex-shrink-0 ml-2"
                  >
                    মূল্যায়ন লগ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ইউনিভার্সাল ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল (Capture 27_4) */}
      <ModuleRecycleBinModal
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        moduleKey="hr"
        moduleTitle="শিক্ষক ও কর্মকর্তা তালিকা"
        onRestore={handleRestoreHR}
      />
    </div>
  );
};

