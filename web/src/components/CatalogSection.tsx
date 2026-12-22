import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  FileText,
  LayoutGrid,
  List,
  MessageCircle,
  Plus,
  Search,
  Snowflake,
  Sparkles,
  Thermometer,
} from 'lucide-react';
import {
  CATEGORY_META,
  products,
  WHATSAPP_NUMBER,
  type ProductCategory,
} from '../data/products';
import type { TranslationSchema } from '../i18n/translations';
import { SURGICAL_EASE } from '../lib/motion';

interface CatalogSectionProps {
  t: TranslationSchema;
  activeCategory: ProductCategory | 'all';
  onCategoryChange: (cat: ProductCategory | 'all') => void;
  selectedIds: string[];
  onToggleProduct: (id: string) => void;
  onOpenProduct: (id: string) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  t,
  activeCategory,
  onCategoryChange,
  selectedIds,
  onToggleProduct,
  onOpenProduct,
}) => {
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const categoryCounts = useMemo(() => {
    const counts: Record<ProductCategory | 'all', number> = {
      all: products.length,
      botulinum: 0,
      fillers: 0,
      boosters: 0,
      lipolysis: 0,
    };
    for (const p of products) counts[p.category] += 1;
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.active.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q) ||
        item.variants.some((v) => v.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, query]);

  const visibleProducts =
    viewMode === 'table' || showAll || query.trim() ? filtered : filtered.slice(0, 12);

  const categoryTabs: { id: ProductCategory | 'all'; label: string }[] = [
    { id: 'all', label: t.catalog.allCategories },
    { id: 'botulinum', label: t.catalog.categories.botulinum },
    { id: 'fillers', label: t.catalog.categories.fillers },
    { id: 'boosters', label: t.catalog.categories.boosters },
    { id: 'lipolysis', label: t.catalog.categories.lipolysis },
  ];

  const handleCategorySelect = (cat: ProductCategory | 'all') => {
    onCategoryChange(cat);
    setShowAll(false);
  };

  return (
    <section
      id="catalog"
      className="relative scroll-mt-20 surface-pearl py-24 text-obsidian-900 lg:py-28"
    >
      <div className="clinical-grid-light pointer-events-none absolute inset-0 opacity-50" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#1C6BA0]" />
              <span className="font-mono text-[11px] tracking-[0.18em] text-titanium-500">
                CLINICAL B2B CATALOG
              </span>
            </div>
            <h2 className="mt-4 font-editorial text-4xl font-medium leading-[1.04] tracking-[-0.02em] text-obsidian-950 sm:text-5xl">
              {t.catalog.heading}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-titanium-500 sm:text-base">
            {t.catalog.subheading}
          </p>
        </div>

        <div className="mt-10 h-px w-full bg-obsidian-900/10" />

        {/* 2-Column Layout inspired by DermaCompany (Left Category Sidebar + Right Dark Clinical Cards Grid) */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT SIDEBAR: Categories with Right-Aligned Counts */}
          <aside className="lg:sticky lg:top-24 lg:col-span-3">
            <div className="rounded-[26px] border border-pearl-300 bg-white p-5 shadow-clinical">
              <p className="px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-titanium-500">
                Categories
              </p>

              <nav className="mt-3 space-y-1">
                {categoryTabs.map((tab) => {
                  const active = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleCategorySelect(tab.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#062A44] text-white shadow-sm'
                          : 'text-[#062A44]/80 hover:bg-[#F3F7FB]'
                      }`}
                    >
                      <span className="truncate">{tab.label}</span>
                      <span
                        className={`ml-2 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          active
                            ? 'bg-[#1C6BA0] text-white'
                            : 'bg-[#E6EFF7] text-[#4A6C8A]'
                        }`}
                      >
                        {categoryCounts[tab.id]}
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-5 rounded-2xl border border-pearl-200 bg-pearl-100/70 p-4 text-[11px] leading-relaxed text-titanium-500">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-obsidian-900">
                  B2B Professional Supply
                </p>
                <p className="mt-1">
                  Click any product card to open its full technical datasheet, variants & export dossier.
                </p>
              </div>
            </div>
          </aside>

          {/* RIGHT: Toolbar + Cards / Full Wholesale Price List */}
          <div className="lg:col-span-9">
            {/* Inline Filter Toolbar + Cards/Table Switcher */}
            <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-pearl-300 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs font-medium text-titanium-500">
                  <span className="font-mono font-bold text-[#062A44]">{filtered.length}</span>
                  <span>SKUs · USD / unit</span>
                </div>
                <div className="inline-flex rounded-xl border border-pearl-300 bg-pearl-100/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('cards')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold transition-all ${
                      viewMode === 'cards'
                        ? 'bg-[#062A44] text-white'
                        : 'text-[#4A6C8A] hover:text-[#062A44]'
                    }`}
                  >
                    <LayoutGrid className="h-3 w-3" />
                    Cards
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold transition-all ${
                      viewMode === 'table'
                        ? 'bg-[#062A44] text-white'
                        : 'text-[#4A6C8A] hover:text-[#062A44]'
                    }`}
                  >
                    <List className="h-3 w-3" />
                    Price List
                  </button>
                </div>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-titanium-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.catalog.searchPlaceholder}
                  className="w-full rounded-full border border-pearl-300 bg-pearl-100/60 py-2 pl-10 pr-4 text-xs text-obsidian-900 outline-none transition-all placeholder:text-titanium-400 focus:border-[#1C6BA0] focus:bg-white"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-3xl border border-pearl-300 bg-white p-12 text-center text-sm text-titanium-500">
                {t.catalog.emptyState}
              </div>
            ) : viewMode === 'table' ? (
              /* OFFICIAL WHOLESALE PRICE TABLE VIEW (All 104 SKUs) */
              <div className="overflow-hidden rounded-[24px] border border-pearl-300 bg-white shadow-clinical">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pearl-200 bg-[#062A44] px-5 py-3.5 text-white">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                    OPERA BIO WHOLESALE PRICE LIST (USD)
                  </span>
                  <span className="font-mono text-[10px] text-[#BEE3F8]">
                    Unit prices in USD · Shipping excluded
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left">
                    <thead>
                      <tr className="border-b border-pearl-200 bg-pearl-100/70 font-mono text-[10px] uppercase tracking-[0.14em] text-[#4A6C8A]">
                        <th className="px-5 py-3">Product</th>
                        <th className="px-4 py-3 text-right">500+ Units</th>
                        <th className="px-4 py-3 text-right">100+ Units</th>
                        <th className="px-4 py-3 text-right">Small Orders</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pearl-200/80 text-sm">
                      {visibleProducts.map((product) => {
                        const isSelected = selectedIds.includes(product.id);
                        return (
                          <tr
                            key={product.id}
                            onClick={() => onOpenProduct(product.id)}
                            className="cursor-pointer transition-colors hover:bg-[#F3F7FB]"
                          >
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-3.5">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-pearl-200 bg-white p-1">
                                  <img
                                    src={product.image || CATEGORY_META[product.category].image}
                                    alt={product.name}
                                    loading="lazy"
                                    className="h-full w-full object-contain"
                                  />
                                </div>
                                <div>
                                  <p className="font-display text-sm font-semibold text-[#062A44]">
                                    {product.name}
                                  </p>
                                  <p className="text-[11px] text-[#4A6C8A]">{product.active}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs font-bold text-[#1C6BA0]">
                              {product.pricing?.tier500 || 'Quote'}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#062A44]">
                              {product.pricing?.tier100 || 'Quote'}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-[#4A6C8A]">
                              {product.pricing?.tierSmall || 'Quote'}
                            </td>
                            <td className="px-5 py-3 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleProduct(product.id);
                                }}
                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-mono text-[10px] font-semibold transition-all ${
                                  isSelected
                                    ? 'bg-[#1C6BA0] text-white'
                                    : 'border border-[#062A44]/20 bg-white text-[#062A44] hover:bg-[#062A44] hover:text-white'
                                }`}
                              >
                                {isSelected ? (
                                  <>
                                    <Check className="h-3 w-3" /> Added
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3 w-3" /> RFQ
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {visibleProducts.map((product) => {
                    const meta = CATEGORY_META[product.category];
                    const isSelected = selectedIds.includes(product.id);
                    const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      `Hello OperaBio team, I would like B2B wholesale pricing & dossier for ${product.name} (${product.variants.join(', ')}).`
                    )}`;

                    return (
                      <motion.article
                        key={product.id}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{ duration: 0.32, ease: SURGICAL_EASE }}
                        onClick={() => onOpenProduct(product.id)}
                        className={`group flex cursor-pointer flex-col overflow-hidden rounded-[22px] border bg-white text-[#062A44] transition-all duration-300 hover:-translate-y-1 ${
                          isSelected
                            ? 'border-[#1C6BA0] ring-2 ring-[#1C6BA0]/20 shadow-opera-glow'
                            : 'border-[#E1ECF4] shadow-clinical hover:border-[#1C6BA0]/45 hover:shadow-clinical-lg'
                        }`}
                      >
                        {/* Top Airy Studio Packshot Frame */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#EDF3F8] bg-[#F8FBFE]">
                          <img
                            src={product.image || meta.image}
                            alt={product.name}
                            loading="lazy"
                            className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                              product.image && !product.image.includes('-official')
                                ? 'object-contain p-4'
                                : 'object-cover'
                            }`}
                          />

                          <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full border border-[#D4E4F0] bg-white/90 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-[#062A44] backdrop-blur-md">
                              {meta.code}
                            </span>
                          </div>

                          {product.oemAvailable && (
                            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#1C6BA0] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-white">
                              <Sparkles className="h-2.5 w-2.5" /> OEM
                            </span>
                          )}

                          {/* Hover Technical Page Cue */}
                          <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-full border border-[#D4E4F0] bg-white/95 px-2.5 py-1 font-mono text-[10px] font-medium text-[#062A44] opacity-0 shadow-sm backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                            Specs <ArrowUpRight className="h-3 w-3 text-[#1C6BA0]" />
                          </span>
                        </div>

                        {/* Airy Porcelain Body + 3-Tier Wholesale USD Pricing */}
                        <div className="flex flex-1 flex-col p-5">
                          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#1C6BA0]">
                            {product.origin}
                          </p>
                          <h3 className="mt-1 font-display text-lg font-bold text-[#062A44] transition-colors group-hover:text-[#1C6BA0]">
                            {product.name}
                          </h3>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#52708A]">
                            {product.active}
                          </p>

                          {/* 3-Tier Official Wholesale USD Price Matrix (Light Porcelain) */}
                          <div className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-xl border border-[#E3EDF6] bg-[#F5F9FD] p-2.5 text-center">
                            <div>
                              <p className="font-mono text-[8.5px] uppercase tracking-wider text-[#6A88A2]">
                                500+
                              </p>
                              <p className="mt-0.5 font-mono text-xs font-bold text-[#1C6BA0]">
                                {product.pricing?.tier500 || 'Quote'}
                              </p>
                            </div>
                            <div className="border-x border-[#DCE8F2]">
                              <p className="font-mono text-[8.5px] uppercase tracking-wider text-[#6A88A2]">
                                100+
                              </p>
                              <p className="mt-0.5 font-mono text-xs font-semibold text-[#062A44]">
                                {product.pricing?.tier100 || 'Quote'}
                              </p>
                            </div>
                            <div>
                              <p className="font-mono text-[8.5px] uppercase tracking-wider text-[#6A88A2]">
                                Small
                              </p>
                              <p className="mt-0.5 font-mono text-xs text-[#52708A]">
                                {product.pricing?.tierSmall || 'Quote'}
                              </p>
                            </div>
                          </div>

                          {/* Compact Storage & Dossier Strip */}
                          <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
                            <div className="rounded-lg border border-[#E8F0F7] bg-[#FAFDFE] px-2.5 py-1.5">
                              <div className="flex items-center gap-1 font-mono uppercase text-[#6A88A2]">
                                {product.category === 'botulinum' ||
                                product.category === 'boosters' ? (
                                  <Snowflake className="h-3 w-3 text-[#1C6BA0]" />
                                ) : (
                                  <Thermometer className="h-3 w-3 text-[#1C6BA0]" />
                                )}
                                <span>Storage</span>
                              </div>
                              <p className="mt-0.5 truncate font-semibold text-[#062A44]">
                                {meta.storage}
                              </p>
                            </div>
                            <div className="rounded-lg border border-[#E8F0F7] bg-[#FAFDFE] px-2.5 py-1.5">
                              <div className="flex items-center gap-1 font-mono uppercase text-[#6A88A2]">
                                <FileText className="h-3 w-3 text-[#1C6BA0]" />
                                <span>Dossier</span>
                              </div>
                              <p className="mt-0.5 truncate font-semibold text-[#062A44]">
                                {meta.documentation}
                              </p>
                            </div>
                          </div>

                          {/* Card Action Row */}
                          <div className="mt-auto flex items-center gap-2 pt-4">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleProduct(product.id);
                              }}
                              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                                isSelected
                                  ? 'bg-[#1C6BA0] text-white hover:bg-[#13507C]'
                                  : 'border border-[#062A44]/15 bg-[#F5F9FD] text-[#062A44] hover:bg-[#062A44] hover:text-white'
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>{t.catalog.addedToQuote}</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>{t.catalog.addToQuote}</span>
                                </>
                              )}
                            </button>

                            <a
                              href={waLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`WhatsApp inquiry for ${product.name}`}
                              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-600/20 bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>

                {/* Controlled Expand Button */}
                {!showAll && !query.trim() && filtered.length > 12 && (
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAll(true)}
                      className="rounded-full border border-[#062A44]/20 bg-white px-6 py-3 text-xs font-semibold text-[#062A44] shadow-sm transition-all hover:bg-[#062A44] hover:text-white"
                    >
                      Show all {filtered.length} products
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      className="rounded-full bg-[#1C6BA0] px-6 py-3 text-xs font-semibold text-white shadow-opera-glow transition-all hover:bg-[#062A44]"
                    >
                      View Full USD Price List ({filtered.length})
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
