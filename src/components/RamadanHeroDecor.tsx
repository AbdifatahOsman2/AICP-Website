'use client';

import React, { useId } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

type OrnamentKind =
  | 'royal-lantern'
  | 'mamluk-lantern'
  | 'teardrop-lantern'
  | 'crescent';

type Ornament = {
  kind: OrnamentKind;
  side: 'left' | 'right';
  tier: 'outer' | 'mid' | 'inner';
  offset: string;
  width: number;
  cord: number;
  delay: number;
  sway: number;
  flameDelay?: number;
  facing?: 'left' | 'right';
};

type CelestialAccent = {
  kind: 'flare' | 'rosette' | 'pinpoint' | 'mote';
  side: 'left' | 'right';
  offset: string;
  top: string;
  size: number;
  delay: number;
  duration: number;
  wideOnly?: boolean;
};

// Framed symmetrically outside the central headline and masjid dome silhouette.
const ORNAMENTS: Ornament[] = [
  {
    kind: 'royal-lantern',
    side: 'left',
    tier: 'outer',
    offset: '2.5%',
    width: 82,
    cord: 118,
    delay: 0.05,
    sway: 5.4,
    flameDelay: 0.15,
  },
  {
    kind: 'crescent',
    side: 'left',
    tier: 'mid',
    offset: '11%',
    width: 64,
    cord: 94,
    delay: 0.16,
    sway: 6.2,
    facing: 'right',
  },
  {
    kind: 'mamluk-lantern',
    side: 'left',
    tier: 'inner',
    offset: '18%',
    width: 56,
    cord: 112,
    delay: 0.28,
    sway: 5.8,
    flameDelay: 0.9,
  },
  {
    kind: 'teardrop-lantern',
    side: 'right',
    tier: 'inner',
    offset: '18%',
    width: 54,
    cord: 108,
    delay: 0.24,
    sway: 6.0,
    flameDelay: 0.55,
  },
  {
    kind: 'crescent',
    side: 'right',
    tier: 'mid',
    offset: '11%',
    width: 64,
    cord: 96,
    delay: 0.12,
    sway: 6.5,
    facing: 'left',
  },
  {
    kind: 'mamluk-lantern',
    side: 'right',
    tier: 'outer',
    offset: '2.5%',
    width: 76,
    cord: 118,
    delay: 0.2,
    sway: 5.6,
    flameDelay: 1.3,
  },
];

// Positioned in the upper night sky and side margins, avoiding the hero photo moon (~36%, 13%).
const CELESTIAL_ACCENTS: CelestialAccent[] = [
  { kind: 'flare', side: 'left', offset: '7.5%', top: '14%', size: 15, delay: 0.2, duration: 3.6, wideOnly: true },
  { kind: 'flare', side: 'left', offset: '25.5%', top: '10%', size: 13, delay: 1.1, duration: 4.3 },
  { kind: 'flare', side: 'left', offset: '48.5%', top: '7.5%', size: 12, delay: 0.7, duration: 3.9 },
  { kind: 'flare', side: 'right', offset: '26.5%', top: '12.5%', size: 14, delay: 1.6, duration: 4.1 },
  { kind: 'flare', side: 'right', offset: '7.5%', top: '15.5%', size: 15, delay: 0.4, duration: 3.5, wideOnly: true },

  { kind: 'rosette', side: 'left', offset: '15%', top: '24%', size: 13, delay: 0.8, duration: 5.0 },
  { kind: 'rosette', side: 'right', offset: '33%', top: '8.5%', size: 11, delay: 1.5, duration: 5.4 },
  { kind: 'rosette', side: 'right', offset: '15%', top: '23%', size: 13, delay: 2.1, duration: 4.8 },

  { kind: 'pinpoint', side: 'left', offset: '14%', top: '8.5%', size: 3, delay: 0.3, duration: 3.2 },
  { kind: 'pinpoint', side: 'left', offset: '29.5%', top: '20%', size: 2.5, delay: 1.4, duration: 4.0 },
  { kind: 'pinpoint', side: 'left', offset: '43%', top: '11%', size: 2.5, delay: 0.9, duration: 3.7 },
  { kind: 'pinpoint', side: 'right', offset: '38%', top: '16%', size: 2.5, delay: 1.9, duration: 4.2 },
  { kind: 'pinpoint', side: 'right', offset: '21.5%', top: '8.5%', size: 3, delay: 0.6, duration: 3.4 },
  { kind: 'pinpoint', side: 'right', offset: '12%', top: '10%', size: 2.5, delay: 1.2, duration: 3.8 },

  { kind: 'mote', side: 'left', offset: '5%', top: '36%', size: 6, delay: 0.4, duration: 5.2 },
  { kind: 'mote', side: 'left', offset: '13%', top: '31%', size: 4.5, delay: 1.8, duration: 5.8 },
  { kind: 'mote', side: 'right', offset: '13%', top: '32%', size: 4.5, delay: 1.1, duration: 5.5 },
  { kind: 'mote', side: 'right', offset: '5.5%', top: '37%', size: 6, delay: 2.3, duration: 5.0 },
];

function useSvgIdPrefix(tag: string) {
  return `${tag}-${useId().replace(/:/g, '')}`;
}

/**
 * Repeatable brass chain cord fading gently behind the top navigation bar.
 */
function HangingCordSvg() {
  const id = useSvgIdPrefix('cord');

  return (
    <svg className="ramadan-cord-svg" width="8" height="100%" aria-hidden="true">
      <defs>
        <pattern id={`${id}-links`} width="8" height="12" patternUnits="userSpaceOnUse">
          <line x1="4" y1="0" x2="4" y2="12" stroke="#b98632" strokeWidth="0.9" strokeOpacity="0.65" />
          <ellipse cx="4" cy="4.2" rx="1.65" ry="3.1" fill="none" stroke="#f2cf7e" strokeWidth="1.05" />
          <circle cx="4" cy="9.8" r="1.15" fill="#d9a64b" />
        </pattern>
        <linearGradient id={`${id}-fade`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.03" />
          <stop offset="56%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="78%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="94%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
        <mask id={`${id}-mask`}>
          <rect x="0" y="0" width="8" height="100%" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      <rect x="0" y="0" width="8" height="100%" fill={`url(#${id}-links)`} mask={`url(#${id}-mask)`} />
    </svg>
  );
}

/**
 * Shared antique-brass, candlelight-glass, and radial-halo definitions for lanterns.
 */
function LanternDefs({ id, haloCx, haloCy, haloR }: { id: string; haloCx: number; haloCy: number; haloR: number }) {
  return (
    <defs>
      <linearGradient id={`${id}-brass`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#6b4413" />
        <stop offset="22%" stopColor="#d49e43" />
        <stop offset="44%" stopColor="#fff1bf" />
        <stop offset="68%" stopColor="#c99137" />
        <stop offset="100%" stopColor="#59360e" />
      </linearGradient>
      <linearGradient id={`${id}-brass-dark`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#4c2f0c" />
        <stop offset="35%" stopColor="#a87424" />
        <stop offset="56%" stopColor="#dfB45d" />
        <stop offset="100%" stopColor="#432709" />
      </linearGradient>
      <linearGradient id={`${id}-dome`} x1="15%" y1="0%" x2="88%" y2="100%">
        <stop offset="0%" stopColor="#fff0bd" />
        <stop offset="32%" stopColor="#e2b45a" />
        <stop offset="72%" stopColor="#a77122" />
        <stop offset="100%" stopColor="#5a380f" />
      </linearGradient>
      <radialGradient id={`${id}-glass-core`} cx="50%" cy="52%" r="60%">
        <stop offset="0%" stopColor="#fffef4" />
        <stop offset="28%" stopColor="#ffe799" />
        <stop offset="68%" stopColor="#efa336" />
        <stop offset="100%" stopColor="#a95712" />
      </radialGradient>
      <linearGradient id={`${id}-glass-side`} x1="0%" y1="15%" x2="100%" y2="85%">
        <stop offset="0%" stopColor="#f5bc54" stopOpacity="0.95" />
        <stop offset="55%" stopColor="#d47d1e" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#8d460d" stopOpacity="0.95" />
      </linearGradient>
      <linearGradient id={`${id}-flame`} x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="45%" stopColor="#fff3b5" />
        <stop offset="100%" stopColor="#ffb338" />
      </linearGradient>
      <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffea9f" stopOpacity="0.46" />
        <stop offset="45%" stopColor="#f0a83e" stopOpacity="0.18" />
        <stop offset="78%" stopColor="#c9721a" stopOpacity="0.05" />
        <stop offset="100%" stopColor="#c9721a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-flame-glow`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fffbe0" stopOpacity="0.85" />
        <stop offset="55%" stopColor="#ffd066" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#e58c24" stopOpacity="0" />
      </radialGradient>
      <circle id={`${id}-halo-shape`} cx={haloCx} cy={haloCy} r={haloR} />
    </defs>
  );
}

/**
 * Ornate three-faceted dome lantern inspired by Masjid Al-Rahma's golden dome and warm brass sconces.
 */
function RoyalDomeLanternSvg({ flameDelay = 0 }: { flameDelay?: number }) {
  const id = useSvgIdPrefix('royal');

  return (
    <svg viewBox="0 0 140 228" aria-hidden="true">
      <LanternDefs id={id} haloCx={70} haloCy={116} haloR={64} />

      <use
        href={`#${id}-halo-shape`}
        fill={`url(#${id}-halo)`}
        className="ramadan-lantern-halo"
        style={{ animationDelay: `${flameDelay}s` }}
      />

      {/* Bail ring & turned crown finial */}
      <circle cx="70" cy="7.5" r="4.8" fill="none" stroke={`url(#${id}-brass)`} strokeWidth="2.1" />
      <path d="M67 5a4 4 0 0 1 5.6-.2" fill="none" stroke="#fff6d4" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M70 12.2L68.3 20h3.4z" fill={`url(#${id}-brass)`} />
      <circle cx="70" cy="21.5" r="3" fill={`url(#${id}-brass)`} />
      <ellipse cx="70" cy="26" rx="7.6" ry="2.5" fill={`url(#${id}-brass-dark)`} />

      {/* Ribbed onion dome */}
      <path
        d="M70 26.5C60.5 31.5 49 39.5 46 54.5h48C91 39.5 79.5 31.5 70 26.5Z"
        fill={`url(#${id}-dome)`}
      />
      <path d="M70 26.8C65.5 34.5 60 43.5 58 54.5" fill="none" stroke="#7d4f16" strokeWidth="0.9" strokeOpacity="0.48" />
      <path d="M70 26.8C74.5 34.5 80 43.5 82 54.5" fill="none" stroke="#7d4f16" strokeWidth="0.9" strokeOpacity="0.48" />
      <path d="M68.8 28.2C63.6 35.5 57 44 54.5 53.5" fill="none" stroke="#fff4cc" strokeWidth="1" strokeOpacity="0.58" />

      {/* Flared cornice eaves & pearl cresting */}
      <path d="M44 54.5h52l4.2 5H39.8z" fill={`url(#${id}-brass)`} />
      <rect x="38" y="59.5" width="64" height="3.6" rx="1.5" fill={`url(#${id}-brass-dark)`} />
      {[46, 58, 70, 82, 94].map(cx => (
        <circle key={cx} cx={cx} cy="57" r="1.15" fill="#fff0be" opacity="0.82" />
      ))}
      <circle cx="40.5" cy="59.5" r="1.7" fill={`url(#${id}-brass)`} />
      <circle cx="99.5" cy="59.5" r="1.7" fill={`url(#${id}-brass)`} />

      {/* Glowing faceted glass panels */}
      <path d="M43 66h8.5l1.7 69h-6z" fill={`url(#${id}-glass-side)`} />
      <path d="M88.5 66H97l-4.2 69h-6z" fill={`url(#${id}-glass-side)`} />
      <path d="M52.5 66h35L86 135H54z" fill={`url(#${id}-glass-core)`} />

      {/* Lit candle & flame inside center pane */}
      <ellipse
        cx="70"
        cy="110"
        rx="11"
        ry="16"
        fill={`url(#${id}-flame-glow)`}
        className="ramadan-flame"
        style={{ animationDelay: `${flameDelay}s` }}
      />
      <rect x="67.5" y="123" width="5" height="9" rx="1" fill="#f7e2a8" opacity="0.9" />
      <path
        className="ramadan-flame"
        style={{ animationDelay: `${flameDelay}s` }}
        d="M70 96.5c3.8 6.8 5.4 13 4.1 18.2-.9 3.6-2.4 5.3-4.1 5.3s-3.2-1.7-4.1-5.3c-1.3-5.2.3-11.4 4.1-18.2Z"
        fill={`url(#${id}-flame)`}
      />

      {/* Delicate mashrabiya lattice over glass */}
      <g stroke="#7c4c15" strokeWidth="0.95" fill="none" opacity="0.78">
        <path d="M56 96L70 82l14 14-14 14Z" />
        <path d="M55.5 110h29" />
        <path d="M55.5 110L70 134l14.5-24M70 110l-14.5 24M70 110l14.5 24" />
        <path d="M44.5 92l5.2 9-4.5 9 5.5 11" />
        <path d="M95.5 92l-5.2 9 4.5 9-5.5 11" />
      </g>

      {/* Evenodd brass ogee arch spandrels & rails */}
      <path
        fillRule="evenodd"
        fill={`url(#${id}-brass)`}
        d="M52 63h36l-2 75H54Zm4.5 70V88c0-9 5.5-13 13.5-19.5C78 75 83.5 79 83.5 88v45Z"
      />
      <path
        d="M56.5 133V88c0-9 5.5-13 13.5-19.5C78 75 83.5 79 83.5 88v45"
        fill="none"
        stroke="#f7dc8e"
        strokeWidth="0.85"
        opacity="0.85"
      />
      <path
        fillRule="evenodd"
        fill={`url(#${id}-brass-dark)`}
        d="M41 63h11l2 75h-8Zm2.8 70l-1.3-44c.2-7.5 2.4-11.5 5.4-16.5 2.5 5 3.6 9 3.6 16.5l1.2 44Z"
      />
      <path
        fillRule="evenodd"
        fill={`url(#${id}-brass-dark)`}
        d="M88 63h11l-5 75h-8Zm2.8 70l1.2-44c0-7.5 1.1-11.5 3.6-16.5 3 5 5.2 9 5.4 16.5l-1.3 44Z"
      />

      {/* Chamfered facet pillars */}
      <line x1="52" y1="63" x2="54" y2="138" stroke="#f4d685" strokeWidth="1.2" opacity="0.7" />
      <line x1="88" y1="63" x2="86" y2="138" stroke="#f4d685" strokeWidth="1.2" opacity="0.7" />

      {/* Lower plinth, faceted cup & drop finial */}
      <rect x="43" y="138" width="54" height="4" rx="1.5" fill={`url(#${id}-brass)`} />
      <path d="M46 142h48l-11 16H57z" fill={`url(#${id}-brass-dark)`} />
      <path d="M56 142h28l-5 16H61z" fill={`url(#${id}-brass)`} opacity="0.82" />
      <ellipse cx="70" cy="160.5" rx="9" ry="2.8" fill={`url(#${id}-brass)`} />
      <path d="M66 163h8l-4 18z" fill={`url(#${id}-brass)`} />
      <circle cx="70" cy="186" r="2.7" fill={`url(#${id}-brass)`} />
      <circle cx="69.2" cy="185.1" r="0.9" fill="#fff6d4" />
    </svg>
  );
}

/**
 * Slender dual-tier Mamluk palace lantern with clerestory arches and crescent finial tip.
 */
function MamlukFacetedLanternSvg({ flameDelay = 0 }: { flameDelay?: number }) {
  const id = useSvgIdPrefix('mamluk');

  return (
    <svg viewBox="0 0 120 248" aria-hidden="true">
      <LanternDefs id={id} haloCx={60} haloCy={138} haloR={56} />

      <use
        href={`#${id}-halo-shape`}
        fill={`url(#${id}-halo)`}
        className="ramadan-lantern-halo"
        style={{ animationDelay: `${flameDelay}s` }}
      />

      {/* Bail ring & slender lotus dome */}
      <circle cx="60" cy="7" r="4.4" fill="none" stroke={`url(#${id}-brass)`} strokeWidth="2" />
      <path d="M60 11.4L58.6 18h2.8z" fill={`url(#${id}-brass)`} />
      <circle cx="60" cy="20" r="2.6" fill={`url(#${id}-brass)`} />
      <path
        d="M60 22.6C53.5 31 45 41 40 53h40C75 41 66.5 31 60 22.6Z"
        fill={`url(#${id}-dome)`}
      />
      <path d="M60 23.2C56.5 32.5 52 42 50 53" fill="none" stroke="#7d4f16" strokeWidth="0.85" strokeOpacity="0.46" />
      <path d="M60 23.2C63.5 32.5 68 42 70 53" fill="none" stroke="#7d4f16" strokeWidth="0.85" strokeOpacity="0.46" />
      <path d="M59 24.8C54.8 33.5 50 42.5 47.5 52.2" fill="none" stroke="#fff4cc" strokeWidth="0.95" strokeOpacity="0.58" />
      <path d="M36 53h48l4.5 5H31.5z" fill={`url(#${id}-brass)`} />
      <rect x="33" y="58" width="54" height="3" rx="1.2" fill={`url(#${id}-brass-dark)`} />

      {/* Upper clerestory gallery */}
      <path d="M37 64h46l-1.5 16h-43z" fill={`url(#${id}-glass-side)`} />
      <path
        fillRule="evenodd"
        fill={`url(#${id}-brass-dark)`}
        d="M35 61h50l-2 21H37Zm6.5 17.5v-8c0-3.2 2.2-5 4.2-6.5 2 1.5 4.2 3.3 4.2 6.5v8Zm13.2 0v-9c0-3.4 2.5-5.5 5.3-7.2 2.8 1.7 5.3 3.8 5.3 7.2v9Zm15.4 0v-8c0-3.2 2.2-5 4.2-6.5 2 1.5 4.2 3.3 4.2 6.5v8Z"
      />
      <rect x="35" y="82" width="50" height="3.2" rx="1.2" fill={`url(#${id}-brass)`} />

      {/* Tall main glass chamber */}
      <path d="M37.5 87h9.5l1.5 82H41z" fill={`url(#${id}-glass-side)`} />
      <path d="M73 87h9.5L79 169h-7.5z" fill={`url(#${id}-glass-side)`} />
      <path d="M48 87h24l-1.2 82H49.2z" fill={`url(#${id}-glass-core)`} />

      {/* Inner candle & soft flame */}
      <ellipse
        cx="60"
        cy="141"
        rx="9.5"
        ry="15"
        fill={`url(#${id}-flame-glow)`}
        className="ramadan-flame"
        style={{ animationDelay: `${flameDelay}s` }}
      />
      <rect x="58" y="154" width="4" height="10" rx="1" fill="#f7e2a8" opacity="0.9" />
      <path
        className="ramadan-flame"
        style={{ animationDelay: `${flameDelay}s` }}
        d="M60 128c3.3 6.2 4.6 11.8 3.5 16.5-.8 3.2-2.1 4.7-3.5 4.7s-2.7-1.5-3.5-4.7c-1.1-4.7.2-10.3 3.5-16.5Z"
        fill={`url(#${id}-flame)`}
      />

      {/* Tall diamond tracery */}
      <g stroke="#7b4b14" strokeWidth="0.9" fill="none" opacity="0.78">
        <path d="M51 118l9-11 9 11-9 11Z" />
        <path d="M51 142l9-13 9 13-9 13Z" />
        <path d="M50.5 129h19M50.5 155h19" />
      </g>

      {/* Evenodd tall lancet arches */}
      <path
        fillRule="evenodd"
        fill={`url(#${id}-brass)`}
        d="M47 85h26l-1.5 87h-23Zm3.5 82v-61c0-6.8 3.8-10.8 9.5-15.5 5.7 4.7 9.5 8.7 9.5 15.5v61Z"
      />
      <path
        d="M50.5 167v-61c0-6.8 3.8-10.8 9.5-15.5 5.7 4.7 9.5 8.7 9.5 15.5v61"
        fill="none"
        stroke="#f8de92"
        strokeWidth="0.8"
        opacity="0.85"
      />
      <path
        fillRule="evenodd"
        fill={`url(#${id}-brass-dark)`}
        d="M36 85h11l1.5 87H40Zm2.6 82l-1-60c.2-6 1.8-9.5 4.4-13.5 2.1 4 3 7.5 3 13.5l1 60Z"
      />
      <path
        fillRule="evenodd"
        fill={`url(#${id}-brass-dark)`}
        d="M73 85h11l-4 87h-8.5Zm2.4 82l1-60c0-6 .9-9.5 3-13.5 2.6 4 4.2 7.5 4.4 13.5l-1 60Z"
      />

      {/* Trumpet base & needle finial */}
      <rect x="38" y="172" width="44" height="3.6" rx="1.4" fill={`url(#${id}-brass)`} />
      <path d="M41 175.6h38l-11 19H52z" fill={`url(#${id}-brass-dark)`} />
      <path d="M50 175.6h20l-4.5 19h-11z" fill={`url(#${id}-brass)`} opacity="0.85" />
      <ellipse cx="60" cy="197" rx="7.5" ry="2.4" fill={`url(#${id}-brass)`} />
      <path d="M57 199.4h6l-3 22z" fill={`url(#${id}-brass)`} />
      <circle cx="60" cy="225.5" r="2.5" fill={`url(#${id}-brass)`} />
      <circle cx="59.3" cy="224.8" r="0.85" fill="#fff6d4" />
    </svg>
  );
}

/**
 * Compact pierced teardrop brass lamp echoing traditional Moroccan pendant sconces.
 */
function TeardropFiligreeLanternSvg({ flameDelay = 0 }: { flameDelay?: number }) {
  const id = useSvgIdPrefix('teardrop');

  return (
    <svg viewBox="0 0 110 212" aria-hidden="true">
      <LanternDefs id={id} haloCx={55} haloCy={108} haloR={52} />

      <use
        href={`#${id}-halo-shape`}
        fill={`url(#${id}-halo)`}
        className="ramadan-lantern-halo"
        style={{ animationDelay: `${flameDelay}s` }}
      />

      {/* Bail ring & pierced neck */}
      <circle cx="55" cy="7" r="4.2" fill="none" stroke={`url(#${id}-brass)`} strokeWidth="1.9" />
      <path d="M55 11.2L53.5 19h3z" fill={`url(#${id}-brass)`} />
      <path d="M46 21h18l3 7H43z" fill={`url(#${id}-brass-dark)`} />
      <ellipse cx="55" cy="29.5" rx="13" ry="3.2" fill={`url(#${id}-brass)`} />

      {/* Glowing bulbous teardrop core */}
      <path
        d="M55 32C40 48 30 73 30 99c0 19.5 10.5 34.5 25 41.5 14.5-7 25-22 25-41.5C80 73 70 48 55 32Z"
        fill={`url(#${id}-glass-core)`}
      />

      {/* Inner flame */}
      <ellipse
        cx="55"
        cy="99"
        rx="10"
        ry="15"
        fill={`url(#${id}-flame-glow)`}
        className="ramadan-flame"
        style={{ animationDelay: `${flameDelay}s` }}
      />
      <path
        className="ramadan-flame"
        style={{ animationDelay: `${flameDelay}s` }}
        d="M55 86c3.4 6 4.8 11.5 3.7 16-.9 3.1-2.2 4.6-3.7 4.6s-2.8-1.5-3.7-4.6c-1.1-4.5.3-10 3.7-16Z"
        fill={`url(#${id}-flame)`}
      />

      {/* Pierced brass filigree body shell */}
      <path
        fillRule="evenodd"
        fill={`url(#${id}-brass)`}
        d="M55 31C39 47.5 28.5 73 28.5 99.5c0 20.5 11 36 26.5 43.5 15.5-7.5 26.5-23 26.5-43.5C81.5 73 71 47.5 55 31Zm0 18c-5.5 7.5-9.5 18.5-9.5 34.5v32c0 5.5 4.2 10.2 9.5 13.8 5.3-3.6 9.5-8.3 9.5-13.8v-32c0-16-4-27-9.5-34.5Zm-19 25.5c-2.8 6.8-4.2 14.8-4.2 23.5 0 11 4.2 20 10.2 26.2-.5-3.2-.8-7-.8-11.2V87.5c0-4.8-2.1-9.2-5.2-13Zm38 0c-3.1 3.8-5.2 8.2-5.2 13V113c0 4.2-.3 8-.8 11.2 6-6.2 10.2-15.2 10.2-26.2 0-8.7-1.4-16.7-4.2-23.5Z"
      />
      <path
        d="M55 49c-5.5 7.5-9.5 18.5-9.5 34.5v32c0 5.5 4.2 10.2 9.5 13.8 5.3-3.6 9.5-8.3 9.5-13.8v-32c0-16-4-27-9.5-34.5Z"
        fill="none"
        stroke="#f8de93"
        strokeWidth="0.9"
        opacity="0.82"
      />

      {/* Lattice lines inside main pierced window */}
      <g stroke="#7b4c15" strokeWidth="0.9" fill="none" opacity="0.78">
        <path d="M46 84l9-9 9 9-9 9Z" />
        <path d="M46 105l9-10 9 10-9 10Z" />
        <path d="M45.5 94.5h19" />
      </g>

      {/* Lower collar & drop tassel */}
      <ellipse cx="55" cy="144.5" rx="9.5" ry="2.8" fill={`url(#${id}-brass-dark)`} />
      <path d="M51 147.2h8l-4 17z" fill={`url(#${id}-brass)`} />
      <circle cx="55" cy="168.5" r="2.4" fill={`url(#${id}-brass)`} />
      <circle cx="54.3" cy="167.8" r="0.8" fill="#fff6d4" />
    </svg>
  );
}

/**
 * Hanging Islamic Hilal (crescent) chandelier suspended from an 8-point rosette medallion,
 * cradling an inner 8-point geometric star with a luminous champagne-gold metallic finish.
 */
function CrescentChandelierSvg({ facing = 'right' }: { facing?: 'left' | 'right' }) {
  const id = useSvgIdPrefix('crescent');

  // Mathematically exact intersecting circular arcs centered around (65, 76).
  const crescentPath =
    facing === 'right'
      ? 'M 54.42 43.69 A 34 34 0 1 0 98.97 74.53 A 27.5 27.5 0 1 1 54.42 43.69 Z'
      : 'M 31.03 74.53 A 34 34 0 1 0 75.58 43.69 A 27.5 27.5 0 1 1 31.03 74.53 Z';

  const outerRimPath =
    facing === 'right'
      ? 'M 54.42 43.69 A 34 34 0 1 0 98.97 74.53'
      : 'M 31.03 74.53 A 34 34 0 1 0 75.58 43.69';

  const starCx = facing === 'right' ? 74 : 56;
  const starCy = 66;
  const bailAttachX = facing === 'right' ? 54.5 : 75.5;

  return (
    <svg viewBox="0 0 130 162" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-aura`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.32" />
          <stop offset="55%" stopColor="#e6b756" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#e6b756" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-gold`} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#fff7d8" />
          <stop offset="28%" stopColor="#f0cd74" />
          <stop offset="64%" stopColor="#c79036" />
          <stop offset="100%" stopColor="#774c14" />
        </linearGradient>
        <linearGradient id={`${id}-rosette`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff5cf" />
          <stop offset="50%" stopColor="#dfB154" />
          <stop offset="100%" stopColor="#7c5117" />
        </linearGradient>
      </defs>

      {/* Soft moonlight aura */}
      <circle cx="65" cy="76" r="56" fill={`url(#${id}-aura)`} />

      {/* Top bail ring & 8-point Rub el Hizb rosette medallion */}
      <circle cx="65" cy="6.5" r="4.2" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="1.8" />
      <g transform="translate(65 21)">
        <rect x="-7.5" y="-7.5" width="15" height="15" rx="1.2" fill={`url(#${id}-rosette)`} />
        <rect x="-7.5" y="-7.5" width="15" height="15" rx="1.2" transform="rotate(45)" fill={`url(#${id}-rosette)`} />
        <circle cx="0" cy="0" r="3.2" fill="#5e3b10" />
        <circle cx="0" cy="0" r="1.8" fill="#fff6d4" />
      </g>

      {/* Suspension filaments from rosette to crescent spine & inner star */}
      <line x1="65" y1="31" x2={bailAttachX} y2="44.2" stroke="#e4bc67" strokeWidth="1.05" opacity="0.88" />
      <line x1="65" y1="31" x2={starCx} y2={starCy - 9} stroke="#f2cf7e" strokeWidth="0.95" opacity="0.82" />
      <circle cx={bailAttachX} cy="44" r="1.6" fill="#f6d887" />

      {/* Sculpted crescent body + bright outer rim + inner ridge sheen */}
      <path d={crescentPath} fill={`url(#${id}-gold)`} />
      <path d={outerRimPath} fill="none" stroke="#fff8de" strokeWidth="1.05" strokeLinecap="round" opacity="0.88" />
      <path
        d={
          facing === 'right'
            ? 'M 38 69 A 29 29 0 0 0 65 104.5'
            : 'M 92 69 A 29 29 0 0 1 65 104.5'
        }
        fill="none"
        stroke="#fff3c7"
        strokeWidth="0.85"
        strokeLinecap="round"
        opacity="0.48"
      />

      {/* Suspended 8-point Islamic star inside crescent cradle */}
      <g transform={`translate(${starCx} ${starCy})`} className="ramadan-star-spark">
        <rect x="-5.5" y="-5.5" width="11" height="11" rx="0.8" fill={`url(#${id}-gold)`} />
        <rect x="-5.5" y="-5.5" width="11" height="11" rx="0.8" transform="rotate(45)" fill={`url(#${id}-gold)`} />
        <circle cx="0" cy="0" r="2.3" fill="#fffbe6" />
      </g>

      {/* Bottom vertical finial drop below crescent belly */}
      <line x1="65" y1="110" x2="65" y2="124" stroke="#e4bc67" strokeWidth="1.05" opacity="0.9" />
      <path d="M62.6 124h4.8L65 135z" fill={`url(#${id}-gold)`} />
      <circle cx="65" cy="139" r="2.2" fill={`url(#${id}-gold)`} />
      <circle cx="64.4" cy="138.3" r="0.75" fill="#fff8de" />
    </svg>
  );
}

/**
 * Curved-needle 4-point starlight flare matching the night-sky flares in hero-ramadan.webp.
 */
function StarFlareSvg() {
  const id = useSvgIdPrefix('flare');
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe8" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#f8df96" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#f8df96" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="11" fill={`url(#${id}-glow)`} />
      <path
        fill="#fff8dc"
        d="M16 1 C16.6 11.4 20.6 15.4 31 16 C20.6 16.6 16.6 20.6 16 31 C15.4 20.6 11.4 16.6 1 16 C11.4 15.4 15.4 11.4 16 1 Z"
      />
      <circle cx="16" cy="16" r="1.9" fill="#ffffff" />
    </svg>
  );
}

/**
 * Delicate 8-point celestial star burst for upper sky accents.
 */
function IslamicStarletSvg() {
  const id = useSvgIdPrefix('starlet');
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff8dc" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#f3d485" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#f3d485" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="9" fill={`url(#${id}-glow)`} />
      <path
        fill="#f7df99"
        opacity="0.92"
        d="M12 2.5 C12.5 9.2 14.8 11.5 21.5 12 C14.8 12.5 12.5 14.8 12 21.5 C11.5 14.8 9.2 12.5 2.5 12 C9.2 11.5 11.5 9.2 12 2.5 Z"
      />
      <path
        fill="#f0c86d"
        opacity="0.72"
        transform="rotate(45 12 12)"
        d="M12 5.2 C12.4 10 14 11.6 18.8 12 C14 12.4 12.4 14 12 18.8 C11.6 14 10 12.4 5.2 12 C10 11.6 11.6 10 12 5.2 Z"
      />
      <circle cx="12" cy="12" r="1.4" fill="#ffffff" />
    </svg>
  );
}

function renderOrnamentGraphic(item: Ornament) {
  switch (item.kind) {
    case 'royal-lantern':
      return <RoyalDomeLanternSvg flameDelay={item.flameDelay} />;
    case 'mamluk-lantern':
      return <MamlukFacetedLanternSvg flameDelay={item.flameDelay} />;
    case 'teardrop-lantern':
      return <TeardropFiligreeLanternSvg flameDelay={item.flameDelay} />;
    case 'crescent':
      return <CrescentChandelierSvg facing={item.facing} />;
  }
}

export function RamadanHeroDecor() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 380], [1, 0]);
  const y = useTransform(scrollY, [0, 380], [0, -56]);

  return (
    <motion.div className="ramadan-decor" style={{ opacity, y }} aria-hidden="true">
      <div className="ramadan-sparks">
        {CELESTIAL_ACCENTS.map(accent => {
          const positionStyle =
            accent.side === 'left' ? { left: accent.offset } : { right: accent.offset };

          return (
            <span
              key={`${accent.kind}-${accent.side}-${accent.offset}-${accent.top}`}
              className={`ramadan-spark is-${accent.kind}${accent.wideOnly ? ' is-wide' : ''}`}
              style={{
                ...positionStyle,
                top: accent.top,
                width: accent.size,
                height: accent.size,
                animationDelay: `${accent.delay}s`,
                animationDuration: `${accent.duration}s`,
              }}
            >
              {accent.kind === 'flare' && <StarFlareSvg />}
              {accent.kind === 'rosette' && <IslamicStarletSvg />}
            </span>
          );
        })}
      </div>

      <div className="ramadan-ornaments">
        {ORNAMENTS.map(item => {
          const sideClass = item.side === 'left' ? 'is-left' : 'is-right';
          const tierClass =
            item.tier === 'inner' ? 'is-wide' : item.tier === 'mid' ? 'is-mid' : 'is-outer';

          return (
            <span
              key={`${item.kind}-${item.side}-${item.tier}`}
              className={`ramadan-ornament ${sideClass} ${tierClass}`}
              style={{
                '--ornament-offset': item.offset,
                '--ornament-size': `${item.width}px`,
                '--cord-base': `${item.cord}px`,
              } as React.CSSProperties}
            >
              <span className="ramadan-ornament-drop" style={{ animationDelay: `${item.delay}s` }}>
                <span className="ramadan-ornament-sway" style={{ animationDuration: `${item.sway}s` }}>
                  <span className="ramadan-ornament-cord">
                    <HangingCordSvg />
                  </span>
                  <span className="ramadan-ornament-body">
                    {renderOrnamentGraphic(item)}
                  </span>
                </span>
              </span>
            </span>
          );
        })}
      </div>
    </motion.div>
  );
}
