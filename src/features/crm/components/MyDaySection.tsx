import { MyDayRowItem } from "@/features/crm/components/MyDayRowItem";
import type { MyDaySectionsProps } from "@/features/crm/types/myDayComponents";
import { buildMyDaySections } from "@/features/crm/utils/myDayRowsUtils";

export function MyDaySections(props: MyDaySectionsProps) {
  return (
    <div className="space-y-6">
      {buildMyDaySections(props).map((section) => (
        <section key={section.title} className="space-y-2">
          <h2 className="text-sm font-semibold">{section.title}</h2>
          {section.rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">{section.empty}</p>
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {section.rows.map((row) => (
                <MyDayRowItem key={row.id} row={row} />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
