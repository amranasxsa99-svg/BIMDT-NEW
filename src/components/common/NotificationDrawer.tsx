import React from 'react';
import {
  Bell,
  X,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Calendar,
  Clock,
  Trash2,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NotificationDrawer: React.FC = () => {
  const {
    isNotificationOpen,
    setIsNotificationOpen,
    notices,
    setCurrentView,
    showToast,
  } = useApp();

  if (!isNotificationOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in">
      <div className="w-full max-w-md bg-white dark:bg-[#0F172A] h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">কার্যক্রম ও ক্যাম্পাস নোটিশ</h2>
            </div>
            <button
              onClick={() => setIsNotificationOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-140px)]">
            {notices.map((notif) => (
              <div
                key={notif.id}
                onClick={() => {
                  setCurrentView('communication');
                  setIsNotificationOpen(false);
                }}
                className="p-4 rounded-xl border bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5 cursor-pointer hover:border-emerald-500/40 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="font-semibold text-xs text-slate-900 dark:text-white">{notif.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{notif.publishedAt.split('T')[0]}</span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{notif.content}</p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                    সম্পূর্ণ নোটিশ দেখুন →
                  </span>
                  <span className="text-[10px] text-slate-400">প্রকাশক: {notif.author}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-center">
          <button
            onClick={() => {
              showToast('বিজ্ঞপ্তি সম্পন্ন', 'সকল নোটিশ পঠিত হিসেবে চিহ্নিত করা হয়েছে।', 'info');
              setIsNotificationOpen(false);
            }}
            className="text-xs font-semibold text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
          >
            সবগুলো বিজ্ঞপ্তি পঠিত হিসেবে চিহ্নিত করুন
          </button>
        </div>
      </div>
    </div>
  );
};
