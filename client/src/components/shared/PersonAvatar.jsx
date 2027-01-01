import { useState } from "react";

import { cn } from "@/lib/utils";
import { getInitials } from "@/utils/team/teamMemberNames";

// The round picture of a person, with a quiet background behind a transparent one. Without one, or when it does not
// load, their initials
export function PersonAvatar({ name, src, className }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const shape = cn("size-8 shrink-0 rounded-full border border-input bg-muted", className);

  if (!src || src === failedSrc) {
    return (
      <span
        aria-hidden="true"
        className={cn("inline-flex items-center justify-center text-xs font-semibold text-foreground", shape)}
      >
        {getInitials(name)}
      </span>
    );
  }

  // Google refuses its profile pictures when the request says which site it comes from.
  return (
    <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailedSrc(src)} className={cn("object-cover", shape)} />
  );
}
