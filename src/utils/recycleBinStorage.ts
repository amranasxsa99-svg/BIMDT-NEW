/**
 * BIMDT ERP - Universal Recycle Bin Storage Utility
 * Manages soft-deleted records, restore operations, permanent purge, and live synchronization.
 */

export interface TrashRecord<T = any> {
  id: string;
  moduleKey: string;
  title: string;
  subtitle?: string;
  badge?: string;
  category?: string;
  deletedAt: string;
  deletedBy?: string;
  originalData: T;
}

export const getTrashStorageKey = (moduleKey: string): string => {
  return `bimdt_trash_${moduleKey}`;
};

export const getTrashRecords = <T = any>(moduleKey: string): TrashRecord<T>[] => {
  try {
    const raw = localStorage.getItem(getTrashStorageKey(moduleKey));
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Failed to read trash for ${moduleKey}:`, e);
    return [];
  }
};

export const saveTrashRecords = <T = any>(moduleKey: string, records: TrashRecord<T>[]): void => {
  try {
    localStorage.setItem(getTrashStorageKey(moduleKey), JSON.stringify(records));
    // Dispatch reactive update event
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('bimdt_trash_updated', { detail: { moduleKey, count: records.length } }));
    }
  } catch (e) {
    console.error(`Failed to save trash for ${moduleKey}:`, e);
  }
};

export const addToTrash = <T = any>(
  moduleKey: string,
  item: {
    id: string;
    title: string;
    subtitle?: string;
    badge?: string;
    category?: string;
    originalData: T;
    deletedBy?: string;
  }
): TrashRecord<T> => {
  const current = getTrashRecords<T>(moduleKey);
  const now = new Date();
  const formattedTime = now.toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }) + ' - ' + now.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });

  const newRecord: TrashRecord<T> = {
    id: item.id || `TRASH-${Date.now()}`,
    moduleKey,
    title: item.title,
    subtitle: item.subtitle,
    badge: item.badge,
    category: item.category,
    deletedAt: formattedTime,
    deletedBy: item.deletedBy || 'অধ্যক্ষ ও প্রধান প্রশাসক (ডা. মোস্তাফিজুর রহমান)',
    originalData: item.originalData,
  };

  // Prepend so latest appears first
  const updated = [newRecord, ...current.filter((r) => r.id !== newRecord.id)];
  saveTrashRecords(moduleKey, updated);
  return newRecord;
};

export const removeFromTrash = (moduleKey: string, recordId: string): TrashRecord | null => {
  const current = getTrashRecords(moduleKey);
  const target = current.find((r) => r.id === recordId) || null;
  const filtered = current.filter((r) => r.id !== recordId);
  saveTrashRecords(moduleKey, filtered);
  return target;
};

export const clearModuleTrash = (moduleKey: string): void => {
  saveTrashRecords(moduleKey, []);
};

export const getTrashCount = (moduleKey: string): number => {
  try {
    const records = getTrashRecords(moduleKey);
    return records.length;
  } catch {
    return 0;
  }
};
