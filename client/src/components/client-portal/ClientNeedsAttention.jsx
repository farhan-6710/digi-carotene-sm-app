import { BellRing } from "lucide-react";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { NeedsYouRow } from "@/components/dashboard/NeedsAttentionRow";
import { getClientNeedsYouRows } from "@/utils/client-portal/clientNeedsAttention";

// The first card on Home: the plans and tasks that wait for the client, each with a button to where it is done
export function ClientNeedsYou({ plans, tasks }) {
  return (
    <DashboardCard
      icon={BellRing}
      title="Needs attention"
      parts={[
        { name: "plans", query: plans },
        { name: "tasks", query: tasks },
      ]}
      rows={getClientNeedsYouRows({ plans: plans.data ?? [], tasks: tasks.data ?? [] })}
      renderRow={(row) => <NeedsYouRow key={`${row.kind}-${row.id}`} {...row} />}
      emptyPicture="all-caught-up"
      empty={
        <div>
          <p className="font-semibold text-foreground">Nothing waits for you</p>
          <p>We will ask you here when we need your answer.</p>
        </div>
      }
    />
  );
}
