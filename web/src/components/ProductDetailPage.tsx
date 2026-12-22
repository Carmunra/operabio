import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  FileCheck2,
  FileText,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Thermometer,
} from 'lucide-react';
import {
  CATEGORY_META,
  products,
  WHATSAPP_NUMBER,
  type ProductCategory,
  type ProductItem,
} from '../data/products';
import type { TranslationSchema } from '../i18n/translations';
import { SURGICAL_EASE } from '../lib/motion';

interface ProductDetailPageProps {
  product: ProductItem;
  t: TranslationSchema;
  isSelected: boolean;
  initialQuantity?: number;
  onToggleProduct: (id: string, qty?: number) => void;
  onQuantityChange?: (qty: number) => void;
  onBackToCatalog: (category?: ProductCategory | 'all') => void;
  onOpenProduct: (id: string) => void;
}

const CLINICAL_PROFILES: Record<
  ProductCategory,
  {
    indications: string[];
    protocolNotes: string;
    packagingFormat: string;
    regulatoryNote: string;
  }
> = {
  botulinum: {
    indications: [
      'Temporary improvement of moderate to severe glabellar, periorbital, and forehead dynamic lines',
      'Masseter contouring and lower-face neuromodulation protocols',
      'Hyperhidrosis management under licensed medical supervision',
    ],
    protocolNotes:
      'Lyophilized powder reconstituted with sterile, preservative-free 0.9% Sodium Chloride prior to clinical administration. Strict cold-chain handling required.',
    packagingFormat: 'Sterile borosilicate glass vial · Tamper-evident flip-off seal',
    regulatoryNote:
      'Supplied exclusively to licensed B2B distributors, hospitals, and aesthetic clinics with CoA, batch release records, and target-country export documentation.',
  },
  fillers: {
    indications: [
      'Mid-to-deep dermal restoration, nasolabial folds, and marionette lines',
      'Structural facial contouring (malar, jawline, chin) and lip volume definition',
      'Collagen neogenesis & dermal matrix revitalization (for PCL / PLA biostimulators)',
    ],
    protocolNotes:
      'Engineered for balanced extrusion force and cohesive tissue integration. Selection of variant (Fine / Deep / Sub-Q / Biostimulator) depends on anatomical depth.',
    packagingFormat: 'Sterile pre-filled glass syringe + matched thin-wall needles (or sterile vial)',
    regulatoryNote:
      'Manufactured under ISO 13485 & KGMP quality systems. Technical files, CoA, MSDS, and Free Sale Certificates available per target market.',
  },
  boosters: {
    indications: [
      'Cellular skin regeneration, dermal density improvement, and micro-elasticity restoration',
      'Periorbital revitalization, post-procedure recovery, and barrier repair',
      'Scalp and facial bio-revitalization via mesotherapy or microneedling protocols',
    ],
    protocolNotes:
      'High-purity PN/PDRN, hyaluronic complexes, or lyophilized exosome particles designed for uniform dispersion and low-downtime clinical sessions.',
    packagingFormat: 'Sterile clinical ampoules / lyophilized dual-vial kit or pre-filled syringes',
    regulatoryNote:
      'Available as finished Korean brands or customized OEM / Private Label formulations with full stability and safety documentation.',
  },
  lipolysis: {
    indications: [
      'Localized submental (double chin) and jawline contour refinement',
      'Targeted body contouring for stubborn adipose zones',
      'Enzymatic hyaluronic acid dissolution (for Hyaluronidase 1500 IU)',
    ],
    protocolNotes:
      'Formulated for controlled clinical contour protocols. Hyaluronidase serves as an essential clinic safety and correction agent.',
    packagingFormat: 'Multi-vial clinical box (5–10 sterile vials per box)',
    regulatoryNote:
      'Direct export from Seoul with batch CoA, MSDS, and multilingual labeling customization available for OEM volume orders.',
  },
};

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  t,
  isSelected,
  initialQuantity,
  onToggleProduct,
  onQuantityChange,
  onBackToCatalog,
  onOpenProduct,
}) => {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [quantity, setQuantity] = useState(initialQuantity || 10);
  const [activeTab, setActiveTab] = useState<'specs' | 'clinical' | 'regulatory'>('specs');

  useEffect(() => {
    setSelectedVariant(product.variants[0]);
    setQuantity(initialQuantity || 10);
    setActiveTab('specs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id, product.variants]);

  useEffect(() => {
    if (isSelected && onQuantityChange) {
      onQuantityChange(quantity);
    }
  }, [quantity, isSelected]);

  const meta = CATEGORY_META[product.category];
  const profile = CLINICAL_PROFILES[product.category];

  // Determine active wholesale tier & estimated subtotal from selected quantity
  const activeTier: 'tier500' | 'tier100' | 'tierSmall' =
    quantity >= 500 ? 'tier500' : quantity >= 100 ? 'tier100' : 'tierSmall';

  const activeTierPriceStr =
    activeTier === 'tier500'
      ? product.pricing?.tier500
      : activeTier === 'tier100'
        ? product.pricing?.tier100
        : product.pricing?.tierSmall;

  const unitPriceNum = activeTierPriceStr
    ? parseFloat(activeTierPriceStr.replace(/[^0-9.]/g, ''))
    : NaN;
  const estimatedSubtotal =
    Number.isFinite(unitPriceNum) && quantity > 0
      ? `$${(unitPriceNum * quantity).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : null;

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    [
      `Hello OperaBio Seoul Export Desk,`,
      `I would like a B2B wholesale quotation and export dossier for:`,
      `- Product: ${product.name}`,
      `- Variant: ${selectedVariant}`,
      `- Quantity: ${quantity} units`,
      activeTierPriceStr ? `- Tier Unit Price: ${activeTierPriceStr} USD` : '',
      estimatedSubtotal ? `- Estimated Subtotal: ${estimatedSubtotal} USD (excl. shipping)` : '',
    ]
      .filter(Boolean)
      .join('\n')
  )}`;

  return (
    <main className="min-h-screen bg-[#F7FAFC] pt-28 pb-24 text-[#062A44]">
      <div className="mx-auto max-w-7xl px-6">
        {/* Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE8F2] pb-5">
          <nav className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#52708A]">
            <button
              type="button"
              onClick={() => onBackToCatalog('all')}
              className="hover:text-[#062A44]"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onBackToCatalog('all')}
              className="hover:text-[#062A44]"
            >
              Catalog
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onBackToCatalog(product.category)}
              className="hover:text-[#062A44]"
            >
              {t.catalog.categories[product.category]}
            </button>
            <span>/</span>
            <span className="font-semibold text-[#1C6BA0]">{product.name}</span>
          </nav>

          <button
            type="button"
            onClick={() => onBackToCatalog(product.category)}
            className="inline-flex items-center gap-2 rounded-full border border-[#C7DCEF] bg-white px-4 py-2 text-xs font-semibold text-[#062A44] shadow-sm transition-colors hover:bg-[#062A44] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Catalog
          </button>
        </div>

        {/* ABOVE THE FOLD: 2-Column Light Porcelain Product Hero */}
        <motion.div
          key={product.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: SURGICAL_EASE }}
          className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start"
        >
          {/* LEFT: Pure White Studio Packshot Showcase */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#DCE8F2] bg-white shadow-clinical">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={product.image || meta.image}
                  alt={product.name}
                  className={`h-full w-full ${
                    product.image && !product.image.includes('-official')
                      ? 'bg-white object-contain p-10'
                      : 'object-cover'
                  }`}
                />
              </div>

              <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-[#D4E4F0] bg-[#F5F9FD] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#062A44]">
                  {meta.code}
                </span>
                <span className="rounded-full border border-[#1C6BA0]/25 bg-[#EBF4FB] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1C6BA0]">
                  B2B PROFESSIONAL USE
                </span>
              </div>

              <div className="border-t border-[#EDF3F8] bg-[#F8FBFE] px-5 py-3 font-mono text-[10px] text-[#52708A]">
                {product.origin}
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Configuration & B2B Inquiry Panel */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#1C6BA0]">
                {t.catalog.categories[product.category]}
              </span>
              {product.oemAvailable && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF4FB] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1C6BA0]">
                  <Sparkles className="h-3 w-3" /> Custom OEM Available
                </span>
              )}
            </div>

            <h1 className="mt-3 font-editorial text-4xl font-semibold tracking-tight text-[#062A44] sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-[#4A6C8A]">{product.active}</p>

            {/* Official 3-Tier Wholesale USD Pricing (Clickable to jump straight to tier volume!) */}
            <div className="mt-6 rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1C6BA0]">
                  WHOLESALE PRICING · USD / UNIT
                </p>
                <span className="font-mono text-[10px] text-[#6A88A2]">
                  Click a tier or enter quantity below
                </span>
              </div>
              <div className="mt-3.5 grid grid-cols-3 gap-3 text-center">
                {(
                  [
                    { key: 'tier500', label: '500+ Units', presetQty: 500, price: product.pricing?.tier500 },
                    { key: 'tier100', label: '100+ Units', presetQty: 100, price: product.pricing?.tier100 },
                    { key: 'tierSmall', label: 'Small Orders', presetQty: 10, price: product.pricing?.tierSmall },
                  ] as const
                ).map((tier) => {
                  const isActive = activeTier === tier.key;
                  return (
                    <button
                      key={tier.key}
                      type="button"
                      onClick={() => setQuantity(tier.presetQty)}
                      className={`rounded-xl border p-3 transition-all ${
                        isActive
                          ? 'border-[#1C6BA0] bg-[#EBF4FB] ring-2 ring-[#1C6BA0]/20'
                          : 'border-[#E3EDF6] bg-[#F7FAFD] hover:border-[#1C6BA0]/50'
                      }`}
                    >
                      <p
                        className={`font-mono text-[10px] uppercase tracking-wider ${
                          isActive ? 'font-semibold text-[#13507C]' : 'text-[#52708A]'
                        }`}
                      >
                        {tier.label}
                      </p>
                      <p
                        className={`mt-1 font-display text-xl font-bold sm:text-2xl ${
                          isActive ? 'text-[#1C6BA0]' : 'text-[#062A44]'
                        }`}
                      >
                        {tier.price || 'On Request'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Variant Selector */}
            <div className="mt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#52708A]">
                Select Presentation / Variant
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = variant === selectedVariant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`rounded-xl border px-4 py-2.5 font-mono text-xs font-semibold transition-all ${
                        active
                          ? 'border-[#062A44] bg-[#062A44] text-white shadow-sm'
                          : 'border-[#D4E4F0] bg-white text-[#4A6C8A] hover:border-[#1C6BA0] hover:text-[#062A44]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive B2B Quantity Selector (Editable Input + Quick Presets + Live Subtotal) */}
            <div className="mt-5 rounded-2xl border border-[#D8E7F3] bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#52708A]">
                    Order Quantity (Units / Boxes)
                  </p>
                  {estimatedSubtotal ? (
                    <p className="mt-0.5 font-mono text-xs font-semibold text-[#1C6BA0]">
                      Est. {estimatedSubtotal} USD{' '}
                      <span className="font-normal text-[#6A88A2]">
                        ({quantity} × {activeTierPriceStr} · excl. shipping)
                      </span>
                    </p>
                  ) : (
                    <p className="mt-0.5 text-xs text-[#6A88A2]">
                      Tiered B2B wholesale pricing confirmed on quotation
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 rounded-xl border border-[#C7DCEF] bg-[#F5F9FD] p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - (q > 100 ? 50 : q > 10 ? 5 : 1)))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4A6C8A] transition-colors hover:bg-white hover:text-[#062A44]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={99999}
                    value={quantity}
                    onChange={(e) => {
                      const parsed = parseInt(e.target.value, 10);
                      setQuantity(Number.isNaN(parsed) ? 1 : Math.max(1, Math.min(99999, parsed)));
                    }}
                    aria-label="Order quantity"
                    className="w-20 rounded-lg border border-transparent bg-white px-2 py-1 text-center font-mono text-sm font-bold text-[#062A44] outline-none transition-colors focus:border-[#1C6BA0]"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + (q >= 100 ? 50 : 5))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4A6C8A] transition-colors hover:bg-white hover:text-[#062A44]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Quick Volume Presets */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#EDF3F8] pt-3">
                <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-[#6A88A2]">
                  Quick qty:
                </span>
                {[10, 25, 50, 100, 250, 500, 1000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantity(preset)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                      quantity === preset
                        ? 'bg-[#062A44] text-white'
                        : 'bg-[#F3F7FB] text-[#4A6C8A] hover:bg-[#E1EEF8] hover:text-[#062A44]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Storage & Dossier Metadata */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#DCE8F2] bg-white p-4">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#52708A]">
                  {product.category === 'botulinum' || product.category === 'boosters' ? (
                    <Snowflake className="h-4 w-4 text-[#1C6BA0]" />
                  ) : (
                    <Thermometer className="h-4 w-4 text-[#1C6BA0]" />
                  )}
                  <span>Storage Protocol</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#062A44]">{meta.storage}</p>
              </div>
              <div className="rounded-2xl border border-[#DCE8F2] bg-white p-4">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#52708A]">
                  <FileText className="h-4 w-4 text-[#1C6BA0]" />
                  <span>Export Dossier</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#062A44]">{meta.documentation}</p>
              </div>
            </div>

            {/* Dual B2B CTAs */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2.5 rounded-2xl bg-[#062A44] px-6 py-4 text-sm font-bold text-white shadow-clinical transition-all hover:bg-[#1C6BA0]"
              >
                <MessageCircle className="h-4 w-4" />
                Quote via WhatsApp
              </a>

              <button
                type="button"
                onClick={() => onToggleProduct(product.id, quantity)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-semibold transition-all ${
                  isSelected
                    ? 'bg-[#1C6BA0] text-white hover:bg-[#13507C]'
                    : 'border border-[#062A44]/20 bg-white text-[#062A44] hover:bg-[#EBF4FB]'
                }`}
              >
                {isSelected ? (
                  <>
                    <Check className="h-4 w-4" />
                    {t.catalog.addedToQuote}
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    {t.catalog.addToQuote}
                  </>
                )}
              </button>
            </div>

            <p className="mt-4 flex items-center gap-2 text-xs text-[#52708A]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#1C6BA0]" />
              Direct dispatch from Seoul (ICN) with CoA, batch traceability, and cold-chain validation.
            </p>
          </div>
        </motion.div>

        {/* BELOW THE FOLD: Clean Glacial Porcelain Clinical Monograph Sheet */}
        <div className="mt-16 rounded-[28px] border border-[#CDDFEE] bg-white p-6 text-[#062A44] shadow-clinical-lg sm:p-9">
          <div className="flex flex-wrap gap-2 border-b border-[#E6EFF7] pb-5">
            {(
              [
                { id: 'specs', label: 'Technical Specifications' },
                { id: 'clinical', label: 'Clinical Indications & Protocol' },
                { id: 'regulatory', label: 'Regulatory & Export Docs' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#062A44] text-white shadow-sm'
                    : 'border border-[#D8E7F3] bg-[#F3F7FB] text-[#4A6C8A] hover:border-[#1C6BA0]/40 hover:text-[#062A44]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-7">
            {activeTab === 'specs' && (
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ['Product Name', product.name],
                  ['Category', t.catalog.categories[product.category]],
                  ['Origin / Manufacturer', product.origin],
                  ['Active Matrix', product.active],
                  ['Available Variants', product.variants.join(' · ')],
                  ['Primary Packaging', profile.packagingFormat],
                  ['Storage Requirement', meta.storage],
                  ['Supply Mode', product.oemAvailable ? 'Wholesale + Custom OEM' : 'Global B2B Wholesale'],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-[#DCEAF5] bg-[#F6FAFE] px-5 py-4"
                  >
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A6C8A]">
                      {label}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#062A44]">{value}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'clinical' && (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <h3 className="font-editorial text-2xl font-semibold text-[#062A44]">
                    Primary Clinical Indications
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {profile.indications.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm text-[#355570]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1C6BA0]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-[#DCEAF5] bg-[#F3F7FB] p-6 lg:col-span-5">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1C6BA0]">
                    HANDLING & PROTOCOL NOTE
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#355570]">
                    {profile.protocolNotes}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'regulatory' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <h3 className="font-editorial text-2xl font-semibold text-[#062A44]">
                    Included Export & Compliance Package
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#355570]">
                    {profile.regulatoryNote}
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
                  {['Certificate of Analysis (CoA)', 'MSDS / Safety Sheet', 'Free Sale Certificate (CFS)', 'KGMP / ISO 13485 Records'].map(
                    (doc) => (
                      <div
                        key={doc}
                        className="flex items-center gap-2.5 rounded-xl border border-[#DCEAF5] bg-[#F3F7FB] p-3.5 text-xs font-semibold text-[#062A44]"
                      >
                        <FileCheck2 className="h-4 w-4 shrink-0 text-[#1C6BA0]" />
                        <span>{doc}</span>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RELATED PRODUCTS (Light Porcelain Cards) */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-3xl font-medium text-[#062A44]">
                Related in {t.catalog.categories[product.category]}
              </h2>
              <button
                type="button"
                onClick={() => onBackToCatalog(product.category)}
                className="text-xs font-semibold text-[#1C6BA0] transition-colors hover:text-[#062A44]"
              >
                View all →
              </button>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {relatedProducts.map((rel) => {
                const relMeta = CATEGORY_META[rel.category];
                return (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onOpenProduct(rel.id)}
                    className="group overflow-hidden rounded-2xl border border-[#DCE8F2] bg-white text-left shadow-clinical transition-all hover:-translate-y-1 hover:border-[#1C6BA0]/50 hover:shadow-clinical-lg"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#EDF3F8] bg-[#F8FBFE]">
                      <img
                        src={rel.image || relMeta.image}
                        alt={rel.name}
                        className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                          rel.image ? 'object-contain p-4' : 'object-cover'
                        }`}
                      />
                    </div>
                    <div className="p-5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#1C6BA0]">
                        {rel.origin}
                      </p>
                      <div className="mt-1 flex items-center justify-between">
                        <h3 className="font-display text-base font-bold text-[#062A44] group-hover:text-[#1C6BA0]">
                          {rel.name}
                        </h3>
                        <ArrowUpRight className="h-4 w-4 text-[#6A88A2] group-hover:text-[#1C6BA0]" />
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs text-[#52708A]">{rel.active}</p>
                      {rel.pricing?.tier500 && (
                        <p className="mt-2 font-mono text-xs font-semibold text-[#1C6BA0]">
                          From {rel.pricing.tier500} / unit
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
