import type { Summary } from '@shared/schema';

import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';

export async function generatePDF(summary: Summary): Promise<Buffer> {
  const doc = new jsPDF();
  
  // Title
  doc.setFontSize(16);
  doc.text(summary.title, 20, 20);
  
  // Metadata
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date(summary.createdAt!).toLocaleDateString()}`, 20, 35);
  doc.text(`Word Count: ${summary.wordCount} words`, 20, 42);
  doc.text(`Tone: ${summary.tone}`, 20, 49);
  
  // Content
  doc.setFontSize(12);
  const splitText = doc.splitTextToSize(summary.summaryContent, 170);
  doc.text(splitText, 20, 60);
  
  return Buffer.from(doc.output('arraybuffer'));
}

export async function generateDOCX(summary: Summary): Promise<Buffer> {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          children: [new TextRun({ text: summary.title, bold: true, size: 28 })],
        }),
        new Paragraph({
          children: [
            new TextRun({ text: `Generated: ${new Date(summary.createdAt!).toLocaleDateString()}`, size: 20 }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({ text: `Word Count: ${summary.wordCount} words | Tone: ${summary.tone}`, size: 20 }),
          ],
        }),
        new Paragraph({ text: "" }), // Empty line
        new Paragraph({
          children: [new TextRun({ text: summary.summaryContent, size: 24 })],
        }),
      ],
    }],
  });
  
  return await Packer.toBuffer(doc);
}
