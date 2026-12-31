import React, { useState, useEffect } from 'react';
import {
  Search,
  Users,
  CreditCard,
  BookOpen,
  Calendar,
  Layers,
  ArrowRight,
  X,
  Command,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../lib/utils';

export const GlobalSearchModal: React.FC = () => {
  const {
    isGlobalSearchOpen,
    setIsGlobalSearchOpen,
    students,
    invoices,
    timetable,
    setCurrentView,
    setSelectedStudentForDrawer,
    setActivePaymentInvoice,
    setIsPaymentModalOpen,
  } = useApp();

  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen(!isGlobalSearchOpen);
      }
      if (e.key === 'Escape' && isGlobalSearchOpen) {
        setIsGlobalSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGlobalSearchOpen, setIsGlobalSearchOpen]);

  if (!isGlobalSearchOpen) return null;

  const matchedStudents = query
    ? students.filter(
        (s) =>
          `${s.firstName} ${s.lastName}`.toLowerCase().includes(query.toLowerCase()) ||
          s.enrollmentNo.toLowerCase().includes(query.toLowerCase())
      )
    : students.slice(0, 3);

  const matchedInvoices = query
    ? invoices.filter(
        (i) =>
          i.invoiceNumber.toLowerCase().includes(query.toLowerCase()) ||
          i.studentName.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const matchedCourses = query
    ? timetable.filter(
        (t) =>
          t.courseCode.toLowerCase().includes(query.toLowerCase()) ||
          t.courseName.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-[#0F172A] rounded-xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="শিক্ষার্থী, ইনভয়েস, কোর্স, বিভাগ বা দ্রুত কমান্ড অনুসন্ধান করুন (Cmd+K)..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
          />
          <button
            onClick={() => setIsGlobalSearchOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Quick Navigation Commands */}
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2">ন্যাভিগেশন শর্টকাট</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: 'শিক্ষার্থী এসআইএস ডিরেক্টরি', view: 'students', icon: Users },
                { label: 'ডায়নামিক রুটিন ও কোর্স', view: 'academic', icon: Calendar },
                { label: 'ফি বিলিং ও ইনভয়েস', view: 'finance', icon: CreditCard },
                { label: 'পরীক্ষা ও মার্কশিট পোর্টাল', view: 'exams', icon: BookOpen },
              ].map((cmd) => (
                <button
                  key={cmd.view}
                  onClick={() => {
                    setCurrentView(cmd.view as any);
                    setIsGlobalSearchOpen(false);
                  }}
                  className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-emerald-500/10 text-left text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between transition border border-transparent hover:border-emerald-500/20"
                >
                  <div className="flex items-center gap-2">
                    <cmd.icon className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{cmd.label}</span>
                  </div>
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                </button>
              ))}
            </div>
          </div>

          {/* Matched Students */}
          {matchedStudents.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2">শিক্ষার্থী তালিকা</div>
              {matchedStudents.map((s) => (
                <div
                  key={s.id}
                  onClick={() => {
                    setSelectedStudentForDrawer(s);
                    setIsGlobalSearchOpen(false);
                  }}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-xs cursor-pointer transition border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                >
                  <div className="flex items-center gap-3">
                    <img src={s.avatarUrl} alt={s.firstName} className="w-8 h-8 rounded-lg object-cover" />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {s.firstName} {s.lastName}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {s.enrollmentNo} • {s.department}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">সিজিপিএ {s.cgpa}</span>
                </div>
              ))}
            </div>
          )}

          {/* Matched Invoices */}
          {matchedInvoices.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2">ইনভয়েস সমূহ</div>
              {matchedInvoices.map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => {
                    setActivePaymentInvoice(inv);
                    setIsPaymentModalOpen(true);
                    setIsGlobalSearchOpen(false);
                  }}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-xs cursor-pointer transition border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                >
                  <div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white">{inv.invoiceNumber}</div>
                    <div className="text-[10px] text-slate-400">{inv.studentName}</div>
                  </div>
                  <span className="font-bold text-emerald-500">{formatCurrency(inv.totalAmount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 dark:bg-slate-800 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
          <span>তীর চিহ্ন দিয়ে নেভিগেট করুন • বন্ধ করতে ESC চাপুন</span>
          <span className="font-mono font-semibold">এডুস্পিয়ার ওমনিসার্চ</span>
        </div>
      </div>
    </div>
  );
};
