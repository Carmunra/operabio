import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { products, WHATSAPP_NUMBER, type ProductItem } from '../data/products';
import type { TranslationSchema } from '../i18n/translations';
import { EXIT_EASE, SURGICAL_EASE } from '../lib/motion';

interface QuoteDrawerProps {
  open: boolean;
  onClose: () => void;
  t: TranslationSchema;
  selectedIds: string[];
  quantities: Record<string, number>;
  onQuantityChange: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

function getTierUnitPrice(item: ProductItem, qty: number): { str: string | null; num: number | null } {
  const raw =
    qty >= 500
      ? item.pricing?.tier500
      : qty >= 100
        ? item.pricing?.tier100
        : item.pricing?.tierSmall;
  if (!raw) return { str: null, num: null };
  const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
  return { str: raw, num: Number.isFinite(num) ? num : null };
}

export const QuoteDrawer: React.FC<QuoteDrawerProps> = ({
  open,
  onClose,
  t,
  selectedIds,
  quantities,
  onQuantityChange,
  onRemove,
  onClear,
}) => {
  const [buyerName, setBuyerName] = useState('');
  const [destination, setDestination] = useState('');
  const [validationError, setValidationError] = useState(false);

  const selectedProducts = useMemo(
    () => products.filter((p) => selectedIds.includes(p.id)),
    [selectedIds]
  );

  const totalUnits = useMemo(
    () => selectedProducts.reduce((sum, p) => sum + (quantities[p.id] || 10), 0),
    [selectedProducts, quantities]
  );

  const estimatedTotal = useMemo(() => {
    let total = 0;
    let hasAnyPrice = false;
    for (const p of selectedProducts) {
      const qty = quantities[p.id] || 10;
      const { num } = getTierUnitPrice(p, qty);
      if (num !== null) {
        total += num * qty;
        hasAnyPrice = true;
      }
    }
    return hasAnyPrice
      ? `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : null;
  }, [selectedProducts, quantities]);

  const handleSendWhatsApp = () => {
    if (!buyerName.trim() || !destination.trim()) {
      setValidationError(true);
      return;
    }
    setValidationError(false);

    const lines = [
      `Hello OPERA BIO Seoul Export Desk,`,
      ``,
      `Name / Company: ${buyerName.trim()}`,
      `Destination: ${destination.trim()}`,
      ``,
      `Requested B2B Wholesale Products:`,
      ...selectedProducts.map((p) => {
        const qty = quantities[p.id] || 10;
        const { str, num } = getTierUnitPrice(p, qty);
        const sub =
          num !== null
            ? ` — Est. $${(num * qty).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`
            : '';
        return `- ${p.name} | Qty: ${qty} units${str ? ` (${str}/unit)` : ''}${sub}`;
      }),
      estimatedTotal ? `\nEstimated Subtotal: ${estimatedTotal} USD (excl. shipping)` : '',
    ].filter((line) => line !== undefined);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#041D31]/55 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: SURGICAL_EASE }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#DCE8F2] bg-[#F7FAFC] text-[#062A44] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#DCE8F2] bg-white px-6 py-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#062A44]">{t.drawer.title}</h2>
                <p className="mt-0.5 font-mono text-xs text-[#52708A]">
                  {selectedProducts.length} {t.drawer.itemsSelected}
                  {selectedProducts.length > 0 && ` · ${totalUnits.toLocaleString()} units`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4E4F0] bg-[#F5F9FD] text-[#4A6C8A] transition-colors hover:bg-[#062A44] hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {selectedProducts.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#DCE8F2] bg-white text-[#1C6BA0] shadow-sm">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-[#062A44]">
                    {t.drawer.emptyTitle}
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#52708A]">
                    {t.drawer.emptyDesc}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedProducts.map((item) => {
                    const qty = quantities[item.id] || 10;
                    const { str, num } = getTierUnitPrice(item, qty);
                    const lineSub =
                      num !== null
                        ? `$${(num * qty).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}`
                        : 'Quote';

                    return (
                      <motion.div
                        key={item.id}
                        layout
                        exit={{ opacity: 0, x: 24, transition: { duration: 0.2, ease: EXIT_EASE } }}
                        className="rounded-2xl border border-[#DCE8F2] bg-white p-4 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-display text-sm font-bold text-[#062A44]">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#52708A]">{item.active}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            className="rounded-lg p-1.5 text-[#6A88A2] transition-colors hover:bg-[#EBF4FB] hover:text-[#062A44]"
                            aria-label={t.drawer.remove}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Per-Item Editable Quantity & Live Line Subtotal */}
                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#EDF3F8] pt-3">
                          <div className="flex items-center gap-1 rounded-xl border border-[#D4E4F0] bg-[#F5F9FD] p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                onQuantityChange(item.id, Math.max(1, qty - (qty > 100 ? 50 : qty > 10 ? 5 : 1)))
                              }
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4A6C8A] hover:bg-white hover:text-[#062A44]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <input
                              type="number"
                              min={1}
                              max={99999}
                              value={qty}
                              onChange={(e) => {
                                const parsed = parseInt(e.target.value, 10);
                                onQuantityChange(item.id, Number.isNaN(parsed) ? 1 : parsed);
                              }}
                              aria-label={`Quantity for ${item.name}`}
                              className="w-16 rounded-md bg-white px-1.5 py-1 text-center font-mono text-xs font-bold text-[#062A44] outline-none focus:ring-1 focus:ring-[#1C6BA0]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onQuantityChange(item.id, qty + (qty >= 100 ? 50 : 5))
                              }
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4A6C8A] hover:bg-white hover:text-[#062A44]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="text-right">
                            <p className="font-mono text-xs font-bold text-[#1C6BA0]">{lineSub}</p>
                            <p className="font-mono text-[10px] text-[#6A88A2]">
                              {str ? `${str} / unit` : 'On Request'}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={onClear}
                    className="pt-1 text-xs font-medium text-[#52708A] underline-offset-4 hover:text-[#062A44] hover:underline"
                  >
                    {t.drawer.clearAll}
                  </button>
                </div>
              )}
            </div>

            {/* Footer: Buyer Name + Destination + Subtotal + WhatsApp CTA */}
            <div className="space-y-3 border-t border-[#DCE8F2] bg-white p-5">
              {selectedProducts.length > 0 && (
                <>
                  {estimatedTotal && (
                    <div className="flex items-baseline justify-between rounded-xl bg-[#F3F7FB] px-4 py-2.5">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52708A]">
                        Estimated Subtotal (excl. shipping)
                      </span>
                      <span className="font-display text-lg font-bold text-[#062A44]">
                        {estimatedTotal} <span className="font-mono text-[10px] text-[#1C6BA0]">USD</span>
                      </span>
                    </div>
                  )}

                  {/* Required Buyer Name & Destination for WhatsApp Dispatch */}
                  <div className="space-y-2">
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6A88A2]" />
                      <input
                        type="text"
                        value={buyerName}
                        onChange={(e) => {
                          setBuyerName(e.target.value);
                          if (validationError) setValidationError(false);
                        }}
                        placeholder="Your Name / Company *"
                        className={`w-full rounded-xl border bg-[#F8FBFE] py-2.5 pl-9 pr-3 text-xs text-[#062A44] outline-none transition-all placeholder:text-[#7FA0B8] focus:bg-white ${
                          validationError && !buyerName.trim()
                            ? 'border-amber-500 ring-2 ring-amber-500/20'
                            : 'border-[#D4E4F0] focus:border-[#1C6BA0]'
                        }`}
                      />
                    </div>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6A88A2]" />
                      <input
                        type="text"
                        value={destination}
                        onChange={(e) => {
                          setDestination(e.target.value);
                          if (validationError) setValidationError(false);
                        }}
                        placeholder="Destination Country / City *"
                        className={`w-full rounded-xl border bg-[#F8FBFE] py-2.5 pl-9 pr-3 text-xs text-[#062A44] outline-none transition-all placeholder:text-[#7FA0B8] focus:bg-white ${
                          validationError && !destination.trim()
                            ? 'border-amber-500 ring-2 ring-amber-500/20'
                            : 'border-[#D4E4F0] focus:border-[#1C6BA0]'
                        }`}
                      />
                    </div>
                    {validationError && (
                      <p className="font-mono text-[10px] font-medium text-amber-700">
                        Please enter your Name and Destination before sending via WhatsApp.
                      </p>
                    )}
                  </div>
                </>
              )}

              <a
                href="#contact"
                onClick={onClose}
                className="btn-sheen flex w-full items-center justify-center gap-2 rounded-xl bg-[#062A44] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#1C6BA0]"
              >
                {t.drawer.proceedForm}
                <ArrowRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={handleSendWhatsApp}
                disabled={selectedProducts.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-800 transition-all hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                <MessageCircle className="h-4 w-4" />
                {t.drawer.sendWhatsApp}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
