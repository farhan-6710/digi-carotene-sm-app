import { Illustration } from "@/components/shared/Illustration";
import { Button } from "@/components/ui/button";
import { usePageInfo } from "@/hooks/site/usePageInfo";

// Takes the place of a form after an email was sent. text: what the email is for. onBack: shows the form again
export function CheckYourInbox({ email, text, onBack }) {
  usePageInfo("Check your inbox");

  return (
    <div role="status" className="space-y-4 text-center">
      <Illustration name="check-your-inbox" />
      <h1 className="page-title">Check your inbox</h1>
      <p className="font-semibold wrap-anywhere">{email}</p>
      <p className="text-pretty text-muted-foreground">{text}</p>
      <p className="text-pretty text-muted-foreground">Nothing there after a few minutes? Look in your spam folder.</p>
      <Button type="button" variant="outline" className="w-full" onClick={onBack}>
        Use another email
      </Button>
    </div>
  );
}
