import { saveAs } from "file-saver";

export interface WordExportOptions {
  fileName: string;
  documentTitle?: string;
  paperSize?: "a4" | "legal";
  orientation?: "portrait" | "landscape";
  htmlContent: string;
}

export interface InstitutionInfo {
  nameBn?: string;
  nameEn?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  emailWebsite?: string;
  logoUrl?: string;
}

export const getInstitutionInfoFromStorage = (): InstitutionInfo => {
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem("erp_institution_info");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
  }
  return {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি",
    nameEn: "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY",
    address: "ভৈরব বাসস্ট্যান্ড সংলগ্ন, ঢাকা-সিলেট হাইওয়ে, ভৈরব, কিশোরগঞ্জ",
    phone: "০১৩৩৩-৩৬৫৫৯০, ০১৭১১-১৪৭২৯৫",
    email: "bimdt.bd@gmail.com",
    website: "www.bimdt.edu.bd",
    emailWebsite: "bimdt.bd@gmail.com | www.bimdt.edu.bd",
  };
};

/**
 * Bulletproof Native WordML / .doc Generator
 * Generates an MS Word-compliant document with strict XML declarations,
 * Office schemas, UTF-8 BOM, and @page layout rules that opens cleanly
 * in all versions of Microsoft Word (2003, 2007, 2010, 2016, 2019, 2021, Office 365, LibreOffice)
 * without any XML corruption or file repair errors.
 */
export const exportHtmlToWordDoc = ({
  fileName,
  documentTitle = "Document",
  paperSize = "a4",
  orientation = "portrait",
  htmlContent,
}: WordExportOptions) => {
  const isLandscape = orientation === "landscape";
  const isLegal = paperSize === "legal";

  let pageWidth = "595.3pt";
  let pageHeight = "841.9pt";

  if (isLegal) {
    pageWidth = "612.0pt";
    pageHeight = "1008.0pt";
  }

  if (isLandscape) {
    const temp = pageWidth;
    pageWidth = pageHeight;
    pageHeight = temp;
  }

  const wordDocumentHtml = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
  <meta name="ProgId" content="Word.Document">
  <meta name="Generator" content="Microsoft Word 15">
  <meta name="Originator" content="Microsoft Word 15">
  <title>${documentTitle}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page Section1 {
      size: ${pageWidth} ${pageHeight};
      margin: 0.6in 0.6in 0.6in 0.6in;
      mso-header-margin: 36.0pt;
      mso-footer-margin: 36.0pt;
      mso-paper-source: 0;
    }
    div.Section1 {
      page: Section1;
    }
    body {
      font-family: 'Nikosh', 'Kalpurush', 'SolaimanLipi', 'Calibri', 'Arial', sans-serif;
      font-size: 11pt;
      color: #0f172a;
      background-color: #ffffff;
      line-height: 1.4;
      margin: 0;
      padding: 0;
    }
    table {
      border-collapse: collapse;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
      width: 100%;
    }
    td, th {
      font-family: 'Nikosh', 'Kalpurush', 'SolaimanLipi', 'Calibri', 'Arial', sans-serif;
      vertical-align: top;
    }
    .header-inst-bn {
      font-size: 20pt;
      font-weight: bold;
      color: #0f172a;
      text-align: center;
      margin-bottom: 2px;
    }
    .header-inst-en {
      font-size: 11pt;
      font-weight: bold;
      color: #334155;
      text-align: center;
      letter-spacing: 0.5px;
      margin-bottom: 3px;
    }
    .header-inst-sub {
      font-size: 9.5pt;
      color: #64748b;
      text-align: center;
      margin-bottom: 8px;
    }
    .doc-divider {
      border-bottom: 2px solid #0f172a;
      margin-bottom: 16px;
      height: 1px;
    }
    .badge-title {
      font-size: 14pt;
      font-weight: bold;
      text-align: center;
      text-decoration: underline;
      color: #0f172a;
      margin-top: 10px;
      margin-bottom: 16px;
    }
    .bordered-box {
      border: 1px solid #94a3b8;
      background-color: #f8fafc;
      padding: 10px 14px;
      margin-bottom: 14px;
    }
    .amount-box {
      border: 2px solid #b91c1c;
      background-color: #fef2f2;
      padding: 10px 14px;
      font-size: 13pt;
      font-weight: bold;
      color: #b91c1c;
      margin-bottom: 20px;
    }
    .sign-table {
      width: 100%;
      margin-top: 50px;
    }
    .sign-cell {
      text-align: center;
      font-size: 10pt;
      color: #334155;
      border-top: 1px dashed #64748b;
      padding-top: 6px;
      width: 33%;
    }
  </style>
</head>
<body>
  <div class="Section1">
    ${htmlContent}
  </div>
</body>
</html>
`;

  // Prepend UTF-8 Byte Order Mark (BOM) to guarantee Bengali script encoding
  const blob = new Blob(["\ufeff", wordDocumentHtml], {
    type: "application/msword;charset=utf-8",
  });

  const cleanName = fileName.replace(/\.docx?$/i, "");
  saveAs(blob, `${cleanName}.doc`);
};

/**
 * 1. Export Official Debit Voucher / Expense Receipt to Native MS Word (.doc)
 */
export const exportDebitVoucherToWord = (
  voucher: {
    id?: string;
    category?: string;
    amount?: number | string;
    spentBy?: string;
    designation?: string;
    method?: string;
    date?: string;
    time?: string;
    description?: string;
  } = {},
  institution?: InstitutionInfo
) => {
  const inst = institution || getInstitutionInfoFromStorage();
  const contactText = [inst.phone, inst.email, inst.website].filter(Boolean).join(" | ") || inst.emailWebsite || "";

  const html = `
    <div class="header-inst-bn">${inst.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি"}</div>
    <div class="header-inst-en">${inst.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY"}</div>
    <div class="header-inst-sub">${inst.address || "ভৈরব, কিশোরগঞ্জ"}${contactText ? ` | ${contactText}` : ""}</div>
    <div class="doc-divider"></div>

    <div class="badge-title">ডেবিট ভাউচার / ব্যয়ের রসিদ</div>

    <table style="margin-bottom: 16px;">
      <tr>
        <td style="width: 60%; font-size: 10.5pt; line-height: 1.6;">
          <strong>ভাউচার নং:</strong> ${voucher.id || "EXP-802"}<br>
          <strong>ব্যয়ের খাত:</strong> ${voucher.category || "অফিস স্টেশনারি ও পরিচালন ব্যয়"}<br>
          <strong>পেমেন্ট মাধ্যম:</strong> ${voucher.method || "ক্যাশ (নগদ)"}
        </td>
        <td style="width: 40%; text-align: right; font-size: 10.5pt; line-height: 1.6;">
          <strong>তারিখ:</strong> ${voucher.date || new Date().toISOString().split("T")[0]}<br>
          <strong>সময়:</strong> ${voucher.time || "০৩:১৫ PM"}
        </td>
      </tr>
    </table>

    <div class="bordered-box">
      <table style="width: 100%; font-size: 11pt; line-height: 1.8;">
        <tr>
          <td style="width: 25%;"><strong>খরচকারীর নাম:</strong></td>
          <td style="width: 75%;">${voucher.spentBy || "মো: আরিফুল ইসলাম"}</td>
        </tr>
        <tr>
          <td><strong>পদবী:</strong></td>
          <td>${voucher.designation || "কর্মকর্তা / কর্মচারী"}</td>
        </tr>
        <tr>
          <td><strong>ব্যয়ের বিবরণ:</strong></td>
          <td>${voucher.description || "প্রাতিষ্ঠানিক অফিসিয়াল পরিচালন ও স্টেশনারি মালামাল ক্রয়"}</td>
        </tr>
      </table>
    </div>

    <div class="amount-box">
      <table style="width: 100%;">
        <tr>
          <td style="font-size: 12pt; color: #0f172a;">অনুমোদিত খরচের পরিমাণ:</td>
          <td style="text-align: right; font-size: 16pt; color: #b91c1c;">৳ ${Number(voucher.amount || 0).toLocaleString("bn-BD")}</td>
        </tr>
      </table>
    </div>

    <table class="sign-table" style="margin-top: 60px;">
      <tr>
        <td style="width: 30%; text-align: center; padding-top: 30px;">
          <div style="border-top: 1px dashed #64748b; padding-top: 5px;">গ্রহীতার স্বাক্ষর</div>
        </td>
        <td style="width: 40%; text-align: center; padding-top: 30px;">
          <div style="border-top: 1px dashed #64748b; padding-top: 5px;">হিসাবরক্ষক</div>
        </td>
        <td style="width: 30%; text-align: center; padding-top: 30px;">
          <div style="border-top: 1px dashed #64748b; padding-top: 5px;">অনুমোদনকারী অধ্যক্ষ</div>
        </td>
      </tr>
    </table>
  `;

  exportHtmlToWordDoc({
    fileName: `Debit_Voucher_${voucher.id || "EXP"}_${voucher.date || "voucher"}`,
    documentTitle: `Debit Voucher ${voucher.id || ""}`,
    htmlContent: html,
  });
};

/**
 * 2. Export Financial Audit / Income-Expense Statement to Native MS Word (.doc)
 */
export const exportAuditStatementToWord = (
  data: {
    periodTitle: string;
    totalIncome: number;
    totalExpense: number;
    netBalance: number;
    records: Array<{
      id: string;
      date: string;
      type: "income" | "expense";
      category: string;
      description: string;
      amount: number;
    }>;
  },
  institution?: InstitutionInfo
) => {
  const inst = institution || getInstitutionInfoFromStorage();
  const contactText = [inst.phone, inst.email, inst.website].filter(Boolean).join(" | ") || inst.emailWebsite || "";

  const rowsHtml = (data.records || [])
    .map(
      (r, idx) => `
    <tr style="background-color: ${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
      <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${idx + 1}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px;">${r.date}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px; font-weight: bold; color: ${
        r.type === "income" ? "#047857" : "#b91c1c"
      };">${r.type === "income" ? "আয় (+)" : "ব্যয় (-)"}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px;">${r.category}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px;">${r.description}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: right; font-weight: bold;">৳ ${r.amount.toLocaleString(
        "bn-BD"
      )}</td>
    </tr>
  `
    )
    .join("");

  const html = `
    <div class="header-inst-bn">${inst.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি"}</div>
    <div class="header-inst-en">${inst.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY"}</div>
    <div class="header-inst-sub">${inst.address || "ভৈরব, কিশোরগঞ্জ"}${contactText ? ` | ${contactText}` : ""}</div>
    <div class="doc-divider"></div>

    <div class="badge-title">আর্থিক নিরীক্ষা ও আয়-ব্যয় অডিট স্টেটমেন্ট</div>
    <p style="text-align: center; font-size: 10.5pt; color: #475569; margin-bottom: 16px;">
      নিরীক্ষার সময়কাল: <strong>${data.periodTitle}</strong> | প্রস্তুত তারিখ: ${new Date().toLocaleDateString("bn-BD")}
    </p>

    <table style="width: 100%; margin-bottom: 18px; border: 1px solid #94a3b8; background-color: #f1f5f9;">
      <tr>
        <td style="padding: 10px; border-right: 1px solid #cbd5e1; text-align: center;">
          <div style="font-size: 9pt; color: #475569;">মোট অর্জিত আয়</div>
          <div style="font-size: 14pt; font-weight: bold; color: #047857;">৳ ${data.totalIncome.toLocaleString("bn-BD")}</div>
        </td>
        <td style="padding: 10px; border-right: 1px solid #cbd5e1; text-align: center;">
          <div style="font-size: 9pt; color: #475569;">মোট অনুমোদিত ব্যয়</div>
          <div style="font-size: 14pt; font-weight: bold; color: #b91c1c;">৳ ${data.totalExpense.toLocaleString("bn-BD")}</div>
        </td>
        <td style="padding: 10px; text-align: center;">
          <div style="font-size: 9pt; color: #475569;">চলতি স্থিতি / ব্যালেন্স</div>
          <div style="font-size: 14pt; font-weight: bold; color: #0369a1;">৳ ${data.netBalance.toLocaleString("bn-BD")}</div>
        </td>
      </tr>
    </table>

    <table style="width: 100%; border-collapse: collapse; font-size: 9.5pt;">
      <thead>
        <tr style="background-color: #0f172a; color: #ffffff;">
          <th style="border: 1px solid #334155; padding: 7px; width: 5%;">নং</th>
          <th style="border: 1px solid #334155; padding: 7px; width: 12%;">তারিখ</th>
          <th style="border: 1px solid #334155; padding: 7px; width: 12%;">ধরণ</th>
          <th style="border: 1px solid #334155; padding: 7px; width: 22%;">খাত</th>
          <th style="border: 1px solid #334155; padding: 7px; width: 33%;">বিবরণ</th>
          <th style="border: 1px solid #334155; padding: 7px; width: 16%; text-align: right;">পরিমাণ</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <table class="sign-table" style="margin-top: 60px;">
      <tr>
        <td style="width: 33%; text-align: center; padding-top: 35px;">
          <div style="border-top: 1px dashed #64748b; padding-top: 5px;">প্রস্তুতকারী (অডিটর)</div>
        </td>
        <td style="width: 33%; text-align: center; padding-top: 35px;">
          <div style="border-top: 1px dashed #64748b; padding-top: 5px;">প্রধান হিসাবরক্ষণ কর্মকর্তা</div>
        </td>
        <td style="width: 33%; text-align: center; padding-top: 35px;">
          <div style="border-top: 1px dashed #64748b; padding-top: 5px;">অধ্যক্ষ / অনুমোদক</div>
        </td>
      </tr>
    </table>
  `;

  exportHtmlToWordDoc({
    fileName: `Financial_Audit_Report_${new Date().toISOString().split("T")[0]}`,
    documentTitle: "Financial Audit Report",
    htmlContent: html,
  });
};

/**
 * 3. Export Student Testimonial / Certificate to Native MS Word (.doc)
 */
export const exportTestimonialToWord = (
  student: {
    id?: string;
    enrollmentNo?: string;
    nameBn?: string;
    nameEn?: string;
    fatherName?: string;
    motherName?: string;
    department?: string;
    session?: string;
    passingYear?: string;
    gpa?: string | number;
    conduct?: string;
  },
  institution?: InstitutionInfo
) => {
  const inst = institution || getInstitutionInfoFromStorage();
  const contactText = [inst.phone, inst.email, inst.website].filter(Boolean).join(" | ") || inst.emailWebsite || "";

  const html = `
    <div class="header-inst-bn">${inst.nameBn || "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি"}</div>
    <div class="header-inst-en">${inst.nameEn || "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY"}</div>
    <div class="header-inst-sub">${inst.address || "ভৈরব, কিশোরগঞ্জ"}${contactText ? ` | ${contactText}` : ""}</div>
    <div class="doc-divider"></div>

    <div class="badge-title">প্রত্যয়নপত্র / প্রশংসাপত্র (TESTIMONIAL)</div>

    <p style="font-size: 11pt; line-height: 2; text-align: justify; margin-top: 25px; margin-bottom: 25px;">
      এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, <strong>${student.nameBn || "শিক্ষার্থী"}</strong> (English: <strong>${
    student.nameEn || "STUDENT"
  }</strong>),
      পিতা: <strong>${student.fatherName || "-----------------"}</strong>, মাতা: <strong>${
    student.motherName || "-----------------"
  }</strong>,
      রেজিস্ট্রেশন/আইডি নং: <strong>${student.enrollmentNo || student.id || "BIMDT-001"}</strong>।
      তিনি এই প্রতিষ্ঠানের <strong>${student.department || "ডিপ্লোমা ইন ডেন্টাল টেকনোলজি"}</strong> বিভাগে 
      <strong>${student.session || "২০২৪-২০২৫"}</strong> সেশনের একজন নিয়মিত শিক্ষার্থী ছিলেন। 
      তিনি <strong>${student.passingYear || "২০২৬"}</strong> সনে অনুষ্ঠিত সমাপনী পরীক্ষায় 
      সিজিপিএ <strong>${student.gpa || "৩.৮৫"}</strong> (৪.০০ এর স্কেলে) পেয়ে উত্তীর্ণ হয়েছেন।
    </p>

    <p style="font-size: 11pt; line-height: 2; text-align: justify; margin-bottom: 30px;">
      অত্র প্রতিষ্ঠানে অধ্যয়নকালীন সময়ে তাহার নৈতিক চরিত্র ও স্বভাব <strong>${
        student.conduct || "উত্তম ও প্রশংসনীয়"
      }</strong> ছিল।
      রাষ্ট্র বা প্রতিষ্ঠান বিরোধী কোনো কার্যকলাপে তাহার জড়িত থাকার তথ্য পাওয়া যায়নি। 
      আমরা তাহার ভবিষ্যৎ জীবনের সর্বাঙ্গীন সাফল্য ও মঙ্গল কামনা করি।
    </p>

    <table class="sign-table" style="margin-top: 80px;">
      <tr>
        <td style="width: 35%; text-align: center; padding-top: 35px;">
          <div style="border-top: 1px dashed #64748b; padding-top: 5px;">প্রশাসনিক কর্মকর্তা</div>
        </td>
        <td style="width: 30%;"></td>
        <td style="width: 35%; text-align: center; padding-top: 35px;">
          <div style="border-top: 1px dashed #64748b; padding-top: 5px;">অধ্যক্ষ (Principal)<br>${
            inst.nameBn || "বিআইএমডিটি"
          }</div>
        </td>
      </tr>
    </table>
  `;

  exportHtmlToWordDoc({
    fileName: `Testimonial_${student.nameEn?.replace(/\s+/g, "_") || student.id || "student"}`,
    documentTitle: `Testimonial - ${student.nameBn || ""}`,
    htmlContent: html,
  });
};
