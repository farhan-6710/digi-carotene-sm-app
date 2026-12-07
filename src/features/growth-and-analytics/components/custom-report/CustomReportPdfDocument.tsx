import { Document, Page, Text, View } from "@react-pdf/renderer";

import { customReportPdfStyles } from "@/features/growth-and-analytics/constants/reports/customReportPdfStyles";
import type { CustomReportDocumentData } from "@/features/growth-and-analytics/types/customReport";
import { BRAND } from "@/shared/constants/brand";

export function CustomReportPdfDocument({
  data,
}: {
  data: CustomReportDocumentData;
}) {
  return (
    <Document title={data.title} author={BRAND.name}>
      <Page size="A4" style={customReportPdfStyles.page}>
        <Text style={customReportPdfStyles.title}>{data.title}</Text>
        <Text style={customReportPdfStyles.subtitle}>Period: {data.periodLabel}</Text>
        <Text style={customReportPdfStyles.subtitle}>Generated: {data.generatedAtLabel}</Text>
        <View style={customReportPdfStyles.divider} />

        {data.sections.length === 0 ? (
          <Text style={customReportPdfStyles.note}>No account sections to display.</Text>
        ) : (
          data.sections.map((section) => (
            <View key={section.accountId} style={customReportPdfStyles.section}>
              <Text style={customReportPdfStyles.sectionTitle}>{section.accountName}</Text>
              <Text style={customReportPdfStyles.sectionCaption}>{section.platformLabel}</Text>

              {section.stats.length > 0 ? (
                <View style={customReportPdfStyles.statsRow}>
                  {section.stats.map((stat) => (
                    <View key={stat.label} style={customReportPdfStyles.stat}>
                      <Text style={customReportPdfStyles.statLabel}>{stat.label}</Text>
                      <Text style={customReportPdfStyles.statValue}>{stat.value}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {section.topPosts.length > 0 ? (
                <View>
                  <Text style={[customReportPdfStyles.statLabel, { marginBottom: 4 }]}>
                    Top posts
                  </Text>
                  {section.topPosts.map((post, index) => (
                    <View
                      key={`${section.accountId}-post-${index}`}
                      style={customReportPdfStyles.postRow}
                    >
                      <Text style={customReportPdfStyles.postCaption}>{post.caption}</Text>
                      <Text style={customReportPdfStyles.postMetric}>{post.detail}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {section.note ? (
                <Text style={customReportPdfStyles.note}>{section.note}</Text>
              ) : null}
            </View>
          ))
        )}

        <Text
          style={customReportPdfStyles.footer}
          render={({ pageNumber, totalPages }) =>
            `${BRAND.name} · Confidential · Page ${pageNumber} of ${totalPages}`
          }
          fixed
        />
      </Page>
    </Document>
  );
}
