import { UsualText } from "@/components/results/social-media/UsualText";
import { SectionCard } from "@/components/shared/SectionCard";
import { formatCompact, formatPercent } from "@/utils/results/shared/formatters";
import { TABLE_HEADER_CLASS } from "@/constants/shared/tableHeader";
import { cn } from "@/lib/utils";

const NUMBERS = [
  { id: "reach", label: "Reach", format: formatCompact },
  { id: "engagementRate", label: "Engagement", format: formatPercent },
  { id: "views", label: "Views", format: formatCompact },
  { id: "likes", label: "Likes", format: formatCompact },
  { id: "comments", label: "Comments", format: formatCompact },
  { id: "saves", label: "Saves", format: formatCompact },
  { id: "shares", label: "Shares", format: formatCompact },
  { id: "reposts", label: "Reposts", format: formatCompact },
];

// Every number of a post, next to what the other posts usually get. usual: null when there is nothing to compare with
export function PostNumbersCard({ post, usual }) {
  return (
    <SectionCard
      title="All numbers"
      description={usual ? `Usual is what a typical post of this account gets, based on ${usual.count} other posts.` : null}
    >
      {/* The table reaches the edges of the card */}
      <div className="-m-card">
        <table className="w-full tabular-nums [&_:is(td,th):first-child]:pl-card [&_:is(td,th):last-child]:pr-card">
          <thead>
            <tr className={cn("border-b text-right", TABLE_HEADER_CLASS)}>
              <th className="py-2 text-left">Metric</th>
              <th className="py-2">This post</th>
              {usual ? <th className="py-2">Usual</th> : null}
              {usual ? <th className="py-2">Difference</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y">
            {NUMBERS.map((number) => (
              <NumberRow key={number.id} number={number} post={post} usual={usual} />
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

// One number of the post, the usual one and the difference
function NumberRow({ number, post, usual }) {
  const { id, label, format } = number;

  return (
    <tr className="text-right">
      <th scope="row" className="py-2 text-left font-normal">{label}</th>
      <td className="py-2 font-semibold">{format(post[id])}</td>
      {usual ? <td className="py-2 text-muted-foreground">{format(usual[id])}</td> : null}
      {usual ? (
        <td className="py-2">
          <UsualText now={post[id]} usual={usual[id]} />
        </td>
      ) : null}
    </tr>
  );
}
