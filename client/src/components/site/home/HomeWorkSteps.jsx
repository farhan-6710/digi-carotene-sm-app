import { FadeIn } from "@/components/shared/FadeIn";
import { WORK_STEPS } from "@/constants/site/home";
import { cn } from "@/lib/utils";

// The cut bar of a step, filled up to it
function StepBar({ stepIndex }) {
  return (
    <span aria-hidden="true" className="flex gap-1">
      {WORK_STEPS.map(({ title }, index) => (
        <span
          key={title}
          className={cn(
            "h-2.5 w-7 first:rounded-l-full last:rounded-r-full",
            index <= stepIndex ? "bg-primary-foreground" : "bg-primary-foreground/30",
          )}
        />
      ))}
    </span>
  );
}

// "How we work" on the home page: four steps, with the cut bar filled up to each step
export function HomeWorkSteps() {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <FadeIn as="h2" className="text-2xl leading-tight font-semibold text-balance sm:text-3xl">
          From the first idea to the result
        </FadeIn>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {WORK_STEPS.map(({ title, text }, index) => (
            <FadeIn as="li" key={title}>
              <StepBar stepIndex={index} />
              <h3 className="mt-4 section-title">{`${index + 1}. ${title}`}</h3>
              <p className="mt-1.5 max-w-xs leading-relaxed max-sm:text-pretty">{text}</p>
            </FadeIn>
          ))}
        </ol>
      </div>
    </section>
  );
}
