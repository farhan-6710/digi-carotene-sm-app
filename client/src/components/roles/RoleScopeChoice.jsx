import { useId } from "react";

// How far an action goes: everything, or only what is theirs. action: from SCREENS, with the words of both choices
export function RoleScopeChoice({ action, value, onChange }) {
  const name = useId();

  return (
    <div role="radiogroup" aria-label={action.label} className="flex flex-wrap gap-x-5">
      {["all", "own"].map((scope) => (
        <label key={scope} className="flex min-h-9 cursor-pointer items-center gap-2 text-sm">
          <input
            type="radio"
            name={name}
            checked={value === scope}
            onChange={() => onChange(scope)}
            className="size-4 shrink-0 cursor-pointer accent-primary"
          />
          {action[scope]}
        </label>
      ))}
    </div>
  );
}
