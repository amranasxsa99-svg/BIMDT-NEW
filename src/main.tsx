import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import '@fontsource/hind-siliguri/400.css';
import '@fontsource/hind-siliguri/500.css';
import '@fontsource/hind-siliguri/600.css';
import '@fontsource/hind-siliguri/700.css';
import App from './App.tsx';
import './index.css';
import { applyPreResetSnapshot } from './data/preResetSnapshotData';
import { initializeDesktopSqliteSync } from './utils/desktopBridge';

// স্ক্রিন থেকে 'ফি কালেকশন ও লেজার' বাটন ও ফর্ম এবং 'মাল্টি-খাত ব্যয় মডিউল ও ডেবিট ভাউচার' জোরপূর্বক লুকিয়ে ফেলা
function enforceHideFeeElements() {
  // 1. button, a:has(span:contains("মাল্টি-খাত ব্যয় মডিউল ও ডেবিট ভাউচার"))
  document.querySelectorAll<HTMLElement>('button, a').forEach((el) => {
    const text = el.textContent || '';
    if (
      text.includes('মাল্টি-খাত ব্যয় মডিউল ও ডেবিট ভাউচার') ||
      text.includes('মাল্টি-খাত ব্যয় মডিউল ও ডেবিট ভাউচার')
    ) {
      el.style.setProperty('display', 'none', 'important');
      el.setAttribute('data-multi-expense-hidden', 'true');
    }
    // লাল রঙের ম্যানুয়াল মাল্টিপল ব্যয় বাটন জোরপূর্বক স্ক্রিন থেকে হাইড করা
    if (
      text.includes('ম্যানুয়াল মাল্টিপল ব্যয়') ||
      text.includes('ম্যানুয়াল মাল্টিপল ব্যয়') ||
      text.includes('ম্যানুয়েল মাল্টিপল ব্যয়') ||
      text.includes('ম্যানুয়েল মাল্টিপল ব্যয়')
    ) {
      el.style.setProperty('display', 'none', 'important');
      el.setAttribute('data-manual-expense-hidden', 'true');
    }
    if (text.includes('ফি কালেকশন ও লেজার')) {
      el.style.setProperty('display', 'none', 'important');
      el.setAttribute('data-fee-hidden', 'true');
    }
    if (
      text.includes('হিসাবরক্ষণ ও আয়-ব্যয়') ||
      text.includes('হিসাবরক্ষণ ও আয়-ব্যয়') ||
      text.includes('হিসাবরক্ষণ ও সমন্বিত')
    ) {
      el.style.setProperty('display', 'none', 'important');
      el.setAttribute('data-accounts-hidden', 'true');
    }
  });

  // 2. লাল রঙের নির্দিষ্ট ক্লাস (.bg-rose-*, .bg-red-*) অনুযায়ী "মাল্টি-খাত" বা "ম্যানুয়াল ব্যয়" বাটন লুকিয়ে ফেলা
  document.querySelectorAll<HTMLElement>('.bg-rose-600, .bg-red-600, .bg-rose-700, .bg-rose-800, .bg-rose-500').forEach((badge) => {
    const text = badge.textContent || '';
    if (
      text.includes('মাল্টি-খাত') ||
      text.includes('ম্যানুয়াল') ||
      text.includes('ম্যানুয়াল') ||
      text.includes('ম্যানুয়েল')
    ) {
      const parentBtn = badge.closest('button, a, li');
      if (parentBtn && parentBtn instanceof HTMLElement) {
        parentBtn.style.setProperty('display', 'none', 'important');
        parentBtn.setAttribute('data-manual-expense-hidden', 'true');
      } else if (badge instanceof HTMLElement) {
        badge.style.setProperty('display', 'none', 'important');
        badge.setAttribute('data-manual-expense-hidden', 'true');
      }
    }
  });

  // 3. div:has(> h3:contains("ফি আদায় ফরম"))
  document.querySelectorAll('h3').forEach((h3) => {
    if (h3.textContent && h3.textContent.includes('ফি আদায় ফরম')) {
      const parent = h3.parentElement;
      if (parent && parent.tagName === 'DIV') {
        parent.style.setProperty('display', 'none', 'important');
        parent.setAttribute('data-fee-hidden', 'true');
      }
      const container = h3.closest('.bg-white, .rounded-2xl, .border, form');
      if (container && container instanceof HTMLElement) {
        container.style.setProperty('display', 'none', 'important');
        container.setAttribute('data-fee-hidden', 'true');
      }
    }
  });
}

if (typeof window !== 'undefined') {
  applyPreResetSnapshot(false);
  void initializeDesktopSqliteSync();
  enforceHideFeeElements();
  const observer = new MutationObserver(() => {
    enforceHideFeeElements();
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
