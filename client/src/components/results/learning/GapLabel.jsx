import { StatusLabel } from "@/components/shared/StatusLabel";
import { formatGap, gapStatusLabel } from "@/utils/results/learning/gapStatus";

// How a number does against its benchmark: "Far behind · 32% worse". Without enough results it gives no percentage
export function GapLabel({ status, gap }) {
  const label = gapStatusLabel(status);

  return (
    <StatusLabel
      label={status === "not_enough_data" ? label : `${label} · ${formatGap(gap)}`}
      isOn={status === "on_track"}
      className={status === "off_track" && "text-destructive"}
    />
  );
}
