import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  History,
  Home,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Compass,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULES_METADATA } from '../../data/modulesMeta';
import { ModuleView } from '../../types';

export const NavigationHistoryBar: React.FC = () => {
  const {
    currentView,
    navigationHistory,
    historyIndex,
    canGoBack,
    canGoForward,
    previousView,
    nextView,
    recentViews,
    goBack,
    goForward,
    navigateTo,
    goToHistoryIndex,
    clearHistory,
  } = useApp();

  const [historyDropdownOpen, setHistoryDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setHistoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentMeta = MODULES_METADATA[currentView] || MODULES_METADATA.dashboard;
  const prevMeta = previousView ? MODULES_METADATA[previousView] : null;
  const nextMeta = nextView ? MODULES_METADATA[nextView] : null;

  const CurrentIcon = currentMeta.icon;

  return (
    <div className="mb-6 space-y-2.5 animate-in fade-in slide-in-from-top-1 duration-200">
      {/* Primary Navigation & Breadcrumb Container */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        {/* Left Side: Back / Forward Buttons & Interactive Breadcrumbs */}
        <div className="flex items-center flex-wrap gap-2 sm:gap-3">
          {/* Back & Forward Action Cluster */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg border border-slate-200/60 dark:border-slate-700/60 shadow-inner">
            {/* Back Button */}
            <button
              onClick={goBack}
              disabled={!canGoBack}
              title={
                canGoBack && prevMeta
                  ? `পূর্ববর্তী ফিচারে ফিরুন: ${prevMeta.title} (Alt + ◀)`
                  : 'কোনো পূর্ববর্তী ফিচার নেই'
              }
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition duration-150 ${
                canGoBack
                  ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-xs hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300 border border-slate-200/80 dark:border-slate-700 active:scale-95'
                  : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-50'
              }`}
            >
              <ArrowLeft className={`w-3.5 h-3.5 ${canGoBack ? 'text-emerald-500' : ''}`} />
              <span className="hidden sm:inline">পূর্ববর্তী</span>
              {prevMeta && (
                <span className="hidden md:inline-block max-w-[110px] truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  ({prevMeta.title})
                </span>
              )}
            </button>

            {/* Forward Button */}
            <button
              onClick={goForward}
              disabled={!canGoForward}
              title={
                canGoForward && nextMeta
                  ? `পরবর্তী ফিচারে যান: ${nextMeta.title} (Alt + ▶)`
                  : 'কোনো পরবর্তী ফিচার নেই'
              }
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition duration-150 ml-1 ${
                canGoForward
                  ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-xs hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300 border border-slate-200/80 dark:border-slate-700 active:scale-95'
                  : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-50'
              }`}
            >
              <span className="hidden sm:inline">পরবর্তী</span>
              <ArrowRight className={`w-3.5 h-3.5 ${canGoForward ? 'text-emerald-500' : ''}`} />
            </button>
          </div>

          {/* Vertical Separator */}
          <div className="hidden sm:block h-5 w-px bg-slate-200 dark:bg-slate-700" />

          {/* Interactive Breadcrumb Hierarchy */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            {/* Root Home / Dashboard link */}
            <button
              onClick={() => navigateTo('dashboard')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md transition ${
                currentView === 'dashboard'
                  ? 'font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800'
                  : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Home className="w-3.5 h-3.5 text-slate-400" />
              <span>হোম</span>
            </button>

            {/* If current view is not dashboard, show previous view link if applicable */}
            {currentView !== 'dashboard' && prevMeta && prevMeta.id !== 'dashboard' && (
              <>
                <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600 flex-shrink-0" />
                <button
                  onClick={() => navigateTo(prevMeta.id)}
                  title={`পূর্ববর্তী ফিচারে যান: ${prevMeta.title}`}
                  className="hidden md:flex items-center gap-1 px-2 py-1 rounded-md hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition truncate max-w-[130px]"
                >
                  <span>{prevMeta.title}</span>
                </button>
              </>
            )}

            {/* Current Active View Pill */}
            {currentView !== 'dashboard' && (
              <>
                <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600 flex-shrink-0" />
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold text-slate-900 dark:text-white bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60">
                  <CurrentIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{currentMeta.title}</span>
                </div>
              </>
            )}
          </nav>
        </div>

        {/* Right Side: Quick History Dropdown & Shortcut Badge */}
        <div className="flex items-center gap-2">
          {/* History Stack Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setHistoryDropdownOpen(!historyDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition"
              title="ন্যাভিগেশন হিস্ট্রি এবং ট্রেইল দেখুন"
            >
              <History className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">হিস্ট্রি ট্রেইল</span>
              <span className="px-1.5 py-0.2 bg-slate-200 dark:bg-slate-700 rounded-full text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300">
                {navigationHistory.length}
              </span>
            </button>

            {historyDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 p-2 bg-white dark:bg-[#0F172A] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-emerald-500" /> সেশন ন্যাভিগেশন হিস্ট্রি
                  </span>
                  <button
                    onClick={clearHistory}
                    title="হিস্ট্রি রিসেট করুন"
                    className="p-1 text-slate-400 hover:text-rose-500 rounded transition text-[10px] flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> রিসেট
                  </button>
                </div>

                <div className="max-h-64 overflow-y-auto py-1 space-y-1">
                  {navigationHistory.map((item, idx) => {
                    const meta = MODULES_METADATA[item] || MODULES_METADATA.dashboard;
                    const ItemIcon = meta.icon;
                    const isCurrent = idx === historyIndex;
                    return (
                      <button
                        key={`${item}-${idx}`}
                        onClick={() => {
                          goToHistoryIndex(idx);
                          setHistoryDropdownOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition ${
                          isCurrent
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-4 text-[10px] font-mono text-slate-400">
                            #{idx + 1}
                          </span>
                          <ItemIcon className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                          <span className="truncate">{meta.title}</span>
                        </div>
                        {isCurrent && (
                          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-100/80 dark:bg-emerald-900/50 flex items-center gap-1">
                            <Check className="w-2.5 h-2.5" /> সক্রিয়
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-1 pt-1.5 border-t border-slate-100 dark:border-slate-800 px-2 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>কীবোর্ড শর্টকাট:</span>
                  <span className="font-mono">Alt + ◀ / ▶</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Secondary Fast-Switching History Trail Chips [Screenshot 281] */}
      {(() => {
        const defaultScreenshotsViews: ModuleView[] = [
          'database_backup',
          'financial_report',
          'leave_management',
          'hr',
          'question_bank',
          'academic'
        ];
        const combinedChips = Array.from(new Set([currentView, ...recentViews, ...defaultScreenshotsViews]))
          .filter(v => v !== 'expense_management' && v !== 'manual_expense' && v !== 'dashboard')
          .slice(0, 6);

        return (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-400 whitespace-nowrap pl-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-500" />
              <span>সাম্প্রতিক ফিচারসমূহ:</span>
            </div>

            <div className="flex items-center gap-1.5 flex-nowrap">
              {combinedChips.map((view) => {
                const meta = MODULES_METADATA[view] || MODULES_METADATA.dashboard;
                const Icon = meta.icon;
                const isActive = view === currentView;
                return (
                  <button
                    key={view}
                    onClick={() => navigateTo(view)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#059669] text-white shadow-xs font-bold ring-2 ring-emerald-500/20'
                        : 'bg-[#111936] text-slate-300 border border-slate-800 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className={`w-3 h-3 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{view === 'financial_report' ? 'আয়-ব্যয় অডিট রিপোর্ট' : view === 'employee_list' ? 'শিক্ষক ও এইচআর' : view === 'curriculum' ? 'কোর্স ও ক্লাস রুটিন' : meta.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
