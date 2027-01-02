import { Camera, Clapperboard } from "lucide-react";

import { DetailFact } from "@/components/shared/DetailFact";
import { DetailHero } from "@/components/shared/DetailHero";
import { DetailNextStep } from "@/components/shared/DetailNextStep";
import { DetailPicture } from "@/components/shared/DetailPicture";
import { StepsBar } from "@/components/shared/StepsBar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isOpenContent } from "@/utils/production-plans/planContentStatus";
import { getPlanNextStep } from "@/utils/production-plans/productionPlanNextStep";
import { getPlanProgress, getPlanStepNames } from "@/utils/production-plans/productionPlanProgress";
import { daysAwayText, formatShootDay, isPastShoot } from "@/utils/production-plans/shootDay";

const BUTTON_LABELS = { add: "Add content", approve: "Read and approve", change: "Open and change" };

// What has to happen next with a plan, as the last row of the top card. The button is there only when the person looking
// has to act. step: from getPlanNextStep. onOpenContents: opens the first of these contents, the others follow with "Next"
function ProductionPlanNextStep({ step, onAddContent, onOpenContents }) {
  return (
    <DetailNextStep
      button={
        step.action ? (
          <Button
            type="button"
            variant="accent"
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

// The top card of a production plan: whose it is, when the shoot is, how many contents are ready and what comes next
export function ProductionPlanHero({ plan, contents, access, back, eyebrow, actions, onAddContent, onOpenContents }) {
  const progress = getPlanProgress(contents, access);
  const step = getPlanNextStep(contents, access);
  const isLate = isPastShoot(plan) && contents.some(isOpenContent);

  return (
    <DetailHero
      back={back}
      picture={<DetailPicture icon={Clapperboard} />}
      eyebrow={eyebrow}
      title={plan.plan_name}
      facts={
        <DetailFact icon={Camera} label="Shoot date">
          {plan.shoot_date ? (
            <span>
              <span className="font-semibold">{formatShootDay(plan.shoot_date)}</span>
              <span className={cn("ml-2", isLate ? "text-destructive" : "text-muted-foreground")}>{daysAwayText(plan.shoot_date)}</span>
            </span>
          ) : (
            <span className="text-muted-foreground">No shoot date yet</span>
          )}
        </DetailFact>
      }
      actions={actions}
      needsYou={step.action === "approve" || step.action === "change"}
      nextStep={<ProductionPlanNextStep step={step} onAddContent={onAddContent} onOpenContents={onOpenContents} />}
    >
      {contents.length > 0 ? (
        <StepsBar
          names={getPlanStepNames(contents)}
          done={progress.done}
          isWaiting={progress.isWaiting}
          needsYou={progress.needsYou}
        />
      ) : null}
    </DetailHero>
  );
}
