import { Illustration } from "@/components/shared/Illustration";

// A card without rows: one low row with a small picture beside the words (children)
export function DashboardEmpty({ picture, children }) {
  return (
    <div className="flex items-center gap-3 px-card py-3 text-muted-foreground *:[img]:mx-0 *:[img]:size-12">
      <Illustration name={picture} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
