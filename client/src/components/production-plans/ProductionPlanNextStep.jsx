import { DetailNextStep } from "@/components/shared/DetailNextStep";
import { Button } from "@/components/ui/button";

const BUTTON_LABELS = { add: "Add content", approve: "Read and approve", change: "Open and change" };

// What has to happen next with a plan, as the last row of the top card. The button is there only when the person looking
// has to act. step: from getPlanNextStep. onOpenContents: opens the first of these contents, the others follow with "Next"
export function ProductionPlanNextStep({ step, onAddContent, onOpenContents }) {
  return (
    <DetailNextStep
      button={
        step.action ? (
          <Button
            type="button"
            variant="primary"
            onClick={() => (step.action === "add" ? onAddContent() : onOpenContents(step.contents))}
          >
            {BUTTON_LABELS[step.action]}
          </Button>
        ) : null
      }
    >
      {step.text}
    </DetailNextStep>
  );
}
