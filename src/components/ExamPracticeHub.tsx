import { geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Compass,
  FlipHorizontal,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  MapPin,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import countries50m from 'world-atlas/countries-50m.json';
import {
  COUNTRY_CAPITALS_DRILL,
  EXAM_QUESTIONS,
  REVISION_FLASHCARDS,
} from '../data/examPracticeData';
import { ATLAS_LOCATIONS } from '../data/mapAtlasData';
import { GALLERY_ITEMS } from '../data/mediaAndStoriesData';
import { REAL_ATLAS_ITEMS } from '../data/realAtlasData';
import { ALL_CHAPTERS } from '../data/syllabusIndex';
import { SubjectId, UserProgress } from '../types/geography';
import { ResilientGeoImage } from './ResilientGeoImage';

type PracticeTab = 'mcq' | 'map_quiz' | 'image_capital' | 'flashcards' | 'analytics';

interface ExamPracticeHubProps {
  initialChapterFilter?: string;
  progress: UserProgress;
  onRecordAnswer: (questionId: string, isCorrect: boolean) => void;
  onRecordQuizSession: (mode: string, score: number, total: number) => void;
  onResetWrongAnswers: () => void;
  onOpenChapter: (chapterId: string) => void;
}

export function ExamPracticeHub({
  initialChapterFilter,
  progress,
  onRecordAnswer,
  onRecordQuizSession,
  onResetWrongAnswers,
  onOpenChapter,
}: ExamPracticeHubProps) {
  const [tab, setTab] = useState<PracticeTab>('mcq');

  // 1. MCQ & PYQ State
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'verified_pyq' | 'practice_mcq' | 'wrong_only'>('all');
  const [chapterFilter, setChapterFilter] = useState<string>(initialChapterFilter || 'all');
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [sessionScore, setSessionScore] = useState({ correct: 0, answered: 0 });

  useEffect(() => {
    if (initialChapterFilter) {
      setTab('mcq');
      setSubjectFilter('all');
      setTypeFilter('all');
      setChapterFilter(initialChapterFilter);
      setQIndex(0);
      setSelectedOption(null);
    } else {
      setChapterFilter('all');
    }
  }, [initialChapterFilter]);

  const filteredQuestions = useMemo(() => {
    return EXAM_QUESTIONS.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      if (typeFilter === 'verified_pyq' && q.verificationType !== 'verified_pyq') return false;
      if (typeFilter === 'practice_mcq' && q.verificationType !== 'practice_mcq') return false;
      if (typeFilter === 'wrong_only' && !progress.wrongQuestionIds.includes(q.id)) return false;
      return true;
    });
  }, [subjectFilter, typeFilter, chapterFilter, progress.wrongQuestionIds]);

  const currentQuestion = filteredQuestions[qIndex % Math.max(filteredQuestions.length, 1)];

  const handleChooseOption = (idx: number) => {
    if (!currentQuestion || selectedOption !== null) return;
    setSelectedOption(idx);
    const ok = idx === currentQuestion.correctIndex;
    onRecordAnswer(currentQuestion.id, ok);
    setSessionScore((s) => {
      const next = { correct: s.correct + (ok ? 1 : 0), answered: s.answered + 1 };
      if (next.answered % 5 === 0) {
        onRecordQuizSession('MCQ अभ्यास', next.correct, next.answered);
      }
      return next;
    });
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setQIndex((i) => (i + 1) % Math.max(filteredQuestions.length, 1));
  };

  // 2. Map Identification Challenge State
  const [mapScope, setMapScope] = useState<'india' | 'world'>('india');
  const mapLocations = useMemo(
    () => ATLAS_LOCATIONS.filter((l) => l.scope === mapScope),
    [mapScope]
  );
  const [mapQuizIdx, setMapQuizIdx] = useState(0);
  const [mapQuizMsg, setMapQuizMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mapQuizScore, setMapQuizScore] = useState({ correct: 0, total: 0 });

  const mapQuizTarget = mapLocations[mapQuizIdx % Math.max(mapLocations.length, 1)];

  const worldFc = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const topo = countries50m as any;
    return feature(topo, topo.objects.countries) as unknown as GeoJSON.FeatureCollection;
  }, []);

  const mapProj = useMemo(() => {
    if (mapScope === 'india') {
      return geoMercator().center([82.5, 22.8]).scale(680).translate([340, 220]);
    }
    return geoNaturalEarth1().scale(130).translate([340, 225]);
  }, [mapScope]);

  const mapPath = useMemo(() => geoPath(mapProj), [mapProj]);

  const handleMapChallengeClick = (locId: string, locName: string) => {
    if (!mapQuizTarget || mapQuizMsg) return;
    const ok = locId === mapQuizTarget.id;
    setMapQuizScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }));
    setMapQuizMsg({
      ok,
      text: ok
        ? `बिल्कुल सही! यह "${mapQuizTarget.nameHi}" (${mapQuizTarget.regionHi}) है।`
        : `गलत स्थल (${locName})। सही उत्तर मानचित्र पर हरे बिंदु पर है — ${mapQuizTarget.nameHi}।`,
    });
  };

  // 3. Image Identification + Country-Capital Drill
  const [imgIdx, setImgIdx] = useState(0);
  const [imgChoice, setImgChoice] = useState<string | null>(null);
  const currentImgQuiz = GALLERY_ITEMS[imgIdx % GALLERY_ITEMS.length];
  const imgOptions = useMemo(() => {
    const others = GALLERY_ITEMS.filter((g) => g.id !== currentImgQuiz.id)
      .slice(0, 3)
      .map((g) => g.titleHi);
    const combined = [currentImgQuiz.titleHi, ...others];
    // deterministic shuffle based on imgIdx
    return combined.sort((a, b) => ((a.length + imgIdx) % 5) - ((b.length + imgIdx) % 5));
  }, [currentImgQuiz, imgIdx]);

  const [capIdx, setCapIdx] = useState(0);
  const [capAnswerShown, setCapAnswerShown] = useState(false);
  const currentCapitalCard = COUNTRY_CAPITALS_DRILL[capIdx % COUNTRY_CAPITALS_DRILL.length];

  // 4. Flashcards State
  const [fcIndex, setFcIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const currentCard = REVISION_FLASHCARDS[fcIndex % REVISION_FLASHCARDS.length];

  // 5. Analytics Helpers
  const subjectStats = useMemo(() => {
    return (['indian', 'physical', 'world'] as SubjectId[]).map((sid) => {
      const qs = EXAM_QUESTIONS.filter((q) => q.subjectId === sid);
      const correct = qs.filter((q) => progress.answeredCorrectIds.includes(q.id)).length;
      const wrong = qs.filter((q) => progress.wrongQuestionIds.includes(q.id)).length;
      const chaptersDone = ALL_CHAPTERS.filter(
        (c) => c.subjectId === sid && progress.completedChapters.includes(c.id)
      ).length;
      const totalCh = ALL_CHAPTERS.filter((c) => c.subjectId === sid).length;
      return { sid, totalQ: qs.length, correct, wrong, chaptersDone, totalCh };
    });
  }, [progress]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="clay-card rounded-[28px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#9E5964] dark:text-[#D9929D] font-medium mb-1">
            SSC CGL व रेलवे NTPC परीक्षा तैयारी · सत्यापित PYQs बनाम अभ्यास प्रश्न स्पष्ट लेबल सहित
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
            प्रतियोगी परीक्षा अभ्यास एवं पुनरावृत्ति केंद्र
          </h1>
        </div>

        {/* Mode Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl clay-inset">
          {[
            { id: 'mcq', label: 'PYQ व MCQ क्विज़', icon: GraduationCap },
            { id: 'map_quiz', label: 'मानचित्र चुनौती', icon: MapPin },
            { id: 'image_capital', label: 'चित्र व राजधानी', icon: ImageIcon },
            { id: 'flashcards', label: 'फ्लैशकार्ड', icon: FlipHorizontal },
            { id: 'analytics', label: 'प्रगति व गलत प्रश्न', icon: Layers },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as PracticeTab)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#FAF7F2] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] shadow-sm'
                    : 'text-[#645C58] dark:text-[#A9A29B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: MCQ & PYQ QUIZ */}
      {tab === 'mcq' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="neu-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'सभी विषय' },
                { id: 'indian', label: 'भारत भूगोल' },
                { id: 'physical', label: 'भौतिक भूगोल' },
                { id: 'world', label: 'विश्व भूगोल' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSubjectFilter(s.id as 'all' | SubjectId);
                    setChapterFilter('all');
                    setQIndex(0);
                    setSelectedOption(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    subjectFilter === s.id
                      ? 'bg-[#8B4D57] text-white dark:bg-[#CE8994] dark:text-[#161719]'
                      : 'bg-[#EFEAE2] dark:bg-[#161719] text-[#5F5852] dark:text-[#A7A098]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: `सभी (${EXAM_QUESTIONS.length})` },
                { id: 'verified_pyq', label: 'केवल सत्यापित PYQs' },
                { id: 'practice_mcq', label: 'NCERT अभ्यास प्रश्न' },
                { id: 'wrong_only', label: `गलत प्रश्न (${progress.wrongQuestionIds.length})` },
              ].map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => {
                    setTypeFilter(tf.id as typeof typeFilter);
                    setChapterFilter('all');
                    setQIndex(0);
                    setSelectedOption(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    typeFilter === tf.id
                      ? 'bg-[#2F6865] text-white dark:bg-[#5FA7A3] dark:text-[#161719]'
                      : 'bg-[#EFEAE2] dark:bg-[#161719] text-[#5F5852] dark:text-[#A7A098]'
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </div>

          {chapterFilter !== 'all' && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl neu-inset text-xs">
              <span className="text-[#1F1D1B] dark:text-[#F2EDE6]">
                अध्याय फ़िल्टर सक्रिय:{' '}
                <strong>
                  {ALL_CHAPTERS.find((c) => c.id === chapterFilter)?.titleHi || chapterFilter}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setChapterFilter('all');
                  setQIndex(0);
                  setSelectedOption(null);
                }}
                className="text-[#8B4D57] dark:text-[#CE8994] font-medium hover:underline cursor-pointer"
              >
                फ़िल्टर हटाएँ (सभी प्रश्न देखें)
              </button>
            </div>
          )}

          {filteredQuestions.length === 0 ? (
            <div className="neu-surface rounded-3xl p-10 text-center space-y-3">
              <p className="text-base font-medium text-[#1F1D1B] dark:text-[#F2EDE6]">
                इस फ़िल्टर के लिए कोई प्रश्न उपलब्ध नहीं है।
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubjectFilter('all');
                  setTypeFilter('all');
                  setChapterFilter('all');
                }}
                className="px-4 py-2 rounded-xl bg-[#8B4D57] text-white text-xs font-medium cursor-pointer"
              >
                सभी प्रश्न दिखाएँ
              </button>
            </div>
          ) : (
            <div className="neu-surface rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className={`font-semibold ${
                    currentQuestion.verificationType === 'verified_pyq'
                      ? 'text-[#8B4D57] dark:text-[#CE8994]'
                      : 'text-[#2F6865] dark:text-[#5FA7A3]'
                  }`}
                >
                  {currentQuestion.examTagHi} · कठिनाई: {currentQuestion.difficulty}
                </span>
                <span className="font-mono-tabular text-[#5F5852] dark:text-[#A7A098]">
                  प्रश्न {(qIndex % filteredQuestions.length) + 1} / {filteredQuestions.length} · सत्र स्कोर:{' '}
                  {sessionScore.correct}/{sessionScore.answered}
                </span>
              </div>

              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#1F1D1B] dark:text-[#F2EDE6] leading-snug">
                {currentQuestion.questionHi}
              </h2>

              <div className="grid grid-cols-1 gap-3">
                {currentQuestion.optionsHi.map((opt, idx) => {
                  const isChosen = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const revealed = selectedOption !== null;
                  let cls =
                    'bg-[#EFEAE2]/70 dark:bg-[#161719]/80 border-[var(--border-hairline)] hover:border-[#8B4D57]/50';
                  if (revealed) {
                    if (isCorrect) {
                      cls =
                        'bg-[#2F6865]/15 dark:bg-[#5FA7A3]/20 border-[#2F6865] dark:border-[#5FA7A3] text-[#1F1D1B] dark:text-[#F2EDE6]';
                    } else if (isChosen) {
                      cls =
                        'bg-[#8B4D57]/15 dark:bg-[#CE8994]/20 border-[#8B4D57] dark:border-[#CE8994]';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleChooseOption(idx)}
                      className={`text-left p-4 rounded-2xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${cls}`}
                    >
                      <span className="text-sm sm:text-base font-medium">
                        <span className="font-mono-tabular mr-2.5 opacity-70">
                          {['A', 'B', 'C', 'D'][idx]}.
                        </span>
                        {opt}
                      </span>
                      {revealed && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-[#2F6865] dark:text-[#5FA7A3] shrink-0" />
                      )}
                      {revealed && isChosen && !isCorrect && (
                        <XCircle className="w-5 h-5 text-[#8B4D57] dark:text-[#CE8994] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="p-5 rounded-2xl neu-inset space-y-2.5">
                  <div className="text-xs font-semibold text-[#2F6865] dark:text-[#5FA7A3]">
                    विस्तृत हिंदी व्याख्या
                  </div>
                  <p className="text-sm text-[#1F1D1B] dark:text-[#F2EDE6] leading-relaxed">
                    {currentQuestion.explanationHi}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenChapter(currentQuestion.chapterId)}
                      className="text-xs font-medium text-[#8B4D57] dark:text-[#CE8994] hover:underline cursor-pointer"
                    >
                      संबंधित अध्याय पढ़ें →
                    </button>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-5 py-2 rounded-xl bg-[#8B4D57] text-white dark:bg-[#CE8994] dark:text-[#161719] text-xs font-medium cursor-pointer"
                    >
                      अगला प्रश्न →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MAP IDENTIFICATION CHALLENGE */}
      {tab === 'map_quiz' && mapQuizTarget && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 neu-surface rounded-3xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMapScope('india');
                    setMapQuizIdx(0);
                    setMapQuizMsg(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    mapScope === 'india'
                      ? 'bg-[#2F6865] text-white dark:bg-[#5FA7A3] dark:text-[#161719]'
                      : 'bg-[#EFEAE2] dark:bg-[#161719]'
                  }`}
                >
                  भारत मानचित्र चुनौती
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMapScope('world');
                    setMapQuizIdx(0);
                    setMapQuizMsg(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    mapScope === 'world'
                      ? 'bg-[#2F6865] text-white dark:bg-[#5FA7A3] dark:text-[#161719]'
                      : 'bg-[#EFEAE2] dark:bg-[#161719]'
                  }`}
                >
                  विश्व मानचित्र चुनौती
                </button>
              </div>
              <div className="text-xs font-mono-tabular text-[#5F5852] dark:text-[#A7A098]">
                सही पहचान: {mapQuizScore.correct}/{mapQuizScore.total}
              </div>
            </div>

            <div className="aspect-[16/10] bg-[#E5EEF1] dark:bg-[#13181C]">
              <svg viewBox="0 0 680 440" className="w-full h-full">
                {worldFc.features.map((f, i) => (
                  <path
                    key={f.id ?? i}
                    d={mapPath(f) || ''}
                    className={
                      String(f.id) === '356' && mapScope === 'india'
                        ? 'fill-[#FBF7F0] dark:fill-[#2B2D30] stroke-[#8B4D57]/60'
                        : 'fill-[#EFEAE0] dark:fill-[#202327] stroke-[#8B8379]/45'
                    }
                    strokeWidth={0.75}
                  />
                ))}

                {mapLocations.map((loc) => {
                  const pt = mapProj([loc.lon, loc.lat]);
                  if (!pt) return null;
                  const isTarget = loc.id === mapQuizTarget.id;
                  const fill =
                    mapQuizMsg && isTarget ? '#15803D' : '#8B4D57';
                  return (
                    <g
                      key={loc.id}
                      transform={`translate(${pt[0]}, ${pt[1]})`}
                      onClick={() => handleMapChallengeClick(loc.id, loc.nameHi)}
                      className="cursor-pointer"
                    >
                      <circle r={mapQuizMsg && isTarget ? 8 : 5.5} fill={fill} stroke="#fff" strokeWidth={1.6} />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="lg:col-span-4 neu-surface rounded-3xl p-6 space-y-4">
            <div className="text-xs text-[#8B4D57] dark:text-[#CE8994] font-medium">
              मानचित्र पहचान प्रश्न
            </div>
            <h2 className="font-editorial text-2xl font-bold text-[#1F1D1B] dark:text-[#F2EDE6]">
              मानचित्र पर "{mapQuizTarget.nameHi}" कहाँ स्थित है?
            </h2>
            <p className="text-xs text-[#5F5852] dark:text-[#A7A098] leading-relaxed">
              संकेत: {mapQuizTarget.regionHi} · {mapQuizTarget.elevationOrMetric || ''}
            </p>

            {mapQuizMsg && (
              <div
                className={`p-4 rounded-2xl text-xs leading-relaxed ${
                  mapQuizMsg.ok
                    ? 'bg-[#2F6865]/15 text-[#2F6865] dark:text-[#5FA7A3]'
                    : 'bg-[#8B4D57]/15 text-[#8B4D57] dark:text-[#CE8994]'
                }`}
              >
                {mapQuizMsg.text}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setMapQuizIdx((i) => i + 1);
                setMapQuizMsg(null);
              }}
              className="w-full py-2.5 rounded-xl bg-[#8B4D57] text-white dark:bg-[#CE8994] dark:text-[#161719] text-xs font-medium cursor-pointer"
            >
              अगला मानचित्र स्थल →
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: IMAGE IDENTIFICATION & COUNTRY-CAPITAL DRILL */}
      {tab === 'image_capital' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          {/* Image Identification */}
          <div className="neu-surface rounded-3xl overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-black/15">
              <ResilientGeoImage
                fallbackSrc={currentImgQuiz.fallbackImage}
                wikimediaFileTitle={currentImgQuiz.wikimediaFileTitle}
                alt="भौगोलिक चित्र पहचान प्रश्न"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-4">
              <div className="text-xs text-[#2F6865] dark:text-[#5FA7A3] font-medium">
                चित्र पहचान प्रश्न · श्रेणी: {currentImgQuiz.category}
              </div>
              <h2 className="font-editorial text-xl font-bold text-[#1F1D1B] dark:text-[#F2EDE6]">
                यह दृश्य किस भौगोलिक स्थल/संरचना को दर्शाता है?
              </h2>
              <p className="text-xs text-[#5F5852] dark:text-[#A7A098]">
                विवरण संकेत: {currentImgQuiz.shortDescHi}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {imgOptions.map((opt) => {
                  const isCorrect = opt === currentImgQuiz.titleHi;
                  const revealed = imgChoice !== null;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={revealed}
                      onClick={() => setImgChoice(opt)}
                      className={`p-3 rounded-xl text-left text-xs font-medium border cursor-pointer ${
                        revealed && isCorrect
                          ? 'bg-[#2F6865]/15 border-[#2F6865] text-[#2F6865] dark:text-[#5FA7A3]'
                          : revealed && imgChoice === opt && !isCorrect
                          ? 'bg-[#8B4D57]/15 border-[#8B4D57] text-[#8B4D57]'
                          : 'bg-[#EFEAE2]/70 dark:bg-[#161719]/70 border-[var(--border-hairline)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setImgIdx((i) => i + 1);
                  setImgChoice(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#8B4D57] text-white dark:bg-[#CE8994] dark:text-[#161719] text-xs font-medium cursor-pointer"
              >
                अगला चित्र प्रश्न →
              </button>
            </div>
          </div>

          {/* Country & Capital Practice */}
          <div className="neu-surface rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="text-xs text-[#9A6430] dark:text-[#D69B5C] font-medium">
                देश एवं राजधानी त्वरित अभ्यास · {currentCapitalCard.continentHi}
              </div>
              <h2 className="font-editorial text-3xl font-bold text-[#1F1D1B] dark:text-[#F2EDE6]">
                {currentCapitalCard.countryHi} की राजधानी क्या है?
              </h2>
              {capAnswerShown ? (
                <div className="p-5 rounded-2xl neu-inset space-y-2">
                  <div className="text-xl font-bold text-[#2F6865] dark:text-[#5FA7A3]">
                    राजधानी: {currentCapitalCard.capitalHi}
                  </div>
                  <p className="text-sm text-[#5F5852] dark:text-[#A7A098]">
                    विशेष तथ्य: {currentCapitalCard.factHi}
                  </p>
                </div>
              ) : (
                <div className="p-5 rounded-2xl neu-inset text-sm text-[#5F5852] dark:text-[#A7A098]">
                  मन में उत्तर सोचें, फिर "उत्तर देखें" बटन दबाएँ।
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setCapAnswerShown((v) => !v)}
                className="px-5 py-2.5 rounded-xl bg-[#2F6865] text-white dark:bg-[#5FA7A3] dark:text-[#161719] text-xs font-medium cursor-pointer"
              >
                {capAnswerShown ? 'उत्तर छिपाएँ' : 'उत्तर देखें'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCapIdx((i) => i + 1);
                  setCapAnswerShown(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#EFEAE2] dark:bg-[#24262A] text-xs font-medium cursor-pointer"
              >
                अगला देश →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: REVISION FLASHCARDS */}
      {tab === 'flashcards' && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-[#5F5852] dark:text-[#A7A098]">
            <span>कार्ड पलटने के लिए क्लिक करें</span>
            <span className="font-mono-tabular">
              {(fcIndex % REVISION_FLASHCARDS.length) + 1} / {REVISION_FLASHCARDS.length}
            </span>
          </div>

          <div
            className="perspective-1000 cursor-pointer"
            onClick={() => setFlipped((f) => !f)}
          >
            <div
              className={`relative w-full min-h-[280px] transition-transform duration-500 preserve-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden neu-surface rounded-3xl p-8 flex flex-col justify-between">
                <div className="text-xs text-[#8B4D57] dark:text-[#CE8994] font-medium">
                  पुनरावृत्ति प्रश्न कार्ड
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1F1D1B] dark:text-[#F2EDE6] leading-snug">
                  {currentCard.frontHi}
                </h2>
                <div className="text-xs text-[#5F5852] dark:text-[#A7A098]">
                  संकेत: {currentCard.hintHi} · (उत्तर देखने के लिए क्लिक करें)
                </div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 neu-surface rounded-3xl p-8 flex flex-col justify-between bg-[#EFEAE2] dark:bg-[#1E2023]">
                <div className="text-xs text-[#2F6865] dark:text-[#5FA7A3] font-medium">
                  सटीक उत्तर एवं सारांश
                </div>
                <p className="text-base sm:text-lg font-medium text-[#1F1D1B] dark:text-[#F2EDE6] leading-relaxed">
                  {currentCard.backHi}
                </p>
                <div className="text-xs text-[#5F5852] dark:text-[#A7A098]">
                  वापस पलटने के लिए क्लिक करें
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setFcIndex((i) => (i - 1 + REVISION_FLASHCARDS.length) % REVISION_FLASHCARDS.length);
              }}
              className="px-4 py-2 rounded-xl bg-[#EFEAE2] dark:bg-[#24262A] text-xs font-medium cursor-pointer"
            >
              ← पिछला कार्ड
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setFcIndex((i) => (i + 1) % REVISION_FLASHCARDS.length);
              }}
              className="px-4 py-2 rounded-xl bg-[#8B4D57] text-white dark:bg-[#CE8994] dark:text-[#161719] text-xs font-medium cursor-pointer"
            >
              अगला कार्ड →
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: PROGRESS, WEAK TOPICS, BOOKMARKS & WRONG ANSWERS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          {/* Subject Accuracy & Weak Topic Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {subjectStats.map((st) => {
              const title =
                st.sid === 'indian'
                  ? 'भारत का भूगोल'
                  : st.sid === 'physical'
                  ? 'भौतिक भूगोल'
                  : 'विश्व का भूगोल';
              const isWeak = st.wrong > st.correct;
              return (
                <div key={st.sid} className="neu-surface rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#1F1D1B] dark:text-[#F2EDE6]">
                      {title}
                    </h3>
                    <span
                      className={`text-xs font-medium ${
                        isWeak
                          ? 'text-[#8B4D57] dark:text-[#CE8994]'
                          : 'text-[#2F6865] dark:text-[#5FA7A3]'
                      }`}
                    >
                      {isWeak ? 'पुनरावृत्ति आवश्यक' : 'संतुलित प्रगति'}
                    </span>
                  </div>
                  <div className="text-xs text-[#5F5852] dark:text-[#A7A098] space-y-1 font-mono-tabular">
                    <div>पूर्ण अध्याय: {st.chaptersDone} / {st.totalCh}</div>
                    <div>सही उत्तर: {st.correct} · गलत उत्तर: {st.wrong}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Wrong Answers Review */}
            <div className="neu-surface rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-xl font-bold text-[#1F1D1B] dark:text-[#F2EDE6] flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-[#8B4D57] dark:text-[#CE8994]" />
                  <span>गलत उत्तर समीक्षा ({progress.wrongQuestionIds.length})</span>
                </h3>
                {progress.wrongQuestionIds.length > 0 && (
                  <button
                    type="button"
                    onClick={onResetWrongAnswers}
                    className="inline-flex items-center gap-1 text-xs text-[#5F5852] hover:text-[#1F1D1B] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>सूची साफ़ करें</span>
                  </button>
                )}
              </div>

              {progress.wrongQuestionIds.length === 0 ? (
                <p className="text-sm text-[#5F5852] dark:text-[#A7A098]">
                  अभी कोई गलत उत्तर संचित नहीं है। प्रश्नोत्तरी हल करने पर गलत प्रश्न यहाँ स्वतः सहेजे जाएँगे।
                </p>
              ) : (
                <div className="space-y-3">
                  {progress.wrongQuestionIds.map((qid) => {
                    const q = EXAM_QUESTIONS.find((item) => item.id === qid);
                    if (!q) return null;
                    return (
                      <div key={qid} className="p-4 rounded-2xl neu-inset space-y-1.5">
                        <div className="text-sm font-semibold text-[#1F1D1B] dark:text-[#F2EDE6]">
                          {q.questionHi}
                        </div>
                        <div className="text-xs text-[#2F6865] dark:text-[#5FA7A3] font-medium">
                          सही उत्तर: {q.optionsHi[q.correctIndex]}
                        </div>
                        <p className="text-xs text-[#5F5852] dark:text-[#A7A098]">{q.explanationHi}</p>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setTypeFilter('wrong_only');
                      setTab('mcq');
                      setQIndex(0);
                      setSelectedOption(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8B4D57] text-white dark:bg-[#CE8994] dark:text-[#161719] text-xs font-medium cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>गलत प्रश्नों का पुनः अभ्यास करें</span>
                  </button>
                </div>
              )}
            </div>

            {/* Bookmarks List */}
            <div className="neu-surface rounded-3xl p-6 space-y-4">
              <h3 className="font-editorial text-xl font-bold text-[#1F1D1B] dark:text-[#F2EDE6] flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-[#2F6865] dark:text-[#5FA7A3]" />
                <span>सहेजे गए बुकमार्क</span>
              </h3>

              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#5F5852] dark:text-[#A7A098]">
                  अध्याय ({progress.bookmarks.chapters.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {progress.bookmarks.chapters.map((cid) => {
                    const ch = ALL_CHAPTERS.find((c) => c.id === cid);
                    if (!ch) return null;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => onOpenChapter(cid)}
                        className="px-3 py-1.5 rounded-lg bg-[#EFEAE2] dark:bg-[#161719] text-xs font-medium hover:text-[#8B4D57] cursor-pointer"
                      >
                        {ch.number}. {ch.titleHi}
                      </button>
                    );
                  })}
                </div>

                <div className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B] pt-2">
                  मानचित्र स्थल ({progress.bookmarks.locations.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {progress.bookmarks.locations.map((lid) => {
                    const loc = ATLAS_LOCATIONS.find((l) => l.id === lid);
                    if (!loc) return null;
                    return (
                      <span
                        key={lid}
                        className="text-xs text-[#54806F] dark:text-[#7FB39D] inline-flex items-center gap-1"
                      >
                        <Compass className="w-3 h-3" />
                        {loc.nameHi}
                      </span>
                    );
                  })}
                </div>

                <div className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B] pt-2">
                  सहेजे गए वास्तविक एटलस मानचित्र ({progress.bookmarks.realAtlas.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {progress.bookmarks.realAtlas.map((aid) => {
                    const item = REAL_ATLAS_ITEMS.find((i) => i.id === aid);
                    if (!item) return null;
                    return (
                      <span
                        key={aid}
                        className="text-xs text-[#75659B] dark:text-[#B5A6DF]"
                      >
                        • {item.titleHi}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
