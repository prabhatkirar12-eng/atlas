import { Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { ViewId } from '../types/geography';

interface NavbarProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  onOpenSearch: () => void;
}

const NAV_ITEMS: { id: ViewId; label: string }[] = [
  { id: 'syllabus', label: 'पाठ्यक्रम' },
  { id: 'real_atlas', label: 'वास्तविक एटलस' },
  { id: 'maps', label: 'मानचित्र खोजक' },
  { id: 'earth3d', label: '3D पृथ्वी' },
  { id: 'practice', label: 'परीक्षा अभ्यास' },
];

export function Navbar({ activeView, onNavigate, onOpenSearch }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: ViewId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-[var(--border-hairline)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-editorial text-xl sm:text-2xl font-bold tracking-tight text-[#231F20] dark:text-[#F3EFE9] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E5964]"
        >
          भूगोल एटलस
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#645C58] dark:text-[#A9A29B]">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id ||
              (item.id === 'real_atlas' &&
                (activeView === 'stories' || activeView === 'satellite' || activeView === 'gallery'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#9E5964] dark:text-[#D9929D] font-semibold'
                    : 'hover:text-[#231F20] dark:hover:text-[#F3EFE9]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[20px] h-[2.5px] rounded-full bg-[#9E5964] dark:bg-[#D9929D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary claymorphic action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="clay-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-2xl bg-[#9E5964] text-white hover:bg-[#894954] dark:bg-[#D9929D] dark:text-[#151519] dark:hover:bg-[#E3A3AD] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>खोजें</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="मेनू खोलें"
            className="md:hidden p-2 rounded-xl clay-inset text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-t border-[var(--border-hairline)] bg-[#FAF7F2]/95 dark:bg-[#151519]/95 px-4 py-3 flex flex-wrap gap-2">
          {[
            ...NAV_ITEMS,
            { id: 'stories' as ViewId, label: 'दृश्य कथाएँ' },
            { id: 'satellite' as ViewId, label: 'उपग्रह' },
            { id: 'gallery' as ViewId, label: 'चित्र दीर्घा' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`px-3 py-2 text-sm rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === item.id
                  ? 'bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519] font-semibold'
                  : 'text-[#231F20] dark:text-[#F3EFE9] clay-inset'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
