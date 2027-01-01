import { Link } from "react-router";

import { PlanContentApprovalRow } from "@/components/production-plans/PlanContentApprovalRow";
import { PlanContentNotShotButton } from "@/components/production-plans/PlanContentNotShotButton";
import { PlanContentShootButton } from "@/components/production-plans/PlanContentShootButton";
import { Button } from "@/components/ui/button";
import { APPROVALS } from "@/constants/production-plans/approvals";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { isOpenContent, isRejected } from "@/utils/production-plans/planContentStatus";

// The three approvals of a content and, for the team, the buttons that come after them
export function PlanContentApprovals({ content, plan, access }) {
  // Who gives each approval, in the order of APPROVALS
  const people = [plan.manager?.member_name, plan.shoot_incharge?.member_name, plan.clients?.client_name];
  const isRejectedNow = isOpenContent(content) && isRejected(content);

  return (
    <section className="border-t pt-section">
      <h3 className="section-title">Approvals</h3>
      <ul className="mt-1 divide-y">
        {APPROVALS.map((approval, index) => (
          <PlanContentApprovalRow
            key={approval.name}
            content={content}
            approval={approval}
            personName={people[index]}
            canChange={access.changeableApprovals.includes(approval.name)}
            isClient={access.isClient}
          />
        ))}
      </ul>
      {/* This room stays when nothing is in it, so that an answer does not move the switches above */}
      {access.isTeam ? (
        <div className="min-h-16">
          {access.changesRejected && isRejectedNow ? (
            <p className="mb-3 text-muted-foreground">
              Ask what has to change and edit the content. Whoever rejected it then approves it above.
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <PlanContentShootButton content={content} clientId={plan.client_id} access={access} />
            <PlanContentNotShotButton content={content} access={access} />
          </div>
          {access.canOpenPosts && content.moved_to_post_id ? (
            <Button asChild variant="outline" size="sm">
              <Link to={buildPostDetailPath(content.moved_to_post_id)}>Open post</Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
