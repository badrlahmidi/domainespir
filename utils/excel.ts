import ExcelJS from 'exceljs';

/**
 * Charge un fichier Excel depuis un ArrayBuffer.
 */
export async function loadWorkbookFromBuffer(
  buffer: ArrayBuffer
): Promise<ExcelJS.Workbook> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  return workbook;
}

/**
 * Lit la première feuille du classeur et la convertit en tableau d'objets (première ligne = en-têtes).
 */
export function getFirstSheetAsJson(
  workbook: ExcelJS.Workbook
): Record<string, unknown>[] {
  const sheet = workbook.worksheets[0];
  if (!sheet) return [];

  const headerRow = sheet.getRow(1);
  const headers: string[] = [];
  let col = 1;
  for (;;) {
    const cell = headerRow.getCell(col);
    const v = cell.value;
    if (v == null || v === '') break;
    headers.push(String(v));
    col++;
  }
  if (headers.length === 0) return [];

  const result: Record<string, unknown>[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // déjà utilisé pour les en-têtes
    const obj: Record<string, unknown> = {};
    let empty = true;
    headers.forEach((h, i) => {
      const val = row.getCell(i + 1).value;
      if (val != null && val !== '') empty = false;
      obj[h] = val;
    });
    if (empty) return;
    result.push(obj);
  });
  return result;
}

/**
 * Crée un fichier Excel à partir d'un tableau d'objets et déclenche le téléchargement.
 */
export async function createAndDownloadExcel(
  sheetName: string,
  fileName: string,
  data: Record<string, unknown>[]
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);
  if (data.length === 0) {
    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(buffer, fileName);
    return;
  }
  const headers = Object.keys(data[0]);
  worksheet.addRow(headers);
  data.forEach(row => {
    worksheet.addRow(headers.map(h => row[h]));
  });
  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(buffer, fileName);
}

function downloadBlob(buffer: ArrayBuffer, fileName: string): void {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
