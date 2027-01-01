import { FadeIn } from "@/components/shared/FadeIn";
import { FORMAT_PLURAL } from "@/constants/results/social-media/postsList";
import { formatCompact, formatPercent } from "@/utils/results/shared/formatters";
import { buildFormatResults } from "@/utils/results/social-media/overviewNumbers";

// Which format works best: reels, images or carousels, with a bar for the engagement
export function FormatResultsCard({ posts }) {
  const results = buildFormatResults(posts);
  if (results.length === 0) return null;
  const best = Math.max(...results.map((result) => result.engagement));

  return (
    <FadeIn as="section" aria-labelledby="format-results" className="card-surface px-4 py-4 sm:px-5">
      <h2 id="format-results" className="section-title">
        Best formats
      </h2>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Engagement: of the people a post reached, how many liked, commented, saved or shared it.
      </p>
      <ul className="mt-3 space-y-3">
        {results.map(({ format, count, reach, engagement }) => (
          <li key={format} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 md:grid-cols-[13rem_1fr_13rem]">
            <p>
              <span className="font-semibold">{FORMAT_PLURAL[format]}</span>{" "}
              <span className="text-xs text-muted-foreground">{count === 1 ? "1 post" : `${count} posts`}</span>
            </p>
            <div className="order-last col-span-2 h-2 overflow-hidden rounded-full bg-track md:order-none md:col-span-1">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${best > 0 ? (engagement / best) * 100 : 0}%` }}
              />
            </div>
            <p className="text-right tabular-nums">
              <span className="font-semibold">{formatPercent(engagement)}</span>{" "}
              <span className="text-xs text-muted-foreground">{formatCompact(reach)} people a post</span>
            </p>
          </li>
        ))}
      </ul>
    </FadeIn>
  );
}
