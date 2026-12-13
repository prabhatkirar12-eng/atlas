import L from 'leaflet';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  HelpCircle,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { feature } from 'topojson-client';
import countries50m from 'world-atlas/countries-50m.json';
import {
  ATLAS_LOCATIONS,
  GEO_POLYLINES,
  MAP_COLLECTIONS,
} from '../data/mapAtlasData';
import {
  AtlasLocation,
  GeoPolylineFeature,
  MapCollectionId,
  MapLayerId,
  UserProgress,
} from '../types/geography';
import { fetchWikimediaImageInfo, WikimediaMediaMeta } from '../utils/wikimediaService';
import { ProImageViewerModal } from './ProImageViewerModal';

interface InteractiveMapAtlasProps {
  selectedCollectionId: MapCollectionId;
  selectedLocationId?: string;
  onSelectCollection: (id: MapCollectionId) => void;
  onSelectLocation: (loc: AtlasLocation) => void;
  progress: UserProgress;
  onToggleLocationBookmark: (locationId: string) => void;
  onOpenChapter: (chapterId: string) => void;
}

type TileStyleId = 'osm' | 'topo' | 'satellite' | 'vector';

const TILE_PRESETS: { id: TileStyleId; label: string; attribution: string }[] = [
  { id: 'osm', label: 'OpenStreetMap मानक', attribution: '© OpenStreetMap contributors' },
  { id: 'topo', label: 'OpenTopoMap उच्चावच', attribution: '© OpenTopoMap (CC-BY-SA)' },
  { id: 'satellite', label: 'Esri उपग्रह दृश्य', attribution: '© Esri, Maxar, Earthstar Geographics' },
  { id: 'vector', label: 'Natural Earth वेक्टर', attribution: 'Natural Earth 50m (Offline Vector)' },
];

const LAYER_LABELS: { id: MapLayerId; label: string }[] = [
  { id: 'borders', label: 'सीमाएँ' },
  { id: 'graticule', label: 'अक्षांश-देशांतर' },
  { id: 'rivers', label: 'नदियाँ' },
  { id: 'mountains', label: 'पर्वत' },
  { id: 'tectonics', label: 'प्लेट सीमाएँ' },
  { id: 'currents', label: 'समुद्री धाराएँ' },
  { id: 'monsoon', label: 'मानसून' },
  { id: 'locations', label: 'स्थान बिंदु' },
  { id: 'labels', label: 'नाम लेबल' },
];

export function InteractiveMapAtlas({
  selectedCollectionId,
  selectedLocationId,
  onSelectCollection,
  onSelectLocation,
  progress,
  onToggleLocationBookmark,
  onOpenChapter,
}: InteractiveMapAtlasProps) {
  const collection = useMemo(
    () => MAP_COLLECTIONS.find((c) => c.id === selectedCollectionId) || MAP_COLLECTIONS[0],
    [selectedCollectionId]
  );

  const [tileStyle, setTileStyle] = useState<TileStyleId>('osm');
  const [activeLayers, setActiveLayers] = useState<MapLayerId[]>(collection.defaultLayers);
  const [fullscreen, setFullscreen] = useState(false);
  const [blankPracticeMode, setBlankPracticeMode] = useState(false);
  const [currentZoom, setCurrentZoom] = useState<number>(collection.scope === 'india' ? 4 : 2);

  const [selectedLoc, setSelectedLoc] = useState<AtlasLocation | null>(() => {
    if (selectedLocationId) {
      return ATLAS_LOCATIONS.find((l) => l.id === selectedLocationId) || null;
    }
    return ATLAS_LOCATIONS.find((l) => l.collectionIds.includes(collection.id)) || ATLAS_LOCATIONS[0];
  });
  const [selectedPoly, setSelectedPoly] = useState<GeoPolylineFeature | null>(null);

  // Blank Map Challenge State
  const [practiceTarget, setPracticeTarget] = useState<AtlasLocation | null>(null);
  const [practiceFeedback, setPracticeFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [practiceScore, setPracticeScore] = useState({ correct: 0, attempts: 0 });

  // Wikimedia Plate preview for Historical / Geological collections
  const [wikiPlate, setWikiPlate] = useState<WikimediaMediaMeta | null>(null);
  const [plateViewerOpen, setPlateViewerOpen] = useState(false);

  // Leaflet refs
  const mapDivRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const bordersLayerRef = useRef<L.GeoJSON | null>(null);
  const overlaysLayerRef = useRef<L.LayerGroup | null>(null);

  const blankModeRef = useRef(blankPracticeMode);
  const practiceTargetRef = useRef(practiceTarget);
  useEffect(() => {
    blankModeRef.current = blankPracticeMode;
  }, [blankPracticeMode]);
  useEffect(() => {
    practiceTargetRef.current = practiceTarget;
  }, [practiceTarget]);

  const worldFeatures = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const topo = countries50m as any;
    return feature(topo, topo.objects.countries) as unknown as GeoJSON.FeatureCollection;
  }, []);

  const visibleLocations = useMemo(
    () =>
      ATLAS_LOCATIONS.filter(
        (l) =>
          l.collectionIds.includes(collection.id) ||
          (collection.scope === 'india' && l.scope === 'india' && collection.id === 'india-physical')
      ),
    [collection]
  );

  const visiblePolylines = useMemo(() => {
    return GEO_POLYLINES.filter((p) => {
      if (collection.scope === 'india' && p.scope === 'world' && p.type !== 'tectonic') return false;
      if (p.type === 'river' && activeLayers.includes('rivers')) return true;
      if (p.type === 'mountain' && activeLayers.includes('mountains')) return true;
      if (p.type === 'tectonic' && activeLayers.includes('tectonics')) return true;
      if ((p.type === 'current_warm' || p.type === 'current_cold') && activeLayers.includes('currents'))
        return true;
      if (p.type === 'monsoon' && activeLayers.includes('monsoon')) return true;
      return false;
    });
  }, [activeLayers, collection.scope]);

  // Sync collection changes
  useEffect(() => {
    setActiveLayers(collection.defaultLayers);
    setSelectedPoly(null);
    if (!selectedLocationId) {
      const firstLoc = ATLAS_LOCATIONS.find((l) => l.collectionIds.includes(collection.id)) || null;
      setSelectedLoc(firstLoc);
    }
    if (collection.wikimediaPlateTitle) {
      fetchWikimediaImageInfo(collection.wikimediaPlateTitle).then(setWikiPlate);
    } else {
      setWikiPlate(null);
    }
  }, [collection]);

  useEffect(() => {
    if (selectedLocationId) {
      const found = ATLAS_LOCATIONS.find((l) => l.id === selectedLocationId);
      if (found) {
        setSelectedLoc(found);
        mapInstanceRef.current?.flyTo([found.lat, found.lon], found.scope === 'india' ? 6 : 4, {
          duration: 0.65,
        });
      }
    }
  }, [selectedLocationId]);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapDivRef.current || mapInstanceRef.current) return;

    const map = L.map(mapDivRef.current, {
      center: collection.scope === 'india' ? [22.8, 82.5] : [18, 12],
      zoom: collection.scope === 'india' ? 4.5 : 2,
      minZoom: 1.5,
      maxZoom: 12,
      zoomControl: false,
      worldCopyJump: true,
    });

    map.on('zoomend', () => {
      setCurrentZoom(Number(map.getZoom().toFixed(1)));
    });

    overlaysLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Recenter Leaflet when collection scope changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (collection.scope === 'india') {
      map.setView([22.8, 82.5], 4.5);
    } else {
      map.setView([18, 12], 2);
    }
  }, [collection.id, collection.scope]);

  // Invalidate Leaflet container size on fullscreen toggle
  useEffect(() => {
    const t = window.setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 120);
    return () => window.clearTimeout(t);
  }, [fullscreen]);

  // Update Base Tile Layer + Natural Earth Borders GeoJSON
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    if (tileStyle !== 'vector') {
      const url =
        tileStyle === 'osm'
          ? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          : tileStyle === 'topo'
          ? 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
          : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

      tileLayerRef.current = L.tileLayer(url, {
        maxZoom: 16,
        crossOrigin: true,
      }).addTo(map);
    }

    if (bordersLayerRef.current) {
      map.removeLayer(bordersLayerRef.current);
      bordersLayerRef.current = null;
    }

    if (activeLayers.includes('borders') || tileStyle === 'vector') {
      bordersLayerRef.current = L.geoJSON(worldFeatures, {
        style: (feat) => {
          const isIndia = String(feat?.id) === '356';
          if (tileStyle === 'vector') {
            return {
              color: isIndia && collection.scope === 'india' ? '#9E5964' : '#7D746D',
              weight: isIndia ? 1.5 : 0.85,
              fillColor: isIndia && collection.scope === 'india' ? '#F5E6E8' : '#EDE6DC',
              fillOpacity: 0.9,
            };
          }
          return {
            color: isIndia && collection.scope === 'india' ? '#9E5964' : '#645C58',
            weight: isIndia ? 1.4 : 0.65,
            fillOpacity: isIndia && collection.scope === 'india' ? 0.08 : 0.02,
          };
        },
      }).addTo(map);
      bordersLayerRef.current.bringToBack();
    }
  }, [tileStyle, activeLayers, collection.scope, worldFeatures]);

  // Render Overlays (Graticule, Polylines, Clickable Locations)
  useEffect(() => {
    const group = overlaysLayerRef.current;
    if (!group) return;
    group.clearLayers();

    // 1. Graticule + Equator + Tropic of Cancer
    if (activeLayers.includes('graticule')) {
      for (let lat = -60; lat <= 60; lat += 30) {
        L.polyline(
          [
            [lat, -180],
            [lat, 180],
          ],
          {
            color: lat === 0 ? '#9C6B3B' : '#8A837C',
            weight: lat === 0 ? 1.3 : 0.6,
            opacity: lat === 0 ? 0.65 : 0.35,
            dashArray: lat === 0 ? undefined : '3 4',
            interactive: false,
          }
        ).addTo(group);
      }
      for (let lon = -150; lon <= 180; lon += 30) {
        L.polyline(
          [
            [-80, lon],
            [80, lon],
          ],
          {
            color: '#8A837C',
            weight: 0.6,
            opacity: 0.35,
            dashArray: '3 4',
            interactive: false,
          }
        ).addTo(group);
      }
      // Tropic of Cancer (23.44° N)
      L.polyline(
        [
          [23.44, -180],
          [23.44, 180],
        ],
        {
          color: '#9E5964',
          weight: 1.4,
          opacity: 0.72,
          dashArray: '6 4',
          interactive: false,
        }
      ).addTo(group);
    }

    // 2. Geographic Polylines (Rivers, Mountains, Tectonics, Currents, Monsoon)
    visiblePolylines.forEach((poly) => {
      const latLngs = poly.coordinates.map(([lon, lat]) => [lat, lon] as [number, number]);
      let color = '#2563EB';
      let dashArray: string | undefined;
      let weight = 3;

      if (poly.type === 'mountain') {
        color = '#7C4A2D';
        dashArray = '6 4';
        weight = 3.5;
      } else if (poly.type === 'tectonic') {
        color = '#DC2626';
        dashArray = '7 4';
        weight = 2.8;
      } else if (poly.type === 'current_warm') {
        color = '#D97706';
        weight = 3;
      } else if (poly.type === 'current_cold') {
        color = '#0284C7';
        dashArray = '5 3';
        weight = 3;
      } else if (poly.type === 'monsoon') {
        color = '#0D9488';
        dashArray = '6 3';
        weight = 3.2;
      }

      const line = L.polyline(latLngs, {
        color,
        weight: selectedPoly?.id === poly.id ? weight + 2 : weight,
        dashArray,
        opacity: 0.88,
      }).addTo(group);

      line.on('click', () => {
        setSelectedPoly(poly);
        setSelectedLoc(null);
      });

      if (activeLayers.includes('labels') && !blankPracticeMode) {
        line.bindTooltip(poly.nameHi, { sticky: true });
      }
    });

    // 3. Clickable Location Pins
    if (activeLayers.includes('locations')) {
      const showLabels = activeLayers.includes('labels') && !blankPracticeMode;
      visibleLocations.forEach((loc) => {
        const isSelected = selectedLoc?.id === loc.id;
        const fillColor =
          loc.category === 'peak_pass'
            ? '#9C6B3B'
            : loc.category === 'river_dam'
            ? '#0284C7'
            : loc.category === 'park_biosphere'
            ? '#54806F'
            : '#9E5964';

        const marker = L.circleMarker([loc.lat, loc.lon], {
          radius: isSelected ? 8.5 : 6,
          fillColor,
          color: '#FFFFFF',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.94,
        }).addTo(group);

        if (showLabels) {
          marker.bindTooltip(loc.nameHi, {
            direction: 'top',
            offset: [0, -6],
          });
        }

        marker.on('click', () => {
          if (blankModeRef.current && practiceTargetRef.current) {
            const target = practiceTargetRef.current;
            const ok = loc.id === target.id;
            setPracticeScore((s) => ({
              correct: s.correct + (ok ? 1 : 0),
              attempts: s.attempts + 1,
            }));
            setPracticeFeedback({
              ok,
              text: ok
                ? `सही पहचान! यह "${loc.nameHi}" (${loc.regionHi}) है।`
                : `गलत चुनाव — आपने "${loc.nameHi}" चुना, जबकि लक्ष्य "${target.nameHi}" है।`,
            });
            setSelectedLoc(loc);
            return;
          }

          setSelectedLoc(loc);
          setSelectedPoly(null);
          onSelectLocation(loc);
        });
      });
    }
  }, [
    activeLayers,
    visiblePolylines,
    visibleLocations,
    selectedLoc?.id,
    selectedPoly?.id,
    blankPracticeMode,
  ]);

  const toggleLayer = (id: MapLayerId) => {
    setActiveLayers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const startBlankPractice = () => {
    const next = !blankPracticeMode;
    setBlankPracticeMode(next);
    setPracticeFeedback(null);
    if (next && visibleLocations.length > 0) {
      const pick = visibleLocations[Math.floor(Math.random() * visibleLocations.length)];
      setPracticeTarget(pick);
    } else {
      setPracticeTarget(null);
    }
  };

  const pickNextTarget = () => {
    if (visibleLocations.length === 0) return;
    const pool = visibleLocations.filter((l) => l.id !== practiceTarget?.id);
    const source = pool.length > 0 ? pool : visibleLocations;
    setPracticeTarget(source[Math.floor(Math.random() * source.length)]);
    setPracticeFeedback(null);
  };

  const focusLocation = (loc: AtlasLocation) => {
    setSelectedLoc(loc);
    setSelectedPoly(null);
    onSelectLocation(loc);
    mapInstanceRef.current?.flyTo([loc.lat, loc.lon], loc.scope === 'india' ? 6 : 4, {
      duration: 0.65,
    });
  };

  const activeTileMeta = TILE_PRESETS.find((t) => t.id === tileStyle) || TILE_PRESETS[0];

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-50 bg-[#FAF7F2] dark:bg-[#151519] p-4 sm:p-6 overflow-y-auto space-y-5'
          : 'max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6'
      }
    >
      {/* Header */}
      <div className="clay-card rounded-[28px] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#54806F] dark:text-[#7FB39D] font-medium mb-1">
            वास्तविक Leaflet भौगोलिक मानचित्र अन्वेषक · {activeTileMeta.attribution} · {collection.sourceName}
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
            {collection.number}. {collection.titleHi}
          </h1>
          <p className="text-sm text-[#645C58] dark:text-[#A9A29B] mt-1">
            {collection.descriptionHi}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={startBlankPractice}
            className={`clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap ${
              blankPracticeMode
                ? 'bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519]'
                : 'bg-[#F0EAE0] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9]'
            }`}
          >
            {blankPracticeMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{blankPracticeMode ? 'रिक्त मानचित्र अभ्यास चालू' : 'रिक्त मानचित्र अभ्यास'}</span>
          </button>

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F0EAE0] dark:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] cursor-pointer whitespace-nowrap"
          >
            {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{fullscreen ? 'सामान्य दृश्य' : 'पूर्ण स्क्रीन'}</span>
          </button>
        </div>
      </div>

      {/* 14 Collection Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {MAP_COLLECTIONS.map((c) => {
          const active = c.id === collection.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCollection(c.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'clay-btn bg-[#54806F] text-white dark:bg-[#7FB39D] dark:text-[#151519]'
                  : 'clay-inset text-[#645C58] dark:text-[#A9A29B] hover:text-[#231F20] dark:hover:text-[#F3EFE9]'
              }`}
            >
              {c.number}. {c.titleHi}
            </button>
          );
        })}
      </div>

      {/* Blank Map Challenge Banner */}
      {blankPracticeMode && practiceTarget && (
        <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-[#9E5964] dark:text-[#D9929D] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-[#231F20] dark:text-[#F3EFE9]">
                मानचित्र पर खोजें: "{practiceTarget.nameHi}" ({practiceTarget.regionHi})
              </div>
              {practiceFeedback ? (
                <p
                  className={`text-xs mt-1 font-medium ${
                    practiceFeedback.ok
                      ? 'text-[#54806F] dark:text-[#7FB39D]'
                      : 'text-[#9E5964] dark:text-[#D9929D]'
                  }`}
                >
                  {practiceFeedback.text}
                </p>
              ) : (
                <p className="text-xs text-[#645C58] dark:text-[#A9A29B] mt-0.5">
                  सही बिंदु पर क्लिक करें (अभ्यास के लिए टूलटिप लेबल छिपाए गए हैं)।
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-tabular text-[#645C58] dark:text-[#A9A29B]">
              स्कोर: {practiceScore.correct}/{practiceScore.attempts}
            </span>
            <button
              type="button"
              onClick={pickNextTarget}
              className="clay-btn px-3.5 py-1.5 rounded-xl text-xs font-medium bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519] cursor-pointer"
            >
              अगला स्थल →
            </button>
          </div>
        </div>
      )}

      {/* Main Leaflet Map Stage + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 clay-card rounded-[28px] overflow-hidden flex flex-col">
          {/* Base Map Tiles + Layer Toggles + Zoom Toolbar */}
          <div className="px-4 py-3 glass-panel border-b border-[var(--border-hairline)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {TILE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setTileStyle(preset.id)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-medium cursor-pointer transition-colors ${
                      tileStyle === preset.id
                        ? 'bg-[#75659B] text-white dark:bg-[#B5A6DF] dark:text-[#151519]'
                        : 'clay-inset text-[#645C58] dark:text-[#A9A29B]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => mapInstanceRef.current?.zoomIn()}
                  aria-label="ज़ूम इन"
                  className="p-1.5 rounded-xl clay-inset text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => mapInstanceRef.current?.zoomOut()}
                  aria-label="ज़ूम आउट"
                  className="p-1.5 rounded-xl clay-inset text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (collection.scope === 'india') {
                      mapInstanceRef.current?.setView([22.8, 82.5], 4.5);
                    } else {
                      mapInstanceRef.current?.setView([18, 12], 2);
                    }
                  }}
                  aria-label="रीसेट दृश्य"
                  className="p-1.5 rounded-xl clay-inset text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {LAYER_LABELS.map((layer) => {
                const enabled = activeLayers.includes(layer.id);
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => toggleLayer(layer.id)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                      enabled
                        ? 'bg-[#54806F]/18 text-[#54806F] dark:bg-[#7FB39D]/20 dark:text-[#7FB39D]'
                        : 'text-[#645C58] dark:text-[#A9A29B] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    {layer.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Genuine Leaflet Map Canvas */}
          <div className="relative w-full h-[460px] sm:h-[540px] bg-[#E5EEF1] dark:bg-[#13181C]">
            <div ref={mapDivRef} className="w-full h-full" />
          </div>

          {/* Bottom Attribution Bar */}
          <div className="px-4 py-2.5 bg-[#FAF7F2]/90 dark:bg-[#1D1E24]/90 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#645C58] dark:text-[#A9A29B]">
            <span>
              टाइल स्रोत: {activeTileMeta.attribution} · सीमा डेटा: Natural Earth 50m · लाइसेंस: {collection.licenseHi}
            </span>
            <span className="font-mono-tabular">ज़ूम स्तर: {currentZoom}</span>
          </div>
        </div>

        {/* Location / Feature Hindi Inspector */}
        <aside className="lg:col-span-4 space-y-4">
          {selectedLoc && (
            <div className="clay-card rounded-[26px] p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-mono-tabular text-[#645C58] dark:text-[#A9A29B]">
                    {selectedLoc.lat.toFixed(2)}° N, {selectedLoc.lon.toFixed(2)}° E
                  </div>
                  <h2 className="font-editorial text-2xl font-bold text-[#231F20] dark:text-[#F3EFE9] mt-0.5">
                    {selectedLoc.nameHi}
                  </h2>
                  <p className="text-xs text-[#9E5964] dark:text-[#D9929D] mt-0.5">
                    {selectedLoc.regionHi}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleLocationBookmark(selectedLoc.id)}
                  aria-label="स्थल बुकमार्क करें"
                  className="p-2 rounded-xl clay-inset text-[#231F20] dark:text-[#F3EFE9] cursor-pointer"
                >
                  {progress.bookmarks.locations.includes(selectedLoc.id) ? (
                    <BookmarkCheck className="w-4 h-4 text-[#9E5964] dark:text-[#D9929D]" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                </button>
              </div>

              {selectedLoc.elevationOrMetric && (
                <div className="p-3 rounded-xl clay-inset text-xs font-medium text-[#54806F] dark:text-[#7FB39D]">
                  {selectedLoc.elevationOrMetric}
                </div>
              )}

              <p className="text-sm text-[#231F20]/90 dark:text-[#F3EFE9]/90 leading-relaxed">
                {selectedLoc.explanationHi}
              </p>

              {selectedLoc.examPointsHi.length > 0 && (
                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5">
                  <div className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B]">
                    परीक्षा विशेष बिंदु
                  </div>
                  {selectedLoc.examPointsHi.map((pt, i) => (
                    <p key={i} className="text-xs text-[#231F20]/85 dark:text-[#F3EFE9]/85 flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#54806F] dark:text-[#7FB39D]" />
                      <span>{pt}</span>
                    </p>
                  ))}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between text-xs">
                <span className="text-[#645C58] dark:text-[#A9A29B]">
                  डेटा: {selectedLoc.sourceAttribution}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenChapter(selectedLoc.chapterId)}
                  className="font-medium text-[#9E5964] dark:text-[#D9929D] hover:underline cursor-pointer"
                >
                  संबंधित अध्याय पढ़ें →
                </button>
              </div>
            </div>
          )}

          {selectedPoly && (
            <div className="clay-card rounded-[26px] p-6 space-y-3">
              <div className="text-xs text-[#54806F] dark:text-[#7FB39D] font-medium">
                भौगोलिक रेखा / प्रवाह विवरण
              </div>
              <h2 className="font-editorial text-xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
                {selectedPoly.nameHi}
              </h2>
              {selectedPoly.metricHi && (
                <div className="text-xs font-mono-tabular text-[#9E5964] dark:text-[#D9929D]">
                  {selectedPoly.metricHi}
                </div>
              )}
              <p className="text-sm text-[#231F20]/90 dark:text-[#F3EFE9]/90 leading-relaxed">
                {selectedPoly.descriptionHi}
              </p>
            </div>
          )}

          {wikiPlate && (
            <div className="clay-card rounded-[24px] overflow-hidden">
              <button
                type="button"
                onClick={() => setPlateViewerOpen(true)}
                className="w-full cursor-pointer group relative"
              >
                <img
                  src={wikiPlate.imageUrl}
                  alt={collection.titleHi}
                  referrerPolicy="no-referrer"
                  className="w-full h-44 object-cover group-hover:scale-[1.03] transition-transform"
                />
              </button>
              <div className="p-4 text-xs text-[#645C58] dark:text-[#A9A29B] space-y-1">
                <div className="font-semibold text-[#231F20] dark:text-[#F3EFE9]">
                  Wikimedia Commons संदर्भ मानचित्र प्लेट (ज़ूम के लिए क्लिक करें)
                </div>
                <div>लेखक: {wikiPlate.author}</div>
                <div>लाइसेंस: {wikiPlate.license}</div>
              </div>
            </div>
          )}

          {/* Location Index Quick List */}
          <div className="clay-card rounded-[24px] p-4 space-y-2.5">
            <div className="text-xs font-semibold text-[#645C58] dark:text-[#A9A29B] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>इस मानचित्र में चिह्नित स्थल ({visibleLocations.length})</span>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
              {visibleLocations.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  disabled={blankPracticeMode}
                  onClick={() => focusLocation(loc)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                    blankPracticeMode
                      ? 'opacity-40 cursor-not-allowed'
                      : selectedLoc?.id === loc.id
                      ? 'bg-[#9E5964] text-white dark:bg-[#D9929D] dark:text-[#151519] cursor-pointer'
                      : 'hover:bg-[#EFE8DE] dark:hover:bg-[#24252D] text-[#231F20] dark:text-[#F3EFE9] cursor-pointer'
                  }`}
                >
                  <span className="font-medium truncate">
                    {blankPracticeMode ? '??? (अभ्यास मोड)' : loc.nameHi}
                  </span>
                  <span className="font-mono-tabular opacity-75 shrink-0 ml-2">
                    {loc.lat.toFixed(1)}°, {loc.lon.toFixed(1)}°
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {plateViewerOpen && wikiPlate && (
        <ProImageViewerModal
          slides={[
            {
              id: `plate-${collection.id}`,
              titleHi: `${collection.titleHi} — संदर्भ मानचित्र प्लेट`,
              descriptionHi: collection.descriptionHi,
              thumbUrl: wikiPlate.imageUrl,
              originalUrl: wikiPlate.imageUrl,
              sourceName: 'Wikimedia Commons',
              sourceUrl: wikiPlate.descriptionUrl,
              author: wikiPlate.author,
              license: wikiPlate.license,
            },
          ]}
          currentIndex={0}
          onChangeIndex={() => {}}
          onClose={() => setPlateViewerOpen(false)}
        />
      )}
    </div>
  );
}
