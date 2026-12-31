import React, { useState } from 'react';
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  Clock,
  QrCode,
  Radio,
  Users,
  Search,
  Filter,
  Check,
  X,
  FileText,
  Sparkles,
  Download,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceRecord } from '../../types';

export const AttendanceSystem: React.FC = () => {
  const {
    attendanceRecords,
    markAttendance,
    leaveRequests,
    updateLeaveStatus,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'daily' | 'rfid' | 'leaves'>('daily');
  const [rfidCardInput, setRfidCardInput] = useState('');
  const [rfidSuccessMessage, setRfidSuccessMessage] = useState<string | null>(null);

  const presentCount = attendanceRecords.filter((r) => r.status === 'Present').length;
  const absentCount = attendanceRecords.filter((r) => r.status === 'Absent').length;
  const lateCount = attendanceRecords.filter((r) => r.status === 'Late').length;
  const attendanceRate = Math.round((presentCount / (attendanceRecords.length || 1)) * 100);

  const handleSimulateRfidTap = (stuId: string, stuName: string) => {
    markAttendance(stuId, 'Present', 'RFID');
    setRfidSuccessMessage(`যাচাইকৃত: ${stuName} স্মার্ট RFID গেটের মাধ্যমে উপস্থিত হিসেবে গণ্য হয়েছে।`);
    setTimeout(() => setRfidSuccessMessage(null), 3000);
  };

  const handleCustomRfidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfidCardInput) return;
    const found = attendanceRecords.find(
      (r) => r.enrollmentNo.toLowerCase() === rfidCardInput.toLowerCase() || r.studentId === rfidCardInput
    );
    if (found) {
      markAttendance(found.studentId, 'Present', 'RFID');
      setRfidSuccessMessage(`RFID স্ক্যান সম্পন্ন: ${found.studentName}-এর উপস্থিতি সংরক্ষিত।`);
      setRfidCardInput('');
    } else {
      showToast('কার্ড পাওয়া যায়নি', 'প্রদত্ত RFID কার্ড নম্বর কোনো শিক্ষার্থীর সাথে মেলেনি।', 'error');
    }
  };

  const statusTranslations: Record<string, string> = {
    'Present': 'উপস্থিত',
    'Absent': 'অনুপস্থিত',
    'Late': 'বিলম্বে',
    'Approved': 'অনুমোদিত',
    'Rejected': 'প্রত্যাখ্যাত',
    'Pending': 'অপেক্ষমান'
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              উপস্থিতি ও ছুটি ব্যবস্থাপনা
            </span>
            <span className="text-xs text-slate-400">তারিখ: ২৯ আগস্ট, ২০২৬</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            বায়োমেট্রিক, RFID ও বিষয়ভিত্তিক উপস্থিতি সিস্টেম
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            রিয়েল-টাইম গেট লগিং, রোল কল ট্র্যাকার এবং শিক্ষক-শিক্ষার্থীদের ছুটি অনুমোদন ওয়ার্কফ্লো।
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('daily')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'daily'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            রোল কল ট্র্যাকার
          </button>
          <button
            onClick={() => setActiveTab('rfid')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'rfid'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            RFID / QR গেট
          </button>
          <button
            onClick={() => setActiveTab('leaves')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'leaves'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            ছুটি অনুমোদন ({leaveRequests.filter((l) => l.status === 'Pending').length})
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs text-slate-400 font-semibold">আজকের উপস্থিতির হার</div>
          <div className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{attendanceRate}%</div>
          <div className="text-[10px] text-slate-400 mt-0.5">{attendanceRecords.length} জনের মধ্যে {presentCount} জন উপস্থিত</div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs text-slate-400 font-semibold">মোট উপস্থিত</div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">{presentCount}</div>
          <div className="text-[10px] text-emerald-500 font-medium mt-0.5">ক্যাম্পাসে যাচাইকৃত</div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs text-slate-400 font-semibold">অনুপস্থিত শিক্ষার্থী</div>
          <div className="text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400 mt-1">{absentCount}</div>
          <div className="text-[10px] text-rose-400 font-medium mt-0.5">অভিভাবককে SMS প্রেরিত</div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs text-slate-400 font-semibold">বিলম্বে আগমন</div>
          <div className="text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">{lateCount}</div>
          <div className="text-[10px] text-amber-500 font-medium mt-0.5">সকাল ০৯:১৫-এর পরে</div>
        </div>
      </div>

      {/* Tab 1: Daily Roll Call Marker */}
      {activeTab === 'daily' && (
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">চলমান ক্লাসরুম রোল কল</h3>
              <p className="text-xs text-slate-400">বিভাগ: কম্পিউটার সায়েন্স • CS-401 লেকচার হল ৩০২</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  attendanceRecords.forEach((r) => markAttendance(r.studentId, 'Present', 'Manual'));
                  showToast('সকলকে উপস্থিত করা হয়েছে', 'সকল শিক্ষার্থীর রেকর্ড উপস্থিত হিসেবে সংরক্ষিত।', 'success');
                }}
                className="px-3 py-1.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold text-xs rounded-lg border border-emerald-200 dark:border-emerald-800 transition"
              >
                একসাথে সবাইকে উপস্থিত করুন
              </button>
              <button
                onClick={() => showToast('উপস্থিতি এক্সপোর্ট', 'দৈনিক রোল কল রিপোর্ট ডাউনলোড করা হয়েছে।', 'info')}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-lg border border-slate-200 dark:border-slate-700 transition flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>রিপোর্ট ডাউনলোড</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">রোল নম্বর</th>
                  <th className="px-5 py-3.5">শিক্ষার্থীর নাম</th>
                  <th className="px-5 py-3.5">পদ্ধতি</th>
                  <th className="px-5 py-3.5">লগ সময়</th>
                  <th className="px-5 py-3.5">বর্তমান অবস্থা</th>
                  <th className="px-5 py-3.5 text-right">দ্রুত উপস্থিতি নির্ধারণ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {attendanceRecords.map((rec) => (
                  <tr key={rec.studentId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-900 dark:text-white">
                      {rec.enrollmentNo}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                      {rec.studentName}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {rec.method}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-500">{rec.time}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          rec.status === 'Present'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-500/20'
                            : rec.status === 'Absent'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-500/20'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-500/20'
                        }`}
                      >
                        {statusTranslations[rec.status] || rec.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => markAttendance(rec.studentId, 'Present', 'Manual')}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                            rec.status === 'Present'
                              ? 'bg-emerald-500 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-emerald-100 dark:hover:bg-emerald-950'
                          }`}
                        >
                          উপস্থিত
                        </button>
                        <button
                          onClick={() => markAttendance(rec.studentId, 'Absent', 'Manual')}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                            rec.status === 'Absent'
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-rose-100 dark:hover:bg-rose-950'
                          }`}
                        >
                          অনুপস্থিত
                        </button>
                        <button
                          onClick={() => markAttendance(rec.studentId, 'Late', 'Manual')}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                            rec.status === 'Late'
                              ? 'bg-amber-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-amber-100 dark:hover:bg-amber-950'
                          }`}
                        >
                          বিলম্বে
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: RFID Gate Simulator */}
      {activeTab === 'rfid' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
                <Radio className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">ক্যাম্পাস RFID স্মার্ট টার্নস্টাইল গেট</h3>
                <p className="text-xs text-slate-400">গেট এ - কেন্দ্রীয় লাইব্রেরি ও একাডেমিক ভবন</p>
              </div>
            </div>

            <form onSubmit={handleCustomRfidSubmit} className="space-y-3">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                RFID কার্ড স্ক্যান বা এনরোলমেন্ট নং লিখুন:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={rfidCardInput}
                  onChange={(e) => setRfidCardInput(e.target.value)}
                  placeholder="উদাঃ 2026-CSE-101"
                  className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono font-bold outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20"
                >
                  পাঞ্চ করুন
                </button>
              </div>
            </form>

            {rfidSuccessMessage && (
              <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-500" />
                <span>{rfidSuccessMessage}</span>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-400">দ্রুত RFID পাঞ্চ সিমুলেশন:</div>
              <div className="grid grid-cols-2 gap-2">
                {attendanceRecords.map((r) => (
                  <button
                    key={r.studentId}
                    onClick={() => handleSimulateRfidTap(r.studentId, r.studentName)}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-left hover:border-emerald-500 transition text-xs"
                  >
                    <div className="font-bold text-slate-800 dark:text-slate-200">{r.studentName}</div>
                    <div className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">{r.enrollmentNo}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <QrCode className="w-5 h-5 text-emerald-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">ডায়নামিক ডিজিটাল QR পাস স্ক্যানার</h3>
              </div>
              <p className="text-xs text-slate-400">
                শিক্ষার্থীরা তাদের মোবাইল অ্যাপ থেকে এনক্রিপ্ট করা ডায়নামিক কিউআর কোড প্রদর্শন করে সংস্পর্শহীন প্রবেশাধিকার নিতে পারে।
              </p>
            </div>

            <div className="flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
              <QrCode className="w-28 h-28 text-slate-800 dark:text-slate-200" />
              <span className="text-[10px] font-mono font-bold text-slate-400 mt-2">
                বৈধ • এনক্রিপ্টেড কোড (প্রতি ৩০ সেকেন্ডে পরিবর্তনশীল)
              </span>
            </div>

            <button
              onClick={() => showToast('QR পাস যাচাইকৃত', 'শিক্ষার্থীর কিউআর পাস সফলভাবে স্ক্যান করা হয়েছে।', 'success')}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20"
            >
              ক্যামেরা QR স্ক্যান সিমুলেশন
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Leave Requests & Approvals */}
      {activeTab === 'leaves' && (
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">ছুটির আবেদন ও অনুমোদন পোর্টাল</h3>
              <p className="text-xs text-slate-400">শিক্ষক ও শিক্ষার্থীদের মেডিকেল, ব্যক্তিগত ও প্রাতিষ্ঠানিক ছুটি</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leaveRequests.map((leave) => (
              <div
                key={leave.id}
                className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{leave.applicantName}</h4>
                    <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{leave.role} • {leave.type}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      leave.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-500/20'
                        : leave.status === 'Rejected'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-500/20'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-500/20'
                    }`}
                  >
                    {statusTranslations[leave.status] || leave.status}
                  </span>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400">
                  ছুটির মেয়াদ: <span className="font-bold text-slate-700 dark:text-slate-300">{leave.startDate} থেকে {leave.endDate}</span> ({leave.days} দিন)
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-[#0F172A] p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                  "{leave.reason}"
                </p>

                {leave.status === 'Pending' && (
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <button
                      onClick={() => updateLeaveStatus(leave.id, 'Rejected')}
                      className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 text-xs font-semibold rounded-lg border border-rose-200 dark:border-rose-800 transition"
                    >
                      প্রত্যাখ্যান
                    </button>
                    <button
                      onClick={() => updateLeaveStatus(leave.id, 'Approved')}
                      className="px-4 py-1.5 bg-emerald-500 text-white hover:bg-emerald-600 text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20 transition"
                    >
                      ছুটি অনুমোদন করুন
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
