import { useState } from "react";

import { ImagePreviewModal } from "@/components/growth/detail/ImagePreviewModal";
import { FadeIn } from "@/components/shared/FadeIn";
import { summaryOrDash } from "@/utils/growth/shared/detailStatFormat";

// What people see: the picture and the words of a Meta ad. A click on the picture shows it large
export function AdCreativeCard({ ad }) {
  const [isLarge, setIsLarge] = useState(false);

  return (
    <FadeIn as="section" className="raised-card p-4 sm:p-5">
      <h2 className="section-title">What people see</h2>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row">
        {ad.thumbnail_url ? (
          <>
            <button
              type="button"
              aria-label="Show the picture large"
              onClick={() => setIsLarge(true)}
              className="shrink-0 cursor-pointer self-start rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <img src={ad.thumbnail_url} alt="" className="size-40 rounded-lg border object-cover" />
            </button>
            <ImagePreviewModal open={isLarge} onOpenChange={setIsLarge} src={ad.thumbnail_url} alt={ad.name} />
          </>
        ) : null}
        <dl className="min-w-0 space-y-4">
          <div>
            <dt className="text-xs text-muted-foreground">Headline</dt>
            <dd className="mt-0.5 font-semibold wrap-anywhere">{summaryOrDash(ad.headline)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Text</dt>
            <dd className="mt-0.5 whitespace-pre-line wrap-anywhere">{summaryOrDash(ad.primary_text)}</dd>
          </div>
        </dl>
      </div>
    </FadeIn>
  );
}
