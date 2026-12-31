import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  Users,
  Award,
  AlertCircle,
  ArrowRight,
  BookOpen,
  ClipboardList,
  Sparkles,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useApp } from '../../context/AppContext';

export const TeacherDashboard: React.FC = () => {
  const {
    currentUser,
    setCurrentView,
    attendanceRecords,
    markAttendance,
    showToast,
  } = useApp();

  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState<string | null>(null);

  const teacherScheduleToday = [
    {
      time: '০৯:০০ - ১০:০০ AM',
      courseCode: 'CS-401',
      courseName: 'ডিস্ট্রিবিউটেড সিস্টেমস ও ক্লাউড কম্পিউটিং',
      room: 'লেকচার হল ৩০২',
      section: '৬ষ্ঠ সেমিস্টার • সেকশন-এ',
      enrolled: 64,
      status: 'সম্পন্ন',
    },
    {
      time: '১০:১৫ - ১২:১৫ PM',
      courseCode: 'CS-401L',
      courseName: 'ক্লাউড সিস্টেমস হাই পারফরম্যান্স ল্যাব',
      room: 'ক্লাউড এইচপিসি ল্যাব ১',
      section: '৬ষ্ঠ সেমিস্টার • সেকশন-এ',
      enrolled: 32,
      status: 'চলমান',
    },
    {
      time: '০২:৩০ - ০৪:০০ PM',
      courseCode: 'CS-499',
      courseName: 'ক্যাপস্টোন প্রজেক্ট পর্যালোচনা ও পরামর্শ',
      room: 'কনফারেন্স স্যুট বি',
      section: 'সিনিয়র ব্যাচ',
      enrolled: 18,
      status: 'আসন্ন',
    },
  ];

  const gradeProgress = [
    { course: 'CS-401 (মিড-টার্ম পরীক্ষা)', submissions: 64, graded: 58, progress: 91 },
    { course: 'CS-401L (ল্যাব অ্যাসাইনমেন্ট ৪)', submissions: 32, graded: 32, progress: 100 },
    { course: 'CS-402 (নিউরাল নেটওয়ার্ক কুইজ)', submissions: 64, graded: 24, progress: 38 },
  ];

  const classPerformanceData = [
    { range: '৯০-১০০% (A+)', count: 24 },
    { range: '৮০-৮৯% (A)', count: 28 },
    { range: '৭০-৭৯% (B)', count: 9 },
    { range: '৬০-৬৯% (C)', count: 2 },
    { range: '<৬০% (ঝুঁকিপূর্ণ)', count: 1 },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Teacher Profile Banner */}
      <div className="rounded-xl bg-[#0F172A] text-white p-6 sm:p-7 border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.name}
            className="w-14 h-14 rounded-xl object-cover ring-2 ring-emerald-500/30"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                ফ্যাকাল্টি পোর্টাল
              </span>
              <span className="text-xs text-slate-300">কম্পিউটার সায়েন্স ও ইঞ্জিনিয়ারিং বিভাগ</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">স্বাগতম, {currentUser.name}</h1>
            <p className="text-xs text-slate-300">আজ আপনার ২টি লেকচার এবং ১টি প্রজেক্ট মেন্টরিং সেশন নির্ধারিত রয়েছে।</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setCurrentView('attendance')}
            className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition"
          >
            <ClipboardList className="w-4 h-4" />
            <span>উপস্থিতি গ্রহণ করুন</span>
          </button>
          <button
            onClick={() => setCurrentView('exams')}
            className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white font-medium text-xs rounded-lg border border-white/10 transition"
          >
            <span>গ্রেডবুক এন্ট্রি</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Today's Schedule & Attendance Marker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side: Daily Class Schedule */}
        <div className="lg:col-span-7 p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">আজকের ক্লাস রুটিন</h3>
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">মোট ৩টি সেশন</span>
          </div>

          <div className="space-y-2.5">
            {teacherScheduleToday.map((session, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {session.courseCode}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{session.courseName}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> {session.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {session.room}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" /> {session.enrolled} জন শিক্ষার্থী
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-bold rounded ${
                      session.status === 'সম্পন্ন'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : session.status === 'চলমান'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {session.status}
                  </span>
                  <button
                    onClick={() => setCurrentView('attendance')}
                    className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 transition"
                  >
                    রোল কল
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Quick Live Attendance Marker Widget */}
        <div className="lg:col-span-5 p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">লাইভ ক্লাস রোল কল</h3>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/40">
              CS-401 • সেকশন এ
            </span>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {attendanceRecords.slice(0, 5).map((rec) => (
              <div
                key={rec.studentId}
                className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{rec.studentName}</div>
                  <div className="font-mono text-[10px] text-slate-400">{rec.enrollmentNo}</div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => markAttendance(rec.studentId, 'Present', 'Manual')}
                    className={`px-2.5 py-0.5 text-xs font-bold rounded transition ${
                      rec.status === 'Present'
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-emerald-50'
                    }`}
                  >
                    উপ
                  </button>
                  <button
                    onClick={() => markAttendance(rec.studentId, 'Absent', 'Manual')}
                    className={`px-2.5 py-0.5 text-xs font-bold rounded transition ${
                      rec.status === 'Absent'
                        ? 'bg-[#EF4444] text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-rose-50'
                    }`}
                  >
                    অনু
                  </button>
                  <button
                    onClick={() => markAttendance(rec.studentId, 'Late', 'Manual')}
                    className={`px-2.5 py-0.5 text-xs font-bold rounded transition ${
                      rec.status === 'Late'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-amber-50'
                    }`}
                  >
                    বিলম্ব
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setCurrentView('attendance')}
            className="w-full py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 rounded-lg transition flex items-center justify-center gap-1.5 border border-emerald-200/60 dark:border-emerald-800/40"
          >
            <span>সম্পূর্ণ উপস্থিতি কনসোল খুলুন</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Grade Progress & Performance Distribution Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Grade Progress Tracker */}
        <div className="lg:col-span-6 p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">গ্রেড মূল্যায়ন ট্র্যাকার</h3>
            </div>
            <button
              onClick={() => setCurrentView('exams')}
              className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
            >
              মার্কশিট খুলুন
            </button>
          </div>

          <div className="space-y-4">
            {gradeProgress.map((gp, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <span>{gp.course}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {gp.graded}/{gp.submissions} মূল্যায়িত ({gp.progress}%)
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      gp.progress === 100 ? 'bg-emerald-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${gp.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grade Distribution Bar Chart */}
        <div className="lg:col-span-6 p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">ক্লাস পারফরম্যান্স অ্যানালিটিক্স</h3>
            <span className="text-xs text-slate-400 font-medium">CS-401 গ্রেড বিন্যাস</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classPerformanceData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                <XAxis dataKey="range" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="শিক্ষার্থী সংখ্যা" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
