import { type KeyboardEvent, useState } from "react";

import { CUSTOM_REPORT_MAX_EMAILS } from "@/features/growth-and-analytics/constants/reports/customReport";
import { isValidEmail } from "@/features/growth-and-analytics/utils/reports/customReportPeriod";

/** Recipient list for the report email: add on Enter / comma, de-duplicate, cap the count. */
export function useEmailRecipients(onSend: (emails: string[]) => Promise<void>) {
  const [emails, setEmails] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  const addEmail = () => {
    const next = draft.trim().toLowerCase();
    if (!next) return;
    if (!isValidEmail(next)) {
      setError("Enter a valid email address.");
      return;
    }
    if (emails.includes(next)) {
      setDraft("");
      setError(null);
      return;
    }
    if (emails.length >= CUSTOM_REPORT_MAX_EMAILS) {
      setError("You can send to at most 10 emails.");
      return;
    }
    setEmails((prev) => [...prev, next]);
    setDraft("");
    setError(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addEmail();
    }
  };

  const handleSend = async () => {
    if (emails.length === 0) {
      setError("Add at least one email.");
      return;
    }
    setError(null);
    await onSend(emails);
  };

  const removeEmail = (email: string) => {
    setEmails((prev) => prev.filter((item) => item !== email));
  };

  /** Closing the dialog clears the typed draft and error, not the list. */
  const resetDraft = () => {
    setDraft("");
    setError(null);
  };

  return {
    emails,
    draft,
    setDraft,
    error,
    addEmail,
    onKeyDown,
    handleSend,
    removeEmail,
    resetDraft,
  };
}
