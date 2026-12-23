import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ClipboardList, Menu, X } from 'lucide-react';
import { OperaLogo } from './OperaLogo';
import type { Locale, TranslationSchema } from '../i18n/translations';
import { SURGICAL_EASE } from '../lib/motion';

interface NavbarProps {
  t: TranslationSchema;
  locale: Locale;
  onLocaleChange: (l: Locale) => void;
  quoteCount: number;
  onOpenDrawer: () => void;
  solid?: boolean;
}

const LOCALES: { code: Locale; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'ko', label: 'KO' },
  { code: 'es', label: 'ES' },
];

export const Navbar: React.FC<NavbarProps> = ({
  t,
  locale,
  onLocaleChange,
  quoteCount,
  onOpenDrawer,
  solid = false,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastYRef = useRef(0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (mobileOpen || y < 80) {
        setHidden(false);
      } else if (y > lastYRef.current + 10 && y > 120) {
        // Scrolling down -> smoothly retract navbar
        setHidden(true);
      } else if (y < lastYRef.current - 6) {
        // Scrolling up -> smoothly reveal navbar
        setHidden(false);
      }
      lastYRef.current = y;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen]);

  const navItems = [
    { href: '#overview', label: t.nav.overview },
    { href: '#oem', label: t.nav.oem },
    { href: '#catalog', label: t.nav.catalog },
    { href: '#regulatory', label: t.nav.regulatory },
    { href: '#/logistics', label: 'Logistics' },
    { href: '#contact', label: t.nav.contact },
  ];

  const isLightBar = scrolled || solid;

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? '-105%' : '0%' }}
      transition={{ duration: 0.38, ease: SURGICAL_EASE }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-400 ${
        isLightBar
          ? 'border-b border-[#062A44]/10 bg-white/95 py-3 backdrop-blur-2xl shadow-[0_12px_36px_-18px_rgba(4,29,49,0.16)]'
          : 'border-b border-transparent bg-transparent py-5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-5 sm:px-8">
        <a
          href="#top"
          aria-label="OperaBio Home"
          className="shrink-0 transition-transform duration-300 hover:scale-[1.02] focus:outline-none"
        >
          <OperaLogo variant={isLightBar ? 'light' : 'dark'} />
        </a>

        {/* Minimal Luxury Desktop Nav */}
        <nav className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`group relative py-1 text-[13px] font-medium tracking-[0.02em] transition-colors duration-200 ${
                isLightBar
                  ? 'text-[#062A44]/80 hover:text-[#062A44]'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              {item.label}
              <span
                className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100 ${
                  isLightBar ? 'bg-[#1C6BA0]' : 'bg-[#63B3ED]'
                }`}
              />
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Language Switcher EN / KO / ES */}
          <div
            className={`relative flex items-center rounded-full border p-0.5 backdrop-blur-md transition-colors ${
              isLightBar
                ? 'border-[#062A44]/12 bg-white/75'
                : 'border-white/20 bg-white/10'
            }`}
            role="group"
            aria-label="Language selector"
          >
            {LOCALES.map((item) => {
              const active = locale === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onLocaleChange(item.code)}
                  className={`relative z-10 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider transition-colors sm:text-[11px] ${
                    active
                      ? isLightBar
                        ? 'text-white'
                        : 'text-[#041D31]'
                      : isLightBar
                      ? 'text-[#062A44]/70 hover:text-[#062A44]'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeLocalePill"
                      transition={{ duration: 0.32, ease: SURGICAL_EASE }}
                      className={`absolute inset-0 -z-10 rounded-full ${
                        isLightBar ? 'bg-[#062A44]' : 'bg-white'
                      }`}
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Quote List Trigger */}
          <motion.button
            type="button"
            onClick={onOpenDrawer}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.18, ease: SURGICAL_EASE }}
            className="btn-sheen relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#062A44] px-3.5 py-2 text-xs font-semibold text-white shadow-clinical transition-colors hover:bg-[#1C6BA0] sm:px-4"
            aria-label={t.drawer.title}
          >
            <ClipboardList className="h-3.5 w-3.5 text-[#63B3ED] sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">{t.nav.quoteCta}</span>
            <AnimatePresence mode="popLayout">
              {quoteCount > 0 && (
                <motion.span
                  key={quoteCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.24, ease: SURGICAL_EASE }}
                  className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#63B3ED] px-1 font-mono text-[10px] font-bold text-[#041D31] sm:h-5 sm:min-w-5 sm:px-1.5 sm:text-[11px]"
                >
                  {quoteCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#062A44]/15 bg-white/80 text-[#062A44] transition-colors hover:bg-white lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Surgical 1.5px Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-gradient-to-r from-[#1C6BA0] via-[#63B3ED] to-[#062A44]"
      />

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: SURGICAL_EASE }}
            className="border-b border-[#062A44]/10 bg-white/95 px-6 pb-6 pt-4 backdrop-blur-2xl lg:hidden"
          >
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#062A44]/85 transition-colors hover:bg-[#F3F7FB] hover:text-[#062A44]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
