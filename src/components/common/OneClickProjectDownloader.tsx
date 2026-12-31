import React, { useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { DownloadCloud, CheckCircle2, Loader2 } from "lucide-react";

export function OneClickProjectDownloader() {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleOneClickDownload = async () => {
    setIsDownloading(true);
    const zip = new JSZip();

    // ১. package.json ফাইল
    const packageJsonContent = {
      name: "bimdt-management-system",
      private: true,
      version: "1.0.0",
      type: "module",
      scripts: {
        dev: "vite",
        build: "vite build",
        preview: "vite preview"
      },
      dependencies: {
        react: "^18.2.0",
        "react-dom": "^18.2.0",
        "lucide-react": "^0.344.0",
        docx: "^8.5.0",
        "file-saver": "^2.0.5",
        jszip: "^3.10.1"
      },
      devDependencies: {
        "@vitejs/plugin-react": "^4.2.1",
        autoprefixer: "^10.4.18",
        postcss: "^8.4.35",
        tailwindcss: "^3.4.1",
        vite: "^5.1.4"
      }
    };
    zip.file("package.json", JSON.stringify(packageJsonContent, null, 2));

    // ২. index.html ফাইল
    const indexHtmlContent = `<!DOCTYPE html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BIMDT 01 Management System</title>
  </head>
  <body class="bg-slate-100 font-sans">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`;
    zip.file("index.html", indexHtmlContent);

    // ৩. vite.config.js ফাইল
    const viteConfigContent = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});`;
    zip.file("vite.config.js", viteConfigContent);

    // ৪. tailwind.config.js ফাইল
    const tailwindConfigContent = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`;
    zip.file("tailwind.config.js", tailwindConfigContent);

    // ৫. src/main.jsx ফাইল
    const mainJsxContent = `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`;
    const srcFolder = zip.folder("src");
    srcFolder?.file("main.jsx", mainJsxContent);

    // ৬. src/index.css ফাইল
    const indexCssContent = `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  font-family: 'Kalpurush', 'Nikosh', sans-serif;
}`;
    srcFolder?.file("index.css", indexCssContent);

    // ৭. src/App.jsx ফাইল (প্রজেক্ট সরাসরি চালু হওয়ার জন্য সম্পূর্ণ রেডি কোড)
    const appJsxContent = `import React, { useState } from "react";
import { Building2, Users, GraduationCap, DollarSign, Calendar, BookOpen, ShieldCheck, Download } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <header className="bg-emerald-700 text-white shadow-md p-4 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black text-xl">
              B
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg">ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি</h1>
              <p className="text-xs text-emerald-100">BIMDT Management System ERP (Standalone Local Edition)</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="bg-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-600">শিক্ষাবর্ষ: ২০২৬-২০২৭</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="p-6 bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-2xl shadow-sm">
          <h2 className="text-xl font-bold mb-2">স্বাগতম BIMDT ম্যানেজমেন্ট সিস্টেমে</h2>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl">
            আপনার লোকাল পিসিতে সফলভাবে প্রজেক্টটি রান হয়েছে! এখানে শিক্ষার্থী ভর্তি, ফি আদায়, শিক্ষক হাজিরা, গ্রেডিং ও হিসাবরক্ষণ পরিচালনা করুন।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Users size={24} />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">মোট শিক্ষার্থী</div>
              <div className="text-xl font-bold text-slate-900">৪৫০+ জন</div>
            </div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <GraduationCap size={24} />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">ফ্যাকাল্টি ও শিক্ষক</div>
              <div className="text-xl font-bold text-slate-900">২৮ জন</div>
            </div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <BookOpen size={24} />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">মেডিকেল কোর্স</div>
              <div className="text-xl font-bold text-slate-900">৬ টি ডিপ্লোমা</div>
            </div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <DollarSign size={24} />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">ফি আদায় ও ভাউচার</div>
              <div className="text-xl font-bold text-slate-900">সক্রিয় খতিয়ান</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
`;
    srcFolder?.file("App.jsx", appJsxContent);

    // ৮. পিসিতে চালানোর নির্দেশিকা (README.txt)
    const readmeContent = `================================================
BIMDT 01 Management System - চালানোর নিয়মাবলী
================================================

১. নিশ্চিত করুন আপনার পিসিতে Node.js ইনস্টল করা আছে (https://nodejs.org)
২. এই জিপ ফাইলটি আনজিপ (Extract) করুন।
৩. ফোল্ডারের ভেতর ঢুকে টার্মিনাল বা CMD ওপেন করে নিচের দুটি কমান্ড দিন:

   npm install
   npm run dev

৪. ব্রাউজারে লিংকটিতে (যেমন: http://localhost:5173) প্রবেশ করুন।
`;
    zip.file("চালানোর নিয়ম (README).txt", readmeContent);

    // জিপ ফাইল তৈরি ও সরাসরি ডাউনলোড
    const zipBlob = await zip.generateAsync({ type: "blob" });
    saveAs(zipBlob, "BIMDT_ERP_Complete_Project.zip");

    setIsDownloading(false);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 4000);
  };

  return (
    <div className="inline-block">
      <button
        onClick={handleOneClickDownload}
        disabled={isDownloading}
        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md transition disabled:opacity-50 cursor-pointer active:scale-95"
      >
        {isDownloading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>জিপ তৈরি হচ্ছে...</span>
          </>
        ) : (
          <>
            <DownloadCloud size={16} />
            <span>সরাসরি এক ক্লিকে ডাউনলোড</span>
          </>
        )}
      </button>

      {downloadSuccess && (
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} />
          <span>প্রজেক্ট জিপ ফাইল ডাউনলোড সম্পন্ন হয়েছে!</span>
        </div>
      )}
    </div>
  );
}

export default OneClickProjectDownloader;
