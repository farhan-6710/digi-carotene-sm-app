import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// A password field with a button to show what was typed
export function PasswordInput({
  className,
  disabled,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);

  function handleToggleMouseDown(event) {
    // Keep focus on the input and avoid label/parent stealing the click.
    event.preventDefault();
  }

  return (
    <div className="relative">
      <Input
        type={showPassword ? "text" : "password"}
        disabled={disabled}
        className={cn("pr-10", className)}
        {...props}
      />
      <ButtonTooltip label={showPassword ? "Hide password" : "Show password"}>
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onMouseDown={handleToggleMouseDown}
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className={cn(
            "absolute top-1/2 right-1 z-10 touch-area flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground",
            "hover:bg-muted hover:text-foreground",
            "disabled:pointer-events-none disabled:opacity-50",
            "focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:outline-none",
          )}
        >
          {showPassword ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      </ButtonTooltip>
    </div>
  );
}
