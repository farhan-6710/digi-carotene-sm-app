import { useState } from "react";
import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CONTACT_FORM_DEFAULTS, CONTACT_FORM_SUCCESS_MESSAGE, contactSubjectOptions } from "@/constants/site/contact";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { showToast } from "@/utils/shared/showToast";
import { buildContactEmailHref } from "@/utils/site/contactEmail";

// The contact form of the home page. It opens the visitor's email app; nothing is sent from here
export function HomeContactForm() {
  const [form, setForm] = useState(CONTACT_FORM_DEFAULTS);
  const changeField = (field, value) => setForm({ ...form, [field]: value });

  const openEmail = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      showToast("error", "Please fill in name, email, and message.");
      return;
    }
    window.location.href = buildContactEmailHref(form);
    showToast("success", CONTACT_FORM_SUCCESS_MESSAGE);
    setForm(CONTACT_FORM_DEFAULTS);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
      <form onSubmit={openEmail} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Your Name *
            <input
              type="text"
              name="name"
              required
              value={form.name}
              onChange={(event) => changeField("name", event.target.value)}
              placeholder="e.g. Jane Cooper"
              className={formFieldClassName}
            />
          </label>
          <label className="block text-sm font-semibold">
            Your Email *
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={(event) => changeField("email", event.target.value)}
              placeholder="e.g. jane@company.com"
              className={formFieldClassName}
            />
          </label>
        </div>

        <label className="block text-sm font-semibold">
          Subject
          <Select value={form.subject} onValueChange={(value) => changeField("subject", value)}>
            <SelectTrigger className="mt-2 w-full" aria-label="Subject">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {contactSubjectOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>

        <label className="block text-sm font-semibold">
          Message *
          <textarea
            name="message"
            required
            rows={4}
            value={form.message}
            onChange={(event) => changeField("message", event.target.value)}
            placeholder="Tell us about your brand and marketing goals..."
            className={`${formFieldClassName} resize-none`}
          />
        </label>

        <Button
          type="submit"
          className="w-full"
        >
          <span className="flex items-center justify-center gap-2">
            Send Message
            <Send className="size-4" />
          </span>
        </Button>
      </form>
    </div>
  );
}
