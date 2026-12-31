import React, { useState, useEffect } from "react";
import { Package, AlertTriangle, CheckCircle2 } from "lucide-react";

export interface ItemMasterRecord {
  id?: string | number;
  code?: string;
  name: string;
  category?: string;
  stock?: number;
  quantity?: number;
  unit?: string;
  minLimit?: number;
  minAlertQty?: number;
}

export function SynchronizedItemMasterTable() {
  // ১. ইনিশিয়ালাইজেশন: bimdt_store_inventory থেকে সরাসরি লাইভ ৪টি আইটেম ক্যাটালগ লোড
  const [items, setItems] = useState<any[]>(() => {
    const saved = localStorage.getItem("bimdt_store_inventory");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // ২. রিয়েল-টাইম সিঙ্ক ও রিসেট হ্যান্ডলার: লোকাল স্টোরেজ থেকে ক্যাটালগ আইটেম আপডেট করবে
  useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem("bimdt_store_inventory");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setItems(parsed);
        } catch {}
      }
    };

    window.addEventListener("bunc_factory_reset_triggered", handleSync);
    window.addEventListener("bunc_system_data_wiped", handleSync);
    window.addEventListener("erp_database_reset", handleSync);
    window.addEventListener("bunc_inventory_updated", handleSync);
    window.addEventListener("bunc_inventory_sync_event", handleSync);
    window.addEventListener("inventory_data_updated", handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      window.removeEventListener("bunc_factory_reset_triggered", handleSync);
      window.removeEventListener("bunc_system_data_wiped", handleSync);
      window.removeEventListener("erp_database_reset", handleSync);
      window.removeEventListener("bunc_inventory_updated", handleSync);
      window.removeEventListener("bunc_inventory_sync_event", handleSync);
      window.removeEventListener("inventory_data_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  return (
    <div className="w-full">
      {items.length === 0 ? (
        <div className="p-8 text-center text-slate-400 font-bold bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
          কোনো টেস্ট চালান বা মালামালের রেকর্ড নেই। নতুন এন্ট্রি করুন।
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-slate-200">
              <tr>
                <th className="py-3 px-4">পণ্যের কোড ও নাম</th>
                <th className="py-3 px-4">খাত</th>
                <th className="py-3 px-4 text-center">মজুদ পরিমাণ</th>
                <th className="py-3 px-4 text-center">একক</th>
                <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {items.map((item, idx) => {
                const stock = item.quantity !== undefined ? item.quantity : (item.stock || 0);
                const minAlert = item.minAlertQty !== undefined ? item.minAlertQty : (item.minLimit || 5);
                const isLow = stock <= minAlert;
                return (
                  <tr key={item.id || item.code || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-950 dark:text-slate-100">{item.name}</div>
                      <div className="text-[11px] font-mono text-teal-700 dark:text-teal-400">
                        {item.code || item.id}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{item.category || "সাধারণ মালামাল"}</td>
                    <td className="py-3 px-4 text-center font-mono font-black text-slate-950 dark:text-slate-100">
                      {stock}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600 dark:text-slate-400">
                      {item.unit || "পিস"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                          <AlertTriangle size={11} /> স্বল্প স্টক
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                          <CheckCircle2 size={11} /> পর্যাপ্ত মজুদ
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export { SynchronizedItemMasterTable as ItemMasterTableModule };
export default SynchronizedItemMasterTable;
