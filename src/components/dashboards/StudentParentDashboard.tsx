import React from 'react';
import {
  Award,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  CreditCard,
  Download,
  BookOpen,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../lib/utils';

export const StudentParentDashboard: React.FC = () => {
  const {
    currentUser,
    invoices,
    timetable,
    setCurrentView,
    setIsPaymentModalOpen,
    setActivePaymentInvoice,
    showToast,
  } = useApp();

  // Find invoices for Liam Harrison
  const studentInvoices = invoices.filter((i) => i.studentId === 'stu-1');
  const unpaidInvoice = studentInvoices.find((i) => i.status === 'Unpaid' || i.status === 'Overdue');

  const assignments = [
    { title: 'ডিস্ট্রিবিউটেড রাফ্ট কনসেনসাস প্রোটোকল ল্যাব', course: 'CS-401', dueDate: 'আগামীকাল, ১১:৫৯ PM', status: 'জমা দেওয়া হয়েছে (গ্রেড ৯৫/১০০)' },
    { title: 'কনভোলিউশনাল ইমেজ ক্লাসিফায়ার নোটবুক', course: 'CS-402', dueDate: '০৫ সেপ্টেম্বর, ২০২৬', status: 'চলমান' },
    { title: 'LL(1) পার্সার ব্যাকরণ বাস্তবায়ন', course: 'CS-403', dueDate: '১২ সেপ্টেম্বর, ২০২৬', status: 'অপেক্ষারত' },
  ];

  const subjectAttendance = [
    { course: 'CS-401 ডিস্ট্রিবিউটেড সিস্টেমস', percent: 96, attended: '২৪/২৫ ক্লাস' },
    { course: 'CS-402 মেশিন লার্নিং', percent: 92, attended: '২৩/২৫ ক্লাস' },
    { course: 'CS-403 কম্পাইলার ডিজাইন', percent: 95, attended: '১৯/২০ ক্লাস' },
    { course: 'CS-404 সাইবার নিরাপত্তা', percent: 94, attended: '১৬/১৭ ক্লাস' },
  ];

  const handlePayNow = () => {
    if (unpaidInvoice) {
      setActivePaymentInvoice(unpaidInvoice);
      setIsPaymentModalOpen(true);
    } else {
      showToast('সকল বকেয়া পরিশোধিত', 'বর্তমান শিক্ষাবর্ষে কোনো বকেয়া চালান নেই।', 'info');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Student/Parent Hero Banner */}
      <div className="rounded-xl bg-[#0F172A] text-white p-6 sm:p-7 border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80"
            alt="Student Liam"
            className="w-14 h-14 rounded-xl object-cover ring-2 ring-emerald-500/30"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {currentUser.role === 'parent' ? 'অভিভাবক পোর্টাল' : 'শিক্ষার্থী পোর্টাল'}
              </span>
              <span className="text-xs text-slate-300">রোল: STU-2024-8841 • ৬ষ্ঠ সেমিস্টার</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentUser.role === 'parent' ? `সন্তান: লিয়াম হ্যারিসন` : `স্বাগতম, লিয়াম হ্যারিসন!`}
            </h1>
            <p className="text-xs text-slate-300">
              কম্পিউটার সায়েন্স ও ইঞ্জিনিয়ারিং বিভাগ • বি.টেক ব্যাচ ২০২৪-২৮
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setCurrentView('exams')}
            className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition"
          >
            <Award className="w-4 h-4" />
            <span>ডিজিটাল রিপোর্ট কার্ড</span>
          </button>
          <button
            onClick={() => setCurrentView('academic')}
            className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white font-medium text-xs rounded-lg border border-white/10 transition"
          >
            <span>সম্পূর্ণ রুটিন</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">ক্রমপুঞ্জিত জিপিএ (CGPA)</span>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/40">
              শীর্ষ ৩%
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">৩.৮৮ / ৪.০</div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> সিএসই বিভাগে ৩য় স্থান
          </div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '97%' }} />
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">মোট উপস্থিতি</span>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/40">
              যোগ্য
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">৯৪.৫%</div>
          <div className="text-xs text-slate-400 mt-1">ন্যূনতম প্রয়োজন: ৭৫.০%</div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '94.5%' }} />
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">অর্জিত ক্রেডিট</span>
            <span className="text-[10px] font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800/40">
              সঠিক গতিতে
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">১০৮ / ১৬০</div>
          <div className="text-xs text-slate-400 mt-1">স্নাতক সম্পন্ন হতে ৫২ ক্রেডিট বাকি</div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: '67.5%' }} />
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">ফি অবস্থা</span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                unpaidInvoice
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40'
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              }`}
            >
              {unpaidInvoice ? 'বকেয়া রয়েছে' : 'পরিশোধিত'}
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {unpaidInvoice ? formatCurrency(unpaidInvoice.totalAmount) : '৳০.০০'}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {unpaidInvoice ? `পরিশোধের শেষ তারিখ: ${unpaidInvoice.dueDate}` : 'সকল ফি পরিশোধিত'}
          </div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div className={`h-full ${unpaidInvoice ? 'bg-amber-500' : 'bg-emerald-500'} rounded-full`} style={{ width: unpaidInvoice ? '50%' : '100%' }} />
          </div>
        </div>
      </div>

      {/* Fee Payment Reminder Alert Banner if unpaid */}
      {unpaidInvoice && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
                ফি পরিশোধের তাগাদা: {unpaidInvoice.items[0]?.description} ({unpaidInvoice.invoiceNumber})
              </div>
              <div className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                পরিমাণ: <span className="font-bold">{formatCurrency(unpaidInvoice.totalAmount)}</span> • পরিশোধের শেষ সময়{' '}
                <span className="font-semibold">{unpaidInvoice.dueDate}</span> (নির্দিষ্ট সময়ের মধ্যে কোনো জরিমানা নেই)
              </div>
            </div>
          </div>

          <button
            onClick={handlePayNow}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-sm shadow-emerald-500/20 flex items-center justify-center gap-2 transition active:scale-95 shrink-0"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>অনলাইনে এখনই পরিশোধ করুন</span>
          </button>
        </div>
      )}

      {/* Grid: Timetable & Attendance Health + Assignment Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side: Today's Lectures & Subject Attendance */}
        <div className="lg:col-span-7 space-y-5">
          {/* Today's Lectures */}
          <div className="p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">আজকের ক্লাস সময়সূচি</h3>
              </div>
              <button
                onClick={() => setCurrentView('academic')}
                className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
              >
                সাপ্তাহিক রুটিন দেখুন
              </button>
            </div>

            <div className="space-y-2.5">
              {timetable.slice(0, 3).map((slot) => (
                <div
                  key={slot.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{slot.courseCode}</span>
                      <span className="font-bold text-slate-900 dark:text-white">{slot.courseName}</span>
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      শিক্ষক: <span className="font-medium text-slate-700 dark:text-slate-300">{slot.instructor}</span> • রুম: {slot.room}
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono font-semibold text-[10px] border border-slate-200 dark:border-slate-700">
                    {slot.timeSlot}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Subject Attendance Breakdown */}
          <div className="p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">বিষয়ভিত্তিক উপস্থিতির অবস্থা</h3>
              <span className="text-xs text-slate-400">RFID যাচাইকৃত লগ</span>
            </div>

            <div className="space-y-3">
              {subjectAttendance.map((sub, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <span>{sub.course}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{sub.percent}% ({sub.attended})</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${sub.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Assignment Submissions & Upcoming Deadlines */}
        <div className="lg:col-span-5 p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">অ্যাসাইনমেন্ট ও টাস্ক</h3>
            </div>
            <span className="text-xs text-slate-400">৬ষ্ঠ সেমিস্টার</span>
          </div>

          <div className="space-y-2.5">
            {assignments.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1.5 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    {item.course}
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {item.dueDate}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">{item.title}</div>
                <div className="flex items-center justify-between pt-1">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      item.status.startsWith('Submitted') || item.status.startsWith('জমা')
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : item.status === 'চলমান'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {item.status}
                  </span>
                  <button
                    onClick={() => showToast('জমা দেওয়ার পোর্টাল', 'ফাইল সংযুক্তকরণ উইন্ডো খোলা হয়েছে।', 'info')}
                    className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
                  >
                    ফাইল আপলোড করুন
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
