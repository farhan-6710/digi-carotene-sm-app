import { StyleSheet } from "@react-pdf/renderer";

/** Brand-neutral palette for the report PDF (react-pdf cannot read CSS variables). */
export const customReportPdfColors = {
  primary: "#028595",
  text: "#1a2a2e",
  muted: "#6b7c80",
  border: "#dce4e6",
  card: "#f5f8f9",
};

export const customReportPdfStyles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 40,
    fontSize: 10,
    color: customReportPdfColors.text,
    fontFamily: "Helvetica",
  },
  title: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: customReportPdfColors.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    color: customReportPdfColors.muted,
    marginBottom: 2,
  },
  divider: {
    height: 1,
    backgroundColor: customReportPdfColors.border,
    marginVertical: 14,
  },
  section: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: customReportPdfColors.card,
    borderRadius: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    marginBottom: 2,
  },
  sectionCaption: {
    fontSize: 9,
    color: customReportPdfColors.muted,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 6,
  },
  stat: {
    width: "30%",
    marginBottom: 6,
  },
  statLabel: {
    fontSize: 8,
    color: customReportPdfColors.muted,
    textTransform: "uppercase",
  },
  statValue: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    marginTop: 2,
  },
  note: {
    fontSize: 8,
    color: customReportPdfColors.muted,
    marginTop: 4,
  },
  postRow: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: customReportPdfColors.border,
  },
  postCaption: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    marginBottom: 2,
  },
  postMetric: {
    fontSize: 8,
    color: customReportPdfColors.muted,
    lineHeight: 1.4,
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 40,
    right: 40,
    fontSize: 8,
    color: customReportPdfColors.muted,
    textAlign: "center",
  },
});
