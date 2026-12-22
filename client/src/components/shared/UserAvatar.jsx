import { useState } from "react";

import { cn } from "@/lib/utils";

/** A person's picture, or their initials when there is no picture or it cannot load. */
export function UserAvatar({ src, initials, alt, className, initialsClassName }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || src === failedSrc) {
    return (
      <span className={cn("flex items-center justify-center font-semibold text-primary", className, initialsClassName)}>
        {initials}
      </span>
    );
  }

  // Google refuses its profile pictures when the request says which site it comes from.
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={cn("object-cover", className)}
    />
  );
}
