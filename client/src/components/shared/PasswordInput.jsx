import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// A password field with a button to show what was typed. The other props go to the input
export function PasswordInput({ disabled, ...props }) {
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;
  const label = isShown ? "Hide password" : "Show password";

  return (
    <div className="relative">
      <Input type={isShown ? "text" : "password"} disabled={disabled} className="pr-9" {...props} />
      <ButtonTooltip label={label}>
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          // Keep the focus in the field
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setIsShown(!isShown)}
          aria-label={label}
          className={cn(
            "absolute top-1/2 right-0.5 z-10 touch-area flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground",
            "hover:bg-accent hover:text-foreground",
            "disabled:pointer-events-none disabled:opacity-50",
            "focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:outline-none",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </button>
      </ButtonTooltip>
    </div>
  );
}
