import { Text, View } from "@react-pdf/renderer";

import { ReportPdfTable } from "@/components/growth/client-report/ReportPdfTable";
import { REPORT_PLATFORM_LABEL } from "@/constants/growth/reports/clientReport";
import { reportPdfStyles as styles } from "@/constants/growth/reports/reportPdfStyles";
import { toPdfText } from "@/utils/growth/reports/pdfText";

// One account in the PDF: its name, what is missing, its numbers and its table. Name and numbers stay on one page
export function ReportPdfAccount({ section }) {
  const { account, stats, table, notes } = section;

  return (
    <View style={styles.account}>
      <View wrap={false}>
        <View style={styles.accountTitle}>
          <Text style={styles.accountPlatform}>{REPORT_PLATFORM_LABEL[account.platform]}</Text>
          <Text style={styles.accountName}>{toPdfText(account.account_name) || "Account"}</Text>
        </View>
        {notes.map((note) => (
          <Text key={note.text} style={styles.note}>
            {note.text}
          </Text>
        ))}
        <View style={styles.stats}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.stat}>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statValue}>{stat.value}</Text>
              {stat.detail ? <Text style={styles.nameDetail}>{stat.detail}</Text> : null}
            </View>
          ))}
        </View>
      </View>
      {table ? <ReportPdfTable table={table} /> : null}
    </View>
  );
}
