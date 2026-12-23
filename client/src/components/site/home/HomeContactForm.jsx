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
import { PUBLIC_INPUT_CLASS, PUBLIC_TEXTAREA_CLASS } from "@/constants/site/footer";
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
    <div className="relative">
      <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-primary/10 to-accent/10 opacity-30 blur-lg" />
      <div className="relative rounded-2xl border border-border bg-card p-6 shadow-floating sm:p-8">
        <form onSubmit={openEmail} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-muted-foreground">
              Your Name *
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={(event) => changeField("name", event.target.value)}
                placeholder="e.g. Jane Cooper"
                className={PUBLIC_INPUT_CLASS}
              />
            </label>
            <label className="block text-xs font-semibold text-muted-foreground">
              Your Email *
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={(event) => changeField("email", event.target.value)}
                placeholder="e.g. jane@company.com"
                className={PUBLIC_INPUT_CLASS}
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-muted-foreground">
            Subject
            <Select value={form.subject} onValueChange={(value) => changeField("subject", value)}>
              <SelectTrigger className="mt-2 h-10 w-full" aria-label="Subject">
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

          <label className="block text-xs font-semibold text-muted-foreground">
            Message *
            <textarea
              name="message"
              required
              rows={4}
              value={form.message}
              onChange={(event) => changeField("message", event.target.value)}
              placeholder="Tell us about your brand and marketing goals..."
              className={PUBLIC_TEXTAREA_CLASS}
            />
          </label>

          <Button
            type="submit"
            className="w-full rounded-full py-6 font-semibold shadow-floating hover:shadow-primary/20"
          >
            <span className="flex items-center justify-center gap-2">
              Send Message
              <Send className="size-4" />
            </span>
          </Button>
        </form>
      </div>
    </div>
  );
}
