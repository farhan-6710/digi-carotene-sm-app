import { Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { companyContact } from "@/constants/shared/companyContact";
import { copyTextToClipboard } from "@/utils/shared/copyTextToClipboard";
import { showToast } from "@/utils/shared/showToast";
import { buildContactText } from "@/utils/site/contactLinks";

// Below the contact form after a click: the message is not sent yet, and what to do when no app opened.
// app: "email" or "whatsapp"
export function ContactOpened({ app, form }) {
  const isEmail = app === "email";

  const copyMessage = async () => {
    try {
      await copyTextToClipboard(buildContactText(form));
      showToast("success", "Message copied.");
    } catch {
      showToast("error", "Could not copy. Select the text above instead.");
    }
  };

  return (
    <div role="status" className="space-y-3 rounded-lg border bg-background p-4">
      <p>
        <span className="font-semibold">Not sent yet.</span> {isEmail ? "Your email app" : "WhatsApp"} should be open now. Press
        Send there.
      </p>
      <p className="text-muted-foreground">
        Nothing opened? Copy the message and send it to{" "}
        <span className="font-semibold wrap-anywhere text-foreground">
          {isEmail ? companyContact.email : companyContact.whatsApp}
        </span>
        .
      </p>
      <Button type="button" variant="outline" size="sm" onClick={copyMessage}>
        <Copy aria-hidden="true" />
        Copy message
      </Button>
    </div>
  );
}
