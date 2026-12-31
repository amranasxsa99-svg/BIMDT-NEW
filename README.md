# BIMDT ERP – Offline Windows Desktop Edition

**ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি**  
Standalone, fully offline Windows desktop ERP built with **Electron**, **React**, **Vite**, **SQLite (`sql.js` WASM)**, and **Electron Builder**.

## Version & Build Matrix

- **Version:** `1.0.0`
- **Database:** Embedded SQLite 3 (`sql.js` WASM — pure WebAssembly, zero native C++ rebuilds across x64 and IA32)
- **Bundled Offline Bengali Font:** `@fontsource/hind-siliguri` (400/500/600/700) + system fallback (`SolaimanLipi`, `Nikosh`, `Kalpurush`)
- **Offline Data Paths:**
  - Installed Edition: `%LOCALAPPDATA%\BIMDT_ERP\data\bimdt_erp.sqlite`
  - Portable Edition: `.\BIMDT_Data\data\bimdt_erp.sqlite`

| Architecture | Installer | Portable | Config File |
| --- | --- | --- | --- |
| Windows 64-bit (`x64`) | `BIMDT_ERP_Setup_x64.exe` | `BIMDT_ERP_Portable_x64.exe` | `electron-builder.x64.json` |
| Windows 32-bit (`x86 / IA32`) | `BIMDT_ERP_Setup_x86.exe` | `BIMDT_ERP_Portable_x86.exe` | `electron-builder.x86.json` |

## Important Environment Note

This container runs **Linux x86_64** without Windows, Wine, or NSIS (`makensis`). Therefore, actual Windows `.exe` binaries cannot be compiled or runtime-tested on Windows inside this sandbox. Run the included Windows build scripts on a Windows 10/11 PC to produce and verify all four genuine `.exe` binaries:

```bat
Build_BIMDT_EXE.bat
```

Or via npm scripts:

```bash
npm run dist:win:x64   # Windows 64-bit Installer + Portable
npm run dist:win:x86   # Windows 32-bit (IA32) Installer + Portable
npm run dist:win:all   # Both architectures
```

## Security & Architecture Highlights

- Electron `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, restricted `preload.cjs` IPC allowlist
- Salted `crypto.scryptSync` + `timingSafeEqual` user password hashing inside SQLite `users` table
- Parameterized SQLite queries, transactional writes (`BEGIN`/`COMMIT`/`ROLLBACK`), atomic `.tmp` rename persistence
- Automatic daily SQLite backup (14-day retention) + manual USB backup + integrity-checked restore with safety pre-restore snapshot
- Offline external font CDN request blocking in Electron session
- Native `Ctrl+P` printing, F11 full-screen toggle, offline A4 PDF export (`printToPDF`), and native file Save/Open dialogs

## Documentation (Bengali)

- [ইনস্টলেশন গাইড](documentation/INSTALLATION_GUIDE_BN.md)
- [পোর্টেবল ও USB গাইড](documentation/PORTABLE_GUIDE_BN.md)
- [ব্যাকআপ ও রিস্টোর গাইড](documentation/BACKUP_RESTORE_GUIDE_BN.md)
- [সমস্যা সমাধান গাইড](documentation/TROUBLESHOOTING_BN.md)
