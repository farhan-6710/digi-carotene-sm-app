import { Camera, Clapperboard } from "lucide-react";

import { PlanNextStep } from "@/components/production-plans/PlanNextStep";
import { RecordFact } from "@/components/shared/RecordFact";
import { RecordHero } from "@/components/shared/RecordHero";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { StepsBar } from "@/components/shared/StepsBar";
import { cn } from "@/lib/utils";
import { isOpenContent } from "@/utils/production-plans/planContentStatus";
import { getPlanNextStep } from "@/utils/production-plans/planNextStep";
import { getPlanProgress, getPlanStepNames } from "@/utils/production-plans/planProgress";
import { daysAwayText, formatShootDay, isPastShoot } from "@/utils/production-plans/shootDay";

// The top card of a production plan: whose it is, when the shoot is, how many contents are ready and what comes next
export function PlanHero({ plan, contents, access, back, eyebrow, actions, onAddContent, onOpenContents }) {
  const progress = getPlanProgress(contents, access);
  const step = getPlanNextStep(contents, access);
  const isLate = isPastShoot(plan) && contents.some(isOpenContent);

  return (
    <RecordHero
      back={back}
      picture={<RecordPicture icon={Clapperboard} />}
      eyebrow={eyebrow}
      title={plan.plan_name}
      facts={
        <RecordFact icon={Camera} label="Shoot date">
          {plan.shoot_date ? (
            <span>
              <span className="font-semibold">{formatShootDay(plan.shoot_date)}</span>
              <span className={cn("ml-2", isLate ? "text-destructive" : "text-muted-foreground")}>{daysAwayText(plan.shoot_date)}</span>
            </span>
          ) : (
            <span className="text-muted-foreground">No shoot date yet</span>
          )}
        </RecordFact>
      }
      actions={actions}
      needsYou={step.action === "approve" || step.action === "change"}
      nextStep={<PlanNextStep step={step} onAddContent={onAddContent} onOpenContents={onOpenContents} />}
    >
      {contents.length > 0 ? (
        <StepsBar
          names={getPlanStepNames(contents)}
          done={progress.done}
          isWaiting={progress.isWaiting}
          needsYou={progress.needsYou}
        />
      ) : null}
    </RecordHero>
  );
}
