import { FadeIn } from "@/components/shared/FadeIn";
import { LogoLink } from "@/components/site/LogoLink";

// A page with only the logo and one card in the middle: signing in, access pending, and pages that did not open.
// children: the card, and what stands below it
export function LogoPage({ children }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-background px-4 py-10 text-foreground">
      <FadeIn kind="heading">
        <LogoLink />
      </FadeIn>
      <FadeIn className="w-full max-w-md space-y-6">{children}</FadeIn>
    </main>
  );
}
