import {
  CircleCheckIcon,
  InfoIcon,
  OctagonXIcon,
  type LucideIcon,
} from "lucide-react";

export type ToastType = "success" | "error" | "info";

type ToastStyleConfig = {
  icon: LucideIcon;
  toastClassName: string;
  iconClassName: string;
};

export const toastStyleByType: Record<ToastType, ToastStyleConfig> = {
  success: {
    icon: CircleCheckIcon,
    toastClassName:
      "border-status-posted/40 bg-card text-foreground shadow-md",
    iconClassName: "text-status-posted",
  },
  error: {
    icon: OctagonXIcon,
    toastClassName:
      "border-destructive/40 bg-card text-foreground shadow-md",
    iconClassName: "text-destructive",
  },
  info: {
    icon: InfoIcon,
    toastClassName:
      "border-primary/30 bg-card text-foreground shadow-md",
    iconClassName: "text-primary",
  },
};

/** One toast for any option list that fails to load (several lists can fail at once). */
export const LIST_LOAD_ERROR_TOAST = {
  id: "list-load-error",
  message: "Could not load the options. Close and open the list to try again.",
} as const;
