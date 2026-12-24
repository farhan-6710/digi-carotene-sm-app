import { X } from "lucide-react";
import { useState } from "react";

import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { cn } from "@/lib/utils";
import { isDuplicateTag, normalizeTagInput } from "@/utils/shared/tagInputUtils";

const containerClassName = cn(
  "flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1.5 text-sm transition-colors",
  "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30",
);

// A text field that turns each entry into a tag, with Enter, a comma or on leaving the field.
// label needs an id, so that a click on it goes to the text field
export function TagInput({
  id,
  value,
  onChange,
  disabled = false,
  label,
  placeholder = "Type a tag and press Enter",
  inputMode,
}) {
  const [draft, setDraft] = useState("");

  function addTag(raw) {
    const nextTag = normalizeTagInput(raw);
    if (!nextTag || isDuplicateTag(value, nextTag)) {
      setDraft("");
      return;
    }

    onChange([...value, nextTag]);
    setDraft("");
  }

  function removeTag(tag) {
    onChange(value.filter((entry) => entry !== tag));
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(draft);
      return;
    }

    if (event.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  const field = (
    <div className={cn(containerClassName, disabled && "opacity-50")}>
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-foreground"
        >
          <span className="truncate">{tag}</span>
          {!disabled ? (
            <ButtonTooltip label={`Remove ${tag}`}>
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="rounded-sm text-muted-foreground transition hover:text-foreground"
                aria-label={`Remove ${tag}`}
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </ButtonTooltip>
          ) : null}
        </span>
      ))}

      {!disabled ? (
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => addTag(draft)}
          placeholder={value.length === 0 ? placeholder : ""}
          disabled={disabled}
          className="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      ) : null}
    </div>
  );

  if (!label) {
    return field;
  }

  return (
    <div className="text-xs font-semibold text-muted-foreground">
      {/* Not around the tags: a click on a label presses the first button inside it, which removes a tag */}
      <label htmlFor={id}>{label}</label>
      <div className="mt-2">{field}</div>
    </div>
  );
}
