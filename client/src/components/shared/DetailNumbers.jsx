import { Link } from "react-router";

import { cn } from "@/lib/utils";

// The few numbers that say how a record is doing, side by side inside DetailHero.
// numbers: { label, value, hint, isBad, href }. isBad: red, for what is late. href: the page the number opens
export function DetailNumbers({ numbers }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-4 @2xl:auto-cols-fr @2xl:grid-flow-col @2xl:grid-cols-none">
      {numbers.map(({ label, value, hint, isBad, href }) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className={cn("mt-0.5 section-title tabular-nums wrap-anywhere", isBad && "text-destructive")}>
            {href ? (
              <Link to={href} className="underline decoration-1 underline-offset-4 hover:decoration-2">
                {value}
              </Link>
            ) : (
              value
            )}
          </dd>
          {hint ? <dd className="text-xs text-muted-foreground wrap-anywhere">{hint}</dd> : null}
        </div>
      ))}
    </dl>
  );
}
