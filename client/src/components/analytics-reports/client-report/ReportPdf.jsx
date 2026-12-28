import { Document, Page, Text, View } from "@react-pdf/renderer";

import { ReportPdfAccount } from "@/components/analytics-reports/client-report/ReportPdfAccount";
import { ReportPdfOrganisation } from "@/components/analytics-reports/client-report/ReportPdfOrganisation";
import { reportPdfStyles as styles } from "@/constants/analytics-reports/client-report/reportPdfStyles";
import { toPdfText } from "@/utils/analytics-reports/client-report/pdfText";
import { formatReportPeriod } from "@/utils/analytics-reports/client-report/reportPeriod";

// The report as a PDF: the organisation, the client and the period, then a part for each account. The page numbers are on
// every page. logo: the logo of the organisation as a picture, or null
export function ReportPdf({ report, logo }) {
  const organisationName = toPdfText(report.organisation.organisation_name);
  const clientName = toPdfText(report.clientName) || "Growth report";
  const period = formatReportPeriod(report.from, report.to);

  return (
    <Document title={`Growth report, ${clientName}, ${period}`} author={organisationName}>
      <Page size="A4" style={styles.page}>
        <View style={styles.top}>
          <ReportPdfOrganisation name={organisationName} logo={logo} />
          <Text style={styles.topText}>Growth report</Text>
        </View>
        <Text style={styles.title}>{clientName}</Text>
        <Text style={styles.period}>{period}</Text>

        {report.sections.map((section) => (
          <ReportPdfAccount key={section.account.id} section={section} />
        ))}

        <Text style={styles.footer} fixed>
          {[organisationName, report.organisation.email, "Confidential"].filter(Boolean).join(" · ")}
        </Text>
        <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} fixed />
      </Page>
    </Document>
  );
}
