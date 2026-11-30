import React from 'react';
import Link from 'next/link';
import { safeHref } from '../../lib/cmsTypes';
import { Reading, ReadingBlock, readingPageImage, readingUsesFile } from '../../lib/readings';
import { ReadingPalette } from '../../lib/readingPalette';
import { ReadingMarkdown } from './ReadingMarkdown';
import { ReadingPageEditor } from './ReadingPageEditor';
import '../reading.css';

function paragraphs(body: string) {
  return body.split(/\n\s*\n/).map(part => part.trim()).filter(Boolean);
}

function BlockView({ block }: { block: ReadingBlock }) {
  if (block.type === 'text') {
    return (
      <div className="reading-text">
        {block.heading ? <h2>{block.heading}</h2> : null}
        {paragraphs(block.body).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
    );
  }
  if (block.type === 'quran') {
    return (
      <div className="reading-quran">
        <div className="reading-arabic">{block.arabic}</div>
        <p className="reading-translation">{block.translation}</p>
        <span className="reading-ref">{block.reference}</span>
      </div>
    );
  }
  if (block.type === 'hadith') {
    return (
      <div className="reading-hadith">
        <p>{block.text}</p>
        <span className="reading-ref">{block.reference}</span>
      </div>
    );
  }
  if (block.type === 'cards') {
    return (
      <div className="reading-cards">
        {block.items.map(item => (
          <div className="reading-card" key={item.title}>
            <span>{item.icon}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        ))}
      </div>
    );
  }
  if (block.type === 'list') {
    return (
      <ul className="reading-list">
        {block.items.map(item => <li key={item}>{item}</li>)}
      </ul>
    );
  }
  const href = safeHref(block.href, '/prayer-times');
  return (
    <div className="reading-cta">
      <h2>{block.title}</h2>
      <p>{block.text}</p>
      <Link href={href}>{block.button}</Link>
    </div>
  );
}

function paletteStyle(palette: ReadingPalette | null | undefined): React.CSSProperties | undefined {
  if (!palette) return undefined;
  return {
    '--r-bg': palette.background,
    '--r-text': palette.text,
    '--r-heading': palette.heading,
    '--r-muted': palette.muted,
    '--r-accent': palette.accent,
    '--r-soft': palette.soft,
  } as React.CSSProperties;
}

export function ReadingArticle({
  reading,
  cmsPreview = false,
}: {
  reading: Reading;
  cmsPreview?: boolean;
}) {
  const fileOn = readingUsesFile(reading);
  const heroSrc = safeHref(readingPageImage(reading), '/hero.webp');
  const tinted = Boolean(reading.palette);

  return (
    <article
      className={tinted ? 'reading reading-from-image' : 'reading'}
      data-theme={reading.theme}
      style={paletteStyle(reading.palette)}
    >
      <div className="reading-hero">
        <img src={heroSrc} alt={reading.title} />
        <div className="reading-hero-overlay" />
        <div className="reading-hero-content">
          <span className="reading-tag">{reading.tag}</span>
          <h1 className="reading-hero-title">{reading.title}</h1>
          <p className="reading-hero-subtitle">{reading.subtitle}</p>
        </div>
      </div>
      <div className="reading-body">
        <div className="reading-container">
          <Link href="/" className="reading-back">
            <i className="fas fa-arrow-left" /> Back to Home
          </Link>
          {fileOn ? (
            <ReadingMarkdown source={reading.bodyText || ''} />
          ) : (
            reading.blocks.map((block, index) => (
              <BlockView key={`${block.type}-${index}`} block={block} />
            ))
          )}
        </div>
      </div>
      {cmsPreview ? <ReadingPageEditor reading={reading} /> : null}
    </article>
  );
}
