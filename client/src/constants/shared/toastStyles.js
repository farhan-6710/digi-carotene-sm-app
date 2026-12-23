import { CircleCheckIcon, InfoIcon, OctagonXIcon } from "lucide-react";

export const toastStyleByType = {
  success: {
    icon: CircleCheckIcon,
    toastClassName:
      "border-status-done/40 bg-card text-foreground shadow-floating",
    iconClassName: "text-status-done",
  },
  error: {
    icon: OctagonXIcon,
    toastClassName:
      "border-destructive/40 bg-card text-foreground shadow-floating",
    iconClassName: "text-destructive",
  },
  info: {
    icon: InfoIcon,
    toastClassName:
      "border-primary/30 bg-card text-foreground shadow-floating",
    iconClassName: "text-primary",
  },
};

// One toast for any option list that fails to load (several lists can fail at once).
export const LIST_LOAD_ERROR_TOAST = {
  id: "list-load-error",
  message: "Could not load the options. Close and open the list to try again.",
};
