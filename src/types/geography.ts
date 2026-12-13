export type SubjectId = 'physical' | 'indian' | 'world';

export type ViewId =
  | 'home'
  | 'syllabus'
  | 'real_atlas'
  | 'maps'
  | 'stories'
  | 'satellite'
  | 'gallery'
  | 'earth3d'
  | 'practice';

export interface Subtopic {
  id: string;
  titleHi: string;
  techTerm?: string;
  conceptHi: string;
  keyPointsHi: string[];
  examFactHi?: string;
}

export interface Topic {
  id: string;
  titleHi: string;
  summaryHi: string;
  subtopics: Subtopic[];
}

export interface Chapter {
  id: string;
  number: number;
  subjectId: SubjectId;
  titleHi: string;
  subtitleHi: string;
  overviewHi: string;
  coverageLevel: 'पूर्ण' | 'मुख्य बिंदु';
  examWeightage: 'उच्च' | 'मध्यम';
  relatedMapCollectionId?: string;
  relatedStoryId?: string;
  topics: Topic[];
  revisionFactsHi: string[];
}

export interface SyllabusSubject {
  id: SubjectId;
  titleHi: string;
  subtitleHi: string;
  descriptionHi: string;
  accentColor: string;
  chapters: Chapter[];
}

export type MapCollectionId =
  | 'india-political'
  | 'india-physical'
  | 'india-rivers'
  | 'india-mountains'
  | 'india-climate'
  | 'india-soils'
  | 'india-agriculture'
  | 'india-minerals'
  | 'india-parks'
  | 'world-political'
  | 'world-physical'
  | 'ocean-currents'
  | 'historical-maps'
  | 'geological-maps';

export interface MapCollection {
  id: MapCollectionId;
  number: number;
  titleHi: string;
  scope: 'india' | 'world';
  descriptionHi: string;
  defaultLayers: MapLayerId[];
  sourceName: string;
  licenseHi: string;
  wikimediaPlateTitle?: string;
}

export type MapLayerId =
  | 'borders'
  | 'graticule'
  | 'rivers'
  | 'mountains'
  | 'tectonics'
  | 'currents'
  | 'monsoon'
  | 'locations'
  | 'labels';

export type LocationCategory =
  | 'state_capital'
  | 'peak_pass'
  | 'river_dam'
  | 'park_biosphere'
  | 'mineral_industry'
  | 'port_strait'
  | 'desert_grassland'
  | 'country_capital'
  | 'ocean_trench';

export interface AtlasLocation {
  id: string;
  nameHi: string;
  techName?: string;
  scope: 'india' | 'world';
  category: LocationCategory;
  collectionIds: MapCollectionId[];
  lon: number;
  lat: number;
  regionHi: string;
  elevationOrMetric?: string;
  explanationHi: string;
  examPointsHi: string[];
  chapterId: string;
  sourceAttribution: string;
}

export interface GeoPolylineFeature {
  id: string;
  nameHi: string;
  type: 'river' | 'mountain' | 'tectonic' | 'current_warm' | 'current_cold' | 'monsoon';
  scope: 'india' | 'world';
  coordinates: [number, number][];
  descriptionHi: string;
  metricHi?: string;
}

export interface StoryStep {
  stepNumber: number;
  titleHi: string;
  explanationHi: string;
  keyFactHi: string;
  imageUrl: string;
  imageCaptionHi: string;
  imageAttribution: string;
  visualFocusCoord?: [number, number];
}

export interface VisualStory {
  id: string;
  titleHi: string;
  subtitleHi: string;
  subjectId: SubjectId;
  chapterId: string;
  introHi: string;
  coverImage: string;
  steps: StoryStep[];
  examHighlightsHi: string[];
  relatedQuestionIds: string[];
}

export type GalleryCategory =
  | 'पर्वत'
  | 'नदियाँ'
  | 'झीलें'
  | 'जलप्रपात'
  | 'मरुस्थल'
  | 'वन'
  | 'घास के मैदान'
  | 'ज्वालामुखी'
  | 'हिमनद'
  | 'महासागर'
  | 'द्वीप'
  | 'पठार'
  | 'घाटियाँ'
  | 'बाँध'
  | 'राष्ट्रीय उद्यान'
  | 'कृषि'
  | 'खनिज'
  | 'उद्योग'
  | 'भूवैज्ञानिक संरचनाएँ';

export interface GalleryItem {
  id: string;
  titleHi: string;
  category: GalleryCategory;
  locationHi: string;
  coords: [number, number];
  shortDescHi: string;
  detailedDescHi: string;
  chapterId: string;
  examFactsHi: string[];
  fallbackImage: string;
  wikimediaFileTitle?: string;
  sourceLabel: string;
  licenseLabel: string;
}

export interface SatelliteScene {
  id: string;
  titleHi: string;
  locationHi: string;
  coords: [number, number];
  sensorHi: string;
  captureDateHi: string;
  explanationHi: string;
  geographicalSignificanceHi: string;
  chapterId: string;
  imageUrl: string;
  wikimediaFileTitle?: string;
  sourceAttribution: string;
}

export type QuestionVerificationType = 'verified_pyq' | 'practice_mcq';

export interface ExamQuestion {
  id: string;
  subjectId: SubjectId;
  chapterId: string;
  questionHi: string;
  optionsHi: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationHi: string;
  verificationType: QuestionVerificationType;
  examTagHi: string; // e.g., "SSC CGL Tier-1 · 2019" or "अभ्यास प्रश्न · NCERT आधारित"
  difficulty: 'सरल' | 'मध्यम' | 'कठिन';
}

export interface FlashcardItem {
  id: string;
  subjectId: SubjectId;
  chapterId: string;
  frontHi: string;
  backHi: string;
  hintHi: string;
}

export type RealAtlasDomain = 'india' | 'world' | 'physical' | 'human';

export interface RealAtlasItem {
  id: string;
  fileTitle: string;
  techTitle: string;
  titleHi: string;
  descriptionHi: string;
  regionHi: string;
  domain: RealAtlasDomain;
  categoryHi: string;
  chapterId: string;
  sscRelevant: boolean;
  width: number;
  height: number;
  mime: string;
  thumbUrl: string;
  originalUrl: string;
  sourceUrl: string;
  sourceName: string;
  author: string;
  license: string;
}

export interface UserProgress {
  bookmarks: {
    chapters: string[];
    locations: string[];
    gallery: string[];
    stories: string[];
    realAtlas: string[];
  };
  completedChapters: string[];
  wrongQuestionIds: string[];
  answeredCorrectIds: string[];
  quizHistory: {
    dateIso: string;
    mode: string;
    score: number;
    total: number;
  }[];
  recentlyExplored: {
    id: string;
    type: 'chapter' | 'map' | 'story' | 'gallery' | 'satellite' | 'real_atlas';
    titleHi: string;
    subtitleHi: string;
    timestamp: number;
  }[];
}
