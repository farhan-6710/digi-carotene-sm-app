import { X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/reui/badge";
import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { cn } from "@/lib/utils";

const FIELD_CLASS = cn(
  "flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border border-input bg-card px-1 py-0.5 text-sm transition-colors",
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

  // Spaces are cleaned up. A tag that is there already, in capitals or not, is not added again
  function addTag() {
    const tag = draft.trim().replace(/\s+/g, " ");
    const isThere = value.some((entry) => entry.toLowerCase() === tag.toLowerCase());
    if (tag && !isThere) onChange([...value, tag]);
    setDraft("");
  }

  function removeTag(tag) {
    onChange(value.filter((entry) => entry !== tag));
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag();
      return;
    }

    if (event.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  const field = (
    <div className={cn(FIELD_CLASS, disabled && "opacity-50")}>
      {value.map((tag) => (
        <Badge key={tag} variant="primary-light" className="max-w-full shrink">
          <span className="truncate">{tag}</span>
          {!disabled ? (
            <ButtonTooltip label={`Remove ${tag}`}>
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="relative touch-area cursor-pointer rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={`Remove ${tag}`}
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </ButtonTooltip>
          ) : null}
        </Badge>
      ))}

      {!disabled ? (
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addTag}
          placeholder={value.length === 0 ? placeholder : ""}
          className="h-7 min-w-32 flex-1 bg-transparent px-1.5 text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm"
        />
      ) : null}
    </div>
  );

  if (!label) return field;

  return (
    <div className="text-xs font-semibold text-muted-foreground">
      {/* Not around the tags: a click on a label presses the first button inside it, which removes a tag */}
      <label htmlFor={id}>{label}</label>
      <div className="mt-2">{field}</div>
    </div>
  );
}
