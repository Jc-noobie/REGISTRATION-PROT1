import * as XLSX from "xlsx";

export function exportSheet(filename, sheetName, rows) {
  if (!rows || rows.length === 0) return false;
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(workbook, sheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, filename);
  return true;
}

export function exportChunks(filenamePrefix, rows, maxRows) {
  if (!rows || rows.length === 0) return 0;
  const size = Math.max(1, maxRows || rows.length);
  const total = Math.ceil(rows.length / size);
  for (let index = 0; index < total; index += 1) {
    const chunk = rows.slice(index * size, (index + 1) * size);
    exportSheet(`${filenamePrefix}${total > 1 ? `-${index + 1}` : ""}.xlsx`, "Rows", chunk);
  }
  return total;
}
