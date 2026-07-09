import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

export type PdfReportData = {
  title: string;
  clientName: string;
  businessName: string;
  reportPeriod: string;
  executiveSummary: string;
  metrics: Array<{ label: string; value: string }>;
  highlights: string[];
  recommendations: string[];
  generatedAt: string;
  brandColor?: string;
  customFooter?: string;
  removeBranding?: boolean;
  companyName?: string;
};

const styles = StyleSheet.create({
  page: { padding: 48, fontFamily: "Helvetica", fontSize: 11, color: "#1a1a1a" },
  header: { marginBottom: 24, borderBottomWidth: 2, borderBottomColor: "#6366f1", paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 4 },
  subtitle: { fontSize: 12, color: "#666" },
  sectionTitle: { fontSize: 14, fontWeight: "bold", marginTop: 20, marginBottom: 8, color: "#6366f1" },
  paragraph: { lineHeight: 1.6, marginBottom: 8, color: "#333" },
  metricRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#eee" },
  metricLabel: { color: "#666" },
  metricValue: { fontWeight: "bold" },
  bullet: { marginBottom: 4, paddingLeft: 8 },
  footer: { position: "absolute", bottom: 32, left: 48, right: 48, fontSize: 9, color: "#999", textAlign: "center", borderTopWidth: 1, borderTopColor: "#eee", paddingTop: 8 },
});

export function ReportPdfDocument({ data }: { data: PdfReportData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{data.clientName}</Text>
          <Text style={styles.subtitle}>
            {data.title} · {data.reportPeriod}
          </Text>
          <Text style={styles.subtitle}>{data.businessName}</Text>
        </View>

        <Text style={styles.sectionTitle}>Executive Summary</Text>
        <Text style={styles.paragraph}>{data.executiveSummary}</Text>

        <Text style={styles.sectionTitle}>Key Metrics</Text>
        {data.metrics.map((m) => (
          <View key={m.label} style={styles.metricRow}>
            <Text style={styles.metricLabel}>{m.label}</Text>
            <Text style={styles.metricValue}>{m.value}</Text>
          </View>
        ))}

        {data.highlights.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Performance Highlights</Text>
            {data.highlights.map((h, i) => (
              <Text key={i} style={styles.bullet}>• {h}</Text>
            ))}
          </>
        )}

        {data.recommendations.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Recommendations</Text>
            {data.recommendations.map((r, i) => (
              <Text key={i} style={styles.bullet}>• {r}</Text>
            ))}
          </>
        )}

        <Text style={styles.footer}>
          {data.customFooter ??
            `Generated ${new Date(data.generatedAt).toLocaleDateString()}${data.removeBranding ? "" : " · Report Builder Agent"}`}
        </Text>
      </Page>
    </Document>
  );
}
