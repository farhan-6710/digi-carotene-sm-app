import { Button } from "@/components/ui/button";

const BUTTON_LABELS = { add: "Add content", approve: "Read and approve", change: "Open and change" };

// What has to happen next with a plan, as the last row of the top card. The button is there only when the person looking
// has to act. step: from getPlanNextStep. onOpenContents: opens the first of these contents, the others follow with "Next"
export function ProductionPlanNextStep({ step, onAddContent, onOpenContents }) {
  return (
    <section aria-label="Next step" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-xs text-muted-foreground">Next step</h2>
        <p className="mt-0.5 font-medium wrap-anywhere">{step.text}</p>
      </div>
      {step.action ? (
        <Button
          type="button"
          variant="accent"
          onClick={() => (step.action === "add" ? onAddContent() : onOpenContents(step.contents))}
        >
          {BUTTON_LABELS[step.action]}
        </Button>
      ) : null}
    </section>
  );
}
