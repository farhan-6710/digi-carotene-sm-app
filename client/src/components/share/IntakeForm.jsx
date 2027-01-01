import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { FadeIn } from "@/components/shared/FadeIn";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";
import { sendIntakeForm } from "@/services/share/shareService";
import { showToast } from "@/utils/shared/showToast";

const FIELDS = [
  { name: "name", label: "Name *", autoComplete: "name" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", placeholder: "98765 43210" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@example.com" },
  { name: "company", label: "Company", autoComplete: "organization" },
];
const EMPTY = { name: "", phone: "", email: "", company: "", message: "", topic: "" };

// The public form of an organisation. onSent: after it was sent
export function IntakeForm({ token, organisationName, onSent }) {
  const [form, setForm] = useState(EMPTY);
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const canSend = form.name.trim() && (form.phone.trim() || form.email.trim());

  // Send the form using the share API
  const sendMutation = useMutation({
    mutationFn: () => sendIntakeForm(token, form),
    onSuccess: onSent,
    onError: (error) => showToast("error", error.message),
  });

  function send(event) {
    event.preventDefault();
    sendMutation.mutate();
  }

  return (
    <FadeIn className="mx-auto max-w-lg card-surface p-5 sm:p-6">
      <h1 className="page-title wrap-anywhere">Contact {organisationName}</h1>
      <p className="mt-2 text-muted-foreground">Tell us how to reach you. A phone number or an email is enough.</p>
      {/* noValidate: the server checks the values */}
      <form noValidate onSubmit={send} className="relative mt-5 space-y-4">
        {FIELDS.map(({ name, label, ...inputProps }) => (
          <label key={name} className={`${FIELD_LABEL_CLASS} space-y-2`}>
            <span>{label}</span>
            <Input {...inputProps} name={name} value={form[name]} onChange={change} disabled={sendMutation.isPending} />
          </label>
        ))}
        <label className={FIELD_LABEL_CLASS}>
          Message
          <textarea
            name="message"
            rows={4}
            value={form.message}
            onChange={change}
            disabled={sendMutation.isPending}
            className={formFieldClassName}
          />
        </label>
        {/* Only bots see and fill in this field */}
        <div aria-hidden="true" className="absolute size-px overflow-hidden opacity-0">
          <input name="topic" value={form.topic} onChange={change} tabIndex={-1} autoComplete="off" />
        </div>
        <Button type="submit" variant="primary" className="w-full" disabled={sendMutation.isPending || !canSend}>
          {sendMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
          Send
        </Button>
      </form>
    </FadeIn>
  );
}
