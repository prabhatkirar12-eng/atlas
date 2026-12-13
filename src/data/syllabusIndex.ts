import { SyllabusSubject, Chapter } from '../types/geography';
import { PHYSICAL_CHAPTERS } from './physicalSyllabus';
import { INDIAN_CHAPTERS } from './indianSyllabus';
import { WORLD_CHAPTERS } from './worldSyllabus';

export const SYLLABUS_SUBJECTS: SyllabusSubject[] = [
  {
    id: 'indian',
    titleHi: 'भारत का भूगोल',
    subtitleHi: 'Indian Geography',
    descriptionHi:
      'हिमालय, नदियाँ, मानसून, मृदा, राष्ट्रीय उद्यान, कृषि, खनिज, परिवहन, जनगणना और भारतीय भौतिक विभाजन का संपूर्ण 25-अध्यायी अध्ययन।',
    accentColor: '#8B4D57',
    chapters: INDIAN_CHAPTERS,
  },
  {
    id: 'physical',
    titleHi: 'भौतिक भूगोल',
    subtitleHi: 'Physical Geography',
    descriptionHi:
      'सौरमंडल, पृथ्वी की आंतरिक संरचना, प्लेट विवर्तनिकी, भूकंप, ज्वालामुखी, भू-आकृतियाँ, महासागर, वायुमंडल और जलवायु विज्ञान के 22 अध्याय।',
    accentColor: '#2F6865',
    chapters: PHYSICAL_CHAPTERS,
  },
  {
    id: 'world',
    titleHi: 'विश्व का भूगोल',
    subtitleHi: 'World Geography',
    descriptionHi:
      'महाद्वीप, महासागर, देश-राजधानियाँ, अंतर्राष्ट्रीय सीमाएँ, पर्वत, नदियाँ, मरुस्थल, घास के मैदान, जलसंधियाँ एवं खनिज क्षेत्रों के 16 अध्याय।',
    accentColor: '#9A6430',
    chapters: WORLD_CHAPTERS,
  },
];

export const ALL_CHAPTERS: Chapter[] = [
  ...INDIAN_CHAPTERS,
  ...PHYSICAL_CHAPTERS,
  ...WORLD_CHAPTERS,
];

export function getChapterById(id: string): Chapter | undefined {
  return ALL_CHAPTERS.find((c) => c.id === id);
}
