import PDFDocument from 'pdfkit';
import type { Response } from 'express';
import type { QuotationRecord, RfqRecord } from './store.js';

const QUOTE_STATUS_LABELS: Record<QuotationRecord['status'], string> = {
  draft: 'DRAFT',
  issued: 'ISSUED',
  accepted: 'ACCEPTED BY CUSTOMER',
  revised: 'REVISED',
  rejected: 'REJECTED BY CUSTOMER',
  revision_requested: 'CHANGES REQUESTED',
};

export function streamQuotationPdf(
  res: Response,
  quote: QuotationRecord,
  rfq?: RfqRecord | null
) {
  const safeFile = quote.quoteNumber.replace(/[^A-Za-z0-9_-]/g, '_');
  const doc = new PDFDocument({
    size: 'A4',
    margin: 48,
    info: {
      Title: `Quotation ${quote.quoteNumber} — Desai Engineering Works`,
      Author: 'Desai Engineering Works, Pune',
      Subject: `Commercial Quotation for ${quote.componentName}`,
    },
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFile}.pdf"`);
  doc.pipe(res);

  // Header band
  doc.rect(0, 0, doc.page.width, 128).fill('#060b16');
  doc.rect(0, 125, doc.page.width, 3).fill('#2563eb');

  doc
    .fillColor('#93c5fd')
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text('COMMERCIAL QUOTATION  ·  ISO 9001:2015 CERTIFIED', 48, 30);
  doc
    .fillColor('#ffffff')
    .font('Helvetica-Bold')
    .fontSize(22)
    .text('DESAI ENGINEERING WORKS', 48, 46);
  doc
    .fillColor('#cbd5e1')
    .font('Helvetica')
    .fontSize(9.5)
    .text(
      'S-Block, Plot No. 218, Near Gulave Vasti, MIDC Bhosari, Pune - 411026, Maharashtra, India',
      48,
      76
    );
  doc
    .fillColor('#94a3b8')
    .font('Helvetica')
    .fontSize(9)
    .text('GSTIN: 27AANPD2663H1ZO  ·  Phone: +91 9422028029  ·  Email: desaiengg1@gmail.com', 48, 92);

  // Quote badge top-right
  doc.roundedRect(398, 32, 149, 64, 4).fill('#0f1d38');
  doc
    .fillColor('#93c5fd')
    .font('Helvetica-Bold')
    .fontSize(7.5)
    .text('QUOTATION NO.', 412, 43);
  doc
    .fillColor('#ffffff')
    .font('Helvetica-Bold')
    .fontSize(11)
    .text(quote.quoteNumber, 412, 56, { width: 125 });
  doc
    .fillColor('#60a5fa')
    .font('Helvetica-Bold')
    .fontSize(7.5)
    .text(QUOTE_STATUS_LABELS[quote.status] || quote.status.toUpperCase(), 412, 76, {
      width: 125,
    });

  let y = 152;

  // Two-column metadata cards
  doc.rect(48, y, 242, 108).fill('#f8fafc');
  doc.rect(48, y, 242, 2).fill('#2563eb');
  doc.fillColor('#64748b').font('Helvetica-Bold').fontSize(7.5).text('PREPARED FOR', 60, y + 12);
  doc
    .fillColor('#0f172a')
    .font('Helvetica-Bold')
    .fontSize(10.5)
    .text(rfq?.company || 'Customer Organization', 60, y + 26, { width: 218 });
  doc
    .fillColor('#334155')
    .font('Helvetica')
    .fontSize(9)
    .text(rfq?.contactName ? `Attn: ${rfq.contactName}` : '', 60, y + 43, { width: 218 });
  doc
    .fillColor('#334155')
    .font('Helvetica')
    .fontSize(9)
    .text(`Email: ${quote.customerEmail}`, 60, y + 58, { width: 218 });
  doc
    .fillColor('#334155')
    .font('Helvetica')
    .fontSize(9)
    .text(rfq?.phone ? `Phone: ${rfq.phone}` : 'Phone: On file', 60, y + 73, { width: 218 });

  doc.rect(305, y, 242, 108).fill('#f8fafc');
  doc.rect(305, y, 242, 2).fill('#0f172a');
  doc.fillColor('#64748b').font('Helvetica-Bold').fontSize(7.5).text('QUOTATION SUMMARY', 317, y + 12);

  const metaRows: Array<[string, string]> = [
    ['Issue Date', new Date(quote.createdAt).toLocaleDateString('en-IN')],
    ['Valid Until', quote.validityDate || '15 days from issue'],
    ['RFQ Reference', rfq?.referenceCode || '—'],
    ['Req. Delivery', rfq?.deliveryDate || 'To be confirmed'],
  ];
  metaRows.forEach(([label, val], idx) => {
    const ry = y + 28 + idx * 17;
    doc.fillColor('#64748b').font('Helvetica').fontSize(8.5).text(label, 317, ry);
    doc
      .fillColor('#0f172a')
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text(val, 405, ry, { width: 130, align: 'right' });
  });

  y += 132;

  // Component & Pricing table
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(11).text('COMPONENT & PRICING DETAILS', 48, y);
  doc.rect(48, y + 16, 40, 2).fill('#2563eb');
  y += 28;

  // Table Header
  doc.rect(48, y, 499, 26).fill('#0f172a');
  doc.fillColor('#e2e8f0').font('Helvetica-Bold').fontSize(8);
  doc.text('DESCRIPTION', 60, y + 9, { width: 190 });
  doc.text('MATERIAL / PROCESS', 255, y + 9, { width: 135 });
  doc.text('QTY', 392, y + 9, { width: 55 });
  doc.text('QUOTED AMOUNT', 448, y + 9, { width: 90, align: 'right' });
  y += 26;

  // Table Row
  doc.rect(48, y, 499, 64).fill('#f8fafc');
  doc.rect(48, y + 64, 499, 1).fill('#cbd5e1');

  doc
    .fillColor('#0f172a')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text(quote.componentName, 60, y + 14, { width: 188 });
  if (rfq?.cadOriginalName) {
    doc
      .fillColor('#475569')
      .font('Helvetica')
      .fontSize(8)
      .text(`Drawing: ${rfq.cadOriginalName}`, 60, y + 32, { width: 188 });
  }

  doc
    .fillColor('#334155')
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text(rfq?.material || 'Per drawing', 255, y + 14, { width: 130 });
  doc
    .fillColor('#475569')
    .font('Helvetica')
    .fontSize(8)
    .text(rfq?.processType || 'CNC / VMC Machining', 255, y + 30, { width: 130 });

  doc
    .fillColor('#0f172a')
    .font('Helvetica-Bold')
    .fontSize(9)
    .text(rfq?.quantity || 'Per PO', 392, y + 14, { width: 52 });

  doc
    .fillColor('#1d4ed8')
    .font('Helvetica-Bold')
    .fontSize(10.5)
    .text(quote.amountInr || 'Confirmed on PO', 442, y + 14, { width: 96, align: 'right' });

  y += 84;

  // Highlighted total bar
  doc.rect(305, y, 242, 42).fill('#eff6ff');
  doc.rect(305, y, 3, 42).fill('#2563eb');
  doc
    .fillColor('#1e3a8a')
    .font('Helvetica-Bold')
    .fontSize(8)
    .text('TOTAL QUOTED VALUE (INDICATIVE / INR)', 320, y + 9);
  doc
    .fillColor('#0f172a')
    .font('Helvetica-Bold')
    .fontSize(13)
    .text(quote.amountInr || 'Confirmed on commercial sheet', 320, y + 21, { width: 215 });

  // Lead time panel
  doc.rect(48, y, 242, 42).fill('#f1f5f9');
  doc.fillColor('#64748b').font('Helvetica-Bold').fontSize(8).text('ESTIMATED LEAD TIME', 60, y + 9);
  doc
    .fillColor('#0f172a')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text(quote.leadTimeNote || 'Confirmed upon PO', 60, y + 22, { width: 218 });

  y += 66;

  // Remarks
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(10).text('REMARKS & TECHNICAL NOTES', 48, y);
  doc.rect(48, y + 14, 34, 1.5).fill('#2563eb');
  y += 24;
  doc
    .fillColor('#334155')
    .font('Helvetica')
    .fontSize(9)
    .lineGap(3)
    .text(
      quote.remarks ||
        'All dimensions, tolerances, material grades, and surface finish requirements shall be manufactured strictly per approved customer engineering drawing.',
      48,
      y,
      { width: 499 }
    );

  y += 58;

  if (quote.customerNote) {
    doc.rect(48, y, 499, 44).fill('#fffbeb');
    doc.rect(48, y, 3, 44).fill('#d97706');
    doc
      .fillColor('#92400e')
      .font('Helvetica-Bold')
      .fontSize(8)
      .text('CUSTOMER RESPONSE NOTE', 60, y + 9);
    doc
      .fillColor('#78350f')
      .font('Helvetica')
      .fontSize(8.5)
      .text(quote.customerNote, 60, y + 22, { width: 472 });
    y += 60;
  }

  // Standard terms
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(10).text('COMMERCIAL TERMS', 48, y);
  doc.rect(48, y + 14, 34, 1.5).fill('#2563eb');
  y += 24;

  const terms = [
    '1. Applicable GST, packing, forwarding, and freight charges are confirmed prior to Purchase Order acceptance.',
    '2. Manufacturing lead time commences from receipt of formal PO, final approved drawing, and any agreed advance.',
    '3. Inspection reports and material test certificates are furnished where specified on the Purchase Order.',
    '4. This quotation is subject to Pune jurisdiction and remains valid until the validity date stated above.',
  ];
  terms.forEach((term) => {
    doc.fillColor('#475569').font('Helvetica').fontSize(8.5).text(term, 48, y, { width: 499 });
    y += 16;
  });

  // Footer
  const fy = doc.page.height - 90;
  doc.rect(0, fy, doc.page.width, 90).fill('#060b16');
  doc.rect(0, fy, doc.page.width, 2).fill('#2563eb');
  doc
    .fillColor('#93c5fd')
    .font('Helvetica-Bold')
    .fontSize(8)
    .text('AUTHORIZED SIGNATORY — DESAI ENGINEERING WORKS', 48, fy + 18);
  doc
    .fillColor('#cbd5e1')
    .font('Helvetica')
    .fontSize(8.5)
    .text(
      'Computer-generated quotation issued through the Desai Engineering Works Portal.',
      48,
      fy + 33
    );
  doc
    .fillColor('#94a3b8')
    .font('Helvetica')
    .fontSize(8)
    .text(
      'MIDC Bhosari, Pune - 411026  ·  +91 9422028029  ·  desaiengg1@gmail.com  ·  GST: 27AANPD2663H1ZO',
      48,
      fy + 52
    );

  doc.end();
}
