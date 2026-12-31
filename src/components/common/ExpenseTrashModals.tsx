import React, { useState, useEffect } from "react";
import {
  Trash2,
  RotateCcw,
  Lock,
  X,
  AlertTriangle,
  Eye,
  EyeOff
} from "lucide-react";
import { verifyAdminPassword } from "../../utils/adminAuth";

const toBanglaDigits = (n: number | string) => {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(n).replace(/[0-9]/g, (d) => bn[Number(d)]);
};

const formatDeletedAt = (iso?: string) => {
  if (!iso) return "অজানা সময়";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString("bn-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return iso;
  }
};

interface ExpensePasswordConfirmModalProps {
  isOpen: boolean;
  mode: "delete" | "permanent_delete";
  voucher: any | null;
  onClose: () => void;
  onVerified: (voucher: any) => void;
}

export function ExpensePasswordConfirmModal({
  isOpen,
  mode,
  voucher,
  onClose,
  onVerified
}: ExpensePasswordConfirmModalProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPassword("");
      setError("");
      setShowPassword(false);
    }
  }, [isOpen, voucher, mode]);

  if (!isOpen || !voucher) return null;

  const isPermanent = mode === "permanent_delete";
  const payee = voucher.payeeName || voucher.personName || voucher.spentBy || "—";
  const totalAmt = Number(voucher.totalAmount || voucher.amount || 0);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!verifyAdminPassword(password)) {
      setError("ভুল অ্যাডমিন পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড দিন।");
      return;
    }
    onVerified(voucher);
    setPassword("");
    setError("");
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Lock size={16} />
            </div>
            <div>
              <h3 className="text-sm font-black text-rose-950">
                {isPermanent
                  ? "স্থায়ীভাবে মুছে ফেলার অনুমোদন"
                  : "ব্যয়ের ভাউচার ডিলিট অনুমোদন"}
              </h3>
              <p className="text-[11px] text-rose-700 font-medium">
                অ্যাডমিন পাসওয়ার্ড যাচাইকরণ আবশ্যক
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-100 transition cursor-pointer"
            title="বন্ধ করুন"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-semibold">ভাউচার নং:</span>
              <span className="font-mono font-black text-rose-800">{voucher.voucherNo}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-semibold">খরচকারী:</span>
              <span className="font-bold text-slate-900 truncate max-w-[220px]">{payee}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-semibold">তারিখ ও পরিমাণ:</span>
              <span className="font-mono font-bold text-slate-900">
                {voucher.date || "—"} • <span className="text-rose-700">৳{totalAmt.toLocaleString()}</span>
              </span>
            </div>
          </div>

          <div
            className={`p-2.5 rounded-xl border text-[11px] font-semibold flex items-start gap-2 ${
              isPermanent
                ? "bg-rose-50 border-rose-300 text-rose-900"
                : "bg-amber-50 border-amber-300 text-amber-900"
            }`}
          >
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <span>
              {isPermanent
                ? "সতর্কতা: এটি স্থায়ীভাবে মুছে যাবে এবং পুনরায় রিস্টোর করা যাবে না।"
                : "ভাউচারটি স্থায়ীভাবে মুছবে না; এটি নিরাপদে ট্র্যাশ ফোল্ডারে (রিস্টোর বিন) স্থানান্তর হবে এবং যেকোনো সময় রিস্টোর করা যাবে।"}
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800">
              অ্যাডমিন পাসওয়ার্ড দিন <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoFocus
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder="অ্যাডমিন পাসওয়ার্ড লিখুন"
                className="w-full pr-10 pl-3.5 py-2.5 bg-white border border-slate-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 rounded-xl text-xs font-mono font-bold text-slate-900 outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                title={showPassword ? "লুকান" : "দেখুন"}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {error && (
              <p className="text-[11px] font-bold text-rose-600 flex items-center gap-1 pt-0.5">
                <AlertTriangle size={12} /> {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer active:scale-95"
            >
              <Trash2 size={13} />
              <span>{isPermanent ? "স্থায়ীভাবে মুছুন" : "ট্র্যাশে পাঠান"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ExpenseTrashFolderModalProps {
  isOpen: boolean;
  trashVouchers: any[];
  onClose: () => void;
  onRestore: (voucher: any) => void;
  onRequestPermanentDelete: (voucher: any) => void;
}

export function ExpenseTrashFolderModal({
  isOpen,
  trashVouchers,
  onClose,
  onRestore,
  onRequestPermanentDelete
}: ExpenseTrashFolderModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[85vh] bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-300 flex items-center justify-center shrink-0">
              <Trash2 size={17} />
            </div>
            <div>
              <h3 className="text-sm font-black flex items-center gap-2">
                <span>ট্র্যাশ ফোল্ডার (রিস্টোর বিন)</span>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/40 text-rose-200 text-[11px] font-bold">
                  {toBanglaDigits(trashVouchers.length)} টি
                </span>
              </h3>
              <p className="text-[11px] text-slate-300">
                মুছে ফেলা ব্যয়ের ভাউচারসমূহ — রিস্টোর করলে তাৎক্ষণিকভাবে অডিট স্টেটমেন্টে পুনরায় সিঙ্ক হবে
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
            title="বন্ধ করুন"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {trashVouchers.length === 0 ? (
            <div className="py-14 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Trash2 size={22} />
              </div>
              <p className="text-sm font-bold text-slate-700">ট্র্যাশ ফোল্ডার খালি আছে</p>
              <p className="text-xs text-slate-500">
                মুছে ফেলা ব্যয়ের ভাউচারগুলো এখানে নিরাপদে সংরক্ষিত থাকবে।
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600">
                  <tr>
                    <th className="p-3">ভাউচার নং</th>
                    <th className="p-3">খাত ও বিবরণ</th>
                    <th className="p-3">খরচকারী</th>
                    <th className="p-3">তারিখ ও ডিলিট সময়</th>
                    <th className="p-3 text-right">পরিমাণ</th>
                    <th className="p-3 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {trashVouchers.map((voucher, idx) => {
                    const items = Array.isArray(voucher?.items) ? voucher.items : [];
                    const firstCat =
                      items[0]?.category ||
                      items[0]?.categoryName ||
                      voucher?.sector ||
                      "সাধারণ খরচ";
                    const payee = voucher?.payeeName || voucher?.personName || voucher?.spentBy || "—";
                    const totalAmt = Number(voucher?.totalAmount || voucher?.amount || 0);

                    return (
                      <tr key={voucher?.voucherNo || voucher?.id || idx} className="hover:bg-slate-50 transition">
                        <td className="p-3 font-mono font-bold text-rose-800 whitespace-nowrap">
                          {voucher?.voucherNo || "—"}
                        </td>
                        <td className="p-3">
                          <strong className="text-slate-800 block">{firstCat}</strong>
                          {(items.length > 1 || voucher?.generalNote) && (
                            <span className="text-[10px] text-slate-500 block">
                              {items.length > 1
                                ? `মোট ${toBanglaDigits(items.length)} টি খাত`
                                : voucher.generalNote}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="font-bold text-slate-800 block">{payee}</span>
                          {voucher?.designation && (
                            <span className="text-[10px] text-slate-500">{voucher.designation}</span>
                          )}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span className="font-mono text-slate-700 block">{voucher?.date || "—"}</span>
                          <span className="text-[10px] text-rose-600 block">
                            মুছে ফেলা: {formatDeletedAt(voucher?.deletedAt)}
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-rose-700 whitespace-nowrap">
                          ৳{totalAmt.toLocaleString()}
                        </td>
                        <td className="p-3 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onRestore(voucher)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] flex items-center gap-1 transition cursor-pointer"
                              title="ভাউচারটি পুনরায় সক্রিয় তালিকায় ফিরিয়ে আনুন"
                            >
                              <RotateCcw size={12} />
                              <span>রিস্টোর করুন (Restore)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestPermanentDelete(voucher)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[11px] flex items-center gap-1 transition cursor-pointer"
                              title="অ্যাডমিন পাসওয়ার্ড দিয়ে স্থায়ীভাবে মুছুন"
                            >
                              <Trash2 size={12} />
                              <span>স্থায়ীভাবে মুছুন</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            স্থায়ীভাবে মুছতে অ্যাডমিন পাসওয়ার্ড প্রয়োজন হবে।
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition cursor-pointer"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
}
