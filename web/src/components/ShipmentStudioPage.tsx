import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCopy,
  Code2,
  FileText,
  Image as ImageIcon,
  Package,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  INITIAL_LOGISTICS_REPORT,
  PRINT_REPORT_CSS,
  STORAGE_KEY,
  buildEditableHtmlDocument,
  buildWhatsAppSummaryText,
  computeSummary,
  createEmptyReport,
  downloadBlob,
  formatLongDate,
  formatShortDate,
  getTrackingUrl,
  makeId,
  shipmentBatchTotal,
  type LogisticsReport,
  type ShipmentBatch,
  type ShipmentStatus,
} from '../lib/logistics';
import { products as catalogProducts } from '../data/products';

interface ShipmentStudioPageProps {
  onBackHome: () => void;
}

const CARRIER_PRESETS = ['FedEx', 'DHL', 'UPS', 'EMS', 'Air Freight'];

function loadInitialReport(): LogisticsReport {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_LOGISTICS_REPORT;
    const parsed = JSON.parse(raw) as LogisticsReport;
    if (
      parsed &&
      Array.isArray(parsed.orderItems) &&
      Array.isArray(parsed.shipments)
    ) {
      return parsed;
    }
  } catch {
    // fallback to initial sample
  }
  return INITIAL_LOGISTICS_REPORT;
}

function slugifyFilename(name: string): string {
  const clean = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'operabio-shipment-update';
}

export const ShipmentStudioPage: React.FC<ShipmentStudioPageProps> = ({
  onBackHome,
}) => {
  const [report, setReport] = useState<LogisticsReport>(loadInitialReport);
  const [expandedShipments, setExpandedShipments] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<'' | 'image' | 'pdf' | 'html'>('');
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedText, setCopiedText] = useState(false);

  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(report));
    } catch {
      // ignore storage quota errors
    }
  }, [report]);

  const summary = useMemo(() => computeSummary(report), [report]);

  const productSuggestions = useMemo(() => {
    const set = new Set<string>();
    report.orderItems.forEach((o) => {
      if (o.product.trim()) set.add(o.product.trim());
    });
    catalogProducts.forEach((p) => set.add(p.name));
    [
      'Nabota 100U',
      'Nabota 200U',
      'Premium Chaeum 3',
      'Premium Chaeum 4',
      'Starfill Deep',
      'Starfill Implant',
      'Inhilo+',
    ].forEach((n) => set.add(n));
    return Array.from(set);
  }, [report.orderItems]);

  const deliveredPct =
    summary.totalOrdered > 0
      ? Math.min(100, (summary.totalDelivered / summary.totalOrdered) * 100)
      : 0;
  const shippedPct =
    summary.totalOrdered > 0
      ? Math.min(100 - deliveredPct, (summary.totalShipped / summary.totalOrdered) * 100)
      : 0;
  const pendingPct = Math.max(0, 100 - deliveredPct - shippedPct);

  const updateField = <K extends keyof LogisticsReport>(
    key: K,
    value: LogisticsReport[K]
  ) => {
    setReport((prev) => ({ ...prev, [key]: value }));
    setStatusMessage('');
  };

  // Order Items CRUD
  const updateOrderItem = (
    id: string,
    patch: Partial<{ product: string; ordered: number }>
  ) => {
    setReport((prev) => ({
      ...prev,
      orderItems: prev.orderItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
    setStatusMessage('');
  };

  const addOrderItem = () => {
    setReport((prev) => ({
      ...prev,
      orderItems: [...prev.orderItems, { id: makeId('ord'), product: '', ordered: 0 }],
    }));
  };

  const removeOrderItem = (id: string) => {
    setReport((prev) => ({
      ...prev,
      orderItems:
        prev.orderItems.length > 1
          ? prev.orderItems.filter((item) => item.id !== id)
          : prev.orderItems,
    }));
  };

  // Shipment Batches CRUD
  const addShipment = () => {
    const nextNum = report.shipments.length + 1;
    const newId = makeId('shp');
    const firstPending = summary.rows.find((r) => r.pending > 0);
    const newBatch: ShipmentBatch = {
      id: newId,
      label: `Shipment ${nextNum}`,
      status: 'Shipped',
      date: report.updatedDate || new Date().toISOString().slice(0, 10),
      carrier: 'FedEx',
      tracking: '',
      boxes: 1,
      destination: '',
      items: [
        {
          id: makeId('sl'),
          product: firstPending?.product || '',
          quantity: firstPending?.pending || 0,
        },
      ],
    };
    setReport((prev) => ({
      ...prev,
      shipments: [...prev.shipments, newBatch],
    }));
    setExpandedShipments((prev) => ({ ...prev, [newId]: true }));
  };

  const updateShipment = (id: string, patch: Partial<ShipmentBatch>) => {
    setReport((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    setStatusMessage('');
  };

  const removeShipment = (id: string) => {
    setReport((prev) => ({
      ...prev,
      shipments: prev.shipments.filter((s) => s.id !== id),
    }));
  };

  const addShipmentItem = (shipmentId: string) => {
    setReport((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) =>
        s.id === shipmentId
          ? {
              ...s,
              items: [...s.items, { id: makeId('sl'), product: '', quantity: 0 }],
            }
          : s
      ),
    }));
  };

  const updateShipmentItem = (
    shipmentId: string,
    itemId: string,
    patch: Partial<{ product: string; quantity: number }>
  ) => {
    setReport((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) =>
        s.id === shipmentId
          ? {
              ...s,
              items: s.items.map((it) =>
                it.id === itemId ? { ...it, ...patch } : it
              ),
            }
          : s
      ),
    }));
    setStatusMessage('');
  };

  const removeShipmentItem = (shipmentId: string, itemId: string) => {
    setReport((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) =>
        s.id === shipmentId
          ? {
              ...s,
              items:
                s.items.length > 1
                  ? s.items.filter((it) => it.id !== itemId)
                  : s.items,
            }
          : s
      ),
    }));
  };

  const fillNextFromPending = () => {
    const pendingLines = summary.rows
      .filter((r) => r.pending > 0 && r.product.trim())
      .map((r) => `${r.product} · ${r.pending} units`);
    if (pendingLines.length === 0) {
      setStatusMessage('No pending items left to schedule.');
      return;
    }
    updateField('includeNextShipment', true);
    updateField('nextShipmentProducts', pendingLines.join('\n'));
    setStatusMessage('Next shipment populated from pending items.');
  };

  const isShipmentExpanded = (id: string, index: number): boolean => {
    if (id in expandedShipments) return expandedShipments[id];
    return index === report.shipments.length - 1;
  };

  const toggleShipmentExpand = (id: string, index: number) => {
    const current = isShipmentExpanded(id, index);
    setExpandedShipments((prev) => ({ ...prev, [id]: !current }));
  };

  // Export handlers (PNG, PDF, Editable HTML, WhatsApp Text)
  const handleExport = async (kind: 'image' | 'pdf' | 'html') => {
    if (!sheetRef.current) return;
    setBusy(kind);
    setStatusMessage('');

    const fileBase = slugifyFilename(
      `${report.company || 'operabio'}-shipment-status-${report.updatedDate || 'update'}`
    );

    try {
      if (kind === 'html') {
        const html = buildEditableHtmlDocument(sheetRef.current.outerHTML, report.company);
        downloadBlob(
          new Blob([html], { type: 'text/html;charset=utf-8' }),
          `${fileBase}.html`
        );
        setStatusMessage('Editable HTML downloaded. Open it anytime to edit offline or print to PDF.');
      } else {
        const { default: html2canvas } = await import('html2canvas-pro');
        const canvas = await html2canvas(sheetRef.current, {
          scale: 2,
          backgroundColor: '#ffffff',
          useCORS: true,
          logging: false,
        });

        if (kind === 'image') {
          const blob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('Image generation failed'))),
              'image/png'
            )
          );
          downloadBlob(blob, `${fileBase}.png`);
          setStatusMessage('PNG image downloaded. Ready to attach directly in WhatsApp.');
        } else {
          const { jsPDF } = await import('jspdf');
          const imgWidthMm = 190;
          const imgHeightMm = (canvas.height * imgWidthMm) / canvas.width;
          const pageHeightMm = Math.max(297, imgHeightMm + 20);
          const pdf = new jsPDF({
            unit: 'mm',
            format: [210, pageHeightMm],
            orientation: 'portrait',
          });
          pdf.addImage(
            canvas.toDataURL('image/png'),
            'PNG',
            10,
            10,
            imgWidthMm,
            imgHeightMm,
            undefined,
            'FAST'
          );
          downloadBlob(pdf.output('blob'), `${fileBase}.pdf`);
          setStatusMessage('PDF downloaded. Ready to share via WhatsApp or email.');
        }
      }
    } catch (err) {
      console.error(err);
      setStatusMessage('Export failed. Please try again.');
    } finally {
      setBusy('');
    }
  };

  const handleCopyWhatsAppText = async () => {
    const text = buildWhatsAppSummaryText(report, summary);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      setStatusMessage('WhatsApp text summary copied to clipboard.');
      window.setTimeout(() => setCopiedText(false), 2500);
    } catch {
      setStatusMessage('Could not access clipboard. Please copy manually.');
    }
  };

  return (
    <div className="surface-pearl min-h-screen pt-24 pb-20 text-[#062A44]">
      <datalist id="operabio-product-suggestions">
        {productSuggestions.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#DCE8F2] pb-6 lg:flex-row lg:items-end">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#062A44]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#062A44] shadow-sm transition-colors hover:border-[#1C6BA0] hover:text-[#1C6BA0]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to OperaBio
            </button>

            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#1C6BA0]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4A6C8A]">
                LOGISTICS · SHIPMENT UPDATE STUDIO
              </span>
            </div>
            <h1 className="mt-2 font-editorial text-4xl font-medium tracking-[-0.025em] text-[#041D31] sm:text-5xl">
              Order &amp; Shipment Status Studio
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A6C8A]">
              Enter order quantities, multi-shipment dispatches, FedEx tracking numbers, boxes, and
              next shipment dates. Download a crisp PNG image, PDF, or reusable offline HTML for
              WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setReport(INITIAL_LOGISTICS_REPORT);
                setStatusMessage('Loaded Renewmed sample report.');
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#062A44]/15 bg-white px-4 py-2 text-xs font-semibold text-[#062A44] shadow-sm transition-colors hover:border-[#1C6BA0] hover:text-[#1C6BA0]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#1C6BA0]" />
              Load Sample
            </button>
            <button
              type="button"
              onClick={() => {
                setReport(createEmptyReport());
                setStatusMessage('Template cleared. Start typing your new order.');
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#062A44]/15 bg-white px-4 py-2 text-xs font-semibold text-[#4A6C8A] shadow-sm transition-colors hover:border-amber-600/40 hover:text-amber-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear All
            </button>
          </div>
        </div>

        {/* Main 2-Column Studio Grid */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* LEFT: LOGISTICS EDITOR */}
          <div className="space-y-6 lg:col-span-5">
            {/* 01 — Order & Client Details */}
            <section className="rounded-3xl border border-[#DCE8F2] bg-white p-6 shadow-clinical">
              <div className="mb-5 flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#062A44] font-mono text-[10px] font-bold text-white">
                  01
                </span>
                <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-[#041D31]">
                  Order &amp; Client Details
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#4A6C8A]">
                    Your Brand
                  </span>
                  <input
                    type="text"
                    value={report.brand}
                    onChange={(e) => updateField('brand', e.target.value)}
                    placeholder="OPERA BIO"
                    className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3.5 py-2.5 text-sm text-[#041D31] outline-none transition focus:border-[#1C6BA0] focus:bg-white focus:ring-2 focus:ring-[#1C6BA0]/15"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#4A6C8A]">
                    Customer Company
                  </span>
                  <input
                    type="text"
                    value={report.company}
                    onChange={(e) => updateField('company', e.target.value)}
                    placeholder="e.g. Renewmed"
                    className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3.5 py-2.5 text-sm text-[#041D31] outline-none transition focus:border-[#1C6BA0] focus:bg-white focus:ring-2 focus:ring-[#1C6BA0]/15"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#4A6C8A]">
                    Report Updated Date
                  </span>
                  <input
                    type="date"
                    value={report.updatedDate}
                    onChange={(e) => updateField('updatedDate', e.target.value)}
                    className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3.5 py-2.5 text-sm text-[#041D31] outline-none transition focus:border-[#1C6BA0] focus:bg-white focus:ring-2 focus:ring-[#1C6BA0]/15"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#4A6C8A]">
                    Where To (Destination)
                  </span>
                  <input
                    type="text"
                    value={report.destination}
                    onChange={(e) => updateField('destination', e.target.value)}
                    placeholder="City, Country or Address"
                    className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3.5 py-2.5 text-sm text-[#041D31] outline-none transition focus:border-[#1C6BA0] focus:bg-white focus:ring-2 focus:ring-[#1C6BA0]/15"
                  />
                </label>
              </div>
            </section>

            {/* 02 — Master Order Items */}
            <section className="rounded-3xl border border-[#DCE8F2] bg-white p-6 shadow-clinical">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#062A44] font-mono text-[10px] font-bold text-white">
                    02
                  </span>
                  <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-[#041D31]">
                    Master Order Quantities
                  </h2>
                </div>
                <span className="rounded-full bg-[#F3F7FB] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1C6BA0]">
                  {summary.totalOrdered} units
                </span>
              </div>

              <p className="mb-4 text-xs text-[#4A6C8A]">
                Dispatched, pending, and status columns are calculated automatically from the
                shipments below.
              </p>

              <div className="mb-2 grid grid-cols-[1fr_92px_36px] gap-2 px-1 text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                <span>Product</span>
                <span className="text-right">Ordered</span>
                <span />
              </div>

              <div className="space-y-2">
                {report.orderItems.map((item) => (
                  <div key={item.id} className="grid grid-cols-[1fr_92px_36px] gap-2">
                    <input
                      type="text"
                      list="operabio-product-suggestions"
                      value={item.product}
                      onChange={(e) =>
                        updateOrderItem(item.id, { product: e.target.value })
                      }
                      placeholder="Product name"
                      className="rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3 py-2 text-sm text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                    />
                    <input
                      type="number"
                      min={0}
                      max={1000000}
                      value={item.ordered}
                      onChange={(e) =>
                        updateOrderItem(item.id, {
                          ordered: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                        })
                      }
                      className="rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3 py-2 text-right font-mono text-sm text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                    />
                    <button
                      type="button"
                      disabled={report.orderItems.length <= 1}
                      onClick={() => removeOrderItem(item.id)}
                      aria-label="Remove product"
                      className="flex items-center justify-center rounded-xl border border-[#DCE8F2] text-[#4A6C8A] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addOrderItem}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#1C6BA0]/40 bg-[#F3F7FB] py-2 text-xs font-semibold text-[#1C6BA0] transition hover:bg-[#E6EFF7]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Product to Order
              </button>
            </section>

            {/* 03 — Shipments & Tracking */}
            <section className="rounded-3xl border border-[#DCE8F2] bg-white p-6 shadow-clinical">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#062A44] font-mono text-[10px] font-bold text-white">
                    03
                  </span>
                  <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-[#041D31]">
                    Shipments &amp; Tracking
                  </h2>
                </div>
                <span className="rounded-full bg-[#F3F7FB] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1C6BA0]">
                  {report.shipments.length} {report.shipments.length === 1 ? 'batch' : 'batches'} ·{' '}
                  {summary.totalBoxes} {summary.totalBoxes === 1 ? 'box' : 'boxes'}
                </span>
              </div>

              <div className="space-y-3">
                {report.shipments.map((batch, idx) => {
                  const open = isShipmentExpanded(batch.id, idx);
                  const batchUnits = shipmentBatchTotal(batch);

                  return (
                    <div
                      key={batch.id}
                      className="overflow-hidden rounded-2xl border border-[#DCE8F2] bg-[#F8FBFE]"
                    >
                      {/* Collapsible Shipment Header */}
                      <div className="flex items-center justify-between gap-2 px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleShipmentExpand(batch.id, idx)}
                          className="flex flex-1 items-center gap-2.5 text-left"
                        >
                          <Truck className="h-4 w-4 shrink-0 text-[#1C6BA0]" />
                          <span className="text-sm font-bold text-[#041D31]">
                            {batch.label || `Shipment ${idx + 1}`}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              batch.status === 'Delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : batch.status === 'Shipped'
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {batch.status}
                          </span>
                          <span className="font-mono text-[11px] text-[#4A6C8A]">
                            {batchUnits} pcs
                          </span>
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => removeShipment(batch.id)}
                            aria-label="Delete shipment"
                            className="rounded-lg p-1.5 text-[#4A6C8A] transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleShipmentExpand(batch.id, idx)}
                            aria-label="Toggle shipment"
                            className="rounded-lg p-1.5 text-[#4A6C8A] hover:bg-[#E6EFF7]"
                          >
                            {open ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {open && (
                        <div className="space-y-4 border-t border-[#DCE8F2] bg-white p-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                                Shipment Label
                              </span>
                              <input
                                type="text"
                                value={batch.label}
                                onChange={(e) =>
                                  updateShipment(batch.id, { label: e.target.value })
                                }
                                placeholder="Shipment 1"
                                className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3 py-2 text-xs text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                              />
                            </label>

                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                                Status
                              </span>
                              <select
                                value={batch.status}
                                onChange={(e) =>
                                  updateShipment(batch.id, {
                                    status: e.target.value as ShipmentStatus,
                                  })
                                }
                                className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3 py-2 text-xs font-semibold text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                              >
                                <option value="Delivered">Delivered</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Preparing">Preparing</option>
                              </select>
                            </label>

                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                                VIA / Carrier
                              </span>
                              <input
                                type="text"
                                list={`carriers-${batch.id}`}
                                value={batch.carrier}
                                onChange={(e) =>
                                  updateShipment(batch.id, { carrier: e.target.value })
                                }
                                placeholder="FedEx"
                                className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3 py-2 text-xs text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                              />
                              <datalist id={`carriers-${batch.id}`}>
                                {CARRIER_PRESETS.map((c) => (
                                  <option key={c} value={c} />
                                ))}
                              </datalist>
                            </label>

                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                                Tracking Number
                              </span>
                              <input
                                type="text"
                                value={batch.tracking}
                                onChange={(e) =>
                                  updateShipment(batch.id, { tracking: e.target.value })
                                }
                                placeholder="e.g. 860239731273"
                                className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3 py-2 font-mono text-xs text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                              />
                            </label>

                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                                Shipment Date
                              </span>
                              <input
                                type="date"
                                value={batch.date}
                                onChange={(e) =>
                                  updateShipment(batch.id, { date: e.target.value })
                                }
                                className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3 py-2 text-xs text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                              />
                            </label>

                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                                Number of Boxes
                              </span>
                              <input
                                type="number"
                                min={0}
                                max={10000}
                                value={batch.boxes}
                                onChange={(e) =>
                                  updateShipment(batch.id, {
                                    boxes: Math.max(
                                      0,
                                      Math.trunc(Number(e.target.value) || 0)
                                    ),
                                  })
                                }
                                className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3 py-2 font-mono text-xs text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                              />
                            </label>
                          </div>

                          <label className="block">
                            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                              Destination Override (optional)
                            </span>
                            <input
                              type="text"
                              value={batch.destination}
                              onChange={(e) =>
                                updateShipment(batch.id, { destination: e.target.value })
                              }
                              placeholder={
                                report.destination
                                  ? `Default: ${report.destination}`
                                  : 'Leave blank to use order destination'
                              }
                              className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3 py-2 text-xs text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                            />
                          </label>

                          {/* Products in this shipment */}
                          <div>
                            <div className="mb-1.5 grid grid-cols-[1fr_80px_32px] gap-2 text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                              <span>Products in {batch.label || 'Shipment'}</span>
                              <span className="text-right">Qty</span>
                              <span />
                            </div>
                            <div className="space-y-1.5">
                              {batch.items.map((line) => (
                                <div
                                  key={line.id}
                                  className="grid grid-cols-[1fr_80px_32px] gap-2"
                                >
                                  <input
                                    type="text"
                                    list="operabio-product-suggestions"
                                    value={line.product}
                                    onChange={(e) =>
                                      updateShipmentItem(batch.id, line.id, {
                                        product: e.target.value,
                                      })
                                    }
                                    placeholder="Select or type product"
                                    className="rounded-lg border border-[#CDDFEE] bg-[#F8FBFE] px-2.5 py-1.5 text-xs text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                                  />
                                  <input
                                    type="number"
                                    min={0}
                                    max={1000000}
                                    value={line.quantity}
                                    onChange={(e) =>
                                      updateShipmentItem(batch.id, line.id, {
                                        quantity: Math.max(
                                          0,
                                          Math.trunc(Number(e.target.value) || 0)
                                        ),
                                      })
                                    }
                                    className="rounded-lg border border-[#CDDFEE] bg-[#F8FBFE] px-2.5 py-1.5 text-right font-mono text-xs text-[#041D31] outline-none focus:border-[#1C6BA0] focus:bg-white"
                                  />
                                  <button
                                    type="button"
                                    disabled={batch.items.length <= 1}
                                    onClick={() =>
                                      removeShipmentItem(batch.id, line.id)
                                    }
                                    aria-label="Remove line item"
                                    className="flex items-center justify-center rounded-lg border border-[#DCE8F2] text-[#4A6C8A] hover:bg-red-50 hover:text-red-600 disabled:opacity-35"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => addShipmentItem(batch.id)}
                              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1C6BA0] hover:underline"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Add product to this shipment
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={addShipment}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#062A44] py-2.5 text-xs font-semibold text-white transition hover:bg-[#1C6BA0]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Shipment Batch
              </button>
            </section>

            {/* 04 — Next Shipment & Notes */}
            <section className="rounded-3xl border border-[#DCE8F2] bg-white p-6 shadow-clinical">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#062A44] font-mono text-[10px] font-bold text-white">
                    04
                  </span>
                  <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-[#041D31]">
                    Next Shipment &amp; Notes
                  </h2>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#062A44]">
                  <input
                    type="checkbox"
                    checked={report.includeNextShipment}
                    onChange={(e) =>
                      updateField('includeNextShipment', e.target.checked)
                    }
                    className="h-4 w-4 rounded border-[#CDDFEE] accent-[#1C6BA0]"
                  />
                  Show Next Shipment
                </label>
              </div>

              {report.includeNextShipment && (
                <div className="mb-4 space-y-3 rounded-2xl border border-[#DCE8F2] bg-[#F8FBFE] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1C6BA0]">
                      Upcoming Dispatch
                    </span>
                    <button
                      type="button"
                      onClick={fillNextFromPending}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1C6BA0] shadow-sm ring-1 ring-[#CDDFEE] hover:bg-[#E6EFF7]"
                    >
                      <Sparkles className="h-3 w-3" />
                      Fill from Pending
                    </button>
                  </div>

                  <label className="block">
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                      Expected Shipment Date
                    </span>
                    <input
                      type="date"
                      value={report.nextShipmentDate}
                      onChange={(e) =>
                        updateField('nextShipmentDate', e.target.value)
                      }
                      className="w-full rounded-xl border border-[#CDDFEE] bg-white px-3 py-2 text-xs text-[#041D31] outline-none focus:border-[#1C6BA0]"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#4A6C8A]">
                      Products in Next Shipment
                    </span>
                    <textarea
                      rows={3}
                      value={report.nextShipmentProducts}
                      onChange={(e) =>
                        updateField('nextShipmentProducts', e.target.value)
                      }
                      placeholder="e.g. Nabota 200U · 30 units"
                      className="w-full rounded-xl border border-[#CDDFEE] bg-white px-3 py-2 text-xs text-[#041D31] outline-none focus:border-[#1C6BA0]"
                    />
                  </label>
                </div>
              )}

              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#4A6C8A]">
                  Additional Customer Note (Optional)
                </span>
                <textarea
                  rows={2}
                  value={report.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="A short logistics or cold-chain note for your customer"
                  className="w-full rounded-xl border border-[#CDDFEE] bg-[#F8FBFE] px-3.5 py-2.5 text-sm text-[#041D31] outline-none transition focus:border-[#1C6BA0] focus:bg-white"
                />
              </label>
            </section>
          </div>

          {/* RIGHT: EXPORT BAR + LIVE WHATSAPP-READY PREVIEW */}
          <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-7">
            {/* Export Action Bar */}
            <div className="rounded-3xl border border-[#0C3E63]/20 bg-gradient-to-br from-[#041D31] via-[#062A44] to-[#0C3E63] p-5 text-white shadow-clinical-lg">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#90CDF4]">
                      LIVE PREVIEW · READY FOR WHATSAPP
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#C5DCF0]">
                    Download a crisp PNG image or PDF and attach directly in your WhatsApp chat.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => handleExport('image')}
                    className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[#1C6BA0] px-4 py-2.5 text-xs font-semibold text-white shadow-opera-glow transition hover:bg-[#237AB4] disabled:opacity-50"
                  >
                    <ImageIcon className="h-4 w-4" />
                    {busy === 'image' ? 'Generating PNG…' : 'Download PNG'}
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => handleExport('pdf')}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-50"
                  >
                    <FileText className="h-4 w-4 text-[#90CDF4]" />
                    {busy === 'pdf' ? 'Generating PDF…' : 'Download PDF'}
                  </button>

                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => handleExport('html')}
                    title="Download self-contained editable HTML file"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-[#C5DCF0] transition hover:bg-white/15 hover:text-white disabled:opacity-50"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    HTML
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyWhatsAppText}
                    title="Copy formatted WhatsApp message"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-[#C5DCF0] transition hover:bg-white/15 hover:text-white"
                  >
                    {copiedText ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <ClipboardCopy className="h-3.5 w-3.5" />
                    )}
                    {copiedText ? 'Copied' : 'Copy Text'}
                  </button>
                </div>
              </div>

              {statusMessage && (
                <div
                  role="status"
                  className="mt-3.5 flex items-center gap-2 rounded-xl border border-[#63B3ED]/30 bg-white/[0.08] px-3.5 py-2 text-xs text-[#EBF8FF]"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{statusMessage}</span>
                </div>
              )}
            </div>

            {/* LIVE EXPORTABLE DOCUMENT SHEET */}
            <div className="rounded-3xl border border-[#DCE8F2] bg-[#E6EFF7]/60 p-3 sm:p-5">
              <style>{PRINT_REPORT_CSS}</style>

              <div
                ref={sheetRef}
                className="opera-report-sheet"
                data-testid="logistics-report-sheet"
              >
                {/* Sheet Header */}
                <div className="or-header">
                  <div className="or-brand-row">
                    <div>
                      <div className="or-brand-name">
                        {report.brand || 'OPERA BIO'}
                      </div>
                      <div className="or-brand-sub">MEDICAL AESTHETICS · LOGISTICS</div>
                    </div>
                    <div className="or-badge-updated">
                      Updated: {formatLongDate(report.updatedDate)}
                    </div>
                  </div>

                  <h2 className="or-title">
                    {report.company
                      ? `${report.company} – Order & Shipment Status`
                      : 'Order & Shipment Status'}
                  </h2>

                  <div className="or-meta-strip">
                    {report.destination && (
                      <span>
                        Where to: <strong>{report.destination}</strong>
                      </span>
                    )}
                    {summary.totalBoxes > 0 && (
                      <span>
                        Total Boxes: <strong>{summary.totalBoxes}</strong>
                      </span>
                    )}
                    <span>
                      Shipments: <strong>{report.shipments.length}</strong>
                    </span>
                  </div>
                </div>

                {/* Sheet Body */}
                <div className="or-body">
                  {/* 1. Order Summary Table */}
                  <h3 className="or-section-title">Order Summary</h3>
                  <table className="or-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th className="num">Ordered</th>
                        <th className="num">Dispatched</th>
                        <th className="num">Pending</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.rows.map((row) => (
                        <tr key={row.id}>
                          <td style={{ fontWeight: 600 }}>
                            {row.product || 'Product name'}
                          </td>
                          <td className="num">{row.ordered}</td>
                          <td className="num">{row.dispatched}</td>
                          <td className="num">{row.pending}</td>
                          <td>
                            <span className={`or-status-${row.statusTone}`}>
                              {row.statusLabel}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td>TOTAL</td>
                        <td className="num">{summary.totalOrdered}</td>
                        <td className="num">{summary.totalDispatched}</td>
                        <td className="num">{summary.totalPending}</td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>

                  {/* 2. KPI Summary & Segmented Progress Bar */}
                  <div className="or-kpi-card">
                    <div className="or-kpi-grid">
                      <div>
                        <div className="or-kpi-label">Total ordered</div>
                        <div className="or-kpi-val ordered">{summary.totalOrdered}</div>
                      </div>
                      <div>
                        <div className="or-kpi-label">Dispatched</div>
                        <div className="or-kpi-val dispatched">
                          {summary.totalDispatched}
                        </div>
                      </div>
                      <div>
                        <div className="or-kpi-label">Pending</div>
                        <div className="or-kpi-val pending">{summary.totalPending}</div>
                      </div>
                    </div>

                    <div className="or-progress-track">
                      {deliveredPct > 0 && (
                        <div
                          className="or-progress-delivered"
                          style={{ width: `${deliveredPct}%` }}
                        />
                      )}
                      {shippedPct > 0 && (
                        <div
                          className="or-progress-shipped"
                          style={{ width: `${shippedPct}%` }}
                        />
                      )}
                      {pendingPct > 0 && (
                        <div
                          className="or-progress-pending"
                          style={{ width: `${pendingPct}%` }}
                        />
                      )}
                    </div>

                    <div className="or-legend">
                      <span className="or-legend-item">
                        <span
                          className="or-dot"
                          style={{ background: '#16a34a' }}
                        />
                        Delivered: {summary.totalDelivered}
                      </span>
                      <span className="or-legend-item">
                        <span
                          className="or-dot"
                          style={{ background: '#1c6ba0' }}
                        />
                        Shipped: {summary.totalShipped}
                      </span>
                      <span className="or-legend-item">
                        <span
                          className="or-dot"
                          style={{ background: '#f59e0b' }}
                        />
                        Pending: {summary.totalPending}
                      </span>
                    </div>

                    <div className="or-completion-line">
                      Order dispatch completion: {summary.completionPct.toFixed(2)}%
                    </div>
                  </div>

                  {/* 3. Shipment Details Cards */}
                  {report.shipments.length > 0 && (
                    <>
                      <h3 className="or-section-title">Shipment Details</h3>
                      <div className="or-shipments-wrap">
                        {report.shipments.map((batch, idx) => {
                          const shortDate = formatShortDate(batch.date);
                          const pillClass = batch.status.toLowerCase();
                          const pillText =
                            batch.status === 'Delivered' && shortDate
                              ? `Delivered – ${shortDate}`
                              : batch.status;
                          const titleDate =
                            batch.status !== 'Delivered' && shortDate
                              ? ` – ${shortDate}`
                              : '';
                          const trackUrl = getTrackingUrl(batch.carrier, batch.tracking);
                          const effectiveDest =
                            batch.destination.trim() || report.destination.trim();

                          return (
                            <div key={batch.id} className="or-shipment-card">
                              <div className="or-shipment-head">
                                <div className="or-shipment-title">
                                  {batch.label || `Shipment ${idx + 1}`}
                                  {titleDate}
                                </div>
                                <span className={`or-pill ${pillClass}`}>
                                  {pillText}
                                </span>
                              </div>

                              <div className="or-shipment-meta">
                                {batch.carrier && (
                                  <span>
                                    VIA: <strong>{batch.carrier}</strong>
                                  </span>
                                )}
                                {batch.boxes > 0 && (
                                  <span>
                                    Boxes:{' '}
                                    <strong>
                                      {batch.boxes}{' '}
                                      {batch.boxes === 1 ? 'box' : 'boxes'}
                                    </strong>
                                  </span>
                                )}
                                {effectiveDest && (
                                  <span>
                                    Where to: <strong>{effectiveDest}</strong>
                                  </span>
                                )}
                              </div>

                              <table className="or-mini-table">
                                <thead>
                                  <tr>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {batch.items.map((line) => (
                                    <tr key={line.id}>
                                      <td>{line.product || 'Product name'}</td>
                                      <td>{line.quantity}</td>
                                    </tr>
                                  ))}
                                </tbody>
                                <tfoot>
                                  <tr>
                                    <td>Total</td>
                                    <td>{shipmentBatchTotal(batch)}</td>
                                  </tr>
                                </tfoot>
                              </table>

                              {batch.tracking.trim() && (
                                <div className="or-tracking-bar">
                                  <div>
                                    <span style={{ color: '#4a6c8a' }}>
                                      {batch.carrier || 'Tracking'}:{' '}
                                    </span>
                                    <span className="or-tracking-code">
                                      {batch.tracking}
                                    </span>
                                  </div>
                                  {trackUrl && (
                                    <a
                                      href={trackUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="or-track-link"
                                    >
                                      Track shipment
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {/* 4. Next Shipment */}
                  {report.includeNextShipment && (
                    <div className="or-next-card">
                      <h3 className="or-next-title">Next Shipment</h3>
                      <div className="or-next-grid">
                        <div>
                          <div className="or-next-label">Expected Date</div>
                          <div className="or-next-val">
                            {formatLongDate(report.nextShipmentDate)}
                          </div>
                        </div>
                        <div>
                          <div className="or-next-label">Products</div>
                          <div className="or-next-val">
                            {report.nextShipmentProducts.trim() || 'To be confirmed'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 5. Additional Note */}
                  {report.notes.trim() && (
                    <div className="or-note">{report.notes.trim()}</div>
                  )}
                </div>

                {/* Sheet Footer */}
                <div className="or-footer">
                  <span>
                    {report.brand || 'OPERA BIO'} · Cold-Chain Export &amp; Logistics Desk
                  </span>
                  <span>Seoul, Republic of Korea</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#4A6C8A]">
                <span className="inline-flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5 text-[#1C6BA0]" />
                  Clean customer-ready sheet — zero editing controls included in PNG/PDF.
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Box className="h-3.5 w-3.5 text-[#1C6BA0]" />
                  Auto-saved locally in your browser.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
