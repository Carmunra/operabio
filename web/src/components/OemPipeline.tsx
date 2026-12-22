import React, { useEffect, useMemo, useRef, useState } from 'react';
import { assetUrl } from '../lib/asset';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  FlaskConical,
  Globe2,
  Microscope,
  PackageCheck,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { TranslationSchema } from '../i18n/translations';
import { SURGICAL_EASE, VIEWPORT_ONCE, revealUp } from '../lib/motion';

interface OemPipelineProps {
  t: TranslationSchema;
}

interface MoleculeNode {
  num: string;
  title: string;
  subtitle: string;
  detail: string;
  deliverable: string;
  duration: string;
  chemTag: string;
  icon: React.FC<{ className?: string }>;
  /** Angle in degrees (-90 = top vertex of vertical hexagon, clockwise every 60deg) */
  angleDeg: number;
  /** Offset angle for small peripheral functional side-group atom (kept clear of stage text) */
  branchAngleDeg: number;
  labelAlign: 'top' | 'right' | 'bottom' | 'left';
}

const CX = 380;
const CY = 250;
const R = 144;

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

/** Offset parallel line segment for crisp chemical double-bond rendering */
function offsetSegment(
  a: { x: number; y: number },
  b: { x: number; y: number },
  offsetPx: number
) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  // Perpendicular unit vector pointing inward toward hexagon center
  const nx = -dy / len;
  const ny = dx / len;
  // Shorten inner double-bond slightly so it looks like an authentic skeletal formula
  const trim = 0.14;
  return {
    x1: a.x + dx * trim + nx * offsetPx,
    y1: a.y + dy * trim + ny * offsetPx,
    x2: b.x - dx * trim + nx * offsetPx,
    y2: b.y - dy * trim + ny * offsetPx,
  };
}

export const OemPipeline: React.FC<OemPipelineProps> = ({ t }) => {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const prevIndexRef = useRef(0);

  const baseSteps = t.oemPipeline.steps;
  const nodes: MoleculeNode[] = useMemo(
    () => [
      {
        num: '01',
        title: baseSteps[0].title,
        subtitle: baseSteps[0].subtitle,
        detail: baseSteps[0].detail,
        deliverable: baseSteps[0].deliverable,
        duration: 'Week 1–2',
        chemTag: 'R-NH₂',
        icon: FlaskConical,
        angleDeg: -90,
        branchAngleDeg: -142,
        labelAlign: 'top',
      },
      {
        num: '02',
        title: 'Lab Prototype & Rheology QA',
        subtitle: 'Viscosity, Purity & Endotoxin Testing',
        detail:
          'Stability validation, cross-linking density calibration, and sterile sample batch dispatch for your clinical evaluation team.',
        deliverable: 'Validated Lab Sample & Stability Report',
        duration: 'Week 2–4',
        chemTag: 'OH',
        icon: Microscope,
        angleDeg: -30,
        branchAngleDeg: -72,
        labelAlign: 'right',
      },
      {
        num: '03',
        title: baseSteps[1].title,
        subtitle: baseSteps[1].subtitle,
        detail: baseSteps[1].detail,
        deliverable: baseSteps[1].deliverable,
        duration: 'Week 4–7',
        chemTag: 'GMP',
        icon: ShieldCheck,
        angleDeg: 30,
        branchAngleDeg: 74,
        labelAlign: 'right',
      },
      {
        num: '04',
        title: baseSteps[2].title,
        subtitle: baseSteps[2].subtitle,
        detail: baseSteps[2].detail,
        deliverable: baseSteps[2].deliverable,
        duration: 'Week 7–9',
        chemTag: 'HA-X',
        icon: PackageCheck,
        angleDeg: 90,
        branchAngleDeg: 42,
        labelAlign: 'bottom',
      },
      {
        num: '05',
        title: baseSteps[3].title,
        subtitle: baseSteps[3].subtitle,
        detail: baseSteps[3].detail,
        deliverable: baseSteps[3].deliverable,
        duration: 'Week 9–11',
        chemTag: 'ISO',
        icon: FileCheck2,
        angleDeg: 150,
        branchAngleDeg: 108,
        labelAlign: 'left',
      },
      {
        num: '06',
        title: 'Global Cold-Chain Dispatch',
        subtitle: 'Seoul (ICN) Temperature-Controlled Air Freight',
        detail:
          'Validated thermal packaging, real-time data loggers, and customs clearance documentation coordinated directly from our Gangnam-gu export desk.',
        deliverable: 'Insured International Cold-Chain Delivery',
        duration: 'Week 11–12',
        chemTag: '2–8°C',
        icon: Globe2,
        angleDeg: 210,
        branchAngleDeg: -108,
        labelAlign: 'left',
      },
    ],
    [baseSteps]
  );

  // Precompute all 6 hexagonal vertices, 6 covalent bonds, and 6 peripheral functional side-chains
  const { vertices, bonds, sideBranches, innerHexPoints } = useMemo(() => {
    const verts = nodes.map((n) => polar(CX, CY, R, n.angleDeg));

    // 6 perimeter covalent bonds: 0->1, 1->2, 2->3, 3->4, 4->5, and closing bond 5->0
    const bList = verts.map((a, idx) => {
      const nextIdx = (idx + 1) % verts.length;
      const b = verts[nextIdx];
      // Alternating aromatic double bonds on indices 1, 3, 5 (classic Kekulé benzene structure)
      const isDouble = idx % 2 === 1;
      const innerLine = offsetSegment(a, b, 11);
      return {
        idx,
        from: a,
        to: b,
        isDouble,
        innerLine,
        // Bond idx synthesizes when reaching next stage; closing bond (idx 5) synthesizes at stage 06
        unlockAtIndex: idx === 5 ? 5 : idx + 1,
      };
    });

    // Peripheral side-chain functional atoms sprouting cleanly in diagonal gaps
    const branches = nodes.map((n, idx) => {
      const origin = verts[idx];
      const tip = polar(origin.x, origin.y, 56, n.branchAngleDeg);
      const subTip = polar(tip.x, tip.y, 26, n.branchAngleDeg + (idx % 2 === 0 ? -32 : 32));
      return { idx, origin, tip, subTip, tag: n.chemTag };
    });

    // Inner delocalized resonance hexagon (lights up at Stage 06)
    const innerPts = nodes
      .map((n) => {
        const p = polar(CX, CY, R * 0.64, n.angleDeg);
        return `${p.x},${p.y}`;
      })
      .join(' ');

    return {
      vertices: verts,
      bonds: bList,
      sideBranches: branches,
      innerHexPoints: innerPts,
    };
  }, [nodes]);

  const selectStage = (idx: number, stopAuto = true) => {
    const clamped = Math.max(0, Math.min(nodes.length - 1, idx));
    if (stopAuto) setIsPlaying(false);
    setDirection(clamped >= prevIndexRef.current ? 1 : -1);
    prevIndexRef.current = clamped;
    setActiveIndex(clamped);
    setPulseKey((k) => k + 1);
  };

  // Auto-play synthesis tour from Atom 01 -> Complete Molecule (06)
  useEffect(() => {
    if (!isPlaying) return;
    if (activeIndex >= nodes.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      selectStage(activeIndex + 1, false);
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [isPlaying, activeIndex, nodes.length]);

  const current = nodes[activeIndex];
  const ActiveIcon = current.icon;
  const isCompleted = activeIndex === nodes.length - 1;
  const activePos = vertices[activeIndex];

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (isCompleted) {
      selectStage(0, false);
      window.setTimeout(() => setIsPlaying(true), 240);
    } else {
      setIsPlaying(true);
    }
  };

  return (
    <section
      id="oem"
      className="relative scroll-mt-20 overflow-hidden border-t border-white/[0.08] surface-obsidian film-grain py-24 text-white lg:py-28"
    >
      {/* Full HD 1920x1080 Real 3D Glowing Molecule Background Video (Pexels Free License) */}
      {!prefersReduced && (
        <video
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-75"
        >
          <source src={assetUrl('/videos/oem-molecular-bg.mp4?v=hd')} type="video/mp4" />
        </video>
      )}
      <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#041D31]/72 via-[#062A44]/45 to-[#041D31]/82" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top Header + Synthesis Controls */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <motion.div
            variants={revealUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="max-w-2xl"
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#63B3ED]" />
              <span className="font-mono text-[11px] tracking-[0.18em] text-[#C5DCF0]">
                MOLECULAR OEM SYNTHESIS · 12-WEEK ROADMAP
              </span>
            </div>
            <h2 className="mt-4 font-editorial text-4xl font-medium leading-[1.04] tracking-[-0.02em] text-white sm:text-5xl">
              {t.oemPipeline.heading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#CBE0E6]/85 sm:text-base">
              {t.oemPipeline.subheading}
            </p>
          </motion.div>

          <div className="flex flex-wrap items-center gap-2.5">
            <motion.button
              type="button"
              onClick={handleTogglePlay}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.16, ease: SURGICAL_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-[#63B3ED]/50 bg-[#1C6BA0]/30 px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_30px_-10px_rgba(28,107,160,0.5)] transition-colors hover:bg-[#1C6BA0]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause Synthesis
                </>
              ) : isCompleted ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay Molecule
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Synthesize Molecule
                </>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => selectStage(activeIndex - 1)}
              disabled={activeIndex === 0}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#2DD4BF]/60 hover:bg-white/10 disabled:opacity-30"
              aria-label="Previous stage"
            >
              <ChevronLeft className="h-4 w-4" />
            </motion.button>

            <span className="min-w-[84px] text-center font-mono text-xs text-[#CBE0E6]">
              BOND <strong className="text-white">{current.num}</strong> / 06
            </span>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => selectStage(activeIndex + 1)}
              disabled={activeIndex === nodes.length - 1}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#2DD4BF]/60 hover:bg-white/10 disabled:opacity-30"
              aria-label="Next stage"
            >
              <ChevronRight className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        {/* ============================================================
            MAIN HEXAGONAL MOLECULAR SYNTHESIS + MILESTONE DOSSIER
        ============================================================ */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* LEFT: INTERACTIVE MOLECULAR STRUCTURE CANVAS (Desktop) */}
          <div className="hidden lg:col-span-7 lg:block">
            <div className="glass-dark relative flex items-center justify-center overflow-hidden rounded-[32px] px-4 py-8">
              {/* Ambient Molecular Resonance Glow */}
              <motion.div
                animate={{
                  opacity: isCompleted ? 0.52 : 0.18,
                  scale: isCompleted ? 1.18 : 0.94,
                }}
                transition={{ duration: 0.85, ease: SURGICAL_EASE }}
                className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#63B3ED]/28 blur-[95px]"
              />

              <div className="relative w-full max-w-[780px]">
                <svg
                  viewBox="-60 0 880 500"
                  className="h-[490px] w-full overflow-visible"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="molBondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#BEE3F8" />
                      <stop offset="50%" stopColor="#63B3ED" />
                      <stop offset="100%" stopColor="#1C6BA0" />
                    </linearGradient>

                    <filter id="molGlow" x="-40%" y="-40%" width="180%" height="180%">
                      <feGaussianBlur stdDeviation="4.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* 1. Ghost Hexagonal Blueprint Skeleton (always visible as subtle lab guide) */}
                  <polygon
                    points={vertices.map((v) => `${v.x},${v.y}`).join(' ')}
                    stroke="rgba(255,255,255,0.11)"
                    strokeWidth="2"
                    strokeDasharray="5 6"
                    fill="none"
                  />

                  {/* 2. Inner Aromatic Resonance Hexagon + Delocalized Orbital Ring (Blooms at Stage 06!) */}
                  <motion.polygon
                    points={innerHexPoints}
                    animate={{
                      opacity: isCompleted ? 0.55 : 0.08,
                      scale: isCompleted ? 1 : 0.88,
                    }}
                    transition={{ duration: 0.85, ease: SURGICAL_EASE }}
                    style={{ transformOrigin: `${CX}px ${CY}px` }}
                    stroke="#63B3ED"
                    strokeWidth="1.4"
                    strokeDasharray="4 4"
                    fill={isCompleted ? 'rgba(99, 179, 237, 0.09)' : 'none'}
                  />

                  <motion.circle
                    cx={CX}
                    cy={CY}
                    r={R * 0.52}
                    stroke="#BEE3F8"
                    strokeWidth="1.2"
                    strokeDasharray="10 8"
                    animate={
                      isCompleted
                        ? {
                            opacity: 0.5,
                            rotate: prefersReduced ? 0 : 360,
                          }
                        : { opacity: 0 }
                    }
                    transition={{
                      opacity: { duration: 0.7 },
                      rotate: { duration: 28, repeat: Infinity, ease: 'linear' },
                    }}
                    style={{ transformOrigin: `${CX}px ${CY}px` }}
                  />

                  {/* 3. Radial Valence Spokes connecting Synthesized Atoms to Nucleus on Completion */}
                  {vertices.map((v, i) => (
                    <motion.line
                      key={`spoke-${i}`}
                      x1={CX}
                      y1={CY}
                      x2={v.x}
                      y2={v.y}
                      initial={{ opacity: 0 }}
                      animate={{
                        opacity: isCompleted ? 0.28 : i === activeIndex ? 0.35 : 0,
                      }}
                      transition={{ duration: 0.55, delay: isCompleted ? i * 0.04 : 0 }}
                      stroke="#63B3ED"
                      strokeWidth="1"
                      strokeDasharray="3 5"
                    />
                  ))}

                  {/* 4. Synthesized Covalent Bonds (Single & Double Bonds drawing step-by-step!) */}
                  {bonds.map((bond) => {
                    const isFormed = activeIndex >= bond.unlockAtIndex;
                    return (
                      <g key={`bond-${bond.idx}`}>
                        {/* Primary Covalent Bond */}
                        <motion.path
                          d={`M ${bond.from.x} ${bond.from.y} L ${bond.to.x} ${bond.to.y}`}
                          pathLength={1}
                          stroke="url(#molBondGrad)"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray="1"
                          filter="url(#molGlow)"
                          initial={{ strokeDashoffset: 1, opacity: 0 }}
                          animate={{
                            strokeDashoffset: isFormed ? 0 : 1,
                            opacity: isFormed ? 1 : 0,
                          }}
                          transition={{
                            duration: 0.62,
                            delay: bond.idx === 5 ? 0.16 : 0,
                            ease: SURGICAL_EASE,
                          }}
                        />

                        {/* Aromatic Double-Bond Parallel Chord (=) */}
                        {bond.isDouble && (
                          <motion.path
                            d={`M ${bond.innerLine.x1} ${bond.innerLine.y1} L ${bond.innerLine.x2} ${bond.innerLine.y2}`}
                            pathLength={1}
                            stroke="#BEE3F8"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeDasharray="1"
                            initial={{ strokeDashoffset: 1, opacity: 0 }}
                            animate={{
                              strokeDashoffset: isFormed ? 0 : 1,
                              opacity: isFormed ? 0.85 : 0,
                            }}
                            transition={{
                              duration: 0.55,
                              delay: bond.idx === 5 ? 0.28 : 0.12,
                              ease: SURGICAL_EASE,
                            }}
                          />
                        )}

                        {/* Electron Pulse traveling along formed bond when molecule is complete */}
                        {isCompleted && !prefersReduced && (
                          <motion.circle
                            r="3.2"
                            fill="#FFFFFF"
                            filter="url(#molGlow)"
                            initial={{ cx: bond.from.x, cy: bond.from.y, opacity: 0 }}
                            animate={{
                              cx: [bond.from.x, bond.to.x],
                              cy: [bond.from.y, bond.to.y],
                              opacity: [0, 1, 0],
                            }}
                            transition={{
                              duration: 1.8,
                              repeat: Infinity,
                              delay: bond.idx * 0.3,
                              ease: 'easeInOut',
                            }}
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* 5. Peripheral Functional Side-Chain Branches (Sprout per step + Full Molecular Blossom on Stage 06) */}
                  {sideBranches.map((br) => {
                    const isUnlocked = activeIndex >= br.idx;
                    const showSubBranch = isCompleted;
                    return (
                      <g key={`branch-${br.idx}`}>
                        {/* Primary Side-Chain Bond */}
                        <motion.path
                          d={`M ${br.origin.x} ${br.origin.y} L ${br.tip.x} ${br.tip.y}`}
                          pathLength={1}
                          stroke="#63B3ED"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeDasharray="1"
                          initial={{ strokeDashoffset: 1, opacity: 0 }}
                          animate={{
                            strokeDashoffset: isUnlocked ? 0 : 1,
                            opacity: isUnlocked ? (isCompleted ? 0.85 : 0.45) : 0,
                          }}
                          transition={{ duration: 0.52, delay: 0.1, ease: SURGICAL_EASE }}
                        />

                        {/* Secondary Terminal Radical Atom (Sprouts at Molecular Completion!) */}
                        <motion.path
                          d={`M ${br.tip.x} ${br.tip.y} L ${br.subTip.x} ${br.subTip.y}`}
                          pathLength={1}
                          stroke="#BEE3F8"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeDasharray="1"
                          initial={{ strokeDashoffset: 1, opacity: 0 }}
                          animate={{
                            strokeDashoffset: showSubBranch ? 0 : 1,
                            opacity: showSubBranch ? 0.65 : 0,
                          }}
                          transition={{
                            duration: 0.55,
                            delay: 0.22 + br.idx * 0.05,
                            ease: SURGICAL_EASE,
                          }}
                        />

                        <motion.circle
                          cx={br.tip.x}
                          cy={br.tip.y}
                          r={isCompleted ? 6.5 : 4.5}
                          fill="#1C6BA0"
                          stroke="#BEE3F8"
                          strokeWidth="1.5"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{
                            scale: isUnlocked ? 1 : 0,
                            opacity: isUnlocked ? 1 : 0,
                          }}
                          transition={{ duration: 0.42, delay: 0.15, ease: SURGICAL_EASE }}
                          style={{ transformOrigin: `${br.tip.x}px ${br.tip.y}px` }}
                        />

                        <motion.circle
                          cx={br.subTip.x}
                          cy={br.subTip.y}
                          r="3.8"
                          fill="#EBF8FF"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{
                            scale: showSubBranch ? 1 : 0,
                            opacity: showSubBranch ? 0.9 : 0,
                          }}
                          transition={{
                            duration: 0.4,
                            delay: 0.34 + br.idx * 0.05,
                            ease: SURGICAL_EASE,
                          }}
                          style={{ transformOrigin: `${br.subTip.x}px ${br.subTip.y}px` }}
                        />

                        {/* Subtle Chemical Radical Label */}
                        <motion.text
                          x={br.tip.x + (br.tip.x >= CX ? 12 : -12)}
                          y={br.tip.y + 3.5}
                          textAnchor={br.tip.x >= CX ? 'start' : 'end'}
                          fill="#BEE3F8"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="600"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: isCompleted ? 0.85 : isUnlocked ? 0.55 : 0 }}
                          transition={{ duration: 0.4, delay: 0.22 }}
                        >
                          {br.tag}
                        </motion.text>
                      </g>
                    );
                  })}

                  {/* 6. Active Atom Valence Wave Pulse */}
                  <motion.circle
                    key={`pulse-${pulseKey}`}
                    cx={activePos.x}
                    cy={activePos.y}
                    r={26}
                    stroke="#63B3ED"
                    strokeWidth="2"
                    initial={{ scale: 0.75, opacity: 0.85 }}
                    animate={{ scale: 1.9, opacity: 0 }}
                    transition={{ duration: 0.78, ease: SURGICAL_EASE }}
                    style={{ transformOrigin: `${activePos.x}px ${activePos.y}px` }}
                  />

                  {/* 7. Molecular Completion Shockwave Hexagon */}
                  <AnimatePresence>
                    {isCompleted && (
                      <motion.polygon
                        key="hex-wave"
                        points={vertices.map((v) => `${v.x},${v.y}`).join(' ')}
                        stroke="#BEE3F8"
                        strokeWidth="2.5"
                        fill="none"
                        initial={{ scale: 0.96, opacity: 0.9 }}
                        animate={{ scale: 1.24, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.15, ease: SURGICAL_EASE }}
                        style={{ transformOrigin: `${CX}px ${CY}px` }}
                      />
                    )}
                  </AnimatePresence>
                </svg>

                {/* CENTER MOLECULAR NUCLEUS */}
                <div
                  style={{ left: `${((CX + 60) / 880) * 100}%`, top: `${(CY / 500) * 100}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-center"
                >
                  <motion.div
                    animate={
                      isCompleted
                        ? {
                            scale: [1, 1.07, 1],
                            boxShadow: '0 0 56px rgba(99, 179, 237, 0.48)',
                          }
                        : {
                            scale: 1,
                            boxShadow: '0 0 22px rgba(28, 107, 160, 0.2)',
                          }
                    }
                    transition={{ duration: 0.7, ease: SURGICAL_EASE }}
                    className={`flex h-36 w-36 flex-col items-center justify-center rounded-full border backdrop-blur-xl transition-colors duration-500 ${
                      isCompleted
                        ? 'border-[#63B3ED]/75 bg-gradient-to-b from-[#1C6BA0]/40 to-[#041D31]/95'
                        : 'border-white/15 bg-[#041D31]/88'
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {isCompleted ? (
                        <motion.div
                          key="complete"
                          initial={{ opacity: 0, scale: 0.82, filter: 'blur(6px)' }}
                          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, scale: 0.88 }}
                          transition={{ duration: 0.48, ease: SURGICAL_EASE }}
                          className="flex flex-col items-center px-2"
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C6BA0] shadow-[0_0_24px_#63B3ED]">
                            <CheckCircle2 className="h-5 w-5 text-white" />
                          </div>
                          <span className="mt-2 font-display text-xs font-bold tracking-[0.18em] text-white">
                            OPERA <span className="text-[#63B3ED]">BIO</span>
                          </span>
                          <span className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#BEE3F8]">
                            MOLECULE READY
                          </span>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="counter"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex flex-col items-center"
                        >
                          <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#8CB0BC]">
                            SYNTHESIS
                          </span>
                          <div className="mt-1 flex items-baseline overflow-hidden">
                            <AnimatePresence mode="popLayout" custom={direction}>
                              <motion.span
                                key={current.num}
                                initial={{ y: direction * 22, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -direction * 22, opacity: 0 }}
                                transition={{ duration: 0.36, ease: SURGICAL_EASE }}
                                className="inline-block font-display text-3xl font-bold text-white"
                              >
                                {current.num}
                              </motion.span>
                            </AnimatePresence>
                            <span className="ml-0.5 text-base font-medium text-[#8CB0BC]">
                              /06
                            </span>
                          </div>
                          <span className="mt-1 font-mono text-[10px] text-[#63B3ED]">
                            {current.duration}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>

                {/* 6 CLICKABLE ATOM VERTICES ON THE HEXAGON */}
                {nodes.map((node, idx) => {
                  const Icon = node.icon;
                  const isActive = idx === activeIndex;
                  const isReached = idx <= activeIndex;
                  const pos = vertices[idx];
                  const leftPct = ((pos.x + 60) / 880) * 100;
                  const topPct = (pos.y / 500) * 100;

                  const labelPositionClass =
                    node.labelAlign === 'top'
                      ? 'bottom-[58px] left-1/2 -translate-x-1/2 text-center w-48'
                      : node.labelAlign === 'bottom'
                        ? 'top-[58px] left-1/2 -translate-x-1/2 text-center w-48'
                        : node.labelAlign === 'right'
                          ? 'left-[60px] top-1/2 -translate-y-1/2 text-left w-44'
                          : 'right-[60px] top-1/2 -translate-y-1/2 text-right w-44';

                  return (
                    <button
                      key={node.num}
                      type="button"
                      onClick={() => selectStage(idx)}
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                    >
                      <motion.div
                        whileHover={{ scale: 1.14 }}
                        whileTap={{ scale: 0.94 }}
                        animate={
                          isActive
                            ? { scale: 1.16 }
                            : isCompleted
                              ? { scale: 1.05 }
                              : { scale: 1 }
                        }
                        transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                        className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 transition-colors duration-300 ${
                          isActive || isCompleted
                            ? 'border-[#90CDF4] bg-[#1C6BA0] text-white shadow-[0_0_28px_rgba(99,179,237,0.58)]'
                            : isReached
                              ? 'border-[#63B3ED]/75 bg-[#062A44] text-[#90CDF4]'
                              : 'border-white/20 bg-[#062A44]/90 text-[#C5DCF0] group-hover:border-[#63B3ED]/70 group-hover:text-white'
                        }`}
                      >
                        <motion.div
                          key={isActive ? `atom-active-${idx}` : `atom-${idx}`}
                          initial={isActive ? { rotate: -18, scale: 0.75 } : false}
                          animate={{ rotate: 0, scale: 1 }}
                          transition={{ duration: 0.4, ease: SURGICAL_EASE }}
                        >
                          <Icon className="h-5 w-5" />
                        </motion.div>
                      </motion.div>

                      {/* Atom Stage Label */}
                      <motion.div
                        animate={{ opacity: isActive ? 1 : isReached ? 0.85 : 0.56 }}
                        transition={{ duration: 0.3 }}
                        className={`pointer-events-none absolute ${labelPositionClass}`}
                      >
                        <p className="font-mono text-[10px] tracking-[0.14em] text-[#63B3ED]">
                          {node.num} · {node.duration}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold leading-snug text-white">
                          {node.title}
                        </p>
                      </motion.div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* MOBILE STAGE PILLS */}
          <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {nodes.map((node, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={node.num}
                  type="button"
                  onClick={() => selectStage(idx)}
                  className={`shrink-0 rounded-full px-3.5 py-2 font-mono text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#1C6BA0] text-white shadow-[0_10px_24px_-8px_rgba(28,107,160,0.55)]'
                      : 'border border-white/15 bg-white/5 text-[#C5DCF0]'
                  }`}
                >
                  {node.num} · {node.duration}
                </button>
              );
            })}
          </div>

          {/* RIGHT: DIRECTION-AWARE MILESTONE DOSSIER CARD */}
          <div className="lg:col-span-5">
            <div
              className={`glass-dark relative overflow-hidden rounded-[28px] p-7 transition-all duration-500 sm:p-9 ${
                isCompleted ? 'border-[#63B3ED]/55 shadow-[0_24px_72px_-20px_rgba(99,179,237,0.34)]' : ''
              }`}
            >
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={current.num}
                  initial={{ opacity: 0, y: direction * 20, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -direction * 16, filter: 'blur(6px)' }}
                  transition={{ duration: 0.44, ease: SURGICAL_EASE }}
                >
                  <div className="flex items-center gap-3.5">
                    <motion.div
                      initial={{ scale: 0.8, rotate: -12 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ duration: 0.42, ease: SURGICAL_EASE }}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#63B3ED]/40 bg-[#1C6BA0]/25 text-[#90CDF4]"
                    >
                      <ActiveIcon className="h-5 w-5" />
                    </motion.div>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#63B3ED]">
                        MILESTONE {current.num} / 06 · {current.duration}
                      </p>
                      <h3 className="mt-1 font-editorial text-2xl font-medium leading-tight text-white sm:text-3xl">
                        {current.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[#CBE0E6]/90">
                    {current.detail}
                  </p>

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.42, delay: 0.08, ease: SURGICAL_EASE }}
                    className="mt-6 rounded-2xl border border-white/10 bg-[#041D31]/75 p-5"
                  >
                    <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#63B3ED]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      STAGE DELIVERABLE
                    </p>
                    <p className="mt-2 text-sm font-semibold text-white">
                      {current.deliverable}
                    </p>
                    <p className="mt-1 text-xs text-[#CBE0E6]/80">{current.subtitle}</p>
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {/* Interactive 6-Bond Molecular Progress Bar */}
              <div className="mt-7 grid grid-cols-6 gap-2">
                {nodes.map((n, i) => {
                  const isCurrent = i === activeIndex;
                  const isPassed = i < activeIndex;
                  return (
                    <button
                      key={n.num}
                      type="button"
                      onClick={() => selectStage(i)}
                      aria-label={`Jump to stage ${n.num}: ${n.title}`}
                      className="group relative h-2 overflow-hidden rounded-full bg-white/10 focus:outline-none"
                    >
                      {isPassed && <span className="absolute inset-0 rounded-full bg-[#1C6BA0]/85" />}
                      {isCurrent && (
                        <motion.span
                          layoutId="oemActiveProgressSegment"
                          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                          className="absolute inset-0 rounded-full bg-[#63B3ED] shadow-[0_0_12px_#63B3ED]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
