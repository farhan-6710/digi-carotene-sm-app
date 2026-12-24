import { Text, View } from "@react-pdf/renderer";

import { ReportPdfTable } from "@/components/analytics-reports/client-report/ReportPdfTable";
import { REPORT_PLATFORM_LABEL } from "@/constants/analytics-reports/client-report/clientReport";
import { reportPdfStyles as styles } from "@/constants/analytics-reports/client-report/reportPdfStyles";
import { toPdfText } from "@/utils/analytics-reports/client-report/pdfText";

// The height of the start of a table: its title, the names of the columns and two rows
const TABLE_START = 110;

// One account in the PDF: its name, what is missing, its numbers and its table. Name, numbers and the start of the table
// stay on one page
export function ReportPdfAccount({ section }) {
  const { account, stats, table, notes } = section;

  return (
    // Not one View: only what stands directly on the page moves to the next page together with the start of its table
    <>
      <View style={styles.account} wrap={false} minPresenceAhead={table ? TABLE_START : 0}>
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
              <Text style={[styles.statValue, stat.value.startsWith("₹") ? styles.statRupee : {}]}>{stat.value}</Text>
              {stat.detail ? <Text style={styles.nameDetail}>{stat.detail}</Text> : null}
            </View>
          ))}
        </View>
      </View>
      {table ? <ReportPdfTable table={table} /> : null}
    </>
  );
}
