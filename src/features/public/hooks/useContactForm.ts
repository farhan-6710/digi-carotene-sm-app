import { useCallback, useState } from "react";

import {
  CONTACT_FORM_DEFAULTS,
  CONTACT_FORM_SUCCESS_MESSAGE,
} from "@/features/public/constants/contact";
import type { ContactFormData } from "@/features/public/types/types";
import { companyContact } from "@/shared/constants/companyContact";
import { showToast } from "@/shared/utils/showToast";

function buildMailtoHref(data: ContactFormData): string {
  const subject = encodeURIComponent(data.subject || "Website inquiry");
  const body = encodeURIComponent(
    [
      `Name: ${data.name.trim()}`,
      `Email: ${data.email.trim()}`,
      "",
      data.message.trim(),
    ].join("\n"),
  );
  return `${companyContact.emailHref}?subject=${subject}&body=${body}`;
}

/** Public contact form — opens the agency mailbox via mailto (no fake success). */
export function useContactForm() {
  const [formData, setFormData] = useState<ContactFormData>({
    ...CONTACT_FORM_DEFAULTS,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    ) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    },
    [],
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
        showToast("error", "Please fill in name, email, and message.");
        return;
      }
      setIsSubmitting(true);
      window.location.href = buildMailtoHref(formData);
      showToast("success", CONTACT_FORM_SUCCESS_MESSAGE);
      setFormData({ ...CONTACT_FORM_DEFAULTS });
      setIsSubmitting(false);
    },
    [formData],
  );

  return {
    formData,
    isSubmitting,
    handleFieldChange,
    handleSubmit,
  };
}
