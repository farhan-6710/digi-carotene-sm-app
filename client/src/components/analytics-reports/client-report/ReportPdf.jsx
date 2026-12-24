import { Document, Image, Page, Text, View } from "@react-pdf/renderer";

import { ReportPdfAccount } from "@/components/analytics-reports/client-report/ReportPdfAccount";
import { reportPdfStyles as styles } from "@/constants/analytics-reports/client-report/reportPdfStyles";
import { BRAND } from "@/constants/shared/brand";
import { toPdfText } from "@/utils/analytics-reports/client-report/pdfText";
import { formatReportPeriod } from "@/utils/analytics-reports/client-report/reportPeriod";

// The report as a PDF: the client and the period, then a part for each account. The page numbers are on every page
export function ReportPdf({ report }) {
  const clientName = toPdfText(report.clientName) || "Growth report";
  const period = formatReportPeriod(report.from, report.to);

  return (
    <Document title={`Growth report, ${clientName}, ${period}`} author={BRAND.name}>
      <Page size="A4" style={styles.page}>
        <View style={styles.top}>
          <Image src={BRAND.logo.horizontal} style={styles.logo} />
          <Text style={styles.topText}>Growth report</Text>
        </View>
        <Text style={styles.title}>{clientName}</Text>
        <Text style={styles.period}>{period}</Text>

        {report.sections.map((section) => (
          <ReportPdfAccount key={section.account.id} section={section} />
        ))}

        <Text style={styles.footer} fixed>
          {`${BRAND.name} · ${BRAND.domain} · Confidential`}
        </Text>
        <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} fixed />
      </Page>
    </Document>
  );
}
