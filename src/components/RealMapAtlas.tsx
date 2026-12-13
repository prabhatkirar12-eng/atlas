import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Globe2,
  Grid3X3,
  Layers,
  Search,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  getRelatedAtlasItems,
  REAL_ATLAS_COLLECTIONS,
  REAL_ATLAS_DOMAIN_META,
  REAL_ATLAS_ITEMS,
} from '../data/realAtlasData';
import { RealAtlasDomain, RealAtlasItem, UserProgress } from '../types/geography';
import { ProImageViewerModal, ProViewerSlide } from './ProImageViewerModal';

interface RealMapAtlasProps {
  initialItemId?: string;
  initialDomain?: 'all' | RealAtlasDomain;
  progress: UserProgress;
  onToggleBookmark: (atlasId: string) => void;
  onOpenChapter: (chapterId: string) => void;
  onRecordRecent: (item: RealAtlasItem) => void;
}

const DOMAIN_LABELS: Record<RealAtlasDomain, string> = {
  india: 'भारत भूगोल',
  world: 'विश्व भूगोल',
  physical: 'भौतिक भूगोल',
  human: 'मानव भूगोल',
};

const PAGE_SIZE = 24;

function toViewerSlide(item: RealAtlasItem): ProViewerSlide {
  return {
    id: item.id,
    titleHi: item.titleHi,
    techTitle: item.techTitle,
    descriptionHi: item.descriptionHi,
    regionHi: item.regionHi,
    categoryHi: item.categoryHi,
    domainLabelHi: DOMAIN_LABELS[item.domain],
    thumbUrl: item.thumbUrl,
    originalUrl: item.originalUrl,
    width: item.width,
    height: item.height,
    sourceName: item.sourceName,
    sourceUrl: item.sourceUrl,
    author: item.author,
    license: item.license,
    chapterId: item.chapterId,
    sscRelevant: item.sscRelevant,
  };
}

function AtlasThumbCard({
  item,
  bookmarked,
  onOpen,
  onToggleBookmark,
}: {
  item: RealAtlasItem;
  bookmarked: boolean;
  onOpen: () => void;
  onToggleBookmark: () => void;
}) {
  const [src, setSrc] = useState(item.thumbUrl);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retried, setRetried] = useState(false);

  return (
    <article className="clay-card rounded-[24px] overflow-hidden flex flex-col group transition-transform duration-200 hover:-translate-y-1">
      <button
        type="button"
        onClick={onOpen}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE8DE] dark:bg-[#191A20] cursor-pointer text-left"
      >
        {!loaded && !failed && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#EFE8DE] dark:bg-[#1E1F25] animate-pulse"
          />
        )}

        {failed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center clay-tint-lavender text-[#645C58] dark:text-[#A9A29B]">
            <Globe2 className="w-8 h-8 mb-2 opacity-65 text-[#9E5964] dark:text-[#D9929D]" />
            <span className="text-xs leading-snug line-clamp-2">{item.titleHi}</span>
          </div>
        ) : (
          <img
            src={src}
            alt={item.titleHi}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => {
              if (src !== item.originalUrl && item.originalUrl) {
                setSrc(item.originalUrl);
              } else if (!retried) {
                setRetried(true);
                window.setTimeout(() => {
                  setSrc(`${item.thumbUrl}${item.thumbUrl.includes('?') ? '&' : '?'}r=1`);
                }, 1400);
              } else {
                setFailed(true);
              }
            }}
            className={`w-full h-full object-cover group-hover:scale-[1.03] transition-all duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        <div className="absolute bottom-2.5 right-2.5 p-2 rounded-xl glass-panel text-[#231F20] dark:text-[#F3EFE9] opacity-85 group-hover:opacity-100 transition-opacity">
          <ZoomIn className="w-4 h-4" />
        </div>
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="text-[11px] text-[#645C58] dark:text-[#A9A29B] flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#9E5964] dark:text-[#D9929D]">
              {DOMAIN_LABELS[item.domain]}
            </span>
            <span aria-hidden="true">·</span>
            <span>{item.categoryHi}</span>
          </div>

          <button
            type="button"
            onClick={onOpen}
            className="text-left text-base font-bold text-[#231F20] dark:text-[#F3EFE9] leading-snug line-clamp-2 hover:text-[#9E5964] dark:hover:text-[#D9929D] cursor-pointer"
          >
            {item.titleHi}
          </button>

          <p className="text-xs text-[#645C58] dark:text-[#A9A29B] line-clamp-2 leading-relaxed">
            {item.regionHi} · {item.sourceName}
          </p>
        </div>

        <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 text-[11px] text-[#645C58] dark:text-[#A9A29B]">
          <span className="font-mono-tabular">
            {item.width}×{item.height} px · {item.license}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark();
            }}
            aria-label="मानचित्र बुकमार्क करें"
            className="p-1.5 rounded-xl clay-inset hover:text-[#9E5964] dark:hover:text-[#D9929D] cursor-pointer"
          >
            {bookmarked ? (
              <BookmarkCheck className="w-4 h-4 text-[#9E5964] dark:text-[#D9929D]" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function RealMapAtlas({
  initialItemId,
  initialDomain = 'all',
  progress,
  onToggleBookmark,
  onOpenChapter,
  onRecordRecent,
}: RealMapAtlasProps) {
  const [viewMode, setViewMode] = useState<'gallery' | 'collections'>('gallery');
  const [domainFilter, setDomainFilter] = useState<'all' | RealAtlasDomain>(initialDomain);
  const [categoryFilter, setCategoryFilter] = useState<string>('सभी');
  const [sscOnly, setSscOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  useEffect(() => {
    setDomainFilter(initialDomain);
    setCategoryFilter('सभी');
    setPage(1);
  }, [initialDomain]);

  useEffect(() => {
    if (initialItemId) {
      const idx = REAL_ATLAS_ITEMS.findIndex((i) => i.id === initialItemId);
      if (idx >= 0) {
        setDomainFilter('all');
        setCategoryFilter('सभी');
        setSscOnly(false);
        setSearchQuery('');
        setViewerIndex(idx);
      }
    }
  }, [initialItemId]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    for (const item of REAL_ATLAS_ITEMS) {
      if (domainFilter === 'all' || item.domain === domainFilter) {
        set.add(item.categoryHi);
      }
    }
    return Array.from(set);
  }, [domainFilter]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return REAL_ATLAS_ITEMS.filter((item) => {
      if (domainFilter !== 'all' && item.domain !== domainFilter) return false;
      if (categoryFilter !== 'सभी' && item.categoryHi !== categoryFilter) return false;
      if (sscOnly && !item.sscRelevant) return false;
      if (q) {
        const match =
          item.titleHi.toLowerCase().includes(q) ||
          item.techTitle.toLowerCase().includes(q) ||
          item.regionHi.toLowerCase().includes(q) ||
          item.categoryHi.toLowerCase().includes(q) ||
          item.sourceName.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [domainFilter, categoryFilter, sscOnly, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = useMemo(
    () => filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredItems, safePage]
  );

  const viewerSlides = useMemo(() => filteredItems.map(toViewerSlide), [filteredItems]);
  const activeSlideItem = viewerIndex !== null ? filteredItems[viewerIndex] : undefined;
  const relatedSlides = useMemo(
    () => (activeSlideItem ? getRelatedAtlasItems(activeSlideItem, 6).map(toViewerSlide) : []),
    [activeSlideItem]
  );

  const domainCounts = useMemo(() => {
    return {
      all: REAL_ATLAS_ITEMS.length,
      india: REAL_ATLAS_ITEMS.filter((i) => i.domain === 'india').length,
      world: REAL_ATLAS_ITEMS.filter((i) => i.domain === 'world').length,
      physical: REAL_ATLAS_ITEMS.filter((i) => i.domain === 'physical').length,
      human: REAL_ATLAS_ITEMS.filter((i) => i.domain === 'human').length,
    };
  }, []);

  const openCollectionPage = (domain: RealAtlasDomain, categoryHi: string) => {
    setDomainFilter(domain);
    setCategoryFilter(categoryHi);
    setViewMode('gallery');
    setPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      {/* Header Bento */}
      <div className="clay-card rounded-[28px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-medium text-[#9E5964] dark:text-[#D9929D]">
            सत्यापित वास्तविक मानचित्र व उपग्रह संग्रह · Wikimedia Commons · NASA Earth Observatory · USGS · CIA
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
            वास्तविक भूगोल मानचित्र एटलस ({REAL_ATLAS_ITEMS.length} सत्यापित छवियाँ)
          </h1>
          <p className="text-sm sm:text-base text-[#645C58] dark:text-[#A9A29B] leading-relaxed">
            प्रत्येक मानचित्र व उपग्रह दृश्य वास्तविक प्रकाशित स्रोत से संकलित है — किसी भी मानचित्र पर क्लिक करके माउस-व्हील ज़ूम, ड्रैग-पैन, मूल रिज़ॉल्यूशन, स्रोत व लाइसेंस विवरण सहित देखें।
          </p>
        </div>

        {/* View Mode Switcher (Gallery vs Curated Collections) */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl clay-inset shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('gallery')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              viewMode === 'gallery'
                ? 'bg-[#FAF7F2] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] shadow-sm'
                : 'text-[#645C58] dark:text-[#A9A29B]'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>सभी मानचित्र ({filteredItems.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('collections')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              viewMode === 'collections'
                ? 'bg-[#FAF7F2] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] shadow-sm'
                : 'text-[#645C58] dark:text-[#A9A29B]'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>संग्रह पृष्ठ ({REAL_ATLAS_COLLECTIONS.length})</span>
          </button>
        </div>
      </div>

      {/* COLLECTIONS PAGE VIEW */}
      {viewMode === 'collections' && (
        <div className="space-y-8">
          {REAL_ATLAS_DOMAIN_META.map((dom) => {
            const cols = REAL_ATLAS_COLLECTIONS.filter((c) => c.domain === dom.id);
            return (
              <section key={dom.id} className="space-y-4">
                <div className="border-b border-[var(--border-hairline)] pb-3 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className={`font-editorial text-2xl font-bold ${dom.accentClass}`}>
                      {dom.titleHi}
                    </h2>
                    <p className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-0.5">
                      {dom.subtitleHi}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDomainFilter(dom.id);
                      setCategoryFilter('सभी');
                      setViewMode('gallery');
                      setPage(1);
                    }}
                    className="text-xs font-medium text-[#9E5964] dark:text-[#D9929D] hover:underline cursor-pointer"
                  >
                    इस खंड के सभी मानचित्र देखें →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {cols.map((col) => (
                    <button
                      key={`${col.domain}-${col.categoryHi}`}
                      type="button"
                      onClick={() => openCollectionPage(col.domain, col.categoryHi)}
                      className="text-left clay-card rounded-[24px] overflow-hidden group hover:-translate-y-1 transition-transform cursor-pointer flex flex-col"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFE8DE] dark:bg-[#191A20]">
                        <img
                          src={col.coverItem.thumbUrl}
                          alt={col.categoryHi}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-5 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-base font-bold text-[#231F20] dark:text-[#F3EFE9]">
                            {col.categoryHi}
                          </div>
                          <div className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-0.5">
                            {DOMAIN_LABELS[col.domain]} ·{' '}
                            <span className="font-mono-tabular">{col.count}</span> मानचित्र
                          </div>
                        </div>
                        <Layers className="w-5 h-5 text-[#9E5964] dark:text-[#D9929D] shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* SEARCHABLE & FILTERABLE GALLERY VIEW */}
      {viewMode === 'gallery' && (
        <div className="space-y-6">
          {/* Domain Tabs + Search + SSC Filter */}
          <div className="glass-panel rounded-[24px] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* 4 Domain Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `सभी (${domainCounts.all})` },
                    { id: 'india', label: `भारत भूगोल (${domainCounts.india})` },
                    { id: 'world', label: `विश्व भूगोल (${domainCounts.world})` },
                    { id: 'physical', label: `भौतिक भूगोल (${domainCounts.physical})` },
                    { id: 'human', label: `मानव भूगोल (${domainCounts.human})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setDomainFilter(tab.id);
                      setCategoryFilter('सभी');
                      setPage(1);
                    }}
                    className={`clay-btn px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${
                      domainFilter === tab.id
                        ? 'bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519]'
                        : 'bg-[#F0EAE0] dark:bg-[#24252D] text-[#645C58] dark:text-[#A9A29B]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search + SSC Toggle */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                <div className="relative flex-1 sm:w-72">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#645C58] dark:text-[#A9A29B]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="शीर्षक, क्षेत्र, नदी, NASA, USGS खोजें..."
                    className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl clay-inset text-[#231F20] dark:text-[#F3EFE9] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSscOnly((v) => !v);
                    setPage(1);
                  }}
                  className={`clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${
                    sscOnly
                      ? 'bg-[#54806F] text-white dark:bg-[#7FB39D] dark:text-[#151519]'
                      : 'bg-[#E3EDE7] dark:bg-[#1E2824] text-[#231F20] dark:text-[#F3EFE9]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>SSC / NTPC प्रमुख</span>
                </button>
              </div>
            </div>

            {/* Category Horizontal Filter Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('सभी');
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === 'सभी'
                    ? 'bg-[#75659B] text-white dark:bg-[#B5A6DF] dark:text-[#151519]'
                    : 'clay-inset text-[#645C58] dark:text-[#A9A29B]'
                }`}
              >
                सभी श्रेणियाँ
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#75659B] text-white dark:bg-[#B5A6DF] dark:text-[#151519]'
                      : 'clay-inset text-[#645C58] dark:text-[#A9A29B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Results Count & Active Collection Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#645C58] dark:text-[#A9A29B] px-1">
            <span>
              प्रदर्शित मानचित्र:{' '}
              <strong className="font-mono-tabular text-[#231F20] dark:text-[#F3EFE9]">
                {filteredItems.length}
              </strong>{' '}
              (पृष्ठ <span className="font-mono-tabular">{safePage}</span> /{' '}
              <span className="font-mono-tabular">{totalPages}</span>)
            </span>
            {(categoryFilter !== 'सभी' || domainFilter !== 'all' || sscOnly || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setDomainFilter('all');
                  setCategoryFilter('सभी');
                  setSscOnly(false);
                  setSearchQuery('');
                  setPage(1);
                }}
                className="text-[#9E5964] dark:text-[#D9929D] font-medium hover:underline cursor-pointer"
              >
                सभी फ़िल्टर रीसेट करें
              </button>
            )}
          </div>

          {/* Paged Large-Thumbnail Grid */}
          {pagedItems.length === 0 ? (
            <div className="clay-card rounded-[28px] p-12 text-center space-y-3">
              <p className="text-base font-semibold text-[#231F20] dark:text-[#F3EFE9]">
                चयनित फ़िल्टर के लिए कोई मानचित्र नहीं मिला।
              </p>
              <button
                type="button"
                onClick={() => {
                  setDomainFilter('all');
                  setCategoryFilter('सभी');
                  setSscOnly(false);
                  setSearchQuery('');
                }}
                className="clay-btn px-5 py-2.5 rounded-xl bg-[#9E5964] text-white text-xs font-medium cursor-pointer"
              >
                सभी {REAL_ATLAS_ITEMS.length} मानचित्र दिखाएँ
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pagedItems.map((item, localIdx) => {
                const globalFilteredIdx = (safePage - 1) * PAGE_SIZE + localIdx;
                return (
                  <AtlasThumbCard
                    key={item.id}
                    item={item}
                    bookmarked={progress.bookmarks.realAtlas.includes(item.id)}
                    onToggleBookmark={() => onToggleBookmark(item.id)}
                    onOpen={() => {
                      onRecordRecent(item);
                      setViewerIndex(globalFilteredIdx);
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="clay-btn inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#F0EAE0] dark:bg-[#24252D] text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>पिछला पृष्ठ</span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => {
                      setPage(pNum);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-9 h-9 rounded-xl text-xs font-mono-tabular font-medium cursor-pointer transition-colors ${
                      pNum === safePage
                        ? 'bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519]'
                        : 'clay-inset text-[#645C58] dark:text-[#A9A29B] hover:text-[#231F20]'
                    }`}
                  >
                    {pNum}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="clay-btn inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#F0EAE0] dark:bg-[#24252D] text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                <span>अगला पृष्ठ</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* PRO ZOOMABLE & PANNABLE IMAGE VIEWER */}
      {viewerIndex !== null && filteredItems[viewerIndex] && (
        <ProImageViewerModal
          slides={viewerSlides}
          currentIndex={viewerIndex}
          onChangeIndex={(nextIdx) => {
            setViewerIndex(nextIdx);
            if (filteredItems[nextIdx]) onRecordRecent(filteredItems[nextIdx]);
          }}
          onClose={() => setViewerIndex(null)}
          onOpenChapter={onOpenChapter}
          isBookmarked={(id) => progress.bookmarks.realAtlas.includes(id)}
          onToggleBookmark={onToggleBookmark}
          relatedSlides={relatedSlides}
          onSelectRelated={(relSlide) => {
            const idx = filteredItems.findIndex((i) => i.id === relSlide.id);
            if (idx >= 0) {
              setViewerIndex(idx);
            } else {
              setDomainFilter('all');
              setCategoryFilter('सभी');
              setSscOnly(false);
              setSearchQuery('');
              const allIdx = REAL_ATLAS_ITEMS.findIndex((i) => i.id === relSlide.id);
              if (allIdx >= 0) setViewerIndex(allIdx);
            }
          }}
        />
      )}
    </div>
  );
}
