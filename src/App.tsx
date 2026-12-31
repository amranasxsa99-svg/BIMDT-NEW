import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import DynamicAdminSidebar from './components/layout/DynamicAdminSidebar';
import { AuthModule } from './components/auth/AuthModule';
import { StartupLoginGate } from './components/auth/StartupLoginGate';

// Dashboards
import { SuperAdminDashboard } from './components/dashboards/SuperAdminDashboard';
import { TeacherDashboard } from './components/dashboards/TeacherDashboard';
import { StudentParentDashboard } from './components/dashboards/StudentParentDashboard';
import { AccountantDashboard } from './components/dashboards/AccountantDashboard';

// Functional Modules
import { AcademicManagement } from './components/modules/AcademicManagement';
import { StudentManagement } from './components/modules/StudentManagement';
import { AdmissionManagement } from './components/modules/AdmissionManagement';
import { AttendanceSystem } from './components/modules/AttendanceSystem';
import { ExamGradingSystem } from './components/modules/ExamGradingSystem';
import { FinanceManagement } from './components/modules/FinanceManagement';
import { LibraryManagement, LibraryCatalogView } from './components/modules/LibraryManagement';
import { HRFacultyManagement } from './components/modules/HRFacultyManagement';
import { CommunicationCenter } from './components/modules/CommunicationCenter';
import { SettingsModule } from './components/modules/SettingsModule';
import { BackupManager } from './components/modules/BackupManager';
import { DigitalQuestionBank } from './components/modules/DigitalQuestionBank';
import CompleteIHTMedicalERP from './components/modules/CompleteIHTMedicalERP';
import IHTMedicalAutomation18Module from './components/modules/IHTMedicalAutomation18Module';
import { SafeErrorBoundary } from './components/common/SafeErrorBoundary';
import CompleteBIMDTERPWithUniversalPrint from './components/modules/CompleteBIMDTERPWithUniversalPrint';
import CompleteBIMDTERPMaster from './components/modules/CompleteBIMDTERPMaster';
import CompleteBIMDTERPApp from './components/modules/CompleteBIMDTERPApp';
import UniversalAcademicModule from './components/modules/UniversalAcademicModule';
import ExpenseManagementModule from './components/modules/ExpenseManagementModule';
import AccountsManagementModule from './components/modules/AccountsManagementModule';
import AccountsIncomeExpenseModule from './components/modules/AccountsIncomeExpenseModule';
import ManualMultipleExpenseModule from './components/modules/ManualMultipleExpenseModule';
import FinancialReportModule from './components/modules/FinancialReportModule';
import LeaveManagementModule from './components/modules/LeaveManagementModule';
import LeaveDisciplineModule from './components/modules/LeaveDisciplineModule';
import StoreInventoryModule, { StoreInventoryView } from './components/modules/StoreInventoryModule';
import CompleteAdmissionSystem from './components/modules/CompleteAdmissionSystem';
import AdminConfigurableERP from './components/modules/AdminConfigurableERP';
import CompleteBimdErpApp14Oct2026 from './components/modules/CompleteBimdErpApp14Oct2026';
import CompleteBimdtErpApp13Oct2026 from './components/modules/CompleteBimdtErpApp13Oct2026';
import { DesignSystemShowcase } from './components/common/DesignSystemShowcase';
import { NavigationHistoryBar } from './components/layout/NavigationHistoryBar';

// Modals & Common Drawers
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { PaymentGatewayModal } from './components/common/PaymentGatewayModal';
import { QuickActionModal } from './components/common/QuickActionModal';
import { DownloadSourceModal } from './components/common/DownloadSourceModal';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ERPAppContent: React.FC = () => {
  const {
    isAuthenticated,
    currentUser,
    currentView,
    setCurrentView,
    toasts,
    removeToast,
    isQuickActionOpen,
    setIsQuickActionOpen,
  } = useApp();

  const [isDownloadModalOpen, setIsDownloadModalOpen] = React.useState(false);

  React.useEffect(() => {
    // যদি activeSubFeature-এ 'multi_expense_voucher' ডিফল্ট থাকে, তা বদলে দিন
    if ((currentView as string) === 'multi_expense_voucher') {
      setCurrentView('manual_multi_expense');
    }
  }, [currentView, setCurrentView]);

  // গ্লোবাল এন্টার কি নেভিগেশন (সকল ফর্ম ফিল্ডের মধ্যে এন্টার চাপলে স্বয়ংক্রিয়ভাবে পরবর্তী ফিল্ডে কার্সর ফোকাস স্থানান্তর)
  React.useEffect(() => {
    const handleGlobalEnterKey = (e: KeyboardEvent) => {
      // শুধুমাত্র 'Enter' কি এর ক্ষেত্রে কার্যকর (Shift/Ctrl/Alt/Meta ছাড়া)
      if (e.key !== 'Enter' || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) {
        return;
      }

      const active = document.activeElement as HTMLElement | null;
      if (!active) return;

      const tag = active.tagName.toLowerCase();

      // ১. মাল্টি-লাইন টেক্সট এরিয়া (<textarea>) হলে সাধারণ লাইন ব্রেক বজায় থাকবে, জাম্প করবে না
      if (tag === 'textarea') return;

      // ২. অ্যাকশন বা সাবমিট বাটন হলে সাধারণ ক্লিক/সাবমিট কার্যকর হবে
      if (tag === 'button') return;
      if (tag === 'input') {
        const inputType = (active as HTMLInputElement).type?.toLowerCase();
        if (['button', 'submit', 'reset', 'file'].includes(inputType)) return;
      }

      // শুধুমাত্র input ও select ফিল্ডের জন্য কার্যকর
      if (tag !== 'input' && tag !== 'select') return;

      // ব্রাউজারের ডিফল্ট ফর্ম সাবমিশন বা পেজ রিলোড বন্ধ করা
      e.preventDefault();

      // বর্তমান ফর্ম বা মডাল বা নিকটবর্তী কন্টেইনার স্কোপ নির্ধারণ
      const container =
        active.closest('form') ||
        active.closest('[role="dialog"]') ||
        active.closest('.fixed') ||
        active.closest('main') ||
        document.body;

      // গ্রহণযোগ্য ইন্টারঅ্যাক্টিভ ইনপুট ফিল্ডের সিলেক্টর
      const selector = [
        'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([disabled]):not([readonly])',
        'select:not([disabled])',
        'textarea:not([disabled]):not([readonly])',
        'button[type="submit"]:not([disabled])'
      ].join(', ');

      const candidates = Array.from(container.querySelectorAll<HTMLElement>(selector)).filter((el) => {
        // দৃশ্যমান উপাদান নিশ্চিতকরণ
        if (el.offsetWidth === 0 && el.offsetHeight === 0 && el.getClientRects().length === 0) return false;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        return true;
      });

      const currentIndex = candidates.indexOf(active);
      if (currentIndex !== -1 && currentIndex < candidates.length - 1) {
        const nextElement = candidates[currentIndex + 1];
        if (nextElement) {
          nextElement.focus();
          if (
            nextElement instanceof HTMLInputElement &&
            ['text', 'number', 'search', 'email', 'tel', 'url'].includes(nextElement.type)
          ) {
            try {
              nextElement.select();
            } catch {}
          }
        }
      }
    };

    // useCapture: true দিয়ে ইভেন্ট আগে ক্যাপচার করা যাতে ব্রাউজার ফর্ম সাবমিট না করে
    window.addEventListener('keydown', handleGlobalEnterKey, true);
    return () => {
      window.removeEventListener('keydown', handleGlobalEnterKey, true);
    };
  }, []);

  // If not authenticated, render login portal
  if (!isAuthenticated) {
    return <AuthModule />;
  }

  // Render role-specific dashboard or direct module
  const renderMainView = () => {
    switch (currentView as string) {
      case 'dashboard':
        if (currentUser.role === 'teacher') return <TeacherDashboard />;
        if (currentUser.role === 'student' || currentUser.role === 'parent') return <StudentParentDashboard />;
        if (currentUser.role === 'accountant') return <AccountantDashboard />;
        return <SuperAdminDashboard />;

      case 'students':
        return (
          <div className="p-4 sm:p-6 space-y-4">
            <CompleteAdmissionSystem initialSubTab="database" />
          </div>
        );

      case 'academic':
      case 'curriculum':
        return (
          <SafeErrorBoundary moduleName="একাডেমিক ব্যবস্থাপনা">
            <AcademicManagement />
          </SafeErrorBoundary>
        );

      case 'iht_medical':
        return (
          <SafeErrorBoundary moduleName="আইএইচটি ও মেডিকেল অটোমেশন (১৮ কোর্স)">
            <IHTMedicalAutomation18Module />
          </SafeErrorBoundary>
        );

      case 'bimdt_universal_print':
        return <CompleteBIMDTERPWithUniversalPrint />;

      case 'bimdt_master_erp':
        return <CompleteBIMDTERPMaster />;

      case 'universal_academic':
        return <UniversalAcademicModule />;

      case 'bimdt_standalone_app':
        return <CompleteBIMDTERPApp />;

      case 'bimdt_13oct':
      case 'oct13_erp':
      case 'stable_13oct':
        return <CompleteBimdtErpApp13Oct2026 />;

      case 'bimdt_14oct':
      case 'oct14_erp':
      case 'bimdt_compact':
        return <CompleteBimdErpApp14Oct2026 />;

      case 'expense_management':
        return (
          <div className="p-6 space-y-4">
            <ExpenseManagementModule />
          </div>
        );

      case 'manual_expense':
      case 'manual_multi_expense':
      case 'multi_expense_voucher':
        return (
          <div className="p-6 space-y-4">
            <ManualMultipleExpenseModule />
          </div>
        );

      case 'accounts_management':
        return (
          <div className="p-6 space-y-4">
            <AccountsIncomeExpenseModule />
          </div>
        );

      case 'financial_report':
        return (
          <div className="p-6 space-y-4">
            <FinancialReportModule />
          </div>
        );

      case 'leave_management':
        return (
          <div className="p-4 sm:p-6 space-y-4">
            <SafeErrorBoundary moduleName="ছুটি ও শৃঙ্খলাভঙ্গ ব্যবস্থাপনা">
              <LeaveDisciplineModule />
            </SafeErrorBoundary>
          </div>
        );

      case 'store_inventory':
        return (
          <div className="p-6 space-y-4">
            <SafeErrorBoundary moduleName="ষ্টোর ও ইনভেনটরি">
              <StoreInventoryView />
            </SafeErrorBoundary>
          </div>
        );

      case 'question_bank':
      case 'digital_question':
        return <DigitalQuestionBank />;

      case 'admissions':
      case 'admission':
      case 'complete_admission':
      case 'specialized_admission':
        return (
          <div className="p-4 sm:p-6 space-y-4">
            <CompleteAdmissionSystem />
          </div>
        );

      case 'attendance':
        return <AttendanceSystem />;

      case 'exams':
        return <ExamGradingSystem />;

      case 'finance':
      case 'fee_collection':
        return <FinanceManagement />;

      case 'library_catalog':
      case 'library':
        return (
          <div className="p-6 space-y-4">
            <SafeErrorBoundary moduleName="লাইব্রেরী ও ক্যাটালগ">
              <LibraryCatalogView />
            </SafeErrorBoundary>
          </div>
        );

      case 'hr':
      case 'employee_list':
        return <HRFacultyManagement />;

      case 'communications_notice':
      case 'communication':
        return (
          <SafeErrorBoundary moduleName="যোগাযোগ কেন্দ্র ও নোটিশ">
            <CommunicationCenter />
          </SafeErrorBoundary>
        );

      case 'design_spectra':
      case 'design_system':
        return (
          <SafeErrorBoundary moduleName="ডিজাইন সিস্টেম ও স্পেক্ট্রা">
            <DesignSystemShowcase />
          </SafeErrorBoundary>
        );

      case 'admin_console':
        return (
          <SafeErrorBoundary moduleName="অ্যাডমিন কনসোল ও কারিকুলাম">
            <AdminConfigurableERP />
          </SafeErrorBoundary>
        );

      case 'system_settings':
      case 'settings':
      case 'institute_settings':
        return (
          <SafeErrorBoundary moduleName="সিস্টেম সেটিংস">
            <SettingsModule onOpenDownloadModal={() => setIsDownloadModalOpen(true)} />
          </SafeErrorBoundary>
        );

      case 'database_backup':
      case 'backup':
        return (
          <SafeErrorBoundary moduleName="ডাটাবেজ ব্যাকআপ ও রিকভারি">
            <BackupManager />
          </SafeErrorBoundary>
        );

      default:
        return <SuperAdminDashboard />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans">
      {/* Navigation Sidebar (Strictly Dynamic Layout) */}
      <DynamicAdminSidebar
        onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Top Navbar */}
        <Navbar
          onOpenQuickActions={() => setIsQuickActionOpen(true)}
          onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
        />

        {/* Dynamic Main Workspace Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50 dark:bg-slate-950">
          <div className="max-w-7xl mx-auto">
            {/* Global Back / Forward & Feature Navigation Trail */}
            <NavigationHistoryBar />

            {/* Current Feature View */}
            {renderMainView()}
          </div>
        </main>
      </div>

      {/* Global Modals & Overlay Drawers */}
      <GlobalSearchModal />
      <NotificationDrawer />
      <PaymentGatewayModal />
      <QuickActionModal
        isOpen={isQuickActionOpen}
        onClose={() => setIsQuickActionOpen(false)}
      />
      <DownloadSourceModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
      />

      {/* Toast Notification Container */}
      {toasts && toasts.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto p-4 rounded-2xl shadow-2xl border flex items-start gap-3 max-w-sm animate-in slide-in-from-bottom-5 duration-300 ${
                toast.type === 'success'
                  ? 'bg-emerald-950 text-white border-emerald-700/60'
                  : toast.type === 'error'
                  ? 'bg-rose-950 text-white border-rose-700/60'
                  : 'bg-slate-900 text-white border-slate-700/60'
              }`}
            >
              {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />}
              {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />}
              {toast.type === 'info' && <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />}
              {toast.type === 'warning' && <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />}

              <div className="flex-1 text-xs">
                <div className="font-bold text-sm leading-tight">{toast.title}</div>
                <p className="opacity-90 mt-0.5 leading-relaxed">{toast.message}</p>
              </div>

              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StartupLoginGate>
      <AppProvider>
        <ERPAppContent />
      </AppProvider>
    </StartupLoginGate>
  );
}
