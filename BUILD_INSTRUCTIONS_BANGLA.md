# BIMDT ERP – উইন্ডোজ EXE বিল্ড ও ব্যবহারের সম্পূর্ণ নির্দেশিকা (বাংলা)

## ১. প্রজেক্ট ZIP এক্সট্র্যাক্ট করার নিয়ম
1. ডাউনলোড করা `BIMDT_ERP` ZIP ফাইলটিতে রাইট-ক্লিক করে **Extract All...** নির্বাচন করুন।
2. সংক্ষিপ্ত একটি পাথে ফোল্ডারটি রাখুন (যেমন: `C:\BIMDT_ERP` বা `D:\BIMDT_ERP`)।
3. পাথের ভেতর অতিরিক্ত স্পেস বা বাংলা অক্ষর না রাখাই উত্তম।

## ২. Node.js ইনস্টল করার নিয়ম
1. আপনার ব্রাউজার থেকে [https://nodejs.org](https://nodejs.org) ভিজিট করুন।
2. **LTS (Long Term Support)** ভার্সনটি ডাউনলোড করে ইনস্টল করুন।
3. ইনস্টলেশন শেষে কম্পিউটার বা টার্মিনাল একবার রিস্টার্ট করুন।
4. Command Prompt (`cmd`) খুলে যাচাই করুন:
   ```bat
   node -v
   npm -v
   ```
   দুটি কমান্ডই ভার্সন নম্বর দেখালে Node.js সঠিকভাবে ইনস্টল হয়েছে।

## ৩. Build_BIMDT_EXE.bat চালানোর নিয়ম
1. প্রজেক্ট ফোল্ডারের ভেতরে থাকা **`Build_BIMDT_EXE.bat`** ফাইলটিতে ডাবল-ক্লিক করুন।
2. প্রথমবার চালানোর সময় ইন্টারনেট সংযোগ রাখুন, যাতে প্রয়োজনীয় ডিপেনডেন্সি (`node_modules`, Electron ও Electron Builder) ডাউনলোড হতে পারে।
3. স্ক্রিপ্টটি স্বয়ংক্রিয়ভাবে নিচের কাজগুলো করবে:
   - উইন্ডোজ পরিবেশ ও Node.js/npm যাচাই
   - অনুপস্থিত ডিপেনডেন্সি ইনস্টল (`npm install`)
   - React + Vite প্রোডাকশন বিল্ড (`dist/`)
   - Windows **x64 Installer** ও **x64 Portable** তৈরি
   - Electron রানটাইম IA32 সমর্থন করলে প্রকৃত **x86 Installer** ও **x86 Portable** তৈরি (কখনোই x64 ফাইলকে x86 নামে রিনেম করা হবে না)
   - প্রতিটি EXE ফাইলের অস্তিত্ব, সাইজ (`> 0 byte`) ও PE আর্কিটেকচার যাচাই
   - `SHA256SUMS.txt` এবং `release-manifest.json` তৈরি
4. সবকিছু সফল হলে শেষে দেখাবে:
   ```
   BIMDT ERP Windows Build Completed Successfully!
   ```
5. কোনো এরর হলে স্ক্রিপ্টটি বন্ধ হবে না—`pause` করে কারণ দেখাবে।

## ৪. তৈরি হওয়া EXE ফাইলগুলো কোথায় পাওয়া যাবে?
সফল বিল্ড শেষে ফাইলগুলো নিচের ফোল্ডারে স্বয়ংক্রিয়ভাবে কপি হবে:
- `public/downloads/BIMDT_ERP_Setup_x64.exe` (Windows 64-bit Installer)
- `public/downloads/BIMDT_ERP_Portable_x64.exe` (Windows 64-bit Portable)
- `public/downloads/BIMDT_ERP_Setup_x86.exe` (Windows 32-bit Installer — IA32 সমর্থন সাপেক্ষে)
- `public/downloads/BIMDT_ERP_Portable_x86.exe` (Windows 32-bit Portable — IA32 সমর্থন সাপেক্ষে)
- `public/downloads/SHA256SUMS.txt` (SHA-256 চেকসাম তালিকা)
- `public/downloads/release-manifest.json` (Download Center ম্যানিফেস্ট)

পাশাপাশি ব্যাকআপ কপি `installer\` এবং `portable\` ফোল্ডারেও থাকবে।

## ৫. Installer সংস্করণ পরীক্ষা করার নিয়ম
1. `BIMDT_ERP_Setup_x64.exe` (বা 32-bit পিসিতে `x86`) ডাবল-ক্লিক করুন।
2. ইনস্টলেশন উইজার্ড থেকে ফোল্ডার বেছে **Install** করুন।
3. ইনস্টলেশন শেষে ডেস্কটপ শর্টকাট **BIMDT ERP** থেকে চালু করুন।
4. ইন্টারনেট বন্ধ করে লগইন, শিক্ষার্থী এন্ট্রি, ফি রশিদ প্রিন্ট এবং পুনরায় চালু করে ডাটা সংরক্ষিত আছে কি না যাচাই করুন।
5. ডাটা অবস্থান: `%LOCALAPPDATA%\BIMDT_ERP\data\bimdt_erp.sqlite`

## ৬. Portable সংস্করণ পরীক্ষা করার নিয়ম
1. `BIMDT_ERP_Portable_x64.exe` (বা `x86`) একটি ফাঁকা ফোল্ডার বা USB পেনড্রাইভে রাখুন।
2. ইনস্টল ছাড়াই ডাবল-ক্লিক করে চালু করুন।
3. সফটওয়্যারের পাশেই **`BIMDT_Data\`** ফোল্ডার তৈরি হয়েছে কি না দেখুন।
4. কিছু ডাটা সেভ করে সফটওয়্যার বন্ধ করুন এবং পুনরায় চালু করে ডাটা অক্ষত আছে কি না যাচাই করুন।

## ৭. উইন্ডোজ আর্কিটেকচার যাচাই করার নিয়ম
- **Windows Settings -> System -> About -> System type** দেখুন:
  - `64-bit operating system` হলে **x64** ফাইল ব্যবহার করুন।
  - `32-bit operating system` হলে **x86** ফাইল ব্যবহার করুন।
- টার্মিনাল থেকে SHA-256 চেকসাম মিলিয়ে নিতে:
  ```bat
  certutil -hashfile public\downloads\BIMDT_ERP_Setup_x64.exe SHA256
  ```

## ৮. সাধারণ বিল্ড সমস্যার সমাধান
| সমস্যা | সমাধান |
| --- | --- |
| `Node.js is NOT installed` | Node.js LTS ইনস্টল করে পিসি রিস্টার্ট করুন। |
| `npm install failed` | ইন্টারনেট সংযোগ পরীক্ষা করুন অথবা VPN/প্রক্সি বন্ধ করে পুনরায় চেষ্টা করুন। |
| অ্যান্টিভাইরাস EXE আটকে দিলে | প্রজেক্ট ফোল্ডারটি অ্যান্টিভাইরাসের Exclusions তালিকায় যুক্ত করুন। |
| `x86 (IA32) build skipped` | নির্বাচিত Electron ভার্সন IA32 বাইনারি না দিলে x86 তৈরি বাদ যাবে; x64 বিল্ড সম্পূর্ণ সচল থাকবে। |
| PowerShell execution blocked | `Build_BIMDT_EXE.bat` ইতিমধ্যেই `-ExecutionPolicy Bypass` ব্যবহার করে। তবুও সমস্যা হলে Administrator হিসেবে চালান। |
| Download Center-এ বাটন নিষ্ক্রিয় | বিল্ড শেষে `public/downloads/release-manifest.json` আপডেট হয়েছে কি না দেখুন এবং **ফাইল পুনরায় যাচাই করুন** বাটনে ক্লিক করুন। |
