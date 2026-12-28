import { LeadOpenItem } from "@/components/leads/LeadOpenItem";
import { SectionCard } from "@/components/shared/SectionCard";

// What else is planned with a lead, after the next step in the top card. Without onCloseItem they can only be read
export function LeadOpenItems({ items, onCloseItem }) {
  return (
    <SectionCard title="Other open activities" count={items.length}>
      <ul className="divide-y">
        {items.map((item) => (
          <li key={item.id} className="py-3 first:pt-0 last:pb-0">
            <LeadOpenItem item={item} onDone={onCloseItem && (() => onCloseItem(item))} />
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
