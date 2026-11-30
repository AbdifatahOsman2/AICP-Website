export interface ReadingPalette {
  background: string;
  text: string;
  heading: string;
  muted: string;
  accent: string;
  soft: string;
}

const HEX = /^#[0-9a-f]{6}$/i;
const SOFT = /^rgba\(\d{1,3}, \d{1,3}, \d{1,3}, 0\.\d{2}\)$/;

export function sanitizePalette(raw: unknown): ReadingPalette | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const hex = (key: string) => {
    const value = src[key];
    return typeof value === 'string' && HEX.test(value) ? value.toLowerCase() : '';
  };
  const background = hex('background');
  const text = hex('text');
  const heading = hex('heading');
  const muted = hex('muted');
  const accent = hex('accent');
  const soft = typeof src.soft === 'string' && SOFT.test(src.soft) ? src.soft : '';
  if (!background || !text || !heading || !muted || !accent || !soft) return null;
  return { background, text, heading, muted, accent, soft };
}

type Rgb = [number, number, number];

function channel(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function hex(rgb: Rgb) {
  return `#${rgb.map(channel).map(n => n.toString(16).padStart(2, '0')).join('')}`;
}

function mix(a: Rgb, b: Rgb, amount: number): Rgb {
  return [
    a[0] + (b[0] - a[0]) * amount,
    a[1] + (b[1] - a[1]) * amount,
    a[2] + (b[2] - a[2]) * amount,
  ];
}

function luminance(rgb: Rgb) {
  return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
}

/** Build a dark page and light text from the colors in a photo. */
export function paletteFromPixels(data: Uint8ClampedArray): ReadingPalette {
  const buckets = new Map<string, { rgb: Rgb; count: number; score: number }>();
  for (let i = 0; i < data.length; i += 16) {
    const rgb: Rgb = [data[i], data[i + 1], data[i + 2]];
    const alpha = data[i + 3];
    if (alpha < 200) continue;
    const max = Math.max(...rgb);
    const min = Math.min(...rgb);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lum = luminance(rgb);
    if (lum < 0.06 || lum > 0.94) continue;
    const key = rgb.map(n => n >> 4).join(',');
    const current = buckets.get(key);
    const score = (0.35 + sat) * (0.45 + (1 - Math.abs(lum - 0.42)));
    if (current) {
      current.count += 1;
      current.score += score;
    } else {
      buckets.set(key, { rgb, count: 1, score });
    }
  }

  let accent: Rgb = [106, 143, 255];
  let best = 0;
  for (const bucket of buckets.values()) {
    if (bucket.score > best) {
      best = bucket.score;
      accent = bucket.rgb;
    }
  }
  const gray = (accent[0] + accent[1] + accent[2]) / 3;
  accent = accent.map(n => gray + (n - gray) * 1.35) as Rgb;

  let background = mix(accent, [6, 8, 16], 0.82);
  if (luminance(background) > 0.2) background = mix(background, [4, 6, 12], 0.55);
  let text = mix(accent, [255, 255, 255], 0.78);
  if (luminance(text) < 0.78) text = mix(text, [255, 255, 255], 0.45);
  let heading = mix(accent, [255, 255, 255], 0.9);
  if (luminance(heading) < 0.86) heading = mix(heading, [255, 255, 255], 0.4);
  const muted = mix(text, background, 0.28);
  const soft = `rgba(${accent.map(channel).join(', ')}, 0.22)`;

  return {
    background: hex(background),
    text: hex(text),
    heading: hex(heading),
    muted: hex(muted),
    accent: hex(accent),
    soft,
  };
}
