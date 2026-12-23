import { FadeIn } from "@/components/shared/FadeIn";
import { MessageCard } from "@/components/site/MessageCard";

// Shown to a guest whose share link opens nothing
export function ShareLinkNotValid() {
  return (
    <FadeIn className="mx-auto max-w-md">
      <MessageCard
        picture="link-not-valid"
        title="This link does not work"
        text="It may be cut off or no longer in use. Ask the person who sent it for a new one."
      />
    </FadeIn>
  );
}
