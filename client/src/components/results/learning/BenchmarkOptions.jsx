import { Switch } from "@/components/ui/switch";

// What happens when the numbers beat the benchmark
export function BenchmarkOptions({ values, onFieldChange, disabled }) {
  const options = [
    {
      field: "suggest_updates",
      label: "Update suggestions",
      text: "See a message when the last 7 days beat this benchmark.",
    },
    ...(values.mode === "auto"
      ? [{ field: "auto_advance", label: "Auto-update", text: "The new best becomes the benchmark without asking you." }]
      : []),
  ];

  return options.map(({ field, label, text }) => (
    <label key={field} className="flex cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="font-semibold">{label}</span>
        <span className="block text-xs text-muted-foreground">{text}</span>
      </span>
      <Switch
        checked={values[field]}
        disabled={disabled}
        onCheckedChange={(isOn) => onFieldChange(field, isOn)}
      />
    </label>
  ));
}
