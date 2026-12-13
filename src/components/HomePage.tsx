import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Compass,
  FolderOpen,
  Globe2,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Map as MapIcon,
  Moon,
  Orbit,
  Sun,
} from 'lucide-react';
import { ALL_CHAPTERS, SYLLABUS_SUBJECTS } from '../data/syllabusIndex';
import { ATLAS_LOCATIONS, MAP_COLLECTIONS } from '../data/mapAtlasData';
import {
  GALLERY_ITEMS,
  LOCAL_ASSETS,
  SATELLITE_SCENES,
  VISUAL_STORIES,
} from '../data/mediaAndStoriesData';
import { REAL_ATLAS_DOMAIN_META, REAL_ATLAS_ITEMS } from '../data/realAtlasData';
import { EXAM_QUESTIONS } from '../data/examPracticeData';
import {
  MapCollectionId,
  RealAtlasDomain,
  SubjectId,
  UserProgress,
  ViewId,
} from '../types/geography';
import { ResilientGeoImage } from './ResilientGeoImage';

interface HomePageProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  progress: UserProgress;
  onNavigate: (view: ViewId) => void;
  onOpenSubject: (subjectId: SubjectId) => void;
  onOpenChapter: (chapterId: string) => void;
  onOpenMapCollection: (collectionId: MapCollectionId) => void;
  onOpenStory: (storyId: string) => void;
  onOpenGalleryItem: (galleryId: string) => void;
  onOpenRealAtlas: (domain?: 'all' | RealAtlasDomain, itemId?: string) => void;
}

export function HomePage({
  darkMode,
  onToggleDarkMode,
  progress,
  onNavigate,
  onOpenSubject,
  onOpenChapter,
  onOpenMapCollection,
  onOpenStory,
  onOpenGalleryItem,
  onOpenRealAtlas,
}: HomePageProps) {
  const indianChapters = SYLLABUS_SUBJECTS.find((s) => s.id === 'indian')?.chapters.slice(0, 6) ?? [];
  const worldChapters = SYLLABUS_SUBJECTS.find((s) => s.id === 'world')?.chapters.slice(0, 6) ?? [];
  const physicalChapters = SYLLABUS_SUBJECTS.find((s) => s.id === 'physical')?.chapters.slice(0, 6) ?? [];

  const featuredAtlasMaps = [
    REAL_ATLAS_ITEMS.find((i) => i.domain === 'india'),
    REAL_ATLAS_ITEMS.find((i) => i.domain === 'world'),
    REAL_ATLAS_ITEMS.find((i) => i.domain === 'physical'),
    REAL_ATLAS_ITEMS.find((i) => i.domain === 'human'),
  ].filter(Boolean);

  const totalBookmarks =
    progress.bookmarks.chapters.length +
    progress.bookmarks.locations.length +
    progress.bookmarks.gallery.length +
    progress.bookmarks.stories.length +
    progress.bookmarks.realAtlas.length;

  return (
    <div className="space-y-16 pb-20">
      {/* Sub-header Glassmorphic Utility Ribbon */}
      <div className="border-b border-[var(--border-hairline)] bg-[#F0EAE0]/65 dark:bg-[#1B1C22]/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#645C58] dark:text-[#A9A29B]">
          <div className="flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('stories')}
              className="inline-flex items-center gap-1.5 hover:text-[#9E5964] dark:hover:text-[#D9929D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>दृश्य कथाएँ (6 पाठ)</span>
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('satellite')}
              className="inline-flex items-center gap-1.5 hover:text-[#9E5964] dark:hover:text-[#D9929D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Orbit className="w-3.5 h-3.5" />
              <span>उपग्रह अन्वेषक (NASA/ISRO)</span>
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-1.5 hover:text-[#9E5964] dark:hover:text-[#D9929D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>चित्र दीर्घा (19 श्रेणियाँ)</span>
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="inline-flex items-center gap-1.5 hover:text-[#9E5964] dark:hover:text-[#D9929D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>
                बुकमार्क:{' '}
                <strong className="font-mono-tabular text-[#231F20] dark:text-[#F3EFE9]">
                  {totalBookmarks}
                </strong>
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="clay-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FCF9F4] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] cursor-pointer whitespace-nowrap"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{darkMode ? 'आइवरी लाइट मोड' : 'चारकोल डार्क मोड'}</span>
          </button>
        </div>
      </div>

      {/* 1. CLAYMORPHISM + GLASSMORPHISM BENTO HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <div className="lg:col-span-7 clay-card rounded-[30px] p-7 sm:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#9E5964] dark:text-[#D9929D] tracking-wide mb-3">
                संपूर्ण हिंदी विज़ुअल भूगोल एटलस · NCERT व SSC CGL / रेलवे NTPC केंद्रित
              </p>
              <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#231F20] dark:text-[#F3EFE9] leading-[1.2] mb-5">
                वास्तविक मानचित्रों, उपग्रह दृश्यों और 3D पृथ्वी के साथ भूगोल की जीवंत यात्रा
              </h1>
              <p className="text-base sm:text-lg text-[#645C58] dark:text-[#A9A29B] leading-relaxed max-w-2xl mb-8">
                अब {REAL_ATLAS_ITEMS.length} सत्यापित वास्तविक मानचित्र व उपग्रह छवियों, Leaflet संवादात्मक मानचित्र खोजक, 63 सुव्यवस्थित हिंदी अध्यायों, 3D पृथ्वी प्रयोगशाला और सत्यापित प्रतियोगी परीक्षा PYQs के साथ।
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onOpenRealAtlas('all')}
                className="clay-btn inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#9E5964] text-white font-semibold hover:bg-[#894954] dark:bg-[#D9929D] dark:text-[#151519] cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-4 h-4" />
                <span>वास्तविक मानचित्र एटलस ({REAL_ATLAS_ITEMS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('maps')}
                className="clay-btn inline-flex items-center gap-2 px-6 py-3 rounded-2xl clay-tint-sage text-[#231F20] dark:text-[#F3EFE9] font-semibold cursor-pointer whitespace-nowrap"
              >
                <MapIcon className="w-4 h-4 text-[#54806F] dark:text-[#7FB39D]" />
                <span>Leaflet मानचित्र खोजक</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative rounded-[30px] overflow-hidden clay-card min-h-[320px] lg:min-h-[420px]">
            <ResilientGeoImage
              fallbackSrc={LOCAL_ASSETS.himalaya}
              alt="हिमालय पर्वत श्रृंखला और हिमनदी घाटी का विहंगम दृश्य"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-6">
              <div className="glass-panel rounded-2xl p-4 text-[#231F20] dark:text-[#F3EFE9]">
                <p className="text-[11px] font-mono-tabular text-[#9E5964] dark:text-[#D9929D] mb-1">
                  हिमाद्रि शिखर · 27.99° N, 86.93° E
                </p>
                <p className="font-editorial text-lg font-bold leading-snug">
                  टेथिस सागर से हिमालय के उत्थान की भूवैज्ञानिक कथा
                </p>
                <button
                  type="button"
                  onClick={() => onOpenStory('story-himalayas')}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#54806F] dark:text-[#7FB39D] hover:underline cursor-pointer"
                >
                  <span>विज़ुअल स्टोरी पढ़ें</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Atlas KPI Bento Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <button
            type="button"
            onClick={() => onOpenRealAtlas('all')}
            className="text-left clay-card clay-tint-rose rounded-[24px] p-5 hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <div className="font-mono-tabular text-2xl font-bold text-[#9E5964] dark:text-[#D9929D]">
              {REAL_ATLAS_ITEMS.length} वास्तविक छवियाँ
            </div>
            <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-1">
              Wikimedia, NASA, USGS व CIA के सत्यापित मानचित्र
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('syllabus')}
            className="text-left clay-card clay-tint-lavender rounded-[24px] p-5 hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <div className="font-mono-tabular text-2xl font-bold text-[#75659B] dark:text-[#B5A6DF]">
              {ALL_CHAPTERS.length} हिंदी अध्याय
            </div>
            <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-1">
              भारत, भौतिक व विश्व भूगोल का संपूर्ण पाठ्यक्रम
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('maps')}
            className="text-left clay-card clay-tint-sage rounded-[24px] p-5 hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <div className="font-mono-tabular text-2xl font-bold text-[#54806F] dark:text-[#7FB39D]">
              {MAP_COLLECTIONS.length} मानचित्र संग्रह
            </div>
            <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-1">
              Leaflet टाइल्स, Natural Earth व {ATLAS_LOCATIONS.length} स्थल
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="text-left clay-card rounded-[24px] p-5 hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <div className="font-mono-tabular text-2xl font-bold text-[#9C6B3B] dark:text-[#DCA46C]">
              {EXAM_QUESTIONS.length}+ PYQ व 3D
            </div>
            <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-1">
              SSC CGL, रेलवे NTPC प्रश्न व 4 WebGL 3D मॉडल
            </div>
          </button>
        </div>
      </section>

      {/* 2. DEDICATED REAL GEOGRAPHY MAP ATLAS SHOWCASE (360+ IMAGES) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-xs text-[#9E5964] dark:text-[#D9929D] font-semibold mb-1">
              प्रमुख आकर्षण · ज़ूम, पैन व मूल रिज़ॉल्यूशन व्यूअर सहित
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
              वास्तविक भूगोल मानचित्र एटलस ({REAL_ATLAS_ITEMS.length} सत्यापित मानचित्र एवं उपग्रह दृश्य)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenRealAtlas('all')}
            className="clay-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <FolderOpen className="w-4 h-4" />
            <span>पूर्ण एटलस खोलें →</span>
          </button>
        </div>

        {/* 4 Domain Bento Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {REAL_ATLAS_DOMAIN_META.map((dom) => {
            const count = REAL_ATLAS_ITEMS.filter((i) => i.domain === dom.id).length;
            const preview = featuredAtlasMaps.find((p) => p?.domain === dom.id);
            return (
              <button
                key={dom.id}
                type="button"
                onClick={() => onOpenRealAtlas(dom.id)}
                className="text-left clay-card rounded-[24px] overflow-hidden group hover:-translate-y-1 transition-transform cursor-pointer flex flex-col"
              >
                {preview && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-black/10">
                    <img
                      src={preview.thumbUrl}
                      alt={dom.titleHi}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <div className={`text-xs font-mono-tabular font-semibold ${dom.accentClass}`}>
                      {count} सत्यापित मानचित्र
                    </div>
                    <h3 className="text-base font-bold text-[#231F20] dark:text-[#F3EFE9] mt-1">
                      {dom.titleHi}
                    </h3>
                    <p className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-1 line-clamp-2 leading-relaxed">
                      {dom.subtitleHi}
                    </p>
                  </div>
                  <div className={`text-xs font-medium ${dom.accentClass} pt-2`}>
                    संग्रह देखें →
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. INDIA GEOGRAPHY (25 CHAPTERS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-xs text-[#9E5964] dark:text-[#D9929D] font-medium mb-1">
              खंड 01 · भारत का भूगोल (25 अध्याय)
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
              भारतीय भू-आकृति, नदियाँ, मानसून एवं संसाधन
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenSubject('indian')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9E5964] dark:text-[#D9929D] hover:underline cursor-pointer"
          >
            <span>सभी 25 अध्याय देखें</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {indianChapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onOpenChapter(ch.id)}
              className="text-left clay-card rounded-[24px] p-5 hover:-translate-y-0.5 transition-transform cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mb-2">
                  अध्याय <span className="font-mono-tabular">{ch.number}</span> · परीक्षा भार: {ch.examWeightage}
                </div>
                <h3 className="text-base font-bold text-[#231F20] dark:text-[#F3EFE9] leading-snug mb-2">
                  {ch.titleHi}
                </h3>
                <p className="text-sm text-[#645C58] dark:text-[#A9A29B] line-clamp-2 leading-relaxed">
                  {ch.overviewHi}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[#9E5964] dark:text-[#D9929D] font-medium">
                <span>अध्ययन करें</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. WORLD GEOGRAPHY (16 CHAPTERS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-xs text-[#9C6B3B] dark:text-[#DCA46C] font-medium mb-1">
              खंड 02 · विश्व का भूगोल (16 अध्याय)
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
              महाद्वीप, जलसंधियाँ, मरुस्थल, नदियाँ एवं खनिज पट्टियाँ
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenSubject('world')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9C6B3B] dark:text-[#DCA46C] hover:underline cursor-pointer"
          >
            <span>सभी 16 अध्याय देखें</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {worldChapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onOpenChapter(ch.id)}
              className="text-left clay-card rounded-[24px] p-5 hover:-translate-y-0.5 transition-transform cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mb-2">
                  अध्याय <span className="font-mono-tabular">{ch.number}</span> · {ch.subtitleHi}
                </div>
                <h3 className="text-base font-bold text-[#231F20] dark:text-[#F3EFE9] leading-snug mb-2">
                  {ch.titleHi}
                </h3>
                <p className="text-sm text-[#645C58] dark:text-[#A9A29B] line-clamp-2 leading-relaxed">
                  {ch.overviewHi}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[#9C6B3B] dark:text-[#DCA46C] font-medium">
                <span>विस्तार से पढ़ें</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. PHYSICAL GEOGRAPHY (22 CHAPTERS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-xs text-[#54806F] dark:text-[#7FB39D] font-medium mb-1">
              खंड 03 · भौतिक भूगोल (22 अध्याय)
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
              सौरमंडल, प्लेट विवर्तनिकी, वायुमंडल व महासागर विज्ञान
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenSubject('physical')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#54806F] dark:text-[#7FB39D] hover:underline cursor-pointer"
          >
            <span>सभी 22 अध्याय देखें</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {physicalChapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onOpenChapter(ch.id)}
              className="text-left clay-card rounded-[24px] p-5 hover:-translate-y-0.5 transition-transform cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mb-2">
                  अध्याय <span className="font-mono-tabular">{ch.number}</span> · परीक्षा भार: {ch.examWeightage}
                </div>
                <h3 className="text-base font-bold text-[#231F20] dark:text-[#F3EFE9] leading-snug mb-2">
                  {ch.titleHi}
                </h3>
                <p className="text-sm text-[#645C58] dark:text-[#A9A29B] line-clamp-2 leading-relaxed">
                  {ch.overviewHi}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[#54806F] dark:text-[#7FB39D] font-medium">
                <span>अध्ययन शुरू करें</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. LEAFLET INTERACTIVE MAP EXPLORER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="clay-card rounded-[30px] p-6 sm:p-9 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[#54806F] dark:text-[#7FB39D] font-medium mb-1">
                वास्तविक Leaflet मानचित्र टाइल्स (OpenStreetMap / OpenTopoMap / Esri / Natural Earth)
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
                14 संवादात्मक मानचित्र संग्रह एवं 48 स्थल बिंदु
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('maps')}
              className="clay-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#54806F] text-white dark:bg-[#7FB39D] dark:text-[#151519] text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4" />
              <span>Leaflet खोजक खोलें</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {MAP_COLLECTIONS.slice(0, 8).map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => onOpenMapCollection(col.id)}
                className="text-left p-4 rounded-2xl clay-inset hover:scale-[1.01] transition-transform cursor-pointer"
              >
                <div className="text-xs font-mono-tabular text-[#645C58] dark:text-[#A9A29B] mb-1">
                  मानचित्र {col.number} · {col.scope === 'india' ? 'भारत' : 'विश्व'}
                </div>
                <div className="text-sm font-bold text-[#231F20] dark:text-[#F3EFE9] leading-snug">
                  {col.titleHi}
                </div>
                <p className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-1.5 line-clamp-2">
                  {col.descriptionHi}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. SATELLITE & VISUAL STORYTELLING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="text-xs text-[#9E5964] dark:text-[#D9929D] font-medium mb-1">
                अंतरिक्ष से पृथ्वी · NASA Earth Observatory / ISRO संदर्भ
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
                उपग्रह एवं पृथ्वी अन्वेषक
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="text-sm font-medium text-[#645C58] dark:text-[#A9A29B] hover:text-[#231F20] cursor-pointer"
              >
                19-श्रेणी चित्र दीर्घा →
              </button>
              <button
                type="button"
                onClick={() => onNavigate('satellite')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9E5964] dark:text-[#D9929D] hover:underline cursor-pointer"
              >
                <span>सभी उपग्रह दृश्य</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SATELLITE_SCENES.slice(0, 3).map((sat) => (
              <button
                key={sat.id}
                type="button"
                onClick={() => onNavigate('satellite')}
                className="text-left clay-card rounded-[24px] overflow-hidden group cursor-pointer flex flex-col hover:-translate-y-1 transition-transform"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-black/10">
                  <ResilientGeoImage
                    fallbackSrc={sat.imageUrl}
                    wikimediaFileTitle={sat.wikimediaFileTitle}
                    alt={sat.titleHi}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mb-1.5">
                      {sat.sensorHi}
                    </div>
                    <h3 className="text-base font-bold text-[#231F20] dark:text-[#F3EFE9] mb-1.5">
                      {sat.titleHi}
                    </h3>
                    <p className="text-xs text-[#645C58] dark:text-[#A9A29B] line-clamp-2 leading-relaxed">
                      {sat.explanationHi}
                    </p>
                  </div>
                  <div className="mt-3 text-xs font-mono-tabular text-[#54806F] dark:text-[#7FB39D]">
                    {sat.locationHi}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Visual Storytelling */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="text-xs text-[#75659B] dark:text-[#B5A6DF] font-medium mb-1">
                क्रमबद्ध दृश्य पाठ · चित्र, मानचित्र व परीक्षा तथ्य
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
                विज़ुअल स्टोरीटेलिंग (भौगोलिक प्रक्रियाएँ)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('stories')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#75659B] dark:text-[#B5A6DF] hover:underline cursor-pointer"
            >
              <span>सभी 6 विज़ुअल पाठ देखें</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {VISUAL_STORIES.slice(0, 3).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onOpenStory(st.id)}
                className="text-left clay-card rounded-[24px] overflow-hidden group cursor-pointer flex flex-col hover:-translate-y-1 transition-transform"
              >
                <div className="aspect-video w-full overflow-hidden">
                  <ResilientGeoImage
                    fallbackSrc={st.coverImage}
                    alt={st.titleHi}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5">
                  <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mb-1">
                    {st.steps.length} चरण · विज़ुअल पाठ
                  </div>
                  <h3 className="text-lg font-bold text-[#231F20] dark:text-[#F3EFE9] mb-1.5">
                    {st.titleHi}
                  </h3>
                  <p className="text-sm text-[#645C58] dark:text-[#A9A29B] line-clamp-2">
                    {st.subtitleHi}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 8. 3D EARTH EXPLORER & 9. EXAM PRACTICE BENTO PAIR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="clay-card clay-tint-sage rounded-[30px] p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#54806F] dark:text-[#7FB39D] mb-3">
              <Globe2 className="w-4 h-4" />
              <span>वास्तविक WebGL Three.js 3D प्रयोगशाला</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9] mb-3">
              3D पृथ्वी, आंतरिक परतें एवं वायुमंडल अन्वेषक
            </h2>
            <p className="text-sm sm:text-base text-[#645C58] dark:text-[#A9A29B] leading-relaxed mb-6">
              पृथ्वी के 23.5° अक्षीय झुकाव को घुमाकर देखें, भूपर्पटी-मेंटल-क्रोड की विस्फोटित (Exploded) 3D परतें खोलें, वायुमंडल की 5 परतों की ऊँचाई मापें और सबडक्शन ज्वालामुखी मॉडल का निरीक्षण करें।
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('earth3d')}
              className="clay-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#54806F] text-white dark:bg-[#7FB39D] dark:text-[#151519] text-sm font-medium cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>3D पृथ्वी मॉडल खोलें</span>
            </button>
          </div>
        </div>

        <div className="clay-card clay-tint-rose rounded-[30px] p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#9E5964] dark:text-[#D9929D] mb-3">
              <GraduationCap className="w-4 h-4" />
              <span>सत्यापित PYQs बनाम अभ्यास प्रश्न स्पष्ट भेद के साथ</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9] mb-3">
              SSC CGL एवं रेलवे NTPC भूगोल अभ्यास केंद्र
            </h2>
            <p className="text-sm sm:text-base text-[#645C58] dark:text-[#A9A29B] leading-relaxed mb-6">
              अध्यायवार प्रश्नोत्तरी, रिक्त मानचित्र पहचान चुनौती, चित्र पहचान प्रश्न, देश-राजधानी अभ्यास, 3D फ्लिप फ्लैशकार्ड और गलत उत्तरों की स्वचालित पुनरावृत्ति सूची के साथ अपनी तैयारी परखें।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="clay-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519] text-sm font-medium cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>अभ्यास व क्विज़ शुरू करें</span>
            </button>
            <span className="text-xs text-[#645C58] dark:text-[#A9A29B]">
              गलत प्रश्न संचित: <strong className="font-mono-tabular">{progress.wrongQuestionIds.length}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* 10. RECENTLY EXPLORED TOPICS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-xs text-[#645C58] dark:text-[#A9A29B] font-medium mb-1">आपकी अध्ययन गतिविधि</p>
            <h2 className="font-editorial text-2xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
              हाल ही में देखे गए विषय एवं त्वरित चित्र दीर्घा
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="text-sm font-medium text-[#9E5964] dark:text-[#D9929D] hover:underline cursor-pointer"
          >
            सभी {GALLERY_ITEMS.length} चित्र कार्ड देखें →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {progress.recentlyExplored.slice(0, 4).map((item) => (
            <button
              key={`${item.type}-${item.id}`}
              type="button"
              onClick={() => {
                if (item.type === 'chapter') onOpenChapter(item.id);
                else if (item.type === 'story') onOpenStory(item.id);
                else if (item.type === 'gallery') onOpenGalleryItem(item.id);
                else if (item.type === 'real_atlas') onOpenRealAtlas('all', item.id);
                else if (item.type === 'satellite') onNavigate('satellite');
                else onNavigate('maps');
              }}
              className="text-left clay-card rounded-[22px] p-4 hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mb-1">
                {item.subtitleHi}
              </div>
              <div className="text-sm font-bold text-[#231F20] dark:text-[#F3EFE9] line-clamp-2">
                {item.titleHi}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
