'use client';

import React from 'react';
import { motion, useInView } from 'framer-motion';
import { staggerContainer, fadeUp, scaleIn } from './animations';
import { FALLBACK_HOME, HomeContent } from '../../lib/cmsTypes';
import { cmsRegionAttrs } from './cmsRegionAttrs';

export function QuoteSection({
  home = FALLBACK_HOME,
  cmsPreview = false,
}: {
  home?: HomeContent;
  cmsPreview?: boolean;
}) {
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section
      className="section-gallery quote-section"
      ref={ref}
      {...cmsRegionAttrs(cmsPreview, 'home:quote', 'Quote', {
        home: {
          quoteText: home.quoteText,
          quoteAttribution: home.quoteAttribution,
          quoteDescription: home.quoteDescription,
        },
      })}
    >
      <div className="container-narrow">
        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={staggerContainer}
          className="quote-content"
        >
          <motion.i
            className="fas fa-moon quote-icon"
            variants={scaleIn}
          />
          <motion.h2
            className="quote-text"
            variants={fadeUp}
          >
            {home.quoteText}
          </motion.h2>
          <motion.p
            className="quote-attribution"
            variants={fadeUp}
          >
            {home.quoteAttribution}
          </motion.p>
          <motion.p
            className="quote-description"
            variants={fadeUp}
          >
            {home.quoteDescription}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
