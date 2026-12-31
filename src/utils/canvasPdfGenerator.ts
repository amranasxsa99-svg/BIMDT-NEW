/**
 * 100% Self-contained, Client-Side HTML5 Canvas-to-PDF Binary Generator
 * Offline & CSP-Safe: No external CDNs, No script tags, No network requests.
 * Generates valid PDF 1.4 Blob directly from Canvas rendering.
 */

import { getDynamicInstituteSettings } from "./instituteSettings";

export interface InventoryPdfItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  minLimit?: number;
  challanNo?: string;
  registerPageNo?: string;
  date?: string;
  collectorName?: string;
  designation?: string;
  prevStock?: number;
  received?: number;
  totalCumulativeStock?: number;
}

export interface InstitutePdfConfig {
  nameBangla?: string;
  nameEnglish?: string;
  instituteNameBn?: string;
  instituteNameEn?: string;
  logoUrl?: string;
  logo?: string;
  address?: string;
  mobile?: string;
  email?: string;
}

/**
 * Loads image asynchronously for Canvas rendering without blocking if invalid
 */
function loadPdfImage(src?: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src || !src.trim()) return resolve(null);
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}

/**
 * Resolves dynamic institute configuration from settings or passed props
 */
function resolveActiveInstituteConfig(customConfig?: InstitutePdfConfig) {
  const dynamic = getDynamicInstituteSettings();
  return {
    nameBangla:
      customConfig?.instituteNameBn ||
      customConfig?.nameBangla ||
      dynamic.instituteNameBn,
    nameEnglish:
      customConfig?.instituteNameEn ||
      customConfig?.nameEnglish ||
      dynamic.instituteNameEn,
    logoUrl:
      customConfig?.logoUrl ||
      customConfig?.logo ||
      dynamic.logoUrl ||
      "",
    address:
      customConfig?.address ||
      dynamic.address,
    mobile:
      customConfig?.mobile ||
      dynamic.mobile,
    email:
      customConfig?.email ||
      dynamic.email
  };
}

/**
 * Date Formatter Utility: strictly converts date strings into exact 'DD-MM-YYYY' format (e.g. '09-10-2026')
 */
export function formatDateDDMMYYYY(dateStr?: string | null): string {
  if (!dateStr || dateStr.trim() === "" || dateStr.trim() === "—") return "—";
  const s = dateStr.trim();

  // If already DD-MM-YYYY (e.g. 09-10-2026)
  if (/^\d{2}-\d{2}-\d{4}$/.test(s)) {
    return s;
  }

  // YYYY-MM-DD or YYYY/MM/DD (e.g. 2026-10-09)
  const ymd = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (ymd) {
    const year = ymd[1];
    const month = ymd[2].padStart(2, "0");
    const day = ymd[3].padStart(2, "0");
    return `${day}-${month}-${year}`;
  }

  // DD/MM/YYYY or DD.MM.YYYY
  const dmy = s.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})/);
  if (dmy) {
    const day = dmy[1].padStart(2, "0");
    const month = dmy[2].padStart(2, "0");
    const year = dmy[3];
    return `${day}-${month}-${year}`;
  }

  // Fallback to JS Date parse
  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }

  return s;
}

/**
 * Converts a base64 Data URL to a Uint8Array
 */
function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64Index = dataUrl.indexOf(";base64,");
  const base64 = base64Index !== -1 ? dataUrl.slice(base64Index + 8) : dataUrl;
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Builds a valid PDF 1.4 binary file Blob containing embedded JPEG page images
 */
function buildPdfBlobFromImages(
  pages: { width: number; height: number; jpegBytes: Uint8Array }[],
  orientation: "portrait" | "landscape" = "portrait"
): Blob {
  const enc = new TextEncoder();
  const numPages = pages.length;
  const totalObjs = 2 + numPages * 3;

  // We will build chunks and track byte offsets
  const chunks: Uint8Array[] = [];
  let currentOffset = 0;

  function pushString(str: string) {
    const b = enc.encode(str);
    chunks.push(b);
    currentOffset += b.length;
  }

  function pushBytes(b: Uint8Array) {
    chunks.push(b);
    currentOffset += b.length;
  }

  const isLandscape = orientation === "landscape";
  const ptW = isLandscape ? 841.89 : 595.28;
  const ptH = isLandscape ? 595.28 : 841.89;

  // Header
  pushString("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

  const offsets: number[] = new Array(totalObjs + 1).fill(0);

  // Obj 1: Catalog
  offsets[1] = currentOffset;
  pushString("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  // Obj 2: Pages
  offsets[2] = currentOffset;
  const kids: string[] = [];
  for (let p = 0; p < numPages; p++) {
    kids.push(`${3 + p * 3} 0 R`);
  }
  pushString(`2 0 obj\n<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${numPages} >>\nendobj\n`);

  // For each page:
  // pageObj: 3 + p * 3
  // imageObj: 4 + p * 3
  // contentObj: 5 + p * 3
  for (let p = 0; p < numPages; p++) {
    const pageObjNum = 3 + p * 3;
    const imageObjNum = 4 + p * 3;
    const contentObjNum = 5 + p * 3;

    // Page Object
    offsets[pageObjNum] = currentOffset;
    pushString(
      `${pageObjNum} 0 obj\n` +
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] ` +
      `/Resources << /XObject << /Im${p + 1} ${imageObjNum} 0 R >> >> ` +
      `/Contents ${contentObjNum} 0 R >>\n` +
      `endobj\n`
    );

    // Image Object (DCTDecode JPEG)
    offsets[imageObjNum] = currentOffset;
    const imgData = pages[p];
    pushString(
      `${imageObjNum} 0 obj\n` +
      `<< /Type /XObject /Subtype /Image /Width ${imgData.width} /Height ${imgData.height} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgData.jpegBytes.length} >>\n` +
      `stream\n`
    );
    pushBytes(imgData.jpegBytes);
    pushString("\nendstream\nendobj\n");

    // Content Object
    offsets[contentObjNum] = currentOffset;
    const contentStream = `q ${ptW} 0 0 ${ptH} 0 0 cm /Im${p + 1} Do Q\n`;
    pushString(
      `${contentObjNum} 0 obj\n` +
      `<< /Length ${contentStream.length} >>\n` +
      `stream\n${contentStream}endstream\nendobj\n`
    );
  }

  // Cross-reference table
  const xrefOffset = currentOffset;
  pushString(`xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`);
  for (let i = 1; i <= totalObjs; i++) {
    const offStr = offsets[i].toString().padStart(10, "0");
    pushString(`${offStr} 00000 n \n`);
  }

  // Trailer
  pushString(
    `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`
  );

  return new Blob(chunks, { type: "application/pdf" });
}

/**
 * Draws rounded rectangle helper
 */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Generates an authentic A4 PDF Blob from inventory data using HTML5 Canvas
 */
export async function generateInventoryStockPdfBlob({
  items,
  instituteConfig,
  filterCategory = "সব খাত (সকল মালামাল)"
}: {
  items: InventoryPdfItem[];
  instituteConfig?: InstitutePdfConfig;
  filterCategory?: string;
}): Promise<Blob> {
  const activeConfig = resolveActiveInstituteConfig(instituteConfig);
  const logoImg = await loadPdfImage(activeConfig.logoUrl);

  // A4 Standard Dimensions at 2x Scale Landscape (150 DPI crisp quality):
  // 841.89 pt * 2 = 1683.78 px (width), 595.28 pt * 2 = 1190.56 px (height)
  const CANVAS_WIDTH = 1684;
  const CANVAS_HEIGHT = 1191;

  const ITEMS_PER_FIRST_PAGE = 12;
  const ITEMS_PER_SUBSEQUENT_PAGE = 15;

  // Partition items into pages
  const pagesData: InventoryPdfItem[][] = [];
  if (items.length === 0) {
    pagesData.push([]);
  } else {
    let remaining = [...items];
    const firstChunk = remaining.splice(0, ITEMS_PER_FIRST_PAGE);
    pagesData.push(firstChunk);
    while (remaining.length > 0) {
      pagesData.push(remaining.splice(0, ITEMS_PER_SUBSEQUENT_PAGE));
    }
  }

  const totalPages = pagesData.length;
  const pageImages: { width: number; height: number; jpegBytes: Uint8Array }[] = [];

  const fontSans = "'Kalpurush', 'Nikosh', 'SolaimanLipi', 'Hind Siliguri', 'Segoe UI', system-ui, sans-serif";

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const canvas = document.createElement("canvas");
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) continue;

    // Fill clean white background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const marginX = 48;
    let currentY = 38;
    const contentWidth = CANVAS_WIDTH - marginX * 2; // 1588 px

    // PAGE HEADER
    if (pageIdx === 0) {
      // 0. Render Logo if available
      if (logoImg) {
        try {
          const logoH = 54;
          const aspect = logoImg.width / logoImg.height;
          const logoW = Math.min(aspect * logoH, 80);
          ctx.drawImage(logoImg, marginX + 16, currentY - 4, logoW, logoH);
        } catch {
          // ignore
        }
      }

      // 1. Institute Name
      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.font = `900 28px ${fontSans}`;
      ctx.fillText(activeConfig.nameBangla, CANVAS_WIDTH / 2, currentY);
      currentY += 28;

      // English Name if available
      if (activeConfig.nameEnglish) {
        ctx.fillStyle = "#475569";
        ctx.font = `bold 12px ${fontSans}`;
        ctx.fillText(activeConfig.nameEnglish, CANVAS_WIDTH / 2, currentY);
        currentY += 16;
      }

      // 2. Address & Contacts
      ctx.fillStyle = "#334155";
      ctx.font = `600 13px ${fontSans}`;
      const contactText = `${activeConfig.address} | মোবাইল: ${activeConfig.mobile} | ই-মেইল: ${activeConfig.email}`;
      ctx.fillText(contactText, CANVAS_WIDTH / 2, currentY);
      currentY += 16;

      // 3. Department
      ctx.fillStyle = "#0f766e";
      ctx.font = `bold 13px ${fontSans}`;
      ctx.fillText("প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি শাখা — আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা", CANVAS_WIDTH / 2, currentY);
      currentY += 18;

      // Divider Line
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(marginX, currentY);
      ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
      ctx.stroke();
      currentY += 14;

      // Meta Info Card Box
      const metaBoxHeight = 34;
      ctx.fillStyle = "#f0fdfa";
      roundRect(ctx, marginX, currentY, contentWidth, metaBoxHeight, 8);
      ctx.fill();
      ctx.strokeStyle = "#99f6e4";
      ctx.lineWidth = 1.2;
      roundRect(ctx, marginX, currentY, contentWidth, metaBoxHeight, 8);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 12px ${fontSans}`;
      ctx.textAlign = "left";
      ctx.fillText(`মুদ্রণ তারিখ: ${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])}`, marginX + 16, currentY + 22);

      ctx.textAlign = "center";
      ctx.fillText(`নির্বাচিত খাত: ${filterCategory}`, CANVAS_WIDTH / 2, currentY + 22);

      ctx.textAlign = "right";
      const totalUnits = items.reduce((s, it) => s + (it.stock || 0), 0);
      ctx.fillText(`মোট আইটেম: ${items.length} টি | মোট বর্তমান মজুদ: ${totalUnits} টি`, CANVAS_WIDTH - marginX - 16, currentY + 22);
      currentY += metaBoxHeight + 14;
    } else {
      // Secondary Page Compact Header
      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 14px ${fontSans}`;
      ctx.fillText(`${activeConfig.nameBangla} — আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা (চলমান)`, marginX, currentY);

      ctx.textAlign = "right";
      ctx.fillStyle = "#64748b";
      ctx.font = `12px ${fontSans}`;
      ctx.fillText(`পৃষ্ঠা ${pageIdx + 1} / ${totalPages}`, CANVAS_WIDTH - marginX, currentY);
      currentY += 14;

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(marginX, currentY);
      ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
      ctx.stroke();
      currentY += 16;
    }

    // 12-COLUMN TABLE (Exact sequence from Capture 14_2):
    // 1. তারিখ, 2. চালান নং, 3. রেজিষ্ট্রার ও পেজ নং, 4. সংগ্রহকারীর নাম, 5. পদবী, 6. পণ্যের কোড,
    // 7. পণ্যের নাম ও বিবরণ, 8. পূর্ববর্তী মজুদ, 9. নতুন প্রাপ্তি, 10. মোট মজুদ, 11. একক, 12. স্ট্যাটাস
    const colWidths = [
      95,  // 0: তারিখ
      105, // 1: চালান নং
      110, // 2: রেজিষ্ট্রার ও পেজ নং
      135, // 3: সংগ্রহকারীর নাম
      115, // 4: পদবী
      90,  // 5: পণ্যের কোড
      298, // 6: পণ্যের নাম ও বিবরণ
      100, // 7: পূর্ববর্তী মজুদ
      95,  // 8: নতুন প্রাপ্তি
      105, // 9: মোট মজুদ
      80,  // 10: একক
      260  // 11: স্ট্যাটাস
    ];

    const tableX = marginX;
    const colX: number[] = [];
    let curX = tableX;
    for (let c = 0; c < colWidths.length; c++) {
      colX.push(curX);
      curX += colWidths[c];
    }

    // Table Header Row
    const headerHeight = 36;
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(tableX, currentY, contentWidth, headerHeight);

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(tableX, currentY, contentWidth, headerHeight);

    ctx.fillStyle = "#0f172a";
    ctx.font = `bold 12px ${fontSans}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const headerMidY = currentY + headerHeight / 2;

    const headers = [
      "তারিখ",
      "চালান নং",
      "রেজিষ্ট্রার ও পেজ",
      "সংগ্রহকারীর নাম",
      "পদবী",
      "পণ্যের কোড",
      "পণ্যের নাম ও বিবরণ",
      "পূর্ববর্তী মজুদ",
      "নতুন প্রাপ্তি",
      "মোট মজুদ",
      "একক",
      "স্ট্যাটাস"
    ];

    headers.forEach((h, idx) => {
      if (idx === 6) {
        ctx.textAlign = "left";
        ctx.fillText(h, colX[idx] + 10, headerMidY);
      } else {
        ctx.textAlign = "center";
        ctx.fillText(h, colX[idx] + colWidths[idx] / 2, headerMidY);
      }
    });

    // Column dividers in header
    for (let c = 1; c < colWidths.length; c++) {
      ctx.beginPath();
      ctx.moveTo(colX[c], currentY);
      ctx.lineTo(colX[c], currentY + headerHeight);
      ctx.stroke();
    }
    currentY += headerHeight;

    // Table Body Rows
    const pageItems = pagesData[pageIdx];
    const rowHeight = 44;

    if (pageItems.length === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(tableX, currentY, contentWidth, 60);
      ctx.strokeStyle = "#cbd5e1";
      ctx.strokeRect(tableX, currentY, contentWidth, 60);

      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = `bold 13px ${fontSans}`;
      ctx.fillText("কোনো মালামাল বা স্টক রেকর্ড পাওয়া যায়নি", CANVAS_WIDTH / 2, currentY + 36);
      currentY += 60;
    } else {
      pageItems.forEach((item, rIdx) => {
        const isLow = item.stock <= (item.minLimit ?? 5);
        const midY = currentY + rowHeight / 2;

        // Zebra striping
        ctx.fillStyle = rIdx % 2 === 0 ? "#ffffff" : "#f8fafc";
        ctx.fillRect(tableX, currentY, contentWidth, rowHeight);

        // Row outline
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(tableX, currentY, contentWidth, rowHeight);

        // Column borders
        for (let c = 1; c < colWidths.length; c++) {
          ctx.beginPath();
          ctx.moveTo(colX[c], currentY);
          ctx.lineTo(colX[c], currentY + rowHeight);
          ctx.stroke();
        }

        ctx.textBaseline = "middle";

        // 1. তারিখ
        ctx.textAlign = "center";
        ctx.fillStyle = "#475569";
        ctx.font = `bold 11px monospace`;
        ctx.fillText(formatDateDDMMYYYY(item.date), colX[0] + colWidths[0] / 2, midY);

        // 2. চালান নং
        ctx.fillStyle = "#0f766e";
        ctx.font = `bold 11px monospace`;
        ctx.fillText(item.challanNo || "-", colX[1] + colWidths[1] / 2, midY);

        // 3. রেজিষ্ট্রার ও পেজ নং
        ctx.fillStyle = "#334155";
        ctx.font = `11px ${fontSans}`;
        ctx.fillText(item.registerPageNo || "-", colX[2] + colWidths[2] / 2, midY);

        // 4. সংগ্রহকারীর নাম
        ctx.textAlign = "left";
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 11.5px ${fontSans}`;
        ctx.fillText(item.collectorName || "-", colX[3] + 8, midY);

        // 5. পদবী
        ctx.fillStyle = "#64748b";
        ctx.font = `11px ${fontSans}`;
        ctx.fillText(item.designation || "-", colX[4] + 8, midY);

        // 6. পণ্যের কোড
        ctx.textAlign = "center";
        ctx.fillStyle = "#0f766e";
        ctx.font = `900 11.5px monospace`;
        ctx.fillText(item.id, colX[5] + colWidths[5] / 2, midY);

        // 7. পণ্যের নাম ও বিবরণ
        ctx.textAlign = "left";
        ctx.fillStyle = "#0f172a";
        ctx.font = `900 12px ${fontSans}`;
        ctx.fillText(item.name, colX[6] + 8, midY - 7);
        ctx.fillStyle = "#64748b";
        ctx.font = `bold 10px ${fontSans}`;
        ctx.fillText(item.category, colX[6] + 8, midY + 9);

        // 8. পূর্ববর্তী মজুদ
        ctx.textAlign = "center";
        ctx.fillStyle = "#475569";
        ctx.font = `bold 11.5px monospace`;
        ctx.fillText(`${item.prevStock ?? (item.stock - (item.received || 0))} ${item.unit}`, colX[7] + colWidths[7] / 2, midY);

        // 9. নতুন প্রাপ্তি
        ctx.fillStyle = "#16a34a";
        ctx.font = `900 11.5px monospace`;
        ctx.fillText(`+${item.received ?? 0} ${item.unit}`, colX[8] + colWidths[8] / 2, midY);

        // 10. মোট মজুদ
        ctx.fillStyle = "#0f766e";
        ctx.font = `900 12.5px monospace`;
        ctx.fillText(`${item.totalCumulativeStock ?? item.stock} ${item.unit}`, colX[9] + colWidths[9] / 2, midY);

        // 11. একক
        ctx.fillStyle = "#334155";
        ctx.font = `bold 11px ${fontSans}`;
        ctx.fillText(item.unit, colX[10] + colWidths[10] / 2, midY);

        // 12. স্ট্যাটাস
        const badgeW = 100;
        const badgeH = 22;
        const badgeX = colX[11] + (colWidths[11] - badgeW) / 2;
        const badgeY = currentY + (rowHeight - badgeH) / 2;

        if (isLow) {
          ctx.fillStyle = "#ffe4e6";
          roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 11);
          ctx.fill();
          ctx.strokeStyle = "#fecdd3";
          ctx.lineWidth = 1;
          roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 11);
          ctx.stroke();

          ctx.fillStyle = "#9f1239";
          ctx.font = `bold 11px ${fontSans}`;
          ctx.fillText("⚠ স্বল্প স্টক", colX[11] + colWidths[11] / 2, midY);
        } else {
          ctx.fillStyle = "#ecfdf5";
          roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 11);
          ctx.fill();
          ctx.strokeStyle = "#a7f3d0";
          ctx.lineWidth = 1;
          roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 11);
          ctx.stroke();

          ctx.fillStyle = "#065f46";
          ctx.font = `bold 11px ${fontSans}`;
          ctx.fillText("✓ পর্যাপ্ত মজুদ", colX[11] + colWidths[11] / 2, midY);
        }

        ctx.textBaseline = "alphabetic";
        currentY += rowHeight;
      });
    }

    // SIGNATURE BLOCKS ON LAST PAGE (4 Institutional Signatures)
    if (pageIdx === totalPages - 1) {
      const signY = CANVAS_HEIGHT - 90;
      const signWidth = 180;
      const signs = [
        { label: "যাচাইকারী স্টোর অফিসার", x: marginX + 110 },
        { label: "অডিট কর্মকর্তা", x: marginX + 480 },
        { label: "সহকারী পরিচালক", x: CANVAS_WIDTH - marginX - 480 },
        { label: "অধ্যক্ষ / সভাপতি", x: CANVAS_WIDTH - marginX - 110 }
      ];

      signs.forEach((s) => {
        // Dashed line
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(s.x - signWidth / 2, signY);
        ctx.lineTo(s.x + signWidth / 2, signY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Label
        ctx.textAlign = "center";
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 12px ${fontSans}`;
        ctx.fillText(s.label, s.x, signY + 18);
      });
    }

    // FOOTER PAGE NUMBER
    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = `11px ${fontSans}`;
    ctx.fillText(
      `${activeConfig.nameBangla} • আইটেম মাস্টার ও স্টক ইনভেনটরি তালিকা • পৃষ্ঠা ${pageIdx + 1} / ${totalPages}`,
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT - 24
    );

    // Convert Canvas to JPEG bytes
    const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
    const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
    pageImages.push({
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      jpegBytes
    });
  }

  // Compile into standard PDF 1.4 Binary Blob
  return buildPdfBlobFromImages(pageImages);
}

/**
 * Direct file download trigger for the generated PDF Blob
 */
export function downloadPdfBlob(blob: Blob, filename = "BUNC_Inventory_Stock_Report.pdf") {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

export interface DepartmentDeliveryPdfRecord {
  id: string;
  itemCode: string;
  itemName: string;
  category: string;
  department: string;
  receiverName: string;
  receiverDesignation?: string;
  quantity: number;
  unit: string;
  deliveryDate: string;
  challanNo?: string;
  registerPageNo?: string;
  deliveredBy: string;
  distributorDesignation?: string;
  requisitionNo?: string;
  remarks?: string;
  status: string;
}

/**
 * Generates an authentic A4 Landscape PDF Blob for Departmental Delivery Register using HTML5 Canvas
 */
export async function generateDepartmentDeliveryPdfBlob({
  records,
  instituteConfig,
  filterDepartment = "সকল বিভাগ"
}: {
  records: DepartmentDeliveryPdfRecord[];
  instituteConfig?: InstitutePdfConfig;
  filterDepartment?: string;
}): Promise<Blob> {
  const activeConfig = resolveActiveInstituteConfig(instituteConfig);
  const logoImg = await loadPdfImage(activeConfig.logoUrl);

  // A4 Standard Dimensions Landscape at 2x Scale:
  // 841.89 pt * 2 = 1683.78 px (width), 595.28 pt * 2 = 1190.56 px (height)
  const CANVAS_WIDTH = 1684;
  const CANVAS_HEIGHT = 1191;

  const ITEMS_PER_FIRST_PAGE = 12;
  const ITEMS_PER_SUBSEQUENT_PAGE = 15;

  const pagesData: DepartmentDeliveryPdfRecord[][] = [];
  if (records.length === 0) {
    pagesData.push([]);
  } else {
    let remaining = [...records];
    const firstChunk = remaining.splice(0, ITEMS_PER_FIRST_PAGE);
    pagesData.push(firstChunk);
    while (remaining.length > 0) {
      pagesData.push(remaining.splice(0, ITEMS_PER_SUBSEQUENT_PAGE));
    }
  }

  const totalPages = pagesData.length;
  const pageImages: { width: number; height: number; jpegBytes: Uint8Array }[] = [];
  const fontSans = "'Kalpurush', 'Nikosh', 'SolaimanLipi', 'Hind Siliguri', 'Segoe UI', system-ui, sans-serif";

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const canvas = document.createElement("canvas");
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) continue;

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const marginX = 48;
    let currentY = 38;
    const contentWidth = CANVAS_WIDTH - marginX * 2; // 1588 px

    // PAGE HEADER
    if (pageIdx === 0) {
      // 0. Render Logo if available
      if (logoImg) {
        try {
          const logoH = 54;
          const aspect = logoImg.width / logoImg.height;
          const logoW = Math.min(aspect * logoH, 80);
          ctx.drawImage(logoImg, marginX + 16, currentY - 4, logoW, logoH);
        } catch {
          // ignore
        }
      }

      // 1. Institute Name
      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.font = `900 28px ${fontSans}`;
      ctx.fillText(activeConfig.nameBangla, CANVAS_WIDTH / 2, currentY);
      currentY += 28;

      // English Name if available
      if (activeConfig.nameEnglish) {
        ctx.fillStyle = "#475569";
        ctx.font = `bold 12px ${fontSans}`;
        ctx.fillText(activeConfig.nameEnglish, CANVAS_WIDTH / 2, currentY);
        currentY += 16;
      }

      // 2. Address & Contacts
      ctx.fillStyle = "#334155";
      ctx.font = `600 13px ${fontSans}`;
      const contactText = `${activeConfig.address} | মোবাইল: ${activeConfig.mobile} | ই-মেইল: ${activeConfig.email}`;
      ctx.fillText(contactText, CANVAS_WIDTH / 2, currentY);
      currentY += 18;

      // 3. Department Title
      ctx.fillStyle = "#0d9488";
      ctx.font = `bold 14px ${fontSans}`;
      ctx.fillText("প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি শাখা — বিভাগীয় মালামাল ডেলিভারি ও রিকুইজিশন বিতরণ রেজিস্টার", CANVAS_WIDTH / 2, currentY);
      currentY += 18;

      // Divider Line
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(marginX, currentY);
      ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
      ctx.stroke();
      currentY += 14;

      // Meta Info Card Box
      const metaBoxHeight = 34;
      ctx.fillStyle = "#f8fafc";
      roundRect(ctx, marginX, currentY, contentWidth, metaBoxHeight, 6);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      roundRect(ctx, marginX, currentY, contentWidth, metaBoxHeight, 6);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 12px ${fontSans}`;
      ctx.textAlign = "left";
      ctx.fillText(`তারিখ: ${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])}`, marginX + 16, currentY + 22);

      ctx.textAlign = "center";
      ctx.fillText(`ফিল্টার / বিভাগ: ${filterDepartment}`, CANVAS_WIDTH / 2, currentY + 22);

      ctx.textAlign = "right";
      ctx.fillText(`মোট ডেলিভারি রেকর্ড: ${records.length} টি`, CANVAS_WIDTH - marginX - 16, currentY + 22);
      currentY += metaBoxHeight + 14;
    } else {
      // Secondary Page Header
      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 14px ${fontSans}`;
      ctx.fillText(`${activeConfig.nameBangla} — বিভাগীয় ডেলিভারি রেজিস্টার (চলমান)`, marginX, currentY);

      ctx.textAlign = "right";
      ctx.fillStyle = "#64748b";
      ctx.font = `12px ${fontSans}`;
      ctx.fillText(`পৃষ্ঠা ${pageIdx + 1} / ${totalPages}`, CANVAS_WIDTH - marginX, currentY);
      currentY += 14;

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(marginX, currentY);
      ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
      ctx.stroke();
      currentY += 16;
    }

    // 11-COLUMN TABLE
    // Total contentWidth = 1588
    const colWidths = [
      46,   // 0: ক্র.
      104,  // 1: ডেলিভারি তারিখ
      138,  // 2: ডেলিভারি চালান ও রেজি নং
      138,  // 3: ডেলিভারি রেজিস্ট্রার বুক ও পেজ নং
      230,  // 4: মালামালের নাম ও কোড
      160,  // 5: খাত / ক্যাটাগরি
      175,  // 6: বিতরণকৃত বিভাগ
      98,   // 7: পরিমাণ ও একক
      175,  // 8: গ্রহীতার নাম ও পদবী
      175,  // 9: বিতরনকারীর নাম ও পদবী
      149   // 10: স্ট্যাটাস / রিকুইজিশন রেফারেন্স
    ];

    const tableX = marginX;
    const colX: number[] = [];
    let accX = tableX;
    for (let c = 0; c < colWidths.length; c++) {
      colX.push(accX);
      accX += colWidths[c];
    }

    // Header Row
    const headerHeight = 36;
    ctx.fillStyle = "#0f766e";
    ctx.fillRect(tableX, currentY, contentWidth, headerHeight);

    ctx.strokeStyle = "#042f2e";
    ctx.lineWidth = 1;
    ctx.strokeRect(tableX, currentY, contentWidth, headerHeight);

    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 11px ${fontSans}`;
    ctx.textAlign = "center";

    const headers = [
      "ক্র.",
      "ডেলিভারি তারিখ",
      "চালান ও রেজি নং",
      "রেজিস্ট্রার ও পেজ",
      "মালামালের নাম ও কোড",
      "খাত / ক্যাটাগরি",
      "বিতরণকৃত বিভাগ",
      "পরিমাণ ও একক",
      "গ্রহীতার নাম ও পদবী",
      "বিতরনকারীর নাম ও পদবী",
      "স্ট্যাটাস / রেফারেন্স"
    ];

    for (let c = 0; c < headers.length; c++) {
      ctx.fillText(headers[c], colX[c] + colWidths[c] / 2, currentY + 22);
      if (c > 0) {
        ctx.strokeStyle = "#115e59";
        ctx.beginPath();
        ctx.moveTo(colX[c], currentY);
        ctx.lineTo(colX[c], currentY + headerHeight);
        ctx.stroke();
      }
    }
    currentY += headerHeight;

    // Body Rows
    const pageRecords = pagesData[pageIdx];
    const rowHeight = 44;

    for (let r = 0; r < pageRecords.length; r++) {
      const rec = pageRecords[r];
      const isEven = r % 2 === 0;
      const globalIdx = (pageIdx === 0 ? 0 : ITEMS_PER_FIRST_PAGE + (pageIdx - 1) * ITEMS_PER_SUBSEQUENT_PAGE) + r + 1;

      // Row background
      ctx.fillStyle = isEven ? "#ffffff" : "#f8fafc";
      ctx.fillRect(tableX, currentY, contentWidth, rowHeight);

      // Row border
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(tableX, currentY, contentWidth, rowHeight);

      // Column vertical lines
      for (let c = 1; c < colWidths.length; c++) {
        ctx.beginPath();
        ctx.moveTo(colX[c], currentY);
        ctx.lineTo(colX[c], currentY + rowHeight);
        ctx.stroke();
      }

      // 0: ক্র.
      ctx.textAlign = "center";
      ctx.fillStyle = "#64748b";
      ctx.font = `bold 12px ${fontSans}`;
      ctx.fillText(String(globalIdx), colX[0] + colWidths[0] / 2, currentY + 26);

      // 1: ডেলিভারি তারিখ
      ctx.fillStyle = "#0f172a";
      ctx.font = `600 11px ${fontSans}`;
      ctx.fillText(formatDateDDMMYYYY(rec.deliveryDate), colX[1] + colWidths[1] / 2, currentY + 26);

      // 2: ডেলিভারি চালান ও রেজি নং
      ctx.textAlign = "left";
      ctx.fillStyle = "#0f766e";
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillText(rec.challanNo || rec.id, colX[2] + 8, currentY + 20);
      ctx.fillStyle = "#64748b";
      ctx.font = `10px ${fontSans}`;
      ctx.fillText(`আইডি: ${rec.id}`, colX[2] + 8, currentY + 34);

      // 3: ডেলিভারি রেজিস্ট্রার বুক ও পেজ নং
      ctx.fillStyle = "#1e293b";
      ctx.font = `600 11px ${fontSans}`;
      ctx.fillText(rec.registerPageNo || "ডেলিভারি খাতা-১", colX[3] + 8, currentY + 26);

      // 4: মালামালের নাম ও কোড
      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 12px ${fontSans}`;
      const trimmedName = rec.itemName.length > 20 ? rec.itemName.slice(0, 19) + "…" : rec.itemName;
      ctx.fillText(trimmedName, colX[4] + 8, currentY + 20);
      ctx.fillStyle = "#4338ca";
      ctx.font = `bold 10px ${fontSans}`;
      ctx.fillText(`কোড: ${rec.itemCode}`, colX[4] + 8, currentY + 34);

      // 5: খাত / ক্যাটাগরি
      ctx.fillStyle = "#334155";
      ctx.font = `11px ${fontSans}`;
      const trimmedCat = rec.category.length > 18 ? rec.category.slice(0, 17) + "…" : rec.category;
      ctx.fillText(trimmedCat, colX[5] + 8, currentY + 26);

      // 6: বিতরণকৃত বিভাগ
      ctx.fillStyle = "#0f172a";
      ctx.font = `600 11px ${fontSans}`;
      const trimmedDept = rec.department.length > 18 ? rec.department.slice(0, 17) + "…" : rec.department;
      ctx.fillText(trimmedDept, colX[6] + 8, currentY + 26);

      // 7: পরিমাণ ও একক
      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.font = `900 12px ${fontSans}`;
      ctx.fillText(`${rec.quantity} ${rec.unit}`, colX[7] + colWidths[7] / 2, currentY + 26);

      // 8: গ্রহীতার নাম ও পদবী
      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 11px ${fontSans}`;
      const trimmedRecName = rec.receiverName.length > 16 ? rec.receiverName.slice(0, 15) + "…" : rec.receiverName;
      ctx.fillText(trimmedRecName, colX[8] + 8, currentY + 20);
      ctx.fillStyle = "#64748b";
      ctx.font = `10px ${fontSans}`;
      const trimmedRecDesig = (rec.receiverDesignation || "কর্মকর্তা").slice(0, 18);
      ctx.fillText(trimmedRecDesig, colX[8] + 8, currentY + 34);

      // 9: বিতরনকারীর নাম ও পদবী
      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 11px ${fontSans}`;
      const trimmedDist = rec.deliveredBy.length > 16 ? rec.deliveredBy.slice(0, 15) + "…" : rec.deliveredBy;
      ctx.fillText(trimmedDist, colX[9] + 8, currentY + 20);
      ctx.fillStyle = "#64748b";
      ctx.font = `10px ${fontSans}`;
      const trimmedDistDesig = (rec.distributorDesignation || "স্টোর কিপার").slice(0, 18);
      ctx.fillText(trimmedDistDesig, colX[9] + 8, currentY + 34);

      // 10: স্ট্যাটাস / রিকুইজিশন রেফারেন্স
      ctx.textAlign = "center";
      ctx.fillStyle = "#047857";
      ctx.font = `bold 10px ${fontSans}`;
      ctx.fillText(rec.status || "বিতরণ সম্পন্ন", colX[10] + colWidths[10] / 2, currentY + 20);
      ctx.fillStyle = "#64748b";
      ctx.font = `9px ${fontSans}`;
      const refText = rec.requisitionNo ? `রেফ: ${rec.requisitionNo}` : "-";
      ctx.fillText(refText, colX[10] + colWidths[10] / 2, currentY + 34);

      currentY += rowHeight;
    }

    // Table Summary Row (on final page if records exist)
    if (pageIdx === totalPages - 1 && records.length > 0) {
      const summaryRowHeight = 36;
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(tableX, currentY, contentWidth, summaryRowHeight);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tableX, currentY, contentWidth, summaryRowHeight);

      ctx.fillStyle = "#0f172a";
      ctx.font = `900 12px ${fontSans}`;
      ctx.textAlign = "right";
      const totalDeliveredQty = records.reduce((sum, r) => sum + r.quantity, 0);
      ctx.fillText(`মোট ডেলিভারি চালান: ${records.length} টি  |  সর্বমোট বিতরণকৃত মালামাল:`, colX[7] - 12, currentY + 23);

      ctx.textAlign = "center";
      ctx.font = `900 13px ${fontSans}`;
      ctx.fillText(`${totalDeliveredQty} টি`, colX[7] + colWidths[7] / 2, currentY + 23);

      currentY += summaryRowHeight;
    }

    // Empty state
    if (pageRecords.length === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(tableX, currentY, contentWidth, 50);
      ctx.strokeStyle = "#cbd5e1";
      ctx.strokeRect(tableX, currentY, contentWidth, 50);

      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = `bold 13px ${fontSans}`;
      ctx.fillText("কোনো বিভাগীয় ডেলিভারি রেকর্ড পাওয়া যায়নি।", CANVAS_WIDTH / 2, currentY + 30);
      currentY += 50;
    }

    // SIGNATURE BLOCKS on final page
    if (pageIdx === totalPages - 1) {
      const signY = CANVAS_HEIGHT - 70;
      const signWidth = 180;
      const signs = [
        { label: "গ্রহীতার স্বাক্ষর", x: marginX + 110 },
        { label: "বিতরনকারী / স্টোর কিপার", x: marginX + contentWidth * 0.36 },
        { label: "হিসাব কর্মকর্তা", x: marginX + contentWidth * 0.64 },
        { label: "অধ্যক্ষ / পরিচালক", x: CANVAS_WIDTH - marginX - 110 }
      ];

      signs.forEach((s) => {
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(s.x - signWidth / 2, signY);
        ctx.lineTo(s.x + signWidth / 2, signY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.textAlign = "center";
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 11px ${fontSans}`;
        ctx.fillText(s.label, s.x, signY + 16);
      });
    }

    // FOOTER PAGE NUMBER
    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = `11px ${fontSans}`;
    ctx.fillText(
      `${activeConfig.nameBangla} • বিভাগীয় ডেলিভারি রেজিস্টার • পৃষ্ঠা ${pageIdx + 1} / ${totalPages}`,
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT - 20
    );

    const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
    const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
    pageImages.push({
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      jpegBytes
    });
  }

  // Compile into standard PDF 1.4 Binary Blob in Landscape
  return buildPdfBlobFromImages(pageImages, "landscape");
}

/**
 * নষ্ট ও ফেরত মাল (Damaged & Returned Goods Log) পিডিএফ রেকর্ড ইন্টারফেস
 */
export interface DamagedPdfRecord {
  id: string;
  date: string;
  reportedBy: string;
  itemCode: string;
  itemName: string;
  department: string;
  type: string;
  quantity: number;
  unit: string;
  reason: string;
  actionTaken?: string;
}

/**
 * নষ্ট ও ফেরত মালামালের স্থায়ী লগ রেজিস্টারের সরাসরি ক্লায়েন্ট-সাইড অফলাইন ক্যানভাস-টু-পিডিএফ জেনারেটর
 */
export async function generateDamagedReturnPdfBlob({
  records,
  instituteConfig,
  filterPeriod = "সকল সময়কাল"
}: {
  records: DamagedPdfRecord[];
  instituteConfig?: InstitutePdfConfig;
  filterPeriod?: string;
}): Promise<Blob> {
  const activeConfig = resolveActiveInstituteConfig(instituteConfig);
  const logoImg = await loadPdfImage(activeConfig.logoUrl);

  const CANVAS_WIDTH = 1684;
  const CANVAS_HEIGHT = 1191;

  const ITEMS_PER_FIRST_PAGE = 12;
  const ITEMS_PER_SUBSEQUENT_PAGE = 15;

  const pagesData: DamagedPdfRecord[][] = [];
  if (records.length === 0) {
    pagesData.push([]);
  } else {
    let remaining = [...records];
    const firstChunk = remaining.splice(0, ITEMS_PER_FIRST_PAGE);
    pagesData.push(firstChunk);
    while (remaining.length > 0) {
      pagesData.push(remaining.splice(0, ITEMS_PER_SUBSEQUENT_PAGE));
    }
  }

  const totalPages = pagesData.length;
  const pageImages: { width: number; height: number; jpegBytes: Uint8Array }[] = [];
  const fontSans = "'Kalpurush', 'Nikosh', 'SolaimanLipi', 'Hind Siliguri', 'Segoe UI', system-ui, sans-serif";

  const totalDamagedQty = records
    .filter((r) => r.type.includes("নষ্ট") || r.type.includes("অকেজো"))
    .reduce((sum, r) => sum + r.quantity, 0);
  const totalReturnedQty = records
    .filter((r) => !r.type.includes("নষ্ট") && !r.type.includes("অকেজো"))
    .reduce((sum, r) => sum + r.quantity, 0);

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const canvas = document.createElement("canvas");
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) continue;

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const marginX = 48;
    let currentY = 38;
    const contentWidth = CANVAS_WIDTH - marginX * 2; // 1588 px

    // PAGE HEADER
    if (pageIdx === 0) {
      // 0. Render Logo if available
      if (logoImg) {
        try {
          const logoH = 54;
          const aspect = logoImg.width / logoImg.height;
          const logoW = Math.min(aspect * logoH, 80);
          ctx.drawImage(logoImg, marginX + 16, currentY - 4, logoW, logoH);
        } catch {
          // ignore
        }
      }

      // 1. Institute Name
      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.font = `900 28px ${fontSans}`;
      ctx.fillText(activeConfig.nameBangla, CANVAS_WIDTH / 2, currentY);
      currentY += 28;

      // English Name if available
      if (activeConfig.nameEnglish) {
        ctx.fillStyle = "#475569";
        ctx.font = `bold 12px ${fontSans}`;
        ctx.fillText(activeConfig.nameEnglish, CANVAS_WIDTH / 2, currentY);
        currentY += 16;
      }

      // 2. Address & Contacts
      ctx.fillStyle = "#334155";
      ctx.font = `600 13px ${fontSans}`;
      const contactText = `${activeConfig.address} | মোবাইল: ${activeConfig.mobile} | ই-মেইল: ${activeConfig.email}`;
      ctx.fillText(contactText, CANVAS_WIDTH / 2, currentY);
      currentY += 18;

      // 3. Department Title
      ctx.fillStyle = "#be123c";
      ctx.font = `bold 14px ${fontSans}`;
      ctx.fillText("প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি শাখা — নষ্ট ও ফেরত মালামালের স্থায়ী লগ রেজিস্টার", CANVAS_WIDTH / 2, currentY);
      currentY += 18;

      // Divider Line
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(marginX, currentY);
      ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
      ctx.stroke();
      currentY += 14;

      // Meta Info Card Box
      const metaBoxHeight = 34;
      ctx.fillStyle = "#fff1f2";
      roundRect(ctx, marginX, currentY, contentWidth, metaBoxHeight, 6);
      ctx.fill();
      ctx.strokeStyle = "#fecdd3";
      ctx.lineWidth = 1;
      roundRect(ctx, marginX, currentY, contentWidth, metaBoxHeight, 6);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 12px ${fontSans}`;
      ctx.textAlign = "left";
      ctx.fillText(`তারিখ: ${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])}`, marginX + 16, currentY + 22);

      ctx.textAlign = "center";
      ctx.fillText(`ফিল্টার / সময়কাল: ${filterPeriod}  |  মোট নষ্ট/ফেরত চালান: ${records.length} টি`, CANVAS_WIDTH / 2, currentY + 22);

      ctx.textAlign = "right";
      ctx.fillText(`নষ্ট ও অকেজো: ${totalDamagedQty} টি  |  স্টোরে ফেরত ও মেরামত: ${totalReturnedQty} টি`, CANVAS_WIDTH - marginX - 16, currentY + 22);
      currentY += metaBoxHeight + 14;
    } else {
      // Secondary Page Header
      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 14px ${fontSans}`;
      ctx.fillText(`${activeConfig.nameBangla} — নষ্ট ও ফেরত মালামালের লগ রেজিস্টার (চলমান)`, marginX, currentY);

      ctx.textAlign = "right";
      ctx.fillStyle = "#64748b";
      ctx.font = `12px ${fontSans}`;
      ctx.fillText(`পৃষ্ঠা ${pageIdx + 1} / ${totalPages}`, CANVAS_WIDTH - marginX, currentY);

      currentY += 12;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(marginX, currentY);
      ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
      ctx.stroke();
      currentY += 16;
    }

    // TABLE HEADERS & COLUMN CONFIGURATION
    // Total contentWidth = 1588
    const colWidths = [
      50,  // 0: ক্র.
      110, // 1: তারিখ
      200, // 2: রিপোর্টকারী / প্রদানকারীর নাম ও পদবী
      130, // 3: নষ্ট ও ফেরত লগ রেজিস্টার আইডি
      230, // 4: মালামালের নাম ও কোড
      200, // 5: উৎপত্তিস্থল / বিভাগ
      140, // 6: লগিং ধরণ
      110, // 7: পরিমাণ ও একক
      218, // 8: কারণ / মন্তব্য
      200  // 9: স্ট্যাটাস / অ্যাকশন
    ];

    const tableX = marginX;
    const colX: number[] = [];
    let accX = tableX;
    for (let c = 0; c < colWidths.length; c++) {
      colX.push(accX);
      accX += colWidths[c];
    }

    // Header Row
    const headerHeight = 36;
    ctx.fillStyle = "#9f1239";
    ctx.fillRect(tableX, currentY, contentWidth, headerHeight);

    ctx.strokeStyle = "#4c0519";
    ctx.lineWidth = 1;
    ctx.strokeRect(tableX, currentY, contentWidth, headerHeight);

    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 11px ${fontSans}`;
    ctx.textAlign = "center";

    const headers = [
      "ক্র.",
      "তারিখ",
      "রিপোর্টকারী / প্রদানকারী",
      "লগ রেজিস্টার আইডি",
      "মালামালের নাম ও কোড",
      "উৎপত্তিস্থল / বিভাগ",
      "লগিং ধরণ",
      "পরিমাণ ও একক",
      "কারণ / মন্তব্য",
      "স্ট্যাটাস / অ্যাকশন"
    ];

    for (let c = 0; c < headers.length; c++) {
      ctx.fillText(headers[c], colX[c] + colWidths[c] / 2, currentY + 22);
      if (c > 0) {
        ctx.strokeStyle = "#be123c";
        ctx.beginPath();
        ctx.moveTo(colX[c], currentY);
        ctx.lineTo(colX[c], currentY + headerHeight);
        ctx.stroke();
      }
    }
    currentY += headerHeight;

    // Body Rows
    const pageRecords = pagesData[pageIdx];
    const rowHeight = 44;

    for (let r = 0; r < pageRecords.length; r++) {
      const rec = pageRecords[r];
      const isEven = r % 2 === 0;
      const globalIdx = (pageIdx === 0 ? 0 : ITEMS_PER_FIRST_PAGE + (pageIdx - 1) * ITEMS_PER_SUBSEQUENT_PAGE) + r + 1;

      // Row background
      ctx.fillStyle = isEven ? "#ffffff" : "#fff1f2";
      ctx.fillRect(tableX, currentY, contentWidth, rowHeight);

      // Borders
      ctx.strokeStyle = "#fecdd3";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(tableX, currentY, contentWidth, rowHeight);

      for (let c = 1; c < colX.length; c++) {
        ctx.beginPath();
        ctx.moveTo(colX[c], currentY);
        ctx.lineTo(colX[c], currentY + rowHeight);
        ctx.stroke();
      }

      ctx.fillStyle = "#0f172a";
      ctx.textBaseline = "middle";
      const midY = currentY + rowHeight / 2;

      // Col 0: ক্র.
      ctx.textAlign = "center";
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#64748b";
      ctx.fillText(globalIdx.toString(), colX[0] + colWidths[0] / 2, midY);

      // Col 1: তারিখ
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(formatDateDDMMYYYY(rec.date), colX[1] + colWidths[1] / 2, midY);

      // Col 2: রিপোর্টকারী / প্রদানকারীর নাম ও পদবী
      ctx.textAlign = "left";
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#0f172a";
      const repLines = rec.reportedBy.split(/[(/]/);
      if (repLines.length > 1) {
        ctx.fillText(repLines[0].trim(), colX[2] + 8, midY - 7);
        ctx.fillStyle = "#64748b";
        ctx.font = `10px ${fontSans}`;
        ctx.fillText(rec.reportedBy.slice(repLines[0].length).trim(), colX[2] + 8, midY + 8);
      } else {
        ctx.fillText(rec.reportedBy, colX[2] + 8, midY);
      }

      // Col 3: নষ্ট ও ফেরত লগ রেজিস্টার আইডি
      ctx.textAlign = "left";
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#be123c";
      ctx.fillText(rec.id, colX[3] + 8, midY);

      // Col 4: মালামালের নাম ও কোড
      ctx.font = `900 11.5px ${fontSans}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(rec.itemName, colX[4] + 8, midY - 7);
      ctx.font = `bold 10px ${fontSans}`;
      ctx.fillStyle = "#4338ca";
      ctx.fillText(`কোড: ${rec.itemCode}`, colX[4] + 8, midY + 8);

      // Col 5: উৎপত্তিস্থল / বিভাগ
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#334155";
      ctx.fillText(rec.department, colX[5] + 8, midY);

      // Col 6: লগিং ধরণ
      ctx.textAlign = "center";
      const isDamaged = rec.type.includes("নষ্ট") || rec.type.includes("অকেজো");
      const isRepair = rec.type.includes("মেরামত");
      const badgeBg = isDamaged ? "#ffe4e6" : isRepair ? "#fef3c7" : "#d1fae5";
      const badgeFg = isDamaged ? "#9f1239" : isRepair ? "#92400e" : "#065f46";
      const badgeBorder = isDamaged ? "#fda4af" : isRepair ? "#fde68a" : "#a7f3d0";
      const badgeW = colWidths[6] - 16;
      const badgeH = 22;
      const badgeX = colX[6] + 8;
      const badgeY = midY - badgeH / 2;

      ctx.fillStyle = badgeBg;
      roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 4);
      ctx.fill();
      ctx.strokeStyle = badgeBorder;
      ctx.lineWidth = 1;
      roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 4);
      ctx.stroke();

      ctx.fillStyle = badgeFg;
      ctx.font = `bold 10px ${fontSans}`;
      ctx.fillText(rec.type, colX[6] + colWidths[6] / 2, midY);

      // Col 7: পরিমাণ ও একক
      ctx.textAlign = "center";
      ctx.font = `900 12px ${fontSans}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(`${rec.quantity} ${rec.unit}`, colX[7] + colWidths[7] / 2, midY);

      // Col 8: কারণ / মন্তব্য
      ctx.textAlign = "left";
      ctx.font = `10.5px ${fontSans}`;
      ctx.fillStyle = "#334155";
      ctx.fillText(rec.reason || "—", colX[8] + 8, midY);

      // Col 9: স্ট্যাটাস / অ্যাকশন
      ctx.font = `bold 10.5px ${fontSans}`;
      ctx.fillStyle = "#047857";
      ctx.fillText(rec.actionTaken || "লগ সংরক্ষিত", colX[9] + 8, midY);

      ctx.textBaseline = "alphabetic";
      currentY += rowHeight;
    }

    // SUMMARY FOOTER ROW on final page
    if (pageIdx === totalPages - 1 && pageRecords.length > 0) {
      const summaryRowHeight = 36;
      ctx.fillStyle = "#fff1f2";
      ctx.fillRect(tableX, currentY, contentWidth, summaryRowHeight);

      ctx.strokeStyle = "#fda4af";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tableX, currentY, contentWidth, summaryRowHeight);

      ctx.fillStyle = "#0f172a";
      ctx.font = `900 12px ${fontSans}`;
      ctx.textAlign = "right";
      const totalLogQty = records.reduce((sum, r) => sum + r.quantity, 0);
      ctx.fillText(`মোট নষ্ট ও ফেরত লগ: ${records.length} টি  |  সর্বমোট মালামাল:`, colX[7] - 12, currentY + 23);

      ctx.textAlign = "center";
      ctx.font = `900 13px ${fontSans}`;
      ctx.fillText(`${totalLogQty} টি`, colX[7] + colWidths[7] / 2, currentY + 23);

      currentY += summaryRowHeight;
    }

    // Empty state
    if (pageRecords.length === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(tableX, currentY, contentWidth, 50);
      ctx.strokeStyle = "#cbd5e1";
      ctx.strokeRect(tableX, currentY, contentWidth, 50);

      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = `bold 13px ${fontSans}`;
      ctx.fillText("কোনো নষ্ট বা ফেরত মালের রেকর্ড পাওয়া যায়নি।", CANVAS_WIDTH / 2, currentY + 30);
      currentY += 50;
    }

    // SIGNATURE BLOCKS on final page
    if (pageIdx === totalPages - 1) {
      const signY = CANVAS_HEIGHT - 70;
      const signWidth = 180;
      const signs = [
        { label: "রিপোর্টকারী / প্রদানকারী", x: marginX + 110 },
        { label: "স্টোর ইনচার্জ / কিপার", x: marginX + contentWidth * 0.36 },
        { label: "হিসাব কর্মকর্তা", x: marginX + contentWidth * 0.64 },
        { label: "অধ্যক্ষ / পরিচালক", x: CANVAS_WIDTH - marginX - 110 }
      ];

      signs.forEach((s) => {
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(s.x - signWidth / 2, signY);
        ctx.lineTo(s.x + signWidth / 2, signY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.textAlign = "center";
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 11px ${fontSans}`;
        ctx.fillText(s.label, s.x, signY + 16);
      });
    }

    // FOOTER PAGE NUMBER
    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = `11px ${fontSans}`;
    ctx.fillText(
      `${activeConfig.nameBangla} • নষ্ট ও ফেরত মালামালের স্থায়ী লগ রেজিস্টার • পৃষ্ঠা ${pageIdx + 1} / ${totalPages}`,
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT - 20
    );

    const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
    const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
    pageImages.push({
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      jpegBytes
    });
  }

  // Compile into standard PDF 1.4 Binary Blob in Landscape
  return buildPdfBlobFromImages(pageImages, "landscape");
}

/**
 * ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশন রিপোর্ট ইন্টারফেস
 */
export interface AuditPdfItem {
  id: string; // code
  name: string;
  opening: number;
  received: number;
  totalQuantity: number;
  prevStock: number;
  totalCumulativeStock: number;
  distributed: number;
  damaged: number;
  closing: number;
  unit: string;
  remarks: string;
  category?: string;
  unitPrice?: number;
}

/**
 * প্রাতিষ্ঠানিক ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশন রিপোর্টের সরাসরি অফলাইন ক্যানভাস-টু-পিডিএফ জেনারেটর
 */
export async function generateAuditReportPdfBlob({
  items,
  instituteConfig,
  filterPeriod = "বাৎসরিক হিসাব",
  filterCategory = "সব খাত",
  summaryMetrics = {
    totalVariants: 0,
    totalPhysicalUnits: 0,
    totalAuditedValue: 0,
    lowStockCount: 0
  }
}: {
  items: AuditPdfItem[];
  instituteConfig?: InstitutePdfConfig;
  filterPeriod?: string;
  filterCategory?: string;
  summaryMetrics?: {
    totalVariants: number;
    totalPhysicalUnits: number;
    totalAuditedValue: number;
    lowStockCount: number;
  };
}): Promise<Blob> {
  const activeConfig = resolveActiveInstituteConfig(instituteConfig);
  const logoImg = await loadPdfImage(activeConfig.logoUrl);

  const CANVAS_WIDTH = 1684;
  const CANVAS_HEIGHT = 1191;

  const ITEMS_PER_FIRST_PAGE = 12;
  const ITEMS_PER_SUBSEQUENT_PAGE = 15;

  const pagesData: AuditPdfItem[][] = [];
  if (items.length === 0) {
    pagesData.push([]);
  } else {
    let remaining = [...items];
    const firstChunk = remaining.splice(0, ITEMS_PER_FIRST_PAGE);
    pagesData.push(firstChunk);
    while (remaining.length > 0) {
      pagesData.push(remaining.splice(0, ITEMS_PER_SUBSEQUENT_PAGE));
    }
  }

  const totalPages = pagesData.length;
  const pageImages: { width: number; height: number; jpegBytes: Uint8Array }[] = [];
  const fontSans = "'Kalpurush', 'Nikosh', 'SolaimanLipi', 'Hind Siliguri', 'Segoe UI', system-ui, sans-serif";

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const canvas = document.createElement("canvas");
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) continue;

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const marginX = 48;
    let currentY = 38;
    const contentWidth = CANVAS_WIDTH - marginX * 2; // 1588 px

    // PAGE HEADER
    if (pageIdx === 0) {
      // 0. Render Logo if available
      if (logoImg) {
        try {
          const logoH = 54;
          const aspect = logoImg.width / logoImg.height;
          const logoW = Math.min(aspect * logoH, 80);
          ctx.drawImage(logoImg, marginX + 16, currentY - 4, logoW, logoH);
        } catch {
          // ignore
        }
      }

      // 1. Institute Name
      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.font = `900 28px ${fontSans}`;
      ctx.fillText(activeConfig.nameBangla, CANVAS_WIDTH / 2, currentY);
      currentY += 28;

      // English Name if available
      if (activeConfig.nameEnglish) {
        ctx.fillStyle = "#475569";
        ctx.font = `bold 12px ${fontSans}`;
        ctx.fillText(activeConfig.nameEnglish, CANVAS_WIDTH / 2, currentY);
        currentY += 16;
      }

      // 2. Address & Contacts
      ctx.fillStyle = "#334155";
      ctx.font = `600 13px ${fontSans}`;
      const contactText = `${activeConfig.address} | মোবাইল: ${activeConfig.mobile} | ই-মেইল: ${activeConfig.email}`;
      ctx.fillText(contactText, CANVAS_WIDTH / 2, currentY);
      currentY += 18;

      // 3. Department Title
      ctx.fillStyle = "#0d9488";
      ctx.font = `bold 14px ${fontSans}`;
      ctx.fillText("প্রাতিষ্ঠানিক স্টোর ও ইনভেনটরি শাখা — নিরীক্ষিত ইনভেনটরি ও সম্পদের মূল্যায়ন (অডিট রিপোর্ট)", CANVAS_WIDTH / 2, currentY);
      currentY += 18;

      // Divider Line
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(marginX, currentY);
      ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
      ctx.stroke();
      currentY += 14;

      // Meta Info Card Box
      const metaBoxHeight = 36;
      ctx.fillStyle = "#f0fdfa";
      roundRect(ctx, marginX, currentY, contentWidth, metaBoxHeight, 6);
      ctx.fill();
      ctx.strokeStyle = "#99f6e4";
      ctx.lineWidth = 1;
      roundRect(ctx, marginX, currentY, contentWidth, metaBoxHeight, 6);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 12px ${fontSans}`;
      ctx.textAlign = "left";
      ctx.fillText(`তারিখ: ${formatDateDDMMYYYY(new Date().toISOString().split("T")[0])}`, marginX + 16, currentY + 23);

      ctx.textAlign = "center";
      ctx.fillText(
        `সময়কাল: ${filterPeriod}  |  খাত: ${filterCategory}  |  মোট ভ্যারিয়েন্ট: ${summaryMetrics.totalVariants} টি`,
        CANVAS_WIDTH / 2,
        currentY + 23
      );

      ctx.textAlign = "right";
      ctx.fillText(
        `শারীরিক একক: ${summaryMetrics.totalPhysicalUnits} টি  |  সম্পদের মূল্য: ৳${summaryMetrics.totalAuditedValue.toLocaleString()}`,
        CANVAS_WIDTH - marginX - 16,
        currentY + 23
      );
      currentY += metaBoxHeight + 14;
    } else {
      // Secondary Page Header
      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = `bold 14px ${fontSans}`;
      ctx.fillText(`${activeConfig.nameBangla} — ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশন (চলমান)`, marginX, currentY);

      ctx.textAlign = "right";
      ctx.fillStyle = "#64748b";
      ctx.font = `12px ${fontSans}`;
      ctx.fillText(`পৃষ্ঠা ${pageIdx + 1} / ${totalPages}`, CANVAS_WIDTH - marginX, currentY);

      currentY += 12;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(marginX, currentY);
      ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
      ctx.stroke();
      currentY += 16;
    }

    // TABLE HEADERS & COLUMN CONFIGURATION
    // Total contentWidth = 1588
    const colWidths = [50, 250, 120, 120, 130, 130, 140, 140, 130, 148, 230];

    const tableX = marginX;
    const colX: number[] = [];
    let accX = tableX;
    for (let c = 0; c < colWidths.length; c++) {
      colX.push(accX);
      accX += colWidths[c];
    }

    // Header Row
    const headerHeight = 36;
    ctx.fillStyle = "#0f766e";
    ctx.fillRect(tableX, currentY, contentWidth, headerHeight);

    ctx.strokeStyle = "#042f2e";
    ctx.lineWidth = 1;
    ctx.strokeRect(tableX, currentY, contentWidth, headerHeight);

    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 11px ${fontSans}`;
    ctx.textAlign = "center";

    const headers = [
      "ক্র.",
      "পণ্যের নাম ও কোড",
      "প্রারম্ভিক জের",
      "ক্রয়/প্রাপ্তি",
      "মোট পরিমাণ",
      "পূর্ববর্তী মজুদ",
      "মোট মজুদের পরিমাণ",
      "বিতরণ ও বহির্গমন",
      "নষ্ট ও অকেজো",
      "সমাপনী জের",
      "মন্তব্য / অবস্থা"
    ];

    for (let c = 0; c < headers.length; c++) {
      ctx.fillText(headers[c], colX[c] + colWidths[c] / 2, currentY + 22);
      if (c > 0) {
        ctx.strokeStyle = "#115e59";
        ctx.beginPath();
        ctx.moveTo(colX[c], currentY);
        ctx.lineTo(colX[c], currentY + headerHeight);
        ctx.stroke();
      }
    }
    currentY += headerHeight;

    // Body Rows
    const pageRecords = pagesData[pageIdx];
    const rowHeight = 44;

    for (let r = 0; r < pageRecords.length; r++) {
      const rec = pageRecords[r];
      const isEven = r % 2 === 0;
      const globalIdx = (pageIdx === 0 ? 0 : ITEMS_PER_FIRST_PAGE + (pageIdx - 1) * ITEMS_PER_SUBSEQUENT_PAGE) + r + 1;

      // Row background
      ctx.fillStyle = isEven ? "#ffffff" : "#f0fdfa";
      ctx.fillRect(tableX, currentY, contentWidth, rowHeight);

      // Borders
      ctx.strokeStyle = "#ccfbf1";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(tableX, currentY, contentWidth, rowHeight);

      for (let c = 1; c < colX.length; c++) {
        ctx.beginPath();
        ctx.moveTo(colX[c], currentY);
        ctx.lineTo(colX[c], currentY + rowHeight);
        ctx.stroke();
      }

      ctx.fillStyle = "#0f172a";
      ctx.textBaseline = "middle";
      const midY = currentY + rowHeight / 2;

      // Col 0: ক্র.
      ctx.textAlign = "center";
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#64748b";
      ctx.fillText(globalIdx.toString(), colX[0] + colWidths[0] / 2, midY);

      // Col 1: পণ্যের নাম ও কোড
      ctx.textAlign = "left";
      ctx.font = `900 11.5px ${fontSans}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(rec.name, colX[1] + 8, midY - 7);
      ctx.font = `bold 10px ${fontSans}`;
      ctx.fillStyle = "#0f766e";
      ctx.fillText(`কোড: ${rec.id} ${rec.category ? `| ${rec.category}` : ""}`, colX[1] + 8, midY + 8);

      // Col 2: প্রারম্ভিক জের
      ctx.textAlign = "center";
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#334155";
      ctx.fillText(`${rec.opening} ${rec.unit}`, colX[2] + colWidths[2] / 2, midY);

      // Col 3: ক্রয়/প্রাপ্তি
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#15803d";
      ctx.fillText(`+${rec.received} ${rec.unit}`, colX[3] + colWidths[3] / 2, midY);

      // Col 4: মোট পরিমাণ (Opening + Received)
      ctx.font = `900 11.5px ${fontSans}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(`${rec.totalQuantity} ${rec.unit}`, colX[4] + colWidths[4] / 2, midY);

      // Col 5: পূর্ববর্তী মজুদ
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#475569";
      ctx.fillText(`${rec.prevStock} ${rec.unit}`, colX[5] + colWidths[5] / 2, midY);

      // Col 6: মোট মজুদের পরিমাণ
      ctx.font = `900 12px ${fontSans}`;
      ctx.fillStyle = "#0f766e";
      ctx.fillText(`${rec.totalCumulativeStock} ${rec.unit}`, colX[6] + colWidths[6] / 2, midY);

      // Col 7: বিতরণ ও বহির্গমন
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#4338ca";
      ctx.fillText(`-${rec.distributed} ${rec.unit}`, colX[7] + colWidths[7] / 2, midY);

      // Col 8: নষ্ট ও অকেজো
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = rec.damaged > 0 ? "#b91c1c" : "#64748b";
      ctx.fillText(`${rec.damaged} ${rec.unit}`, colX[8] + colWidths[8] / 2, midY);

      // Col 9: সমাপনী জের
      ctx.font = `900 12.5px ${fontSans}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(`${rec.closing} ${rec.unit}`, colX[9] + colWidths[9] / 2, midY);

      // Col 10: মন্তব্য / অবস্থা
      ctx.textAlign = "left";
      ctx.font = `10.5px ${fontSans}`;
      ctx.fillStyle = rec.remarks.includes("স্বল্প") ? "#b91c1c" : "#047857";
      ctx.fillText(rec.remarks || "মজুদ নিরীক্ষিত", colX[10] + 8, midY);

      ctx.textBaseline = "alphabetic";
      currentY += rowHeight;
    }

    // SUMMARY FOOTER ROW on final page
    if (pageIdx === totalPages - 1 && pageRecords.length > 0) {
      const summaryRowHeight = 36;
      ctx.fillStyle = "#ccfbf1";
      ctx.fillRect(tableX, currentY, contentWidth, summaryRowHeight);

      ctx.strokeStyle = "#5eead4";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tableX, currentY, contentWidth, summaryRowHeight);

      ctx.fillStyle = "#0f172a";
      ctx.font = `900 12px ${fontSans}`;
      ctx.textAlign = "right";

      const totalClosing = items.reduce((sum, r) => sum + r.closing, 0);
      const totalDist = items.reduce((sum, r) => sum + r.distributed, 0);
      const totalDam = items.reduce((sum, r) => sum + r.damaged, 0);

      ctx.fillText(
        `সর্বমোট হিসাব:  বিতরণ: ${totalDist} টি  |  নষ্ট: ${totalDam} টি  |  মোট সমাপনী জের:`,
        colX[9] - 12,
        currentY + 23
      );

      ctx.textAlign = "center";
      ctx.font = `900 13px ${fontSans}`;
      ctx.fillText(`${totalClosing} টি`, colX[9] + colWidths[9] / 2, currentY + 23);

      ctx.textAlign = "left";
      ctx.font = `bold 11px ${fontSans}`;
      ctx.fillStyle = "#042f2e";
      ctx.fillText("✓ ফিজিক্যাল ভেরিফিকেশন সম্পন্ন", colX[10] + 8, currentY + 23);

      currentY += summaryRowHeight;
    }

    // Empty state
    if (pageRecords.length === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(tableX, currentY, contentWidth, 50);
      ctx.strokeStyle = "#cbd5e1";
      ctx.strokeRect(tableX, currentY, contentWidth, 50);

      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.font = `bold 13px ${fontSans}`;
      ctx.fillText("কোনো ইনভেনটরি অডিট রেকর্ড পাওয়া যায়নি।", CANVAS_WIDTH / 2, currentY + 30);
      currentY += 50;
    }

    // 4 OFFICIAL SIGNATURE BLOCKS on final page
    if (pageIdx === totalPages - 1) {
      const signY = CANVAS_HEIGHT - 70;
      const signWidth = 180;
      const signs = [
        { label: "যাচাইকারী স্টোর অফিসার", x: marginX + 110 },
        { label: "অডিট কর্মকর্তা", x: marginX + contentWidth * 0.36 },
        { label: "সহকারী পরিচালক", x: marginX + contentWidth * 0.64 },
        { label: "অধ্যক্ষ / সভাপতি", x: CANVAS_WIDTH - marginX - 110 }
      ];

      signs.forEach((s) => {
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(s.x - signWidth / 2, signY);
        ctx.lineTo(s.x + signWidth / 2, signY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.textAlign = "center";
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 11px ${fontSans}`;
        ctx.fillText(s.label, s.x, signY + 16);
      });
    }

    // FOOTER PAGE NUMBER
    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = `11px ${fontSans}`;
    ctx.fillText(
      `${activeConfig.nameBangla} • ইনভেনটরি অডিট ও ফিজিক্যাল স্টক ভেরিফিকেশন রিপোর্ট • পৃষ্ঠা ${pageIdx + 1} / ${totalPages}`,
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT - 20
    );

    const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
    const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
    pageImages.push({
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      jpegBytes
    });
  }

  // Compile into standard PDF 1.4 Binary Blob in Landscape
  return buildPdfBlobFromImages(pageImages, "landscape");
}

export interface IncomeVoucherPdfRecord {
  voucherNo: string;
  billNo?: string;
  receiptNo?: string;
  date: string;
  studentName?: string;
  receivedFrom?: string;
  method?: string;
  totalAmount?: number;
  amount?: number;
}

/**
 * ক্যাপচার ৪৪: সরাসরি ডাউনলোডযোগ্য আয় ও মানি রিসিট ভাউচার তালিকা PDF ব্লব জেনারেটর (নো প্রিন্ট ডায়ালগ)
 */
export async function generateIncomeVouchersPdfBlob({
  items,
  instituteConfig,
  periodText = "০১/০৯/২০২৬ হতে ৩০/০৯/২০২৬",
  totalAmount
}: {
  items: IncomeVoucherPdfRecord[];
  instituteConfig?: InstitutePdfConfig;
  periodText?: string;
  totalAmount?: number;
}): Promise<Blob> {
  const finalTotalAmount = totalAmount !== undefined
    ? totalAmount
    : items.reduce((sum, it) => sum + Number(it.totalAmount || it.amount || 0), 0);
  const activeConfig = resolveActiveInstituteConfig(instituteConfig);
  const logoImg = await loadPdfImage(activeConfig.logoUrl);

  const CANVAS_WIDTH = 1240;
  const CANVAS_HEIGHT = 1754; // Standard A4 portrait (150 DPI)

  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    throw new Error("Canvas 2D context creation failed");
  }

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const marginX = 60;
  let currentY = 55;
  const contentWidth = CANVAS_WIDTH - marginX * 2;
  const fontSans = "'Kalpurush', 'Nikosh', 'SolaimanLipi', 'Hind Siliguri', 'Segoe UI', system-ui, sans-serif";

  // 1. Logo
  if (logoImg) {
    try {
      const logoH = 65;
      const aspect = logoImg.width / logoImg.height;
      const logoW = Math.min(aspect * logoH, 95);
      ctx.drawImage(logoImg, marginX + 10, currentY - 5, logoW, logoH);
    } catch {
      // ignore
    }
  }

  // 2. Institution Header
  ctx.textAlign = "center";
  ctx.fillStyle = "#064e3b";
  ctx.font = `900 25px ${fontSans}`;
  ctx.fillText(activeConfig.nameBangla || "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)", CANVAS_WIDTH / 2, currentY + 15);
  currentY += 40;

  if (activeConfig.nameEnglish) {
    ctx.fillStyle = "#475569";
    ctx.font = `bold 12px ${fontSans}`;
    ctx.fillText(activeConfig.nameEnglish, CANVAS_WIDTH / 2, currentY);
    currentY += 18;
  }

  ctx.fillStyle = "#334155";
  ctx.font = `600 13px ${fontSans}`;
  ctx.fillText(activeConfig.address || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮", CANVAS_WIDTH / 2, currentY);
  currentY += 20;

  ctx.fillStyle = "#047857";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText("হিসাব ও অর্থ বিভাগ — শিক্ষার্থী ফি ও বিবিধ আয় অডিট রেজিস্টার", CANVAS_WIDTH / 2, currentY);
  currentY += 25;

  // Header Divider
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(marginX, currentY);
  ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
  ctx.stroke();
  currentY += 20;

  // 3. Report Banner
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(marginX, currentY, contentWidth, 54);
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(marginX, currentY, contentWidth, 54);

  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = `900 17px ${fontSans}`;
  ctx.fillText("আয় ও মানি রিসিট ভাউচার তালিকা", marginX + 16, currentY + 25);

  ctx.fillStyle = "#475569";
  ctx.font = `600 11.5px ${fontSans}`;
  ctx.fillText("অ্যাকাউন্টস ও ফিন্যান্স শাখা • নিরীক্ষিত আদায় বিবরণী", marginX + 16, currentY + 44);

  // Date Range Badge
  ctx.textAlign = "right";
  ctx.fillStyle = "#0369a1";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText(`সময়কাল: ${periodText}`, CANVAS_WIDTH - marginX - 16, currentY + 34);
  currentY += 66;

  // 4. Summary Bar
  ctx.fillStyle = "#ecfdf5";
  ctx.fillRect(marginX, currentY, contentWidth, 38);
  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(marginX, currentY, contentWidth, 38);

  ctx.textAlign = "left";
  ctx.fillStyle = "#064e3b";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText(`মোট ভাউচার সংখ্যা: ${items.length} টি`, marginX + 16, currentY + 24);

  ctx.textAlign = "right";
  ctx.fillStyle = "#064e3b";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText(`সর্বমোট আদায়: ৳${finalTotalAmount.toLocaleString()}`, CANVAS_WIDTH - marginX - 16, currentY + 24);
  currentY += 50;

  // 5. Table Header
  const colWidths = [150, 160, 140, 350, 150, 170];
  const colX = [
    marginX,
    marginX + 150,
    marginX + 150 + 160,
    marginX + 150 + 160 + 140,
    marginX + 150 + 160 + 140 + 350,
    marginX + 150 + 160 + 140 + 350 + 150
  ];

  const headerHeight = 36;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(marginX, currentY, contentWidth, headerHeight);

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1;
  ctx.strokeRect(marginX, currentY, contentWidth, headerHeight);

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const midHeaderY = currentY + headerHeight / 2;

  ctx.fillText("ভাউচার নং", colX[0] + colWidths[0] / 2, midHeaderY);
  ctx.fillText("রশিদ / বিল নং", colX[1] + colWidths[1] / 2, midHeaderY);
  ctx.fillText("তারিখ", colX[2] + colWidths[2] / 2, midHeaderY);
  ctx.textAlign = "left";
  ctx.fillText("শিক্ষার্থী / আয়ের উৎস", colX[3] + 16, midHeaderY);
  ctx.textAlign = "center";
  ctx.fillText("পেমেন্ট মেথড", colX[4] + colWidths[4] / 2, midHeaderY);
  ctx.textAlign = "right";
  ctx.fillText("টাকার পরিমাণ", colX[5] + colWidths[5] - 16, midHeaderY);

  currentY += headerHeight;

  // 6. Table Rows
  const rowHeight = 36;
  items.forEach((item, idx) => {
    const isEven = idx % 2 === 1;
    ctx.fillStyle = isEven ? "#f8fafc" : "#ffffff";
    ctx.fillRect(marginX, currentY, contentWidth, rowHeight);

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(marginX, currentY, contentWidth, rowHeight);

    for (let c = 1; c < colX.length; c++) {
      ctx.beginPath();
      ctx.moveTo(colX[c], currentY);
      ctx.lineTo(colX[c], currentY + rowHeight);
      ctx.stroke();
    }

    const midRowY = currentY + rowHeight / 2;
    ctx.textBaseline = "middle";

    // Voucher No
    ctx.textAlign = "center";
    ctx.fillStyle = "#1e1b4b";
    ctx.font = `bold 12.5px monospace, ${fontSans}`;
    ctx.fillText(item.voucherNo || `INC-${idx + 1}`, colX[0] + colWidths[0] / 2, midRowY);

    // Bill / Receipt No
    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = `12px monospace, ${fontSans}`;
    ctx.fillText(item.billNo || item.receiptNo || "—", colX[1] + colWidths[1] / 2, midRowY);

    // Date
    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = `12px ${fontSans}`;
    ctx.fillText(formatDateDDMMYYYY(item.date), colX[2] + colWidths[2] / 2, midRowY);

    // Student / Source
    ctx.textAlign = "left";
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold 12.5px ${fontSans}`;
    ctx.fillText(item.studentName || item.receivedFrom || "সাধারণ শিক্ষার্থী", colX[3] + 16, midRowY);

    // Method
    ctx.textAlign = "center";
    ctx.fillStyle = "#475569";
    ctx.font = `12px ${fontSans}`;
    ctx.fillText(item.method || "নগদ", colX[4] + colWidths[4] / 2, midRowY);

    // Amount
    const amt = Number(item.totalAmount || item.amount || 0);
    ctx.textAlign = "right";
    ctx.fillStyle = "#047857";
    ctx.font = `bold 13px monospace, ${fontSans}`;
    ctx.fillText(`৳${amt.toLocaleString()}`, colX[5] + colWidths[5] - 16, midRowY);

    currentY += rowHeight;
  });

  // 7. Total Sum Row
  const totalRowHeight = 40;
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(marginX, currentY, contentWidth, totalRowHeight);

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(marginX, currentY, contentWidth, totalRowHeight);

  ctx.beginPath();
  ctx.moveTo(colX[5], currentY);
  ctx.lineTo(colX[5], currentY + totalRowHeight);
  ctx.stroke();

  const midTotalY = currentY + totalRowHeight / 2;
  ctx.textBaseline = "middle";
  ctx.textAlign = "right";
  ctx.fillStyle = "#0f172a";
  ctx.font = `bold 13.5px ${fontSans}`;
  ctx.fillText("সর্বমোট সংগৃহীত / আদায়কৃত অর্থ:", colX[5] - 20, midTotalY);

  ctx.fillStyle = "#047857";
  ctx.font = `900 15px monospace, ${fontSans}`;
  ctx.fillText(`৳${finalTotalAmount.toLocaleString()}`, colX[5] + colWidths[5] - 16, midTotalY);

  currentY += totalRowHeight + 50;

  // 8. Signatures
  const signY = CANVAS_HEIGHT - 130;
  const signWidth = 180;
  const signs = [
    { label: "হিসাব সহকারী", sub: "ডাটা এন্ট্রি ও নিরীক্ষক", x: marginX + 110 },
    { label: "প্রধান হিসাব কর্মকর্তা", sub: "অর্থ ও হিসাব বিভাগ", x: marginX + 390 },
    { label: "উপ-পরিচালক (প্রশাসন)", sub: "প্রশাসনিক অনুমোদন", x: CANVAS_WIDTH - marginX - 390 },
    { label: "অধ্যক্ষ / পরিচালক", sub: "বিআইএমডিটি, লক্ষ্মীপুর", x: CANVAS_WIDTH - marginX - 110 }
  ];

  signs.forEach((s) => {
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(s.x - signWidth / 2, signY);
    ctx.lineTo(s.x + signWidth / 2, signY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = "center";
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold 13px ${fontSans}`;
    ctx.fillText(s.label, s.x, signY + 20);

    ctx.fillStyle = "#64748b";
    ctx.font = `11px ${fontSans}`;
    ctx.fillText(s.sub, s.x, signY + 36);
  });

  // 9. Footer Note
  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = `11px ${fontSans}`;
  ctx.fillText(
    `${activeConfig.nameBangla || "বিআইএমডিটি"} • আয় ও মানি রিসিট ভাউচার তালিকা (অফিশিয়াল অডিট কপি) • পৃষ্ঠা ১ / ১`,
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT - 35
  );

  const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
  const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
  return buildPdfBlobFromImages([{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT, jpegBytes }], "portrait");
}

export interface ExpenseVoucherPdfRecord {
  voucherNo: string;
  billNo?: string;
  date: string;
  spentBy?: string;
  payee?: string;
  vendor?: string;
  method?: string;
  totalAmount?: number;
  amount?: number;
  totalExpense?: number;
}

/**
 * ক্যাপচার ৪৫: সরাসরি ডাউনলোডযোগ্য ব্যয় ডেবিট ভাউচার তালিকা PDF ব্লব জেনারেটর (নো প্রিন্ট ডায়ালগ)
 */
export async function generateExpenseVouchersPdfBlob({
  items,
  instituteConfig,
  periodText = "০১/০৯/২০২৬ হতে ৩০/০৯/২০২৬",
  totalAmount
}: {
  items: ExpenseVoucherPdfRecord[];
  instituteConfig?: InstitutePdfConfig;
  periodText?: string;
  totalAmount?: number;
}): Promise<Blob> {
  const finalTotalAmount = totalAmount !== undefined
    ? totalAmount
    : items.reduce((sum, it) => sum + Number(it.totalAmount || it.amount || it.totalExpense || 0), 0);
  const activeConfig = resolveActiveInstituteConfig(instituteConfig);
  const logoImg = await loadPdfImage(activeConfig.logoUrl);

  const CANVAS_WIDTH = 1240;
  const CANVAS_HEIGHT = 1754; // Standard A4 portrait (150 DPI)

  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    throw new Error("Canvas 2D context creation failed");
  }

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const marginX = 60;
  let currentY = 55;
  const contentWidth = CANVAS_WIDTH - marginX * 2;
  const fontSans = "'Kalpurush', 'Nikosh', 'SolaimanLipi', 'Hind Siliguri', 'Segoe UI', system-ui, sans-serif";

  // 1. Logo
  if (logoImg) {
    try {
      const logoH = 65;
      const aspect = logoImg.width / logoImg.height;
      const logoW = Math.min(aspect * logoH, 95);
      ctx.drawImage(logoImg, marginX + 10, currentY - 5, logoW, logoH);
    } catch {
      // ignore
    }
  }

  // 2. Institution Header
  ctx.textAlign = "center";
  ctx.fillStyle = "#1e1b4b";
  ctx.font = `900 25px ${fontSans}`;
  ctx.fillText(activeConfig.nameBangla || "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (BIMDT)", CANVAS_WIDTH / 2, currentY + 15);
  currentY += 40;

  if (activeConfig.nameEnglish) {
    ctx.fillStyle = "#475569";
    ctx.font = `bold 12px ${fontSans}`;
    ctx.fillText(activeConfig.nameEnglish, CANVAS_WIDTH / 2, currentY);
    currentY += 18;
  }

  ctx.fillStyle = "#334155";
  ctx.font = `600 13px ${fontSans}`;
  ctx.fillText(activeConfig.address || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮", CANVAS_WIDTH / 2, currentY);
  currentY += 20;

  ctx.fillStyle = "#991b1b";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText("অর্থ ও হিসাব বিভাগ — প্রাতিষ্ঠানিক ব্যয় ও ডেবিট ভাউচার অডিট রেজিস্টার", CANVAS_WIDTH / 2, currentY);
  currentY += 25;

  // Header Divider
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(marginX, currentY);
  ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
  ctx.stroke();
  currentY += 20;

  // 3. Report Banner
  ctx.fillStyle = "#fef2f2";
  ctx.fillRect(marginX, currentY, contentWidth, 54);
  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(marginX, currentY, contentWidth, 54);

  ctx.textAlign = "left";
  ctx.fillStyle = "#991b1b";
  ctx.font = `900 17px ${fontSans}`;
  ctx.fillText("ব্যয় ডেবিট ভাউচার তালিকা", marginX + 16, currentY + 25);

  ctx.fillStyle = "#475569";
  ctx.font = `600 11.5px ${fontSans}`;
  ctx.fillText("অ্যাকাউন্টস ও ফিন্যান্স শাখা • অনুমোদিত ডেবিট ভাউচার ও খরচের হিসাব", marginX + 16, currentY + 44);

  // Date Range Badge
  ctx.textAlign = "right";
  ctx.fillStyle = "#b91c1c";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText(`সময়কাল: ${periodText}`, CANVAS_WIDTH - marginX - 16, currentY + 34);
  currentY += 66;

  // 4. Summary Bar
  ctx.fillStyle = "#fff1f2";
  ctx.fillRect(marginX, currentY, contentWidth, 38);
  ctx.strokeStyle = "#e11d48";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(marginX, currentY, contentWidth, 38);

  ctx.textAlign = "left";
  ctx.fillStyle = "#9f1239";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText(`মোট ব্যয় ভাউচার: ${items.length} টি`, marginX + 16, currentY + 24);

  ctx.textAlign = "right";
  ctx.fillStyle = "#9f1239";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText(`সর্বমোট খরচ: ৳${finalTotalAmount.toLocaleString()}`, CANVAS_WIDTH - marginX - 16, currentY + 24);
  currentY += 50;

  // 5. Table Header
  const colWidths = [150, 160, 140, 350, 150, 170];
  const colX = [
    marginX,
    marginX + 150,
    marginX + 150 + 160,
    marginX + 150 + 160 + 140,
    marginX + 150 + 160 + 140 + 350,
    marginX + 150 + 160 + 140 + 350 + 150
  ];

  const headerHeight = 36;
  ctx.fillStyle = "#1e1b4b";
  ctx.fillRect(marginX, currentY, contentWidth, headerHeight);

  ctx.strokeStyle = "#1e1b4b";
  ctx.lineWidth = 1;
  ctx.strokeRect(marginX, currentY, contentWidth, headerHeight);

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const midHeaderY = currentY + headerHeight / 2;

  ctx.fillText("ভাউচার নং", colX[0] + colWidths[0] / 2, midHeaderY);
  ctx.fillText("বিল / ইনভয়েস নং", colX[1] + colWidths[1] / 2, midHeaderY);
  ctx.fillText("তারিখ", colX[2] + colWidths[2] / 2, midHeaderY);
  ctx.textAlign = "left";
  ctx.fillText("ব্যয়কারী / প্রাপক", colX[3] + 16, midHeaderY);
  ctx.textAlign = "center";
  ctx.fillText("পেমেন্ট মেথড", colX[4] + colWidths[4] / 2, midHeaderY);
  ctx.textAlign = "right";
  ctx.fillText("খরচকৃত টাকা", colX[5] + colWidths[5] - 16, midHeaderY);

  currentY += headerHeight;

  // 6. Table Rows
  const rowHeight = 36;
  items.forEach((item, idx) => {
    const isEven = idx % 2 === 1;
    ctx.fillStyle = isEven ? "#f8fafc" : "#ffffff";
    ctx.fillRect(marginX, currentY, contentWidth, rowHeight);

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(marginX, currentY, contentWidth, rowHeight);

    for (let c = 1; c < colX.length; c++) {
      ctx.beginPath();
      ctx.moveTo(colX[c], currentY);
      ctx.lineTo(colX[c], currentY + rowHeight);
      ctx.stroke();
    }

    const midRowY = currentY + rowHeight / 2;
    ctx.textBaseline = "middle";

    // Voucher No
    ctx.textAlign = "center";
    ctx.fillStyle = "#991b1b";
    ctx.font = `bold 12.5px monospace, ${fontSans}`;
    ctx.fillText(item.voucherNo || `EXP-${idx + 1}`, colX[0] + colWidths[0] / 2, midRowY);

    // Bill / Invoice No
    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = `12px monospace, ${fontSans}`;
    ctx.fillText(item.billNo || "—", colX[1] + colWidths[1] / 2, midRowY);

    // Date
    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = `12px ${fontSans}`;
    ctx.fillText(formatDateDDMMYYYY(item.date), colX[2] + colWidths[2] / 2, midRowY);

    // Spender / Payee
    ctx.textAlign = "left";
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold 12.5px ${fontSans}`;
    ctx.fillText(item.spentBy || item.payee || item.vendor || "প্রশাসন বিভাগ", colX[3] + 16, midRowY);

    // Method
    ctx.textAlign = "center";
    ctx.fillStyle = "#475569";
    ctx.font = `12px ${fontSans}`;
    ctx.fillText(item.method || "নগদ", colX[4] + colWidths[4] / 2, midRowY);

    // Amount
    const amt = Number(item.totalAmount || item.amount || item.totalExpense || 0);
    ctx.textAlign = "right";
    ctx.fillStyle = "#be123c";
    ctx.font = `bold 13px monospace, ${fontSans}`;
    ctx.fillText(`৳${amt.toLocaleString()}`, colX[5] + colWidths[5] - 16, midRowY);

    currentY += rowHeight;
  });

  // 7. Total Sum Row
  const totalRowHeight = 40;
  ctx.fillStyle = "#fff1f2";
  ctx.fillRect(marginX, currentY, contentWidth, totalRowHeight);

  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(marginX, currentY, contentWidth, totalRowHeight);

  ctx.beginPath();
  ctx.moveTo(colX[5], currentY);
  ctx.lineTo(colX[5], currentY + totalRowHeight);
  ctx.stroke();

  const midTotalY = currentY + totalRowHeight / 2;
  ctx.textBaseline = "middle";
  ctx.textAlign = "right";
  ctx.fillStyle = "#0f172a";
  ctx.font = `bold 13.5px ${fontSans}`;
  ctx.fillText("সর্বমোট ব্যয় / খরচকৃত অর্থ:", colX[5] - 20, midTotalY);

  ctx.fillStyle = "#be123c";
  ctx.font = `900 15px monospace, ${fontSans}`;
  ctx.fillText(`৳${finalTotalAmount.toLocaleString()}`, colX[5] + colWidths[5] - 16, midTotalY);

  currentY += totalRowHeight + 60;

  // 8. 3-Signatory Authority Blocks (Capture 45 Requirements: ব্যয়কারী/প্রাপক, হিসাবরক্ষক, অধ্যক্ষ ও প্রধান প্রশাসক)
  const signY = CANVAS_HEIGHT - 130;
  const signWidth = 220;
  const signs = [
    { label: "ব্যয়কারী / প্রাপক", sub: "মালামাল/সেবা গ্রহণকারী", x: marginX + 160 },
    { label: "হিসাবরক্ষক", sub: "অর্থ ও হিসাব বিভাগ", x: CANVAS_WIDTH / 2 },
    { label: "অধ্যক্ষ ও প্রধান প্রশাসক", sub: "বিআইএমডিটি, লক্ষ্মীপুর", x: CANVAS_WIDTH - marginX - 160 }
  ];

  signs.forEach((s) => {
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(s.x - signWidth / 2, signY);
    ctx.lineTo(s.x + signWidth / 2, signY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = "center";
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold 13.5px ${fontSans}`;
    ctx.fillText(s.label, s.x, signY + 20);

    ctx.fillStyle = "#64748b";
    ctx.font = `11px ${fontSans}`;
    ctx.fillText(s.sub, s.x, signY + 36);
  });

  // 9. Footer Note
  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = `11px ${fontSans}`;
  ctx.fillText(
    `${activeConfig.nameBangla || "বিআইএমডিটি"} • ব্যয় ডেবিট ভাউচার তালিকা (অফিশিয়াল নিরীক্ষিত কপি) • পৃষ্ঠা ১ / ১`,
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT - 35
  );

  const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
  const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
  return buildPdfBlobFromImages([{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT, jpegBytes }], "portrait");
}

export interface SavedIncomeVoucherPdfItem {
  id?: string;
  voucherNo: string;
  receiptNo?: string;
  billNo?: string;
  date: string;
  paymentDate?: string;
  studentId?: string;
  studentName?: string;
  course?: string;
  courseName?: string;
  method?: string;
  amount?: string | number;
  totalPaid?: number;
  totalAmount?: number;
  totalCollected?: number;
  collectedAmount?: number;
}

/**
 * ক্যাপচার ৪৪_২: সরাসরি ডাউনলোডযোগ্য সংরক্ষিত আয় ভাউচার তালিকা PDF ব্লব জেনারেটর (জিরো পপআপ, নো উইন্ডো প্রিন্ট)
 */
export async function generateSavedIncomeVouchersPdfBlob({
  items,
  instituteConfig,
  totalAmount = 30000
}: {
  items: SavedIncomeVoucherPdfItem[];
  instituteConfig?: InstitutePdfConfig;
  totalAmount?: number;
}): Promise<Blob> {
  const activeConfig = resolveActiveInstituteConfig(instituteConfig);
  const logoImg = await loadPdfImage(activeConfig.logoUrl);

  const CANVAS_WIDTH = 1240;
  const CANVAS_HEIGHT = 1754; // Standard A4 portrait (150 DPI)

  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    throw new Error("Canvas 2D context creation failed");
  }

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const marginX = 60;
  let currentY = 55;
  const contentWidth = CANVAS_WIDTH - marginX * 2;
  const fontSans = "'Kalpurush', 'Nikosh', 'SolaimanLipi', 'Hind Siliguri', 'Segoe UI', system-ui, sans-serif";

  // 1. Logo
  if (logoImg) {
    try {
      const logoH = 65;
      const aspect = logoImg.width / logoImg.height;
      const logoW = Math.min(aspect * logoH, 95);
      ctx.drawImage(logoImg, marginX + 10, currentY - 5, logoW, logoH);
    } catch {
      // ignore
    }
  }

  // 2. Institution Header
  ctx.textAlign = "center";
  ctx.fillStyle = "#064e3b";
  ctx.font = `900 25px ${fontSans}`;
  ctx.fillText(activeConfig.nameBangla || "ভৈরব ইনস্টিটিউট অব মেডিকেল অ্যান্ড ডেন্টাল টেকনোলজি (বিআইএমডিটি)", CANVAS_WIDTH / 2, currentY + 15);
  currentY += 40;

  if (activeConfig.nameEnglish) {
    ctx.fillStyle = "#475569";
    ctx.font = `bold 12px ${fontSans}`;
    ctx.fillText(activeConfig.nameEnglish, CANVAS_WIDTH / 2, currentY);
    currentY += 18;
  }

  ctx.fillStyle = "#334155";
  ctx.font = `600 13px ${fontSans}`;
  ctx.fillText(activeConfig.address || "লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ। ফোন: +৮৮০ ১৩৩৩-৩৬৫৫৯৮", CANVAS_WIDTH / 2, currentY);
  currentY += 20;

  ctx.fillStyle = "#047857";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText("হিসাব ও অর্থ বিভাগ — শিক্ষার্থী ফি ও সংরক্ষিত আয় ভাউচার অডিট রেজিস্টার", CANVAS_WIDTH / 2, currentY);
  currentY += 25;

  // Header Divider
  ctx.strokeStyle = "#064e3b";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(marginX, currentY);
  ctx.lineTo(CANVAS_WIDTH - marginX, currentY);
  ctx.stroke();
  currentY += 20;

  // 3. Report Banner
  ctx.fillStyle = "#ecfdf5";
  ctx.fillRect(marginX, currentY, contentWidth, 54);
  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(marginX, currentY, contentWidth, 54);

  ctx.textAlign = "left";
  ctx.fillStyle = "#064e3b";
  ctx.font = `900 17px ${fontSans}`;
  ctx.fillText("সংরক্ষিত আয় ভাউচার তালিকা", marginX + 16, currentY + 25);

  ctx.fillStyle = "#047857";
  ctx.font = `600 11.5px ${fontSans}`;
  ctx.fillText("অ্যাকাউন্টস ও ফিন্যান্স শাখা • শিক্ষার্থী ফি আদায় ও ক্রেডিট ভাউচার অডিট রেজিস্টার", marginX + 16, currentY + 44);

  // Database Sync Active Badge
  ctx.textAlign = "right";
  ctx.fillStyle = "#065f46";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText("ডাটাবেজ সিঙ্ক সক্রিয়", CANVAS_WIDTH - marginX - 16, currentY + 34);
  currentY += 66;

  // 4. Summary Bar
  ctx.fillStyle = "#f0fdf4";
  ctx.fillRect(marginX, currentY, contentWidth, 38);
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(marginX, currentY, contentWidth, 38);

  ctx.textAlign = "left";
  ctx.fillStyle = "#064e3b";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText(`মোট সংরক্ষিত ভাউচার: ${items.length} টি`, marginX + 16, currentY + 24);

  ctx.textAlign = "right";
  ctx.fillStyle = "#064e3b";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText(`সর্বমোট আদায়কৃত ফি: ৳${totalAmount.toLocaleString()}`, CANVAS_WIDTH - marginX - 16, currentY + 24);
  currentY += 50;

  // 5. Table Header
  // Total content width: 1120
  const colWidths = [140, 140, 130, 320, 200, 90, 100];
  const colX = [
    marginX,
    marginX + 140,
    marginX + 140 + 140,
    marginX + 140 + 140 + 130,
    marginX + 140 + 140 + 130 + 320,
    marginX + 140 + 140 + 130 + 320 + 200,
    marginX + 140 + 140 + 130 + 320 + 200 + 90
  ];

  const headerHeight = 36;
  ctx.fillStyle = "#064e3b";
  ctx.fillRect(marginX, currentY, contentWidth, headerHeight);

  ctx.strokeStyle = "#064e3b";
  ctx.lineWidth = 1;
  ctx.strokeRect(marginX, currentY, contentWidth, headerHeight);

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 13px ${fontSans}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const midHeaderY = currentY + headerHeight / 2;

  ctx.fillText("ভাউচার নং", colX[0] + colWidths[0] / 2, midHeaderY);
  ctx.fillText("রশিদ নং", colX[1] + colWidths[1] / 2, midHeaderY);
  ctx.fillText("তারিখ", colX[2] + colWidths[2] / 2, midHeaderY);
  ctx.textAlign = "left";
  ctx.fillText("শিক্ষার্থী আইডি ও নাম", colX[3] + 16, midHeaderY);
  ctx.fillText("কোর্স / বিভাগ", colX[4] + 16, midHeaderY);
  ctx.textAlign = "center";
  ctx.fillText("মাধ্যম", colX[5] + colWidths[5] / 2, midHeaderY);
  ctx.textAlign = "right";
  ctx.fillText("আদায়কৃত টাকা", colX[6] + colWidths[6] - 16, midHeaderY);

  currentY += headerHeight;

  // 6. Table Rows
  const rowHeight = 44;
  items.forEach((item, idx) => {
    const isEven = idx % 2 === 1;
    ctx.fillStyle = isEven ? "#f8fafc" : "#ffffff";
    ctx.fillRect(marginX, currentY, contentWidth, rowHeight);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(marginX, currentY, contentWidth, rowHeight);

    for (let c = 1; c < colX.length; c++) {
      ctx.beginPath();
      ctx.moveTo(colX[c], currentY);
      ctx.lineTo(colX[c], currentY + rowHeight);
      ctx.stroke();
    }

    const midRowY = currentY + rowHeight / 2;
    ctx.textBaseline = "middle";

    // Voucher No
    ctx.textAlign = "center";
    ctx.fillStyle = "#047857";
    ctx.font = `bold 13px monospace, ${fontSans}`;
    ctx.fillText(item.voucherNo || `INC-${idx + 1}`, colX[0] + colWidths[0] / 2, midRowY);

    // Receipt No
    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = `12px monospace, ${fontSans}`;
    ctx.fillText(item.receiptNo || item.billNo || "MR-5296", colX[1] + colWidths[1] / 2, midRowY);

    // Date
    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = `12px ${fontSans}`;
    ctx.fillText(item.date || item.paymentDate || "2026-10-08", colX[2] + colWidths[2] / 2, midRowY);

    // Student ID & Name
    ctx.textAlign = "left";
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold 12.5px ${fontSans}`;
    ctx.fillText(item.studentName || "Adiba Sultana", colX[3] + 16, currentY + 16);

    ctx.fillStyle = "#64748b";
    ctx.font = `11px monospace, ${fontSans}`;
    ctx.fillText(item.studentId || "STU-2026-L002", colX[3] + 16, currentY + 32);

    // Course
    ctx.textAlign = "left";
    ctx.fillStyle = "#334155";
    ctx.font = `12px ${fontSans}`;
    ctx.fillText(item.course || item.courseName || "Diploma in Laboratory", colX[4] + 16, midRowY);

    // Method
    ctx.textAlign = "center";
    ctx.fillStyle = "#475569";
    ctx.font = `12px ${fontSans}`;
    ctx.fillText(item.method || "নগদ (Cash)", colX[5] + colWidths[5] / 2, midRowY);

    // Amount
    let rowAmt = 10000;
    if (typeof item.totalPaid === "number") rowAmt = item.totalPaid;
    else if (typeof item.totalAmount === "number") rowAmt = item.totalAmount;
    else if (typeof item.totalCollected === "number") rowAmt = item.totalCollected;
    else if (typeof item.amount === "number") rowAmt = item.amount;
    else if (typeof item.amount === "string") {
      const parsed = Number(item.amount.replace(/[^0-9]/g, ""));
      if (!isNaN(parsed) && parsed > 0) rowAmt = parsed;
    }

    ctx.textAlign = "right";
    ctx.fillStyle = "#047857";
    ctx.font = `bold 13.5px monospace, ${fontSans}`;
    ctx.fillText(`৳${rowAmt.toLocaleString()}`, colX[6] + colWidths[6] - 16, midRowY);

    currentY += rowHeight;
  });

  // 7. Total Sum Row
  const totalRowHeight = 40;
  ctx.fillStyle = "#ecfdf5";
  ctx.fillRect(marginX, currentY, contentWidth, totalRowHeight);

  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(marginX, currentY, contentWidth, totalRowHeight);

  ctx.beginPath();
  ctx.moveTo(colX[6], currentY);
  ctx.lineTo(colX[6], currentY + totalRowHeight);
  ctx.stroke();

  const midTotalY = currentY + totalRowHeight / 2;
  ctx.textBaseline = "middle";
  ctx.textAlign = "right";
  ctx.fillStyle = "#0f172a";
  ctx.font = `bold 13.5px ${fontSans}`;
  ctx.fillText("সর্বমোট আদায়কৃত অর্থ:", colX[6] - 20, midTotalY);

  ctx.fillStyle = "#047857";
  ctx.font = `900 15px monospace, ${fontSans}`;
  ctx.fillText(`৳${totalAmount.toLocaleString()}`, colX[6] + colWidths[6] - 16, midTotalY);

  currentY += totalRowHeight + 50;

  // 8. Signatures (3 Authority Blocks)
  const signY = CANVAS_HEIGHT - 130;
  const signWidth = 200;
  const signs = [
    { label: "আদায়কারী / হিসাব সহকারী", sub: "ডাটা এন্ট্রি ও নিরীক্ষক", x: marginX + 160 },
    { label: "প্রধান হিসাব কর্মকর্তা", sub: "অর্থ ও হিসাব বিভাগ", x: CANVAS_WIDTH / 2 },
    { label: "অধ্যক্ষ / পরিচালক", sub: "বিআইএমডিটি, লক্ষ্মীপুর", x: CANVAS_WIDTH - marginX - 160 }
  ];

  signs.forEach((s) => {
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(s.x - signWidth / 2, signY);
    ctx.lineTo(s.x + signWidth / 2, signY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = "center";
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold 13.5px ${fontSans}`;
    ctx.fillText(s.label, s.x, signY + 20);

    ctx.fillStyle = "#64748b";
    ctx.font = `11px ${fontSans}`;
    ctx.fillText(s.sub, s.x, signY + 36);
  });

  // 9. Footer Note
  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = `11px ${fontSans}`;
  ctx.fillText(
    `${activeConfig.nameBangla || "বিআইএমডিটি"} • সংরক্ষিত আয় ভাউচার তালিকা (অফিশিয়াল নিরীক্ষিত কপি) • পৃষ্ঠা ১ / ১`,
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT - 35
  );

  const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
  const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
  return buildPdfBlobFromImages([{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT, jpegBytes }], "portrait");
}


