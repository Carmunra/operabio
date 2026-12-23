import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ShieldCheck, Snowflake, Sparkles } from 'lucide-react';
import type { Locale } from '../i18n/translations';
import { assetUrl } from '../lib/asset';
import { SURGICAL_EASE } from '../lib/motion';

interface HeroBrandCoverProps {
  locale: Locale;
}

const COVER_COPY: Record<
  Locale,
  {
    eyebrow: string;
    headlineLead: string;
    headlineAccent: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    scrollCue: string;
    specs: [string, string, string];
  }
> = {
  en: {
    eyebrow: 'SEOUL, REPUBLIC OF KOREA · ISO 13485 · KGMP',
    headlineLead: 'Korean Medical Aesthetics,',
    headlineAccent: 'engineered for global clinics.',
    description:
      'Direct B2B manufacturing, private-label OEM, and validated 2–8°C cold-chain export of botulinum toxins, hyaluronic dermal fillers, and regenerative skin boosters.',
    primaryCta: 'Explore Portfolio',
    secondaryCta: 'OEM & Export Desk',
    scrollCue: 'Scroll to explore',
    specs: ['40+ Export Markets', '2–8°C Cold-Chain', 'Direct Seoul OEM'],
  },
  ko: {
    eyebrow: '대한민국 서울 · ISO 13485 · KGMP 인증',
    headlineLead: '글로벌 메디컬 에스테틱의 기준,',
    headlineAccent: '서울에서 세계로.',
    description:
      '보툴리눔 톡신, 히알루론산 필러, 스킨부스터 및 엑소좀의 B2B 직공급, 프라이빗 라벨 OEM, 그리고 2–8°C 콜드체인 글로벌 수출을 원스톱으로 제공합니다.',
    primaryCta: '포트폴리오 보기',
    secondaryCta: 'OEM · 수출 문의',
    scrollCue: '스크롤하여 탐색',
    specs: ['40+ 글로벌 수출국', '2–8°C 콜드체인', '서울 직영 OEM'],
  },
  es: {
    eyebrow: 'SEÚL, COREA DEL SUR · ISO 13485 · KGMP',
    headlineLead: 'Estética Médica Coreana,',
    headlineAccent: 'diseñada para clínicas globales.',
    description:
      'Fabricación B2B directa, OEM de marca privada y exportación en cadena de frío 2–8°C de toxinas botulínicas, rellenos dérmicos y bioestimuladores.',
    primaryCta: 'Explorar Portafolio',
    secondaryCta: 'OEM y Exportación',
    scrollCue: 'Deslizar para explorar',
    specs: ['40+ Mercados', 'Cadena de Frío 2–8°C', 'OEM Directo Seúl'],
  },
};

export const HeroBrandCover: React.FC<HeroBrandCoverProps> = ({ locale }) => {
  const copy = COVER_COPY[locale];

  return (
    <section
      id="overview"
      className="relative flex min-h-[92vh] w-full items-center overflow-hidden bg-[#041D31] text-white lg:min-h-screen"
    >
      {/* Full-Bleed Korean Editorial Campaign Cover */}
      <motion.div
        initial={{ scale: 1.04, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.25, ease: SURGICAL_EASE }}
        className="pointer-events-none absolute inset-0"
      >
        <img
          src={assetUrl('/brand/hero-korean-cover.jpg')}
          alt="OPERA BIO Medical Aesthetics — Korean Editorial Campaign"
          className="h-full w-full object-cover object-[72%_20%] sm:object-[75%_22%] lg:object-right"
        />
      </motion.div>

      {/* Sculpted Marine Navy Gradient Scrims for Crisp Legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041D31]/95 via-[#041D31]/72 via-45% to-[#041D31]/10" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#041D31]/75 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#041D31] via-[#041D31]/40 to-transparent" />

      {/* Subtle Official Brand Orbital Hairlines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 800"
        fill="none"
        className="pointer-events-none absolute left-[28%] top-1/2 h-[760px] w-[760px] -translate-y-1/2 opacity-20"
      >
        <circle cx="400" cy="400" r="260" stroke="#63B3ED" strokeWidth="1" />
        <circle
          cx="400"
          cy="400"
          r="335"
          stroke="#BEE3F8"
          strokeWidth="0.75"
          strokeDasharray="4 7"
        />
      </svg>

      {/* Editorial Left Column */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-28 pb-20 sm:px-8 lg:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: SURGICAL_EASE }}
          className="max-w-xl"
        >
          {/* Origin Pill */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#63B3ED]/30 bg-white/[0.06] px-4 py-1.5 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#63B3ED]" />
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#BEE3F8] sm:text-[11px]">
              {copy.eyebrow}
            </span>
          </div>

          {/* Official OPERA BIO Hero Wordmark */}
          <div className="mt-7 select-none">
            <div className="flex items-center">
              <span className="font-display text-4xl font-semibold tracking-[0.16em] text-white sm:text-5xl lg:text-[56px]">
                OPERA&nbsp;BI
              </span>
              <svg
                width="48"
                height="48"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="-ml-[2px] h-9 w-9 sm:h-11 sm:w-11 lg:h-[52px] lg:w-[52px]"
              >
                <path
                  d="M 16 3.5 A 12.5 12.5 0 1 0 28.5 16"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 20.2 4.3 A 12.5 12.5 0 0 1 27.7 11.8"
                  stroke="#63B3ED"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <p className="mt-2 font-sans text-[11px] font-medium uppercase tracking-[0.42em] text-[#90CDF4] sm:text-xs">
              MEDICAL AESTHETICS
            </p>
          </div>

          {/* Editorial Headline */}
          <h1 className="mt-7 font-editorial text-4xl font-medium leading-[1.04] tracking-[-0.02em] text-white sm:text-5xl lg:text-[58px]">
            {copy.headlineLead}{' '}
            <span className="italic text-[#90CDF4]">{copy.headlineAccent}</span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#C5DCF0]/90 sm:text-base">
            {copy.description}
          </p>

          {/* Signature CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#catalog"
              className="btn-sapphire-rim btn-sheen group inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
            >
              {copy.primaryCta}
              <ArrowRight className="h-4 w-4 text-[#63B3ED] transition-transform duration-300 group-hover:translate-x-1" />
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.07] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-[#63B3ED]/60 hover:bg-white/[0.14]"
            >
              {copy.secondaryCta}
            </a>
          </div>

          {/* Clinical Trust Strip */}
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-white/12 pt-6 text-xs text-[#C5DCF0]/85">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#63B3ED]" />
              {copy.specs[0]}
            </span>
            <span className="inline-flex items-center gap-2">
              <Snowflake className="h-3.5 w-3.5 text-[#63B3ED]" />
              {copy.specs[1]}
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#63B3ED]" />
              {copy.specs[2]}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Bottom Scroll Cue */}
      <a
        href="#showcase"
        className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#041D31]/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5DCF0] backdrop-blur-md transition-colors hover:border-[#63B3ED]/50 hover:text-white sm:inline-flex"
      >
        <span>{copy.scrollCue}</span>
        <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#63B3ED]" />
      </a>
    </section>
  );
};
