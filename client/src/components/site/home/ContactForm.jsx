import { useState } from "react";
import { Mail, MessageCircle } from "lucide-react";

import { FadeIn } from "@/components/shared/FadeIn";
import { ContactOpened } from "@/components/site/home/ContactOpened";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { CONTACT_TOPICS } from "@/constants/site/contact";
import { buildEmailHref, buildWhatsAppHref } from "@/utils/site/contactLinks";

// The contact form of the home page. It only fills in a message in the visitor's own email app or WhatsApp;
// nothing is sent from here, so the text stays until they leave the page
export function ContactForm() {
  const [form, setForm] = useState({ name: "", topic: CONTACT_TOPICS[0], message: "" });
  const [openedApp, setOpenedApp] = useState(null);
  const changeField = (field, value) => setForm({ ...form, [field]: value });

  const openApp = (event) => {
    event.preventDefault();
    const app = event.nativeEvent.submitter?.value ?? "email";
    if (app === "whatsapp") window.open(buildWhatsAppHref(form), "_blank", "noopener");
    else window.location.href = buildEmailHref(form);
    setOpenedApp(app);
  };

  return (
    <FadeIn as="form" onSubmit={openApp} className="space-y-5 self-start raised-card p-4 sm:p-6">
      <div className="space-y-2">
        <Label htmlFor="contact-name">Your name</Label>
        <Input
          id="contact-name"
          autoComplete="name"
          required
          pattern=".*\S.*"
          title="Your name"
          value={form.name}
          onChange={(event) => changeField("name", event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-topic">What is it about?</Label>
        <Select value={form.topic} onValueChange={(topic) => changeField("topic", topic)}>
          <SelectTrigger id="contact-topic" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONTACT_TOPICS.map((topic) => (
              <SelectItem key={topic} value={topic}>
                {topic}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="contact-message">Your message</Label>
        <textarea
          id="contact-message"
          required
          rows={5}
          value={form.message}
          onChange={(event) => changeField("message", event.target.value)}
          placeholder="Your brand, your goal, and how we can reach you"
          className={formFieldClassName}
        />
      </div>

      <div className="space-y-3">
        <p className="text-muted-foreground">
          The buttons open your own email app or WhatsApp with this message filled in. You press Send there.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="submit" name="app" value="email" variant="accent" className="sm:flex-1">
            <Mail aria-hidden="true" />
            Open in email app
          </Button>
          <Button type="submit" name="app" value="whatsapp" variant="outline" className="sm:flex-1">
            <MessageCircle aria-hidden="true" />
            Open in WhatsApp
          </Button>
        </div>
      </div>
      {openedApp ? <ContactOpened app={openedApp} form={form} /> : null}
    </FadeIn>
  );
}
