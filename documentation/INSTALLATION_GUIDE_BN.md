# BIMDT ERP - ইনস্টলেশন গাইড (Windows x64 ও x86)

## ১. প্রয়োজনীয় ফাইল নির্বাচন
আপনার উইন্ডোজ কম্পিউটারের আর্কিটেকচার অনুযায়ী সঠিক ইনস্টলার ফাইল নির্বাচন করুন:
- **Windows 64-bit (Windows 10/11 আধুনিক পিসি):** `installer/BIMDT_ERP_Setup_x64.exe`
- **Windows 32-bit (পুরোনো Windows x86 পিসি):** `installer/BIMDT_ERP_Setup_x86.exe`

*(পিসির আর্কিটেকচার জানতে: `Settings -> System -> About -> System type` দেখুন)*

## ২. ইনস্টলেশন ধাপসমূহ
1. সংশ্লিষ্ট `Setup.exe` ফাইলে ডাবল-ক্লিক করুন।
2. ইনস্টলেশন উইজার্ড খুললে পছন্দের ফোল্ডার নির্বাচন করুন (অথবা ডিফল্ট ফোল্ডার রাখুন)।
3. **Install** বাটনে ক্লিক করে সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।
4. ইনস্টলেশন শেষে **Desktop** এবং **Start Menu**-তে **BIMDT ERP** শর্টকাট স্বয়ংক্রিয়ভাবে তৈরি হবে।
5. কোনো ইন্টারনেট, ব্রাউজার, Node.js বা আলাদা ডাটাবেজ সার্ভারের প্রয়োজন নেই।

## ৩. ডাটা সংরক্ষণের অবস্থান (Installed Edition)
- মূল SQLite ডাটাবেজ: `%LOCALAPPDATA%\BIMDT_ERP\data\bimdt_erp.sqlite`
- অটো ও ম্যানুয়াল ব্যাকআপ: `%LOCALAPPDATA%\BIMDT_ERP\backups\`
- এরর লগ: `%LOCALAPPDATA%\BIMDT_ERP\logs\bimdt_erp.log`
- এক্সপোর্ট (PDF/Word/Excel): `%LOCALAPPDATA%\BIMDT_ERP\exports\`

## ৪. আপডেট ও আনইনস্টল
- নতুন ভার্সন ইনস্টল করলে বা সফটওয়্যার আনইনস্টল করলেও **আপনার সংরক্ষিত ডাটাবেজ মুছে যাবে না** (`deleteAppDataOnUninstall: false`)।
- তবে প্রতিটি আপডেটের আগে একটি ম্যানুয়াল ব্যাকআপ নিয়ে রাখা উত্তম।
