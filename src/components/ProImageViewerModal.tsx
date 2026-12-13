import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe2,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface ProViewerSlide {
  id: string;
  titleHi: string;
  techTitle?: string;
  descriptionHi: string;
  regionHi?: string;
  categoryHi?: string;
  domainLabelHi?: string;
  thumbUrl: string;
  originalUrl: string;
  fallbackUrl?: string;
  width?: number;
  height?: number;
  sourceName: string;
  sourceUrl?: string;
  author?: string;
  license?: string;
  chapterId?: string;
  sscRelevant?: boolean;
}

interface ProImageViewerModalProps {
  slides: ProViewerSlide[];
  currentIndex: number;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
  onOpenChapter?: (chapterId: string) => void;
  isBookmarked?: (id: string) => boolean;
  onToggleBookmark?: (id: string) => void;
  relatedSlides?: ProViewerSlide[];
  onSelectRelated?: (slide: ProViewerSlide) => void;
}

export function ProImageViewerModal({
  slides,
  currentIndex,
  onChangeIndex,
  onClose,
  onOpenChapter,
  isBookmarked,
  onToggleBookmark,
  relatedSlides = [],
  onSelectRelated,
}: ProImageViewerModalProps) {
  const slide = slides[currentIndex];
  const modalRootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const [useOriginalRes, setUseOriginalRes] = useState(false);
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [activeSrc, setActiveSrc] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync source and reset zoom when slide changes
  useEffect(() => {
    if (!slide) return;
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setUseOriginalRes(false);
    setImgStatus('loading');
    setActiveSrc(slide.thumbUrl || slide.originalUrl);
  }, [slide?.id]);

  // Switch between fast high-res thumb and full original resolution
  useEffect(() => {
    if (!slide) return;
    const nextUrl = useOriginalRes ? slide.originalUrl : slide.thumbUrl || slide.originalUrl;
    if (nextUrl && nextUrl !== activeSrc) {
      setImgStatus('loading');
      setActiveSrc(nextUrl);
    }
  }, [useOriginalRes]);

  // Non-passive mouse wheel zoom centered on stage
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 0.85;
      setScale((prev) => Math.min(5, Math.max(0.5, Number((prev * factor).toFixed(2)))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Keyboard shortcuts (Esc, Left, Right, +/-)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight' && slides.length > 1) {
        onChangeIndex((currentIndex + 1) % slides.length);
      } else if (e.key === 'ArrowLeft' && slides.length > 1) {
        onChangeIndex((currentIndex - 1 + slides.length) % slides.length);
      } else if (e.key === '+' || e.key === '=') {
        setScale((s) => Math.min(5, Number((s * 1.25).toFixed(2))));
      } else if (e.key === '-') {
        setScale((s) => Math.max(0.5, Number((s * 0.8).toFixed(2))));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentIndex, slides.length, onChangeIndex, onClose]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  if (!slide) return null;

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && modalRootRef.current?.requestFullscreen) {
        await modalRootRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        setIsFullscreen((v) => !v);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging || !dragStartRef.current) return;
    setOffset({
      x: dragStartRef.current.ox + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.oy + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleImageError = () => {
    if (activeSrc !== slide.originalUrl && slide.originalUrl) {
      setActiveSrc(slide.originalUrl);
    } else if (slide.fallbackUrl && activeSrc !== slide.fallbackUrl) {
      setActiveSrc(slide.fallbackUrl);
    } else {
      setImgStatus('error');
    }
  };

  const bookmarked = isBookmarked ? isBookmarked(slide.id) : false;

  return (
    <div
      ref={modalRootRef}
      role="dialog"
      aria-modal="true"
      aria-label={slide.titleHi}
      className="fixed inset-0 z-50 bg-[#121216]/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5"
      onClick={onClose}
    >
      <div
        className={`w-full ${
          isFullscreen ? 'h-full max-w-none rounded-none' : 'max-w-7xl max-h-[94vh] rounded-[28px]'
        } glass-panel overflow-hidden flex flex-col lg:flex-row`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* LEFT / MAIN ZOOMABLE & PANNABLE IMAGE STAGE */}
        <div className="relative flex-1 min-h-[340px] sm:min-h-[480px] lg:min-h-[620px] bg-[#14151A] flex flex-col overflow-hidden">
          {/* Top Glass HUD Toolbar */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#1A1B22]/85 backdrop-blur-xl border-b border-white/10 text-xs text-[#F3EFE9]">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.5, Number((s * 0.8).toFixed(2))))}
                aria-label="ज़ूम आउट"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono-tabular px-2 min-w-[54px] text-center">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(5, Number((s * 1.25).toFixed(2))))}
                aria-label="ज़ूम इन"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setScale(1);
                  setOffset({ x: 0, y: 0 });
                }}
                aria-label="रीसेट ज़ूम"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">रीसेट</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {slide.originalUrl && slide.originalUrl !== slide.thumbUrl && (
                <button
                  type="button"
                  onClick={() => setUseOriginalRes((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium cursor-pointer transition-colors ${
                    useOriginalRes
                      ? 'bg-[#7FB39D] text-[#151519]'
                      : 'bg-white/10 hover:bg-white/20 text-[#F3EFE9]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{useOriginalRes ? 'मूल रिज़ॉल्यूशन सक्रिय' : 'मूल रिज़ॉल्यूशन देखें'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="पूर्ण स्क्रीन"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="बंद करें"
                className="p-2 rounded-xl bg-[#D9929D]/25 hover:bg-[#D9929D]/40 text-[#F3EFE9] cursor-pointer transition-colors lg:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Pan & Wheel-Zoom Viewport */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="relative flex-1 overflow-hidden flex items-center justify-center select-none touch-none"
            style={{ cursor: dragging ? 'grabbing' : 'grab' }}
          >
            {imgStatus === 'loading' && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#14151A]/75 text-[#F3EFE9] gap-2 pointer-events-none">
                <RefreshCw className="w-6 h-6 animate-spin text-[#D9929D]" />
                <span className="text-xs">उच्च-रिज़ॉल्यूशन मानचित्र लोड हो रहा है...</span>
              </div>
            )}

            {imgStatus === 'error' ? (
              <div className="flex flex-col items-center justify-center text-center p-8 text-[#D5CFC6] space-y-3">
                <Globe2 className="w-10 h-10 opacity-60 text-[#D9929D]" />
                <p className="text-sm max-w-md">
                  बाहरी सर्वर से छवि लोड करने में अस्थायी विलंब हुआ। कृपया पुनः प्रयास करें या मूल स्रोत पृष्ठ खोलें।
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setImgStatus('loading');
                      setActiveSrc(`${slide.thumbUrl}?retry=${Date.now()}`);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#D9929D] text-[#151519] text-xs font-semibold cursor-pointer"
                  >
                    पुनः लोड करें
                  </button>
                  {slide.sourceUrl && (
                    <a
                      href={slide.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-xl bg-white/10 text-xs text-white hover:bg-white/20"
                    >
                      Wikimedia पर देखें
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <img
                src={activeSrc}
                alt={slide.titleHi}
                referrerPolicy="no-referrer"
                draggable={false}
                onLoad={() => setImgStatus('loaded')}
                onError={handleImageError}
                className="max-w-[92%] max-h-[86%] object-contain transition-transform duration-75 ease-out"
                style={{
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                }}
              />
            )}

            {/* Prev / Next Floating Controls */}
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onChangeIndex((currentIndex - 1 + slides.length) % slides.length)}
                  aria-label="पिछला मानचित्र"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-2xl bg-[#1A1B22]/80 hover:bg-[#1A1B22] border border-white/15 text-white cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeIndex((currentIndex + 1) % slides.length)}
                  aria-label="अगला मानचित्र"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-2xl bg-[#1A1B22]/80 hover:bg-[#1A1B22] border border-white/15 text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Hints & Index Strip */}
          <div className="px-4 py-2.5 bg-[#1A1B22]/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B8B2AA]">
            <span>माउस व्हील से ज़ूम करें · ड्रैग करके खिसकाएँ · ← / → से बदलें</span>
            <span className="font-mono-tabular">
              {currentIndex + 1} / {slides.length}
              {slide.width && slide.height ? ` · ${slide.width} × ${slide.height} px` : ''}
            </span>
          </div>
        </div>

        {/* RIGHT INSPECTOR SIDEBAR (Glassmorphic + Claymorphic details) */}
        <aside className="w-full lg:w-[390px] xl:w-[420px] shrink-0 bg-[#FAF7F2]/95 dark:bg-[#1C1D24]/95 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] p-5 sm:p-6 overflow-y-auto space-y-5 max-h-[42vh] lg:max-h-none">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[#9E5964] dark:text-[#D9929D]">
                {[slide.domainLabelHi, slide.categoryHi].filter(Boolean).join(' · ')}
              </div>
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#231F20] dark:text-[#F3EFE9] leading-snug">
                {slide.titleHi}
              </h2>
              {slide.techTitle && (
                <p className="text-xs font-mono-tabular text-[#645C58] dark:text-[#A9A29B]">
                  {slide.techTitle}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="व्यूअर बंद करें"
              className="hidden lg:inline-flex p-2 rounded-xl clay-inset text-[#231F20] dark:text-[#F3EFE9] hover:text-[#9E5964] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-[#231F20]/90 dark:text-[#F3EFE9]/90 leading-relaxed">
            {slide.descriptionHi}
          </p>

          {/* Source & Attribution Box */}
          <div className="p-4 rounded-2xl clay-inset space-y-2 text-xs text-[#645C58] dark:text-[#A9A29B]">
            {slide.regionHi && (
              <div>
                <strong className="text-[#231F20] dark:text-[#F3EFE9]">भौगोलिक क्षेत्र:</strong> {slide.regionHi}
              </div>
            )}
            <div>
              <strong className="text-[#231F20] dark:text-[#F3EFE9]">स्रोत:</strong> {slide.sourceName}
            </div>
            {slide.author && (
              <div>
                <strong className="text-[#231F20] dark:text-[#F3EFE9]">निर्माता / एजेंसी:</strong> {slide.author}
              </div>
            )}
            {slide.license && (
              <div>
                <strong className="text-[#231F20] dark:text-[#F3EFE9]">लाइसेंस:</strong> {slide.license}
              </div>
            )}
            {slide.sscRelevant && (
              <div className="text-[#54806F] dark:text-[#7FB39D] font-semibold">
                SSC CGL व रेलवे NTPC परीक्षा के लिए प्रमुख मानचित्र
              </div>
            )}
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-2.5">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={() => onToggleBookmark(slide.id)}
                className="clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F0EAE0] dark:bg-[#262730] text-xs font-medium text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
              >
                {bookmarked ? (
                  <BookmarkCheck className="w-4 h-4 text-[#9E5964] dark:text-[#D9929D]" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
                <span>{bookmarked ? 'सहेजा गया' : 'बुकमार्क करें'}</span>
              </button>
            )}

            {slide.chapterId && onOpenChapter && (
              <button
                type="button"
                onClick={() => {
                  onOpenChapter(slide.chapterId!);
                  onClose();
                }}
                className="clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519] text-xs font-medium cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>संबंधित अध्याय पढ़ें</span>
              </button>
            )}

            {slide.sourceUrl && (
              <a
                href={slide.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E3EDE7] dark:bg-[#1E2824] text-[#231F20] dark:text-[#F3EFE9] text-xs font-medium"
              >
                <span>स्रोत पृष्ठ</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Related Maps Strip */}
          {relatedSlides.length > 0 && (
            <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
              <div className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B]">
                संबंधित मानचित्र व संग्रह ({relatedSlides.length})
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {relatedSlides.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectRelated?.(rel)}
                    className="text-left rounded-xl overflow-hidden clay-card p-1.5 hover:scale-[1.02] transition-transform cursor-pointer"
                  >
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-black/10">
                      <img
                        src={rel.thumbUrl}
                        alt={rel.titleHi}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-1.5 text-[11px] font-medium text-[#231F20] dark:text-[#F3EFE9] line-clamp-2 leading-snug">
                      {rel.titleHi}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
