import { FadeIn } from "@/components/shared/FadeIn";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { gapStatusLabel } from "@/utils/results/learning/gapStatus";
import { mainNumberText, otherNumberGroups } from "@/utils/results/learning/learningWords";

// How the campaign, ad set or ad does, in plain words: the main number first, then what is good and what is not
export function LearningVerdictCard({ view }) {
  const main = view.kpis.find((kpi) => kpi.primary);

  return (
    <FadeIn as="section" className="space-y-4 card-surface p-4 sm:p-5">
      <div className="space-y-1.5">
        <h2 className="section-title">
          <StatusLabel label={gapStatusLabel(main.status)} isOn={main.status === "on_track"} className="text-[length:inherit]" />
        </h2>
        <p>{mainNumberText(view)}</p>
      </div>

      <dl className="space-y-3 border-t pt-4">
        {otherNumberGroups(view.kpis).map((group) => (
          <div key={group.status}>
            <dt className="text-xs text-muted-foreground">{group.title}</dt>
            <dd className="mt-0.5">{group.items.join(" · ")}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        On track: up to 10% worse. A bit behind: up to 25% worse. Far behind: more than that.
      </p>
    </FadeIn>
  );
}
