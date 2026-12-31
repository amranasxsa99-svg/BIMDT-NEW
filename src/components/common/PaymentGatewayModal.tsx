import React, { useState } from 'react';
import {
  CreditCard,
  QrCode,
  Building,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Download,
  Receipt,
  X,
  Sparkles,
  Printer,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../lib/utils';

export const PaymentGatewayModal: React.FC = () => {
  const {
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    activePaymentInvoice,
    payInvoice,
    showToast,
  } = useApp();

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  // Card form state
  const [cardNumber, setCardNumber] = useState('4532 8920 1192 8841');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvv, setCardCvv] = useState('883');
  const [cardName, setCardName] = useState('LIAM HARRISON');

  if (!isPaymentModalOpen || !activePaymentInvoice) return null;

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      const generatedTxId = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
      setTransactionId(generatedTxId);
      payInvoice(activePaymentInvoice.id, paymentMethod === 'card' ? 'Online Card' : paymentMethod === 'upi' ? 'UPI Transfer' : 'NetBanking');
      setIsProcessing(false);
      setPaymentSuccess(true);
      showToast('পেমেন্ট সফল হয়েছে', `ইনভয়েস ${activePaymentInvoice.invoiceNumber}-এর জন্য ${formatCurrency(activePaymentInvoice.totalAmount)} পরিশোধিত হয়েছে`, 'success');
    }, 1200);
  };

  const handleClose = () => {
    setIsPaymentModalOpen(false);
    setPaymentSuccess(false);
    setIsProcessing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-[#0F172A] rounded-xl max-w-xl w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">ইনস্টিটিউট ফি গেটওয়ে</h3>
              <p className="text-xs text-slate-400">২৫৬-বিট এসএসএল এনক্রিপ্টেড সুরক্ষিত পেমেন্ট সেটেলমেন্ট</p>
            </div>
          </div>
          <button onClick={handleClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!paymentSuccess ? (
          <form onSubmit={handleProcessPayment} className="space-y-6">
            {/* Invoice Brief */}
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">ইনভয়েস নম্বর:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{activePaymentInvoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">শিক্ষার্থীর নাম:</span>
                <span className="font-bold text-slate-900 dark:text-white">{activePaymentInvoice.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ফি বিবরণী:</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {activePaymentInvoice.items.map((i) => i.description).join(', ')}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 font-bold text-sm">
                <span className="text-slate-800 dark:text-slate-200">পরিশোধযোগ্য মোট ব্যালেন্স:</span>
                <span className="text-emerald-600 dark:text-emerald-400 text-lg font-bold">
                  {formatCurrency(activePaymentInvoice.totalAmount)}
                </span>
              </div>
            </div>

            {/* Payment Method Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`py-2 rounded-md text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                  paymentMethod === 'card'
                    ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>ক্রেডিট / ডেবিট কার্ড</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`py-2 rounded-md text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                  paymentMethod === 'upi'
                    ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>মোবাইল ব্যাংকিং / কিউআর</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('netbanking')}
                className={`py-2 rounded-md text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                  paymentMethod === 'netbanking'
                    ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>নেট ব্যাংকিং</span>
              </button>
            </div>

            {/* Method 1: Card */}
            {paymentMethod === 'card' && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">কার্ড নম্বর</label>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">মেয়াদ MM/YY</label>
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">সিভিভি (CVV)</label>
                    <input
                      type="password"
                      required
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">কার্ডধারীর পূর্ণ নাম</label>
                  <input
                    type="text"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            )}

            {/* Method 2: UPI */}
            {paymentMethod === 'upi' && (
              <div className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center space-y-3">
                <QrCode className="w-36 h-36 text-slate-800 dark:text-slate-200" />
                <div className="text-center">
                  <div className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                    bimdt.fees@bkash / nagad (মার্চেন্ট: 01333-365590)
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">বিকাশ, নগদ, রকেট অথবা যেকোনো ইউপিআই কিউআর স্ক্যান করুন</p>
                </div>
              </div>
            )}

            {/* Method 3: NetBanking */}
            {paymentMethod === 'netbanking' && (
              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">ব্যাংক নির্বাচন করুন</label>
                <select className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none">
                  <option>সোনালী ব্যাংক পিএলসি</option>
                  <option>ব্র্যাক ব্যাংক লিমিটেড</option>
                  <option>ডাচ-বাংলা ব্যাংক (DBBL)</option>
                  <option>সিটি ব্যাংক ইন্টারনেট ব্যাংকিং</option>
                  <option>ইসলামী ব্যাংক বাংলাদেশ লিমিটেড</option>
                </select>
              </div>
            )}

            {/* Pay Button */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition active:scale-95"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {isProcessing
                    ? 'সুরক্ষিতভাবে প্রক্রিয়া করা হচ্ছে...'
                    : `অনুমোদন করুন ও ${formatCurrency(activePaymentInvoice.totalAmount)} পরিশোধ করুন`}
                </span>
              </button>
            </div>
          </form>
        ) : (
          /* Payment Success & Receipt View */
          <div className="space-y-6 text-center animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">পেমেন্ট সফল ও নিষ্পন্ন হয়েছে</h2>
              <p className="text-xs text-slate-400 mt-1">ট্রানজেকশন আইডি: {transactionId}</p>
            </div>

            {/* Digital Receipt Card */}
            <div className="p-5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-left text-xs space-y-2.5">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>ইনভয়েস: {activePaymentInvoice.invoiceNumber}</span>
                <span>পরিমাণ: {formatCurrency(activePaymentInvoice.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>প্রদানকারী: {activePaymentInvoice.studentName}</span>
                <span>তারিখ: ২৯ আগস্ট, ২০২৬</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>পেমেন্ট গেটওয়ে: SSLCommerz / Bkash / Stripe Enterprise</span>
                <span className="text-emerald-500 font-bold">স্ট্যাটাস: পরিশোধিত (CLEARED)</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  showToast('রসিদ ডাউনলোড সম্পন্ন', 'ডিজিটাল সিলযুক্ত অফিসিয়াল পিডিএফ রসিদ সংরক্ষণ করা হয়েছে।', 'success');
                  handleClose();
                }}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition"
              >
                <Printer className="w-4 h-4" />
                <span>অফিসিয়াল রসিদ ডাউনলোড করুন</span>
              </button>
              <button
                onClick={handleClose}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition border border-slate-200 dark:border-slate-700"
              >
                সম্পন্ন
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
