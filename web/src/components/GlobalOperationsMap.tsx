import React, { useEffect, useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe2,
  MapPin,
  PlaneTakeoff,
  ShieldCheck,
  Snowflake,
} from 'lucide-react';
import { OPERATION_HUBS, SEOUL_ORIGIN, type OperationHub } from '../data/operationsMap';
import type { TranslationSchema } from '../i18n/translations';
import { SURGICAL_EASE } from '../lib/motion';

interface GlobalOperationsMapProps {
  t: TranslationSchema;
}

const MAP_WIDTH = 960;
const MAP_HEIGHT = 480;

function buildArcPath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const lift = Math.min(120, dist * 0.24);
  const my = Math.min(y1, y2) - lift;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}

interface ViewBoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const GLOBAL_VIEWBOX: ViewBoxRect = { x: 0, y: 0, w: MAP_WIDTH, h: MAP_HEIGHT };

export const GlobalOperationsMap: React.FC<GlobalOperationsMapProps> = ({ t }) => {
  const [selectedHub, setSelectedHub] = useState<OperationHub | null>(null);
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);

  const totalOperations = useMemo(
    () => OPERATION_HUBS.reduce((sum, hub) => sum + hub.operationsCount, 0),
    []
  );

  // Escape key returns smoothly to Global Map
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedHub) setSelectedHub(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedHub]);

  // Real cartographic projection + exact centered viewBox bounding box per region
  const { countries, graticulePath, seoulXY, projectedHubs, viewBoxByHubId } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const geo = feature(topo, topo.objects.countries);
    const filteredFeatures = geo.features.filter((f) => String(f.id) !== '010');

    const projection = geoNaturalEarth1().fitExtent(
      [
        [20, 22],
        [MAP_WIDTH - 20, MAP_HEIGHT - 18],
      ],
      {
        type: 'FeatureCollection',
        features: filteredFeatures,
      }
    );

    const pathGenerator = geoPath(projection);

    const renderedCountries = filteredFeatures.map((f) => ({
      id: String(f.id).padStart(3, '0'),
      d: pathGenerator(f) || '',
      bounds: pathGenerator.bounds(f),
    }));

    const grat = pathGenerator(geoGraticule10()) || '';
    const seoulPt = projection(SEOUL_ORIGIN.coords) || [780, 185];

    const hubs = OPERATION_HUBS.map((hub) => {
      const pt = projection(hub.coords) || [480, 240];
      return { hub, x: pt[0], y: pt[1] };
    });

    // Compute exact centered 2:1 viewBox for every region so it ALWAYS sits dead-center
    const vbMap = new Map<string, ViewBoxRect>();
    for (const hub of OPERATION_HUBS) {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const c of renderedCountries) {
        if (hub.isoCodes.includes(c.id)) {
          const [[bx0, by0], [bx1, by1]] = c.bounds;
          if (Number.isFinite(bx0) && Number.isFinite(bx1)) {
            minX = Math.min(minX, bx0);
            minY = Math.min(minY, by0);
            maxX = Math.max(maxX, bx1);
            maxY = Math.max(maxY, by1);
          }
        }
      }

      if (!Number.isFinite(minX)) {
        const pt = projection(hub.coords) || [480, 240];
        minX = pt[0] - 80;
        maxX = pt[0] + 80;
        minY = pt[1] - 50;
        maxY = pt[1] + 50;
      }

      const rawW = Math.max(130, maxX - minX);
      const rawH = Math.max(85, maxY - minY);

      // Add generous visual margin + preserve exact 2:1 SVG aspect ratio
      const paddedW = rawW * 1.65;
      const paddedH = rawH * 1.85;
      const aspect = MAP_WIDTH / MAP_HEIGHT; // 2.0

      let targetW = Math.max(paddedW, paddedH * aspect);
      targetW = Math.min(MAP_WIDTH * 0.72, Math.max(260, targetW));
      const targetH = targetW / aspect;

      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;

      // Center EVERY region 100% dead-center horizontally, slightly above bottom dossier bar
      const vx = cx - targetW / 2;
      const vy = cy - targetH * 0.42;

      vbMap.set(hub.id, { x: vx, y: vy, w: targetW, h: targetH });
    }

    return {
      countries: renderedCountries,
      graticulePath: grat,
      seoulXY: { x: seoulPt[0], y: seoulPt[1] },
      projectedHubs: hubs,
      viewBoxByHubId: vbMap,
    };
  }, []);

  const isoToHub = useMemo(() => {
    const map = new Map<string, OperationHub>();
    for (const hub of OPERATION_HUBS) {
      for (const code of hub.isoCodes) map.set(code, hub);
    }
    return map;
  }, []);

  // True SVG viewBox spring camera — 100% vector-sharp & mathematically centered
  const mvX = useMotionValue(GLOBAL_VIEWBOX.x);
  const mvY = useMotionValue(GLOBAL_VIEWBOX.y);
  const mvW = useMotionValue(GLOBAL_VIEWBOX.w);
  const mvH = useMotionValue(GLOBAL_VIEWBOX.h);

  const springCfg = { stiffness: 75, damping: 20, mass: 0.9 };
  const sX = useSpring(mvX, springCfg);
  const sY = useSpring(mvY, springCfg);
  const sW = useSpring(mvW, springCfg);
  const sH = useSpring(mvH, springCfg);

  const animatedViewBox = useMotionTemplate`${sX} ${sY} ${sW} ${sH}`;

  useEffect(() => {
    const target = selectedHub
      ? viewBoxByHubId.get(selectedHub.id) || GLOBAL_VIEWBOX
      : GLOBAL_VIEWBOX;
    mvX.set(target.x);
    mvY.set(target.y);
    mvW.set(target.w);
    mvH.set(target.h);
  }, [selectedHub, viewBoxByHubId, mvX, mvY, mvW, mvH]);

  const isSubmerged = Boolean(selectedHub);
  const currentScale = selectedHub
    ? MAP_WIDTH / (viewBoxByHubId.get(selectedHub.id)?.w || MAP_WIDTH)
    : 1;

  return (
    <section
      id="regulatory"
      className="relative scroll-mt-20 overflow-hidden border-t border-[#062A44]/10 bg-gradient-to-b from-[#F6FAFE] to-[#EAF2FA] py-24 text-[#062A44] lg:py-28"
    >
      <div className="clinical-grid-light pointer-events-none absolute inset-0 opacity-55" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top Header + Global KPIs */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#1C6BA0]" />
              <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.18em] text-[#13507C]">
                <Globe2 className="h-3.5 w-3.5 text-[#1C6BA0]" />
                GLOBAL EXPORT & REGULATORY NETWORK
              </span>
            </div>
            <h2 className="mt-4 font-editorial text-4xl font-medium leading-[1.04] tracking-[-0.02em] text-[#062A44] sm:text-5xl">
              {t.regulatory.heading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#4A6C8A] sm:text-base">
              {t.regulatory.subheading}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-[#C7DCEF] bg-white/90 px-6 py-4 shadow-clinical backdrop-blur-md">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#4A6C8A]">
                Total Tracked Operations
              </p>
              <p className="mt-1 font-editorial text-3xl font-semibold text-[#062A44]">
                {totalOperations.toLocaleString()}
                <span className="text-[#1C6BA0]">+</span>
              </p>
            </div>
            <div className="rounded-2xl border border-[#C7DCEF] bg-white/90 px-6 py-4 shadow-clinical backdrop-blur-md">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#4A6C8A]">
                Active Regions
              </p>
              <p className="mt-1 font-editorial text-3xl font-semibold text-[#062A44]">
                {OPERATION_HUBS.length}{' '}
                <span className="font-sans text-sm font-normal text-[#4A6C8A]">Hubs</span>
              </p>
            </div>
          </div>
        </div>

        {/* ============================================================
            FULL-WIDTH LIGHT CLINICAL ATLAS + CENTERED CAMERA SUBMERSION
        ============================================================ */}
        <div className="relative mt-10 overflow-hidden rounded-[32px] border border-[#C8DCE6] bg-white p-4 shadow-clinical-lg sm:p-6">
          {/* Top Stage Bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-3">
              <AnimatePresence mode="wait">
                {isSubmerged ? (
                  <motion.button
                    key="back-btn"
                    type="button"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.32, ease: SURGICAL_EASE }}
                    onClick={() => setSelectedHub(null)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#062A44] px-4 py-1.5 font-mono text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1C6BA0]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to World Map
                  </motion.button>
                ) : (
                  <motion.p
                    key="hint-text"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#486876]"
                  >
                    ORIGIN: SEOUL (ICN) · CLICK ANY REGION ON THE MAP TO DIVE IN
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F1FA] px-3 py-1 font-mono text-[11px] font-semibold text-[#13507C]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1C6BA0]" />
              {isSubmerged ? `FOCUSED: ${selectedHub?.region.toUpperCase()}` : 'COLD-CHAIN ACTIVE'}
            </span>
          </div>

          {/* Interactive SVG Atlas Viewport (Crisp Glacial Blue Ocean + White Porcelain Land) */}
          <div
            className="relative w-full overflow-hidden rounded-2xl border border-[#D4E4EC]"
            style={{
              background:
                'radial-gradient(880px 440px at 50% 45%, #F2F8FB 0%, #DFECF3 100%)',
            }}
          >
            <motion.svg
              viewBox={animatedViewBox}
              className="aspect-[2/1] w-full select-none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Click ocean while submerged to zoom smoothly back out */}
              <rect
                width={MAP_WIDTH}
                height={MAP_HEIGHT}
                fill="transparent"
                onClick={() => isSubmerged && setSelectedHub(null)}
                className={isSubmerged ? 'cursor-zoom-out' : ''}
              />

              {/* Subtle Cartographic Graticule */}
              <motion.path
                d={graticulePath}
                animate={{ opacity: isSubmerged ? 0.25 : 0.6 }}
                transition={{ duration: 0.5 }}
                stroke="#B8D0DC"
                strokeWidth="0.55"
                fill="none"
              />

              {/* World Countries — Crisp Porcelain White + Luminous Teal Active Regions */}
              <g>
                {countries.map((c, idx) => {
                  const isKorea = c.id === SEOUL_ORIGIN.isoCode;
                  const hubForCountry = isoToHub.get(c.id);
                  const isSelectedRegion =
                    Boolean(selectedHub) && hubForCountry?.id === selectedHub?.id;
                  const isHoveredRegion =
                    !isSubmerged && Boolean(hoveredHubId) && hubForCountry?.id === hoveredHubId;
                  const isExportCountry = Boolean(hubForCountry);

                  let fill = '#FFFFFF';
                  let stroke = '#BDD2DD';
                  let opacity = 1;

                  if (isSubmerged) {
                    if (isSelectedRegion) {
                      fill = '#1C6BA0';
                      stroke = '#062A44';
                      opacity = 1;
                    } else {
                      fill = '#F7FBFE';
                      stroke = '#D2E2F0';
                      opacity = 0.45;
                    }
                  } else {
                    if (isKorea) {
                      fill = '#062A44';
                      stroke = '#FFFFFF';
                    } else if (isHoveredRegion) {
                      fill = '#1C6BA0';
                      stroke = '#0C3E63';
                    } else if (isExportCountry) {
                      fill = '#9ECAEB';
                      stroke = '#2C7AB2';
                    }
                  }

                  return (
                    <motion.path
                      key={`${c.id}-${idx}`}
                      d={c.d}
                      onClick={(e) => {
                        if (hubForCountry) {
                          e.stopPropagation();
                          setSelectedHub(hubForCountry);
                        }
                      }}
                      onMouseEnter={() => hubForCountry && setHoveredHubId(hubForCountry.id)}
                      onMouseLeave={() => setHoveredHubId(null)}
                      animate={{ fill, stroke, opacity }}
                      transition={{ duration: 0.48, ease: SURGICAL_EASE }}
                      strokeWidth={isSelectedRegion ? 0.75 / Math.sqrt(currentScale) : 0.65}
                      className={hubForCountry ? 'cursor-pointer' : ''}
                    />
                  );
                })}
              </g>

              {/* Geodesic Flight Arcs from Seoul */}
              {projectedHubs.map(({ hub, x, y }) => {
                const isHighlighted =
                  (!isSubmerged && hoveredHubId === hub.id) || selectedHub?.id === hub.id;
                const d = buildArcPath(seoulXY.x, seoulXY.y, x, y);
                return (
                  <motion.path
                    key={`arc-${hub.id}`}
                    d={d}
                    animate={{
                      opacity: isSubmerged
                        ? isHighlighted
                          ? 0.45
                          : 0
                        : isHighlighted
                          ? 1
                          : 0.45,
                    }}
                    transition={{ duration: 0.45 }}
                    stroke={isHighlighted ? '#1C6BA0' : '#6F98B8'}
                    strokeWidth={isHighlighted ? 2 / Math.sqrt(currentScale) : 1.15}
                    strokeDasharray={isHighlighted ? 'none' : '4 5'}
                    fill="none"
                  />
                );
              })}

              {/* Seoul Origin Marker (Global Overview) */}
              <motion.g
                animate={{ opacity: isSubmerged ? 0 : 1 }}
                transition={{ duration: 0.35 }}
              >
                <circle cx={seoulXY.x} cy={seoulXY.y} r="12" fill="rgba(28,107,160,0.22)" />
                <circle
                  cx={seoulXY.x}
                  cy={seoulXY.y}
                  r="5"
                  fill="#062A44"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={seoulXY.x + 11}
                  y={seoulXY.y - 8}
                  fill="#062A44"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {SEOUL_ORIGIN.label}
                </text>
              </motion.g>

              {/* Interactive Regional Hub Markers (Clickable to Dive In) */}
              {projectedHubs.map(({ hub, x, y }) => {
                const isSelected = selectedHub?.id === hub.id;
                const isHovered = hoveredHubId === hub.id;
                const hidden = isSubmerged && !isSelected;

                return (
                  <motion.g
                    key={hub.id}
                    animate={{ opacity: hidden ? 0 : 1 }}
                    transition={{ duration: 0.32 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedHub(hub);
                    }}
                    onMouseEnter={() => setHoveredHubId(hub.id)}
                    onMouseLeave={() => setHoveredHubId(null)}
                    style={{ pointerEvents: hidden ? 'none' : 'auto' }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={(isSelected ? 11 : isHovered ? 15 : 11) / Math.sqrt(currentScale)}
                      fill="rgba(28,107,160,0.24)"
                      stroke="#1C6BA0"
                      strokeWidth={1.2 / Math.sqrt(currentScale)}
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={(isSelected ? 5 : 4.8) / Math.sqrt(currentScale)}
                      fill={isSelected || isHovered ? '#1C6BA0' : '#062A44'}
                      stroke="#FFFFFF"
                      strokeWidth={1.8 / Math.sqrt(currentScale)}
                    />

                    {/* Crisp Pill Badge on Global Overview */}
                    {!isSubmerged && (
                      <g transform={`translate(${x - 58}, ${y + 11})`}>
                        <rect
                          width="116"
                          height="22"
                          rx="11"
                          fill={isHovered ? '#1C6BA0' : '#062A44'}
                          stroke="#FFFFFF"
                          strokeWidth="1.2"
                        />
                        <text
                          x="58"
                          y="14"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="600"
                        >
                          {hub.region.split(' ')[0]} · {hub.operationsCount}+
                        </text>
                      </g>
                    )}
                  </motion.g>
                );
              })}
            </motion.svg>

            {/* SUBMERGED REGIONAL DOSSIER — Slides up cleanly at the BOTTOM so the zoomed region stays DEAD CENTER above it! */}
            <AnimatePresence mode="wait">
              {selectedHub && (
                <motion.div
                  key={selectedHub.id}
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 28 }}
                  transition={{ duration: 0.48, delay: 0.14, ease: SURGICAL_EASE }}
                  className="relative z-20 m-3 rounded-2xl border border-[#C4DCE6] bg-white/94 p-5 shadow-clinical-lg backdrop-blur-xl lg:absolute lg:inset-x-5 lg:bottom-5 lg:m-0"
                >
                  <div className="grid items-center gap-4 lg:grid-cols-12">
                    {/* Region Identity & Countries */}
                    <div className="lg:col-span-4">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1C6BA0]">
                          <MapPin className="h-3 w-3" />
                          ACTIVE CORRIDOR
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F1FA] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#13507C]">
                          <CheckCircle2 className="h-3 w-3" />
                          VERIFIED
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-editorial text-2xl font-semibold text-[#062A44] sm:text-3xl">
                        {selectedHub.region}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#4A6C8A]">{selectedHub.countries}</p>
                    </div>

                    {/* Completed Ops */}
                    <div className="flex items-center gap-3 border-t border-[#E1ECF5] pt-3 lg:col-span-2 lg:flex-col lg:items-start lg:gap-0.5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4A6C8A]">
                        B2B Operations
                      </span>
                      <span className="font-display text-2xl font-bold text-[#062A44] sm:text-3xl">
                        {selectedHub.operationsCount}
                        <span className="text-[#1C6BA0]">+</span>
                      </span>
                    </div>

                    {/* Regulatory & Cold-Chain */}
                    <div className="grid gap-2 border-t border-[#E1ECF5] pt-3 sm:grid-cols-2 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                      <div>
                        <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#4A6C8A]">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#1C6BA0]" />
                          Regulatory
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#062A44]">
                          {selectedHub.regulatoryBodies}
                        </p>
                      </div>
                      <div>
                        <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#4A6C8A]">
                          <PlaneTakeoff className="h-3.5 w-3.5 text-[#1C6BA0]" />
                          Transit & Cold-Chain
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#062A44]">
                          {selectedHub.transitWindow}
                        </p>
                      </div>
                    </div>

                    {/* CTA */}
                    <div className="flex items-center justify-end gap-2 lg:col-span-2">
                      <a
                        href="#contact"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1C6BA0] px-4 py-2.5 text-xs font-semibold text-white shadow-opera-glow transition-colors hover:bg-[#062A44] lg:w-auto"
                      >
                        Request Dossier
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Region Quick-Dive Selector Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedHub(null)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  !isSubmerged
                    ? 'bg-[#062A44] text-white shadow-sm'
                    : 'border border-[#C7DCEF] bg-[#F3F7FB] text-[#355A78] hover:border-[#1C6BA0] hover:text-[#062A44]'
                }`}
              >
                Global Overview
              </button>
              {OPERATION_HUBS.map((hub) => {
                const isActive = selectedHub?.id === hub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setSelectedHub(hub)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#1C6BA0] text-white shadow-opera-glow'
                        : 'border border-[#C7DCEF] bg-[#F3F7FB] text-[#355A78] hover:border-[#1C6BA0] hover:text-[#062A44]'
                    }`}
                  >
                    {hub.region}
                    <span className="ml-1.5 font-mono text-[10px] opacity-80">
                      {hub.operationsCount}+
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="hidden items-center gap-2 font-mono text-[11px] text-[#4A6C8A] xl:flex">
              <Snowflake className="h-3.5 w-3.5 text-[#1C6BA0]" />
              <span>2–8°C CoA / CFS Dispatched from Seoul</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
