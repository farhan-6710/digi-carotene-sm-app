import { Link } from "react-router";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";
import { splitMentions } from "@/utils/tasks/commentMentions";
import { splitTextWithTaskKeys } from "@/utils/tasks/taskKeys";

// A task key in a comment: a link with the status the task has now, or a plain link when the task was not found
function TaskKeyLink({ taskKey, task }) {
  const to = buildTaskDetailPath(taskKey);
  if (!task) return <Link to={to} className="font-semibold underline">{taskKey}</Link>;
  return (
    <Link
      to={to}
      title={task.title}
      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-1.5 py-0.5 align-middle text-xs font-semibold text-foreground no-underline hover:bg-muted"
    >
      {taskKey}
      <StatusLabel label={TASK_STATUS_LABELS[task.status]} {...TASK_STEPS[task.status]} className="text-xs font-normal" />
    </Link>
  );
}

// The text of a comment, with the mentioned names highlighted. tasksByKey: makes task keys such as DC-12 a link.
// The client portal has none
export function CommentText({ text, names, tasksByKey }) {
  return (
    <p className="whitespace-pre-wrap wrap-anywhere">
      {splitMentions(text, names).map((piece, index) => {
        if (piece.isMention) return <span key={index} className="font-semibold text-primary">{piece.text}</span>;
        if (!tasksByKey) return piece.text;
        return splitTextWithTaskKeys(piece.text).map((part, partIndex) =>
          part.key ? <TaskKeyLink key={`${index}-${partIndex}`} taskKey={part.key} task={tasksByKey[part.key]} /> : part.text,
        );
      })}
    </p>
  );
}
