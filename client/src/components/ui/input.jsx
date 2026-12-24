import { cn } from "@/lib/utils"

// size: "default" is 36 px, "sm" 31 px, as in Button
function Input({ className, type, size = "default", ...props }) {
  return (
    <input
      type={type}
      data-slot="input"
      data-size={size}
      className={cn(
        "h-10 data-[size=sm]:h-8.5 w-full min-w-0 px-3 file:mr-3 file:inline-flex file:h-full file:border-0 file:bg-transparent file:text-sm file:font-semibold file:text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        "rounded-md border border-border bg-card text-base font-normal text-foreground transition-colors outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 sm:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
