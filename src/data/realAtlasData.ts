import rawManifest from './realAtlasManifest.json';
import { RealAtlasDomain, RealAtlasItem } from '../types/geography';

export const REAL_ATLAS_ITEMS: RealAtlasItem[] = rawManifest as RealAtlasItem[];

export const REAL_ATLAS_DOMAIN_META: {
  id: RealAtlasDomain;
  titleHi: string;
  subtitleHi: string;
  accentClass: string;
}[] = [
  {
    id: 'india',
    titleHi: 'भारत का भूगोल एटलस',
    subtitleHi: 'राजनीतिक, भौतिक, नदियाँ, मानसून, भूविज्ञान, रेलवे व राष्ट्रीय उद्यान',
    accentClass: 'text-[#9E5964] dark:text-[#D9929D]',
  },
  {
    id: 'world',
    titleHi: 'विश्व भूगोल एटलस',
    subtitleHi: 'महाद्वीप, देश, महासागर, जलधाराएँ, मरुस्थल व कोपेन जलवायु मानचित्र',
    accentClass: 'text-[#54806F] dark:text-[#7FB39D]',
  },
  {
    id: 'physical',
    titleHi: 'भौतिक एवं उपग्रह भूगोल',
    subtitleHi: 'पृथ्वी की आंतरिक परतें, प्लेट विवर्तनिकी, ज्वालामुखी, चक्रवात व हिमनद',
    accentClass: 'text-[#75659B] dark:text-[#B5A6DF]',
  },
  {
    id: 'human',
    titleHi: 'मानव एवं आर्थिक भूगोल',
    subtitleHi: 'जनसंख्या घनत्व, कृषि भूमि, व्यापार मार्ग, नहरें, ऊर्जा व नगरीकरण',
    accentClass: 'text-[#9C6B3B] dark:text-[#DCA46C]',
  },
];

export interface AtlasCategorySummary {
  categoryHi: string;
  domain: RealAtlasDomain;
  count: number;
  coverItem: RealAtlasItem;
}

export const REAL_ATLAS_COLLECTIONS: AtlasCategorySummary[] = (() => {
  const map = new Map<string, AtlasCategorySummary>();
  for (const item of REAL_ATLAS_ITEMS) {
    const key = `${item.domain}::${item.categoryHi}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, {
        categoryHi: item.categoryHi,
        domain: item.domain,
        count: 1,
        coverItem: item,
      });
    }
  }
  return Array.from(map.values());
})();

export function getRelatedAtlasItems(target: RealAtlasItem, limit = 6): RealAtlasItem[] {
  const sameCategory = REAL_ATLAS_ITEMS.filter(
    (x) => x.id !== target.id && x.categoryHi === target.categoryHi
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
  const sameDomain = REAL_ATLAS_ITEMS.filter(
    (x) => x.id !== target.id && x.domain === target.domain && x.categoryHi !== target.categoryHi
  );
  return [...sameCategory, ...sameDomain].slice(0, limit);
}
