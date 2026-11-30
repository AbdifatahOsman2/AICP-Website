import { ReadingPalette, sanitizePalette } from './readingPalette';

// The three homepage readings. They are not announcements.

export const READING_IDS = ['blessed-hour', 'helping-those-in-need', 'join-us-for-salah'] as const;
export type ReadingId = (typeof READING_IDS)[number];

export type ReadingTheme = 'night' | 'green' | 'gold';

export interface ReadingCard {
  icon: string;
  title: string;
  text: string;
}

export type ReadingBlock =
  | { type: 'text'; heading: string; body: string }
  | { type: 'quran'; arabic: string; translation: string; reference: string }
  | { type: 'hadith'; text: string; reference: string }
  | { type: 'cards'; items: ReadingCard[] }
  | { type: 'list'; items: string[] }
  | { type: 'cta'; title: string; text: string; button: string; href: string };

export interface Reading {
  id: ReadingId;
  theme: ReadingTheme;
  title: string;
  dateLabel: string;
  description: string;
  imageUrl: string;
  icon: string;
  href: string;
  tag: string;
  subtitle: string;
  blocks: ReadingBlock[];
  /** Large photo on the reading page. Empty keeps the homepage card photo. */
  heroImageUrl?: string;
  /** Colors taken from the page photo. Empty keeps the page's original theme. */
  palette?: ReadingPalette | null;
  /** blocks shows the written sections. file replaces those sections with uploaded text. */
  bodyMode?: 'blocks' | 'file';
  bodyText?: string;
  bodyFileName?: string;
}

const READING_HREFS = new Set(READING_IDS.map(id => `/${id}`));

export function isReadingAnnouncement(item: { id?: string; href?: string }): boolean {
  if (item.id && (READING_IDS as readonly string[]).includes(item.id)) return true;
  const href = (item.href || '').trim();
  return READING_HREFS.has(href);
}

function textBlock(heading: string, paragraphs: string[]): ReadingBlock {
  return { type: 'text', heading, body: paragraphs.join('\n\n') };
}

export const FALLBACK_READINGS: Reading[] = [
  {
    id: 'blessed-hour',
    theme: 'night',
    title: 'The Blessed Hour of the Night',
    dateLabel: 'Every Night',
    description: 'There is an hour of the night which, no Muslim person encounters it and asks for a good thing, but Allah grants it.',
    imageUrl: '/TheBlessedHourOfTheNight.webp',
    icon: 'fas fa-moon',
    href: '/blessed-hour',
    tag: 'Night Prayer',
    subtitle: 'When the heavens open and every sincere heart is answered',
    blocks: [
      textBlock('', [
        'Every night, in the stillness before dawn, Allah — Most High, Most Merciful — draws near to His creation in a way that befits His Majesty. He calls out to those who are awake, who remember Him, who turn to Him with broken hearts and sincere words. This is not a metaphor. This is a promise from the One who does not break promises.',
        'The last third of the night is among the most sacred times in Islam — a window of divine mercy, forgiveness, and answered prayers that comes to us every single night without exception. Yet most of us sleep through it, unaware of what is being offered.',
      ]),
      {
        type: 'quran',
        arabic: 'وَمِنَ ٱلَّيْلِ فَتَهَجَّدْ بِهِۦ نَافِلَةً لَّكَ عَسَىٰٓ أَن يَبْعَثَكَ رَبُّكَ مَقَامًا مَّحْمُودًا',
        translation: '"And from the night, pray with it as additional worship for you; perhaps your Lord will resurrect you to a praised station."',
        reference: 'Surah Al-Isra — 17:79',
      },
      textBlock('Allah Descends in the Last Third of the Night', [
        'The Prophet Muhammad ﷺ informed us of something magnificent — that Allah the Almighty descends to the lowest heaven in the last third of every night. This is one of the most moving descriptions in all of hadith literature, and it should shake us from our sleep.',
      ]),
      {
        type: 'hadith',
        text: "Our Lord, the Blessed and the Exalted, descends every night to the lowest heaven when the last third of the night remains, and says: 'Who calls upon Me, that I may answer him? Who asks of Me, that I may give to him? Who seeks My forgiveness, that I may forgive him?'",
        reference: 'Sahih al-Bukhari 1145 | Sahih Muslim 758',
      },
      textBlock('', [
        'Allah does not just wait for us to come to Him — He comes close to us. He calls out to us. He asks: who needs Me tonight? He is looking for those who will rise from their warm beds and stand before Him in the dark. This is not a small thing. This is the Lord of all creation personally inviting you.',
        'No translator can fully capture what it means that the Creator of the heavens and the earth — the One who sustains every atom in existence — descends and asks: Who will ask Me so that I may give?',
      ]),
      {
        type: 'quran',
        arabic: 'وَبِٱلْأَسْحَارِ هُمْ يَسْتَغْفِرُونَ',
        translation: '"And in the hours before dawn, they would ask forgiveness."',
        reference: 'Surah Adh-Dhariyat — 51:18',
      },
      textBlock('Every Dua Is Answered', [
        'Many of us carry duas in our hearts for years — for healing, for provision, for guidance, for loved ones in hardship. We make these duas and sometimes wonder if they are heard. The answer is absolute: yes, every sincere dua reaches Allah. But the last third of the night is when He makes a special proclamation of answering.',
        'This is the time to ask for the impossible. The job you need. The marriage that has been delayed. The child who has strayed. The illness that doctors cannot cure. The peace that no therapy can provide. Ask Allah in those hours — with tears, with humility, with certainty that He hears.',
      ]),
      {
        type: 'hadith',
        text: 'The closest that a servant is to his Lord is during the last part of the night, so if you are able to be among those who remember Allah at that time, then do so.',
        reference: 'Sunan at-Tirmidhi 3579 | Authenticated by al-Albani',
      },
      textBlock('', [
        'Closeness to Allah — this is what the soul craves above all else. Not money, not status, not comfort. The soul was made for its Creator, and the last third of the night is where that closeness is found. The Prophet ﷺ did not say this is one option among many. He said if you are able, do not miss it.',
      ]),
      {
        type: 'quran',
        arabic: 'أَمَّنْ هُوَ قَٰنِتٌ ءَانَآءَ ٱلَّيْلِ سَاجِدًا وَقَآئِمًا يَحْذَرُ ٱلْـَٔاخِرَةَ وَيَرْجُوا۟ رَحْمَةَ رَبِّهِۦ',
        translation: '"Is one who is devoutly obedient during periods of the night, prostrating and standing in prayer, fearing the Hereafter and hoping for the mercy of his Lord, [like one who does not]?"',
        reference: 'Surah Az-Zumar — 39:9',
      },
      textBlock('How to Begin — Tonight', [
        'You do not need to be a scholar. You do not need to pray a hundred rak\'ahs. Begin with two. Set your alarm 30 minutes before Fajr. Make wudu. Pray two rak\'ahs of Tahajjud. Then sit in silence and speak to Allah — in whatever language your heart knows. Tell Him everything. He already knows, but He wants to hear it from you.',
        'Allah described the people of Jannah before they entered it: they used to sleep only a little of the night, and in the hours before dawn, they asked for His forgiveness. They were consistent. Not perfect — consistent.',
        'Start with one night this week. Then two. Then make it a habit that you guard more than any other. Because when the doors of the night open, the most merciful of all the merciful is waiting — and He is waiting for you.',
      ]),
      {
        type: 'quran',
        arabic: 'وَقُل رَّبِّ ٱغْفِرْ وَٱرْحَمْ وَأَنتَ خَيْرُ ٱلرَّٰحِمِينَ',
        translation: '"And say: My Lord, forgive and have mercy, and You are the best of the merciful."',
        reference: "Surah Al-Mu'minun — 23:118",
      },
      {
        type: 'cta',
        title: 'Join Us for Qiyam Al-Layl',
        text: "Al Rahma Islamic Center hosts night prayers and special programs throughout the year. Join our community in seeking Allah's mercy together.",
        button: 'View Prayer Times',
        href: '/prayer-times',
      },
    ],
  },
  {
    id: 'helping-those-in-need',
    theme: 'green',
    title: 'Helping Those in Need',
    dateLabel: 'Ongoing',
    description: 'If Allah blessed us with money, good health or knowledge, we should share with those who are less fortunate.',
    imageUrl: '/HelpThoseInNeed.webp',
    icon: 'fas fa-hand-holding-heart',
    href: '/helping-those-in-need',
    tag: 'Community',
    subtitle: 'The blessings of giving — in wealth, in time, and in spirit',
    blocks: [
      textBlock('', [
        'Allah blessed you — perhaps with money, perhaps with health, perhaps with a kind heart, perhaps with knowledge. And with every blessing comes a question that Islam answers clearly: what will you do with it?',
        'Giving is not charity in Islam. It is a pillar of character. It is a sign of gratitude. It is a protection against the love of this world consuming our hearts. And it is one of the most direct paths to the mercy of Allah Most High.',
      ]),
      {
        type: 'quran',
        arabic: 'لَن تَنَالُوا۟ ٱلْبِرَّ حَتَّىٰ تُنفِقُوا۟ مِمَّا تُحِبُّونَ ۚ وَمَا تُنفِقُوا۟ مِن شَىْءٍ فَإِنَّ ٱللَّهَ بِهِۦ عَلِيمٌ',
        translation: '"Never will you attain the good until you spend from that which you love. And whatever you spend — indeed, Allah is Knowing of it."',
        reference: 'Surah Aal-Imran — 3:92',
      },
      textBlock("Islam's Vision of Generosity", [
        'Islam does not just encourage giving — it makes it one of the defining traits of a believer. The Quran pairs salah (prayer) with zakat (giving) more than any other two acts of worship, showing us that connecting with Allah and connecting with people are inseparable.',
        'In the time of the Prophet ﷺ, the companions competed in giving. They gave their best dates, their finest garments, their properties. They understood that what they gave, they truly kept — because it was recorded with Allah. What they held back, they truly lost — because the world was always temporary.',
      ]),
      {
        type: 'cards',
        items: [
          { icon: '💰', title: 'Give Wealth', text: 'Zakat, Sadaqah, supporting the masjid and those in hardship' },
          { icon: '⏰', title: 'Give Time', text: 'Volunteer in your community, visit the sick, help the elderly' },
          { icon: '📚', title: 'Give Knowledge', text: 'Teach what you know, mentor the youth, share beneficial reminders' },
        ],
      },
      {
        type: 'quran',
        arabic: 'مَّثَلُ ٱلَّذِينَ يُنفِقُونَ أَمْوَٰلَهُمْ فِى سَبِيلِ ٱللَّهِ كَمَثَلِ حَبَّةٍ أَنۢبَتَتْ سَبْعَ سَنَابِلَ فِى كُلِّ سُنۢبُلَةٍ مِّا۟ئَةُ حَبَّةٍ',
        translation: '"The example of those who spend their wealth in the way of Allah is like a seed that sprouts seven ears, in each ear is one hundred grains."',
        reference: 'Surah Al-Baqarah — 2:261',
      },
      textBlock('The Best of People', [
        'The Prophet Muhammad ﷺ defined excellence not by lineage, not by wealth, not by position — but by benefit to others.',
      ]),
      {
        type: 'hadith',
        text: 'The best of people are those who are most beneficial to people.',
        reference: "Al-Mu'jam Al-Awsat by al-Tabarani | Classified as Hasan by al-Albani",
      },
      textBlock('', [
        'This hadith is a compass. Whenever you wonder what to do with your energy, your skills, your resources — return to this. The best version of you is the one who helps the most people. A smile. A meal. A ride to the masjid. A hand extended to someone falling. These are not small acts. In the scale of Allah, they may outweigh years of private worship.',
      ]),
      {
        type: 'quran',
        arabic: 'وَمَا تُنفِقُوا۟ مِنْ خَيْرٍ فَلِأَنفُسِكُمْ ۚ وَمَا تُنفِقُونَ إِلَّا ٱبْتِغَآءَ وَجْهِ ٱللَّهِ',
        translation: '"And whatever good you spend is for yourselves, and you do not spend except seeking the face of Allah."',
        reference: 'Surah Al-Baqarah — 2:272',
      },
      textBlock('Giving Does Not Decrease Your Wealth', [
        'One of the most counterintuitive truths of our deen: sadaqah does not make you poorer. The Prophet ﷺ was explicit and repeated it in multiple ahadith. Giving opens rizq. It brings barakah into what remains. The hand that gives is always fuller than the one that holds back.',
      ]),
      {
        type: 'hadith',
        text: 'Charity does not decrease wealth. No one forgives another, but Allah increases his honor. And no one humbles himself for the sake of Allah, but Allah raises his status.',
        reference: 'Sahih Muslim 2588',
      },
      textBlock('', [
        'This is not a promise from a human. This is a promise from Allah — the One who owns everything, who can give what He wills without any of it diminishing Him. Trust His promise. Give generously. Give regularly. Give even when it feels like you cannot afford to — because that is the very moment giving becomes most powerful.',
      ]),
      {
        type: 'cta',
        title: 'Serve With Al Rahma',
        text: 'Our community has ongoing volunteer opportunities — from food drives and school programs to masjid maintenance and youth mentorship. Every pair of hands counts. Join us and be among the best of people.',
        button: 'Volunteer With Us',
        href: '/volunteer',
      },
    ],
  },
  {
    id: 'join-us-for-salah',
    theme: 'gold',
    title: 'Join Us for Salah',
    dateLabel: '5 Times Daily',
    description: 'Come pray with us at Al-Rahma. Our doors are open for all five daily prayers.',
    imageUrl: '/JoinUsForSalah.webp',
    icon: 'fas fa-mosque',
    href: '/join-us-for-salah',
    tag: 'Daily Prayers',
    subtitle: 'Five times a day, the call goes out — and the brothers of Al Rahma answer',
    blocks: [
      textBlock('', [
        'Five times every day, from before sunrise to deep into the night, the call to prayer echoes across Phoenix. The adhan does not ask how busy you are. It does not check your schedule or your mood. It calls — and the question is always the same: will you answer?',
        'Salah is the pillar that holds the entire deen upright. The Prophet ﷺ said that the covenant between a man and his Lord is salah — and whoever abandons it has broken the covenant. But more than obligation, salah is a gift: five moments each day when the world stops and you stand before the One who created it all.',
      ]),
      {
        type: 'quran',
        arabic: 'إِنَّ ٱلصَّلَوٰةَ كَانَتْ عَلَى ٱلْمُؤْمِنِينَ كِتَٰبًا مَّوْقُوتًا',
        translation: '"Indeed, prayer has been decreed upon the believers at specified times."',
        reference: 'Surah An-Nisa — 4:103',
      },
      textBlock('The Five Daily Prayers', [
        'Each of the five prayers has its own character, its own time, its own place in the day. Together they form a rhythm that anchors the believer to his Lord from the moment he wakes until he sleeps.',
      ]),
      {
        type: 'cards',
        items: [
          { icon: '🌅', title: 'Fajr', text: 'Before sunrise — begin each day with Allah' },
          { icon: '☀️', title: 'Dhuhr', text: 'Midday — a pause at the peak of the day' },
          { icon: '🌤️', title: 'Asr', text: 'Afternoon — the guarded prayer' },
          { icon: '🌇', title: 'Maghrib', text: 'After sunset — gratitude for the day' },
          { icon: '🌙', title: 'Isha', text: 'Night — the closing covenant' },
        ],
      },
      textBlock('', [
        'Allah did not make the prayers random or burdensome. They are perfectly spaced through the day — a design that keeps the remembrance of Allah woven into every chapter of your waking hours. From the quiet dark of Fajr to the stillness of Isha, every prayer is a door back to Him.',
      ]),
      {
        type: 'quran',
        arabic: 'حَٰفِظُوا۟ عَلَى ٱلصَّلَوَٰتِ وَٱلصَّلَوٰةِ ٱلْوُسْطَىٰ وَقُومُوا۟ لِلَّهِ قَٰنِتِينَ',
        translation: '"Maintain with care the prayers and the middle prayer, and stand before Allah devoutly obedient."',
        reference: 'Surah Al-Baqarah — 2:238',
      },
      textBlock('The Power of Praying in Congregation', [
        'The reward for praying in congregation is not slightly better than praying alone. The Prophet ﷺ told us it is 27 times greater. Twenty-seven times. This is not a small multiplication — it is an extraordinary gift that Allah placed in the simple act of walking to the masjid and standing shoulder to shoulder with your brothers.',
      ]),
      {
        type: 'hadith',
        text: 'The prayer in congregation is twenty-seven times better than the prayer performed alone.',
        reference: 'Sahih al-Bukhari 645 | Sahih Muslim 650',
      },
      textBlock('', [
        'But jama\'ah is more than reward multiplication. It is community. It is brotherhood. It is standing in straight rows — equalizing the king and the pauper, the scholar and the student — all bowing to the same Lord. The masjid is not just a place of worship; it is a place where Muslim men become brothers.',
      ]),
      {
        type: 'quran',
        arabic: 'إِنَّمَا يَعْمُرُ مَسَٰجِدَ ٱللَّهِ مَنْ ءَامَنَ بِٱللَّهِ وَٱلْيَوْمِ ٱلْـَٔاخِرِ وَأَقَامَ ٱلصَّلَوٰةَ',
        translation: '"The mosques of Allah are only to be maintained by those who believe in Allah and the Last Day, and establish prayer."',
        reference: 'Surah At-Tawbah — 9:18',
      },
      textBlock('Why Come to Al Rahma?', [
        'Al Rahma Islamic Center is your masjid. Our doors open for every prayer, every day. Whether you are a regular or you have not stepped into a masjid in years — you are welcome here. No judgment. No questions. Just the adhān, the rows, and the mercy of Allah waiting for you.',
      ]),
      {
        type: 'list',
        items: [
          'All five daily prayers held with congregation',
          "Jumu'ah Khutbah every Friday — check times on our prayer page",
          'A welcoming brotherhood of men from all backgrounds',
          'Located at 2916 E McDowell Rd, Phoenix AZ 85008',
          'Tarawih prayers during Ramadan and special night programs',
        ],
      },
      {
        type: 'hadith',
        text: 'The first thing that the servant will be held accountable for on the Day of Resurrection will be the prayer. If it is sound, then the rest of his deeds will be sound. And if it is corrupted, then the rest of his deeds will be corrupted.',
        reference: 'Sunan at-Tirmidhi 413 | Al-Mundhiri: Sahih',
      },
      {
        type: 'cta',
        title: 'Come Pray With Us Today',
        text: "View today's prayer times for Al Rahma Islamic Center — accurate, real-time times for Phoenix, AZ. Don't miss Fajr. Don't miss Juma'ah. Don't miss the opportunity to stand before your Lord with your brothers.",
        button: 'View Prayer Times',
        href: '/prayer-times',
      },
    ],
  },
];

function clip(value: unknown, fallback: string, max = 4000): string {
  if (typeof value !== 'string') return fallback;
  const text = value.trim().slice(0, max);
  return text || fallback;
}

function mergeBlock(base: ReadingBlock, raw: unknown): ReadingBlock {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const src = raw as Record<string, unknown>;
  if (src.type !== base.type) return base;

  if (base.type === 'text') {
    return { type: 'text', heading: clip(src.heading, base.heading, 180), body: clip(src.body, base.body, 8000) };
  }
  if (base.type === 'quran') {
    return {
      type: 'quran',
      arabic: clip(src.arabic, base.arabic, 2000),
      translation: clip(src.translation, base.translation, 2000),
      reference: clip(src.reference, base.reference, 180),
    };
  }
  if (base.type === 'hadith') {
    return {
      type: 'hadith',
      text: clip(src.text, base.text, 4000),
      reference: clip(src.reference, base.reference, 240),
    };
  }
  if (base.type === 'cards') {
    const incoming = Array.isArray(src.items) ? src.items : [];
    return {
      type: 'cards',
      items: base.items.map((card, index) => {
        const next = incoming[index];
        if (!next || typeof next !== 'object') return card;
        const row = next as Record<string, unknown>;
        return {
          icon: clip(row.icon, card.icon, 8),
          title: clip(row.title, card.title, 80),
          text: clip(row.text, card.text, 240),
        };
      }),
    };
  }
  if (base.type === 'list') {
    const incoming = Array.isArray(src.items) ? src.items : [];
    return {
      type: 'list',
      items: base.items.map((item, index) => clip(incoming[index], item, 240)),
    };
  }
  return {
    type: 'cta',
    title: clip(src.title, base.title, 140),
    text: clip(src.text, base.text, 800),
    button: clip(src.button, base.button, 60),
    href: clip(src.href, base.href, 200),
  };
}

export function mergeReadings(raw: unknown): Reading[] {
  const incoming = Array.isArray(raw) ? raw : [];
  return FALLBACK_READINGS.map(base => {
    const found = incoming.find(item => item && typeof item === 'object' && (item as { id?: string }).id === base.id);
    const src = (found && typeof found === 'object' ? found : {}) as Record<string, unknown>;
    const blocks = Array.isArray(src.blocks) ? src.blocks : [];
    return {
      ...base,
      title: clip(src.title, base.title, 140),
      dateLabel: clip(src.dateLabel, base.dateLabel, 60),
      description: clip(src.description, base.description, 500),
      imageUrl: clip(src.imageUrl, base.imageUrl, 1000),
      icon: clip(src.icon, base.icon, 60),
      tag: clip(src.tag, base.tag, 40),
      subtitle: clip(src.subtitle, base.subtitle, 240),
      blocks: base.blocks.map((block, index) => mergeBlock(block, blocks[index])),
      heroImageUrl: typeof src.heroImageUrl === 'string' ? src.heroImageUrl.trim().slice(0, 1000) : '',
      palette: sanitizePalette(src.palette),
      bodyText: typeof src.bodyText === 'string' ? src.bodyText.slice(0, 100_000) : '',
      bodyFileName: typeof src.bodyFileName === 'string' ? src.bodyFileName.slice(0, 180) : '',
      bodyMode: src.bodyMode === 'file' && typeof src.bodyText === 'string' && src.bodyText.trim()
        ? 'file'
        : 'blocks',
    };
  });
}

export function readingUsesFile(reading: Reading): boolean {
  return reading.bodyMode === 'file' && Boolean((reading.bodyText || '').trim());
}

export function readingPageImage(reading: Reading): string {
  const pageImage = (reading.heroImageUrl || '').trim();
  return pageImage || reading.imageUrl;
}

export function readingById(readings: Reading[], id: string): Reading {
  return readings.find(item => item.id === id) ?? FALLBACK_READINGS[0];
}
