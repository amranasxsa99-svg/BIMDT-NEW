import {
  generatePrintWatermarkCSS
} from "../utils/printWatermark";

export interface CustomPrintWindowOptions {
  title: string;
  themeColor?: string;
  institution?: {
    nameBn: string;
    address: string;
    logoUrl?: string;
  };
  paperSize?: string;
  orientation?: "portrait" | "landscape";
  margin?: string;
  contentHtml?: string;
}

export const openCustomPrintWindow = ({
  title,
  themeColor = "#0f172a",
  institution = {
    nameBn: "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি",
    address: "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮"
  },
  paperSize = "A4",
  orientation = "portrait",
  margin = "12mm",
  contentHtml = ""
}: CustomPrintWindowOptions) => {
  try {
    const printWin = window.open("", "_blank");
    if (!printWin) {
      alert("ব্রাউজারের পপ-আপ ব্লক আনব্লক করুন!");
      window.print();
      return;
    }

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
        <style>
          @page {
            size: ${paperSize} ${orientation};
            margin: ${margin};
          }
          * { box-sizing: border-box; }
          body {
            font-family: 'SolaimanLipi', 'Nikosh', 'Kalpurush', sans-serif;
            color: #0f172a;
            margin: 0;
            padding: 8px;
            font-size: 11pt;
            background: #fff;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 6px;
            margin-bottom: 12px;
          }
          .header h2 { margin: 0; color: #1e3a8a; font-size: 16pt; }
          .header p { margin: 3px 0; font-size: 9.5pt; color: #475569; }
          .title-badge { text-align: center; margin: 10px 0 14px 0; }
          .title-badge span {
            background: ${themeColor};
            color: #ffffff;
            padding: 4px 22px;
            border-radius: 6px;
            font-weight: bold;
            font-size: 11pt;
            display: inline-block;
          }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #475569; padding: 6px 9px; text-align: left; font-size: 10pt; }
          th { background: #f1f5f9; font-weight: bold; }
          .meta-table { width: 100%; border-collapse: collapse; margin-top: 6px; margin-bottom: 12px; }
          .meta-table td { border: none; padding: 4px 6px; font-size: 10pt; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .footer-signs {
            margin-top: 55px;
            display: flex;
            justify-content: space-between;
            text-align: center;
            font-size: 9.5pt;
          }
          .sign-line { border-top: 1px dashed #334155; width: 160px; padding-top: 4px; }
          ${generatePrintWatermarkCSS()}
        </style>
      </head>
      <body>
        <div class="header">
          ${institution?.logoUrl ? `<img src="${institution.logoUrl}" alt="Logo" style="height: 52px; max-width: 70px; object-fit: contain; margin-bottom: 4px;" />` : ""}
          <h2>${institution.nameBn}</h2>
          <p>${institution.address}</p>
        </div>
        <div class="title-badge">
          <span>${title}</span>
        </div>

        ${contentHtml}

        <div class="footer-signs">
          <div><div class="sign-line">হিসাবরক্ষক / প্রস্তুতকারী</div></div>
          <div><div class="sign-line">যাচাইকারী</div></div>
          <div><div class="sign-line">অধ্যক্ষ / পরিচালক</div></div>
        </div>

        <script>
          window.onload = function() {
            window.focus();
            window.print();
            window.close();
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  } catch (err) {
    console.error("Print error:", err);
    window.print();
  }
};
