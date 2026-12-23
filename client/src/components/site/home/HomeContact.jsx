import { ContactDetails } from "@/components/site/home/ContactDetails";
import { ContactForm } from "@/components/site/home/ContactForm";
import { PublicSectionHeader } from "@/components/site/PublicSectionHeader";

// "Contact" on the home page: call, write or fill in the form
export function HomeContact() {
  return (
    <section id="contact" className="scroll-mt-16 border-t">
      <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div className="space-y-8">
          <PublicSectionHeader
            title="Tell us about your brand"
            text="Call, write or send a WhatsApp message. We answer during our opening hours."
          />
          <ContactDetails />
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
