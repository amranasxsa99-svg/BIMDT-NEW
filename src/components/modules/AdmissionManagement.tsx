import React, { useState } from 'react';
import {
  UserCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Calendar,
  Phone,
  Mail,
  Award,
  Sparkles,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdmissionApplication } from '../../types';

export const AdmissionManagement: React.FC = () => {
  const { admissionApplications, updateAdmissionStatus, showToast, setCurrentView } = useApp();
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // একক প্রবেশদ্বার: "নতুন ভর্তি ফরম" এ নিয়ে যাবে
  const handleOpenNewAdmissionForm = () => {
    setCurrentView('complete_admission');
    showToast('ভর্তি ফর্ম খোলা হয়েছে', 'কেন্দ্রীয় ভর্তি ফরম মডিউলে নিয়ে যাওয়া হচ্ছে।', 'info');
  };

  const pipelineStages: AdmissionApplication['status'][] = [
    'Applied',
    'Document Verified',
    'Interview Scheduled',
    'Offered',
    'Enrolled',
  ];

  const stageTranslations: Record<string, string> = {
    'Applied': 'আবেদন জমা',
    'Document Verified': 'ডকুমেন্ট যাচাইকৃত',
    'Interview Scheduled': 'মৌখিক পরীক্ষা নির্ধারিত',
    'Offered': 'অফার লেটার প্রেরিত',
    'Enrolled': 'ভর্তি সম্পন্ন',
    'All': 'সকল আবেদন'
  };

  const filteredApps = admissionApplications.filter((app) => {
    const matchStatus = selectedStatus === 'All' || app.status === selectedStatus;
    const matchSearch =
      app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.targetDepartment.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              ভর্তি ও আবেদন পাইপলাইন
            </span>
            <span className="text-xs text-slate-400">শিক্ষাবর্ষ ২০২৬-২০২৭</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            শিক্ষার্থী ভর্তি আবেদন ও ডকুমেন্ট যাচাইকরণ
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            প্রাথমিক আবেদন জমা থেকে শুরু করে ক্যাম্পাস এনরোলমেন্ট পর্যন্ত সকল ধাপ পর্যবেক্ষণ করুন।
          </p>
        </div>

        {/* কাঙ্ক্ষিত সবুজ বাটন যা শিক্ষার্থী ভর্তি ফর্ম ওপেন করবে */}
        <button
          onClick={handleOpenNewAdmissionForm}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer active:scale-95"
        >
          <Plus size={15} /> নতুন আবেদন ফর্ম
        </button>
      </div>

      {/* Stage Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {pipelineStages.map((stage) => {
          const count = admissionApplications.filter((a) => a.status === stage).length;
          return (
            <div
              key={stage}
              onClick={() => setSelectedStatus(stage === selectedStatus ? 'All' : stage)}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                selectedStatus === stage
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 shadow-xs'
                  : 'bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
              }`}
            >
              <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
                {stageTranslations[stage] || stage}
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{count}</div>
            </div>
          );
        })}
      </div>

      {/* Filter and Candidate Grid */}
      <div className="p-4 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="আবেদনকারী বা কাঙ্ক্ষিত বিভাগ দিয়ে অনুসন্ধান করুন..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none focus:border-emerald-500"
          />
        </div>
        <div className="text-xs font-semibold text-slate-500">
          মোট আবেদনকারী: {filteredApps.length} জন
        </div>
      </div>

      {/* Applications Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredApps.map((app) => (
          <div
            key={app.id}
            className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{app.applicantName}</h3>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{app.targetDepartment}</p>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  app.status === 'Offered' || app.status === 'Enrolled'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-500/20'
                    : app.status === 'Interview Scheduled'
                    ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-500/20'
                    : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-700'
                }`}
              >
                {stageTranslations[app.status] || app.status}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1.5 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">যোগ্যতানির্ধারক স্কোর:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{app.qualifyingExamScore}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">আবেদনের তারিখ:</span>
                <span className="text-slate-600 dark:text-slate-300">{app.appliedDate}</span>
              </div>
              {app.interviewDate && (
                <div className="flex items-center justify-between text-purple-600 dark:text-purple-400 font-semibold">
                  <span>ইন্টারভিউয়ের তারিখ:</span>
                  <span>{app.interviewDate}</span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 italic">"{app.notes}"</p>

            {/* Action Bar */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> {app.phone}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {app.status === 'Applied' && (
                  <button
                    onClick={() => updateAdmissionStatus(app.id, 'Document Verified')}
                    className="px-3 py-1.5 bg-emerald-500 text-white text-xs font-semibold rounded-lg hover:bg-emerald-600 transition"
                  >
                    ডকুমেন্ট যাচাই
                  </button>
                )}
                {app.status === 'Document Verified' && (
                  <button
                    onClick={() => updateAdmissionStatus(app.id, 'Interview Scheduled')}
                    className="px-3 py-1.5 bg-purple-600 text-white text-xs font-semibold rounded-lg hover:bg-purple-500 transition"
                  >
                    ইন্টারভিউ নির্ধারণ
                  </button>
                )}
                {app.status === 'Interview Scheduled' && (
                  <button
                    onClick={() => updateAdmissionStatus(app.id, 'Offered')}
                    className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-500 transition"
                  >
                    অফার লেটার প্রদান
                  </button>
                )}
                {app.status === 'Offered' && (
                  <button
                    onClick={() => updateAdmissionStatus(app.id, 'Enrolled')}
                    className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-500 transition"
                  >
                    ভর্তি সম্পন্ন করুন
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
