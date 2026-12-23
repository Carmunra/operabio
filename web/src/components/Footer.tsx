import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUp, Clock, Mail, MapPin, Phone, X } from 'lucide-react';
import { CONTACT_EMAIL, CONTACT_PHONE } from '../data/products';
import type { TranslationSchema } from '../i18n/translations';
import { SURGICAL_EASE } from '../lib/motion';
import { OperaLogo } from './OperaLogo';

interface FooterProps {
  t: TranslationSchema;
}

function getSeoulTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Seoul',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '09:00';
  }
}

export const Footer: React.FC<FooterProps> = ({ t }) => {
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const [seoulTime, setSeoulTime] = useState<string>(() => getSeoulTime());

  useEffect(() => {
    const id = window.setInterval(() => setSeoulTime(getSeoulTime()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const navLinks = [
    { href: '#overview', label: t.nav.overview },
    { href: '#oem', label: t.nav.oem },
    { href: '#catalog', label: t.nav.catalog },
    { href: '#regulatory', label: t.nav.regulatory },
    { href: '#/logistics', label: 'Shipment Studio' },
    { href: '#contact', label: t.nav.contact },
  ];

  return (
    <>
      <footer className="relative border-t border-[#DCE8F2] bg-[#F4F8FC] pt-14 pb-10 text-[#062A44]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {/* CREATIVE ARCHITECTURAL SIGNATURE PANEL (Echoing official OPERA BIO banner orbits) */}
          <div className="relative overflow-hidden rounded-[32px] border border-[#0C3E63]/30 bg-gradient-to-br from-[#041D31] via-[#062A44] to-[#0C3E63] p-8 text-white shadow-clinical-lg sm:p-12">
            {/* Subtle Official Brand Orbital Hairlines */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 400"
              fill="none"
              className="pointer-events-none absolute -right-16 -top-24 h-[440px] w-[620px] opacity-30"
            >
              <circle cx="420" cy="200" r="150" stroke="#63B3ED" strokeWidth="1" />
              <circle cx="420" cy="200" r="210" stroke="#BEE3F8" strokeWidth="0.8" strokeDasharray="4 6" />
              <circle cx="420" cy="200" r="275" stroke="#63B3ED" strokeWidth="0.7" />
            </svg>

            {/* Top Creative Header: Live Seoul KST Clock + Rotating Sapphire Rim CTA */}
            <div className="relative z-10 flex flex-col justify-between gap-8 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#63B3ED]/30 bg-white/[0.05] px-3.5 py-1.5 backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#63B3ED]" />
                  <Clock className="h-3.5 w-3.5 text-[#63B3ED]" />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#BEE3F8]">
                    SEOUL HQ · KST {seoulTime}
                  </span>
                </div>

                <h2 className="mt-5 font-editorial text-3xl font-medium leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl">
                  From Seoul laboratories{' '}
                  <span className="italic text-[#90CDF4]">to your global portfolio.</span>
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#C5DCF0]/85">
                  {t.footer.tagline}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#contact"
                  className="btn-sapphire-rim btn-sheen group inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
                >
                  Start Export / OEM Inquiry
                  <ArrowRight className="h-4 w-4 text-[#63B3ED] transition-transform duration-300 group-hover:translate-x-1" />
                </a>

                <motion.a
                  href="#top"
                  whileHover={{ y: -3, scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.22, ease: SURGICAL_EASE }}
                  aria-label="Back to top"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white backdrop-blur-md transition-colors hover:border-[#63B3ED] hover:bg-[#1C6BA0]"
                >
                  <ArrowUp className="h-4 w-4" />
                </motion.a>
              </div>
            </div>

            {/* Bottom Columns inside Signature Panel */}
            <div className="relative z-10 mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <OperaLogo variant="dark" />
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#7FA6C7]">
                  ISO 13485 · KGMP · 2–8°C Cold-Chain
                </p>
              </div>

              <div className="lg:col-span-3">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#63B3ED]">
                  Navigation
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {navLinks.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="inline-flex items-center gap-1.5 text-[#C5DCF0] transition-all duration-200 hover:translate-x-1 hover:text-white"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#63B3ED]">
                  Seoul Export Desk
                </p>
                <div className="mt-3 space-y-2.5 text-sm text-[#C5DCF0]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#63B3ED]" />
                    <span>{t.footer.addressValue}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#63B3ED]" />
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-medium text-white transition-colors hover:text-[#63B3ED]"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#63B3ED]" />
                    <a
                      href={`tel:${CONTACT_PHONE.replace(/\s+/g, '')}`}
                      className="font-medium text-white transition-colors hover:text-[#63B3ED]"
                    >
                      {CONTACT_PHONE}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Minimal Bottom Copyright & Legal Strip */}
          <div className="mt-6 flex flex-col items-start justify-between gap-4 px-2 pb-2 text-xs sm:flex-row sm:items-center sm:pr-20">
            <p className="font-mono text-[#52708A]">{t.footer.copyright}</p>
            <div className="flex items-center gap-6 text-[#4A6C8A]">
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="transition-colors hover:text-[#062A44]"
              >
                {t.footer.terms}
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="transition-colors hover:text-[#062A44]"
              >
                {t.footer.privacy}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Dedicated OperaBio Legal Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041D31]/70 p-4 backdrop-blur-sm"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-[#DCE8F2] bg-white p-7 text-[#062A44] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E6EFF7] pb-4">
              <h3 className="font-display text-lg font-bold">
                {legalModal === 'terms' ? t.footer.terms : t.footer.privacy}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="rounded-full p-1.5 text-[#52708A] hover:bg-[#F3F7FB] hover:text-[#062A44]"
                aria-label={t.footer.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4A6C8A]">
              {legalModal === 'terms' ? (
                <>
                  <p>
                    This website is operated by <strong>OPERA BIO</strong> (7F, 578, Sunleung-ro,
                    Gangnam-gu, Seoul, Republic of Korea) strictly for B2B distributors, licensed
                    medical professionals, and commercial OEM partners.
                  </p>
                  <p>
                    All medical aesthetic injectables, toxins, fillers, and biostimulators are
                    supplied subject to applicable import permits and target-country regulatory
                    authorizations.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>OPERA BIO</strong> collects B2B contact details submitted through inquiry
                    forms solely to respond to wholesale quotations, OEM specifications, and
                    regulatory documentation requests.
                  </p>
                  <p>
                    For data access or deletion requests, contact{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-[#1C6BA0] underline">
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="rounded-xl bg-[#062A44] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1C6BA0]"
              >
                {t.footer.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
