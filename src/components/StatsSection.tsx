'use client';

import React from 'react';
import { motion, useInView } from 'framer-motion';
import { staggerContainer, fadeUp } from './animations';
import { CountUp } from './CountUp';
import { FALLBACK_STATS, Stat } from '../../lib/cmsTypes';
import { cmsRegionAttrs } from './cmsRegionAttrs';

export function StatsSection({
  stats = FALLBACK_STATS,
  cmsPreview = false,
}: {
  stats?: Stat[];
  cmsPreview?: boolean;
}) {
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  if (!stats || stats.length === 0) return null;

  return (
    <section
      className="section-gallery stats-section"
      ref={ref}
      {...cmsRegionAttrs(cmsPreview, 'home:stats', 'Stats')}
    >
      <div className="container">
        <motion.div
          className="stats-grid"
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          {stats.map(stat => (
            <motion.div
              key={stat.id}
              className="stat-card"
              variants={fadeUp}
              whileHover={{
                y: -8,
                boxShadow: '0 30px 60px -15px rgba(0,0,0,0.12)',
                backgroundColor: '#FAFAF8',
              }}
              transition={{ duration: 0.5 }}
            >
              <span className="stat-value">
                <CountUp end={stat.value} suffix={stat.suffix} duration={2500} />
              </span>
              <span className="stat-label">{stat.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
