import React from 'react';

interface BIMDTLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  showText?: boolean;
  textColor?: string;
  subText?: string;
}

export const BIMDTLogo: React.FC<BIMDTLogoProps> = ({
  size = 'md',
  className = '',
  showText = false,
  textColor = 'text-slate-900 dark:text-white',
  subText,
}) => {
  const sizeMap = {
    xs: { dim: 24, text: 'text-xs', sub: 'text-[9px]' },
    sm: { dim: 34, text: 'text-sm font-bold', sub: 'text-[10px]' },
    md: { dim: 44, text: 'text-base font-bold', sub: 'text-xs' },
    lg: { dim: 56, text: 'text-lg font-bold', sub: 'text-xs' },
    xl: { dim: 72, text: 'text-xl font-extrabold', sub: 'text-sm' },
    '2xl': { dim: 100, text: 'text-2xl font-extrabold', sub: 'text-base' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* High-Fidelity Vector SVG of BIMDT Emblem */}
      <svg
        width={currentSize.dim}
        height={currentSize.dim}
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0 drop-shadow-sm select-none"
        aria-label="BIMDT Official Logo"
      >
        <defs>
          {/* Green Shield Gradient */}
          <linearGradient id="shieldGrad" x1="250" y1="20" x2="250" y2="400" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#109852" />
            <stop offset="100%" stopColor="#0B733D" />
          </linearGradient>

          {/* Silver/Metallic Staff Gradient */}
          <linearGradient id="staffGrad" x1="240" y1="50" x2="260" y2="350" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#CBD5E1" />
            <stop offset="70%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          {/* Gold Stripe Gradient */}
          <linearGradient id="goldStripe" x1="0" y1="0" x2="500" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EAB308" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EAB308" />
          </linearGradient>

          {/* Shadow Filter */}
          <filter id="ribbonShadow" x="0" y="290" width="500" height="200" filterUnits="userSpaceOnUse">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* 1. Shield Path */}
        <path
          d="M100 30 C100 20 110 15 120 15 L380 15 C390 15 400 20 400 30 L400 260 C400 320 340 375 250 400 C160 375 100 320 100 260 Z"
          fill="url(#shieldGrad)"
          stroke="#064E27"
          strokeWidth="6"
        />

        {/* 2. Inner Shield Highlight Border */}
        <path
          d="M108 36 C108 28 116 23 124 23 L376 23 C384 23 392 28 392 36 L392 256 C392 312 336 364 250 388 C164 364 108 312 108 256 Z"
          fill="none"
          stroke="#16A34A"
          strokeWidth="3"
          opacity="0.6"
        />

        {/* 3. Horizontal Red & Gold Stripes */}
        <g id="horizontalStripes">
          {/* Stripe 1 */}
          <rect x="30" y="160" width="440" height="18" fill="#DC2626" rx="2" />
          <rect x="30" y="163" width="440" height="12" fill="url(#goldStripe)" rx="1" />

          {/* Stripe 2 */}
          <rect x="30" y="185" width="440" height="18" fill="#DC2626" rx="2" />
          <rect x="30" y="188" width="440" height="12" fill="url(#goldStripe)" rx="1" />

          {/* Stripe 3 */}
          <rect x="30" y="210" width="440" height="18" fill="#DC2626" rx="2" />
          <rect x="30" y="213" width="440" height="12" fill="url(#goldStripe)" rx="1" />

          {/* Stripe 4 */}
          <rect x="30" y="235" width="440" height="18" fill="#DC2626" rx="2" />
          <rect x="30" y="238" width="440" height="12" fill="url(#goldStripe)" rx="1" />
        </g>

        {/* Mask Stripes inside Shield boundary */}
        {/* 4. Top Wings & Red/White Disc */}
        <g id="wingsAndEmblem">
          {/* Left & Right Silver Wings */}
          <path
            d="M250 140 C210 140 160 110 140 80 C180 75 220 90 250 110 Z"
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth="3"
          />
          <path
            d="M250 140 C290 140 340 110 360 80 C320 75 280 90 250 110 Z"
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth="3"
          />

          {/* Red semi-circle disc center */}
          <circle cx="250" cy="95" r="35" fill="#E2E8F0" stroke="#1E293B" strokeWidth="3" />
          <path d="M215 95 A35 35 0 0 1 285 95 Z" fill="#DC2626" stroke="#1E293B" strokeWidth="2" />
        </g>

        {/* 5. Anchor at Base */}
        <g id="anchorBase" fill="#1E293B" stroke="#0F172A" strokeWidth="3">
          {/* Anchor Crossbar / Flukes */}
          <path d="M250 330 C200 330 160 300 160 270 L180 275 C180 295 210 315 250 315 C290 315 320 295 320 275 L340 270 C340 300 300 330 250 330 Z" />
          {/* Anchor Points/Flukes Triangles */}
          <polygon points="160,270 175,295 190,265" />
          <polygon points="340,270 325,295 310,265" />
        </g>

        {/* 6. Central Rod / Staff of Caduceus */}
        <g id="centralRod">
          {/* Top Sphere / Finial */}
          <circle cx="250" cy="52" r="14" fill="#F8FAFC" stroke="#1E293B" strokeWidth="3" />
          <ellipse cx="247" cy="48" rx="5" ry="3" fill="#FFFFFF" />

          {/* Vertical Staff */}
          <rect x="244" y="66" width="12" height="260" fill="url(#staffGrad)" rx="3" stroke="#1E293B" strokeWidth="2" />
        </g>

        {/* 7. Twin Entwined Serpents (White with Dark Outlines) */}
        <g id="twinSerpents" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round">
          {/* Left Snake Head */}
          <path d="M232 105 C222 105 215 115 220 125 C224 133 234 135 240 135 C242 128 238 120 232 105 Z" />
          <circle cx="228" cy="116" r="2.5" fill="#000" />

          {/* Right Snake Head */}
          <path d="M268 105 C278 105 285 115 280 125 C276 133 266 135 260 135 C258 128 262 120 268 105 Z" />
          <circle cx="272" cy="116" r="2.5" fill="#000" />

          {/* Coils & Entwined Body Loops */}
          {/* Top Loop */}
          <path
            d="M240 135 C210 145 200 175 225 195 C245 208 265 195 275 180 C285 165 270 145 260 135"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="15"
          />
          <path
            d="M240 135 C210 145 200 175 225 195 C245 208 265 195 275 180 C285 165 270 145 260 135"
            fill="none"
            stroke="#0F172A"
            strokeWidth="3.5"
          />

          {/* Middle Loop */}
          <path
            d="M225 195 C205 215 205 245 230 265 C255 280 275 265 285 245 C295 225 275 200 255 195"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="14"
          />
          <path
            d="M225 195 C205 215 205 245 230 265 C255 280 275 265 285 245 C295 225 275 200 255 195"
            fill="none"
            stroke="#0F172A"
            strokeWidth="3.5"
          />

          {/* Bottom Loop / Tails near Anchor */}
          <path
            d="M230 265 C215 280 220 305 245 315 C265 315 275 295 265 280"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="12"
          />
          <path
            d="M230 265 C215 280 220 305 245 315 C265 315 275 295 265 280"
            fill="none"
            stroke="#0F172A"
            strokeWidth="3.5"
          />
        </g>

        {/* 8. Black Curved Ribbon / Banner at the Bottom */}
        <g id="bottomRibbon" filter="url(#ribbonShadow)">
          {/* Ribbon Left Swallow-tail Fold */}
          <path d="M40 330 L90 310 L75 350 L30 380 L55 350 Z" fill="#0F172A" stroke="#000" strokeWidth="2" />
          {/* Ribbon Right Swallow-tail Fold */}
          <path d="M460 330 L410 310 L425 350 L470 380 L445 350 Z" fill="#0F172A" stroke="#000" strokeWidth="2" />

          {/* Main Curved Banner */}
          <path
            d="M35 315 C130 380 370 380 465 315 L485 385 C370 475 130 475 15 385 Z"
            fill="#18181B"
            stroke="#09090B"
            strokeWidth="4"
          />

          {/* Inner Accent Line on Ribbon */}
          <path
            d="M45 328 C140 390 360 390 455 328"
            fill="none"
            stroke="#3F3F46"
            strokeWidth="1.5"
          />

          {/* "BIMDT" Text on Curved Banner */}
          <path id="ribbonCurve" d="M80 425 C170 460 330 460 420 425" fill="none" />
          <text
            fill="#FFFFFF"
            fontSize="46"
            fontWeight="900"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="6"
          >
            <textPath href="#ribbonCurve" startOffset="50%" textAnchor="middle">
              BIMDT
            </textPath>
          </text>
        </g>
      </svg>

      {/* Optional Side Institute Name / Branding */}
      {showText && (
        <div className="flex flex-col min-w-0">
          <div className={`flex items-center gap-1.5 ${currentSize.text} ${textColor} tracking-tight leading-tight truncate`}>
            <span>ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <span className={currentSize.sub}>
              {subText || 'লক্ষীপুর, ভৈরব, কিশোরগঞ্জ | মোবা: 01333-365590'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
