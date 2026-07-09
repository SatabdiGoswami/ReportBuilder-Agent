import Papa from "papaparse";

export type CsvParseResult<T extends Record<string, unknown>> = {
  data: T[];
  errors: Papa.ParseError[];
  meta: Papa.ParseMeta;
};

export function parseCsv<T extends Record<string, unknown>>(
  file: File | string,
  options?: Papa.ParseConfig<T>,
): Promise<CsvParseResult<T>> {
  return new Promise((resolve) => {
    Papa.parse<T>(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      ...options,
      complete: (results) => {
        resolve({
          data: results.data,
          errors: results.errors,
          meta: results.meta,
        });
      },
    });
  });
}

export function csvToString<T extends Record<string, unknown>>(
  data: T[],
  options?: Papa.UnparseConfig,
): string {
  return Papa.unparse(data, options);
}
