import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  Wallet,
  Receipt,
  FileSpreadsheet,
  Boxes,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SALARY_SLIPS } from '../../data/mockData';
import { formatCurrency } from '../../lib/utils';
import ComprehensiveERPExpenseApp from './ComprehensiveERPExpenseApp';
import ExpenseManagementModule from './ExpenseManagementModule';
import AccountsManagementModule from './AccountsManagementModule';
import ManualMultipleExpenseModule from './ManualMultipleExpenseModule';
import FinancialReportModule from './FinancialReportModule';
import StoreInventoryModule from './StoreInventoryModule';
import IntegratedAccountsExpenseModule from './IntegratedAccountsExpenseModule';
import SafeErrorBoundary from '../common/SafeErrorBoundary';

export const FinanceManagement: React.FC = () => {
  const {
    invoices,
    currentUser,
    setActivePaymentInvoice,
    setIsPaymentModalOpen,
    showToast,
    currentView,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    | 'expenses_erp'
    | 'accounts_management'
    | 'integrated_expense'
    | 'expense_management'
    | 'manual_expense'
    | 'manual_multi_expense'
    | 'financial_report'
    | 'payroll'
    | 'store_inventory'
    | string
  >(() => {
    if (currentView === 'accounts_management') return 'accounts_management';
    if (currentView === 'financial_report') return 'financial_report';
    if (currentView === 'store_inventory') return 'store_inventory';
    return 'expenses_erp';
  });

  const [activeSubFeature, setActiveSubFeature] = useState<string>('manual_multi_expense');

  // যদি activeSubFeature-এ 'multi_expense_voucher' ডিফল্ট থাকে, তা বদলে দিন
  if (activeSubFeature === "multi_expense_voucher") {
    setActiveSubFeature("manual_multi_expense");
  }

  // রুটিং বা বাহ্যিক লিঙ্ক থেকে সরানো ট্যাব আসলে তা স্বয়ংক্রিয়ভাবে 'accounts_management'-এ রিডাইরেক্ট হবে
  useEffect(() => {
    if (currentView === 'accounts_management') {
      setActiveTab('accounts_management');
    } else if (currentView === 'financial_report') {
      setActiveTab('financial_report');
    } else if (['fee_collection', 'docx_audit', 'genuine_docx', 'invoices', 'fee_structure'].includes(activeTab)) {
      setActiveTab('accounts_management');
    }
  }, [currentView, activeTab]);

  // Stats calculation
  const totalCollections = invoices.reduce((acc, curr) => acc + curr.paidAmount, 0);
  const totalOutstanding = invoices.reduce((acc, curr) => acc + (curr.totalAmount - curr.paidAmount), 0);
  const paidCount = invoices.filter((i) => i.status === 'Paid').length;
  const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              হিসাব ও অর্থ বিভাগ
            </span>
            <span className="text-xs text-slate-400">পেমেন্ট গেটওয়ে ও অ্যাকাউন্টিং</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            হিসাবরক্ষণ, আয়-ব্যয় ভাউচার ও পেরোল ব্যবস্থাপনা
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            শিক্ষার্থী ফি আদায়, ব্যয় ভাউচার, ক্যাশফ্লো ও শিক্ষক-কর্মকর্তাদের বেতন বিতরণ।
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('expenses_erp')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'expenses_erp'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>ব্যয়, ভাউচার ও ক্যাশফ্লো ইআরপি</span>
          </button>
          <button
            onClick={() => setActiveTab('accounts_management')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'accounts_management'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Receipt className="w-3.5 h-3.5 text-amber-300" />
            <span>সমন্বিত হিসাবরক্ষণ (আয় ও ব্যয় ভাউচার)</span>
          </button>
          <button
            onClick={() => setActiveTab('integrated_expense')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'integrated_expense'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Wallet className="w-3.5 h-3.5 text-teal-300" />
            <span>ব্যয় ব্যবস্থাপনা (সমন্বিত ডেবিট ভাউচার)</span>
          </button>
          <button
            onClick={() => setActiveTab('financial_report')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'financial_report'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-300" />
            <span>আয়-ব্যয় অডিট স্টেটমেন্ট ও হিসাব ব্যালেন্স</span>
          </button>
          <button
            onClick={() => setActiveTab('payroll')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'payroll'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>শিক্ষক ও কর্মী পে রোল</span>
          </button>
          <button
            onClick={() => setActiveTab('store_inventory')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'store_inventory'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>স্টোর ও ইনভেন্টরি</span>
          </button>
        </div>
      </div>

      {/* Module Content Rendering */}
      {activeTab === 'store_inventory' ? (
        <StoreInventoryModule />
      ) : activeTab === 'expenses_erp' ? (
        <ComprehensiveERPExpenseApp />
      ) : activeTab === 'accounts_management' ? (
        <SafeErrorBoundary moduleName="হিসাবরক্ষণ">
          <AccountsManagementModule />
        </SafeErrorBoundary>
      ) : activeTab === 'integrated_expense' ? (
        <SafeErrorBoundary moduleName="ব্যয় ব্যবস্থাপনা">
          <ExpenseManagementModule />
        </SafeErrorBoundary>
      ) : activeTab === 'expense_management' ? (
        <SafeErrorBoundary moduleName="ব্যয় ব্যবস্থাপনা">
          <ExpenseManagementModule />
        </SafeErrorBoundary>
      ) : activeTab === 'manual_expense' || (activeTab as string) === 'manual_multi_expense' || (activeTab as string) === 'multi_expense_voucher' ? (
        <SafeErrorBoundary moduleName="ম্যানুয়াল ব্যয়">
          <ManualMultipleExpenseModule />
        </SafeErrorBoundary>
      ) : activeTab === 'financial_report' ? (
        <FinancialReportModule />
      ) : activeTab === 'payroll' ? (
        <div className="space-y-6">
          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase">
                <span>মোট আদায়কৃত ফি</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalCollections)}</div>
              <div className="text-xs text-emerald-500 font-semibold">{paidCount} টি পরিশোধিত ইনভয়েস</div>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase">
                <span>বকেয়া পাওনা</span>
                <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalOutstanding)}</div>
              <div className="text-xs text-amber-500 font-semibold">পেমেন্ট রিমাইন্ডার সক্রিয় আছে</div>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase">
                <span>মেয়াদোত্তীর্ণ বকেয়া</span>
                <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-rose-600">{overdueCount} টি ইনভয়েস</div>
              <div className="text-xs text-rose-500 font-semibold">বিলম্ব ফি জরিমানা প্রযোজ্য</div>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase">
                <span>মাসিক বেতন বিতরণ</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(23030)}</div>
              <div className="text-xs text-emerald-500 font-semibold">শিক্ষক ও কর্মীদের বেতন পরিশোধিত</div>
            </div>
          </div>

          {/* Faculty Payroll Section */}
          <div className="p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  শিক্ষক ও কর্মকর্তা পেরোল লেজার — আগস্ট ২০২৬
                </h3>
                <p className="text-xs text-slate-400">
                  স্বয়ংক্রিয় কর কর্তন, প্রভিডেন্ট ফান্ড কর্তন এবং সরাসরি ব্যাংক অ্যাকাউন্টে স্থানান্তর।
                </p>
              </div>

              <button
                onClick={() => showToast('বেতন বিতরণ সম্পন্ন', 'সকল শিক্ষক ও কর্মীর অ্যাকাউন্টে সরাসরি স্থানান্তর সম্পন্ন হয়েছে।', 'success')}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-1.5 transition active:scale-95"
              >
                <DollarSign className="w-4 h-4" />
                <span>মাসিক বেতন বিতরণ করুন</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="pb-3">কর্মী / কর্মকর্তা</th>
                    <th className="pb-3">বিভাগ</th>
                    <th className="pb-3">মূল বেতন</th>
                    <th className="pb-3">ভাতা</th>
                    <th className="pb-3">কর্তন</th>
                    <th className="pb-3">নিট প্রদেয়</th>
                    <th className="pb-3 text-right">অবস্থা ও পে-স্লিপ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {SALARY_SLIPS.map((slip) => (
                    <tr key={slip.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-4">
                        <div className="font-bold text-slate-900 dark:text-white">{slip.employeeName}</div>
                        <div className="text-[10px] font-mono text-slate-400">{slip.employeeId} • {slip.designation}</div>
                      </td>
                      <td className="py-4 text-slate-600 dark:text-slate-300">{slip.department}</td>
                      <td className="py-4 font-mono">{formatCurrency(slip.basicSalary)}</td>
                      <td className="py-4 font-mono text-emerald-500">+{formatCurrency(slip.allowances)}</td>
                      <td className="py-4 font-mono text-rose-500">-{formatCurrency(slip.deductions)}</td>
                      <td className="py-4 font-mono font-bold text-slate-900 dark:text-white">
                        {formatCurrency(slip.netPay)}
                      </td>
                      <td className="py-4 text-right">
                        <button
                          onClick={() =>
                            showToast('বেতন স্লিপ এক্সপোর্ট', `${slip.employeeName} এর জন্য স্যালারি ভাউচার তৈরি হয়েছে`, 'success')
                          }
                          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-lg transition flex items-center gap-1 ml-auto border border-slate-200 dark:border-slate-700"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>পে-স্লিপ PDF</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <AccountsManagementModule />
      )}
    </div>
  );
};
