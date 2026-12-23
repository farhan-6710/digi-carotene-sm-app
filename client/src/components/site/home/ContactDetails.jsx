import { Copy } from "lucide-react";

import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/ui/button";
import { CONTACT_DETAILS } from "@/constants/site/contact";
import { copyTextToClipboard } from "@/utils/shared/copyTextToClipboard";
import { showToast } from "@/utils/shared/showToast";

// Email, phone, WhatsApp, address and opening hours. A tap calls or writes, the button next to it copies
export function ContactDetails() {
  const copy = async ({ label, value }) => {
    try {
      await copyTextToClipboard(value);
      showToast("success", `${label} copied.`);
    } catch {
      showToast("error", "Could not copy. Select the text instead.");
    }
  };

  return (
    <FadeIn as="dl" className="divide-y">
      {CONTACT_DETAILS.map((detail) => (
        <div key={detail.label} className="flex items-center gap-4 py-3">
          <detail.icon className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <dt className="text-xs text-muted-foreground">{detail.label}</dt>
            <dd className="mt-0.5 wrap-anywhere">
              {detail.href ? (
                <a href={detail.href} className="relative touch-area font-semibold hover:underline">
                  {detail.value}
                </a>
              ) : (
                detail.value
              )}
            </dd>
          </div>
          {detail.canCopy ? (
            <Button type="button" variant="ghost" size="icon-sm" onClick={() => copy(detail)} aria-label={`Copy ${detail.label}`}>
              <Copy aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      ))}
    </FadeIn>
  );
}
