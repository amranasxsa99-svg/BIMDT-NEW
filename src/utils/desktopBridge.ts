export interface BimdtElectronAPI {
  isElectron: boolean;
  platform: string;
  getAppVersion: () => Promise<string>;
  getAppInfo: () => Promise<{
    name: string;
    title: string;
    version: string;
    platform: string;
    arch: string;
    electronVersion: string;
    edition: 'installed' | 'portable';
    isPortable: boolean;
    dbPath: string;
    dataDir: string;
    backupDir: string;
  }>;
  toggleFullscreen: () => Promise<boolean>;
  printCurrentWindow: (options?: { pageSize?: string; landscape?: boolean }) => Promise<boolean>;
  exportPdf: (options?: { fileName?: string; pageSize?: string; landscape?: boolean }) => Promise<{
    ok: boolean;
    canceled?: boolean;
    filePath?: string;
    sizeBytes?: number;
  }>;
  db: {
    getStats: () => Promise<any>;
    kvGetAll: () => Promise<Record<string, string>>;
    kvSet: (key: string, value: string) => Promise<{ ok: boolean; key?: string }>;
    kvSyncAll: (snapshot: Record<string, string>) => Promise<{ ok: boolean; syncedKeys?: number }>;
    verifyUser: (username: string, password: string) => Promise<{ valid: boolean; user?: any }>;
  };
  backup: {
    create: () => Promise<{ ok: boolean; canceled?: boolean; filePath?: string; sizeBytes?: number; error?: string }>;
    auto: () => Promise<{ ok: boolean; filePath?: string }>;
    list: () => Promise<any[]>;
    restore: () => Promise<{ ok: boolean; canceled?: boolean; error?: string; kvSnapshot?: Record<string, string> }>;
  };
  files: {
    save: (payload: {
      defaultName: string;
      content: string;
      encoding?: 'utf8' | 'base64';
      filters?: Array<{ name: string; extensions: string[] }>;
    }) => Promise<{ ok: boolean; canceled?: boolean; filePath?: string }>;
    openDataFolder: () => Promise<boolean>;
  };
}

declare global {
  interface Window {
    electronAPI?: BimdtElectronAPI;
  }
}

export function isDesktopApp(): boolean {
  return typeof window !== 'undefined' && Boolean(window.electronAPI?.isElectron);
}

/**
 * Mirrors browser localStorage mutations into the embedded local SQLite database
 * when running inside the offline Windows desktop (.exe) application.
 * Safe no-op in web preview environments.
 */
export async function initializeDesktopSqliteSync(): Promise<void> {
  if (!isDesktopApp() || !window.electronAPI) return;
  const api = window.electronAPI;

  try {
    const dbSnapshot = await api.db.kvGetAll();
    const dbKeys = Object.keys(dbSnapshot || {});

    // On portable USB transfer or fresh install restore, hydrate localStorage from SQLite
    if (dbKeys.length > 0 && window.localStorage.length === 0) {
      dbKeys.forEach((key) => {
        try {
          window.localStorage.setItem(key, dbSnapshot[key]);
        } catch {
          // Ignore quota errors
        }
      });
      window.dispatchEvent(new Event('storage'));
    } else if (window.localStorage.length > 0) {
      // Push existing local data into SQLite transactionally so relational tables stay synced
      const currentSnapshot: Record<string, string> = {};
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (!key) continue;
        const val = window.localStorage.getItem(key);
        if (val !== null) currentSnapshot[key] = val;
      }
      await api.db.kvSyncAll(currentSnapshot);
    }

    // Patch Storage.prototype.setItem once so subsequent writes auto-persist to SQLite
    const patchedFlag = '__BIMDT_SQLITE_PATCHED__';
    if (!(window as any)[patchedFlag]) {
      (window as any)[patchedFlag] = true;
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function patchedSetItem(key: string, value: string) {
        originalSetItem.call(this, key, value);
        if (this === window.localStorage && window.electronAPI?.db) {
          window.electronAPI.db.kvSet(String(key), String(value)).catch(() => {});
        }
      };
    }
  } catch {
    // Never block startup if SQLite sync encounters a transient error
  }
}
