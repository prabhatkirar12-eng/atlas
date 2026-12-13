import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  Compass,
  GraduationCap,
  Layers,
  Map as MapIcon,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_CHAPTERS, SYLLABUS_SUBJECTS } from '../data/syllabusIndex';
import { REAL_ATLAS_ITEMS } from '../data/realAtlasData';
import { MapCollectionId, SubjectId, UserProgress } from '../types/geography';

interface SyllabusExplorerProps {
  selectedSubjectId: SubjectId;
  selectedChapterId: string;
  onSelectSubject: (id: SubjectId) => void;
  onSelectChapter: (chapterId: string) => void;
  progress: UserProgress;
  onToggleBookmark: (chapterId: string) => void;
  onToggleComplete: (chapterId: string) => void;
  onOpenMapCollection: (collectionId: MapCollectionId) => void;
  onOpenStory: (storyId: string) => void;
  onPracticeChapter: (chapterId: string) => void;
  onOpenRealAtlasItem: (itemId: string) => void;
}

export function SyllabusExplorer({
  selectedSubjectId,
  selectedChapterId,
  onSelectSubject,
  onSelectChapter,
  progress,
  onToggleBookmark,
  onToggleComplete,
  onOpenMapCollection,
  onOpenStory,
  onPracticeChapter,
  onOpenRealAtlasItem,
}: SyllabusExplorerProps) {
  const [filterText, setFilterText] = useState('');

  const currentSubject = useMemo(
    () => SYLLABUS_SUBJECTS.find((s) => s.id === selectedSubjectId) || SYLLABUS_SUBJECTS[0],
    [selectedSubjectId]
  );

  const filteredChapters = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return currentSubject.chapters;
    return currentSubject.chapters.filter(
      (c) =>
        c.titleHi.toLowerCase().includes(q) ||
        c.subtitleHi.toLowerCase().includes(q) ||
        c.overviewHi.toLowerCase().includes(q)
    );
  }, [currentSubject, filterText]);

  const activeChapter = useMemo(
    () =>
      ALL_CHAPTERS.find((c) => c.id === selectedChapterId) ||
      currentSubject.chapters[0],
    [selectedChapterId, currentSubject]
  );

  const chapterAtlasMaps = useMemo(
    () => REAL_ATLAS_ITEMS.filter((m) => m.chapterId === activeChapter.id).slice(0, 3),
    [activeChapter.id]
  );

  const isBookmarked = progress.bookmarks.chapters.includes(activeChapter.id);
  const isCompleted = progress.completedChapters.includes(activeChapter.id);

  const subjectCompletedCount = currentSubject.chapters.filter((c) =>
    progress.completedChapters.includes(c.id)
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Subject Segmented Switcher */}
      <div className="clay-card rounded-[28px] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#9E5964] dark:text-[#D9929D] font-medium mb-1">
            पदानुक्रमित भूगोल पाठ्यक्रम · विषय → अध्याय → विषय-वस्तु → उप-विषय → अवधारणाएँ
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
            {currentSubject.titleHi}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl clay-inset">
          {SYLLABUS_SUBJECTS.map((sub) => {
            const active = sub.id === currentSubject.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  onSelectSubject(sub.id);
                  onSelectChapter(sub.chapters[0].id);
                }}
                className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FAF7F2] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] shadow-sm'
                    : 'text-[#645C58] dark:text-[#A9A29B] hover:text-[#231F20] dark:hover:text-[#F3EFE9]'
                }`}
              >
                {sub.titleHi} ({sub.chapters.length})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Chapter Sidebar + Reading Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Chapter List Sidebar */}
        <aside className="lg:col-span-4 clay-card rounded-[26px] p-4 space-y-3 lg:sticky lg:top-20">
          <div className="flex items-center justify-between text-xs text-[#645C58] dark:text-[#A9A29B] px-1">
            <span>कुल {currentSubject.chapters.length} अध्याय</span>
            <span className="font-mono-tabular">
              अध्ययन पूर्ण: {subjectCompletedCount}/{currentSubject.chapters.length}
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#645C58] dark:text-[#A9A29B]" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="अध्याय फ़िल्टर करें..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl clay-inset text-[#231F20] dark:text-[#F3EFE9] placeholder:text-[#645C58]/70 focus:outline-none"
            />
          </div>

          <div className="max-h-[540px] overflow-y-auto space-y-1.5 pr-1">
            {filteredChapters.map((ch) => {
              const selected = ch.id === activeChapter.id;
              const done = progress.completedChapters.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(ch.id)}
                  className={`w-full text-left p-3 rounded-2xl transition-colors cursor-pointer flex items-start gap-2.5 ${
                    selected
                      ? 'clay-btn bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519]'
                      : 'hover:bg-[#EFE8DE] dark:hover:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9]'
                  }`}
                >
                  <span className="font-mono-tabular text-xs mt-0.5 opacity-80 shrink-0">
                    {String(ch.number).padStart(2, '0')}.
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold leading-snug">{ch.titleHi}</div>
                    <div
                      className={`text-[11px] mt-0.5 truncate ${
                        selected ? 'text-white/80 dark:text-[#151519]/80' : 'text-[#645C58] dark:text-[#A9A29B]'
                      }`}
                    >
                      {ch.coverageLevel} · परीक्षा भार: {ch.examWeightage}
                    </div>
                  </div>
                  {done && (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        selected ? 'text-white dark:text-[#151519]' : 'text-[#54806F] dark:text-[#7FB39D]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Detailed Chapter Reading Canvas */}
        <article className="lg:col-span-8 clay-card rounded-[30px] p-6 sm:p-9 space-y-8">
          <div className="border-b border-[var(--border-hairline)] pb-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#645C58] dark:text-[#A9A29B]">
                अध्याय <span className="font-mono-tabular">{activeChapter.number}</span> · {activeChapter.subtitleHi} · सामग्री स्थिति: {activeChapter.coverageLevel}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(activeChapter.id)}
                  className="clay-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#F0EAE0] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="w-3.5 h-3.5 text-[#9E5964] dark:text-[#D9929D]" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>{isBookmarked ? 'बुकमार्क सहेजा गया' : 'बुकमार्क करें'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleComplete(activeChapter.id)}
                  className={`clay-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                    isCompleted
                      ? 'bg-[#54806F] text-white dark:bg-[#7FB39D] dark:text-[#151519]'
                      : 'bg-[#F0EAE0] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9]'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                  <span>{isCompleted ? 'पढ़ा हुआ चिह्नित' : 'पूर्ण चिह्नित करें'}</span>
                </button>
              </div>
            </div>

            <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#231F20] dark:text-[#F3EFE9] leading-tight">
              {activeChapter.titleHi}
            </h2>

            <p className="text-base text-[#231F20]/90 dark:text-[#F3EFE9]/90 leading-relaxed max-w-3xl">
              {activeChapter.overviewHi}
            </p>

            {/* Quick Links to Related Map / Story / Practice */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {activeChapter.relatedMapCollectionId && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenMapCollection(activeChapter.relatedMapCollectionId as MapCollectionId)
                  }
                  className="clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium clay-tint-sage text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
                >
                  <MapIcon className="w-3.5 h-3.5 text-[#54806F] dark:text-[#7FB39D]" />
                  <span>Leaflet मानचित्र देखें</span>
                </button>
              )}
              {activeChapter.relatedStoryId && (
                <button
                  type="button"
                  onClick={() => onOpenStory(activeChapter.relatedStoryId!)}
                  className="clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium clay-tint-lavender text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-[#75659B] dark:text-[#B5A6DF]" />
                  <span>विज़ुअल स्टोरी पढ़ें</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onPracticeChapter(activeChapter.id)}
                className="clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium clay-tint-rose text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#9E5964] dark:text-[#D9929D]" />
                <span>इस अध्याय का अभ्यास करें</span>
              </button>
            </div>
          </div>

          {/* Supporting Real Published Atlas Maps for this Chapter */}
          {chapterAtlasMaps.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#54806F] dark:text-[#7FB39D] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>इस अध्याय से जुड़े वास्तविक मानचित्र (एटलस व्यूअर में खोलें)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {chapterAtlasMaps.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onOpenRealAtlasItem(m.id)}
                    className="text-left clay-inset rounded-2xl overflow-hidden group cursor-pointer"
                  >
                    <div className="aspect-[16/10] w-full bg-black/10 overflow-hidden">
                      <img
                        src={m.thumbUrl}
                        alt={m.titleHi}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform"
                      />
                    </div>
                    <div className="p-3 text-xs font-medium text-[#231F20] dark:text-[#F3EFE9] line-clamp-2">
                      {m.titleHi}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Topics -> Subtopics -> Concepts */}
          <div className="space-y-8 max-w-3xl">
            {activeChapter.topics.map((topic, tIdx) => (
              <section key={topic.id} className="space-y-5">
                <div>
                  <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
                    {tIdx + 1}. {topic.titleHi}
                  </h3>
                  <p className="text-sm text-[#645C58] dark:text-[#A9A29B] mt-1">
                    {topic.summaryHi}
                  </p>
                </div>

                <div className="space-y-5">
                  {topic.subtopics.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-5 sm:p-6 rounded-2xl clay-inset space-y-3"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="text-base sm:text-lg font-bold text-[#231F20] dark:text-[#F3EFE9]">
                          {sub.titleHi}
                        </h4>
                        {sub.techTerm && (
                          <span className="text-xs font-mono-tabular text-[#645C58] dark:text-[#A9A29B]">
                            {sub.techTerm}
                          </span>
                        )}
                      </div>

                      <p className="text-sm sm:text-[15px] text-[#231F20]/90 dark:text-[#F3EFE9]/90 leading-[1.8]">
                        {sub.conceptHi}
                      </p>

                      {sub.keyPointsHi.length > 0 && (
                        <ul className="space-y-2 pt-1 text-sm text-[#231F20]/85 dark:text-[#F3EFE9]/85">
                          {sub.keyPointsHi.map((pt, i) => (
                            <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                              <span className="font-mono-tabular text-xs text-[#9E5964] dark:text-[#D9929D] mt-1">
                                0{i + 1}.
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {sub.examFactHi && (
                        <div className="pt-3 mt-2 border-t border-[var(--border-hairline)] text-sm text-[#9E5964] dark:text-[#D9929D] font-medium leading-relaxed">
                          परीक्षा विशेष तथ्य: {sub.examFactHi}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Revision Summary Section */}
          {activeChapter.revisionFactsHi.length > 0 && (
            <div className="pt-6 border-t border-[var(--border-hairline)] max-w-3xl">
              <h3 className="font-editorial text-xl font-bold text-[#231F20] dark:text-[#F3EFE9] mb-3">
                त्वरित पुनरावृत्ति बिंदु (Quick Revision)
              </h3>
              <ul className="space-y-2 text-sm text-[#645C58] dark:text-[#A9A29B]">
                {activeChapter.revisionFactsHi.map((fact, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <ArrowRight className="w-4 h-4 shrink-0 mt-0.5 text-[#54806F] dark:text-[#7FB39D]" />
                    <span className="text-[#231F20] dark:text-[#F3EFE9]">{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
