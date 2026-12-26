import { useId } from "react";

// How far an action goes: everything, or only what is theirs. action: from SCREENS, with the words of both choices
export function RoleScopeChoice({ action, value, onChange }) {
  const name = useId();

  return (
    <div role="radiogroup" aria-label={action.label} className="flex flex-wrap gap-x-5">
      {["all", "own"].map((scope) => (
        <label key={scope} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm sm:min-h-9">
          <input
            type="radio"
            name={name}
            checked={value === scope}
            onChange={() => onChange(scope)}
            className="size-4.5 shrink-0 cursor-pointer appearance-none rounded-full border border-muted-foreground/60 bg-card transition-colors outline-none hover:border-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background checked:border-5 checked:border-primary checked:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          />
          {action[scope]}
        </label>
      ))}
    </div>
  );
}
