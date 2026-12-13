import {
  ArrowUpRight,
  BookOpen,
  Compass,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_CHAPTERS } from '../data/syllabusIndex';
import { ATLAS_LOCATIONS } from '../data/mapAtlasData';
import { GALLERY_ITEMS, SATELLITE_SCENES, VISUAL_STORIES } from '../data/mediaAndStoriesData';
import { REAL_ATLAS_ITEMS } from '../data/realAtlasData';
import { EXAM_QUESTIONS } from '../data/examPracticeData';
import { ViewId } from '../types/geography';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectChapter: (chapterId: string) => void;
  onSelectLocation: (locationId: string) => void;
  onSelectStory: (storyId: string) => void;
  onSelectGallery: (galleryId: string) => void;
  onSelectRealAtlas: (atlasId: string) => void;
  onNavigateView: (view: ViewId) => void;
}

export function GlobalSearchModal({
  open,
  onClose,
  onSelectChapter,
  onSelectLocation,
  onSelectStory,
  onSelectGallery,
  onSelectRealAtlas,
  onNavigateView,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        realAtlas: REAL_ATLAS_ITEMS.slice(0, 4),
        chapters: ALL_CHAPTERS.slice(0, 4),
        locations: ATLAS_LOCATIONS.slice(0, 4),
        stories: VISUAL_STORIES.slice(0, 2),
        gallery: GALLERY_ITEMS.slice(0, 2),
        questions: EXAM_QUESTIONS.slice(0, 2),
      };
    }

    return {
      realAtlas: REAL_ATLAS_ITEMS.filter(
        (m) =>
          m.titleHi.toLowerCase().includes(q) ||
          m.techTitle.toLowerCase().includes(q) ||
          m.regionHi.toLowerCase().includes(q) ||
          m.categoryHi.toLowerCase().includes(q) ||
          m.sourceName.toLowerCase().includes(q)
      ).slice(0, 6),
      chapters: ALL_CHAPTERS.filter(
        (c) =>
          c.titleHi.toLowerCase().includes(q) ||
          c.subtitleHi.toLowerCase().includes(q) ||
          c.overviewHi.toLowerCase().includes(q) ||
          c.topics.some(
            (t) =>
              t.titleHi.toLowerCase().includes(q) ||
              t.subtopics.some(
                (s) => s.titleHi.toLowerCase().includes(q) || (s.techTerm || '').toLowerCase().includes(q)
              )
          )
      ).slice(0, 6),
      locations: ATLAS_LOCATIONS.filter(
        (l) =>
          l.nameHi.toLowerCase().includes(q) ||
          (l.techName || '').toLowerCase().includes(q) ||
          l.regionHi.toLowerCase().includes(q) ||
          l.explanationHi.toLowerCase().includes(q)
      ).slice(0, 6),
      stories: VISUAL_STORIES.filter(
        (s) => s.titleHi.toLowerCase().includes(q) || s.subtitleHi.toLowerCase().includes(q)
      ).slice(0, 4),
      gallery: GALLERY_ITEMS.filter(
        (g) =>
          g.titleHi.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.locationHi.toLowerCase().includes(q)
      ).slice(0, 4),
      questions: EXAM_QUESTIONS.filter(
        (eq) => eq.questionHi.toLowerCase().includes(q) || eq.explanationHi.toLowerCase().includes(q)
      ).slice(0, 3),
    };
  }, [query]);

  if (!open) return null;

  const hasAnyResult =
    results.realAtlas.length +
      results.chapters.length +
      results.locations.length +
      results.stories.length +
      results.gallery.length +
      results.questions.length >
    0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 px-4 bg-[#151519]/60 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="वैश्विक भूगोल खोज"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-[28px] glass-panel overflow-hidden max-h-[84vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-hairline)]">
          <Search className="w-5 h-5 text-[#9E5964] dark:text-[#D9929D] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="अध्याय, मानचित्र छवि, नदी, पर्वत, दर्रा, NASA, भूकंप या प्रश्न खोजें..."
            className="w-full bg-transparent text-base text-[#231F20] dark:text-[#F3EFE9] placeholder:text-[#645C58]/75 dark:placeholder:text-[#A9A29B]/65 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="p-2 rounded-xl clay-inset text-[#645C58] dark:text-[#A9A29B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Suggestions */}
        <div className="px-5 py-2.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center gap-2 text-xs text-[#645C58] dark:text-[#A9A29B]">
          <span>त्वरित खोज:</span>
          {['हिमालय', 'गंगा', 'मानसून', 'NASA', 'USGS', 'Railway', 'Koppen', 'Volcano'].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2.5 py-1 rounded-xl clay-inset hover:text-[#9E5964] dark:hover:text-[#D9929D] transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="overflow-y-auto p-5 space-y-6">
          {!hasAnyResult && (
            <p className="text-center py-8 text-sm text-[#645C58] dark:text-[#A9A29B]">
              "{query}" के लिए कोई परिणाम नहीं मिला। कृपया अन्य भौगोलिक शब्द आज़माएँ।
            </p>
          )}

          {results.realAtlas.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-[#54806F] dark:text-[#7FB39D] mb-2.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>वास्तविक मानचित्र एटलस ({REAL_ATLAS_ITEMS.length}+ छवियाँ)</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {results.realAtlas.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelectRealAtlas(m.id);
                      onClose();
                    }}
                    className="text-left p-2.5 rounded-2xl clay-card hover:scale-[1.01] transition-transform cursor-pointer flex items-center gap-3"
                  >
                    <img
                      src={m.thumbUrl}
                      alt={m.titleHi}
                      referrerPolicy="no-referrer"
                      className="w-14 h-12 rounded-xl object-cover shrink-0 bg-black/10"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#231F20] dark:text-[#F3EFE9] line-clamp-2">
                        {m.titleHi}
                      </div>
                      <div className="text-[11px] text-[#645C58] dark:text-[#A9A29B] truncate mt-0.5">
                        {m.categoryHi} · {m.width}×{m.height}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.chapters.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B] mb-2.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>पाठ्यक्रम अध्याय</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {results.chapters.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      onSelectChapter(ch.id);
                      onClose();
                    }}
                    className="text-left p-3 rounded-2xl clay-card hover:scale-[1.01] transition-transform cursor-pointer flex items-start justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#231F20] dark:text-[#F3EFE9]">
                        {ch.number}. {ch.titleHi}
                      </div>
                      <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-0.5">
                        {ch.subjectId === 'indian'
                          ? 'भारत का भूगोल'
                          : ch.subjectId === 'physical'
                          ? 'भौतिक भूगोल'
                          : 'विश्व का भूगोल'}{' '}
                        · {ch.topics.length} विषय
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-[#9E5964] dark:text-[#D9929D]" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.locations.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B] mb-2.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>संवादात्मक मानचित्र स्थल</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {results.locations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      onSelectLocation(loc.id);
                      onClose();
                    }}
                    className="text-left p-3 rounded-2xl clay-card hover:scale-[1.01] transition-transform cursor-pointer flex items-start justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#231F20] dark:text-[#F3EFE9]">
                        {loc.nameHi}
                      </div>
                      <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-0.5">
                        {loc.regionHi} ·{' '}
                        <span className="font-mono-tabular">
                          {loc.lat.toFixed(1)}°, {loc.lon.toFixed(1)}°
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-[#54806F] dark:text-[#7FB39D]" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.stories.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B] mb-2.5 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                <span>विज़ुअल स्टोरीटेलिंग</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {results.stories.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      onSelectStory(st.id);
                      onClose();
                    }}
                    className="text-left p-3 rounded-2xl clay-card hover:scale-[1.01] transition-transform cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-[#231F20] dark:text-[#F3EFE9]">
                      {st.titleHi}
                    </div>
                    <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-0.5">
                      {st.steps.length} क्रमिक चरण
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.gallery.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B] mb-2.5 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>दृश्य चित्र दीर्घा</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {results.gallery.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onSelectGallery(g.id);
                      onClose();
                    }}
                    className="text-left p-3 rounded-2xl clay-card hover:scale-[1.01] transition-transform cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-[#231F20] dark:text-[#F3EFE9]">
                      {g.titleHi}
                    </div>
                    <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-0.5">
                      {g.category} · {g.locationHi}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.questions.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B] mb-2.5 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>परीक्षा प्रश्न (PYQ / अभ्यास)</span>
              </h3>
              <div className="space-y-2">
                {results.questions.map((eq) => (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => {
                      onNavigateView('practice');
                      onClose();
                    }}
                    className="w-full text-left p-3 rounded-2xl clay-card hover:scale-[1.01] transition-transform cursor-pointer"
                  >
                    <div className="text-sm text-[#231F20] dark:text-[#F3EFE9]">{eq.questionHi}</div>
                    <div className="text-xs text-[#9E5964] dark:text-[#D9929D] mt-1">{eq.examTagHi}</div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[var(--border-hairline)] text-xs text-[#645C58] dark:text-[#A9A29B] flex items-center justify-between">
          <span>
            {REAL_ATLAS_ITEMS.length} वास्तविक मानचित्र · {ALL_CHAPTERS.length} अध्याय · {ATLAS_LOCATIONS.length} स्थल · {SATELLITE_SCENES.length} उपग्रह दृश्य
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-[#9E5964] dark:text-[#D9929D] font-medium cursor-pointer"
          >
            बंद करें
          </button>
        </div>
      </div>
    </div>
  );
}
