import * as XLSX from "xlsx";

export type ExcelSheetData = Record<string, unknown>[];

export function parseExcelBuffer(buffer: ArrayBuffer): ExcelSheetData[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  return workbook.SheetNames.map((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];
    return XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);
  });
}

export function parseExcelFile(file: File): Promise<ExcelSheetData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const buffer = event.target?.result;
      if (!(buffer instanceof ArrayBuffer)) {
        reject(new Error("Failed to read file as ArrayBuffer"));
        return;
      }
      resolve(parseExcelBuffer(buffer));
    };

    reader.onerror = () => reject(reader.error ?? new Error("File read failed"));
    reader.readAsArrayBuffer(file);
  });
}

export function exportToExcel<T extends Record<string, unknown>>(
  data: T[],
  sheetName = "Sheet1",
): ArrayBuffer {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  return XLSX.write(workbook, { bookType: "xlsx", type: "array" });
}
