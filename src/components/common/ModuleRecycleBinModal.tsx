import React, { useState, useEffect, useMemo } from 'react';
import {
  FolderArchive,
  RotateCcw,
  Trash2,
  X,
  Search,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Tag,
  Info,
} from 'lucide-react';
import {
  TrashRecord,
  getTrashRecords,
  removeFromTrash,
  clearModuleTrash,
} from '../../utils/recycleBinStorage';

interface ModuleRecycleBinModalProps {
  isOpen: boolean;
  onClose: () => void;
  moduleKey: string;
  moduleTitle: string;
  onRestore: (record: TrashRecord) => boolean | void | Promise<boolean | void>;
  onPermanentDelete?: (recordId: string) => void;
}

export const ModuleRecycleBinModal: React.FC<ModuleRecycleBinModalProps> = ({
  isOpen,
  onClose,
  moduleKey,
  moduleTitle,
  onRestore,
  onPermanentDelete,
}) => {
  const [items, setItems] = useState<TrashRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Load records
  const loadRecords = () => {
    const list = getTrashRecords(moduleKey);
    setItems(list);
  };

  useEffect(() => {
    if (isOpen) {
      loadRecords();
      setSearchQuery('');
      setFeedback(null);
      setItemToDelete(null);
      setConfirmClearAll(false);
    }
  }, [isOpen, moduleKey]);

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.moduleKey === moduleKey) {
        loadRecords();
      }
    };
    window.addEventListener('bimdt_trash_updated', handleUpdate);
    return () => window.removeEventListener('bimdt_trash_updated', handleUpdate);
  }, [moduleKey]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q)) ||
        item.id.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const handleRestore = async (record: TrashRecord) => {
    try {
      const result = await onRestore(record);
      // If the consumer returned false, do not remove from trash
      if (result === false) {
        setFeedback({ message: 'রিস্টোর সম্পন্ন করা যায়নি।', type: 'error' });
        return;
      }
      removeFromTrash(moduleKey, record.id);
      loadRecords();
      setFeedback({
        message: `"${record.title}" সফলভাবে মূল ডাটাবেজে রিস্টোর করা হয়েছে!`,
        type: 'success',
      });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err) {
      console.error('Error during restore:', err);
      setFeedback({ message: 'রিস্টোর করার সময় সমস্যা হয়েছে।', type: 'error' });
    }
  };

  const handlePermanentDelete = (recordId: string) => {
    removeFromTrash(moduleKey, recordId);
    if (onPermanentDelete) {
      onPermanentDelete(recordId);
    }
    loadRecords();
    setItemToDelete(null);
    setFeedback({
      message: 'রেকর্ডটি স্থায়ীভাবে মুছে ফেলা হয়েছে।',
      type: 'info',
    });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleClearAll = () => {
    clearModuleTrash(moduleKey);
    loadRecords();
    setConfirmClearAll(false);
    setFeedback({
      message: 'ট্র্যাশ ফোল্ডারের সকল তথ্য স্থায়ীভাবে মুছে ফেলা হয়েছে।',
      type: 'info',
    });
    setTimeout(() => setFeedback(null), 3500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4.5 bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-sm border border-white/20">
              <FolderArchive className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold tracking-tight">
                  {moduleTitle} - ট্র্যাশ ফোল্ডার (রিস্টোর বিন)
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-xs font-black shadow-sm">
                  {items.length} টি রেকর্ড
                </span>
              </div>
              <p className="text-xs text-amber-100/90 mt-0.5">
                অপসারিত যেকোনো তথ্য যেকোনো সময় পূর্বাবস্থায় ফিরিয়ে নিতে পারেন
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer"
            title="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`px-6 py-2.5 flex items-center gap-2 text-xs font-semibold ${
              feedback.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-b border-emerald-200 dark:border-emerald-800'
                : feedback.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-b border-rose-200 dark:border-rose-800'
                : 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border-b border-blue-200 dark:border-blue-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : feedback.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Search & Actions Bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ট্র্যাশ থেকে নাম, কোড বা বিবরণ খুঁজুন..."
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none dark:text-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && !confirmClearAll && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>সবগুলো স্থায়ীভাবে মুছুন</span>
              </button>
            )}

            {confirmClearAll && (
              <div className="flex items-center gap-2 bg-rose-100 dark:bg-rose-950/80 px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-700 animate-in fade-in">
                <span className="text-xs text-rose-800 dark:text-rose-200 font-bold">সব মুছে ফেলবেন?</span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-2.5 py-1 bg-rose-600 text-white rounded text-xs font-bold hover:bg-rose-700 transition"
                >
                  হ্যাঁ, নিশ্চিত
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded text-xs font-medium hover:bg-slate-300"
                >
                  না
                </button>
              </div>
            )}
          </div>
        </div>

        {/* List Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-3 flex-1 min-h-[280px]">
          {filteredItems.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <FolderArchive className="w-8 h-8 opacity-70" />
              </div>
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                {items.length === 0
                  ? 'ট্র্যাশ ফোল্ডার বর্তমানে সম্পূর্ণ খালি'
                  : 'অনুসন্ধানের সাথে কোনো রেকর্ড মেলেনি'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
                {items.length === 0
                  ? `"${moduleTitle}" মডিউলে অপসারিত কোনো রেকর্ড নেই। আপনি যখন কোনো ডাটা ডিলিট করবেন, তখন তা প্রথমে এই ট্র্যাশ বিনে জমা হবে।`
                  : 'ভিন্ন নাম বা কোড দিয়ে পুনরায় অনুসন্ধান করুন।'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-400 dark:hover:border-amber-600 transition shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-700">
                        {item.id}
                      </span>
                      {item.category && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          <Tag className="w-3 h-3" />
                          {item.category}
                        </span>
                      )}
                      {item.badge && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {item.title}
                    </h5>

                    {item.subtitle && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {item.subtitle}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 dark:text-slate-500 pt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        ডিলিট হয়েছে: {item.deletedAt}
                      </span>
                      {item.deletedBy && (
                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <ShieldCheck className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                          {item.deletedBy}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleRestore(item)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                      title="মূল ডাটাবেজে সক্রিয় অবস্থায় ফিরিয়ে দিন"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>🔄 রিস্টোর করুন</span>
                    </button>

                    {itemToDelete === item.id ? (
                      <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/60 p-1 rounded-lg border border-rose-300">
                        <span className="text-[11px] text-rose-700 font-bold px-1">স্থায়ী মুছবেন?</span>
                        <button
                          type="button"
                          onClick={() => handlePermanentDelete(item.id)}
                          className="px-2 py-1 bg-rose-600 text-white rounded text-[11px] font-bold hover:bg-rose-700"
                        >
                          হ্যাঁ
                        </button>
                        <button
                          type="button"
                          onClick={() => setItemToDelete(null)}
                          className="px-1.5 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded text-[11px]"
                        >
                          না
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setItemToDelete(item.id)}
                        className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                        title="চিরতরে মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>স্থায়ীভাবে মুছুন</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div>
            <span>মোট সংরক্ষিত: </span>
            <strong className="text-slate-800 dark:text-slate-200">{items.length}</strong>
            <span> টি আইটেম</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold transition cursor-pointer"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
