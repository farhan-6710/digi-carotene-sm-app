import { useState } from "react";

import { ImagePreviewDialog } from "@/components/results/shared/ImagePreviewDialog";
import { PostPicture } from "@/components/results/social-media/PostPicture";

const PICTURE_CLASS = "size-32 rounded-xl border sm:size-40 [&_svg]:size-8";

// The picture of a post or an ad in its top card. A click shows it large. A missing or broken one is an icon
export function ZoomPicture({ src, alt }) {
  const [isBroken, setIsBroken] = useState(false);
  const [isLarge, setIsLarge] = useState(false);

  if (!src || isBroken) return <PostPicture className={PICTURE_CLASS} />;

  return (
    <>
      <button
        type="button"
        aria-label="Show the picture larger"
        onClick={() => setIsLarge(true)}
        className="shrink-0 cursor-zoom-in self-start rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <PostPicture src={src} onBroken={() => setIsBroken(true)} className={PICTURE_CLASS} />
      </button>
      <ImagePreviewDialog open={isLarge} onOpenChange={setIsLarge} src={src} alt={alt} />
    </>
  );
}
