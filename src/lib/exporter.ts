import { fabric } from './fabric';
import jsPDF from 'jspdf';

export async function exportPNG(canvas: fabric.Canvas, filename: string) {
  const dataURL = canvas.toDataURL({ format: 'png', multiplier: 2 });
  download(dataURL, filename + '.png');
}

export async function exportJPG(canvas: fabric.Canvas, filename: string) {
  const dataURL = canvas.toDataURL({ format: 'jpeg', multiplier: 2, quality: 0.92 });
  download(dataURL, filename + '.jpg');
}

export async function exportPDF(canvas: fabric.Canvas, filename: string, w: number, h: number) {
  const imgData = canvas.toDataURL({ format: 'png', multiplier: 2 });
  const orientation = w >= h ? 'landscape' : 'portrait';
  const pdf = new jsPDF({ orientation, unit: 'px', format: [w, h] });
  pdf.addImage(imgData, 'PNG', 0, 0, w, h);
  pdf.save(filename + '.pdf');
}

function download(dataURL: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataURL;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
