import type { FontOption } from '../types';

// Using Google Fonts GitHub repository for TTF files that opentype.js can parse
const GOOGLE_FONTS_BASE = 'https://raw.githubusercontent.com/google/fonts/main';

export const SERIF_FONTS: FontOption[] = [
  {
    name: 'Playfair Display',
    displayName: 'Playfair Display',
    category: 'serif',
    url: `${GOOGLE_FONTS_BASE}/ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf`,
  },
  {
    name: 'Libre Baskerville',
    displayName: 'Libre Baskerville',
    category: 'serif',
    url: `${GOOGLE_FONTS_BASE}/ofl/librebaskerville/LibreBaskerville-Regular.ttf`,
  },
  {
    name: 'EB Garamond',
    displayName: 'EB Garamond',
    category: 'serif',
    url: `${GOOGLE_FONTS_BASE}/ofl/ebgaramond/EBGaramond%5Bwght%5D.ttf`,
  },
];

export const SCRIPT_FONTS: FontOption[] = [
  {
    name: 'Great Vibes',
    displayName: 'Great Vibes',
    category: 'script',
    url: `${GOOGLE_FONTS_BASE}/ofl/greatvibes/GreatVibes-Regular.ttf`,
  },
  {
    name: 'Dancing Script',
    displayName: 'Dancing Script',
    category: 'script',
    url: `${GOOGLE_FONTS_BASE}/ofl/dancingscript/DancingScript%5Bwght%5D.ttf`,
  },
  {
    name: 'Pacifico',
    displayName: 'Pacifico',
    category: 'script',
    url: `${GOOGLE_FONTS_BASE}/ofl/pacifico/Pacifico-Regular.ttf`,
  },
];

export function getFontByName(name: string): FontOption | undefined {
  return [...SERIF_FONTS, ...SCRIPT_FONTS].find((f) => f.name === name);
}
