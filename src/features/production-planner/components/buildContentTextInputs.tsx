import {
  CONTENT_CONTEXT_PREVIEW_LINES,
  CONTENT_PILLAR_MAX_LENGTH,
  CONTENT_SCRIPT_PREVIEW_LINES,
} from "@/features/production-planner/constants/productionPlannerDirectory";
import type { ContentCardForm } from "@/features/production-planner/types/contentCard";
import { DatePicker } from "@/shared/components/DatePicker";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";

/** The inputs for the text fields, keyed by field. A plain function so the card can place each one. */
export function buildContentTextInputs({ values, setField, isSaving }: ContentCardForm) {
  const area = (field: "contextDescription" | "script", rows: number, placeholder: string) => (
    <textarea
      value={values[field]}
      onChange={(event) => setField(field, event.target.value)}
      rows={rows}
      className={cn(formFieldClassName, "mt-0 resize-y")}
      placeholder={placeholder}
      disabled={isSaving}
    />
  );

  return {
    title: (
      <input
        value={values.itemName}
        onChange={(event) => setField("itemName", event.target.value)}
        className={cn(formFieldClassName, "mt-0")}
        placeholder="Content title *"
        disabled={isSaving}
        autoFocus
      />
    ),
    pillar: (
      <input
        value={values.contentPillar}
        onChange={(event) => setField("contentPillar", event.target.value)}
        className={cn(formFieldClassName, "mt-0")}
        placeholder="2–4 words"
        maxLength={CONTENT_PILLAR_MAX_LENGTH}
        disabled={isSaving}
      />
    ),
    shootDate: (
      <DatePicker
        value={values.shootDate}
        onChange={(date) => setField("shootDate", date)}
        placeholder="Select shoot date"
        clearable
        onClear={() => setField("shootDate", "")}
        disabled={isSaving}
      />
    ),
    context: area("contextDescription", CONTENT_CONTEXT_PREVIEW_LINES, "Add context for this content..."),
    script: area("script", CONTENT_SCRIPT_PREVIEW_LINES, "Add script for this content..."),
    reference: (
      <input
        value={values.referenceLink}
        onChange={(event) => setField("referenceLink", event.target.value)}
        className={cn(formFieldClassName, "mt-0")}
        placeholder="https://..."
        disabled={isSaving}
      />
    ),
  };
}
