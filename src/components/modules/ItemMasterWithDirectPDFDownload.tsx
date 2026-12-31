import React, { useState, useEffect } from "react";
import {
  Boxes,
  Search,
  Printer,
  Download,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import {
  generateInventoryStockPdfBlob,
  downloadPdfBlob
} from "../../utils/canvasPdfGenerator";

import { useDynamicInstituteSettings } from "../../utils/instituteSettings";
import {
  generatePrintWatermarkCSS
} from "../../utils/printWatermark";

export interface ItemMasterItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  minLimit?: number;
}

export function ItemMasterWithDirectPDFDownload({
  inventoryData,
  instituteConfig: propInstituteConfig
}: {
  inventoryData?: any[];
  instituteConfig?: {
    nameBangla?: string;
    address?: string;
    mobile?: string;
    email?: string;
    [key: string]: any;
  };
}) {
  const dynamicSettings = useDynamicInstituteSettings();
  const instituteConfig = {
    nameBangla: propInstituteConfig?.nameBangla || dynamicSettings.instituteNameBn,
    nameEnglish: propInstituteConfig?.nameEnglish || dynamicSettings.instituteNameEn,
    address: propInstituteConfig?.address || dynamicSettings.address,
    mobile: propInstituteConfig?.mobile || dynamicSettings.mobile,
    email: propInstituteConfig?.email || dynamicSettings.email,
    logoUrl: propInstituteConfig?.logoUrl || dynamicSettings.logoUrl
  };
  const [items, setItems] = useState<any[]>(() => {
    // যদি ফ্যাক্টরি রিসেট করা হয়ে থাকে, তবে কোনো ডামি ডাটা আসবে না
    if (
      localStorage.getItem("app_is_factory_reset") === "true" ||
      localStorage.getItem("bunc_system_factory_reset") === "true"
    ) {
      const saved = localStorage.getItem("bimdt_store_inventory");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            return parsed.map((item: any) => ({
              id: item.code || item.id,
              name: item.name,
              category: item.category,
              stock: item.quantity !== undefined ? item.quantity : (item.stock || 0),
              unit: item.unit || "পিস",
              minLimit: item.minAlertQty !== undefined ? item.minAlertQty : (item.minLimit || 5)
            }));
          }
        } catch {
          return [];
        }
      }
      return [];
    }

    const saved = localStorage.getItem("bimdt_store_inventory");
    if (saved !== null && saved !== undefined) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // খালি অ্যারে [] হলে কখনোই ডেমো ডাটায় ব্যাক করবে না
          return parsed.map((item: any) => ({
            id: item.code || item.id,
            name: item.name,
            category: item.category,
            stock: item.quantity !== undefined ? item.quantity : (item.stock || 0),
            unit: item.unit || "পিস",
            minLimit: item.minAlertQty !== undefined ? item.minAlertQty : (item.minLimit || 5)
          }));
        }
      } catch (e) {
        console.error(e);
        return [];
      }
    }
    return (inventoryData && inventoryData.length > 0) ? inventoryData : [];
  });

  // রিয়েলটাইম ডাটা সিঙ্ক ও ফ্যাক্টরি রিসেট লিসেনার
  useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem("bimdt_store_inventory");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setItems(parsed.map((item: any) => ({
              id: item.code || item.id,
              name: item.name,
              category: item.category,
              stock: item.quantity !== undefined ? item.quantity : (item.stock || 0),
              unit: item.unit || "পিস",
              minLimit: item.minAlertQty !== undefined ? item.minAlertQty : (item.minLimit || 5)
            })));
          }
        } catch {}
      }
    };

    window.addEventListener("bunc_factory_reset_triggered", handleSync);
    window.addEventListener("bunc_system_data_wiped", handleSync);
    window.addEventListener("bunc_inventory_updated", handleSync);
    window.addEventListener("bunc_inventory_sync_event", handleSync);
    window.addEventListener("inventory_data_updated", handleSync);
    window.addEventListener("erp_database_reset", handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      window.removeEventListener("bunc_factory_reset_triggered", handleSync);
      window.removeEventListener("bunc_system_data_wiped", handleSync);
      window.removeEventListener("bunc_inventory_updated", handleSync);
      window.removeEventListener("bunc_inventory_sync_event", handleSync);
      window.removeEventListener("inventory_data_updated", handleSync);
      window.removeEventListener("erp_database_reset", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("সব খাত (সকল মালামাল)");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // ফিল্টার করা আইটেম
  const filteredItems = items.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
    const matchesCategory = categoryFilter === "সব খাত (সকল মালামাল)" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // প্রিন্ট এবং পিডিএফ উভয়ের জন্য কমন রিপোর্ট এইচটিএমএল তৈরির ফাংশন
  const generateReportHtml = () => {
    const rowsHtml = filteredItems.map((item) => {
      const isLowStock = item.stock <= (item.minLimit || 5);
      return `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 8px 10px; border: 1px solid #cbd5e1;">
            <div style="font-weight: bold; font-size: 13px; color: #0f172a;">${item.name}</div>
            <div style="font-size: 11px; font-family: monospace; color: #4338ca;">কোড: ${item.id}</div>
          </td>
          <td style="padding: 8px 10px; border: 1px solid #cbd5e1; font-size: 12px; color: #334155; font-weight: 600;">
            ${item.category}
          </td>
          <td style="padding: 8px 10px; border: 1px solid #cbd5e1; font-size: 13px; font-weight: bold; text-align: center; font-family: monospace;">
            ${item.stock} ${item.unit}
          </td>
          <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center;">
            <span style="font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 12px; ${
              isLowStock
                ? "background-color: #ffe4e6; color: #9f1239; border: 1px solid #fecdd3;"
                : "background-color: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0;"
            }">
              ${isLowStock ? "⚠ স্বল্প স্টক" : "✓ পর্যাপ্ত মজুদ"}
            </span>
          </td>
        </tr>
      `;
    }).join("");

    return `
      <div id="pdf-report-content" style="padding: 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #0f172a; background: #ffffff;">
        <div style="display: flex; align-items: center; justify-content: center; gap: 14px; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 12px;">
          ${instituteConfig.logoUrl ? `<img src="${instituteConfig.logoUrl}" alt="Logo" style="height: 52px; max-width: 70px; object-fit: contain;" />` : ""}
          <div style="text-align: center;">
            <h1 style="margin: 0; font-size: 20px; font-weight: 900; color: #0f172a;">${instituteConfig.nameBangla}</h1>
            ${instituteConfig.nameEnglish ? `<div style="font-size: 11px; font-weight: bold; color: #475569;">${instituteConfig.nameEnglish}</div>` : ""}
            <p style="margin: 3px 0 0 0; font-size: 11px; color: #475569;">${instituteConfig.address} | মোবাইল: ${instituteConfig.mobile} | ই-মেইল: ${instituteConfig.email}</p>
            <p style="margin: 5px 0 0 0; font-weight: bold; font-size: 12px; color: #0f766e;">স্টোর ও ইনভেনটরি ম্যানেজমেন্ট — আইটেম মাস্টার ও বর্তমান মজুদ তালিকা</p>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; font-size: 11.5px; font-weight: bold; background: #f8fafc; border: 1px solid #e2e8f0; padding: 6px 12px; border-radius: 6px; margin-bottom: 12px;">
          <span>প্রিন্ট/ডাউনলোড তারিখ: ${new Date().toLocaleDateString('en-GB')}</span>
          <span>খাত ফিল্টার: ${categoryFilter}</span>
          <span>মোট আইটেম: ${filteredItems.length} টি</span>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr style="background-color: #f1f5f9;">
              <th style="width: 35%; border: 1px solid #cbd5e1; padding: 8px; text-align: left; font-weight: 800;">আইটেম কোড ও নাম</th>
              <th style="width: 30%; border: 1px solid #cbd5e1; padding: 8px; text-align: left; font-weight: 800;">খাত / ক্যাটাগরি</th>
              <th style="width: 18%; border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-weight: 800;">বর্তমান মজুদ (স্টক)</th>
              <th style="width: 17%; border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-weight: 800;">স্ট্যাটাস</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div style="margin-top: 60px; display: flex; justify-content: space-between; font-size: 11px; font-weight: bold; padding: 0 20px;">
          <div style="border-top: 1px dashed #64748b; padding-top: 5px; width: 140px; text-align: center;">স্টোর কিপার / ইনচার্জ</div>
          <div style="border-top: 1px dashed #64748b; padding-top: 5px; width: 140px; text-align: center;">হিসাব কর্মকর্তা</div>
          <div style="border-top: 1px dashed #64748b; padding-top: 5px; width: 140px; text-align: center;">অধ্যক্ষ / পরিচালক</div>
        </div>
      </div>
    `;
  };

  // ✅ ১. সরাসরি পিডিএফ ফাইল ডাউনলোড করার হ্যান্ডলার (১০০% অফলাইন ও নিরাপদ ক্যানভাস টু পিডিএফ জেনারেটর)
  const handleDirectPDFDownload = async () => {
    setIsGeneratingPdf(true);

    try {
      const pdfBlob = await generateInventoryStockPdfBlob({
        items: filteredItems,
        instituteConfig,
        filterCategory: categoryFilter
      });

      downloadPdfBlob(pdfBlob, "BUNC_Inventory_Stock_Report.pdf");
    } catch (err) {
      console.error("PDF তৈরিতে ব্যর্থ:", err);
      alert("সরাসরি পিডিএফ তৈরিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // ✅ ২. প্রিন্ট করার হ্যান্ডলার (প্রিন্টারের জন্য ডায়ালগ বক্স)
  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>তালিকা প্রিন্ট করুন - আইটেম মাস্টার ও স্টক</title>
          <style>
            @page { size: A4 portrait; margin: 12mm; }
            body { margin: 0; padding: 0; background: #fff; }
            ${generatePrintWatermarkCSS()}
          </style>
        </head>
        <body>
          ${generateReportHtml()}
          <script>
            window.onload = function() {
              window.print();
              window.close();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 font-sans shadow-xs">
      
      {/* হেডার ও ফিল্টার */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <Boxes size={20} className="text-teal-700 dark:text-teal-400" />
          <h3 className="text-base font-black text-slate-950 dark:text-slate-100">
            আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা ({items.length})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-bold text-xs text-slate-950 dark:text-slate-100 rounded-xl px-3.5 py-2 outline-none cursor-pointer focus:border-teal-600 shadow-2xs"
          >
            <option value="সব খাত (সকল মালামাল)">সব খাত (সকল মালামাল)</option>
            <option value="কম্পিউটার ও আইটি যন্ত্রাংশ">কম্পিউটার ও আইটি যন্ত্রাংশ</option>
            <option value="ক্লাসরুম ও অফিস ফার্নিচার">ক্লাসরুম ও অফিস ফার্নিচার</option>
            <option value="ব্যবহারিক ও অফিস স্টেশনারী">ব্যবহারিক ও অফিস স্টেশনারী</option>
            <option value="ইলেকট্রিক ও লাইটিং সামগ্রী">ইলেকট্রিক ও লাইটিং সামগ্রী</option>
            <option value="মেডিকেল ল্যাব ও প্র্যাকটিক্যাল সামগ্রী">মেডিকেল ল্যাব ও প্র্যাকটিক্যাল সামগ্রী</option>
          </select>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="নাম বা কোড দিয়ে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3.5 py-2 text-xs font-bold text-slate-950 dark:text-slate-100 outline-none w-56 focus:border-teal-600 shadow-2xs"
            />
          </div>
        </div>
      </div>

      {/* সরলীকৃত ৪-কলাম টেবিল */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300">
              <th className="py-3 px-4">আইটেম কোড ও নাম</th>
              <th className="py-3 px-4">খাত / ক্যাটাগরি</th>
              <th className="py-3 px-4 text-center">বর্তমান মজুদ (স্টক)</th>
              <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-400 font-bold bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl">
                  কোনো টেস্ট চালান বা মালামালের রেকর্ড নেই। নতুন এন্ট্রি করুন।
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const isLowStock = item.stock <= (item.minLimit || 5);
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-950 dark:text-slate-100 text-xs sm:text-sm">{item.name}</div>
                      <div className="text-[11px] font-mono font-bold text-indigo-700 dark:text-indigo-400 mt-0.5">কোড: {item.id}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300">{item.category}</td>
                    <td className="py-3 px-4 text-center font-mono font-black text-slate-950 dark:text-slate-100 text-xs sm:text-sm">
                      {item.stock} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isLowStock ? (
                        <span className="inline-flex items-center gap-1 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-[10.5px] font-bold px-2.5 py-1 rounded-full shadow-2xs">
                          <AlertTriangle size={12} />
                          <span>স্বল্প স্টক</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-[10.5px] font-bold px-2.5 py-1 rounded-full shadow-2xs">
                          <CheckCircle2 size={12} />
                          <span>পর্যাপ্ত মজুদ</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ================= ফুটার অ্যাকশন বাটনসমূহ ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          স্টক ডাটাবেজ স্বয়ংক্রিয় সিঙ্ক সক্রিয় • মোট রেকর্ড: {filteredItems.length} টি
        </span>

        <div className="flex items-center gap-3">
          {/* ✅ সরাসরি পিডিএফ ফাইল ডাউনলোড বাটন */}
          <button
            type="button"
            onClick={handleDirectPDFDownload}
            disabled={isGeneratingPdf}
            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-2xs active:scale-95 disabled:opacity-60"
          >
            <Download size={14} className="text-rose-600 dark:text-rose-400" />
            <span>{isGeneratingPdf ? "পিডিএফ প্রস্তুত হচ্ছে..." : "পিডিএফ মোডে সেভ করুন (.PDF)"}</span>
          </button>

          {/* ✅ প্রিন্টার ডায়ালগের জন্য প্রিন্ট বাটন */}
          <button
            type="button"
            onClick={handlePrint}
            className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-md active:scale-95"
          >
            <Printer size={15} />
            <span>তালিকা প্রিন্ট করুন (লে-আউট সহ)</span>
          </button>
        </div>
      </div>

    </div>
  );
}
export default ItemMasterWithDirectPDFDownload;
