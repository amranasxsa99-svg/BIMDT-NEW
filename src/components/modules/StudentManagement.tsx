import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Download,
  Trash2,
  CheckCircle,
  UserPlus,
  ArrowUpDown,
  MoreVertical,
  X,
  FileText,
  CreditCard,
  AlertTriangle,
  Award,
  Calendar,
  Phone,
  Mail,
  MapPin,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Wallet,
  FileDown,
  Building2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { StudentAdmissionWizard } from './StudentAdmissionWizard';
import CompleteSchoolManagementApp from './CompleteSchoolManagementApp';
import AdvancedPrintManagementApp from './AdvancedPrintManagementApp';
import InstitutionPrintApp from './InstitutionPrintApp';
import ComprehensiveERPExpenseApp from './ComprehensiveERPExpenseApp';
import UniversalDocxSchoolApp from './UniversalDocxSchoolApp';
import InstitutionSettingsView from './InstitutionSettingsView';
import { formatCurrency } from '../../lib/utils';

export const StudentManagement: React.FC = () => {
  const {
    students,
    setStudents,
    selectedStudentForDrawer,
    setSelectedStudentForDrawer,
    addNewStudent,
    showToast,
    studentManagementTargetTab,
    setStudentManagementTargetTab,
    setCurrentView,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [bloodGroupFilter, setBloodGroupFilter] = useState('All');
  const [sortField, setSortField] = useState<keyof Student>('cgpa');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [drawerActiveTab, setDrawerActiveTab] = useState<'personal' | 'academic' | 'discipline' | 'fees' | 'docs'>('personal');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isNewStudentModalOpen, setIsNewStudentModalOpen] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [batchFilter, setBatchFilter] = useState('All');
  const [activeTabMode, setActiveTabMode] = useState<'app' | 'settings' | 'expense' | 'docx' | 'sis'>('app');
  const [printAppTab, setPrintAppTab] = useState<"students" | "fees" | "curriculum" | "accounts" | "settings">("students");

  React.useEffect(() => {
    if (studentManagementTargetTab === 'admission' || studentManagementTargetTab === 'admission_form') {
      setCurrentView('complete_admission');
      setStudentManagementTargetTab(null);
    } else if (studentManagementTargetTab === 'settings') {
      setActiveTabMode('settings');
      setStudentManagementTargetTab(null);
    }
  }, [studentManagementTargetTab, setStudentManagementTargetTab, setCurrentView]);

  // Filter & Sort Pipeline
  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        const matchesSearch =
          `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.enrollmentNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.guardian.name.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDept = departmentFilter === 'All' || s.department.includes(departmentFilter);
        const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
        const matchesBatch = batchFilter === 'All' || s.batch === batchFilter;
        const matchesBlood = bloodGroupFilter === 'All' || s.bloodGroup === bloodGroupFilter;

        return matchesSearch && matchesDept && matchesStatus && matchesBatch && matchesBlood;
      })
      .sort((a, b) => {
        const valA = a[sortField];
        const valB = b[sortField];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortOrder === 'asc' ? valA - valB : valB - valA;
        }
        return sortOrder === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
  }, [students, searchTerm, departmentFilter, statusFilter, batchFilter, bloodGroupFilter, sortField, sortOrder]);

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedStudentIds(paginatedStudents.map((s) => s.id));
    } else {
      setSelectedStudentIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSort = (field: keyof Student) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleBulkExport = (format: 'json' | 'csv' | 'pdf' = 'csv') => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredStudents, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `edusphere_students_${format}_export_${Date.now()}.${format === 'csv' ? 'csv' : 'json'}`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('এক্সপোর্ট সফল', `${filteredStudents.length} জন শিক্ষার্থীর রেকর্ড (${format.toUpperCase()}) এক্সপোর্ট করা হয়েছে।`, 'success');
  };

  const handleBulkDelete = () => {
    if (selectedStudentIds.length === 0) return;
    setStudents((prev) => prev.filter((s) => !selectedStudentIds.includes(s.id)));
    showToast('রেকর্ড মুছে ফেলা হয়েছে', `${selectedStudentIds.length} জন শিক্ষার্থীর ফাইল অপসারিত হয়েছে।`, 'info');
    setSelectedStudentIds([]);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top View Switcher Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-4 sm:p-5 rounded-2xl shadow-sm border border-indigo-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-indigo-200 font-semibold mb-1">
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">EduPortal AI</span>
            <span>•</span>
            <span>একাডেমিক শিক্ষার্থী ব্যবস্থাপনা</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">শিক্ষার্থী ব্যবস্থাপনা ও প্রশংসাপত্র পোর্টাল</h2>
          <p className="text-xs text-indigo-200/90 mt-1">
            অনলাইন ভর্তি ফরম, অতিরিক্ত সেমিস্টার ও ডাইনামিক ফি খাত কনফিগারেশন, রেজাল্ট কার্ড, প্রশংসাপত্র এবং মাসিক/বাৎসরিক আয় অডিট রিপোর্ট।
          </p>
        </div>

        {/* View Switcher Buttons */}
        <div className="flex flex-wrap items-center bg-slate-900/80 p-1.5 rounded-xl border border-indigo-500/30 self-start md:self-auto shrink-0 shadow-inner gap-1">
          <button
            onClick={() => {
              setActiveTabMode('app');
              setPrintAppTab('students');
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTabMode === 'app'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/50'
                : 'text-indigo-200 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-amber-300" />
            <span>শিক্ষার্থী ডাটাবেজ ও প্রশংসাপত্র</span>
          </button>
          <button
            onClick={() => setActiveTabMode('settings')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTabMode === 'settings'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/50'
                : 'text-indigo-200 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-cyan-300" />
            <span>প্রতিষ্ঠান সেটিংস (হেডার/লোগো)</span>
          </button>
          <button
            onClick={() => setCurrentView('complete_admission')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer text-emerald-300 hover:text-white hover:bg-slate-800/60 border border-emerald-500/30 bg-emerald-950/40"
            title="কেন্দ্রীভূত ভর্তি মডিউল খুলুন"
          >
            <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
            <span>নতুন ভর্তি ফরম ↗</span>
          </button>
        </div>
      </div>

      {activeTabMode === 'settings' ? (
        <InstitutionSettingsView />
      ) : activeTabMode === 'app' ? (
        <InstitutionPrintApp initialTab={printAppTab} />
      ) : activeTabMode === 'expense' ? (
        <ComprehensiveERPExpenseApp />
      ) : activeTabMode === 'docx' ? (
        <UniversalDocxSchoolApp />
      ) : (
        <>
          {/* Header Area */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-200">এডুস্ফেয়ার এসআইএস</span>
            <span>/</span>
            <span>একাডেমিক রেজিস্ট্রি</span>
            <span>/</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">শিক্ষার্থী ডিরেক্টরি</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            শিক্ষার্থী ব্যবস্থাপনা
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            মাল্টি-ফিল্টারিং, ফি নিরীক্ষা এবং পূর্ণাঙ্গ ৩৬০° প্রোফাইল সম্বলিত শিক্ষার্থী ডেটাবেজ।
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => handleBulkExport('csv')}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 rounded-md transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>সিএসভি এক্সপোর্ট</span>
            </button>
            <button
              onClick={() => handleBulkExport('pdf')}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 rounded-md transition flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>পিডিএফ</span>
            </button>
          </div>

          <button
            onClick={() => setCurrentView('complete_admission')}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-1.5 transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ নতুন শিক্ষার্থী ভর্তি</span>
          </button>
        </div>
      </div>

      {/* Filter Bar: Search Input + Filter Dropdowns (Batch, Department, Status) + Export */}
      <div className="p-4 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex-1 min-w-[240px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="শিক্ষার্থীর নাম, আইডি, ইমেইল অথবা অভিভাবকের নাম দিয়ে খুঁজুন..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Batch Filter */}
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
          >
            <option value="All">সকল ব্যাচ</option>
            <option value="2023-2027">ব্যাচ ২০২৩-২০২৭</option>
            <option value="2024-2028">ব্যাচ ২০২৪-২০২৮</option>
            <option value="2025-2029">ব্যাচ ২০২৫-২০২৯</option>
            <option value="2026-2030">ব্যাচ ২০২৬-২০৩০</option>
          </select>

          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
          >
            <option value="All">সকল বিভাগ</option>
            <option value="Computer Science">কম্পিউটার সায়েন্স (CSE)</option>
            <option value="Electronics">ইলেকট্রনিক্স (ECE)</option>
            <option value="Mechanical">মেকানিক্যাল (MECH)</option>
            <option value="Business">বিজনেস (MBA)</option>
            <option value="Biotechnology">বায়োটেকনোলজি</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
          >
            <option value="All">সকল অবস্থা</option>
            <option value="Active">নিয়মিত (Active)</option>
            <option value="Probation">প্রবেশন (Probation)</option>
            <option value="Alumni">প্রাক্তন (Alumni)</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions Floating Bar when items selected */}
      {selectedStudentIds.length > 0 && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl flex items-center justify-between animate-in fade-in">
          <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{selectedStudentIds.length} জন শিক্ষার্থী নির্বাচিত</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => showToast('নোটিশ পাঠানো হয়েছে', `${selectedStudentIds.length} জন শিক্ষার্থীকে নোটিশ প্রদান করা হয়েছে।`, 'info')}
              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition"
            >
              নোটিশ পাঠান
            </button>
            <button
              onClick={handleBulkDelete}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg transition flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>মুছে ফেলুন</span>
            </button>
          </div>
        </div>
      )}

      {/* Student Data Table */}
      <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3.5 w-10">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={
                      paginatedStudents.length > 0 &&
                      paginatedStudents.every((s) => selectedStudentIds.includes(s.id))
                    }
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                </th>
                <th className="px-4 py-3.5 cursor-pointer select-none" onClick={() => handleSort('enrollmentNo')}>
                  <div className="flex items-center gap-1">
                    <span>শিক্ষার্থী আইডি</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="px-4 py-3.5 cursor-pointer select-none" onClick={() => handleSort('firstName')}>
                  <div className="flex items-center gap-1">
                    <span>নাম ও ছবি</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="px-4 py-3.5">বিভাগ / ব্যাচ</th>
                <th className="px-4 py-3.5 cursor-pointer select-none" onClick={() => handleSort('attendancePercent')}>
                  <div className="flex items-center gap-1">
                    <span>উপস্থিতি %</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="px-4 py-3.5">ফি অবস্থা</th>
                <th className="px-4 py-3.5">অবস্থা</th>
                <th className="px-4 py-3.5 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedStudents.map((stu, idx) => {
                const isSelected = selectedStudentIds.includes(stu.id);
                // Dynamic mock fee status
                const feeStatuses = ['Paid', 'Paid', 'Pending Due', 'Partial'];
                const feeStatus = feeStatuses[idx % feeStatuses.length];

                return (
                  <tr
                    key={stu.id}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition cursor-pointer ${
                      isSelected ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''
                    }`}
                    onClick={() => setSelectedStudentForDrawer(stu)}
                  >
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelect(stu.id)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded border border-slate-200 dark:border-slate-700">
                        {stu.enrollmentNo}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={stu.avatarUrl}
                          alt={stu.firstName}
                          className="w-9 h-9 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                        />
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {stu.firstName} {stu.lastName}
                          </div>
                          <div className="text-[10px] text-slate-400">{stu.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{stu.department}</div>
                      <div className="text-[10px] text-slate-400">
                        {stu.batch} • {stu.semester}ম সেমিস্টার
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold ${
                            stu.attendancePercent >= 85
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : stu.attendancePercent >= 75
                              ? 'text-amber-600'
                              : 'text-rose-600'
                          }`}
                        >
                          {stu.attendancePercent}%
                        </span>
                        <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden hidden sm:block">
                          <div
                            className={`h-full ${
                              stu.attendancePercent >= 85
                                ? 'bg-emerald-500'
                                : stu.attendancePercent >= 75
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${stu.attendancePercent}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${
                          feeStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                            : feeStatus === 'Partial'
                            ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                            : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
                        }`}
                      >
                        {feeStatus === 'Paid' ? 'পরিশোধিত' : feeStatus === 'Partial' ? 'আংশিক' : 'বকেয়া'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          stu.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : stu.status === 'Probation'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {stu.status === 'Active' ? 'সক্রিয়' : stu.status === 'Probation' ? 'প্রবেশন' : 'প্রাক্তন'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedStudentForDrawer(stu)}
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 transition"
                        >
                          ৩৬০° প্রোফাইল
                        </button>
                        <button
                          onClick={() => setSelectedStudentForDrawer(stu)}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                          title="আরও দেখুন"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Area */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            মোট <span className="font-semibold text-slate-900 dark:text-white">{filteredStudents.length}</span> জনের মধ্যে{' '}
            <span className="font-semibold text-slate-900 dark:text-white">{(currentPage - 1) * itemsPerPage + 1}</span> থেকে{' '}
            <span className="font-semibold text-slate-900 dark:text-white">{Math.min(currentPage * itemsPerPage, filteredStudents.length)}</span> দেখানো হচ্ছে
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold flex items-center gap-1 transition"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>পূর্ববর্তী</span>
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold transition ${
                    currentPage === pageNum
                      ? 'bg-emerald-500 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
            </div>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold flex items-center gap-1 transition"
            >
              <span>পরবর্তী</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 360-Degree Sliding Side Profile Drawer */}
      {selectedStudentForDrawer && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-[#0F172A] h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-y-auto">
            <div>
              {/* Drawer Top Bar */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedStudentForDrawer.avatarUrl}
                    alt={selectedStudentForDrawer.firstName}
                    className="w-14 h-14 rounded-xl object-cover ring-2 ring-emerald-500/30"
                  />
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {selectedStudentForDrawer.firstName} {selectedStudentForDrawer.lastName}
                    </h2>
                    <div className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                      {selectedStudentForDrawer.enrollmentNo}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedStudentForDrawer(null)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Navigation Tabs */}
              <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-100 dark:border-slate-800 overflow-x-auto text-xs font-bold">
                {[
                  { id: 'personal', label: 'ব্যক্তিগত ও অভিভাবক' },
                  { id: 'academic', label: 'একাডেমিক ইতিহাস' },
                  { id: 'discipline', label: 'শৃঙ্খলা লগ' },
                  { id: 'fees', label: 'ফি লেজার' },
                  { id: 'docs', label: 'ডকুমেন্ট ভল্ট' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setDrawerActiveTab(tab.id as any)}
                    className={`pb-3 px-2 border-b-2 whitespace-nowrap transition ${
                      drawerActiveTab === tab.id
                        ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                        : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="p-6 space-y-4">
                {/* Tab 1: Personal & Guardian Info */}
                {drawerActiveTab === 'personal' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">শিক্ষার্থী প্রোফাইল</div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-slate-400">বিভাগ:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudentForDrawer.department}</p>
                        </div>
                        <div>
                          <span className="text-slate-400">ব্যাচ ও সেমিস্টার:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {selectedStudentForDrawer.batch} ({selectedStudentForDrawer.semester}ম সেমিস্টার)
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-400">অফিসিয়াল ইমেইল:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudentForDrawer.email}</p>
                        </div>
                        <div>
                          <span className="text-slate-400">ফোন নম্বর:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudentForDrawer.phone}</p>
                        </div>
                        <div>
                          <span className="text-slate-400">রক্তের গ্রুপ:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudentForDrawer.bloodGroup}</p>
                        </div>
                        <div>
                          <span className="text-slate-400">জন্ম তারিখ:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudentForDrawer.dob}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">অভিভাবক ও জরুরি যোগাযোগ</div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-slate-400">অভিভাবকের নাম:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {selectedStudentForDrawer.guardian.name} ({selectedStudentForDrawer.guardian.relation})
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-400">অভিভাবকের ফোন:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudentForDrawer.guardian.phone}</p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-400">স্থায়ী ঠিকানা:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudentForDrawer.guardian.address}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Academic History */}
                {drawerActiveTab === 'academic' && (
                  <div className="space-y-3">
                    {selectedStudentForDrawer.academicHistory.map((item, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                        <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                          <span>{item.exam}</span>
                          <span className="font-mono text-emerald-600 dark:text-emerald-400">{item.percentageOrGpa}</span>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {item.institution} • পাসের সাল: {item.year}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 3: Discipline Logs */}
                {drawerActiveTab === 'discipline' && (
                  <div className="space-y-3">
                    {selectedStudentForDrawer.disciplineLogs.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                        কোনো শৃঙ্খলাভঙ্গের রেকর্ড নেই — সম্পূর্ণ নিষ্কলঙ্ক রেকর্ড।
                      </div>
                    ) : (
                      selectedStudentForDrawer.disciplineLogs.map((log) => (
                        <div key={log.id} className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 space-y-1 text-xs">
                          <div className="flex justify-between font-bold text-rose-900 dark:text-rose-300">
                            <span>মাত্রা: {log.severity}</span>
                            <span className="font-mono text-[10px]">{log.date}</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300">{log.note}</p>
                          <div className="text-[10px] text-slate-400 pt-1">রিপোর্ট করেছেন: {log.reportedBy}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab 4: Fee Ledger */}
                {drawerActiveTab === 'fees' && (
                  <div className="space-y-3">
                    {selectedStudentForDrawer.feeHistory.map((fee) => (
                      <div key={fee.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{fee.title}</div>
                          <div className="font-mono text-[10px] text-slate-400">চালান: {fee.invoiceNo} • পরিশোধের সময়: {fee.dueDate}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-900 dark:text-white">{formatCurrency(fee.amount)}</div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              fee.status === 'Paid' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                          >
                            {fee.status === 'Paid' ? 'পরিশোধিত' : 'বকেয়া'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 5: Documents */}
                {drawerActiveTab === 'docs' && (
                  <div className="space-y-3">
                    {selectedStudentForDrawer.documents.map((doc, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-emerald-500" />
                          <div>
                            <div className="font-bold text-slate-800 dark:text-slate-200">{doc.name}</div>
                            <div className="text-[10px] text-slate-400">{doc.size} • আপলোড: {doc.uploadedDate}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
                          যাচাইকৃত
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                onClick={() => showToast('লগ যুক্ত হয়েছে', 'শৃঙ্খলা লগ সংরক্ষণ করা হয়েছে।', 'info')}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                ঘটনা রেকর্ড যুক্ত করুন
              </button>
              <button
                onClick={() => setSelectedStudentForDrawer(null)}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20"
              >
                প্রোফাইল বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Admission Wizard (4-Step UX Architecture) */}
      <StudentAdmissionWizard
        isOpen={isNewStudentModalOpen}
        onClose={() => setIsNewStudentModalOpen(false)}
        onSaveStudent={(newStu) => {
          setStudents((prev) => [newStu, ...prev]);
        }}
        showToast={showToast}
      />
        </>
      )}
    </div>
  );
};
