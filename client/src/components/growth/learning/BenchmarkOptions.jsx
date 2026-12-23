import { Switch } from "@/components/ui/switch";

// What happens when the numbers beat the benchmark
export function BenchmarkOptions({ values, onFieldChange, disabled }) {
  const options = [
    {
      field: "suggest_updates",
      label: "Suggest an update",
      text: "Says so when the last 7 days beat this benchmark.",
    },
    ...(values.mode === "auto"
      ? [{ field: "auto_advance", label: "Update by itself", text: "Uses the new best without asking." }]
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
