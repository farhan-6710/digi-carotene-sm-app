import { X } from "lucide-react";

import type { EmailRecipientChipsProps } from "@/features/growth-and-analytics/types/customReportComponents";

/** Added recipients as removable chips, or a hint when there are none. */
export function EmailRecipientChips({ emails, disabled, onRemove }: EmailRecipientChipsProps) {
  return (
    <>
      {emails.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {emails.map((email) => (
            <span
              key={email}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs"
            >
              {email}
              <button
                type="button"
                className="rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                disabled={disabled}
                onClick={() => onRemove(email)}
                aria-label={`Remove ${email}`}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          No recipients yet. Type an email and press Enter or Add.
        </p>
      )}
    </>
  );
}
