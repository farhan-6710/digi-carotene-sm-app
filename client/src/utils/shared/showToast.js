import { createElement } from "react";
import { CircleCheckIcon, InfoIcon, OctagonXIcon } from "lucide-react";
import { toast } from "sonner";

import { friendlyErrorText } from "@/utils/shared/friendlyErrorText";

const TOAST_STYLES = {
  success: { icon: CircleCheckIcon, iconClass: "text-status-done", borderClass: "border-status-done/40" },
  error: { icon: OctagonXIcon, iconClass: "text-destructive", borderClass: "border-destructive/40" },
  info: { icon: InfoIcon, iconClass: "text-primary", borderClass: "border-primary/30" },
};

// A short message on top of the page. type: "success", "error" or "info". options: go to sonner, such as an action
export function showToast(type, message, options) {
  const { icon, iconClass, borderClass } = TOAST_STYLES[type];

  toast[type](type === "error" ? friendlyErrorText(message) : message, {
    icon: createElement(icon, { className: `size-4 shrink-0 ${iconClass}` }),
    classNames: {
      toast: `${borderClass} bg-card text-foreground shadow-floating`,
      title: "text-sm font-medium leading-snug",
      description: "text-sm text-muted-foreground",
    },
    ...options,
  });
}
