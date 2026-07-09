import { createElement } from "react";
import { pdf, type DocumentProps } from "@react-pdf/renderer";

import { ReportPdfDocument, type PdfReportData } from "./report-document";

export async function downloadReportPdf(data: PdfReportData, filename = "report.pdf") {
  const doc = createElement(ReportPdfDocument, { data });
  const blob = await pdf(doc as React.ReactElement<DocumentProps>).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadMarkdown(content: string, filename = "report.md") {
  const blob = new Blob([content], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadHtml(markdown: string, filename = "report.html") {
  const body = markdown
    .replace(/^### (.*)/gm, "<h3>$1</h3>")
    .replace(/^## (.*)/gm, "<h2>$1</h2>")
    .replace(/^# (.*)/gm, "<h1>$1</h1>")
    .replace(/^- (.*)/gm, "<li>$1</li>")
    .replace(/\n/g, "<br>");

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Report</title>
<style>body{font-family:system-ui;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.6;color:#1a1a1a}h1{color:#6366f1}li{margin:4px 0}</style></head>
<body>${body}</body></html>`;

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export { ReportPdfDocument, type PdfReportData };
