import { createElement } from "react";
import { toast } from "sonner";

import { toastStyleByType } from "@/constants/shared/toastStyles";
import { friendlyErrorText } from "@/utils/shared/friendlyErrorText";

// A short message on top of the page. type: "success", "error" or "info"
export function showToast(type, message, options) {
  const style = toastStyleByType[type];
  const icon = createElement(style.icon, {
    className: `size-4 shrink-0 ${style.iconClassName}`,
  });

  const toastOptions = {
    icon,
    classNames: {
      toast: style.toastClassName,
      title: "text-sm font-medium leading-snug",
      description: "text-sm text-muted-foreground",
    },
    ...options,
  };

  if (type === "error") {
    toast.error(friendlyErrorText(message), toastOptions);
    return;
  }

  if (type === "success") {
    toast.success(message, toastOptions);
    return;
  }

  toast.info(message, toastOptions);
}
