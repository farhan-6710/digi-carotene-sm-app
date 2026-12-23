import { cn } from "@/lib/utils";
import { getRenewal } from "@/utils/clients/clientAccountUtils";

// How close the renewal of a client is, such as "In 12 days". Red when it is late, dark when it is soon
export function RenewalHint({ client }) {
  const renewal = getRenewal(client);
  if (!renewal) return null;

  return (
    <span
      className={cn(
        "text-xs text-muted-foreground",
        renewal.isSoon && "font-semibold text-foreground",
        renewal.isLate && "font-semibold text-destructive",
      )}
    >
      {renewal.text}
    </span>
  );
}
