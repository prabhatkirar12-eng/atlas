import {
  Bookmark,
  BookmarkCheck,
  Orbit,
  Search,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  SATELLITE_SCENES,
} from '../data/mediaAndStoriesData';
import {
  GalleryCategory,
  GalleryItem,
  SatelliteScene,
  UserProgress,
} from '../types/geography';
import { WikimediaMediaMeta } from '../utils/wikimediaService';
import { ProImageViewerModal, ProViewerSlide } from './ProImageViewerModal';
import { ResilientGeoImage } from './ResilientGeoImage';

interface SatelliteAndGalleryProps {
  mode: 'satellite' | 'gallery';
  initialGalleryId?: string;
  onSwitchMode: (mode: 'satellite' | 'gallery') => void;
  progress: UserProgress;
  onToggleGalleryBookmark: (id: string) => void;
  onOpenChapter: (chapterId: string) => void;
  onOpenMaps: () => void;
}

export function SatelliteAndGallery({
  mode,
  initialGalleryId,
  onSwitchMode,
  progress,
  onToggleGalleryBookmark,
  onOpenChapter,
  onOpenMaps,
}: SatelliteAndGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<'सभी' | GalleryCategory>('सभी');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewerSlides, setViewerSlides] = useState<ProViewerSlide[] | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number>(0);
  const [wikiMetaMap, setWikiMetaMap] = useState<Record<string, WikimediaMediaMeta>>({});

  const galleryToSlide = (g: GalleryItem): ProViewerSlide => {
    const meta = wikiMetaMap[g.id];
    return {
      id: g.id,
      titleHi: g.titleHi,
      descriptionHi: `${g.detailedDescHi} ${g.examFactsHi.join(' · ')}`,
      regionHi: `${g.locationHi} (${g.coords[1].toFixed(2)}°, ${g.coords[0].toFixed(2)}°)`,
      categoryHi: g.category,
      domainLabelHi: 'भौगोलिक चित्र दीर्घा',
      thumbUrl: meta?.imageUrl || g.fallbackImage,
      originalUrl: meta?.imageUrl || g.fallbackImage,
      fallbackUrl: g.fallbackImage,
      sourceName: g.sourceLabel,
      sourceUrl: meta?.descriptionUrl,
      author: meta?.author || g.sourceLabel,
      license: meta?.license || g.licenseLabel,
      chapterId: g.chapterId,
    };
  };

  const satToSlide = (s: SatelliteScene): ProViewerSlide => {
    const meta = wikiMetaMap[s.id];
    return {
      id: s.id,
      titleHi: s.titleHi,
      descriptionHi: `${s.explanationHi} — महत्व: ${s.geographicalSignificanceHi}`,
      regionHi: s.locationHi,
      categoryHi: s.sensorHi,
      domainLabelHi: 'उपग्रह अन्वेषक',
      thumbUrl: meta?.imageUrl || s.imageUrl,
      originalUrl: meta?.imageUrl || s.imageUrl,
      fallbackUrl: s.imageUrl,
      sourceName: s.sourceAttribution,
      sourceUrl: meta?.descriptionUrl,
      author: meta?.author || s.sourceAttribution,
      license: meta?.license || 'Public Domain / NASA',
      chapterId: s.chapterId,
    };
  };

  useEffect(() => {
    if (initialGalleryId) {
      const idx = GALLERY_ITEMS.findIndex((g) => g.id === initialGalleryId);
      if (idx >= 0) {
        setViewerSlides(GALLERY_ITEMS.map(galleryToSlide));
        setViewerIndex(idx);
      }
    }
  }, [initialGalleryId]);

  const filteredGallery = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GALLERY_ITEMS.filter((item) => {
      const catOk = selectedCategory === 'सभी' || item.category === selectedCategory;
      const queryOk =
        !q ||
        item.titleHi.toLowerCase().includes(q) ||
        item.locationHi.toLowerCase().includes(q) ||
        item.shortDescHi.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [selectedCategory, searchQuery]);

  const openGalleryViewer = (idx: number) => {
    setViewerSlides(filteredGallery.map(galleryToSlide));
    setViewerIndex(idx);
  };

  const openSatelliteViewer = (idx: number) => {
    setViewerSlides(SATELLITE_SCENES.map(satToSlide));
    setViewerIndex(idx);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Mode Switcher */}
      <div className="clay-card rounded-[28px] p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#9E5964] dark:text-[#D9929D] font-medium mb-1">
            {mode === 'satellite'
              ? 'NASA Earth Observatory · ISRO Bhuvan संदर्भ कक्षीय दृश्य'
              : 'Wikimedia Commons एकीकृत · लाइसेंस एवं स्रोत विवरण सहित 19 भौगोलिक श्रेणियाँ'}
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
            {mode === 'satellite' ? 'उपग्रह एवं पृथ्वी अन्वेषक' : 'संवादात्मक भौगोलिक चित्र दीर्घा'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 p-1.5 rounded-2xl clay-inset">
            <button
              type="button"
              onClick={() => onSwitchMode('satellite')}
              className={`px-4 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap ${
                mode === 'satellite'
                  ? 'bg-[#FAF7F2] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] shadow-sm'
                  : 'text-[#645C58] dark:text-[#A9A29B]'
              }`}
            >
              उपग्रह अन्वेषक ({SATELLITE_SCENES.length})
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('gallery')}
              className={`px-4 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap ${
                mode === 'gallery'
                  ? 'bg-[#FAF7F2] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] shadow-sm'
                  : 'text-[#645C58] dark:text-[#A9A29B]'
              }`}
            >
              चित्र दीर्घा ({GALLERY_ITEMS.length})
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenMaps}
            className="clay-btn px-3.5 py-2 rounded-xl bg-[#E3EDE7] dark:bg-[#1E2824] text-xs font-medium text-[#231F20] dark:text-[#F3EFE9] cursor-pointer whitespace-nowrap"
          >
            मानचित्र खोजक →
          </button>
        </div>
      </div>

      {/* SATELLITE EXPLORER VIEW */}
      {mode === 'satellite' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SATELLITE_SCENES.map((scene, idx) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => openSatelliteViewer(idx)}
              className="text-left clay-card rounded-[24px] overflow-hidden group cursor-pointer flex flex-col hover:-translate-y-1 transition-transform"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-black/15 relative">
                <ResilientGeoImage
                  fallbackSrc={scene.imageUrl}
                  wikimediaFileTitle={scene.wikimediaFileTitle}
                  alt={scene.titleHi}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  onMetaLoaded={(meta) =>
                    setWikiMetaMap((prev) => ({ ...prev, [scene.id]: meta }))
                  }
                />
                <div className="absolute bottom-2.5 right-2.5 p-2 rounded-xl glass-panel text-[#231F20] dark:text-[#F3EFE9]">
                  <ZoomIn className="w-4 h-4" />
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-[11px] font-mono-tabular text-[#54806F] dark:text-[#7FB39D] mb-1 inline-flex items-center gap-1.5">
                    <Orbit className="w-3.5 h-3.5" />
                    <span>{scene.sensorHi}</span>
                  </div>
                  <h2 className="text-lg font-bold text-[#231F20] dark:text-[#F3EFE9]">
                    {scene.titleHi}
                  </h2>
                  <p className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-1">
                    {scene.locationHi}
                  </p>
                  <p className="text-sm text-[#231F20]/85 dark:text-[#F3EFE9]/85 mt-2 line-clamp-3 leading-relaxed">
                    {scene.explanationHi}
                  </p>
                </div>
                <div className="pt-3 border-t border-[var(--border-hairline)] text-[11px] text-[#645C58] dark:text-[#A9A29B]">
                  स्रोत: {scene.sourceAttribution}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* CLICKABLE VISUAL GALLERY VIEW */}
      {mode === 'gallery' && (
        <div className="space-y-5">
          {/* Search & 19 Category Filters */}
          <div className="glass-panel rounded-[22px] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative max-w-md w-full">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#645C58] dark:text-[#A9A29B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="पर्वत, नदी, मरुस्थल, बाँध या खनिज खोजें..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl clay-inset text-[#231F20] dark:text-[#F3EFE9] focus:outline-none"
                />
              </div>

              <div className="text-xs text-[#645C58] dark:text-[#A9A29B]">
                परिणाम: <strong className="font-mono-tabular">{filteredGallery.length}</strong> दृश्य कार्ड
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('सभी')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'सभी'
                    ? 'bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519]'
                    : 'clay-inset text-[#645C58] dark:text-[#A9A29B]'
                }`}
              >
                सभी ({GALLERY_ITEMS.length})
              </button>
              {GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519]'
                      : 'clay-inset text-[#645C58] dark:text-[#A9A29B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item, idx) => (
              <div
                key={item.id}
                className="clay-card rounded-[24px] overflow-hidden group flex flex-col hover:-translate-y-1 transition-transform"
              >
                <button
                  type="button"
                  onClick={() => openGalleryViewer(idx)}
                  className="aspect-[4/3] w-full overflow-hidden bg-black/10 relative cursor-pointer"
                >
                  <ResilientGeoImage
                    fallbackSrc={item.fallbackImage}
                    wikimediaFileTitle={item.wikimediaFileTitle}
                    alt={item.titleHi}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    onMetaLoaded={(meta) =>
                      setWikiMetaMap((prev) => ({ ...prev, [item.id]: meta }))
                    }
                  />
                  <div className="absolute bottom-2.5 right-2.5 p-2 rounded-xl glass-panel text-[#231F20] dark:text-[#F3EFE9]">
                    <ZoomIn className="w-4 h-4" />
                  </div>
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-2.5">
                  <div>
                    <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mb-1">
                      {item.category} · {item.locationHi}
                    </div>
                    <button
                      type="button"
                      onClick={() => openGalleryViewer(idx)}
                      className="text-left text-base font-bold text-[#231F20] dark:text-[#F3EFE9] hover:text-[#9E5964] cursor-pointer"
                    >
                      {item.titleHi}
                    </button>
                    <p className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-1.5 line-clamp-2 leading-relaxed">
                      {item.shortDescHi}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px]">
                    <button
                      type="button"
                      onClick={() => openGalleryViewer(idx)}
                      className="text-[#9E5964] dark:text-[#D9929D] font-medium cursor-pointer"
                    >
                      ज़ूम व्यूअर व तथ्य →
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleGalleryBookmark(item.id)}
                      aria-label="बुकमार्क"
                      className="p-1.5 rounded-lg clay-inset cursor-pointer"
                    >
                      {progress.bookmarks.gallery.includes(item.id) ? (
                        <BookmarkCheck className="w-3.5 h-3.5 text-[#9E5964] dark:text-[#D9929D]" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5 text-[#645C58]" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRO ZOOMABLE IMAGE VIEWER MODAL */}
      {viewerSlides && (
        <ProImageViewerModal
          slides={viewerSlides}
          currentIndex={viewerIndex}
          onChangeIndex={setViewerIndex}
          onClose={() => setViewerSlides(null)}
          onOpenChapter={onOpenChapter}
          isBookmarked={(id) => progress.bookmarks.gallery.includes(id)}
          onToggleBookmark={mode === 'gallery' ? onToggleGalleryBookmark : undefined}
        />
      )}
    </div>
  );
}
