/**
 * Global Print Watermark Engine
 * 
 * Provides dynamic Institute Logo Watermark and "PAID / পরিশোধ" Print Stamp
 * across all printable documents, reports, ledgers, and money receipts.
 */

export interface WatermarkOptions {
  isPaid?: boolean;
  isDue?: boolean;
  voucherNo?: string;
  date?: string;
  amount?: number;
  customLogoUrl?: string;
  opacity?: number; // default 0.08 (between 0.07 and 0.09)
}

// Fallback high-fidelity vector emblem for official institute reports
const DEFAULT_EMBLEM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" fill="none">
  <defs>
    <linearGradient id="shieldGrad" x1="250" y1="20" x2="250" y2="400" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#109852" />
      <stop offset="100%" stop-color="#0B733D" />
    </linearGradient>
    <linearGradient id="staffGrad" x1="240" y1="50" x2="260" y2="350" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#334155" />
    </linearGradient>
    <linearGradient id="goldStripe" x1="0" y1="0" x2="500" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#EAB308" />
      <stop offset="50%" stop-color="#FACC15" />
      <stop offset="100%" stop-color="#EAB308" />
    </linearGradient>
  </defs>
  <path d="M100 30 C100 20 110 15 120 15 L380 15 C390 15 400 20 400 30 L400 260 C400 320 340 375 250 400 C160 375 100 320 100 260 Z" fill="url(#shieldGrad)" stroke="#064E27" stroke-width="6" />
  <path d="M108 36 C108 28 116 23 124 23 L376 23 C384 23 392 28 392 36 L392 256 C392 312 336 364 250 388 C164 364 108 312 108 256 Z" fill="none" stroke="#16A34A" stroke-width="3" opacity="0.6" />
  <g id="horizontalStripes">
    <rect x="30" y="160" width="440" height="18" fill="#DC2626" rx="2" />
    <rect x="30" y="163" width="440" height="12" fill="url(#goldStripe)" rx="1" />
    <rect x="30" y="185" width="440" height="18" fill="#DC2626" rx="2" />
    <rect x="30" y="188" width="440" height="12" fill="url(#goldStripe)" rx="1" />
    <rect x="30" y="210" width="440" height="18" fill="#DC2626" rx="2" />
    <rect x="30" y="213" width="440" height="12" fill="url(#goldStripe)" rx="1" />
  </g>
  <g id="wingsAndEmblem">
    <path d="M250 140 C210 140 160 110 140 80 C180 75 220 90 250 110 Z" fill="#94A3B8" stroke="#1E293B" stroke-width="3" />
    <path d="M250 140 C290 140 340 110 360 80 C320 75 280 90 250 110 Z" fill="#94A3B8" stroke="#1E293B" stroke-width="3" />
    <circle cx="250" cy="95" r="35" fill="#E2E8F0" stroke="#1E293B" stroke-width="3" />
    <path d="M215 95 A35 35 0 0 1 285 95 Z" fill="#DC2626" stroke="#1E293B" stroke-width="2" />
  </g>
  <g id="anchorBase" fill="#1E293B" stroke="#0F172A" stroke-width="3">
    <path d="M250 330 C200 330 160 300 160 270 L180 275 C180 295 210 315 250 315 C290 315 320 295 320 275 L340 270 C340 300 300 330 250 330 Z" />
  </g>
  <g id="centralRod">
    <circle cx="250" cy="52" r="14" fill="#F8FAFC" stroke="#1E293B" stroke-width="3" />
    <rect x="244" y="66" width="12" height="260" fill="url(#staffGrad)" rx="3" stroke="#1E293B" stroke-width="2" />
  </g>
  <path d="M35 315 C130 380 370 380 465 315 L485 385 C370 475 130 475 15 385 Z" fill="#18181B" stroke="#09090B" stroke-width="4" />
  <text x="250" y="420" text-anchor="middle" fill="#FFFFFF" font-size="44" font-weight="900" font-family="system-ui, sans-serif" letter-spacing="6">BIMDT</text>
</svg>`;

export const DEFAULT_EMBLEM_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(DEFAULT_EMBLEM_SVG)}`;

/**
 * Dynamically resolves the Institute Logo from Settings (`bimdt_institute_settings`),
 * with fallback to `erp_institution_info` and high-res vector emblem.
 */
export function getInstituteWatermarkLogoUrl(): string {
  if (typeof window === "undefined") return DEFAULT_EMBLEM_DATA_URI;

  try {
    const rawSettings = localStorage.getItem("bimdt_institute_settings");
    if (rawSettings) {
      const parsed = JSON.parse(rawSettings);
      const logo = parsed.logoUrl || parsed.logo;
      if (logo && typeof logo === "string" && logo.trim().length > 0) {
        return logo.trim();
      }
    }
  } catch (e) {
    console.error("Error reading bimdt_institute_settings for watermark:", e);
  }

  try {
    const rawErp = localStorage.getItem("erp_institution_info");
    if (rawErp) {
      const parsed = JSON.parse(rawErp);
      const logo = parsed.logo || parsed.logoUrl;
      if (logo && typeof logo === "string" && logo.trim().length > 0) {
        return logo.trim();
      }
    }
  } catch (e) {
    console.error("Error reading erp_institution_info for watermark:", e);
  }

  return DEFAULT_EMBLEM_DATA_URI;
}

/**
 * Generates universal CSS for clean printing across all browsers without any watermarks.
 */
export function generatePrintWatermarkCSS(): string {
  return `
    @media print {
      * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      body {
        background: #ffffff !important;
      }
      .print-watermark-overlay,
      .print-watermark-logo-layer,
      .print-watermark-stamp-layer,
      .print-logo-watermark,
      .print-paid-stamp,
      .print-paid-stamp-compact,
      .print-watermark,
      .watermark,
      .watermark-bg,
      .watermark-text {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
      }
    }
  `;
}

/**
 * Returns empty string - all watermark overlays and stamps completely removed.
 */
export function generatePrintWatermarkHTML(_options?: WatermarkOptions): string {
  return "";
}

/**
 * React Component - returns null to ensure zero watermark elements are rendered in DOM.
 */
export function PrintWatermarkOverlay(_props: WatermarkOptions) {
  return null;
}
