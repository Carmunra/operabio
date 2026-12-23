import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroBrandCover } from './components/HeroBrandCover';
import { HeroUnboxingShowcase } from './components/HeroUnboxingShowcase';
import { OemPipeline } from './components/OemPipeline';
import { CatalogSection } from './components/CatalogSection';
import { GlobalOperationsMap } from './components/GlobalOperationsMap';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ShipmentStudioPage } from './components/ShipmentStudioPage';
import { QuoteDrawer } from './components/QuoteDrawer';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { translations, type Locale } from './i18n/translations';
import { products, WHATSAPP_NUMBER, type ProductCategory } from './data/products';
import {
  SURGICAL_EASE,
  VIEWPORT_ONCE,
  hairlineDraw,
  revealUp,
  staggerContainer,
} from './lib/motion';

import { assetUrl } from './lib/asset';

const MODALITY_IMAGES: Record<ProductCategory, string> = {
  botulinum: assetUrl('/products/nabota-100-official.jpg?v=2'),
  fillers: assetUrl('/categories/fillers.jpg'),
  boosters: assetUrl('/categories/boosters.jpg'),
  lipolysis: assetUrl('/categories/lipolysis.jpg'),
};

function getProductIdFromHash(): string | null {
  const match = window.location.hash.match(/^#\/product\/([a-z0-9-]+)$/i);
  return match ? match[1] : null;
}

function isLogisticsHash(): boolean {
  const hash = window.location.hash.toLowerCase();
  return hash === '#/logistics' || hash.startsWith('#/logistics/');
}

export function App() {
  const [locale, setLocale] = useState<Locale>('en');
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [quoteQuantities, setQuoteQuantities] = useState<Record<string, number>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeProductId, setActiveProductId] = useState<string | null>(() =>
    getProductIdFromHash()
  );
  const [isLogisticsPage, setIsLogisticsPage] = useState<boolean>(() =>
    isLogisticsHash()
  );

  useEffect(() => {
    const onHashChange = () => {
      setActiveProductId(getProductIdFromHash());
      setIsLogisticsPage(isLogisticsHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Silky momentum smooth scroll via Lenis (respects prefers-reduced-motion & anchor links)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.2,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Intercept in-page anchor clicks (#catalog, #oem, #top, etc.) for silky glide
    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash.startsWith('#/')) return;

      e.preventDefault();
      const leavingSubPage =
        window.location.hash.startsWith('#/product/') || isLogisticsHash();
      if (leavingSubPage) {
        window.location.hash = hash;
        setActiveProductId(null);
        setIsLogisticsPage(false);
      }

      const scrollNow = () => {
        if (hash === '#top' || hash === '#overview') {
          lenis.scrollTo(0, { duration: 1.15 });
          return;
        }
        const target = document.querySelector(hash);
        if (target instanceof HTMLElement) {
          lenis.scrollTo(target, { offset: -20, duration: 1.15 });
        }
      };

      if (leavingSubPage) {
        window.setTimeout(scrollNow, 80);
      } else {
        scrollNow();
      }
    };

    document.addEventListener('click', onAnchorClick);
    return () => {
      document.removeEventListener('click', onAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const t = translations[locale];

  const toggleProduct = (id: string, qty?: number) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      setQuoteQuantities((q) => ({ ...q, [id]: qty && qty > 0 ? qty : q[id] || 10 }));
      return [...prev, id];
    });
  };

  const setProductQuantity = (id: string, qty: number) => {
    const safe = Math.max(1, Math.min(99999, qty));
    setQuoteQuantities((prev) => ({ ...prev, [id]: safe }));
  };

  const openProductPage = (id: string) => {
    window.location.hash = `#/product/${id}`;
    setActiveProductId(id);
  };

  const backToCatalog = (category?: ProductCategory | 'all') => {
    if (category) setActiveCategory(category);
    window.location.hash = '#catalog';
    setActiveProductId(null);
    setTimeout(() => {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const jumpToCategory = (cat: ProductCategory) => {
    setActiveCategory(cat);
    if (activeProductId) {
      backToCatalog(cat);
      return;
    }
    const el = document.getElementById('catalog');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeProduct = activeProductId
    ? products.find((p) => p.id === activeProductId) || null
    : null;

  const goHomeFromLogistics = () => {
    window.location.hash = '#top';
    setIsLogisticsPage(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen bg-obsidian-900 text-white">
      <Navbar
        t={t}
        locale={locale}
        onLocaleChange={setLocale}
        quoteCount={selectedIds.length}
        onOpenDrawer={() => setDrawerOpen(true)}
        solid={Boolean(activeProduct) || isLogisticsPage}
      />

      {isLogisticsPage ? (
        <ShipmentStudioPage onBackHome={goHomeFromLogistics} />
      ) : activeProduct ? (
        <ProductDetailPage
          product={activeProduct}
          t={t}
          isSelected={selectedIds.includes(activeProduct.id)}
          initialQuantity={quoteQuantities[activeProduct.id]}
          onToggleProduct={toggleProduct}
          onQuantityChange={(qty) => setProductQuantity(activeProduct.id, qty)}
          onBackToCatalog={backToCatalog}
          onOpenProduct={openProductPage}
        />
      ) : (
        <>
          {/* EDITORIAL KOREAN CAMPAIGN HERO COVER */}
          <HeroBrandCover locale={locale} />

          {/* FULL-WIDTH FRAMELESS 3D HERO -> SCROLL TRANSITION INTO OEM & PORTFOLIO */}
          <div id="showcase">
            <HeroUnboxingShowcase
              t={t}
              locale={locale}
              isFlagshipSelected={selectedIds.includes('botulax')}
              onToggleFlagshipQuote={() => toggleProduct('botulax')}
              onOpenFlagshipPage={() => openProductPage('botulax')}
              onSelectCategory={jumpToCategory}
            />
          </div>

          {/* 4 CORE THERAPEUTIC MODALITIES — Horizontal Editorial Strip (Ref 2 inspired) */}
          <section className="relative overflow-hidden surface-pearl py-24 text-petrol-950 lg:py-28">
            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
              <div className="grid items-start gap-10 lg:grid-cols-12">
                {/* Left Monumental Editorial Column */}
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_ONCE}
                  variants={staggerContainer}
                  className="lg:sticky lg:top-28 lg:col-span-4"
                >
                  <motion.div variants={revealUp} className="flex items-center gap-3">
                    <span className="h-px w-8 bg-[#1C6BA0]" />
                    <span className="font-mono text-[11px] tracking-[0.18em] text-titanium-500">
                      THERAPEUTIC MODALITIES
                    </span>
                  </motion.div>
                  <motion.h2
                    variants={revealUp}
                    className="mt-5 font-editorial text-5xl font-medium leading-[0.96] tracking-[-0.03em] text-petrol-950 sm:text-6xl"
                  >
                    {t.modalities.heading}
                  </motion.h2>
                  <motion.p
                    variants={revealUp}
                    className="mt-5 text-sm leading-relaxed text-titanium-500 sm:text-base"
                  >
                    {t.modalities.subheading}
                  </motion.p>
                  <motion.div variants={hairlineDraw} className="mt-8 h-px w-24 bg-petrol-900/15" />
                </motion.div>

                {/* Right Tall Portrait Photography Tiles */}
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_ONCE}
                  variants={staggerContainer}
                  className="grid gap-5 sm:grid-cols-2 lg:col-span-8"
                >
                  {t.modalities.items.map((mod) => (
                    <motion.button
                      key={mod.id}
                      type="button"
                      variants={revealUp}
                      onClick={() => jumpToCategory(mod.id)}
                      whileHover={{ y: -6 }}
                      transition={{ duration: 0.36, ease: SURGICAL_EASE }}
                      className="group relative flex h-[340px] flex-col justify-end overflow-hidden rounded-[28px] border border-white/60 bg-petrol-900 p-6 text-left shadow-clinical transition-shadow duration-500 hover:shadow-clinical-lg"
                    >
                      <img
                        src={MODALITY_IMAGES[mod.id]}
                        alt={mod.title}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-petrol-950/90 via-petrol-950/35 to-transparent" />

                      <span className="absolute left-5 top-5 rounded-full border border-white/25 bg-white/15 px-3 py-1 font-mono text-[10px] font-medium tracking-[0.16em] text-white backdrop-blur-md">
                        {mod.code}
                      </span>

                      <div className="relative z-10">
                        <p className="font-mono text-[11px] text-[#90CDF4]">{mod.actives}</p>
                        <h3 className="mt-1 font-editorial text-3xl font-medium leading-tight text-white">
                          {mod.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-pearl-100/85">
                          {mod.description}
                        </p>
                        <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-white transition-colors group-hover:text-[#90CDF4]">
                          {mod.action}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </motion.div>
              </div>
            </div>
          </section>

          {/* INTERACTIVE SERPENTINE OEM ROADMAP PATH */}
          <OemPipeline t={t} />

          {/* DERMACOMPANY-INSPIRED SIDEBAR CATALOG + DARK CLINICAL CARDS */}
          <CatalogSection
            t={t}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            selectedIds={selectedIds}
            onToggleProduct={toggleProduct}
            onOpenProduct={openProductPage}
          />

          {/* INTERACTIVE GLOBAL OPERATIONS & REGULATORY MAP */}
          <GlobalOperationsMap t={t} />

          {/* B2B CONTACT & QUOTE FORM */}
          <ContactSection
            t={t}
            selectedIds={selectedIds}
            onRemoveProduct={toggleProduct}
          />
        </>
      )}

      {/* FOOTER + LEGAL MODALS */}
      <Footer t={t} />

      {/* B2B RFQ DRAWER */}
      <QuoteDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        t={t}
        selectedIds={selectedIds}
        quantities={quoteQuantities}
        onQuantityChange={setProductQuantity}
        onRemove={toggleProduct}
        onClear={() => {
          setSelectedIds([]);
          setQuoteQuantities({});
        }}
      />

      {/* Floating Direct WhatsApp Button */}
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          'Hello OperaBio Seoul team, I would like to request B2B information.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-6 right-6 z-40 flex h-13 w-13 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500 p-3.5 text-obsidian-950 shadow-xl shadow-emerald-950/50 transition-transform hover:scale-105 hover:bg-emerald-400"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </div>
  );
}

export default App;
