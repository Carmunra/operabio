export type ShipmentStatus = 'Delivered' | 'Shipped' | 'Preparing';

export interface OrderItem {
  id: string;
  product: string;
  ordered: number;
}

export interface ShipmentLineItem {
  id: string;
  product: string;
  quantity: number;
}

export interface ShipmentBatch {
  id: string;
  label: string;
  status: ShipmentStatus;
  date: string;
  carrier: string;
  tracking: string;
  boxes: number;
  destination: string;
  items: ShipmentLineItem[];
}

export interface LogisticsReport {
  brand: string;
  company: string;
  updatedDate: string;
  destination: string;
  orderItems: OrderItem[];
  shipments: ShipmentBatch[];
  includeNextShipment: boolean;
  nextShipmentDate: string;
  nextShipmentProducts: string;
  notes: string;
}

export interface ComputedOrderRow {
  id: string;
  product: string;
  ordered: number;
  delivered: number;
  shipped: number;
  preparing: number;
  dispatched: number;
  pending: number;
  statusLabel: string;
  statusTone: 'delivered' | 'shipped' | 'mixed' | 'pending' | 'preparing';
}

export interface ComputedSummary {
  rows: ComputedOrderRow[];
  totalOrdered: number;
  totalDelivered: number;
  totalShipped: number;
  totalPreparing: number;
  totalDispatched: number;
  totalPending: number;
  totalBoxes: number;
  completionPct: number;
}

export const STORAGE_KEY = 'operabio_logistics_report_v1';

export function makeId(prefix = 'id'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export const INITIAL_LOGISTICS_REPORT: LogisticsReport = {
  brand: 'OPERA BIO',
  company: 'Renewmed',
  updatedDate: '2026-12-21',
  destination: 'Miami, FL — United States',
  orderItems: [
    { id: 'ord-1', product: 'Nabota 100U', ordered: 200 },
    { id: 'ord-2', product: 'Nabota 200U', ordered: 30 },
    { id: 'ord-3', product: 'Premium Chaeum 3', ordered: 100 },
    { id: 'ord-4', product: 'Premium Chaeum 4', ordered: 30 },
    { id: 'ord-5', product: 'Starfill Deep', ordered: 120 },
    { id: 'ord-6', product: 'Inhilo+', ordered: 25 },
    { id: 'ord-7', product: 'Starfill Implant', ordered: 8 },
  ],
  shipments: [
    {
      id: 'shp-1',
      label: 'Shipment 1',
      status: 'Delivered',
      date: '2026-12-20',
      carrier: 'FedEx',
      tracking: '',
      boxes: 2,
      destination: '',
      items: [
        { id: 'sl-1', product: 'Starfill Deep', quantity: 100 },
        { id: 'sl-2', product: 'Starfill Implant', quantity: 8 },
      ],
    },
    {
      id: 'shp-2',
      label: 'Shipment 2',
      status: 'Shipped',
      date: '2026-12-21',
      carrier: 'FedEx',
      tracking: '860239731273',
      boxes: 3,
      destination: '',
      items: [
        { id: 'sl-3', product: 'Premium Chaeum 3', quantity: 100 },
        { id: 'sl-4', product: 'Premium Chaeum 4', quantity: 30 },
        { id: 'sl-5', product: 'Starfill Deep', quantity: 20 },
      ],
    },
    {
      id: 'shp-3',
      label: 'Shipment 3',
      status: 'Shipped',
      date: '2026-12-21',
      carrier: 'FedEx',
      tracking: '86033769941',
      boxes: 4,
      destination: '',
      items: [{ id: 'sl-6', product: 'Nabota 100U', quantity: 200 }],
    },
  ],
  includeNextShipment: true,
  nextShipmentDate: '2026-12-28',
  nextShipmentProducts: 'Nabota 200U · 30 units\nInhilo+ · 25 units',
  notes: 'Cold-chain thermal packaging (2–8°C) applied where required. We will notify you as soon as the remaining dispatch departs.',
};

export function createEmptyReport(): LogisticsReport {
  return {
    brand: 'OPERA BIO',
    company: '',
    updatedDate: new Date().toISOString().slice(0, 10),
    destination: '',
    orderItems: [{ id: makeId('ord'), product: '', ordered: 0 }],
    shipments: [
      {
        id: makeId('shp'),
        label: 'Shipment 1',
        status: 'Shipped',
        date: new Date().toISOString().slice(0, 10),
        carrier: 'FedEx',
        tracking: '',
        boxes: 1,
        destination: '',
        items: [{ id: makeId('sl'), product: '', quantity: 0 }],
      },
    ],
    includeNextShipment: true,
    nextShipmentDate: '',
    nextShipmentProducts: '',
    notes: '',
  };
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

export function computeSummary(report: LogisticsReport): ComputedSummary {
  const deliveredMap = new Map<string, number>();
  const shippedMap = new Map<string, number>();
  const preparingMap = new Map<string, number>();

  let totalBoxes = 0;

  for (const shipment of report.shipments) {
    totalBoxes += Math.max(0, Number(shipment.boxes) || 0);
    for (const item of shipment.items) {
      const key = normalizeName(item.product);
      if (!key) continue;
      const qty = Math.max(0, Number(item.quantity) || 0);
      if (shipment.status === 'Delivered') {
        deliveredMap.set(key, (deliveredMap.get(key) || 0) + qty);
      } else if (shipment.status === 'Shipped') {
        shippedMap.set(key, (shippedMap.get(key) || 0) + qty);
      } else {
        preparingMap.set(key, (preparingMap.get(key) || 0) + qty);
      }
    }
  }

  const rows: ComputedOrderRow[] = report.orderItems.map((item) => {
    const key = normalizeName(item.product);
    const ordered = Math.max(0, Number(item.ordered) || 0);
    const delivered = key ? deliveredMap.get(key) || 0 : 0;
    const shipped = key ? shippedMap.get(key) || 0 : 0;
    const preparing = key ? preparingMap.get(key) || 0 : 0;
    const dispatched = delivered + shipped;
    const pending = Math.max(0, ordered - dispatched);

    let statusLabel = 'Pending';
    let statusTone: ComputedOrderRow['statusTone'] = 'pending';

    if (ordered === 0 && dispatched === 0 && preparing === 0) {
      statusLabel = 'Pending';
      statusTone = 'pending';
    } else if (delivered > 0 && shipped > 0 && pending === 0) {
      statusLabel = `${delivered} delivered / ${shipped} shipped`;
      statusTone = 'mixed';
    } else if (delivered > 0 && shipped > 0 && pending > 0) {
      statusLabel = `${delivered} delivered / ${shipped} shipped / ${pending} pending`;
      statusTone = 'mixed';
    } else if (delivered > 0 && pending === 0) {
      statusLabel = 'Delivered';
      statusTone = 'delivered';
    } else if (shipped > 0 && pending === 0) {
      statusLabel = 'Shipped';
      statusTone = 'shipped';
    } else if (delivered > 0 && pending > 0) {
      statusLabel = `${delivered} delivered / ${pending} pending`;
      statusTone = 'mixed';
    } else if (shipped > 0 && pending > 0) {
      statusLabel = `${shipped} shipped / ${pending} pending`;
      statusTone = 'mixed';
    } else if (preparing > 0) {
      statusLabel = 'Preparing';
      statusTone = 'preparing';
    } else {
      statusLabel = 'Pending';
      statusTone = 'pending';
    }

    return {
      id: item.id,
      product: item.product,
      ordered,
      delivered,
      shipped,
      preparing,
      dispatched,
      pending,
      statusLabel,
      statusTone,
    };
  });

  const totalOrdered = rows.reduce((s, r) => s + r.ordered, 0);
  const totalDelivered = rows.reduce((s, r) => s + r.delivered, 0);
  const totalShipped = rows.reduce((s, r) => s + r.shipped, 0);
  const totalPreparing = rows.reduce((s, r) => s + r.preparing, 0);
  const totalDispatched = rows.reduce((s, r) => s + r.dispatched, 0);
  const totalPending = rows.reduce((s, r) => s + r.pending, 0);
  const completionPct =
    totalOrdered > 0 ? Math.min(100, (totalDispatched / totalOrdered) * 100) : 0;

  return {
    rows,
    totalOrdered,
    totalDelivered,
    totalShipped,
    totalPreparing,
    totalDispatched,
    totalPending,
    totalBoxes,
    completionPct,
  };
}

export function shipmentBatchTotal(batch: ShipmentBatch): number {
  return batch.items.reduce((sum, item) => sum + Math.max(0, Number(item.quantity) || 0), 0);
}

export function formatLongDate(date: string): string {
  if (!date) return 'To be confirmed';
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return 'To be confirmed';
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(date: string): string {
  if (!date) return '';
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getTrackingUrl(carrier: string, tracking: string): string | null {
  const code = tracking.trim();
  if (!code) return null;
  const c = carrier.trim().toLowerCase();
  const encoded = encodeURIComponent(code);
  if (c.includes('fedex')) {
    return `https://www.fedex.com/fedextrack/?trknbr=${encoded}`;
  }
  if (c.includes('dhl')) {
    return `https://www.dhl.com/en/express/tracking.html?AWB=${encoded}`;
  }
  if (c.includes('ups')) {
    return `https://www.ups.com/track?tracknum=${encoded}`;
  }
  if (c.includes('ems')) {
    return `https://service.epost.go.kr/trace.RetrieveEmsRigiTraceList.comm?POST_CODE=${encoded}`;
  }
  return `https://www.17track.net/en/track#nums=${encoded}`;
}

export function buildWhatsAppSummaryText(
  report: LogisticsReport,
  summary: ComputedSummary
): string {
  const lines: string[] = [];
  lines.push(`*${report.brand || 'OPERA BIO'} — Order & Shipment Status*`);
  if (report.company) lines.push(`Company: ${report.company}`);
  lines.push(`Updated: ${formatLongDate(report.updatedDate)}`);
  if (report.destination) lines.push(`Where to: ${report.destination}`);
  lines.push(
    `Total Ordered: ${summary.totalOrdered} | Dispatched: ${summary.totalDispatched} (${summary.completionPct.toFixed(2)}%) | Pending: ${summary.totalPending}`
  );
  if (summary.totalBoxes > 0) {
    lines.push(`Total Boxes: ${summary.totalBoxes}`);
  }
  lines.push('');

  for (const s of report.shipments) {
    const datePart = s.date ? ` (${formatShortDate(s.date)})` : '';
    lines.push(`*${s.label || 'Shipment'}${datePart} — ${s.status}*`);
    if (s.carrier || s.tracking) {
      lines.push(`VIA: ${s.carrier || 'Carrier'}${s.tracking ? ` | Tracking: ${s.tracking}` : ''}`);
    }
    if (s.boxes > 0) {
      lines.push(`Boxes: ${s.boxes}`);
    }
    if (s.destination) {
      lines.push(`Destination: ${s.destination}`);
    }
    for (const item of s.items) {
      if (item.product.trim() || item.quantity > 0) {
        lines.push(`• ${item.product || 'Product'}: ${item.quantity}`);
      }
    }
    lines.push('');
  }

  if (report.includeNextShipment && (report.nextShipmentDate || report.nextShipmentProducts.trim())) {
    lines.push(`*Next Shipment*`);
    if (report.nextShipmentDate) {
      lines.push(`Expected Date: ${formatLongDate(report.nextShipmentDate)}`);
    }
    if (report.nextShipmentProducts.trim()) {
      lines.push(`Products:\n${report.nextShipmentProducts.trim()}`);
    }
    lines.push('');
  }

  if (report.notes.trim()) {
    lines.push(report.notes.trim());
  }

  return lines.join('\n').trim();
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export const PRINT_REPORT_CSS = `
.opera-report-sheet {
  background: #ffffff;
  color: #062a44;
  font-family: 'Plus Jakarta Sans', 'Pretendard', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
  border-radius: 16px;
  overflow: hidden;
  width: 100%;
  box-sizing: border-box;
  text-align: left;
  border: 1px solid #dce8f2;
}
.opera-report-sheet * {
  box-sizing: border-box;
}
.or-header {
  background: linear-gradient(135deg, #041d31 0%, #062a44 58%, #0c3e63 100%);
  color: #ffffff;
  padding: 28px 32px 24px;
  position: relative;
}
.or-brand-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}
.or-brand-name {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #ffffff;
}
.or-brand-sub {
  font-size: 9px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #90cdf4;
  margin-top: 3px;
}
.or-badge-updated {
  font-size: 11px;
  font-weight: 600;
  color: #bee3f8;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(190, 227, 248, 0.28);
  padding: 6px 12px;
  border-radius: 999px;
  white-space: nowrap;
}
.or-title {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0 0 6px;
  color: #ffffff;
}
.or-meta-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 12px;
  color: #c5dcf0;
  margin-top: 10px;
}
.or-meta-strip strong {
  color: #ffffff;
  font-weight: 600;
}
.or-body {
  padding: 26px 32px 28px;
}
.or-section-title {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #4a6c8a;
  margin: 0 0 12px;
}
.or-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
  margin-bottom: 22px;
}
.or-table th {
  text-align: left;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #4a6c8a;
  padding: 10px 10px;
  border-bottom: 1.5px solid #dce8f2;
  background: #f4f8fc;
}
.or-table th.num,
.or-table td.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.or-table td {
  padding: 10px 10px;
  border-bottom: 1px solid #edf3f8;
  color: #062a44;
  vertical-align: middle;
}
.or-table tfoot td {
  font-weight: 700;
  background: #f4f8fc;
  border-top: 1.5px solid #cddfee;
  border-bottom: 0;
  color: #041d31;
}
.or-status-delivered { color: #15803d; font-weight: 600; }
.or-status-shipped { color: #1c6ba0; font-weight: 600; }
.or-status-pending { color: #b45309; font-weight: 600; }
.or-status-preparing { color: #4a6c8a; font-weight: 600; }
.or-status-mixed { color: #062a44; font-weight: 600; }

.or-kpi-card {
  background: #f8fbfe;
  border: 1px solid #dce8f2;
  border-radius: 12px;
  padding: 18px 20px;
  margin-bottom: 24px;
}
.or-kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 14px;
}
.or-kpi-label {
  font-size: 11px;
  color: #4a6c8a;
  margin-bottom: 4px;
}
.or-kpi-val {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.or-kpi-val.ordered { color: #041d31; }
.or-kpi-val.dispatched { color: #15803d; }
.or-kpi-val.pending { color: #b45309; }

.or-progress-track {
  width: 100%;
  height: 8px;
  background: #e6eff7;
  border-radius: 999px;
  overflow: hidden;
  display: flex;
  margin-bottom: 10px;
}
.or-progress-delivered { background: #16a34a; height: 100%; }
.or-progress-shipped { background: #1c6ba0; height: 100%; }
.or-progress-pending { background: #f59e0b; height: 100%; }

.or-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  font-size: 11.5px;
  color: #4a6c8a;
  margin-bottom: 10px;
}
.or-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.or-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  display: inline-block;
}
.or-completion-line {
  font-size: 13px;
  font-weight: 700;
  color: #062a44;
}

.or-shipments-wrap {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 22px;
}
.or-shipment-card {
  border: 1px solid #dce8f2;
  border-radius: 12px;
  padding: 16px 18px;
  background: #ffffff;
}
.or-shipment-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.or-shipment-title {
  font-size: 14px;
  font-weight: 700;
  color: #041d31;
}
.or-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
}
.or-pill.delivered { background: #dcfce7; color: #166534; }
.or-pill.shipped { background: #e0f2fe; color: #075985; }
.or-pill.preparing { background: #fef3c7; color: #92400e; }

.or-shipment-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 11.5px;
  color: #4a6c8a;
  margin-bottom: 10px;
}
.or-shipment-meta strong {
  color: #062a44;
}
.or-mini-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.or-mini-table th {
  text-align: left;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #4a6c8a;
  padding: 6px 8px;
  border-bottom: 1px solid #e6eff7;
}
.or-mini-table th:last-child,
.or-mini-table td:last-child {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.or-mini-table td {
  padding: 7px 8px;
  border-bottom: 1px solid #f1f5f9;
  color: #062a44;
}
.or-mini-table tfoot td {
  font-weight: 700;
  border-bottom: 0;
  padding-top: 8px;
  color: #041d31;
}
.or-tracking-bar {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #edf3f8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
}
.or-tracking-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-weight: 600;
  color: #062a44;
}
.or-track-link {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: #062a44;
  border: 1px solid #cddfee;
  background: #f4f8fc;
  padding: 5px 12px;
  border-radius: 999px;
  text-decoration: none;
}

.or-next-card {
  background: #f3f7fb;
  border: 1px solid #cddfee;
  border-left: 4px solid #1c6ba0;
  border-radius: 10px;
  padding: 16px 18px;
  margin-bottom: 18px;
}
.or-next-title {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #1c6ba0;
  margin: 0 0 10px;
}
.or-next-grid {
  display: grid;
  grid-template-columns: 1fr 1.8fr;
  gap: 16px;
  font-size: 12.5px;
}
.or-next-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #4a6c8a;
  margin-bottom: 4px;
}
.or-next-val {
  font-weight: 600;
  color: #062a44;
  white-space: pre-wrap;
  line-height: 1.5;
}
.or-note {
  font-size: 11.5px;
  line-height: 1.6;
  color: #4a6c8a;
  white-space: pre-wrap;
  margin-top: 8px;
}
.or-footer {
  border-top: 1px solid #e6eff7;
  background: #f8fbfe;
  padding: 14px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-size: 10.5px;
  color: #4a6c8a;
}
@media print {
  body { margin: 0; background: #ffffff; }
  .opera-report-sheet { border: 0; border-radius: 0; }
  .html-toolbar { display: none !important; }
}
`;

export function buildEditableHtmlDocument(sheetHtml: string, company: string): string {
  const safeTitle = company ? `${company} — Order & Shipment Status` : 'OPERA BIO — Shipment Update';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    ${PRINT_REPORT_CSS}
    body {
      background: #eef4fa;
      margin: 24px auto;
      max-width: 760px;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
    }
    .html-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;
      padding: 12px 16px;
      background: #062a44;
      color: #ffffff;
      border-radius: 12px;
      font-size: 13px;
    }
    .html-toolbar-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .html-toolbar button {
      padding: 8px 14px;
      border: 1px solid rgba(255,255,255,0.22);
      border-radius: 8px;
      background: rgba(255,255,255,0.12);
      color: #ffffff;
      font-weight: 600;
      font-size: 12px;
      cursor: pointer;
    }
    .html-toolbar button:hover {
      background: #1c6ba0;
    }
    [contenteditable]:focus {
      outline: 2px solid #63b3ed;
      outline-offset: 2px;
    }
  </style>
</head>
<body>
  <div class="html-toolbar">
    <span><strong>OPERA BIO Logistics</strong> · Click any text below to edit directly.</span>
    <div class="html-toolbar-actions">
      <button type="button" onclick="window.print()">Print / Save PDF</button>
      <button type="button" onclick="saveTemplate()">Save Edited HTML</button>
    </div>
  </div>
  <main contenteditable="true">${sheetHtml}</main>
  <script>
    function saveTemplate() {
      var blob = new Blob(['<!DOCTYPE html>\\n' + document.documentElement.outerHTML], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'operabio-shipment-update.html';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
    }
  </script>
</body>
</html>`;
}
