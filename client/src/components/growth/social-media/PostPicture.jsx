import { useState } from "react";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";

// The picture of a post. Links from Instagram stop working after some time, so a missing or broken one shows an icon.
// className: the size. onBroken: runs when the picture does not load
export function PostPicture({ src, className, onBroken }) {
  const [brokenSrc, setBrokenSrc] = useState(null);

  if (!src || src === brokenSrc) {
    return (
      <span
        aria-hidden="true"
        className={cn("flex shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground", className)}
      >
        <ImageOff className="size-4" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => {
        setBrokenSrc(src);
        onBroken?.();
      }}
      className={cn("shrink-0 rounded-md bg-muted object-cover", className)}
    />
  );
}
