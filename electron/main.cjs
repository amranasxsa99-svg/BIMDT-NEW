const { app, BrowserWindow, shell, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { LocalSqliteDatabase } = require('./database.cjs');

// Set stable app name so Windows stores installed data cleanly under %LOCALAPPDATA%/BIMDT_ERP
app.setName('BIMDT-ERP');

const APP_TITLE = 'BIMDT ERP - ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি';
const OFFLINE_PARTITION = 'persist:bimdt_erp_permanent_offline_db';
const PROJECT_ROOT = path.join(__dirname, '..');

let mainWindow = null;
let sqliteDb = null;

function resolveAppIconPath() {
  const icoPath = path.join(PROJECT_ROOT, 'icons', 'icon.ico');
  const pngPath = path.join(PROJECT_ROOT, 'icons', 'icon.png');
  if (process.platform === 'win32' && fs.existsSync(icoPath)) return icoPath;
  if (fs.existsSync(pngPath)) return pngPath;
  return undefined;
}

// Enforce single instance so launching again focuses the running desktop window
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.focus();
    }
  });
}

function attachWindowShortcuts(win) {
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;

    // Ctrl+P / Cmd+P -> native print dialog
    if ((input.control || input.meta) && input.key.toLowerCase() === 'p') {
      event.preventDefault();
      win.webContents.print({ silent: false, printBackground: true });
      return;
    }

    // F11 -> Full-screen toggle
    if (input.key === 'F11') {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });
}

function createMainWindow() {
  const preloadPath = path.join(__dirname, 'preload.cjs');
  const iconPath = resolveAppIconPath();

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    title: APP_TITLE,
    icon: iconPath,
    autoHideMenuBar: true,
    show: false,
    backgroundColor: '#020617',
    webPreferences: {
      preload: preloadPath,
      partition: OFFLINE_PARTITION,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      webviewTag: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  // Preserve institutional title on desktop window frame
  mainWindow.on('page-title-updated', (event) => {
    event.preventDefault();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setTitle(APP_TITLE);
    }
  });

  mainWindow.once('ready-to-show', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.maximize();
      mainWindow.show();
    }
  });

  attachWindowShortcuts(mainWindow);

  // Allow offline print preview windows (receipts, statements, certificates)
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!url || url === 'about:blank' || url.startsWith('file://') || url.startsWith('blob:')) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 1024,
          height: 768,
          title: `${APP_TITLE} - প্রিন্ট প্রিভিউ`,
          icon: iconPath,
          autoHideMenuBar: true,
          backgroundColor: '#ffffff',
          webPreferences: {
            preload: preloadPath,
            partition: OFFLINE_PARTITION,
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
          },
        },
      };
    }

    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url).catch(() => {});
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('did-create-window', (childWindow) => {
    childWindow.setMenuBarVisibility(false);
    attachWindowShortcuts(childWindow);
  });

  // Restrict navigation strictly to local offline bundle
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    const devUrl = process.env.VITE_DEV_SERVER_URL;
    const isAllowedLocal =
      targetUrl.startsWith('file://') ||
      targetUrl.startsWith('blob:') ||
      (devUrl && targetUrl.startsWith(devUrl));
    if (!isAllowedLocal) {
      event.preventDefault();
      if (targetUrl.startsWith('http://') || targetUrl.startsWith('https://')) {
        shell.openExternal(targetUrl).catch(() => {});
      }
    }
  });

  // Block external resource fetches gracefully when offline
  mainWindow.webContents.session.webRequest.onBeforeRequest(
    { urls: ['https://fonts.googleapis.com/*', 'https://fonts.gstatic.com/*', 'https://fonts.maateen.me/*'] },
    (_details, callback) => callback({ cancel: true })
  );

  // Load compiled offline bundle via file://
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(PROJECT_ROOT, 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers() {
  ipcMain.handle('bimdt:get-app-version', () => app.getVersion());

  ipcMain.handle('bimdt:get-app-info', () => {
    const stats = sqliteDb ? sqliteDb.getStats() : null;
    return {
      name: 'BIMDT ERP',
      title: APP_TITLE,
      version: app.getVersion(),
      platform: process.platform,
      arch: process.arch,
      electronVersion: process.versions.electron,
      edition: stats?.edition || 'installed',
      isPortable: stats?.isPortable || false,
      dbPath: stats?.dbPath || '',
      dataDir: stats?.dataDir || '',
      backupDir: stats?.backupDir || '',
    };
  });

  ipcMain.handle('bimdt:toggle-fullscreen', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win.isDestroyed()) return false;
    const next = !win.isFullScreen();
    win.setFullScreen(next);
    return next;
  });

  ipcMain.handle('bimdt:print-current-window', async (event, options) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win.isDestroyed()) return false;
    const safeOptions = {
      silent: false,
      printBackground: true,
      pageSize: options?.pageSize || 'A4',
      landscape: Boolean(options?.landscape),
    };
    return new Promise((resolve) => {
      win.webContents.print(safeOptions, (success) => {
        resolve(Boolean(success));
      });
    });
  });

  ipcMain.handle('bimdt:export-pdf', async (event, options) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win.isDestroyed()) return { ok: false };
    const defaultName = String(options?.fileName || `BIMDT_ERP_Report_${new Date().toISOString().slice(0, 10)}.pdf`)
      .replace(/[<>:"/\\|?*]/g, '_');
    const result = await dialog.showSaveDialog(win, {
      title: 'PDF ফাইল সংরক্ষণ করুন',
      defaultPath: path.join(sqliteDb?.dirs.exportDir || app.getPath('documents'), defaultName),
      filters: [{ name: 'PDF Document', extensions: ['pdf'] }],
    });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };

    const pdfBuffer = await win.webContents.printToPDF({
      printBackground: true,
      pageSize: options?.pageSize || 'A4',
      landscape: Boolean(options?.landscape),
    });
    fs.writeFileSync(result.filePath, pdfBuffer);
    return { ok: true, filePath: result.filePath, sizeBytes: pdfBuffer.length };
  });

  // SQLite database handlers (restricted allowlist, parameterized queries only)
  ipcMain.handle('bimdt:db-get-stats', () => {
    if (!sqliteDb) return null;
    return sqliteDb.getStats();
  });

  ipcMain.handle('bimdt:db-kv-get-all', () => {
    if (!sqliteDb) return {};
    return sqliteDb.kvGetAll();
  });

  ipcMain.handle('bimdt:db-kv-set', (_event, key, value) => {
    if (!sqliteDb) return { ok: false };
    return sqliteDb.kvSet(key, value);
  });

  ipcMain.handle('bimdt:db-kv-sync-all', (_event, snapshot) => {
    if (!sqliteDb) return { ok: false };
    return sqliteDb.kvSyncAll(snapshot);
  });

  ipcMain.handle('bimdt:db-verify-user', (_event, username, password) => {
    if (!sqliteDb) return { valid: false };
    return sqliteDb.verifyUserCredentials(username, password);
  });

  // Local backup & verified restore handlers
  ipcMain.handle('bimdt:backup-create', async (event) => {
    if (!sqliteDb) return { ok: false, error: 'Database not initialized' };
    const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const defaultName = `BIMDT_ERP_Backup_${stamp}.sqlite`;
    const saveResult = await dialog.showSaveDialog(win, {
      title: 'ডাটাবেজ ব্যাকআপ সংরক্ষণ করুন (USB বা লোকাল ড্রাইভ)',
      defaultPath: path.join(sqliteDb.dirs.backupDir, defaultName),
      filters: [{ name: 'BIMDT SQLite Backup', extensions: ['sqlite', 'db'] }],
    });
    if (saveResult.canceled || !saveResult.filePath) return { ok: false, canceled: true };
    return sqliteDb.createBackupToPath(saveResult.filePath, 'manual');
  });

  ipcMain.handle('bimdt:backup-auto', () => {
    if (!sqliteDb) return { ok: false };
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const target = path.join(sqliteDb.dirs.backupDir, `BIMDT_ERP_AutoBackup_${stamp}.sqlite`);
    return sqliteDb.createBackupToPath(target, 'auto');
  });

  ipcMain.handle('bimdt:backup-list', () => {
    if (!sqliteDb) return [];
    return sqliteDb.listBackups();
  });

  ipcMain.handle('bimdt:backup-restore', async (event) => {
    if (!sqliteDb) return { ok: false, error: 'Database not initialized' };
    const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
    const openResult = await dialog.showOpenDialog(win, {
      title: 'ব্যাকআপ ফাইল নির্বাচন করুন',
      defaultPath: sqliteDb.dirs.backupDir,
      properties: ['openFile'],
      filters: [{ name: 'BIMDT SQLite Backup', extensions: ['sqlite', 'db'] }],
    });
    if (openResult.canceled || !openResult.filePaths[0]) return { ok: false, canceled: true };

    const chosenPath = openResult.filePaths[0];
    const validation = sqliteDb.validateBackupFile(chosenPath);
    if (!validation.valid) {
      await dialog.showMessageBox(win, {
        type: 'error',
        title: 'অবৈধ ব্যাকআপ ফাইল',
        message: validation.reason,
        buttons: ['ঠিক আছে'],
      });
      return { ok: false, error: validation.reason };
    }

    const confirm = await dialog.showMessageBox(win, {
      type: 'warning',
      title: 'ডাটাবেজ রিস্টোর নিশ্চিতকরণ',
      message: 'আপনি কি নিশ্চিতভাবে এই ব্যাকআপটি রিস্টোর করতে চান?',
      detail: `ফাইল: ${path.basename(chosenPath)}\nসাইজ: ${Math.round(validation.sizeBytes / 1024)} KB\n\nনিরাপত্তার জন্য বর্তমান ডাটাবেজের একটি প্রি-রিস্টোর ব্যাকআপ স্বয়ংক্রিয়ভাবে সংরক্ষণ করা হবে।`,
      buttons: ['রিস্টোর নিশ্চিত করুন', 'বাতিল'],
      defaultId: 1,
      cancelId: 1,
    });
    if (confirm.response !== 0) return { ok: false, canceled: true };

    return sqliteDb.restoreFromBackupFile(chosenPath);
  });

  ipcMain.handle('bimdt:files-save', async (event, payload) => {
    const win = BrowserWindow.fromWebContents(event.sender) || mainWindow;
    const safeName = String(payload?.defaultName || 'export.txt').replace(/[<>:"/\\|?*]/g, '_');
    const result = await dialog.showSaveDialog(win, {
      title: 'ফাইল সংরক্ষণ করুন',
      defaultPath: path.join(sqliteDb?.dirs.exportDir || app.getPath('documents'), safeName),
      filters: Array.isArray(payload?.filters) ? payload.filters : undefined,
    });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };

    if (payload?.encoding === 'base64') {
      fs.writeFileSync(result.filePath, Buffer.from(String(payload.content || ''), 'base64'));
    } else {
      fs.writeFileSync(result.filePath, String(payload?.content || ''), 'utf8');
    }
    return { ok: true, filePath: result.filePath };
  });

  ipcMain.handle('bimdt:open-data-folder', async () => {
    if (!sqliteDb) return false;
    await shell.openPath(sqliteDb.dirs.baseDir);
    return true;
  });
}

app.whenReady().then(async () => {
  try {
    sqliteDb = new LocalSqliteDatabase(app, PROJECT_ROOT);
    await sqliteDb.init();
  } catch (err) {
    dialog.showErrorBox(
      'BIMDT ERP Database Error',
      `লোকাল SQLite ডাটাবেজ চালু করা যায়নি:\n${err.message}`
    );
  }

  registerIpcHandlers();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('before-quit', () => {
  if (sqliteDb) {
    sqliteDb.close();
    sqliteDb = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
