import React from 'react';
import { safeHref } from '../../lib/cmsTypes';

function inlineNodes(text: string, keyPrefix: string): React.ReactNode[] {
  const pattern = /!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${index++}`;
    if (match[1] !== undefined && match[2]) {
      const src = safeHref(match[2], '');
      if (src) nodes.push(<img key={key} className="reading-md-image" src={src} alt={match[1]} />);
    } else if (match[3] && match[4]) {
      const href = safeHref(match[4], '');
      if (href) nodes.push(<a key={key} href={href}>{match[3]}</a>);
      else nodes.push(<React.Fragment key={key}>{match[3]}</React.Fragment>);
    } else if (match[5]) {
      nodes.push(<strong key={key}>{match[5]}</strong>);
    } else if (match[6]) {
      nodes.push(<em key={key}>{match[6]}</em>);
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function ReadingMarkdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let cursor = 0;
  let key = 0;

  while (cursor < lines.length) {
    const line = lines[cursor];
    if (!line.trim()) {
      cursor += 1;
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      const Tag = heading[1].length === 1 ? 'h2' : heading[1].length === 2 ? 'h3' : 'h4';
      blocks.push(<Tag key={key}>{inlineNodes(heading[2], `h-${key}`)}</Tag>);
      key += 1;
      cursor += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (cursor < lines.length && /^>\s?/.test(lines[cursor])) {
        quote.push(lines[cursor].replace(/^>\s?/, ''));
        cursor += 1;
      }
      blocks.push(<blockquote key={key}><p>{inlineNodes(quote.join(' '), `q-${key}`)}</p></blockquote>);
      key += 1;
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (cursor < lines.length && /^\s*[-*]\s+/.test(lines[cursor])) {
        items.push(lines[cursor].replace(/^\s*[-*]\s+/, ''));
        cursor += 1;
      }
      blocks.push(
        <ul key={key}>
          {items.map((item, index) => <li key={index}>{inlineNodes(item, `li-${key}-${index}`)}</li>)}
        </ul>,
      );
      key += 1;
      continue;
    }

    const paragraph: string[] = [];
    while (
      cursor < lines.length
      && lines[cursor].trim()
      && !/^(#{1,3})\s+/.test(lines[cursor])
      && !/^>\s?/.test(lines[cursor])
      && !/^\s*[-*]\s+/.test(lines[cursor])
    ) {
      paragraph.push(lines[cursor].trim());
      cursor += 1;
    }
    blocks.push(<p key={key}>{inlineNodes(paragraph.join(' '), `p-${key}`)}</p>);
    key += 1;
  }

  return <div className="reading-md">{blocks}</div>;
}
