import { DocumentProfile } from '../context/RoleContext';
import {
  InvoiceLineInput,
  calculateInvoiceTotals,
} from '../engines/businessFinance';
import { Language, formatMoney } from '../i18n/translations';
import { escapeHtml } from './documentTemplates';

export type InvoiceDocKind = 'facture' | 'devis';

export interface InvoiceFormData {
  kind: InvoiceDocKind;
  invoiceNumber: string;
  issueDate: string;
  clientName: string;
  clientIce: string;
  clientAddress: string;
  profile: DocumentProfile;
  items: InvoiceLineInput[];
  tvaRatePercent: number;
  cashPaymentTimbre: boolean;
}

/**
 * Generates an A4 print/PDF-ready Moroccan Facture or Devis HTML document
 * in French or Arabic (RTL) with ICE, RC, TVA, and optional Droit de timbre.
 */
export function generateInvoiceHtml(
  data: InvoiceFormData,
  lang: Language
): string {
  const isAr = lang === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';
  const p = data.profile;
  const totals = calculateInvoiceTotals({
    items: data.items,
    tvaRatePercent: data.tvaRatePercent,
    cashPaymentTimbre: data.cashPaymentTimbre,
  });

  const title =
    data.kind === 'facture'
      ? isAr
        ? `فاتورة رقم ${data.invoiceNumber}`
        : `FACTURE N° ${data.invoiceNumber}`
      : isAr
        ? `عرض أسعار (Devis) رقم ${data.invoiceNumber}`
        : `DEVIS N° ${data.invoiceNumber}`;

  const rowsHtml = data.items
    .map((item) => {
      const lineTotal =
        Math.max(0, item.quantity) * Math.max(0, item.unitPriceHt);
      return `<tr>
        <td>${escapeHtml(item.description || '—')}</td>
        <td class="num">${escapeHtml(String(item.quantity))}</td>
        <td class="num">${escapeHtml(formatMoney(item.unitPriceHt, lang))}</td>
        <td class="num">${escapeHtml(formatMoney(lineTotal, lang))}</td>
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4; margin: 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: ${
        isAr
          ? "'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif"
          : "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
      };
      color: #0F172A;
      margin: 0;
      padding: 20px;
      font-size: 13px;
      line-height: 1.5;
    }
    .header {
      display: flex;
      justify-content: space-between;
      border-bottom: 3px solid #0F766E;
      padding-bottom: 12px;
      margin-bottom: 18px;
      gap: 16px;
    }
    h1 { margin: 0 0 4px 0; font-size: 18px; color: #0F766E; }
    .meta { font-size: 11px; color: #475569; }
    .title-box {
      text-align: center;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 10px;
      font-size: 18px;
      font-weight: 800;
      margin-bottom: 16px;
    }
    .client-box {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 10px 14px;
      margin-bottom: 16px;
      font-size: 12.5px;
    }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    th {
      background: #0F766E;
      color: #FFFFFF;
      text-align: ${isAr ? 'right' : 'left'};
      padding: 9px 10px;
      font-size: 12px;
    }
    td { border-bottom: 1px solid #E2E8F0; padding: 8px 10px; }
    .num {
      text-align: ${isAr ? 'left' : 'right'};
      direction: ltr;
      unicode-bidi: isolate;
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }
    .totals {
      width: 56%;
      margin-inline-start: auto;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 10px 14px;
      background: #F8FAFC;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 4px 0;
    }
    .grand {
      border-top: 2px solid #0F766E;
      margin-top: 6px;
      padding-top: 8px;
      font-size: 16px;
      font-weight: 800;
      color: #0F766E;
    }
    .footer {
      margin-top: 28px;
      font-size: 11px;
      color: #64748B;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>${escapeHtml(p.companyName)}</h1>
      <div class="meta">
        ${escapeHtml(p.companyAddress)} — ${escapeHtml(p.companyCity)}<br/>
        ICE: ${escapeHtml(p.companyIce)} | RC: ${escapeHtml(p.companyRc)} | CNSS: ${escapeHtml(p.companyCnss)}
      </div>
    </div>
    <div class="meta">
      <strong>Date:</strong> ${escapeHtml(data.issueDate)}
    </div>
  </div>

  <div class="title-box">${escapeHtml(title)}</div>

  <div class="client-box">
    <strong>${isAr ? 'العميل' : 'Client'}:</strong> ${escapeHtml(data.clientName)}<br/>
    <strong>ICE:</strong> ${escapeHtml(data.clientIce || '—')} | <strong>${isAr ? 'العنوان' : 'Adresse'}:</strong> ${escapeHtml(data.clientAddress || '—')}
  </div>

  <table>
    <thead>
      <tr>
        <th>${isAr ? 'البيان' : 'Désignation'}</th>
        <th class="num">${isAr ? 'الكمية' : 'Qté'}</th>
        <th class="num">${isAr ? 'ثمن الوحدة HT' : 'P.U. HT'}</th>
        <th class="num">${isAr ? 'المجموع HT' : 'Total HT'}</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="totals">
    <div class="total-row">
      <span>${isAr ? 'المجموع بدون ضريبة HT' : 'Total HT'}</span>
      <span class="num">${escapeHtml(formatMoney(totals.subtotalHt, lang))}</span>
    </div>
    <div class="total-row">
      <span>TVA (${escapeHtml(String(data.tvaRatePercent))}%)</span>
      <span class="num">${escapeHtml(formatMoney(totals.tvaAmount, lang))}</span>
    </div>
    ${
      totals.timbreAmount > 0
        ? `<div class="total-row"><span>${isAr ? 'واجب التنبر (0.25%)' : 'Droit de timbre (0,25%)'}</span><span class="num">${escapeHtml(formatMoney(totals.timbreAmount, lang))}</span></div>`
        : ''
    }
    <div class="total-row grand">
      <span>${isAr ? 'المجموع شامل الضريبة TTC' : 'Net à payer TTC'}</span>
      <span class="num">${escapeHtml(formatMoney(totals.totalTtc, lang))}</span>
    </div>
  </div>

  <div class="footer">
    ${escapeHtml(p.companyName)} · ${escapeHtml(p.bankName)} · RIB: ${escapeHtml(p.rib)}
  </div>
</body>
</html>`;
}
