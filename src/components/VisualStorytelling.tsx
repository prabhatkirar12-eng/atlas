import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  MapPin,
  ZoomIn,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { VISUAL_STORIES } from '../data/mediaAndStoriesData';
import { REAL_ATLAS_ITEMS } from '../data/realAtlasData';
import { EXAM_QUESTIONS } from '../data/examPracticeData';
import { ProImageViewerModal, ProViewerSlide } from './ProImageViewerModal';
import { ResilientGeoImage } from './ResilientGeoImage';

interface VisualStorytellingProps {
  selectedStoryId: string;
  onSelectStory: (storyId: string) => void;
  onOpenChapter: (chapterId: string) => void;
  onOpenPractice: () => void;
}

export function VisualStorytelling({
  selectedStoryId,
  onSelectStory,
  onOpenChapter,
  onOpenPractice,
}: VisualStorytellingProps) {
  const story = useMemo(
    () => VISUAL_STORIES.find((s) => s.id === selectedStoryId) || VISUAL_STORIES[0],
    [selectedStoryId]
  );

  const [stepIdx, setStepIdx] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);

  const safeIdx = Math.min(stepIdx, story.steps.length - 1);
  const currentStep = story.steps[safeIdx];

  const relatedPyqs = useMemo(
    () => EXAM_QUESTIONS.filter((q) => story.relatedQuestionIds.includes(q.id)),
    [story]
  );

  // Pull real published reference maps matching the story's chapter/subject
  const storyReferenceMaps = useMemo(() => {
    const exact = REAL_ATLAS_ITEMS.filter((m) => m.chapterId === story.chapterId).slice(0, 3);
    if (exact.length >= 3) return exact;
    return [
      ...exact,
      ...REAL_ATLAS_ITEMS.filter(
        (m) => m.chapterId !== story.chapterId && (story.subjectId === 'indian' ? m.domain === 'india' : m.domain === 'physical')
      ),
    ].slice(0, 3);
  }, [story]);

  const viewerSlides: ProViewerSlide[] = useMemo(
    () =>
      story.steps.map((s) => ({
        id: `${story.id}-step-${s.stepNumber}`,
        titleHi: `${story.titleHi} — ${s.titleHi}`,
        descriptionHi: `${s.explanationHi} (${s.keyFactHi})`,
        thumbUrl: s.imageUrl,
        originalUrl: s.imageUrl,
        sourceName: s.imageAttribution,
        chapterId: story.chapterId,
      })),
    [story]
  );

  const handleChangeStory = (id: string) => {
    onSelectStory(id);
    setStepIdx(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      {/* Header */}
      <div className="clay-card rounded-[28px] p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#54806F] dark:text-[#7FB39D] font-medium mb-1">
            विज़ुअल स्टोरीटेलिंग · वास्तविक मानचित्र, उपग्रह दृश्य व क्रमबद्ध भू-प्रक्रियाएँ
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
            {story.titleHi}
          </h1>
          <p className="text-sm text-[#645C58] dark:text-[#A9A29B] mt-1">
            {story.subtitleHi}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenChapter(story.chapterId)}
          className="clay-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F0EAE0] dark:bg-[#24252D] text-xs font-medium text-[#231F20] dark:text-[#F3EFE9] cursor-pointer whitespace-nowrap"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>पूरा अध्याय पढ़ें</span>
        </button>
      </div>

      {/* Story Selector Bar */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        {VISUAL_STORIES.map((st) => {
          const active = st.id === story.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => handleChangeStory(st.id)}
              className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'clay-btn bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519]'
                  : 'clay-inset text-[#645C58] dark:text-[#A9A29B]'
              }`}
            >
              {st.titleHi}
            </button>
          );
        })}
      </div>

      {/* Interactive Storyboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Visual Stage */}
        <div className="lg:col-span-7 clay-card rounded-[28px] overflow-hidden flex flex-col">
          <div className="relative aspect-[16/10] w-full bg-black/15 group">
            <ResilientGeoImage
              fallbackSrc={currentStep.imageUrl}
              alt={currentStep.titleHi}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              aria-label="छवि ज़ूम व्यूअर खोलें"
              className="absolute top-3 right-3 p-2.5 rounded-xl glass-panel text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5">
              <div className="text-xs text-white/80 mb-1">
                चरण {currentStep.stepNumber} / {story.steps.length} · {currentStep.imageAttribution}
              </div>
              <p className="text-sm text-white font-medium">{currentStep.imageCaptionHi}</p>
            </div>
          </div>

          {/* Stepper Controls */}
          <div className="p-4 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="clay-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-[#F0EAE0] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>पिछला चरण</span>
            </button>

            <div className="flex items-center gap-2">
              {story.steps.map((s, idx) => (
                <button
                  key={s.stepNumber}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  aria-label={`चरण ${s.stepNumber}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIdx
                      ? 'w-8 bg-[#9E5964] dark:bg-[#D9929D]'
                      : 'w-2.5 bg-[#645C58]/30 dark:bg-[#A9A29B]/30'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              disabled={safeIdx === story.steps.length - 1}
              onClick={() => setStepIdx((i) => Math.min(story.steps.length - 1, i + 1))}
              className="clay-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519] disabled:opacity-40 cursor-pointer"
            >
              <span>अगला चरण</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Narrative & Facts Deck */}
        <div className="lg:col-span-5 clay-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[#645C58] dark:text-[#A9A29B]">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#54806F] dark:text-[#7FB39D]" />
                <span>क्रमिक व्याख्या</span>
              </span>
              {currentStep.visualFocusCoord && (
                <span className="inline-flex items-center gap-1 font-mono-tabular">
                  <MapPin className="w-3 h-3" />
                  {currentStep.visualFocusCoord[1].toFixed(1)}° N, {currentStep.visualFocusCoord[0].toFixed(1)}° E
                </span>
              )}
            </div>

            <h2 className="font-editorial text-2xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
              {currentStep.titleHi}
            </h2>

            <p className="text-sm sm:text-base text-[#231F20]/90 dark:text-[#F3EFE9]/90 leading-[1.8]">
              {currentStep.explanationHi}
            </p>

            <div className="p-4 rounded-2xl clay-inset space-y-1">
              <div className="text-xs font-semibold text-[#9E5964] dark:text-[#D9929D]">
                प्रमुख वैज्ञानिक / परीक्षा तथ्य
              </div>
              <p className="text-sm text-[#231F20] dark:text-[#F3EFE9] leading-relaxed">
                {currentStep.keyFactHi}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
            <div className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B]">
              परीक्षा सारांश बिंदु
            </div>
            <ul className="space-y-1.5 text-xs text-[#231F20]/85 dark:text-[#F3EFE9]/85">
              {story.examHighlightsHi.map((h, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#54806F] dark:text-[#7FB39D]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Real Published Supporting Reference Maps from Atlas */}
      {storyReferenceMaps.length > 0 && (
        <section className="space-y-4">
          <div className="text-xs font-semibold text-[#75659B] dark:text-[#B5A6DF]">
            इस प्रक्रिया से संबंधित वास्तविक मानचित्र एवं उपग्रह संदर्भ
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {storyReferenceMaps.map((m) => (
              <div key={m.id} className="clay-card rounded-[22px] overflow-hidden flex flex-col">
                <div className="aspect-[16/10] w-full bg-black/10 overflow-hidden">
                  <img
                    src={m.thumbUrl}
                    alt={m.titleHi}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <div className="text-xs font-bold text-[#231F20] dark:text-[#F3EFE9] line-clamp-2">
                    {m.titleHi}
                  </div>
                  <div className="text-[11px] text-[#645C58] dark:text-[#A9A29B]">
                    {m.sourceName} · {m.width}×{m.height} px
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Linked Exam Questions */}
      {relatedPyqs.length > 0 && (
        <section className="clay-card rounded-[28px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-bold text-[#231F20] dark:text-[#F3EFE9] flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#9E5964] dark:text-[#D9929D]" />
              <span>इस विषय से संबंधित परीक्षा प्रश्न</span>
            </h3>
            <button
              type="button"
              onClick={onOpenPractice}
              className="text-xs font-medium text-[#9E5964] dark:text-[#D9929D] hover:underline cursor-pointer"
            >
              पूर्ण अभ्यास केंद्र खोलें →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatedPyqs.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-2xl clay-inset space-y-2"
              >
                <div className="text-[11px] font-medium text-[#9E5964] dark:text-[#D9929D]">
                  {q.examTagHi}
                </div>
                <div className="text-sm font-semibold text-[#231F20] dark:text-[#F3EFE9]">
                  {q.questionHi}
                </div>
                <div className="text-xs text-[#54806F] dark:text-[#7FB39D] font-medium">
                  सही उत्तर: {q.optionsHi[q.correctIndex]}
                </div>
                <p className="text-xs text-[#645C58] dark:text-[#A9A29B] leading-relaxed">
                  {q.explanationHi}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {viewerOpen && (
        <ProImageViewerModal
          slides={viewerSlides}
          currentIndex={safeIdx}
          onChangeIndex={(i) => setStepIdx(i)}
          onClose={() => setViewerOpen(false)}
          onOpenChapter={onOpenChapter}
        />
      )}
    </div>
  );
}
