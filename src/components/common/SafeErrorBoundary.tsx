import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  moduleName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class SafeErrorBoundary extends React.Component<Props, State> {
  state: State = {
    hasError: false,
    error: null
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("SafeErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    (this as any).setState({ hasError: false, error: null });
  };

  render() {
    const { hasError } = (this as any).state;
    const { children, fallback, moduleName } = (this as any).props;

    if (hasError) {
      if (fallback) {
        return fallback;
      }
      return (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-lg space-y-4 my-4">
          <div className="flex items-center gap-3 text-rose-600">
            <AlertTriangle className="w-6 h-6 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {moduleName || "মডিউল"} লোড করতে সাময়িক ত্রুটি হয়েছে
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                ডাটা ফরম্যাট বা মেমোরি সংক্রান্ত ত্রুটি প্রতিরোধ করা হয়েছে। নিচে ক্লিক করে পুনরায় লোড করুন।
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <RotateCcw size={14} /> পুনরায় চেষ্টা করুন
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold hover:bg-slate-200 cursor-pointer transition"
            >
              পেজ রিফ্রেশ করুন
            </button>
          </div>
        </div>
      );
    }

    return children;
  }
}

export default SafeErrorBoundary;
