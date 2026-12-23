import { describe, expect, test } from "vitest";

import { companyContact } from "@/constants/shared/companyContact";
import { buildContactText, buildEmailHref, buildWhatsAppHref } from "@/utils/site/contactLinks";

const form = { name: " Asha & Co ", topic: "Partnership", message: " Hello?\nLine two " };

describe("the message of the contact form", () => {
  test("has the topic, the message and the name", () => {
    expect(buildContactText(form)).toBe("Topic: Partnership\n\nHello?\nLine two\n\nAsha & Co");
  });

  test("goes to the agency by email, with special characters kept", () => {
    const url = new URL(buildEmailHref(form));
    expect(url.pathname).toBe(companyContact.email);
    expect(url.searchParams.get("subject")).toBe("Partnership (Asha & Co)");
    expect(url.searchParams.get("body")).toBe(buildContactText(form));
  });

  test("goes to WhatsApp with the same text", () => {
    const url = new URL(buildWhatsAppHref(form));
    expect(url.host).toBe("wa.me");
    expect(url.searchParams.get("text")).toBe(buildContactText(form));
  });
});
