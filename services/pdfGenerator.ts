import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CalculationResult, CalculatorState } from '../types';

interface PDFData {
  result: CalculationResult;
  state: CalculatorState;
  clientName?: string;
  clientEmail?: string;
  logoUrl?: string; // Data URL
}

export const generatePDF = (data: PDFData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const currencySymbol = data.result.price.currency === 'USD' ? '$' : '€';

  // --- HEADER ---
  // Logo placeholder or actual image
  if (data.logoUrl) {
    try {
        doc.addImage(data.logoUrl, 'PNG', 14, 10, 25, 25);
    } catch (e) {
        console.warn("Could not add logo", e);
    }
  } else {
    // Default Text Logo
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42); // Slate 900
    doc.setFont("helvetica", "bold");
    doc.text("QuoteFlow", 14, 20);
  }

  // Quote Info
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.setFont("helvetica", "normal");
  const dateStr = new Date().toLocaleDateString();
  doc.text(`Date: ${dateStr}`, pageWidth - 14, 20, { align: 'right' });
  doc.text(`Estimate Ref: #EST-${Math.floor(Math.random() * 10000)}`, pageWidth - 14, 25, { align: 'right' });

  // --- CLIENT INFO ---
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.setFont("helvetica", "bold");
  doc.text(`Prepared for: ${data.clientName || 'Valued Client'}`, 14, 45);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100);
  if (data.clientEmail) doc.text(data.clientEmail, 14, 50);

  // --- SUMMARY BOX ---
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.roundedRect(14, 60, pageWidth - 28, 35, 3, 3, 'F');
  
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(`Total Estimate: ${currencySymbol}${data.result.price.recommended.toLocaleString()}`, 20, 75);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.setFont("helvetica", "normal");
  doc.text(`Timeline: ${data.result.timeline.minDays}-${data.result.timeline.maxDays} Business Days`, 20, 82);
  doc.text(`Range: ${currencySymbol}${data.result.price.min.toLocaleString()} - ${currencySymbol}${data.result.price.max.toLocaleString()}`, pageWidth - 60, 75);

  // --- DETAILS TABLE ---
  const tableBody = data.result.breakdown.map(item => [
    item.label,
    `${currencySymbol}${item.value.toLocaleString()}`
  ]);

  // Add Support to table if not in breakdown explicitly
  // (Breakdown usually has support, but ensuring safety)

  autoTable(doc, {
    startY: 105,
    head: [['Item / Service', 'Cost']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 10, cellPadding: 5 },
    columnStyles: {
        0: { cellWidth: 'auto' },
        1: { cellWidth: 40, halign: 'right' }
    },
    foot: [['Grand Total', `${currencySymbol}${data.result.price.recommended.toLocaleString()}`]],
    footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' }
  });

  // --- FOOTER ---
  const finalY = (doc as any).lastAutoTable.finalY || 150;
  
  doc.setFontSize(9);
  doc.setTextColor(150);
  doc.text("This estimate is valid for 14 days.", 14, finalY + 15);
  doc.text("Powered by QuoteFlow", 14, pageWidth + 80); // Bottom

  // Save
  doc.save(`QuoteFlow_Estimate_${dateStr}.pdf`);
};