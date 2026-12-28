import { Image, Text, View } from "@react-pdf/renderer";

import { reportPdfStyles as styles } from "@/constants/analytics-reports/client-report/reportPdfStyles";
import { getFirstLetter } from "@/utils/organisation/firstLetter";

// The organisation at the top of the PDF: its small logo, or else the first letter of its name, and the name
export function ReportPdfOrganisation({ name, logo }) {
  const letter = getFirstLetter(name);

  return (
    <View style={styles.organisation}>
      {logo ? <Image src={logo} style={styles.logo} /> : null}
      {!logo && letter ? (
        <View style={styles.letter}>
          <Text style={styles.letterText}>{letter}</Text>
        </View>
      ) : null}
      <Text style={styles.organisationName}>{name}</Text>
    </View>
  );
}
