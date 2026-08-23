import { Invoice, BusinessProfile, AppSettings, Customer } from '../types/models';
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

export interface StatementSummary {
  totalInvoices: number;
  totalBilled: number;
  totalPaid: number;
  totalOutstanding: number;
}

export interface StatementTemplateOptions {
  customer: Customer;
  invoices: Invoice[];
  summary: StatementSummary;
  year: number;
  month: number; // 1-12
  monthName: string; // e.g. "August 2026"
  startDateStr: string; // e.g. "01 Aug 2026"
  endDateStr: string; // e.g. "31 Aug 2026"
  businessProfile?: BusinessProfile | null;
  settings?: AppSettings | null;
}

/**
 * Generate a standalone, print-ready, professional A4 HTML customer account statement.
 * 100% offline, zero external font/image dependencies.
 */
export function generateStatementHtml({
  customer,
  invoices,
  summary,
  year,
  month,
  monthName,
  startDateStr,
  endDateStr,
  businessProfile,
  settings,
}: StatementTemplateOptions): string {
  const currencySymbol =
    settings?.currencySymbol || businessProfile?.currencySymbol || '$';

  const businessName = businessProfile?.name?.trim() || 'My Business';
  const businessPhone = businessProfile?.phone?.trim();
  const businessEmail = businessProfile?.email?.trim();
  const businessAddress = businessProfile?.address?.trim();
  const businessTaxNumber = businessProfile?.taxNumber?.trim();
  const businessLogo = businessProfile?.logoUri;
  const businessInitials = businessName
    ? businessName.trim().substring(0, 2).toUpperCase()
    : 'BZ';

  const customerName = customer?.name?.trim() || 'Valued Customer';
  const customerId = customer?.id || 'CUST';
  const customerPhone = customer?.phone?.trim();
  const customerEmail = customer?.email?.trim();
  const customerAddress = customer?.address?.trim();
  const customerTax = customer?.taxNumber?.trim();

  const sortedInvoices = [...invoices].sort((a, b) => {
    return new Date(b.issueDate || b.createdAt).getTime() - new Date(a.issueDate || a.createdAt).getTime();
  });

  // Table rows HTML
  const invoiceRowsHtml =
    sortedInvoices.length === 0
      ? `
        <tr>
          <td colspan="7" class="empty-table-cell">
            No transactions found for ${escapeHtml(monthName)}.
          </td>
        </tr>
      `
      : sortedInvoices
          .map((inv, index) => {
            const statusConfig = getStatusBadgeConfig(inv.status);
            const dateStr = formatDate(inv.issueDate);
            const dueDateStr = inv.dueDate ? formatDate(inv.dueDate) : '-';
            const totalStr = formatCurrency(inv.total, currencySymbol);
            
            const paidAmount =
              inv.status === 'paid'
                ? inv.total
                : typeof inv.amountPaid === 'number' && !isNaN(inv.amountPaid)
                ? inv.amountPaid
                : 0;
            const paidStr = formatCurrency(paidAmount, currencySymbol);

            const balanceDue =
              inv.status === 'paid'
                ? 0
                : typeof inv.balanceDue === 'number' && !isNaN(inv.balanceDue)
                ? inv.balanceDue
                : Math.max(0, inv.total - paidAmount);
            const balanceStr = formatCurrency(balanceDue, currencySymbol);

            return `
              <tr class="item-row">
                <td class="col-num">${index + 1}</td>
                <td class="col-date">${escapeHtml(dateStr)}</td>
                <td class="col-inv">
                  <span class="inv-badge">${escapeHtml(inv.invoiceNumber)}</span>
                </td>
                <td class="col-due">${escapeHtml(dueDateStr)}</td>
                <td class="col-status">
                  <span class="status-badge" style="background-color: ${statusConfig.bg}; color: ${statusConfig.text}; border-color: ${statusConfig.border};">
                    ${statusConfig.label}
                  </span>
                </td>
                <td class="col-amount">${totalStr}</td>
                <td class="col-balance ${balanceDue > 0 ? 'balance-due' : ''}">${balanceStr}</td>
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
  <title>Customer Statement - ${escapeHtml(customerName)} (${escapeHtml(monthName)})</title>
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
      font-size: 12px;
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
    }
    .statement-container {
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
      padding: 10px;
      background-color: #FFFFFF;
    }

    /* HEADER */
    .header-table {
      width: 100%;
      margin-bottom: 20px;
      border-collapse: collapse;
    }
    .header-table td {
      vertical-align: top;
    }
    .business-info-col {
      width: 58%;
    }
    .statement-meta-col {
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

    .statement-title {
      font-size: 20px;
      font-weight: 800;
      color: #2563EB;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .statement-period {
      font-size: 14px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 4px;
    }
    .meta-line {
      font-size: 11px;
      color: #475569;
      margin-bottom: 2px;
    }
    .meta-line strong {
      color: #0F172A;
    }

    .divider {
      height: 1px;
      background-color: #E2E8F0;
      margin: 16px 0;
    }

    /* CUSTOMER & SUMMARY STRIP */
    .info-strip-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
      background-color: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
    }
    .info-strip-table td {
      padding: 14px 16px;
      vertical-align: top;
    }
    .customer-info-box {
      width: 55%;
      border-right: 1px solid #E2E8F0;
    }
    .statement-summary-box {
      width: 45%;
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
      margin-bottom: 4px;
    }
    .customer-detail {
      font-size: 12px;
      color: #475569;
      line-height: 1.4;
      margin-bottom: 2px;
    }
    .customer-id-pill {
      display: inline-block;
      font-size: 10px;
      font-weight: 600;
      color: #2563EB;
      background-color: #EFF6FF;
      padding: 2px 6px;
      border-radius: 4px;
      margin-top: 4px;
    }

    /* MINI FINANCIAL STATS GRID */
    .mini-stats-table {
      width: 100%;
      border-collapse: collapse;
    }
    .mini-stats-table td {
      padding: 3px 0 !important;
      font-size: 12px;
    }
    .mini-stats-table .stat-lbl {
      color: #64748B;
      font-weight: 500;
    }
    .mini-stats-table .stat-val {
      text-align: right;
      font-weight: 700;
      color: #0F172A;
    }
    .mini-stats-table .stat-val-outstanding {
      color: #EF4444;
      font-size: 13px;
      font-weight: 800;
    }

    /* INVOICES TABLE */
    .table-container {
      width: 100%;
      margin-bottom: 24px;
    }
    .invoices-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .invoices-table th {
      background-color: #0F172A;
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      padding: 8px 10px;
    }
    .invoices-table th:first-child {
      border-top-left-radius: 6px;
    }
    .invoices-table th:last-child {
      border-top-right-radius: 6px;
      text-align: right;
    }
    .invoices-table td {
      padding: 9px 10px;
      font-size: 12px;
      border-bottom: 1px solid #F1F5F9;
      vertical-align: middle;
    }
    .item-row:nth-child(even) {
      background-color: #F8FAFC;
    }

    .col-num {
      width: 5%;
      color: #94A3B8;
      font-size: 11px;
    }
    .col-date {
      width: 15%;
      color: #334155;
      font-weight: 500;
    }
    .col-inv {
      width: 20%;
    }
    .inv-badge {
      font-family: monospace;
      font-weight: 700;
      color: #0F172A;
      font-size: 12px;
    }
    .col-due {
      width: 15%;
      color: #64748B;
      font-size: 11px;
    }
    .col-status {
      width: 15%;
      text-align: center;
    }
    .status-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 9999px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      border: 1px solid transparent;
    }
    .col-amount {
      width: 15%;
      text-align: right;
      font-weight: 700;
      color: #0F172A;
    }
    .col-balance {
      width: 15%;
      text-align: right;
      font-weight: 700;
      color: #059669;
    }
    .balance-due {
      color: #DC2626 !important;
    }
    .empty-table-cell {
      text-align: center;
      padding: 30px !important;
      color: #64748B;
      font-style: italic;
    }

    /* SUMMARY TOTALS CARD */
    .totals-wrapper {
      width: 100%;
      margin-bottom: 24px;
    }
    .totals-table {
      width: 100%;
      border-collapse: collapse;
    }
    .totals-box {
      width: 320px;
      margin-left: auto;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      overflow: hidden;
      background-color: #FFFFFF;
    }
    .totals-box-inner {
      width: 100%;
      border-collapse: collapse;
    }
    .totals-box-inner td {
      padding: 8px 14px;
      font-size: 12px;
    }
    .totals-row td {
      border-bottom: 1px solid #F1F5F9;
    }
    .totals-label {
      color: #475569;
      font-weight: 500;
    }
    .totals-value {
      text-align: right;
      font-weight: 700;
      color: #0F172A;
    }
    .grand-total-row {
      background-color: #EFF6FF;
      border-top: 1px solid #BFDBFE;
    }
    .grand-total-label {
      font-size: 13px;
      font-weight: 800;
      color: #1E3A8A;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .grand-total-value {
      font-size: 16px;
      font-weight: 800;
      color: #2563EB;
      text-align: right;
    }

    /* BRANDED FOOTER */
    .statement-footer {
      border-top: 1px solid #E2E8F0;
      padding-top: 14px;
      margin-top: 24px;
    }
    .footer-table {
      width: 100%;
      border-collapse: collapse;
    }
    .footer-table td {
      vertical-align: middle;
    }
    .brand-logo-cell {
      width: 36px;
    }
    .brand-text-cell {
      padding-left: 10px;
    }
    .brand-name {
      font-size: 13px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: -0.2px;
    }
    .brand-tagline {
      font-size: 10px;
      color: #64748B;
      font-weight: 500;
    }
    .footer-right {
      text-align: right;
      font-size: 10px;
      color: #94A3B8;
      line-height: 1.4;
    }
    .offline-tag {
      display: inline-block;
      background-color: #F1F5F9;
      color: #475569;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 9px;
      letter-spacing: 0.4px;
      text-transform: uppercase;
      margin-bottom: 2px;
    }
    .powered-by-link {
      color: #2563EB;
      text-decoration: none;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="statement-container">
    <!-- TOP HEADER -->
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
                ${businessTaxNumber ? `<div class="business-tax">Tax/VAT ID: ${escapeHtml(businessTaxNumber)}</div>` : ''}
              </td>
            </tr>
          </table>
        </td>
        <td class="statement-meta-col">
          <div class="statement-title">Account Statement</div>
          <div class="statement-period">${escapeHtml(monthName)}</div>
          <div class="meta-line">Period: <strong>${escapeHtml(startDateStr)} – ${escapeHtml(endDateStr)}</strong></div>
          <div class="meta-line">Generated: <strong>${escapeHtml(formatDate(new Date()))}</strong></div>
          <div class="meta-line">Currency: <strong>${escapeHtml(currencySymbol)}</strong></div>
        </td>
      </tr>
    </table>

    <!-- CUSTOMER & SUMMARY INFO STRIP -->
    <table class="info-strip-table">
      <tr>
        <td class="customer-info-box">
          <div class="section-label">Account Holder</div>
          <div class="customer-name">${escapeHtml(customerName)}</div>
          ${customerPhone ? `<div class="customer-detail">Phone: ${escapeHtml(customerPhone)}</div>` : ''}
          ${customerEmail ? `<div class="customer-detail">Email: ${escapeHtml(customerEmail)}</div>` : ''}
          ${customerAddress ? `<div class="customer-detail">Address: ${escapeHtml(customerAddress)}</div>` : ''}
          ${customerTax ? `<div class="customer-detail">Tax ID: ${escapeHtml(customerTax)}</div>` : ''}
          <div class="customer-id-pill">Customer ID: ${escapeHtml(customerId)}</div>
        </td>
        <td class="statement-summary-box">
          <div class="section-label">Monthly Activity Summary</div>
          <table class="mini-stats-table">
            <tr>
              <td class="stat-lbl">Invoices Issued:</td>
              <td class="stat-val">${summary.totalInvoices}</td>
            </tr>
            <tr>
              <td class="stat-lbl">Total Billed:</td>
              <td class="stat-val">${formatCurrency(summary.totalBilled, currencySymbol)}</td>
            </tr>
            <tr>
              <td class="stat-lbl">Total Paid:</td>
              <td class="stat-val" style="color: #059669;">${formatCurrency(summary.totalPaid, currencySymbol)}</td>
            </tr>
            <tr>
              <td class="stat-lbl">Total Outstanding:</td>
              <td class="stat-val stat-val-outstanding">${formatCurrency(summary.totalOutstanding, currencySymbol)}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- INVOICES TABLE -->
    <div class="table-container">
      <table class="invoices-table">
        <thead>
          <tr>
            <th class="col-num">#</th>
            <th class="col-date">Date</th>
            <th class="col-inv">Invoice #</th>
            <th class="col-due">Due Date</th>
            <th class="col-status">Status</th>
            <th class="col-amount">Billed</th>
            <th class="col-balance">Balance Due</th>
          </tr>
        </thead>
        <tbody>
          ${invoiceRowsHtml}
        </tbody>
      </table>
    </div>

    <!-- TOTALS BREAKDOWN -->
    <div class="totals-wrapper">
      <table class="totals-table">
        <tr>
          <td></td>
          <td style="width: 320px;">
            <div class="totals-box">
              <table class="totals-box-inner">
                <tr class="totals-row">
                  <td class="totals-label">Total Invoices</td>
                  <td class="totals-value">${summary.totalInvoices}</td>
                </tr>
                <tr class="totals-row">
                  <td class="totals-label">Total Billed Amount</td>
                  <td class="totals-value">${formatCurrency(summary.totalBilled, currencySymbol)}</td>
                </tr>
                <tr class="totals-row">
                  <td class="totals-label">Total Amount Paid</td>
                  <td class="totals-value" style="color: #059669;">${formatCurrency(summary.totalPaid, currencySymbol)}</td>
                </tr>
                <tr class="grand-total-row">
                  <td class="grand-total-label">Net Balance Due</td>
                  <td class="grand-total-value">${formatCurrency(summary.totalOutstanding, currencySymbol)}</td>
                </tr>
              </table>
            </div>
          </td>
        </tr>
      </table>
    </div>

    <!-- FOOTER WITH BILLZEN BRANDING -->
    <div class="statement-footer">
      <table class="footer-table">
        <tr>
          <td class="brand-logo-cell">
            <svg width="28" height="28" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="bzGradStmt" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#2563EB" />
                  <stop offset="100%" stop-color="#1E3A8A" />
                </linearGradient>
              </defs>
              <rect x="6" y="4" width="52" height="56" rx="14" fill="url(#bzGradStmt)" />
              <path d="M20 16V48" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" />
              <path d="M20 18.5H35.5C40.1944 18.5 44 22.3056 44 27C44 31.6944 40.1944 35.5 35.5 35.5H20" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M20 35.5H38.5C43.7467 35.5 48 39.7533 48 45C48 47.5 46.5 49 43.5 49H20" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M28 27H35" stroke="#93C5FD" stroke-width="3" stroke-linecap="round" />
              <path d="M28 42.5H38" stroke="#93C5FD" stroke-width="3" stroke-linecap="round" />
              <circle cx="48" cy="16" r="4.5" fill="#10B981" />
              <circle cx="48" cy="16" r="2" fill="#FFFFFF" />
            </svg>
          </td>
          <td class="brand-text-cell">
            <div class="brand-name">BillZen</div>
            <div class="brand-tagline">Simple. Offline. Professional.</div>
          </td>
          <td class="footer-right">
            <div><span class="offline-tag">100% Offline Generation</span></div>
            <div>Generated by BillZen Offline Accounting • <a href="https://goodlucktech.com" class="powered-by-link" target="_blank" rel="noopener noreferrer">goodlucktech.com</a></div>
          </td>
        </tr>
      </table>
    </div>
  </div>
</body>
</html>
  `;
}
