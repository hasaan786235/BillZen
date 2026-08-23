import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { generateInvoiceHtml, InvoiceTemplateOptions } from './invoiceHtmlTemplate';
import { generateStatementHtml, StatementTemplateOptions } from './statementHtmlTemplate';
import { Invoice, BusinessProfile, AppSettings } from '../types/models';

export interface PDFGenerationResult {
  uri: string;
  filename: string;
  numberOfPages?: number;
}

/**
 * BillZen Offline PDF Service
 * Handles offline A4 PDF generation, print preview, and system sharing for invoices and customer statements.
 */
export class PDFService {
  /**
   * Generates the complete HTML string for an invoice
   */
  generateHTML(options: InvoiceTemplateOptions): string {
    return generateInvoiceHtml(options);
  }

  /**
   * Generates the complete HTML string for a customer monthly account statement
   */
  generateStatementHTML(options: StatementTemplateOptions): string {
    return generateStatementHtml(options);
  }

  /**
   * Generates an A4 Invoice PDF file in offline device cache
   */
  async generateInvoicePDF(
    invoice: Invoice,
    businessProfile?: BusinessProfile | null,
    settings?: AppSettings | null
  ): Promise<PDFGenerationResult> {
    try {
      // 1. Sanitize invoice number for safe filename
      const sanitizedNumber = (invoice.invoiceNumber || 'INV')
        .replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `BillZen_${sanitizedNumber}.pdf`;

      // 2. Generate HTML template
      const html = generateInvoiceHtml({
        invoice,
        businessProfile,
        settings,
      });

      // 3. Print to PDF file (standard A4 dimensions: 595 x 842 pt)
      const { uri, numberOfPages } = await Print.printToFileAsync({
        html,
        width: 595,
        height: 842,
      });

      return {
        uri,
        filename,
        numberOfPages,
      };
    } catch (error) {
      console.error('[BillZen PDF] Failed to generate PDF:', error);
      throw new Error(
        error instanceof Error
          ? error.message
          : 'Failed to generate PDF. Please try again.'
      );
    }
  }

  /**
   * Generates an A4 Monthly Customer Statement PDF file in offline device cache
   * Filename pattern: BillZen_Statement_{CUSTOMER_ID}_{YYYY-MM}.pdf
   */
  async generateStatementPDF(
    options: StatementTemplateOptions
  ): Promise<PDFGenerationResult> {
    try {
      const sanitizedCustId = (options.customer.id || 'CUST')
        .replace(/[^a-zA-Z0-9_-]/g, '_');
      const paddedMonth = String(options.month).padStart(2, '0');
      const filename = `BillZen_Statement_${sanitizedCustId}_${options.year}-${paddedMonth}.pdf`;

      const html = generateStatementHtml(options);

      const { uri, numberOfPages } = await Print.printToFileAsync({
        html,
        width: 595,
        height: 842,
      });

      return {
        uri,
        filename,
        numberOfPages,
      };
    } catch (error) {
      console.error('[BillZen PDF] Failed to generate Statement PDF:', error);
      throw new Error(
        error instanceof Error
          ? error.message
          : 'Failed to generate Statement PDF. Please try again.'
      );
    }
  }

  /**
   * Opens the system print preview / spooler for an invoice
   */
  async printInvoice(
    invoice: Invoice,
    businessProfile?: BusinessProfile | null,
    settings?: AppSettings | null
  ): Promise<void> {
    try {
      const html = generateInvoiceHtml({
        invoice,
        businessProfile,
        settings,
      });

      await Print.printAsync({
        html,
      });
    } catch (error) {
      console.error('[BillZen PDF] Failed to open print preview:', error);
      throw new Error(
        error instanceof Error
          ? error.message
          : 'Could not open print preview.'
      );
    }
  }

  /**
   * Opens the system print preview / spooler for a customer monthly statement
   */
  async printStatement(options: StatementTemplateOptions): Promise<void> {
    try {
      const html = generateStatementHtml(options);
      await Print.printAsync({
        html,
      });
    } catch (error) {
      console.error('[BillZen PDF] Failed to open statement print preview:', error);
      throw new Error(
        error instanceof Error
          ? error.message
          : 'Could not open print preview.'
      );
    }
  }

  /**
   * Shares the generated PDF file via the system share sheet (WhatsApp, Gmail, Telegram, Drive, etc.)
   */
  async sharePDF(pdfUri: string, title?: string): Promise<boolean> {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        throw new Error('Sharing is not supported or available on this device.');
      }

      await Sharing.shareAsync(pdfUri, {
        mimeType: 'application/pdf',
        dialogTitle: `Share ${title || 'BillZen Document'}`.trim(),
        UTI: '.pdf',
      });

      return true;
    } catch (error) {
      console.error('[BillZen PDF] Failed to share PDF:', error);
      throw error;
    }
  }
}

export const pdfService = new PDFService();
export default pdfService;
export { generateInvoiceHtml, generateStatementHtml };
