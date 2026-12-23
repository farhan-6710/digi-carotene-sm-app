import { cn } from "@/lib/utils";

// "Active" or "Inactive" in a table or on a page. label: another text, such as "On hold"
export function ActiveStatusLabel({
  isActive,
  label,
}) {
  const text = label ?? (isActive ? "Active" : "Inactive");
  const emphasize = label
    ? label === "Active"
    : Boolean(isActive);

  return (
    <span
      className={cn(
        "text-sm font-medium",
        emphasize ? "text-primary" : "text-muted-foreground",
      )}
    >
      {text}
    </span>
  );
}
