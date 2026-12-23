import { Illustration } from "@/components/shared/Illustration";
import { Button } from "@/components/ui/button";

// Takes the place of a form after an email was sent. onBack: shows the form again
export function CheckYourInbox({ message, onBack }) {
  return (
    <div role="status" className="space-y-4 text-center">
      <Illustration name="check-your-inbox" />
      <p>{message}</p>
      <Button type="button" variant="outline" onClick={onBack}>
        Use another email
      </Button>
    </div>
  );
}
