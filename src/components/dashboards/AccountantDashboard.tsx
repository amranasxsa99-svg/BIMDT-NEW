import React from 'react';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  FileText,
  Download,
  Send,
  ArrowUpRight,
  ArrowDownRight,
  PieChart as PieIcon,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { REVENUE_CASHFLOW } from '../../data/mockData';
import { formatCurrency } from '../../lib/utils';

export const AccountantDashboard: React.FC = () => {
  const {
    invoices,
    setCurrentView,
    setIsPaymentModalOpen,
    setActivePaymentInvoice,
    showToast,
  } = useApp();

  const totalCollected = invoices.reduce((acc, inv) => acc + inv.paidAmount, 0);
  const totalPending = invoices.reduce((acc, inv) => acc + (inv.totalAmount - inv.paidAmount), 0);
  const unpaidInvoices = invoices.filter((i) => i.status === 'Unpaid' || i.status === 'Overdue' || i.status === 'Partial');

  const feeCategoryBreakdown = [
    { category: 'টিউশন ফি', collected: '$২,৪৫০,০০০', share: '৬৮%' },
    { category: 'হাই-টেক ল্যাব ও কম্পিউটিং', collected: '$৪২০,০০০', share: '১৪%' },
    { category: 'হোস্টেল ও আবাসন', collected: '$৩১০,০০০', share: '১১%' },
    { category: 'ক্যাম্পাস যাতায়াত ও ক্রীড়া', collected: '$২৪০,৫০০', share: '৭%' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Finance Header Banner */}
      <div className="rounded-xl bg-[#0F172A] text-white p-6 sm:p-7 border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              হিসাব ও অর্থ দপ্তর
            </span>
            <span className="text-xs text-slate-300">অর্থবছর ২০২৬-২০২৭</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            ক্যাম্পাস অ্যাকাউন্টস ও ক্যাশ ফ্লো কনসোল
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl">
            ফি সংগ্রহ, পেমেন্ট গেটওয়ে লেনদেন, বিভাগীয় বাজেট বরাদ্দ এবং শিক্ষক-কর্মকর্তাদের বেতন বিতরণের রিয়েল-টাইম হিসাব।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setCurrentView('finance')}
            className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition"
          >
            <CreditCard className="w-4 h-4" />
            <span>ইনভয়েস তৈরি / ফি সেটআপ</span>
          </button>
        </div>
      </div>

      {/* 4 Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">চলতি বছরে মোট সংগ্রহ</span>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/40 flex items-center">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> +১৪.৮%
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">$৩,৪২০,৫০০</div>
          <div className="text-xs text-slate-400 mt-1">৯৪.২% ফি সংগ্রহ সফলতার হার</div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '94.2%' }} />
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">অনাদায়ী বকেয়া</span>
            <span className="text-[10px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800/40">
              {unpaidInvoices.length}টি ইনভয়েস
            </span>
          </div>
          <div className="text-2xl font-bold text-[#EF4444]">
            {formatCurrency(totalPending)}
          </div>
          <div className="text-xs text-slate-400 mt-1">১৫ সেপ্টেম্বরের মধ্যে পরিশোধযোগ্য</div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-[#EF4444] rounded-full" style={{ width: '22%' }} />
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">বিতরণকৃত শিক্ষক বেতন</span>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/40">
              ১০০% সম্পন্ন
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">$২৮০,০০০ / মাস</div>
          <div className="text-xs text-slate-400 mt-1">আগস্ট মাসের বেতন সফলভাবে প্রদান করা হয়েছে</div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }} />
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">চলতি ক্যাশ রিজার্ভ</span>
            <span className="text-[10px] font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800/40">
              সন্তোষজনক
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">$১,৮৯০,২০০</div>
          <div className="text-xs text-slate-400 mt-1">তরল তহবিল স্থিতি</div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: '80%' }} />
          </div>
        </div>
      </div>

      {/* Cash Flow Chart & Revenue Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Cash Flow Inflow vs Outflow */}
        <div className="lg:col-span-8 p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">মাসিক ফি সংগ্রহ বনাম পরিচালন ব্যয়</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">গত ৬ মাসের নগদ প্রবাহ এবং বেতন বরাদ্দের প্রবণতা</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
              ইতিবাচক প্রবাহ
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_CASHFLOW} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `$${val / 1000}k`} />
                <Tooltip
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="collections" name="ফি সংগ্রহ" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="disbursements" name="পরিচালন ব্যয়" fill="#64748b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fee Category Breakdown */}
        <div className="lg:col-span-4 p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">খাতভিত্তিক ফি আয়ের অনুপাত</h3>
          </div>
          <div className="space-y-2.5">
            {feeCategoryBreakdown.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                  <span>{item.category}</span>
                  <span>{item.collected}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>মোট আয়ের অংশ</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{item.share}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Outstanding Dues & Direct Action Table */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">বকেয়া ফি আদায় তালিকা</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">ফল ২০২৬ শিক্ষাবর্ষে বকেয়া থাকা শিক্ষার্থীদের তালিকা</p>
          </div>
          <button
            onClick={() => showToast('একযোগে তাগাদা পাঠানো হয়েছে', 'সকল বকেয়া একাউন্টে এসএমএস ও ইমেইল নোটিফিকেশন পাঠানো হয়েছে।', 'success')}
            className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-xs transition flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>সকলকে তাগাদা পাঠান</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase font-bold text-[10px]">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">চালান নম্বর</th>
                <th className="px-4 py-3">শিক্ষার্থীর নাম</th>
                <th className="px-4 py-3">বিভাগ</th>
                <th className="px-4 py-3">পরিশোধের শেষ সময়</th>
                <th className="px-4 py-3">মোট পরিমাণ</th>
                <th className="px-4 py-3">অবস্থা</th>
                <th className="px-4 py-3 text-right rounded-r-lg">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {unpaidInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">{inv.studentName}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{inv.department}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{inv.dueDate}</td>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{formatCurrency(inv.totalAmount)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        inv.status === 'Overdue'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : inv.status === 'Partial'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {inv.status === 'Overdue' ? 'মেয়াদোত্তীর্ণ' : inv.status === 'Partial' ? 'আংশিক' : inv.status === 'Paid' ? 'পরিশোধিত' : 'অপরিশোধিত'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => {
                        setActivePaymentInvoice(inv);
                        setIsPaymentModalOpen(true);
                      }}
                      className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded text-xs transition"
                    >
                      সংগ্রহ / নিষ্পত্তি
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
