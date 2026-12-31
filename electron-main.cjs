const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

// Set application name so Windows stores persistent offline database cleanly under %APPDATA%/BIMDT-ERP
app.setName('BIMDT-ERP');

const APP_TITLE = 'BIMDT ERP - Bhairab Institute of Medical & Dental Technology';
const OFFLINE_PARTITION = 'persist:bimdt_erp_permanent_offline_db';

let mainWindow = null;

// Enforce single instance so double-clicking the desktop icon focuses the active window
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.focus();
    }
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 768,
    minWidth: 1024,
    minHeight: 680,
    title: APP_TITLE,
    autoHideMenuBar: true,
    show: false,
    backgroundColor: '#0f172a',
    webPreferences: {
      partition: OFFLINE_PARTITION,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      devTools: true,
      spellcheck: false,
    },
  });

  // Hide default menu bar cleanly while keeping Alt-toggle available if needed
  mainWindow.setMenuBarVisibility(false);

  // Keep the official Bengali window title even after document <title> updates
  mainWindow.on('page-title-updated', (event) => {
    event.preventDefault();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setTitle(APP_TITLE);
    }
  });

  // Show window smoothly once first paint is ready
  mainWindow.once('ready-to-show', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
    }
  });

  // Support direct native printing (window.print()) & offline print preview popups cleanly
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Allow internal print-preview popups (about:blank or file://) as clean printable Electron windows
    if (!url || url === 'about:blank' || url.startsWith('file://') || url.startsWith('blob:')) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 1024,
          height: 768,
          title: `${APP_TITLE} - প্রিন্ট প্রিভিউ`,
          autoHideMenuBar: true,
          backgroundColor: '#ffffff',
          webPreferences: {
            partition: OFFLINE_PARTITION,
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false,
          },
        },
      };
    }

    // Open external web links in the OS default browser instead of navigating inside the ERP window
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url).catch(() => {});
    }
    return { action: 'deny' };
  });

  // Ensure print preview child windows have clean menu bar and full native printing support
  mainWindow.webContents.on('did-create-window', (childWindow) => {
    childWindow.setMenuBarVisibility(false);
    childWindow.webContents.on('before-input-event', (event, input) => {
      if ((input.control || input.meta) && input.key.toLowerCase() === 'p') {
        event.preventDefault();
        childWindow.webContents.print({ silent: false, printBackground: true });
      }
    });
  });

  // Enable Ctrl+P native print dialog directly inside the main desktop window
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if ((input.control || input.meta) && input.key.toLowerCase() === 'p') {
      event.preventDefault();
      mainWindow.webContents.print({ silent: false, printBackground: true });
    }
  });

  // Load compiled offline production bundle from dist/index.html
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
