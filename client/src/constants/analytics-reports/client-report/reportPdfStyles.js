import { StyleSheet } from "@react-pdf/renderer";

import { BRAND } from "@brand";

// A PDF cannot read the colours of index.css. These are the teal of the logo and the greys of the light theme
const COLORS = { brand: BRAND.color, text: "#1a2a2e", muted: "#5c6b6f", line: "#dce4e6" };

// Never set a line height on the page: react-pdf applies it twice to the page number, which then disappears
export const reportPdfStyles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: 56,
    paddingHorizontal: 40,
    fontSize: 10,
    color: COLORS.text,
    fontFamily: ["Ovo", "Merriweather"],
  },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  organisation: { flexDirection: "row", alignItems: "center", maxWidth: 400 },
  logo: { height: 28, maxWidth: 60, marginRight: 8, objectFit: "contain" },
  // The first letter of an organisation without a logo
  letter: { width: 28, height: 28, marginRight: 8, borderRadius: 6, backgroundColor: COLORS.brand },
  letterText: { marginTop: 5, fontSize: 15, textAlign: "center", color: "#ffffff" },
  organisationName: { flexShrink: 1, fontSize: 14 },
  topText: { fontSize: 9, color: COLORS.muted },
  title: { marginTop: 28, fontSize: 24, lineHeight: 1.2 },
  period: { marginTop: 4, fontSize: 12, color: COLORS.brand },

  account: { marginTop: 26, fontSize: 10, lineHeight: 1.35 },
  accountTitle: { paddingBottom: 7, borderBottomWidth: 1.5, borderBottomColor: COLORS.brand },
  accountPlatform: { fontSize: 9, color: COLORS.brand },
  accountName: { fontSize: 15, lineHeight: 1.25 },
  note: { marginTop: 6, fontSize: 9, color: COLORS.muted },

  stats: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
  stat: { width: "25%", paddingTop: 10, paddingRight: 8 },
  statLabel: { fontSize: 9, color: COLORS.muted },
  statValue: { fontSize: 16, lineHeight: 1.25 },
  // ₹ comes from the second font, which stands lower. This lifts the number back to the line of its neighbours
  statRupee: { marginTop: -1.8 },

  table: { marginTop: 18, fontSize: 10, lineHeight: 1.35 },
  tableTitle: { fontSize: 11 },
  tableHead: { flexDirection: "row", paddingTop: 6, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: COLORS.line },
  tableRow: { flexDirection: "row", paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: COLORS.line },
  headText: { fontSize: 8, color: COLORS.muted },
  nameCell: { flex: 1, paddingRight: 10, fontSize: 9 },
  nameDetail: { fontSize: 8, color: COLORS.muted },
  numberCell: { width: 54, paddingLeft: 4, textAlign: "right", fontSize: 9 },
  cellRupee: { marginTop: -1 },

  footer: { position: "absolute", bottom: 24, left: 40, width: 400, fontSize: 8, color: COLORS.muted },
  pageNumber: { position: "absolute", bottom: 24, right: 40, width: 100, textAlign: "right", fontSize: 8, color: COLORS.muted },
});
