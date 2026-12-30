import { UsualText } from "@/components/results/social-media/UsualText";
import { SectionCard } from "@/components/shared/SectionCard";
import { formatCompact, formatPercent } from "@/utils/results/shared/formatters";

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
      <table className="w-full tabular-nums">
        <thead className="text-xs text-muted-foreground">
          <tr className="border-b text-right">
            <th className="py-2 text-left font-normal">Metric</th>
            <th className="py-2 font-normal">This post</th>
            {usual ? <th className="py-2 font-normal">Usual</th> : null}
            {usual ? <th className="py-2 font-normal">Difference</th> : null}
          </tr>
        </thead>
        <tbody className="divide-y">
          {NUMBERS.map(({ id, label, format }) => (
            <tr key={id} className="text-right">
              <th scope="row" className="py-2.5 text-left font-normal">{label}</th>
              <td className="py-2.5 font-semibold">{format(post[id])}</td>
              {usual ? <td className="py-2.5 text-muted-foreground">{format(usual[id])}</td> : null}
              {usual ? (
                <td className="py-2.5">
                  <UsualText now={post[id]} usual={usual[id]} />
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </SectionCard>
  );
}
