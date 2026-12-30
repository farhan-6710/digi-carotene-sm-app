import { Slot } from "radix-ui";

import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/utils/shared/buttonVariants";

// The name of a button that shows only an icon: its title, or else its aria-label. With asChild the link inside can have them
function getIconName({ title, "aria-label": label, children }, asChild) {
  const link = asChild ? children.props : {};
  return title ?? link.title ?? label ?? link["aria-label"];
}

// hasTooltip: a button with only an icon shows its name on hover. false when it shows a text, such as a day
function Button({
  className,
  variant = "primary",
  size = "default",
  asChild = false,
  hasTooltip = size.startsWith("icon"),
  title,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "button";

  const tooltip = hasTooltip ? getIconName({ title, ...props }, asChild) : null;

  const button = (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
      title={tooltip ? undefined : title}
    />
  );

  return tooltip ? <ButtonTooltip label={tooltip}>{button}</ButtonTooltip> : button;
}

export { Button };
