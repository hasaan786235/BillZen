import { Invoice, BusinessProfile, AppSettings } from '../types/models';
import { formatCurrency, formatDate } from '../utils/formatters';

/**
 * Safely escape HTML special characters
 */
function escapeHtml(text?: string | null): string {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Returns status badge styling
 */
function getStatusBadgeConfig(status: string) {
  switch (status?.toLowerCase()) {
    case 'paid':
      return {
        bg: '#D1FAE5',
        text: '#065F46',
        border: '#A7F3D0',
        label: 'PAID',
      };
    case 'pending':
      return {
        bg: '#FEF3C7',
        text: '#92400E',
        border: '#FDE68A',
        label: 'PENDING',
      };
    case 'cancelled':
      return {
        bg: '#FEE2E2',
        text: '#991B1B',
        border: '#FECACA',
        label: 'CANCELLED',
      };
    case 'draft':
    default:
      return {
        bg: '#F1F5F9',
        text: '#334155',
        border: '#E2E8F0',
        label: 'DRAFT',
      };
  }
}

export interface InvoiceTemplateOptions {
  invoice: Invoice;
  businessProfile?: BusinessProfile | null;
  settings?: AppSettings | null;
}

/**
 * Generate a standalone, print-ready, professional A4 HTML invoice document.
 * 100% offline, zero external font/image dependencies.
 */
export function generateInvoiceHtml({
  invoice,
  businessProfile,
  settings,
}: InvoiceTemplateOptions): string {
  const currencySymbol =
    settings?.currencySymbol || businessProfile?.currencySymbol || '$';
  const statusConfig = getStatusBadgeConfig(invoice.status);

  const businessName = businessProfile?.name?.trim() || 'My Business';
  const businessPhone = businessProfile?.phone?.trim();
  const businessEmail = businessProfile?.email?.trim();
  const businessAddress = businessProfile?.address?.trim();
  const businessTaxNumber = businessProfile?.taxNumber?.trim();
  const businessLogo = businessProfile?.logoUri;
  const businessInitials = businessName
    ? businessName.trim().substring(0, 2).toUpperCase()
    : 'BZ';

  const customerName = invoice.customerName?.trim() || 'Valued Customer';
  const customerPhone = invoice.customerPhone?.trim();
  const customerEmail = invoice.customerEmail?.trim();
  const customerAddress = invoice.customerAddress?.trim();
  const customerTax = (invoice as any).customerTaxNumber?.trim();

  const items = Array.isArray(invoice.items) ? invoice.items : [];

  // Line items HTML rows
  const itemRowsHtml = items
    .map((item, index) => {
      const itemName = escapeHtml(item.name || item.description || `Item #${index + 1}`);
      const qty = item.quantity ?? 1;
      const unitPrice = formatCurrency(item.unitPrice, currencySymbol);
      const lineTotal = formatCurrency(
        item.subtotal ?? (item.quantity * item.unitPrice),
        currencySymbol
      );

      return `
        <tr class="item-row">
          <td class="col-num">${index + 1}</td>
          <td class="col-desc">
            <div class="item-name">${itemName}</div>
          </td>
          <td class="col-qty">${qty}</td>
          <td class="col-price">${unitPrice}</td>
          <td class="col-total">${lineTotal}</td>
        </tr>
      `;
    })
    .join('');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice - ${escapeHtml(invoice.invoiceNumber)}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 14mm 14mm 14mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0F172A;
      background-color: #FFFFFF;
      font-size: 13px;
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
    }
    .invoice-container {
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
      padding: 10px;
      background-color: #FFFFFF;
    }

    /* HEADER */
    .header-table {
      width: 100%;
      margin-bottom: 24px;
      border-collapse: collapse;
    }
    .header-table td {
      vertical-align: top;
    }
    .business-info-col {
      width: 58%;
    }
    .invoice-meta-col {
      width: 42%;
      text-align: right;
    }

    .business-brand-table {
      border-collapse: collapse;
    }
    .business-logo-td {
      vertical-align: top;
      width: 58px;
      padding-right: 12px;
    }
    .business-details-td {
      vertical-align: top;
    }
    .business-logo-img {
      width: 52px;
      height: 52px;
      object-fit: contain;
      border-radius: 8px;
      border: 1px solid #E2E8F0;
      background-color: #FFFFFF;
      display: block;
    }
    .business-initials-badge {
      width: 50px;
      height: 50px;
      border-radius: 8px;
      background-color: #EFF6FF;
      border: 1.5px solid #BFDBFE;
      color: #2563EB;
      font-size: 19px;
      font-weight: 800;
      text-align: center;
      line-height: 48px;
      display: block;
    }

    .business-name {
      font-size: 22px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: -0.5px;
      margin-bottom: 4px;
    }
    .business-detail {
      font-size: 12px;
      color: #475569;
      margin-bottom: 2px;
      line-height: 1.4;
    }
    .business-tax {
      font-size: 11px;
      color: #2563EB;
      font-weight: 600;
      margin-top: 4px;
    }

    .invoice-title {
      font-size: 24px;
      font-weight: 800;
      color: #2563EB;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .invoice-number {
      font-size: 15px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 6px;
    }
    .meta-line {
      font-size: 12px;
      color: #475569;
      margin-bottom: 2px;
    }
    .meta-line strong {
      color: #0F172A;
    }

    .status-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.6px;
      text-transform: uppercase;
      background-color: ${statusConfig.bg};
      color: ${statusConfig.text};
      border: 1px solid ${statusConfig.border};
      margin-top: 6px;
    }

    .divider {
      height: 1px;
      background-color: #E2E8F0;
      margin: 16px 0;
    }

    /* BILL TO CARD */
    .bill-to-section {
      background-color: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 14px 16px;
      margin-bottom: 22px;
    }
    .section-label {
      font-size: 10px;
      font-weight: 800;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 6px;
    }
    .customer-name {
      font-size: 16px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 2px;
    }
    .customer-detail {
      font-size: 12px;
      color: #475569;
      margin-bottom: 2px;
    }

    /* ITEMS TABLE */
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
      page-break-inside: auto;
    }
    .items-table thead {
      display: table-header-group;
    }
    .items-table th {
      background-color: #0F172A;
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 10px 12px;
      border: none;
    }
    .items-table th:first-child {
      border-top-left-radius: 6px;
      border-bottom-left-radius: 6px;
      width: 36px;
      text-align: center;
    }
    .items-table th:last-child {
      border-top-right-radius: 6px;
      border-bottom-right-radius: 6px;
      text-align: right;
    }
    .items-table th.col-desc {
      text-align: left;
    }
    .items-table th.col-qty {
      text-align: center;
      width: 60px;
    }
    .items-table th.col-price {
      text-align: right;
      width: 110px;
    }
    .items-table th.col-total {
      text-align: right;
      width: 120px;
    }

    .item-row {
      page-break-inside: avoid;
      page-break-after: auto;
      border-bottom: 1px solid #E2E8F0;
    }
    .item-row:nth-child(even) {
      background-color: #F8FAFC;
    }
    .item-row td {
      padding: 10px 12px;
      vertical-align: top;
      font-size: 12.5px;
    }
    .col-num {
      text-align: center;
      color: #64748B;
      font-weight: 600;
    }
    .col-desc {
      text-align: left;
    }
    .item-name {
      font-weight: 600;
      color: #0F172A;
      word-break: break-word;
    }
    .col-qty {
      text-align: center;
      color: #334155;
      font-weight: 600;
    }
    .col-price {
      text-align: right;
      color: #475569;
    }
    .col-total {
      text-align: right;
      font-weight: 700;
      color: #0F172A;
    }

    /* TOTALS SECTION */
    .totals-wrapper {
      width: 100%;
      display: table;
      page-break-inside: avoid;
      margin-bottom: 24px;
    }
    .notes-col {
      display: table-cell;
      width: 52%;
      vertical-align: top;
      padding-right: 20px;
    }
    .totals-col {
      display: table-cell;
      width: 48%;
      vertical-align: top;
    }

    .notes-box {
      background-color: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 12px 14px;
    }
    .notes-title {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: #64748B;
      margin-bottom: 4px;
    }
    .notes-content {
      font-size: 11.5px;
      color: #475569;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .totals-table {
      width: 100%;
      border-collapse: collapse;
    }
    .totals-table td {
      padding: 6px 10px;
      font-size: 12.5px;
    }
    .total-label {
      color: #475569;
      text-align: left;
    }
    .total-value {
      text-align: right;
      font-weight: 600;
      color: #0F172A;
    }
    .discount-val {
      color: #EF4444;
    }
    .grand-total-row td {
      border-top: 2px solid #0F172A;
      padding-top: 10px;
      padding-bottom: 10px;
    }
    .grand-total-label {
      font-size: 15px;
      font-weight: 800;
      color: #0F172A;
    }
    .grand-total-value {
      font-size: 18px;
      font-weight: 800;
      color: #2563EB;
      text-align: right;
    }

    /* FOOTER & WATERMARK */
    .invoice-footer {
      page-break-inside: avoid;
      margin-top: 30px;
      padding-top: 16px;
      border-top: 1px solid #E2E8F0;
      text-align: center;
    }
    .thank-you-text {
      font-size: 13px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 6px;
    }
    .footer-layout-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6px;
    }
    .footer-brand-col {
      text-align: left;
      vertical-align: middle;
    }
    .billzen-brand-row {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .brand-logo-text {
      font-size: 11px;
      font-weight: 800;
      color: #2563EB;
      letter-spacing: -0.2px;
    }
    .brand-tagline {
      font-size: 10px;
      color: #64748B;
      font-weight: 500;
    }
    .footer-link-col {
      text-align: right;
      vertical-align: middle;
    }
    .powered-by-link {
      color: #2563EB;
      text-decoration: none;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.2px;
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <!-- HEADER -->
    <table class="header-table">
      <tr>
        <td class="business-info-col">
          <table class="business-brand-table">
            <tr>
              ${
                businessLogo
                  ? `<td class="business-logo-td">
                      <img src="${businessLogo}" class="business-logo-img" alt="${escapeHtml(businessName)}" />
                    </td>`
                  : `<td class="business-logo-td">
                      <div class="business-initials-badge">${escapeHtml(businessInitials)}</div>
                    </td>`
              }
              <td class="business-details-td">
                <div class="business-name">${escapeHtml(businessName)}</div>
                ${businessAddress ? `<div class="business-detail">${escapeHtml(businessAddress)}</div>` : ''}
                ${businessPhone ? `<div class="business-detail">Phone: ${escapeHtml(businessPhone)}</div>` : ''}
                ${businessEmail ? `<div class="business-detail">Email: ${escapeHtml(businessEmail)}</div>` : ''}
                ${businessTaxNumber ? `<div class="business-tax">Tax/GST: ${escapeHtml(businessTaxNumber)}</div>` : ''}
              </td>
            </tr>
          </table>
        </td>
        <td class="invoice-meta-col">
          <div class="invoice-title">INVOICE</div>
          <div class="invoice-number">${escapeHtml(invoice.invoiceNumber)}</div>
          <div class="meta-line">Date: <strong>${formatDate(invoice.issueDate)}</strong></div>
          ${invoice.dueDate ? `<div class="meta-line">Due Date: <strong>${formatDate(invoice.dueDate)}</strong></div>` : ''}
          <div><span class="status-badge">${statusConfig.label}</span></div>
        </td>
      </tr>
    </table>

    <!-- BILL TO -->
    <div class="bill-to-section">
      <div class="section-label">Billed To</div>
      <div class="customer-name">${escapeHtml(customerName)}</div>
      ${customerAddress ? `<div class="customer-detail">${escapeHtml(customerAddress)}</div>` : ''}
      ${customerPhone ? `<div class="customer-detail">Phone: ${escapeHtml(customerPhone)}</div>` : ''}
      ${customerEmail ? `<div class="customer-detail">Email: ${escapeHtml(customerEmail)}</div>` : ''}
      ${customerTax ? `<div class="customer-detail">Tax ID: ${escapeHtml(customerTax)}</div>` : ''}
    </div>

    <!-- ITEMS TABLE -->
    <table class="items-table">
      <thead>
        <tr>
          <th>#</th>
          <th class="col-desc">Item Description</th>
          <th class="col-qty">Qty</th>
          <th class="col-price">Unit Price</th>
          <th class="col-total">Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml}
      </tbody>
    </table>

    <!-- TOTALS & NOTES -->
    <div class="totals-wrapper">
      <div class="notes-col">
        ${
          invoice.notes || invoice.paymentTerms || businessProfile?.defaultNotes || businessProfile?.defaultPaymentTerms
            ? `
          <div class="notes-box">
            <div class="notes-title">Payment Terms & Notes</div>
            <div class="notes-content">${escapeHtml(
              [
                invoice.paymentTerms || businessProfile?.defaultPaymentTerms,
                invoice.notes || businessProfile?.defaultNotes,
              ]
                .filter(Boolean)
                .join('\n')
            )}</div>
          </div>
          `
            : '<div></div>'
        }
      </div>

      <div class="totals-col">
        <table class="totals-table">
          <tr>
            <td class="total-label">Subtotal</td>
            <td class="total-value">${formatCurrency(invoice.subtotal, currencySymbol)}</td>
          </tr>

          ${
            (invoice.discountAmount ?? 0) > 0
              ? `
          <tr>
            <td class="total-label">Discount (${invoice.discount}%)</td>
            <td class="total-value discount-val">-${formatCurrency(invoice.discountAmount, currencySymbol)}</td>
          </tr>
          `
              : ''
          }

          ${
            (invoice.taxAmount ?? 0) > 0
              ? `
          <tr>
            <td class="total-label">Tax (${invoice.taxRate}%)</td>
            <td class="total-value">+${formatCurrency(invoice.taxAmount, currencySymbol)}</td>
          </tr>
          `
              : ''
          }

          <tr class="grand-total-row">
            <td class="grand-total-label">Grand Total</td>
            <td class="grand-total-value">${formatCurrency(invoice.total, currencySymbol)}</td>
          </tr>
        </table>
      </div>
    </div>

    <!-- FOOTER -->
    <div class="invoice-footer">
      <div class="thank-you-text">Thank you for your business!</div>
      <table class="footer-layout-table">
        <tr>
          <td class="footer-brand-col">
            <div class="billzen-brand-row">
              <!-- BillZen Official SVG Logo -->
              <svg width="15" height="15" viewBox="0 0 64 64" fill="none" style="vertical-align: middle;">
                <defs>
                  <linearGradient id="bzGradInv" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#2563EB" />
                    <stop offset="100%" stop-color="#1E3A8A" />
                  </linearGradient>
                </defs>
                <rect x="6" y="4" width="52" height="56" rx="14" fill="url(#bzGradInv)" />
                <path d="M20 16V48" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" />
                <path d="M20 18.5H35.5C40.1944 18.5 44 22.3056 44 27C44 31.6944 40.1944 35.5 35.5 35.5H20" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M20 35.5H38.5C43.7467 35.5 48 39.7533 48 45C48 47.5 46.5 49 43.5 49H20" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M28 27H35" stroke="#93C5FD" stroke-width="3" stroke-linecap="round" />
                <path d="M28 42.5H38" stroke="#93C5FD" stroke-width="3" stroke-linecap="round" />
                <circle cx="48" cy="16" r="4.5" fill="#10B981" />
                <circle cx="48" cy="16" r="2" fill="#FFFFFF" />
              </svg>
              <span class="brand-logo-text">BillZen</span>
              <span class="brand-tagline">• Simple. Offline. Professional.</span>
            </div>
          </td>
          <td class="footer-link-col">
            <a href="https://goodlucktech.com" class="powered-by-link" target="_blank" rel="noopener noreferrer">goodlucktech.com</a>
          </td>
        </tr>
      </table>
    </div>
  </div>
</body>
</html>
  `;
}
