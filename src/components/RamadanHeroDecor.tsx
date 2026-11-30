'use client';

import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

type Ornament = {
  kind: 'lantern' | 'crescent';
  left: string;
  top: number;
  size: number;
  delay: number;
  sway: number;
  wide?: boolean;
};

const ORNAMENTS: Ornament[] = [
  { kind: 'lantern', left: '2.5%', top: 78, size: 78, delay: 0.05, sway: 3.5 },
  { kind: 'crescent', left: '12%', top: 46, size: 68, delay: 0.18, sway: 4.3 },
  { kind: 'lantern', left: '22%', top: 104, size: 52, delay: 0.32, sway: 3.1, wide: true },
  { kind: 'crescent', left: '68%', top: 42, size: 72, delay: 0.12, sway: 3.8 },
  { kind: 'lantern', left: '86%', top: 74, size: 80, delay: 0.26, sway: 3.4 },
  { kind: 'crescent', left: '77%', top: 112, size: 46, delay: 0.42, sway: 4.6, wide: true },
];

const SPARKS = [
  { left: '7%', top: '14%', delay: 0.1, duration: 2.8, size: 11, star: true },
  { left: '20%', top: '30%', delay: 0.8, duration: 4.2, size: 4, star: false },
  { left: '33%', top: '16%', delay: 1.4, duration: 3.6, size: 9, star: true },
  { left: '47%', top: '12%', delay: 0.4, duration: 3.1, size: 4, star: false },
  { left: '58%', top: '22%', delay: 1.7, duration: 4.4, size: 10, star: true },
  { left: '68%', top: '15%', delay: 0.6, duration: 3.8, size: 4, star: false },
  { left: '78%', top: '28%', delay: 1.2, duration: 4.6, size: 3, star: false },
  { left: '90%', top: '13%', delay: 0.3, duration: 2.9, size: 11, star: true },
  { left: '40%', top: '36%', delay: 2.1, duration: 4.8, size: 3, star: false },
  { left: '84%', top: '40%', delay: 1.6, duration: 4.1, size: 4, star: false },
];

function LanternSvg() {
  return (
    <svg viewBox="0 0 64 132" aria-hidden="true">
      <path d="M32 0v14" fill="none" stroke="#f0c541" strokeWidth="1.6" />
      <ellipse cx="32" cy="16" rx="8" ry="3.2" fill="#d9af2e" />
      <path d="M22 20h20c1.4 0 2.6.8 3.2 2.2l2.2 6H16.6l2.2-6c.6-1.4 1.8-2.2 3.2-2.2z" fill="#f0c541" />
      <path d="M14 30h36l5 34c.8 6-2.4 11-8.2 13H17.2c-5.8-2-9-7-8.2-13l5-34z" fill="#f0c541" />
      <path d="M18 34h28l3.6 26H14.4z" fill="#083475" opacity="0.72" />
      <path d="M32 36c7 7 9 16 9 24H23c0-8 2-17 9-24z" fill="#fff4c4" opacity="0.92" />
      <path d="M27 46h10M24 52h16" fill="none" stroke="#d9af2e" strokeWidth="1.2" opacity="0.8" />
      <path d="M16 76h32l-3 8H19z" fill="#d9af2e" />
      <path d="M32 84l-7 18h14z" fill="#f0c541" />
      <circle cx="32" cy="106" r="2.4" fill="#fff4c4" />
      <path d="M32 108v12" fill="none" stroke="#f0c541" strokeWidth="1.4" />
    </svg>
  );
}

function CrescentSvg() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <path
        fill="#f0c541"
        d="M58 8C40 12 24 26 24 44c0 16 12 28 28 32 4-14 2-30-8-42 6-10 12-18 14-26z"
      />
      <path
        fill="#fff6c8"
        d="M16 18l2.1 5.8 6.2.5-4.8 3.9 1.6 6-5.1-3.3-5.1 3.3 1.6-6-4.8-3.9 6.2-.5z"
      />
    </svg>
  );
}

function SparkleSvg() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path fill="#fff4c4" d="M6 0l1.1 4.9L12 6 7.1 7.1 6 12 4.9 7.1 0 6l4.9-1.1z" />
    </svg>
  );
}

export function RamadanHeroDecor() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 380], [1, 0]);
  const y = useTransform(scrollY, [0, 380], [0, -56]);

  return (
    <motion.div className="ramadan-decor" style={{ opacity, y }} aria-hidden="true">
      <div className="ramadan-ornaments">
        {ORNAMENTS.map(item => (
          <span
            key={`${item.kind}-${item.left}`}
            className={`ramadan-ornament${item.wide ? ' is-wide' : ''}`}
            style={{ left: item.left, top: item.top, '--ornament-size': `${item.size}px` } as React.CSSProperties}
          >
            <span className="ramadan-ornament-drop" style={{ animationDelay: `${item.delay}s` }}>
              <span className="ramadan-ornament-sway" style={{ animationDuration: `${item.sway}s` }}>
                {item.kind === 'lantern' ? <LanternSvg /> : <CrescentSvg />}
              </span>
            </span>
          </span>
        ))}
      </div>
      <div className="ramadan-sparks">
        {SPARKS.map(spark => (
          <span
            key={`${spark.left}-${spark.top}`}
            className={spark.star ? 'ramadan-spark is-star' : 'ramadan-spark'}
            style={{
              left: spark.left,
              top: spark.top,
              width: spark.size,
              height: spark.size,
              animationDelay: `${spark.delay}s`,
              animationDuration: `${spark.duration}s`,
            }}
          >
            {spark.star ? <SparkleSvg /> : null}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
