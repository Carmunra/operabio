import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Layers,
  ShieldCheck,
  Snowflake,
  Sparkles,
} from 'lucide-react';
import type { Locale, TranslationSchema } from '../i18n/translations';
import type { ProductCategory } from '../data/products';
import { SURGICAL_EASE, VIEWPORT_ONCE, revealUp, staggerContainer } from '../lib/motion';
import { assetUrl } from '../lib/asset';

interface HeroUnboxingShowcaseProps {
  t: TranslationSchema;
  locale: Locale;
  isFlagshipSelected?: boolean;
  onToggleFlagshipQuote?: () => void;
  onOpenFlagshipPage?: () => void;
  onSelectCategory?: (cat: ProductCategory) => void;
}

interface LocalizedWorldCopy {
  name: string;
  subtitle: string;
  activeSpec: string;
  description: string;
}

interface HeroWorld {
  id: ProductCategory;
  indexLabel: string;
  watermark: string;
  tempSpec: string;
  puritySpec: string;
  bgGradient: string;
  haloColor: string;
  accentColor: string;
  inkColor: string;
  particleColors: [string, string, string];
  thumb: string;
  isLayeredBotulax?: boolean;
  copy: Record<Locale, LocalizedWorldCopy>;
}

interface HeroUiLabels {
  originPrefix: string;
  technicalDossier: string;
  explorePrefix: string;
  addToRfq: string;
  addedToRfq: string;
  oemPrivateLabel: string;
  coldChainSpec: string;
  clinicalGrade: string;
  formulation: string;
  explode25d: string;
  assembleLayers: string;
  vialCallout: string;
  boxCallout: string;
  swipeHint: string;
  marketsCaption: string;
}

const HERO_UI: Record<Locale, HeroUiLabels> = {
  en: {
    originPrefix: 'SEOUL',
    technicalDossier: 'Technical Dossier',
    explorePrefix: 'Explore',
    addToRfq: '+ Add to RFQ',
    addedToRfq: 'Added to RFQ',
    oemPrivateLabel: 'OEM Private Label',
    coldChainSpec: 'COLD-CHAIN SPEC',
    clinicalGrade: 'CLINICAL GRADE',
    formulation: 'FORMULATION',
    explode25d: 'Explode 2.5D View',
    assembleLayers: 'Assemble Layers',
    vialCallout: '100U Lyophilized Vial',
    boxCallout: 'Serialized KGMP Carton',
    swipeHint: 'SWIPE OR USE ← → KEYS TO EXPLORE WORLDS',
    marketsCaption: 'OPERABIO SEOUL · ISO 13485 · 40+ MARKETS',
  },
  ko: {
    originPrefix: '서울',
    technicalDossier: '기술 사양서 보기',
    explorePrefix: '자세히 보기:',
    addToRfq: '+ 견적 리스트 추가',
    addedToRfq: '견적 리스트에 담김',
    oemPrivateLabel: 'OEM 프라이빗 라벨',
    coldChainSpec: '콜드체인 온도 기준',
    clinicalGrade: '임상 품질 등급',
    formulation: '제형 및 규격',
    explode25d: '2.5D 레이어 분리',
    assembleLayers: '기본 구성 보기',
    vialCallout: '100U 동결건조 바이알',
    boxCallout: 'KGMP 정품 시리얼 패키지',
    swipeHint: '좌우 스와이프 또는 ← → 키로 제품군 탐색',
    marketsCaption: '오페라바이오 서울 · ISO 13485 · 40+ 수출국',
  },
  es: {
    originPrefix: 'SEÚL',
    technicalDossier: 'Ficha Técnica',
    explorePrefix: 'Explorar',
    addToRfq: '+ Añadir a Cotización',
    addedToRfq: 'Añadido a Cotización',
    oemPrivateLabel: 'Marca Privada OEM',
    coldChainSpec: 'CADENA DE FRÍO',
    clinicalGrade: 'GRADO CLÍNICO',
    formulation: 'FORMULACIÓN',
    explode25d: 'Separar Capas 2.5D',
    assembleLayers: 'Vista Ensamblada',
    vialCallout: 'Vial Liofilizado 100U',
    boxCallout: 'Estuche Serializado KGMP',
    swipeHint: 'DESLIZA O USA LAS TECLAS ← → PARA EXPLORAR',
    marketsCaption: 'OPERABIO SEÚL · ISO 13485 · 40+ MERCADOS',
  },
};

const WORLDS: HeroWorld[] = [
  {
    id: 'botulinum',
    indexLabel: '01',
    watermark: 'BOTULAX',
    tempSpec: '2–8°C',
    puritySpec: '99.8%',
    bgGradient:
      'radial-gradient(920px 620px at 54% 48%, #FFFFFF 0%, #EBF3FA 44%, #CFE1F2 100%)',
    haloColor: 'rgba(28, 107, 160, 0.16)',
    accentColor: '#1C6BA0',
    inkColor: '#062A44',
    particleColors: ['#63B3ED', '#90CDF4', '#1C6BA0'],
    thumb: assetUrl('/products/botulax-100.jpg'),
    isLayeredBotulax: true,
    copy: {
      en: {
        name: 'Botulax 100U',
        subtitle: 'Clostridium Botulinum Toxin Type A',
        activeSpec: '100U Lyophilized · KGMP',
        description:
          'Flagship Korean neurotoxin manufactured under strict KGMP & ISO 13485 standards with validated global cold-chain logistics.',
      },
      ko: {
        name: '보툴렉스 100U',
        subtitle: '클로스트리디움 보툴리눔 톡신 A형',
        activeSpec: '100U 동결건조 · KGMP',
        description:
          '엄격한 KGMP 및 ISO 13485 기준하에 제조되며 검증된 글로벌 콜드체인 물류로 공급되는 대한민국 대표 신경독소 제제입니다.',
      },
      es: {
        name: 'Botulax 100U',
        subtitle: 'Toxina Botulínica Tipo A',
        activeSpec: '100U Liofilizado · KGMP',
        description:
          'Neurotoxina coreana insignia fabricada bajo estrictos estándares KGMP e ISO 13485 con logística global de cadena de frío validada.',
      },
    },
  },
  {
    id: 'fillers',
    indexLabel: '02',
    watermark: 'HYALURON',
    tempSpec: '15–25°C',
    puritySpec: 'CE / MFDS',
    bgGradient:
      'radial-gradient(920px 620px at 54% 48%, #FFFFFF 0%, #F4F1FC 45%, #DED6F5 100%)',
    haloColor: 'rgba(91, 91, 214, 0.16)',
    accentColor: '#5B5BD6',
    inkColor: '#1C2252',
    particleColors: ['#8E8AEF', '#BDB9F8', '#5B5BD6'],
    thumb: assetUrl('/categories/fillers.jpg'),
    copy: {
      en: {
        name: 'Cross-Linked HA',
        subtitle: 'Monophasic Dermal Filler Architecture',
        activeSpec: '24 mg/mL · BDDE Free Residual',
        description:
          'High-cohesivity hyaluronic acid gels engineered for precision sculpting, natural rheology, and turnkey private-label OEM syringes.',
      },
      ko: {
        name: '가교 히알루론산 필러',
        subtitle: '모노페이직 더말 필러 아키텍처',
        activeSpec: '24 mg/mL · 무잔류 BDDE 공법',
        description:
          '정교한 윤곽 형성과 자연스러운 점탄성을 구현하며, 턴키 프라이빗 라벨 OEM 시린지 공급에 최적화된 고응집 HA 겔입니다.',
      },
      es: {
        name: 'Ácido Hialurónico',
        subtitle: 'Arquitectura de Relleno Dérmico Monofásico',
        activeSpec: '24 mg/mL · Sin Residuo BDDE',
        description:
          'Geles de ácido hialurónico de alta cohesividad diseñados para perfilado preciso, reología natural y jeringas OEM llave en mano.',
      },
    },
  },
  {
    id: 'boosters',
    indexLabel: '03',
    watermark: 'EXOSOME',
    tempSpec: '2–8°C',
    puritySpec: 'Sterile ISO',
    bgGradient:
      'radial-gradient(920px 620px at 54% 48%, #FFFFFF 0%, #EAF6F1 45%, #CBE8DC 100%)',
    haloColor: 'rgba(5, 150, 105, 0.16)',
    accentColor: '#059669',
    inkColor: '#0D3830',
    particleColors: ['#34D399', '#6EE7B7', '#059669'],
    thumb: assetUrl('/categories/boosters.jpg'),
    copy: {
      en: {
        name: 'Exosome & PN',
        subtitle: 'Cellular Regenerative Skin Boosters',
        activeSpec: '5B+ Exosomes · PDRN / PN',
        description:
          'Next-generation Korean biostimulators combining polynucleotides, peptides, and lyophilized exosomes for clinical skin restoration.',
      },
      ko: {
        name: '엑소좀 & PN 부스터',
        subtitle: '세포 재생 메디컬 스킨부스터',
        activeSpec: '50억+ 엑소좀 · PDRN / PN',
        description:
          '폴리뉴클레오타이드(PN), 펩타이드 및 동결건조 엑소좀을 결합해 임상 피부 재생을 이끄는 차세대 K-바이오스티뮬레이터입니다.',
      },
      es: {
        name: 'Exosomas y PN',
        subtitle: 'Skin Boosters de Regeneración Celular',
        activeSpec: '5B+ Exosomas · PDRN / PN',
        description:
          'Bioestimuladores coreanos de nueva generación que combinan polinucleótidos, péptidos y exosomas liofilizados para restauración dérmica.',
      },
    },
  },
  {
    id: 'lipolysis',
    indexLabel: '04',
    watermark: 'CONTOUR',
    tempSpec: '15–25°C',
    puritySpec: 'GMP Lab',
    bgGradient:
      'radial-gradient(920px 620px at 54% 48%, #FFFFFF 0%, #F8F3EA 45%, #EAE0CD 100%)',
    haloColor: 'rgba(180, 123, 43, 0.15)',
    accentColor: '#A67229',
    inkColor: '#2B3A40',
    particleColors: ['#D6A860', '#E7C891', '#A67229'],
    thumb: assetUrl('/categories/lipolysis.jpg'),
    copy: {
      en: {
        name: 'Lipolysis Complex',
        subtitle: 'Targeted Metabolic Contouring',
        activeSpec: 'PPC · Deoxycholate · Peptides',
        description:
          'Precision-formulated injectable contouring ampoules designed for clinical safety, rapid diffusion, and high-volume distributor supply.',
      },
      ko: {
        name: '윤곽 리폴리시스',
        subtitle: '표적 대사 컨투어링 솔루션',
        activeSpec: 'PPC · 데옥시콜레이트 · 펩타이드',
        description:
          '임상 안전성과 빠른 확산력을 고려해 정밀 처방되었으며, 글로벌 유통사를 위한 대량 공급이 가능한 컨투어링 앰플입니다.',
      },
      es: {
        name: 'Complejo Lipolítico',
        subtitle: 'Contorneado Metabólico Focalizado',
        activeSpec: 'PPC · Desoxicolato · Péptidos',
        description:
          'Ampollas inyectables de contorneado formuladas con precisión para seguridad clínica, rápida difusión y suministro mayorista.',
      },
    },
  },
];

// Deterministic floating molecular glass spheres around the centerpiece (inspired by Ref 1 & Ref 2)
const FLOATING_SPHERES = [
  { x: '16%', y: '22%', size: 22, depth: 1.4, dur: 5.8, delay: 0 },
  { x: '78%', y: '18%', size: 32, depth: -1.6, dur: 6.4, delay: 0.4 },
  { x: '84%', y: '62%', size: 18, depth: 1.2, dur: 5.2, delay: 0.8 },
  { x: '24%', y: '72%', size: 26, depth: -1.1, dur: 6.8, delay: 0.2 },
  { x: '64%', y: '26%', size: 12, depth: 0.9, dur: 4.9, delay: 0.6 },
  { x: '36%', y: '20%', size: 14, depth: -1.3, dur: 5.5, delay: 1.0 },
];

export const HeroUnboxingShowcase: React.FC<HeroUnboxingShowcaseProps> = ({
  t,
  locale,
  isFlagshipSelected = false,
  onToggleFlagshipQuote,
  onOpenFlagshipPage,
  onSelectCategory,
}) => {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [separated, setSeparated] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const world = WORLDS[activeIdx];
  const worldCopy = world.copy[locale];
  const ui = HERO_UI[locale];

  const goTo = (nextIdx: number) => {
    const wrapped = (nextIdx + WORLDS.length) % WORLDS.length;
    setDirection(nextIdx >= activeIdx ? 1 : -1);
    setActiveIdx(wrapped);
    if (wrapped !== 0) setSeparated(false);
  };

  // Keyboard arrow navigation (like Ref 1 Sip Theory)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') goTo(activeIdx + 1);
      if (e.key === 'ArrowLeft') goTo(activeIdx - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx]);

  // Smooth pointer parallax for the frameless floating centerpiece
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 110, damping: 22, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 110, damping: 22, mass: 0.6 });

  const watermarkX = useTransform(smoothX, [-0.5, 0.5], [26, -26]);
  const productX = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);
  const productY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);
  const vialOffsetX = useTransform(smoothX, [-0.5, 0.5], [24, -24]);
  const vialOffsetY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -60) goTo(activeIdx + 1);
    else if (info.offset.x > 60) goTo(activeIdx - 1);
  };

  return (
    <div id="overview" className="relative overflow-hidden">
      {/* ============================================================
          ACT 1 — 100VH FULL-BLEED MORPHING CLINICAL STAGE
          Inspired by Ref 1 (Sip Theory) + Ref 2 (Crocs) + Ref 3 (Smash)
      ============================================================ */}
      <motion.section
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.08}
        onDragEnd={handleDragEnd}
        animate={{ background: world.bgGradient }}
        transition={{ duration: 0.8, ease: SURGICAL_EASE }}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-24 pb-8 select-none cursor-grab active:cursor-grabbing"
      >
        {/* Ambient Studio Halo behind Centerpiece */}
        <motion.div
          animate={{ backgroundColor: world.haloColor }}
          transition={{ duration: 0.85, ease: SURGICAL_EASE }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]"
        />

        {/* Subtle Architectural Calibration Grid */}
        <div className="clinical-grid-light pointer-events-none absolute inset-0 opacity-60" />

        {/* GIANT EDGE-TO-EDGE BACKGROUND WATERMARK TYPOGRAPHY (Sip Theory signature) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.span
              key={world.id}
              style={prefersReduced ? undefined : { x: watermarkX }}
              initial={{ opacity: 0, x: direction * 90, scale: 0.96 }}
              animate={{ opacity: 0.085, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -direction * 90, scale: 1.03 }}
              transition={{ duration: 0.72, ease: SURGICAL_EASE }}
              className="whitespace-nowrap font-display text-[21vw] font-bold leading-none tracking-[-0.04em] text-petrol-950"
            >
              {world.watermark}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* FLOATING 3D MOLECULAR GLASS SPHERES (Crocs + Sip Theory depth particles) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {FLOATING_SPHERES.map((s, i) => (
            <motion.div
              key={i}
              animate={
                prefersReduced
                  ? { backgroundColor: world.particleColors[i % 3] }
                  : {
                      y: [0, -14 * s.depth, 0],
                      x: [0, 8 * s.depth, 0],
                      backgroundColor: world.particleColors[i % 3],
                    }
              }
              transition={{
                y: { duration: s.dur, repeat: Infinity, ease: 'easeInOut', delay: s.delay },
                x: { duration: s.dur * 1.2, repeat: Infinity, ease: 'easeInOut', delay: s.delay },
                backgroundColor: { duration: 0.8, ease: SURGICAL_EASE },
              }}
              style={{
                left: s.x,
                top: s.y,
                width: s.size,
                height: s.size,
                boxShadow:
                  'inset -4px -4px 10px rgba(12, 45, 59, 0.18), inset 4px 4px 10px rgba(255, 255, 255, 0.85), 0 12px 24px -8px rgba(12, 45, 59, 0.18)',
              }}
              className="absolute rounded-full opacity-55 backdrop-blur-sm"
            />
          ))}
        </div>

        {/* MAIN STAGE CONTENT: Floating Editorial Copy + Frameless Centerpiece + Precision Specs */}
        <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-12">
          {/* LEFT: Crisp Editorial Copy (Zero Card Box!) */}
          <div className="order-2 lg:order-1 lg:col-span-4">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={world.id}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.52, ease: SURGICAL_EASE }}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: world.accentColor }}
                  />
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-petrol-700">
                    {ui.originPrefix} · {world.indexLabel} / 04
                  </span>
                </div>

                <h1
                  className="mt-4 font-editorial text-5xl font-medium leading-[0.98] tracking-[-0.025em] sm:text-6xl"
                  style={{ color: world.inkColor }}
                >
                  {worldCopy.name}
                </h1>
                <p className="mt-2 font-editorial text-xl italic text-petrol-700/80">
                  {worldCopy.subtitle}
                </p>

                <p className="mt-4 max-w-sm text-sm leading-relaxed text-petrol-800/80">
                  {worldCopy.description}
                </p>

                {/* Primary & Secondary Actions */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  {world.isLayeredBotulax && onOpenFlagshipPage ? (
                    <motion.button
                      type="button"
                      onClick={onOpenFlagshipPage}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{ backgroundColor: world.accentColor }}
                      className="group inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold text-white shadow-clinical transition-opacity hover:opacity-92 sm:text-sm"
                    >
                      {ui.technicalDossier}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </motion.button>
                  ) : (
                    <motion.button
                      type="button"
                      onClick={() => onSelectCategory?.(world.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{ backgroundColor: world.accentColor }}
                      className="group inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold text-white shadow-clinical transition-opacity hover:opacity-92 sm:text-sm"
                    >
                      {ui.explorePrefix} {worldCopy.name}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </motion.button>
                  )}

                  {world.isLayeredBotulax && onToggleFlagshipQuote ? (
                    <button
                      type="button"
                      onClick={onToggleFlagshipQuote}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-5 py-3 text-xs font-semibold transition-all sm:text-sm ${
                        isFlagshipSelected
                          ? 'border-[#1C6BA0] bg-[#1C6BA0]/10 text-[#0C3E63]'
                          : 'border-petrol-900/20 bg-white/60 text-petrol-900 backdrop-blur-md hover:bg-white'
                      }`}
                    >
                      {isFlagshipSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> {ui.addedToRfq}
                        </>
                      ) : (
                        ui.addToRfq
                      )}
                    </button>
                  ) : (
                    <a
                      href="#oem"
                      className="inline-flex items-center gap-2 rounded-full border border-petrol-900/20 bg-white/60 px-5 py-3 text-xs font-semibold text-petrol-900 backdrop-blur-md transition-colors hover:bg-white sm:text-sm"
                    >
                      {ui.oemPrivateLabel}
                    </a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* CENTER: FRAMELESS FLOATING PRODUCT STAGE (Zero Card Container!) */}
          <div className="order-1 flex flex-col items-center justify-center lg:order-2 lg:col-span-5">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={world.id}
                initial={{ opacity: 0, x: direction * 85, scale: 0.9, rotate: direction * 4 }}
                animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, x: -direction * 85, scale: 0.9, rotate: -direction * 4 }}
                transition={{ duration: 0.68, ease: SURGICAL_EASE }}
                className="relative flex h-[340px] w-full max-w-[440px] items-center justify-center sm:h-[440px]"
              >
                {/* Ground Soft Studio Contact Shadow */}
                <div className="pointer-events-none absolute bottom-4 h-8 w-56 rounded-full bg-petrol-900/20 blur-2xl" />

                {world.isLayeredBotulax ? (
                  <>
                    {/* FRAMELESS 2.5D BOTULAX BOX + VIAL */}
                    <motion.div
                      style={prefersReduced ? undefined : { x: productX, y: productY }}
                      className="relative z-10 flex items-end justify-center"
                    >
                      <motion.img
                        src={assetUrl('/products/botulax-layer-box.png')}
                        alt="Botulax 100U Box"
                        animate={{
                          x: separated ? 48 : 14,
                          y: separated ? -12 : 0,
                          scale: separated ? 0.95 : 1,
                          rotate: separated ? 3 : 0,
                        }}
                        transition={{ duration: 0.62, ease: SURGICAL_EASE }}
                        className="h-[270px] w-auto object-contain drop-shadow-[0_28px_38px_rgba(12,45,59,0.22)] sm:h-[355px]"
                        draggable={false}
                      />
                    </motion.div>

                    <motion.div
                      style={prefersReduced ? undefined : { x: vialOffsetX, y: vialOffsetY }}
                      className="pointer-events-none absolute bottom-9 z-20 flex items-end justify-center"
                    >
                      <motion.img
                        src={assetUrl('/products/botulax-layer-vial.png')}
                        alt="Botulax 100U Vial"
                        animate={{
                          x: separated ? -76 : -42,
                          y: separated ? 8 : 0,
                          scale: separated ? 1.1 : 1,
                          rotate: separated ? -4 : 0,
                        }}
                        transition={{ duration: 0.62, ease: SURGICAL_EASE }}
                        className="h-[210px] w-auto object-contain drop-shadow-[0_30px_36px_rgba(12,45,59,0.28)] sm:h-[270px]"
                        draggable={false}
                      />
                    </motion.div>

                    {/* Floating Exploded Layer Callout Pills (Ref 3 precision style) */}
                    <motion.div
                      animate={{ opacity: separated ? 1 : 0, y: separated ? 0 : 10 }}
                      transition={{ duration: 0.36, ease: SURGICAL_EASE }}
                      className="pointer-events-none absolute left-0 top-10 z-30 rounded-full border border-petrol-900/15 bg-white/85 px-3.5 py-1.5 font-mono text-[10px] font-medium text-petrol-900 shadow-clinical backdrop-blur-md"
                    >
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#1C6BA0]" />
                      {ui.vialCallout}
                    </motion.div>
                    <motion.div
                      animate={{ opacity: separated ? 1 : 0, y: separated ? 0 : 10 }}
                      transition={{ duration: 0.36, delay: 0.06, ease: SURGICAL_EASE }}
                      className="pointer-events-none absolute right-0 bottom-14 z-30 rounded-full border border-petrol-900/15 bg-white/85 px-3.5 py-1.5 font-mono text-[10px] font-medium text-petrol-900 shadow-clinical backdrop-blur-md"
                    >
                      {ui.boxCallout}
                    </motion.div>
                  </>
                ) : (
                  /* FRAMELESS SCULPTURAL GLASS MEDALLION FOR WORLDS 02-04 */
                  <motion.div
                    style={prefersReduced ? undefined : { x: productX, y: productY }}
                    className="relative flex h-[290px] w-[290px] items-center justify-center sm:h-[360px] sm:w-[360px]"
                  >
                    {/* Outer Orbital Precision Ring */}
                    <div
                      className="pointer-events-none absolute -inset-5 rounded-full border border-dashed opacity-35"
                      style={{ borderColor: world.accentColor }}
                    />
                    <div className="relative h-full w-full overflow-hidden rounded-full border-4 border-white/85 shadow-[0_36px_80px_-24px_rgba(12,45,59,0.28)]">
                      <img
                        src={world.thumb}
                        alt={worldCopy.name}
                        className="h-full w-full object-cover"
                        draggable={false}
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/35" />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* RIGHT: Precision Clinical Telemetry (Ref 3 technical spec column) */}
          <div className="order-3 hidden flex-col items-end text-right lg:flex lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={world.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: SURGICAL_EASE }}
                className="space-y-5"
              >
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-petrol-700/70">
                    {ui.coldChainSpec}
                  </p>
                  <p
                    className="mt-1 font-display text-3xl font-bold tracking-tight"
                    style={{ color: world.inkColor }}
                  >
                    {world.tempSpec}
                  </p>
                </div>

                <div className="ml-auto h-px w-16 bg-petrol-900/15" />

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-petrol-700/70">
                    {ui.clinicalGrade}
                  </p>
                  <p
                    className="mt-1 font-display text-2xl font-semibold"
                    style={{ color: world.accentColor }}
                  >
                    {world.puritySpec}
                  </p>
                </div>

                <div className="ml-auto h-px w-16 bg-petrol-900/15" />

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-petrol-700/70">
                    {ui.formulation}
                  </p>
                  <p className="mt-1 font-mono text-xs font-medium text-petrol-800">
                    {worldCopy.activeSpec}
                  </p>
                </div>

                {world.isLayeredBotulax && (
                  <button
                    type="button"
                    onClick={() => setSeparated((v) => !v)}
                    className="mt-2 inline-flex items-center gap-2 rounded-full border border-petrol-900/15 bg-white/75 px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-petrol-900 backdrop-blur-md transition-all hover:bg-white"
                  >
                    <Layers className="h-3.5 w-3.5 text-[#1C6BA0]" />
                    {separated ? ui.assembleLayers : ui.explode25d}
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* BOTTOM DOCK: Circular Product World Switcher (Sip Theory) + Precision Ruler (Smash) */}
        <div className="relative z-20 mx-auto mt-6 flex w-full max-w-7xl flex-col items-center gap-5 px-5 sm:px-8">
          <div className="flex items-center gap-3 rounded-full border border-petrol-900/10 bg-white/70 px-3 py-2 shadow-clinical backdrop-blur-xl">
            <button
              type="button"
              onClick={() => goTo(activeIdx - 1)}
              aria-label="Previous product world"
              className="flex h-8 w-8 items-center justify-center rounded-full text-petrol-800 transition-colors hover:bg-petrol-900/10"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              {WORLDS.map((w, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-label={w.copy[locale].name}
                    className="group relative flex items-center gap-2 rounded-full p-0.5 transition-all focus:outline-none"
                  >
                    <div
                      className={`relative h-10 w-10 overflow-hidden rounded-full border-2 transition-all duration-300 ${
                        isActive
                          ? 'scale-110 shadow-md'
                          : 'border-white/80 opacity-65 hover:opacity-100'
                      }`}
                      style={isActive ? { borderColor: w.accentColor } : undefined}
                    >
                      <img
                        src={w.thumb}
                        alt={w.copy[locale].name}
                        className="h-full w-full object-cover"
                        draggable={false}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => goTo(activeIdx + 1)}
              aria-label="Next product world"
              className="flex h-8 w-8 items-center justify-center rounded-full text-petrol-800 transition-colors hover:bg-petrol-900/10"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Precision Calibration Ruler Bar (inspired by Ref 3) */}
          <div className="flex w-full items-center justify-between border-t border-petrol-900/12 pt-3 font-mono text-[10px] tracking-[0.16em] text-petrol-800/70 sm:pr-20">
            <span className="flex items-center gap-2">
              <Snowflake className="h-3 w-3 text-[#1C6BA0]" />
              {ui.swipeHint}
            </span>
            <span className="hidden sm:inline">{ui.marketsCaption}</span>
            <span>{world.indexLabel} / 04</span>
          </div>
        </div>
      </motion.section>

      {/* ============================================================
          ACT 2 — CLEAN DUAL B2B SUPPLY ARCHITECTURE (Luminous Ceramic)
      ============================================================ */}
      <section className="relative border-t border-petrol-900/10 bg-white py-20 text-petrol-950 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            variants={staggerContainer}
            className="grid gap-6 lg:grid-cols-2"
          >
            {/* Track 01: OEM & Private Label */}
            <motion.a
              href="#oem"
              variants={revealUp}
              className="group flex flex-col justify-between rounded-[28px] border border-pearl-300 bg-pearl-100/70 p-8 transition-all duration-500 hover:-translate-y-1 hover:border-[#1C6BA0]/45 hover:bg-white hover:shadow-clinical-lg sm:p-10"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#1C6BA0]">
                    01 / {t.tracks.oemTag}
                  </span>
                  <ShieldCheck className="h-5 w-5 text-petrol-700/50 transition-colors group-hover:text-[#1C6BA0]" />
                </div>
                <h2 className="mt-5 font-editorial text-3xl font-medium tracking-tight text-petrol-950 sm:text-4xl">
                  {t.tracks.oemTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-titanium-500">
                  {t.tracks.oemDesc}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-pearl-300/80 pt-5">
                  {t.tracks.oemBullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 text-xs text-petrol-800">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1C6BA0]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-petrol-900 transition-colors group-hover:text-[#1C6BA0]">
                {t.tracks.oemCta}
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
              </div>
            </motion.a>

            {/* Track 02: Finished Clinical Portfolio */}
            <motion.a
              href="#catalog"
              variants={revealUp}
              className="group flex flex-col justify-between rounded-[28px] border border-pearl-300 bg-pearl-100/70 p-8 transition-all duration-500 hover:-translate-y-1 hover:border-petrol-600/40 hover:bg-white hover:shadow-clinical-lg sm:p-10"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-petrol-700">
                    02 / {t.tracks.wholesaleTag}
                  </span>
                  <Sparkles className="h-5 w-5 text-petrol-700/50 transition-colors group-hover:text-petrol-700" />
                </div>
                <h2 className="mt-5 font-editorial text-3xl font-medium tracking-tight text-petrol-950 sm:text-4xl">
                  {t.tracks.wholesaleTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-titanium-500">
                  {t.tracks.wholesaleDesc}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-pearl-300/80 pt-5">
                  {t.tracks.wholesaleBullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 text-xs text-petrol-800">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-petrol-600" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-petrol-900 transition-colors group-hover:text-petrol-700">
                {t.tracks.wholesaleCta}
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
              </div>
            </motion.a>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
