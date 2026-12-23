import { Text, View } from "@react-pdf/renderer";

import { reportPdfStyles as styles } from "@/constants/growth/reports/reportPdfStyles";

// The height of the title, the names of the columns and one row. Less space starts the table on the next page
const MIN_SPACE = 90;

// A table in the PDF. The names of the columns are on every page, and a row is never cut in two
export function ReportPdfTable({ table }) {
  return (
    <View style={styles.table}>
      <Text style={styles.tableTitle} minPresenceAhead={MIN_SPACE}>
        {table.title}
      </Text>
      <View style={styles.tableHead} fixed>
        <Text style={[styles.nameCell, styles.headText]}>{table.nameColumn}</Text>
        {table.columns.map((column) => (
          <Text key={column} style={[styles.numberCell, styles.headText]}>
            {column}
          </Text>
        ))}
      </View>
      {table.rows.map((row) => (
        <View key={row.id} style={styles.tableRow} wrap={false}>
          <View style={styles.nameCell}>
            <Text>{row.name}</Text>
            {row.detail ? <Text style={styles.nameDetail}>{row.detail}</Text> : null}
          </View>
          {row.values.map((value, index) => (
            <Text key={table.columns[index]} style={styles.numberCell}>
              {value}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}
