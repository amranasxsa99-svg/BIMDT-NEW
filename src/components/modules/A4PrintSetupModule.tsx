import React, { useState, useEffect } from "react";
import {
  Printer,
  Save,
  CheckCircle2,
  Sliders,
  Scissors,
  FileText,
  Eye,
  Building2,
  Sparkles,
  LayoutTemplate
} from "lucide-react";

export interface A4PrintConfig {
  layout: "side-by-side";
  pageSize: "A4";
  orientation: "landscape";
  showWatermark: boolean;
  watermarkOpacity: number;
  showHeaderLogo: boolean;
  leftCopyTitle: string;
  rightCopyTitle: string;
  marginMm: number;
  fontScale: "compact" | "normal" | "large";
  showSignatures: boolean;
  showCutLine: boolean;
  customFooterNote: string;
}

const DEFAULT_PRINT_CONFIG: A4PrintConfig = {
  layout: "side-by-side",
  pageSize: "A4",
  orientation: "landscape",
  showWatermark: false,
  watermarkOpacity: 0,
  showHeaderLogo: true,
  leftCopyTitle: "শিক্ষার্থী কপি (Student Copy)",
  rightCopyTitle: "অফিস / ক্যাশ কপি (Office Copy)",
  marginMm: 8,
  fontScale: "normal",
  showSignatures: true,
  showCutLine: true,
  customFooterNote: "সফটওয়্যার দ্বারা স্বয়ংক্রিয়ভাবে তৈরি রশিদ। কোনো সিল বা সাক্ষর ব্যতীতও বৈধ।"
};

export function A4PrintSetupModule() {
  const [config, setConfig] = useState<A4PrintConfig>(() => {
    try {
      const saved = localStorage.getItem("erp_print_setup_config");
      return saved ? { ...DEFAULT_PRINT_CONFIG, ...JSON.parse(saved) } : DEFAULT_PRINT_CONFIG;
    } catch {
      return DEFAULT_PRINT_CONFIG;
    }
  });

  const [institution, setInstitution] = useState<any>(() => {
    try {
      const saved = localStorage.getItem("erp_institution_info");
      return saved ? JSON.parse(saved) : {
        nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
        nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
        address: "ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮",
      };
    } catch {
      return {};
    }
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    localStorage.setItem("erp_print_setup_config", JSON.stringify(config));
    window.dispatchEvent(new CustomEvent("erp_print_setup_updated", { detail: config }));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleTestPrint = () => {
    const printWin = window.open("", "_blank", "width=1000,height=700");
    if (!printWin) return;

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>A4 Landscape Side-by-Side Test Print</title>
        <style>
          @page {
            size: A4 landscape;
            margin: ${config.marginMm}mm;
          }
          * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'SolaimanLipi', 'Segoe UI', Arial, sans-serif; }
          body {
            background: #fff;
            color: #111;
            font-size: ${config.fontScale === "compact" ? "10px" : config.fontScale === "large" ? "12px" : "11px"};
            padding: 5mm;
          }
          .dual-sheet {
            display: flex;
            width: 100%;
            height: 180mm;
            gap: 6mm;
          }
          .half-col {
            flex: 1;
            border: 1.5px solid #334155;
            border-radius: 8px;
            padding: 8px 12px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            position: relative;
            overflow: hidden;
          }
          .watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-25deg);
            font-size: 42px;
            font-weight: bold;
            color: rgba(16, 185, 129, ${config.watermarkOpacity / 100});
            pointer-events: none;
            white-space: nowrap;
            text-transform: uppercase;
          }
          .cut-divider {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 16px;
            border-left: 1.5px dashed #64748b;
            position: relative;
          }
          .scissors-icon {
            background: #fff;
            padding: 4px 0;
            font-size: 13px;
          }
          .header {
            text-align: center;
            border-bottom: 1.5px solid #cbd5e1;
            padding-bottom: 6px;
            margin-bottom: 6px;
          }
          .header h2 { font-size: 13px; font-weight: 800; color: #0f172a; }
          .header h4 { font-size: 10px; color: #475569; }
          .header p { font-size: 9px; color: #64748b; }
          .copy-tag {
            display: inline-block;
            background: #f1f5f9;
            border: 1px solid #94a3b8;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: bold;
            margin-top: 4px;
          }
          .meta-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4px;
            font-size: 10.5px;
            margin-bottom: 8px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10.5px;
            margin-bottom: 8px;
          }
          th, td {
            border: 1px solid #cbd5e1;
            padding: 4px 6px;
            text-align: left;
          }
          th { background: #f8fafc; font-weight: bold; }
          .sig-row {
            display: flex;
            justify-content: space-between;
            margin-top: 15px;
            padding-top: 10px;
            font-size: 9.5px;
          }
          .sig-line {
            border-top: 1px dashed #475569;
            padding-top: 3px;
            text-align: center;
            min-width: 80px;
          }
        </style>
      </head>
      <body>
        <div class="dual-sheet">
          <!-- বাম কলাম: শিক্ষার্থী কপি -->
          <div class="half-col">
            <div>
              <div class="header">
                <h2>${institution.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি"}</h2>
                <h4>${institution.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY"}</h4>
                <p>${institution.address || "ভৈরব, কিশোরগঞ্জ"}</p>
                <div class="copy-tag">${config.leftCopyTitle}</div>
              </div>
              <div class="meta-grid">
                <div><strong>ভাউচার নং:</strong> VOU-2026-0812</div>
                <div><strong>তারিখ:</strong> ০৬-১০-২০২৬</div>
                <div><strong>শিক্ষার্থীর আইডি:</strong> STU-26-D001</div>
                <div><strong>শিক্ষার্থীর নাম:</strong> মারিয়া সুলতানা</div>
                <div><strong>কোর্স / বিভাগ:</strong> ডিপ্লোমা ইন ডেন্টাল টেকনোলজি</div>
                <div><strong>সেশন / ব্যাচ:</strong> ২০২৬-২০২৭ (৬৬তম)</div>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>আয়ের খাতসমূহ</th>
                    <th style="text-align:right">টাকা (৳)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>মাসিক বেতন ফি (জানুয়ারি-মার্চ)</td>
                    <td style="text-align:right">৳৬,০০০</td>
                  </tr>
                  <tr>
                    <td>ব্যবহারিক ল্যাব ও প্র্যাক্টিক্যাল ফি</td>
                    <td style="text-align:right">৳২,৫০০</td>
                  </tr>
                  <tr style="font-weight:bold; background:#f8fafc;">
                    <td>মোট প্রাপ্ত টাকা:</td>
                    <td style="text-align:right">৳৮,৫০০</td>
                  </tr>
                </tbody>
              </table>
              <div style="font-size:10px; color:#475569; margin-top:4px;">
                <strong>কথায়:</strong> আট হাজার পাঁচশত টাকা মাত্র।
              </div>
            </div>
            ${config.showSignatures ? `
              <div class="sig-row">
                <div class="sig-line">শিক্ষার্থী / অভিভাবক</div>
                <div class="sig-line">আদায়কারী / ক্যাশিয়ার</div>
                <div class="sig-line">অধ্যক্ষ / পরিচালক</div>
              </div>
            ` : ""}
          </div>

          ${config.showCutLine ? `
            <div class="cut-divider">
              <span class="scissors-icon">✂</span>
            </div>
          ` : ""}

          <!-- ডান কলাম: অফিস কপি -->
          <div class="half-col">
            <div>
              <div class="header">
                <h2>${institution.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি"}</h2>
                <h4>${institution.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY"}</h4>
                <p>${institution.address || "ভৈরব, কিশোরগঞ্জ"}</p>
                <div class="copy-tag" style="background:#e0f2fe; border-color:#0284c7; color:#0369a1;">${config.rightCopyTitle}</div>
              </div>
              <div class="meta-grid">
                <div><strong>ভাউচার নং:</strong> VOU-2026-0812</div>
                <div><strong>তারিখ:</strong> ০৬-১০-২০২৬</div>
                <div><strong>শিক্ষার্থীর আইডি:</strong> STU-26-D001</div>
                <div><strong>শিক্ষার্থীর নাম:</strong> মারিয়া সুলতানা</div>
                <div><strong>কোর্স / বিভাগ:</strong> ডিপ্লোমা ইন ডেন্টাল টেকনোলজি</div>
                <div><strong>সেশন / ব্যাচ:</strong> ২০২৬-২০২৭ (৬৬তম)</div>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>আয়ের খাতসমূহ</th>
                    <th style="text-align:right">টাকা (৳)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>মাসিক বেতন ফি (জানুয়ারি-মার্চ)</td>
                    <td style="text-align:right">৳৬,০০০</td>
                  </tr>
                  <tr>
                    <td>ব্যবহারিক ল্যাব ও প্র্যাক্টিক্যাল ফি</td>
                    <td style="text-align:right">৳২,৫০০</td>
                  </tr>
                  <tr style="font-weight:bold; background:#f8fafc;">
                    <td>মোট প্রাপ্ত টাকা:</td>
                    <td style="text-align:right">৳৮,৫০০</td>
                  </tr>
                </tbody>
              </table>
              <div style="font-size:10px; color:#475569; margin-top:4px;">
                <strong>কথায়:</strong> আট হাজার পাঁচশত টাকা মাত্র।
              </div>
            </div>
            ${config.showSignatures ? `
              <div class="sig-row">
                <div class="sig-line">শিক্ষার্থী / অভিভাবক</div>
                <div class="sig-line">আদায়কারী / ক্যাশিয়ার</div>
                <div class="sig-line">অধ্যক্ষ / পরিচালক</div>
              </div>
            ` : ""}
          </div>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 250);
          }
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div className="max-w-5xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-7 shadow-sm text-xs font-sans">
      
      {/* হেডার */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
            <LayoutTemplate className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              A4 Landscape Side-by-Side Print Setup (প্রিন্ট সেটআপ)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              একই A4 পাতায় পাশাপাশি দুই ভাগে (শিক্ষার্থী কপি ও অফিস কপি) স্বয়ংক্রিয় প্রিন্ট কনফিগারেশন
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleTestPrint}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl font-bold transition cursor-pointer active:scale-95"
          >
            <Printer className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>টেস্ট প্রিন্ট ভিউ (Print Preview)</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave()}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-md shadow-emerald-600/20 transition cursor-pointer active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>সেটিংস সংরক্ষণ করুন</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-2xl font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>A4 Landscape প্রিন্ট কনফিগারেশন স্থায়ীভাবে সংরক্ষিত হয়েছে!</span>
        </div>
      )}

      {/* কনফিগারেশন অপশন গ্রিড */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* কলাম ১: প্রিন্ট ফরম্যাট ও টাইটেল */}
        <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm border-b border-slate-200 dark:border-slate-700 pb-2">
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>কপি হেডার ও শিরোনাম বিন্যাস</span>
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                বাম পাশের কপির শিরোনাম (Student Copy)
              </label>
              <input
                type="text"
                value={config.leftCopyTitle}
                onChange={(e) => setConfig({ ...config, leftCopyTitle: e.target.value })}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                ডান পাশের কপির শিরোনাম (Office Copy)
              </label>
              <input
                type="text"
                value={config.rightCopyTitle}
                onChange={(e) => setConfig({ ...config, rightCopyTitle: e.target.value })}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                ফন্ট সাইজ স্কেলিং (Font Size Scale)
              </label>
              <select
                value={config.fontScale}
                onChange={(e) => setConfig({ ...config, fontScale: e.target.value as any })}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-bold text-slate-900 dark:text-white outline-none"
              >
                <option value="compact">কমপ্যাক্ট (Compact - 10px) - ছোট ও নিখুঁত</option>
                <option value="normal">স্ট্যান্ডার্ড (Normal - 11px) - মাঝারি ও স্পষ্ট</option>
                <option value="large">লার্জ (Large - 12px) - বড় ও সহজপাঠ্য</option>
              </select>
            </div>
          </div>
        </div>

        {/* কলাম ২: জলছাপ ও পেজ মার্জিন */}
        <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm border-b border-slate-200 dark:border-slate-700 pb-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>জলছাপ ও সেপারেশন কাট-লাইন</span>
          </h3>

          <div className="space-y-3.5">
            <div className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">মাঝখানে কাটার দাগ (Cut Line)</span>
                <span className="text-[11px] text-slate-500">মাঝ বরাবর ড্যাশ ও কাঁচি (✂) চিহ্ন প্রদর্শন</span>
              </div>
              <input
                type="checkbox"
                checked={config.showCutLine}
                onChange={(e) => setConfig({ ...config, showCutLine: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">ব্যাকগ্রাউন্ড জলছাপ (Watermark)</span>
                <span className="text-[11px] text-slate-500">রশিদের মাঝে হালকা ডায়াগনাল PAID জলছাপ</span>
              </div>
              <input
                type="checkbox"
                checked={config.showWatermark}
                onChange={(e) => setConfig({ ...config, showWatermark: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            {config.showWatermark && (
              <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span className="text-slate-700 dark:text-slate-300">জলছাপের দৃশ্যমানতা (Opacity):</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-mono">{config.watermarkOpacity}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="1"
                  value={config.watermarkOpacity}
                  onChange={(e) => setConfig({ ...config, watermarkOpacity: Number(e.target.value) })}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            )}

            <div className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">স্বাক্ষর ব্লক (Signatures)</span>
                <span className="text-[11px] text-slate-500">শিক্ষার্থী, আদায়কারী ও অধ্যক্ষের স্বাক্ষর ঘর</span>
              </div>
              <input
                type="checkbox"
                checked={config.showSignatures}
                onChange={(e) => setConfig({ ...config, showSignatures: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

      </div>

      {/* প্রিভিউ বক্স */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50 dark:bg-slate-950 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-indigo-600" />
            <span>A4 Landscape Side-by-Side লাইভ লেআউট প্রিভিউ</span>
          </span>
          <span className="text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded">
            297mm × 210mm (Landscape)
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-3 shadow-inner">
          <div className="grid grid-cols-2 gap-4 relative py-2">
            
            {/* কলাম ১ */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 space-y-2 bg-slate-50/50 dark:bg-slate-800/40 relative overflow-hidden">
              {config.showWatermark && (
                <div
                  className="absolute inset-0 flex items-center justify-center font-black text-2xl rotate-[-25deg] select-none pointer-events-none text-emerald-600"
                  style={{ opacity: config.watermarkOpacity / 100 }}
                >
                  BIMDT PAID
                </div>
              )}
              <div className="text-center border-b border-slate-200 dark:border-slate-700 pb-1.5">
                <h5 className="font-bold text-[11px] text-slate-800 dark:text-slate-200">
                  {institution.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি"}
                </h5>
                <span className="text-[9.5px] font-bold bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded inline-block mt-0.5">
                  {config.leftCopyTitle}
                </span>
              </div>
              <div className="text-[9.5px] space-y-0.5 text-slate-600 dark:text-slate-400">
                <div className="flex justify-between"><span>ভাউচার: VOU-2026-0812</span><span>তারিখ: ০৬-১০-২০২৬</span></div>
                <div>শিক্ষার্থী: মারিয়া সুলতানা (STU-26-D001)</div>
                <div>কোর্স: ডিপ্লোমা ইন ডেন্টাল টেকনোলজি</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 pt-1">মোট আদায়: ৳৮,৫০০</div>
              </div>
              {config.showSignatures && (
                <div className="flex justify-between text-[8px] pt-4 text-slate-500">
                  <span>অভিভাবক</span>
                  <span>আদায়কারী</span>
                  <span>অধ্যক্ষ</span>
                </div>
              )}
            </div>

            {/* কাট লাইন */}
            {config.showCutLine && (
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center pointer-events-none">
                <div className="h-full border-l border-dashed border-slate-400 dark:border-slate-600 relative">
                  <span className="absolute top-1/2 -translate-y-1/2 -left-2 bg-white dark:bg-slate-900 px-0.5 text-[10px] text-slate-500">
                    ✂
                  </span>
                </div>
              </div>
            )}

            {/* কলাম ২ */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 space-y-2 bg-slate-50/50 dark:bg-slate-800/40 relative overflow-hidden">
              {config.showWatermark && (
                <div
                  className="absolute inset-0 flex items-center justify-center font-black text-2xl rotate-[-25deg] select-none pointer-events-none text-blue-600"
                  style={{ opacity: config.watermarkOpacity / 100 }}
                >
                  OFFICE COPY
                </div>
              )}
              <div className="text-center border-b border-slate-200 dark:border-slate-700 pb-1.5">
                <h5 className="font-bold text-[11px] text-slate-800 dark:text-slate-200">
                  {institution.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি"}
                </h5>
                <span className="text-[9.5px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded inline-block mt-0.5">
                  {config.rightCopyTitle}
                </span>
              </div>
              <div className="text-[9.5px] space-y-0.5 text-slate-600 dark:text-slate-400">
                <div className="flex justify-between"><span>ভাউচার: VOU-2026-0812</span><span>তারিখ: ০৬-১০-২০২৬</span></div>
                <div>শিক্ষার্থী: মারিয়া সুলতানা (STU-26-D001)</div>
                <div>কোর্স: ডিপ্লোমা ইন ডেন্টাল টেকনোলজি</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 pt-1">মোট আদায়: ৳৮,৫০০</div>
              </div>
              {config.showSignatures && (
                <div className="flex justify-between text-[8px] pt-4 text-slate-500">
                  <span>অভিভাবক</span>
                  <span>আদায়কারী</span>
                  <span>অধ্যক্ষ</span>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}

export default A4PrintSetupModule;
