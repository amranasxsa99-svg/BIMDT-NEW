import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  GraduationCap,
  DollarSign,
  ClipboardCheck,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  Bell,
  ArrowRight,
  Sparkles,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  CreditCard,
  UserPlus,
  BookOpen,
  Send,
  BarChart3,
  LineChart as LineChartIcon,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { ENROLLMENT_TRENDS, DAILY_ATTENDANCE_STREAM } from '../../data/mockData';
import { formatCurrency } from '../../lib/utils';
import {
  computeDashboardLiveMetrics,
  DASHBOARD_SYNC_EVENTS,
  DashboardLiveMetrics,
} from '../../utils/dashboardLiveMetrics';

export const SuperAdminDashboard: React.FC = () => {
  const {
    students,
    facultyStaff,
    invoices,
    notices,
    auditLogs,
    setCurrentView,
    setIsQuickActionOpen,
    setSelectedStudentForDrawer,
    showToast,
  } = useApp();

  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const [liveMetrics, setLiveMetrics] = useState<DashboardLiveMetrics>(() =>
    computeDashboardLiveMetrics()
  );

  const refreshLiveMetrics = useCallback(() => {
    setLiveMetrics(computeDashboardLiveMetrics());
  }, []);

  useEffect(() => {
    refreshLiveMetrics();
    DASHBOARD_SYNC_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, refreshLiveMetrics);
    });
    return () => {
      DASHBOARD_SYNC_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, refreshLiveMetrics);
      });
    };
  }, [refreshLiveMetrics]);

  // Live Database Auto-Sync KPI calculations
  const totalStudentsCount = liveMetrics.activeStudentsCount;
  const activeFacultyCount = liveMetrics.activeStaffCount;
  const monthlyFeeCollectionPct = Number(liveMetrics.monthlyCollectionRate.toFixed(1));
  const todayAttendanceRate = Number(liveMetrics.todayAttendanceRate.toFixed(1));

  const kpis = [
    {
      title: 'মোট শিক্ষার্থী',
      value: totalStudentsCount.toLocaleString(),
      change:
        totalStudentsCount > 0
          ? `সক্রিয় ভর্তি শিক্ষার্থী: ${totalStudentsCount.toLocaleString()} জন`
          : 'কোনো সক্রিয় ভর্তি শিক্ষার্থী নেই',
      isPositive: totalStudentsCount > 0,
      progress: liveMetrics.studentProgressPct,
      icon: GraduationCap,
      color: 'bg-blue-500',
      action: () => setCurrentView('students'),
    },
    {
      title: 'সক্রিয় শিক্ষক ও কর্মকর্তা',
      value: `${activeFacultyCount} জন`,
      change:
        activeFacultyCount > 0
          ? `শিক্ষক: ${liveMetrics.activeTeachersCount} | কর্মকর্তা: ${liveMetrics.activeEmployeesCount}`
          : 'কোনো সক্রিয় শিক্ষক বা কর্মকর্তা নেই',
      isPositive: activeFacultyCount > 0,
      progress: liveMetrics.staffProgressPct,
      icon: Users,
      color: 'bg-purple-500',
      action: () => setCurrentView('hr'),
    },
    {
      title: 'মাসিক ফি আদায় হার',
      value: `${monthlyFeeCollectionPct.toFixed(1)}%`,
      change: `চলতি মাসে আদায়: ৳${Math.round(liveMetrics.collectedThisMonth).toLocaleString()}`,
      isPositive: liveMetrics.collectedThisMonth > 0,
      progress: liveMetrics.monthlyCollectionRate,
      icon: DollarSign,
      color: 'bg-emerald-500',
      action: () => setCurrentView('finance'),
    },
    {
      title: 'আজকের উপস্থিতির হার',
      value: `${todayAttendanceRate.toFixed(1)}%`,
      change: liveMetrics.hasAttendanceToday
        ? `উপস্থিত: ${liveMetrics.attendancePresentToday} / ${liveMetrics.attendanceTotalMarkedToday} জন`
        : 'আজকের হাজিরা এন্ট্রি হয়নি',
      isPositive: liveMetrics.hasAttendanceToday,
      progress: liveMetrics.todayAttendanceRate,
      icon: ClipboardCheck,
      color: 'bg-amber-500',
      action: () => setCurrentView('attendance'),
    },
  ];

  // Fee collection vs outstanding data
  const feeComparisonData = [
    { month: 'জানু', collected: 280000, outstanding: 45000 },
    { month: 'ফেব্রু', collected: 310000, outstanding: 38000 },
    { month: 'মার্চ', collected: 295000, outstanding: 42000 },
    { month: 'এপ্রিল', collected: 340000, outstanding: 29000 },
    { month: 'মে', collected: 325000, outstanding: 31000 },
    { month: 'জুন', collected: 360000, outstanding: 22000 },
  ];

  // Upcoming Exams & Event Timeline
  const upcomingEvents = [
    {
      id: 'ev-1',
      title: 'মিড-টার্ম সেমিস্টার পরীক্ষা ২০২৬',
      date: '১৫ সেপ্টেম্বর, ২০২৬',
      time: '০৯:০০ AM - ০১:০০ PM',
      type: 'পরীক্ষা',
      department: 'সকল ইঞ্জিনিয়ারিং ব্যাচ',
      status: 'নির্ধারিত',
    },
    {
      id: 'ev-2',
      title: 'বার্ষিক টেক ইনোভেশন সিম্পোজিয়াম',
      date: '২২ সেপ্টেম্বর, ২০২৬',
      time: '১০:০০ AM - ০৪:৩০ PM',
      type: 'ইভেন্ট',
      department: 'মূল অডিটোরিয়াম',
      status: 'নিবন্ধন চলছে',
    },
    {
      id: 'ev-3',
      title: 'অভিভাবক ও শিক্ষক একাডেমিক পর্যালোচনা সভা',
      date: '০৫ অক্টোবর, ২০২৬',
      time: '০২:০০ PM - ০৫:৩০ PM',
      type: 'সভা',
      department: 'ক্যাম্পাস কনফারেন্স হল',
      status: 'নিশ্চিতকৃত',
    },
    {
      id: 'ev-4',
      title: 'কম্পিউটার সায়েন্স হ্যাকাথন ও প্রদর্শনী',
      date: '১৮ অক্টোবর, ২০২৬',
      time: '০৮:৩০ AM - ০৮:০০ PM',
      type: 'প্রতিযোগিতা',
      department: 'টেক ব্লক ল্যাব ৪',
      status: 'পরিকল্পনাধীন',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-200">এডুস্পিয়ার</span>
            <span>/</span>
            <span>ড্যাশবোর্ড</span>
            <span>/</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">অ্যাডমিন ওভারভিউ</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            অ্যাডমিন মাস্টার ড্যাশবোর্ড
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            রিয়েল-টাইম টেলিমেট্রি, শিক্ষার্থী পরিসংখ্যান ও আর্থিক ব্যবস্থাপনা ড্যাশবোর্ড
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsQuickActionOpen(true)}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-semibold text-xs rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>দ্রুত অ্যাকশন</span>
          </button>
          <button
            onClick={() => setCurrentView('design_system')}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-lg border border-slate-200 dark:border-slate-700 transition"
          >
            ডিজাইন সিস্টেম
          </button>
        </div>
      </div>

      {/* Row 1: KPI Metrics Cards (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              onClick={kpi.action}
              className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-150 cursor-pointer group shadow-xs hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  {kpi.title}
                </div>
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:bg-emerald-500 group-hover:text-white transition">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                {kpi.value}
              </div>
              <div
                className={`flex items-center text-xs font-semibold mt-2 ${
                  kpi.isPositive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <ArrowUpRight className="w-4 h-4 mr-0.5 shrink-0" />
                <span>{kpi.change}</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-4 overflow-hidden">
                <div
                  className={`h-full ${kpi.color} rounded-full transition-all duration-300`}
                  style={{ width: `${Math.max(0, Math.min(100, kpi.progress))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Main Visual Data (8 Columns Left / 4 Columns Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (8 Columns): Attendance Trends Chart */}
        <div className="lg:col-span-8 p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">উপস্থিতি ও ভর্তি ট্রেন্ড বিশ্লেষণ</h3>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  লাইভ ফিড
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                বিভাগভিত্তিক শিক্ষার্থী ভর্তির হার ও বিগত বছরের তুলনামূলক চিত্র
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setChartType('line')}
                  className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition ${
                    chartType === 'line'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                  title="Line Graph View"
                >
                  <LineChartIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">লাইন</span>
                </button>
                <button
                  onClick={() => setChartType('bar')}
                  className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition ${
                    chartType === 'bar'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                  title="Bar Graph View"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">বার</span>
                </button>
              </div>

              <button
                onClick={() => setCurrentView('attendance')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 ml-2"
              >
                <span>সম্পূর্ণ লগ</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <AreaChart data={ENROLLMENT_TRENDS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCse" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorEce" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorMba" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                  <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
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
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Area type="monotone" dataKey="cse" name="কম্পিউটার সায়েন্স" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCse)" />
                  <Area type="monotone" dataKey="ece" name="ইলেকট্রনিক্স ও কমিউনিকেশন" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorEce)" />
                  <Area type="monotone" dataKey="mba" name="বিজনেস ও ম্যানেজমেন্ট" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorMba)" />
                </AreaChart>
              ) : (
                <BarChart data={DAILY_ATTENDANCE_STREAM} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} domain={[80, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="present" name="উপস্থিতির হার (%)" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right (4 Columns): Quick Action Shortcuts & Recent Announcements */}
        <div className="lg:col-span-4 space-y-6 flex flex-col justify-between">
          {/* Quick Action Shortcuts */}
          <div className="p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">দ্রুত অ্যাকশন শর্টকাট</h3>
              <span className="text-[10px] font-bold text-slate-400">১-ক্লিক</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setCurrentView('students')}
                className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200 dark:border-slate-700 text-left transition group"
              >
                <UserPlus className="w-5 h-5 text-emerald-500 mb-2 group-hover:scale-110 transition" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">শিক্ষার্থী যোগ</div>
                <div className="text-[10px] text-slate-400">নতুন ভর্তি এন্ট্রি</div>
              </button>

              <button
                onClick={() => setCurrentView('finance')}
                className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200 dark:border-slate-700 text-left transition group"
              >
                <CreditCard className="w-5 h-5 text-blue-500 mb-2 group-hover:scale-110 transition" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">ইনভয়েস তৈরি</div>
                <div className="text-[10px] text-slate-400">টিউশন ও ফি বিলিং</div>
              </button>

              <button
                onClick={() => setCurrentView('attendance')}
                className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-amber-50 dark:hover:bg-amber-950/40 border border-slate-200 dark:border-slate-700 text-left transition group"
              >
                <ClipboardCheck className="w-5 h-5 text-amber-500 mb-2 group-hover:scale-110 transition" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">উপস্থিতি নিন</div>
                <div className="text-[10px] text-slate-400">আরএফআইডি / কিউআর</div>
              </button>

              <button
                onClick={() => setCurrentView('communication')}
                className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-purple-50 dark:hover:bg-purple-950/40 border border-slate-200 dark:border-slate-700 text-left transition group"
              >
                <Send className="w-5 h-5 text-purple-500 mb-2 group-hover:scale-110 transition" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">নোটিশ পোস্ট</div>
                <div className="text-[10px] text-slate-400">ক্যাম্পাস সার্কুলার</div>
              </button>
            </div>
          </div>

          {/* Recent Campus Announcements */}
          <div className="p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex-1">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">সাম্প্রতিক নোটিশসমূহ</h3>
              </div>
              <button
                onClick={() => setCurrentView('communication')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                সবগুলো দেখুন
              </button>
            </div>

            <div className="space-y-3">
              {notices.slice(0, 2).map((notice) => (
                <div
                  key={notice.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                      {notice.category}
                    </span>
                    <span className="text-[10px] text-slate-400">{new Date(notice.publishedAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">{notice.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">{notice.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Secondary Widgets (6 Columns Left / 6 Columns Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (6 Columns): Fee Collection vs Outstanding Dues Chart */}
        <div className="lg:col-span-6 p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">ফি আদায় বনাম বকেয়া ফি</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                মাসিক আদায়কৃত রাজস্ব বনাম অবশিষ্ট বকেয়া ইনভয়েস
              </p>
            </div>
            <button
              onClick={() => setCurrentView('finance')}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>লেজার</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feeComparisonData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `৳${val / 1000}k`} />
                <Tooltip
                  formatter={(val: number) => [`৳${val.toLocaleString()}`, '']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="collected" name="আদায়কৃত ফি (৳)" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outstanding" name="বকেয়া ফি (৳)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right (6 Columns): Upcoming Exams & Event Timeline */}
        <div className="lg:col-span-6 p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">আসন্ন পরীক্ষা ও ইভেন্ট সময়সূচী</h3>
            </div>
            <button
              onClick={() => setCurrentView('exams')}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>পরীক্ষার রুটিন</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3.5">
            {upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-start justify-between p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        ev.type === 'পরীক্ষা'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          : ev.type === 'ইভেন্ট'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                      }`}
                    >
                      {ev.type}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{ev.title}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {ev.time}
                    </span>
                    <span>•</span>
                    <span>{ev.department}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{ev.date}</div>
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {ev.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

