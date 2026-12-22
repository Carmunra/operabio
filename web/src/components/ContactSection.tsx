import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send, X } from 'lucide-react';
import { CONTACT_EMAIL, CONTACT_PHONE, products, WHATSAPP_NUMBER } from '../data/products';
import type { TranslationSchema } from '../i18n/translations';

interface ContactSectionProps {
  t: TranslationSchema;
  selectedIds: string[];
  onRemoveProduct: (id: string) => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  t,
  selectedIds,
  onRemoveProduct,
}) => {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [inquiryType, setInquiryType] = useState<'oem' | 'wholesale' | 'both'>('oem');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const selectedProducts = products.filter((p) => selectedIds.includes(p.id));

  const buildWhatsAppLink = () => {
    const prodList =
      selectedProducts.length > 0
        ? `\nSelected Products: ${selectedProducts.map((p) => p.name).join(', ')}`
        : '';
    const text = [
      `Hello OperaBio Seoul Export Desk,`,
      name ? `Name: ${name}` : '',
      company ? `Company: ${company}` : '',
      country ? `Target Country: ${country}` : '',
      `Track: ${t.contact.form.types[inquiryType]}`,
      prodList,
      message ? `\nNotes: ${message}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="relative scroll-mt-20 overflow-hidden border-t border-white/[0.08] surface-obsidian film-grain py-24 lg:py-28"
    >
      <div className="clinical-grid-dark pointer-events-none absolute inset-0 opacity-35" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#63B3ED]" />
            <span className="font-mono text-[11px] tracking-[0.18em] text-titanium-300">
              SEOUL EXPORT DESK
            </span>
          </div>
          <h2 className="mt-4 font-editorial text-4xl font-medium leading-[1.04] tracking-[-0.02em] text-white sm:text-5xl">
            {t.contact.heading}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-titanium-300 sm:text-base">
            {t.contact.subheading}
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: Direct Seoul Desk Info */}
          <div className="space-y-5 lg:col-span-5">
            <div className="glass-dark rounded-3xl p-7">
              <h3 className="font-display text-lg font-semibold text-white">
                {t.contact.directTitle}
              </h3>
              <p className="mt-2 font-mono text-xs text-titanium-400">{t.contact.responseSla}</p>

              <div className="mt-6 space-y-4">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-[#63B3ED]/50 hover:bg-white/[0.05]"
                >
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#63B3ED]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-titanium-400">
                      {t.footer.emailLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-white">{CONTACT_EMAIL}</p>
                  </div>
                </a>

                <a
                  href={`tel:${CONTACT_PHONE.replace(/\s+/g, '')}`}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-[#63B3ED]/50 hover:bg-white/[0.05]"
                >
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#63B3ED]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-titanium-400">
                      {t.footer.phoneLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-white">{CONTACT_PHONE}</p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#63B3ED]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-titanium-400">
                      {t.footer.addressLabel}
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-titanium-300">
                      {t.footer.addressValue}
                    </p>
                  </div>
                </div>
              </div>

              <a
                href={buildWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-5 py-3.5 text-sm font-semibold text-emerald-300 transition-all hover:bg-emerald-500/25"
              >
                <MessageCircle className="h-5 w-5" />
                {t.contact.whatsappCta}
              </a>
            </div>
          </div>

          {/* Right: Structured B2B Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="glass-dark rounded-3xl p-7 sm:p-9">
              {submitted ? (
                <div className="flex flex-col items-center py-10 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold text-white">
                    {t.contact.form.successTitle}
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-titanium-300">
                    {t.contact.form.successDesc}
                  </p>
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <a
                      href={buildWhatsAppLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-obsidian-950 transition-all hover:bg-emerald-400"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {t.contact.form.openWhatsAppWithSummary}
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
                    >
                      {t.contact.form.sendAnother}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-titanium-400">
                        {t.contact.form.name} *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-obsidian-950/70 px-4 py-3 text-sm text-white outline-none transition-all focus:border-[#63B3ED]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-titanium-400">
                        {t.contact.form.company} *
                      </label>
                      <input
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-obsidian-950/70 px-4 py-3 text-sm text-white outline-none transition-all focus:border-[#63B3ED]"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-titanium-400">
                        {t.contact.form.email} *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-obsidian-950/70 px-4 py-3 text-sm text-white outline-none transition-all focus:border-[#63B3ED]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-titanium-400">
                        {t.contact.form.country} *
                      </label>
                      <input
                        type="text"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-obsidian-950/70 px-4 py-3 text-sm text-white outline-none transition-all focus:border-[#63B3ED]"
                      />
                    </div>
                  </div>

                  {/* Business Track Selector */}
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-titanium-400">
                      {t.contact.form.inquiryType}
                    </label>
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                      {(['oem', 'wholesale', 'both'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setInquiryType(type)}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                            inquiryType === type
                              ? 'border-[#63B3ED] bg-[#1C6BA0]/30 text-white'
                              : 'border-white/10 bg-obsidian-950/50 text-titanium-400 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          {t.contact.form.types[type]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Selected Catalog Items Sync */}
                  {selectedProducts.length > 0 && (
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-titanium-400">
                        {t.contact.form.selectedProducts} ({selectedProducts.length})
                      </label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedProducts.map((item) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#63B3ED]/40 bg-[#1C6BA0]/25 px-3 py-1 text-xs text-white"
                          >
                            {item.name}
                            <button
                              type="button"
                              onClick={() => onRemoveProduct(item.id)}
                              className="text-titanium-300 hover:text-[#63B3ED]"
                              aria-label={`Remove ${item.name}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-titanium-400">
                      {t.contact.form.message}
                    </label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t.contact.form.messagePlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-obsidian-950/70 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-titanium-500 focus:border-[#63B3ED]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-sheen flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C6BA0] px-6 py-3.5 text-sm font-semibold text-white shadow-opera-glow transition-all hover:bg-[#13507C]"
                  >
                    <Send className="h-4 w-4" />
                    {t.contact.form.submit}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
