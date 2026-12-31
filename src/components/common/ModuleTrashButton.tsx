import React, { useState, useEffect } from 'react';
import { Folder, FolderArchive } from 'lucide-react';
import { getTrashCount } from '../../utils/recycleBinStorage';

interface ModuleTrashButtonProps {
  moduleKey: string;
  onClick: () => void;
  className?: string;
  label?: string;
}

export const ModuleTrashButton: React.FC<ModuleTrashButtonProps> = ({
  moduleKey,
  onClick,
  className = '',
  label = 'ট্র্যাশ ফোল্ডার (রিস্টোর বিন)',
}) => {
  const [count, setCount] = useState<number>(() => getTrashCount(moduleKey));

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.moduleKey === moduleKey) {
        setCount(getTrashCount(moduleKey));
      }
    };

    window.addEventListener('bimdt_trash_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('bimdt_trash_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [moduleKey]);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-all font-semibold text-xs sm:text-sm shadow-sm cursor-pointer select-none active:scale-[0.98] ${className}`}
      title={`${label} খুলুন (${count}টি অপসারিত আইটেম)`}
    >
      <FolderArchive className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
      <span>📁 {label}</span>
      <span
        className={`px-2 py-0.5 text-xs font-bold rounded-full transition-all ${
          count > 0
            ? 'bg-rose-600 text-white shadow-sm ring-1 ring-rose-400 animate-pulse'
            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
        }`}
      >
        {count}
      </span>
    </button>
  );
};
