/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ExamPracticeHub } from './components/ExamPracticeHub';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { HomePage } from './components/HomePage';
import { InteractiveMapAtlas } from './components/InteractiveMapAtlas';
import { Navbar } from './components/Navbar';
import { RealMapAtlas } from './components/RealMapAtlas';
import { SatelliteAndGallery } from './components/SatelliteAndGallery';
import { SyllabusExplorer } from './components/SyllabusExplorer';
import { ThreeDEarthExplorer } from './components/ThreeDEarthExplorer';
import { VisualStorytelling } from './components/VisualStorytelling';
import { ALL_CHAPTERS } from './data/syllabusIndex';
import { ATLAS_LOCATIONS } from './data/mapAtlasData';
import { VISUAL_STORIES } from './data/mediaAndStoriesData';
import { REAL_ATLAS_ITEMS } from './data/realAtlasData';
import { useAtlasProgress } from './hooks/useAtlasProgress';
import {
  AtlasLocation,
  MapCollectionId,
  RealAtlasDomain,
  SubjectId,
  ViewId,
} from './types/geography';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('bhugol_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [activeView, setActiveView] = useState<ViewId>('home');
  const [searchOpen, setSearchOpen] = useState(false);

  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId>('indian');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('ind-03');
  const [selectedMapCollectionId, setSelectedMapCollectionId] =
    useState<MapCollectionId>('india-physical');
  const [selectedLocationId, setSelectedLocationId] = useState<string | undefined>(undefined);
  const [selectedStoryId, setSelectedStoryId] = useState<string>(VISUAL_STORIES[0].id);
  const [selectedGalleryId, setSelectedGalleryId] = useState<string | undefined>(undefined);
  const [practiceChapterFilter, setPracticeChapterFilter] = useState<string | undefined>(undefined);
  const [realAtlasDomain, setRealAtlasDomain] = useState<'all' | RealAtlasDomain>('all');
  const [realAtlasItemId, setRealAtlasItemId] = useState<string | undefined>(undefined);

  const {
    progress,
    toggleBookmark,
    toggleChapterComplete,
    recordAnswer,
    recordQuizSession,
    addRecentItem,
    resetWrongAnswers,
  } = useAtlasProgress();

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('bhugol_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  const navigateToView = (view: ViewId) => {
    if (view === 'practice') {
      setPracticeChapterFilter(undefined);
    }
    if (view === 'real_atlas') {
      setRealAtlasItemId(undefined);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openChapter = (chapterId: string) => {
    const ch = ALL_CHAPTERS.find((c) => c.id === chapterId);
    if (ch) {
      setSelectedSubjectId(ch.subjectId);
      setSelectedChapterId(ch.id);
      addRecentItem({
        id: ch.id,
        type: 'chapter',
        titleHi: ch.titleHi,
        subtitleHi:
          ch.subjectId === 'indian'
            ? `भारत भूगोल · अध्याय ${ch.number}`
            : ch.subjectId === 'physical'
            ? `भौतिक भूगोल · अध्याय ${ch.number}`
            : `विश्व भूगोल · अध्याय ${ch.number}`,
      });
    }
    navigateToView('syllabus');
  };

  const openSubject = (subjectId: SubjectId) => {
    setSelectedSubjectId(subjectId);
    const first = ALL_CHAPTERS.find((c) => c.subjectId === subjectId);
    if (first) setSelectedChapterId(first.id);
    navigateToView('syllabus');
  };

  const openMapCollection = (collectionId: MapCollectionId) => {
    setSelectedMapCollectionId(collectionId);
    setSelectedLocationId(undefined);
    navigateToView('maps');
  };

  const openMapLocation = (loc: AtlasLocation) => {
    setSelectedLocationId(loc.id);
    if (loc.collectionIds.length > 0) {
      setSelectedMapCollectionId(loc.collectionIds[0]);
    }
    addRecentItem({
      id: loc.id,
      type: 'map',
      titleHi: loc.nameHi,
      subtitleHi: `मानचित्र स्थल · ${loc.regionHi}`,
    });
    navigateToView('maps');
  };

  const openStory = (storyId: string) => {
    const st = VISUAL_STORIES.find((s) => s.id === storyId);
    setSelectedStoryId(storyId);
    if (st) {
      addRecentItem({
        id: st.id,
        type: 'story',
        titleHi: st.titleHi,
        subtitleHi: 'विज़ुअल स्टोरीटेलिंग',
      });
    }
    navigateToView('stories');
  };

  const openGalleryItem = (galleryId: string) => {
    setSelectedGalleryId(galleryId);
    navigateToView('gallery');
  };

  const openRealAtlas = (domain: 'all' | RealAtlasDomain = 'all', itemId?: string) => {
    setRealAtlasDomain(domain);
    setRealAtlasItemId(itemId);
    if (itemId) {
      const found = REAL_ATLAS_ITEMS.find((i) => i.id === itemId);
      if (found) {
        addRecentItem({
          id: found.id,
          type: 'real_atlas',
          titleHi: found.titleHi,
          subtitleHi: `वास्तविक एटलस · ${found.categoryHi}`,
        });
      }
    }
    setActiveView('real_atlas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col text-[#231F20] dark:text-[#F3EFE9]">
      <Navbar
        activeView={activeView}
        onNavigate={navigateToView}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomePage
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            progress={progress}
            onNavigate={navigateToView}
            onOpenSubject={openSubject}
            onOpenChapter={openChapter}
            onOpenMapCollection={openMapCollection}
            onOpenStory={openStory}
            onOpenGalleryItem={openGalleryItem}
            onOpenRealAtlas={openRealAtlas}
          />
        )}

        {activeView === 'syllabus' && (
          <SyllabusExplorer
            selectedSubjectId={selectedSubjectId}
            selectedChapterId={selectedChapterId}
            onSelectSubject={setSelectedSubjectId}
            onSelectChapter={(id) => openChapter(id)}
            progress={progress}
            onToggleBookmark={(id) => toggleBookmark('chapters', id)}
            onToggleComplete={toggleChapterComplete}
            onOpenMapCollection={openMapCollection}
            onOpenStory={openStory}
            onPracticeChapter={(cid) => {
              setPracticeChapterFilter(cid);
              setActiveView('practice');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenRealAtlasItem={(itemId) => openRealAtlas('all', itemId)}
          />
        )}

        {activeView === 'real_atlas' && (
          <RealMapAtlas
            initialItemId={realAtlasItemId}
            initialDomain={realAtlasDomain}
            progress={progress}
            onToggleBookmark={(id) => toggleBookmark('realAtlas', id)}
            onOpenChapter={openChapter}
            onRecordRecent={(item) =>
              addRecentItem({
                id: item.id,
                type: 'real_atlas',
                titleHi: item.titleHi,
                subtitleHi: `वास्तविक एटलस · ${item.categoryHi}`,
              })
            }
          />
        )}

        {activeView === 'maps' && (
          <InteractiveMapAtlas
            selectedCollectionId={selectedMapCollectionId}
            selectedLocationId={selectedLocationId}
            onSelectCollection={setSelectedMapCollectionId}
            onSelectLocation={(loc) =>
              addRecentItem({
                id: loc.id,
                type: 'map',
                titleHi: loc.nameHi,
                subtitleHi: `मानचित्र · ${loc.regionHi}`,
              })
            }
            progress={progress}
            onToggleLocationBookmark={(id) => toggleBookmark('locations', id)}
            onOpenChapter={openChapter}
          />
        )}

        {activeView === 'stories' && (
          <VisualStorytelling
            selectedStoryId={selectedStoryId}
            onSelectStory={openStory}
            onOpenChapter={openChapter}
            onOpenPractice={() => navigateToView('practice')}
          />
        )}

        {(activeView === 'satellite' || activeView === 'gallery') && (
          <SatelliteAndGallery
            mode={activeView}
            initialGalleryId={selectedGalleryId}
            onSwitchMode={(m) => navigateToView(m)}
            progress={progress}
            onToggleGalleryBookmark={(id) => toggleBookmark('gallery', id)}
            onOpenChapter={openChapter}
            onOpenMaps={() => navigateToView('maps')}
          />
        )}

        {activeView === 'earth3d' && <ThreeDEarthExplorer />}

        {activeView === 'practice' && (
          <ExamPracticeHub
            initialChapterFilter={practiceChapterFilter}
            progress={progress}
            onRecordAnswer={recordAnswer}
            onRecordQuizSession={recordQuizSession}
            onResetWrongAnswers={resetWrongAnswers}
            onOpenChapter={openChapter}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border-hairline)] glass-panel py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#645C58] dark:text-[#A9A29B]">
          <div>
            <span className="font-editorial text-base font-bold text-[#231F20] dark:text-[#F3EFE9]">
              भूगोल एटलस
            </span>
            <p className="mt-1">
              मानचित्र एवं उपग्रह स्रोत: OpenStreetMap · OpenTopoMap · Esri · Natural Earth · USGS · NASA Earth Observatory · Wikimedia Commons
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => navigateToView('syllabus')} className="hover:underline cursor-pointer">
              पाठ्यक्रम
            </button>
            <button type="button" onClick={() => openRealAtlas('all')} className="hover:underline cursor-pointer">
              वास्तविक एटलस ({REAL_ATLAS_ITEMS.length})
            </button>
            <button type="button" onClick={() => navigateToView('maps')} className="hover:underline cursor-pointer">
              Leaflet मानचित्र
            </button>
            <button type="button" onClick={() => navigateToView('stories')} className="hover:underline cursor-pointer">
              दृश्य कथाएँ
            </button>
            <button type="button" onClick={() => navigateToView('earth3d')} className="hover:underline cursor-pointer">
              3D पृथ्वी
            </button>
            <button type="button" onClick={() => navigateToView('practice')} className="hover:underline cursor-pointer">
              SSC / NTPC अभ्यास
            </button>
          </div>
        </div>
      </footer>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectChapter={openChapter}
        onSelectLocation={(locId) => {
          const found = ATLAS_LOCATIONS.find((l) => l.id === locId);
          if (found) {
            openMapLocation(found);
          } else {
            setSelectedLocationId(locId);
            navigateToView('maps');
          }
        }}
        onSelectStory={openStory}
        onSelectGallery={openGalleryItem}
        onSelectRealAtlas={(atlasId) => openRealAtlas('all', atlasId)}
        onNavigateView={navigateToView}
      />
    </div>
  );
}
