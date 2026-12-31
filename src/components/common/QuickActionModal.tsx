import React from 'react';
import {
  Zap,
  X,
  UserPlus,
  ClipboardList,
  CreditCard,
  Send,
  Calendar,
  BookOpen,
  ArrowRight,
  Award,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface QuickActionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickActionModal: React.FC<QuickActionModalProps> = ({ isOpen, onClose }) => {
  const { setCurrentView } = useApp();

  if (!isOpen) return null;

  const quickActions = [
    {
      title: 'নতুন শিক্ষার্থী নিবন্ধন',
      desc: 'নতুন শিক্ষার্থী ভর্তি করুন এবং অ্যাডমিশন ইউআইডি তৈরি করুন',
      icon: UserPlus,
      color: 'bg-blue-500/10 text-blue-600',
      action: () => {
        setCurrentView('students');
        onClose();
      },
    },
    {
      title: 'প্রশংসাপত্র ও রেজাল্ট কার্ড',
      desc: 'শিক্ষার্থীর রেজাল্ট শিট ও অফিসিয়াল প্রশংসাপত্র তৈরি ও প্রিন্ট',
      icon: Award,
      color: 'bg-amber-500/10 text-amber-600',
      action: () => {
        setCurrentView('students');
        onClose();
      },
    },
    {
      title: 'উপস্থিতি রোল কল শুরু',
      desc: 'লেকচার রোল কল নিন বা আরএফআইডি স্মার্ট গেট সিমুলেট করুন',
      icon: ClipboardList,
      color: 'bg-emerald-500/10 text-emerald-600',
      action: () => {
        setCurrentView('attendance');
        onClose();
      },
    },
    {
      title: 'ফি আদায় / পেমেন্ট গেটওয়ে',
      desc: 'ইনভয়েস সমন্বয় এবং কার্ড/অনলাইন পেমেন্ট প্রসেস করুন',
      icon: CreditCard,
      color: 'bg-indigo-500/10 text-indigo-600',
      action: () => {
        setCurrentView('finance');
        onClose();
      },
    },
    {
      title: 'ক্যাম্পাস ব্রডকাস্ট বার্তা',
      desc: 'মাল্টি-চ্যানেল এসএমএস, ইমেইল ও পুশ নোটিফিকেশন পাঠান',
      icon: Send,
      color: 'bg-purple-500/10 text-purple-600',
      action: () => {
        setCurrentView('communication');
        onClose();
      },
    },
    {
      title: 'ডায়নামিক রুটিন বিল্ডার',
      desc: 'স্বয়ংক্রিয় সংঘাত সনাক্তকরণের সাথে ক্লাস স্লট বরাদ্দ করুন',
      icon: Calendar,
      color: 'bg-amber-500/10 text-amber-600',
      action: () => {
        setCurrentView('academic');
        onClose();
      },
    },
    {
      title: 'প্রবেশপত্র / মার্কশিট এন্ট্রি',
      desc: 'পরীক্ষার হল টিকিট তৈরি এবং সেমিস্টার জিপিএ হিসাব করুন',
      icon: BookOpen,
      color: 'bg-teal-500/10 text-teal-600',
      action: () => {
        setCurrentView('exams');
        onClose();
      },
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-[#0F172A] rounded-xl max-w-xl w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">দ্রুত ওয়ার্কফ্লো শর্টকাট</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {quickActions.map((action, idx) => (
            <button
              key={idx}
              onClick={action.action}
              className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 text-left transition space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg ${action.color}`}>
                  <action.icon className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition" />
              </div>
              <div>
                <div className="font-bold text-xs text-slate-900 dark:text-white">{action.title}</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{action.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
