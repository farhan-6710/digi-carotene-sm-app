import { createElement } from "react";
import { toast, type ExternalToast } from "sonner";

import {
  toastStyleByType,
  type ToastType,
} from "@/shared/constants/toastStyles";
import type { ActionToast } from "@/shared/types/formDialog";
import { friendlyErrorText } from "@/shared/utils/friendlyErrorText";

export function showToast(
  type: ToastType,
  message: string,
  options?: ExternalToast,
) {
  const style = toastStyleByType[type];
  const icon = createElement(style.icon, {
    className: `size-4 shrink-0 ${style.iconClassName}`,
  });

  const toastOptions: ExternalToast = {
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

/** Shows an action's result: plain text is a success toast. */
export function showActionToast(result: ActionToast) {
  if (typeof result === "string") showToast("success", result);
  else showToast(result.type, result.message);
}
