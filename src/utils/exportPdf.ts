import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const BRAND_COLOR: [number, number, number] = [37, 99, 235]; // blue-600
const HEADER_BG: [number, number, number] = [241, 245, 249]; // slate-100

const addHeader = (doc: jsPDF, title: string, subtitle?: string) => {
  // Blue header bar
  doc.setFillColor(...BRAND_COLOR);
  doc.rect(0, 0, 210, 22, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 14);

  if (subtitle) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(subtitle, 14, 20);
  }

  // Generated date — top right
  doc.setFontSize(7.5);
  doc.text(
    `Generated: ${new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}`,
    196,
    14,
    { align: 'right' },
  );

  doc.setTextColor(0, 0, 0);
};

const addSummaryRow = (
  doc: jsPDF,
  items: { label: string; value: string | number }[],
  yStart: number,
) => {
  const colW = (210 - 28) / items.length;
  items.forEach((item, i) => {
    const x = 14 + i * colW;
    doc.setFillColor(...HEADER_BG);
    doc.roundedRect(x, yStart, colW - 2, 18, 2, 2, 'F');

    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...BRAND_COLOR);
    doc.text(String(item.value), x + (colW - 2) / 2, yStart + 9, { align: 'center' });

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text(item.label.toUpperCase(), x + (colW - 2) / 2, yStart + 15, { align: 'center' });
  });
  doc.setTextColor(0, 0, 0);
};

/* ─── 1. Call Performance Report ─────────────────────────────────────────── */
export const exportCallReportPdf = (stats: {
  totalCalls: number;
  answered: number;
  followUps: number;
  converted: number;
  others: number;
  conversionRate: number;
}, callItems: any[]) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  addHeader(doc, 'Call Performance Report', 'Summary of all call outcomes');

  // Summary boxes
  addSummaryRow(
    doc,
    [
      { label: 'Total Calls', value: stats.totalCalls },
      { label: 'Answered', value: stats.answered },
      { label: 'Follow Ups', value: stats.followUps },
      { label: 'Converted', value: stats.converted },
      { label: 'Conv. Rate', value: `${stats.conversionRate}%` },
    ],
    28,
  );

  // Detail table
  autoTable(doc, {
    startY: 52,
    head: [['#', 'Lead Name', 'Phone', 'Status', 'No. of Calls', 'Date']],
    body: callItems.length > 0
      ? callItems.map((item: any, idx: number) => [
          idx + 1,
          item.leadName || '-',
          item.phone || '-',
          formatStatus(item.callStatus),
          item.numberOfCalls ?? '-',
          item.createdAt
            ? new Date(item.createdAt).toLocaleDateString('en-IN')
            : '-',
        ])
      : [['', 'No call records found', '', '', '', '']],
    headStyles: {
      fillColor: BRAND_COLOR,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: HEADER_BG },
    columnStyles: {
      0: { cellWidth: 8 },
      3: { cellWidth: 28 },
      4: { cellWidth: 22 },
      5: { cellWidth: 24 },
    },
    margin: { left: 14, right: 14 },
  });

  doc.save('call-performance-report.pdf');
};

/* ─── 2. Telecaller Summary Report ───────────────────────────────────────── */
export const exportTelecallerSummaryPdf = (telecallers: any[]) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  addHeader(doc, 'Telecaller Summary Report', 'Telecaller-wise call performance');

  autoTable(doc, {
    startY: 28,
    head: [['#', 'Telecaller Name', 'Total Calls', 'Follow Ups', 'Converted', 'Not Answered', 'Last Call']],
    body: telecallers.length > 0
      ? telecallers.map((tc: any, idx: number) => [
          idx + 1,
          tc.name || '-',
          tc.totalCalls ?? 0,
          tc.followUps ?? 0,
          tc.converted ?? 0,
          tc.notAnswered ?? 0,
          tc.lastCallTime
            ? new Date(tc.lastCallTime).toLocaleDateString('en-IN')
            : '-',
        ])
      : [['', 'No telecaller data available', '', '', '', '', '']],
    headStyles: {
      fillColor: BRAND_COLOR,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: HEADER_BG },
    columnStyles: {
      0: { cellWidth: 8 },
      2: { cellWidth: 22, halign: 'center' },
      3: { cellWidth: 22, halign: 'center' },
      4: { cellWidth: 22, halign: 'center' },
      5: { cellWidth: 26, halign: 'center' },
      6: { cellWidth: 26 },
    },
    margin: { left: 14, right: 14 },
  });

  doc.save('telecaller-summary-report.pdf');
};

/* ─── 3. Full Summary Report ─────────────────────────────────────────────── */
export const exportFullReportPdf = (
  stats: {
    totalCalls: number;
    totalAttendance: number;
    totalDSR: number;
    answered: number;
    followUps: number;
    converted: number;
    conversionRate: number;
  },
  telecallers?: any[],
) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  addHeader(doc, 'SIFC Full Performance Report', 'Consolidated report across all modules');

  // Overview summary
  addSummaryRow(
    doc,
    [
      { label: 'Total Calls', value: stats.totalCalls },
      { label: 'Attendance', value: stats.totalAttendance },
      { label: 'DSR Submitted', value: stats.totalDSR },
      { label: 'Converted', value: stats.converted },
      { label: 'Conv. Rate', value: `${stats.conversionRate}%` },
    ],
    28,
  );

  // Call breakdown section
  let cursor = 52;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text('CALL BREAKDOWN', 14, cursor);
  cursor += 2;

  autoTable(doc, {
    startY: cursor,
    head: [['Metric', 'Count']],
    body: [
      ['Total Calls', stats.totalCalls],
      ['Answered', stats.answered],
      ['Follow Ups', stats.followUps],
      ['Converted', stats.converted],
      ['Conversion Rate', `${stats.conversionRate}%`],
    ],
    headStyles: { fillColor: BRAND_COLOR, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: HEADER_BG },
    columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 30, halign: 'center' } },
    margin: { left: 14, right: 14 },
  });

  // Telecaller table (admin)
  if (telecallers && telecallers.length > 0) {
    const afterTable = (doc as any).lastAutoTable?.finalY ?? 120;
    cursor = afterTable + 8;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text('TELECALLER-WISE BREAKDOWN', 14, cursor);

    autoTable(doc, {
      startY: cursor + 2,
      head: [['Telecaller', 'Total', 'Follow Ups', 'Converted', 'No Answer', 'Last Call']],
      body: telecallers.map((tc: any) => [
        tc.name || '-',
        tc.totalCalls ?? 0,
        tc.followUps ?? 0,
        tc.converted ?? 0,
        tc.notAnswered ?? 0,
        tc.lastCallTime ? new Date(tc.lastCallTime).toLocaleDateString('en-IN') : '-',
      ]),
      headStyles: { fillColor: BRAND_COLOR, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
      alternateRowStyles: { fillColor: HEADER_BG },
      columnStyles: {
        1: { cellWidth: 18, halign: 'center' },
        2: { cellWidth: 22, halign: 'center' },
        3: { cellWidth: 22, halign: 'center' },
        4: { cellWidth: 22, halign: 'center' },
        5: { cellWidth: 28 },
      },
      margin: { left: 14, right: 14 },
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text(`Page ${i} of ${pageCount}`, 196, 290, { align: 'right' });
    doc.text('SIFC — Confidential', 14, 290);
  }

  doc.save('sifc-full-report.pdf');
};

/* ─── helpers ─────────────────────────────────────────────────────────────── */
const formatStatus = (status: string) => {
  const map: Record<string, string> = {
    ANSWERED: 'Answered',
    FOLLOW_UP: 'Follow Up',
    NOT_ANSWERED: 'Not Answered',
    CONVERTED: 'Converted',
  };
  return map[status] ?? status;
};
