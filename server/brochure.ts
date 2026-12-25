import PDFDocument from 'pdfkit';
import type { Response } from 'express';
import { readStore } from './store.js';

export function streamCompanyBrochurePdf(res: Response) {
  const store = readStore();
  const doc = new PDFDocument({
    size: 'A4',
    margin: 48,
    info: {
      Title: 'Desai Engineering Works — Company Profile Brochure',
      Author: 'Desai Engineering Works, Pune',
      Subject: 'CNC, VMC & Precision Automotive Component Manufacturing',
    },
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="Desai-Engineering-Works-Brochure.pdf"');
  doc.pipe(res);

  // Navy hero banner
  doc.rect(0, 0, doc.page.width, 165).fill('#070d19');
  doc.rect(0, 162, doc.page.width, 4).fill('#2563eb');

  doc.fillColor('#93c5fd').font('Helvetica-Bold').fontSize(9).text('PRECISION MANUFACTURING PROFILE  ·  EST. 1997', 48, 44);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(26).text('DESAI ENGINEERING WORKS', 48, 66);
  doc.fillColor('#cbd5e1').font('Helvetica').fontSize(12).text('CNC Turning, 4-Axis & Standard VMC Job Work, and Precision Automotive Components', 48, 102, { width: 495 });
  doc.fillColor('#60a5fa').font('Helvetica-Bold').fontSize(9.5).text('ISO 9001:2015 Certified  ·  MIDC Bhosari, Pune, Maharashtra, India', 48, 134);

  let y = 192;

  // Company Overview
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(13).text('COMPANY OVERVIEW', 48, y);
  doc.rect(48, y + 18, 44, 2).fill('#2563eb');
  y += 28;
  doc.fillColor('#334155').font('Helvetica').fontSize(10).lineGap(3.5).text(
    'Established in 1997, Desai Engineering Works is a sole proprietorship led by Mr. Rajesh Desai, operating from S-Block, Plot No. 218, Near Gulave Vasti, MIDC Bhosari, Pune. We are a manufacturer, supplier, and exporter specializing in automotive turned components, CNC precision turned parts, Traub and bar-feeder components, and VMC machine job works.',
    48,
    y,
    { width: 499 }
  );

  y += 74;

  // Verified Key Facts grid
  const facts: Array<[string, string]> = [
    ['Year of Establishment', '1997'],
    ['Legal Status', 'Sole Proprietorship (Individual)'],
    ['Proprietor / CEO', 'Mr. Rajesh Desai'],
    ['GST Number', '27AANPD2663H1ZO'],
    ['Quality Certification', 'ISO 9001:2015 Certified'],
    ['Directory Team Size', '11 to 50 employees'],
  ];

  doc.rect(48, y, 499, 98).fill('#f1f5f9');
  facts.forEach(([label, value], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const fx = 64 + col * 246;
    const fy = y + 14 + row * 28;
    doc.fillColor('#64748b').font('Helvetica-Bold').fontSize(7.5).text(label.toUpperCase(), fx, fy);
    doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(10).text(value, fx, fy + 10);
  });

  y += 120;

  // Products & Services
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(13).text('PRODUCTS & COMPONENT PORTFOLIO', 48, y);
  doc.rect(48, y + 18, 44, 2).fill('#2563eb');
  y += 28;

  const products = store.products.filter((p) => p.published);
  products.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const px = 48 + col * 255;
    const py = y + row * 21;
    if (py < 700) {
      doc.fillColor('#2563eb').font('Helvetica-Bold').fontSize(9).text('•', px, py);
      doc.fillColor('#1e293b').font('Helvetica-Bold').fontSize(9.5).text(p.name, px + 10, py, { width: 230 });
    }
  });

  y += Math.ceil(Math.min(products.length, 14) / 2) * 21 + 18;

  // Machining & Materials
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(13).text('MACHINING SERVICES & VERIFIED MATERIALS', 48, y);
  doc.rect(48, y + 18, 44, 2).fill('#2563eb');
  y += 28;

  doc.fillColor('#1e293b').font('Helvetica-Bold').fontSize(9.5).text('Core Services', 48, y);
  doc.fillColor('#334155').font('Helvetica').fontSize(9.5).text(
    'CNC Machining & Turning Job Work  ·  4-Axis & Standard VMC Machine Job Works  ·  Traub & CNC Bar Feeder Machining  ·  Precision Component Production to Drawing',
    48,
    y + 13,
    { width: 499 }
  );

  y += 46;
  doc.fillColor('#1e293b').font('Helvetica-Bold').fontSize(9.5).text('Materials Processed', 48, y);
  doc.fillColor('#334155').font('Helvetica').fontSize(9.5).text(
    'Cast Iron  ·  Copper  ·  Mild Steel (MS)  ·  Galvanized Iron (GI)  ·  Stainless Steel (SS)  ·  Custom Grades per Customer Drawing',
    48,
    y + 13,
    { width: 499 }
  );

  y += 48;
  doc.fillColor('#64748b').font('Helvetica-Oblique').fontSize(8.5).text(
    'Note: Machine specifications, dimensional tolerances, material certifications, and batch capacities are confirmed directly during engineering drawing review and RFQ quotation. Confidential customer names are withheld.',
    48,
    y,
    { width: 499 }
  );

  // Contact footer bar
  const fy = doc.page.height - 102;
  doc.rect(0, fy, doc.page.width, 102).fill('#070d19');
  doc.rect(0, fy, doc.page.width, 2).fill('#2563eb');
  doc.fillColor('#93c5fd').font('Helvetica-Bold').fontSize(8).text('CONTACT & PLANT ADDRESS', 48, fy + 18);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(10.5).text('Desai Engineering Works', 48, fy + 33);
  doc.fillColor('#cbd5e1').font('Helvetica').fontSize(9).text('S-Block, Plot No. 218, Near Gulave Vasti, MIDC Bhosari, Pune - 411026, Maharashtra, India', 48, fy + 49);
  doc.fillColor('#cbd5e1').font('Helvetica').fontSize(9).text('Phone: +91 9422028029   ·   Email: desaiengg1@gmail.com   ·   GST: 27AANPD2663H1ZO', 48, fy + 64);

  doc.end();
}
