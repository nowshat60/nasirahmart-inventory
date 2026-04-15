import { useState } from 'react';

const fixOklchColors = (clonedDoc) => {
  const elements = clonedDoc.getElementsByTagName('*');
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const style = window.getComputedStyle(el);
    const isUnsupported = (val) => val && (val.includes('oklch') || val.includes('oklab'));
    if (isUnsupported(style.color)) el.style.color = '#1e293b';
    if (isUnsupported(style.backgroundColor)) el.style.backgroundColor = 'transparent';
    if (isUnsupported(style.borderColor)) el.style.borderColor = '#e2e8f0';
  }
};

export const usePDFExport = (ref, filename = 'report') => {
  const [exporting, setExporting] = useState(false);

  const exportPDF = async (showToast) => {
    if (!ref?.current) return;
    setExporting(true);
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);

      const canvas = await html2canvas(ref.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: fixOklchColors,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${filename}_${Date.now()}.pdf`);
      showToast?.('PDF exported successfully', 'success');
    } catch (err) {
      console.error('PDF export error:', err);
      showToast?.('Failed to export PDF', 'error');
    } finally {
      setExporting(false);
    }
  };

  const exportCSV = (headers, rows, csvFilename = filename) => {
    const content = [headers.join(','), ...rows].join('\n');
    const uri = encodeURI('data:text/csv;charset=utf-8,' + content);
    const link = document.createElement('a');
    link.setAttribute('href', uri);
    link.setAttribute('download', `${csvFilename}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return { exporting, exportPDF, exportCSV };
};