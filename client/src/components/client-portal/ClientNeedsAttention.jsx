import { BellRing } from "lucide-react";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { NeedsAttentionRow } from "@/components/dashboard/NeedsAttentionRow";
import { getClientNeedsAttentionRows } from "@/utils/client-portal/clientNeedsAttention";

// The first card on Home: the plans and tasks that wait for the client, each with a button to where it is done
export function ClientNeedsAttention({ plans, tasks }) {
  return (
    <DashboardCard
      icon={BellRing}
      title="Needs attention"
      parts={[
        { name: "plans", query: plans },
        { name: "tasks", query: tasks },
      ]}
      rows={getClientNeedsAttentionRows({ plans: plans.data ?? [], tasks: tasks.data ?? [] })}
      renderRow={(row) => <NeedsAttentionRow key={`${row.kind}-${row.id}`} {...row} />}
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
