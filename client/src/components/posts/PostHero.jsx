import { CalendarClock, FileText, Pencil, Share2 } from "lucide-react";

import { PostMoreMenu } from "@/components/posts/PostMoreMenu";
import { PostNextStep } from "@/components/posts/PostNextStep";
import { PermissionLink } from "@/components/shared/PermissionLink";
import { RecordFact } from "@/components/shared/RecordFact";
import { RecordHero } from "@/components/shared/RecordHero";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { StepsBar } from "@/components/shared/StepsBar";
import { Button } from "@/components/ui/button";
import { postTypeLabels, statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { getLateNote, wasPostedLate } from "@/utils/posts/lateNote";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { getPostTitle } from "@/utils/posts/postNames";

const STEP_NAMES = ["Editing", "Approval", "Scheduled", "Posted"];

// The top card of a post: what it is, when it goes out and where, how far it is and what comes next
export function PostHero({ post, back, canUpdate, onEdit, onDeleted }) {
  const lateNote = getLateNote(post);
  const isPosted = post.status === "posted";
  const plannedDay = toDayAndTimeText(post.to_be_posted_date, post.to_be_posted_time);
  const { done, isWaiting } = POST_STEPS[post.status];

  return (
    <RecordHero
      back={back}
      picture={<RecordPicture icon={FileText} />}
      eyebrow={
        <>
          {postTypeLabels[post.post_type]} ·{" "}
          <PermissionLink permission="projects.read" to={buildProjectDetailPath(post.project_id)}>
            {post.project_name?.trim() || "Project"}
          </PermissionLink>
        </>
      }
      title={getPostTitle(post)}
      facts={
        <>
          <RecordFact icon={CalendarClock} label={isPosted ? "Posted on" : "Planned date"}>
            <span className="flex flex-wrap gap-x-2">
              <span className="font-semibold">
                {isPosted ? `Posted ${toDayAndTimeText(post.posted_date, post.posted_time)}` : plannedDay}
              </span>
              {lateNote ? <span className="font-semibold text-destructive">{lateNote}</span> : null}
              {isPosted ? (
                <span className="text-muted-foreground">
                  {wasPostedLate(post) ? "Later than planned: " : "Planned for "}
                  {plannedDay}
                </span>
              ) : null}
            </span>
          </RecordFact>
          <RecordFact icon={Share2} label="Platforms">
            {(post.socials ?? []).join(", ") || <span className="text-muted-foreground">No platform yet</span>}
          </RecordFact>
        </>
      }
      actions={
        <>
          {canUpdate ? (
            <Button type="button" variant="outline" onClick={onEdit}>
              <Pencil aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Edit</span>
            </Button>
          ) : null}
          <PostMoreMenu post={post} onDeleted={onDeleted} />
        </>
      }
      nextStep={<PostNextStep post={post} canUpdate={canUpdate} />}
    >
      <StepsBar names={STEP_NAMES} currentName={statusLabels[post.status]} done={done} isWaiting={isWaiting} />
    </RecordHero>
  );
}
