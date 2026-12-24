import { useState } from "react";

import { Comment } from "@/components/tasks/Comment";
import { CommentForm } from "@/components/tasks/CommentForm";
import { Button } from "@/components/ui/button";
import { createTaskComment } from "@/services/tasks/taskCommentsService";

// A comment with its replies below it, the oldest reply first, and the Reply button
export function CommentThread({ thread, taskId, people, tasksByKey }) {
  const { root, replies, isDeleted } = thread;
  const [isReplying, setIsReplying] = useState(false);

  return (
    <li className="space-y-3 py-4">
      {isDeleted ? (
        <p className="text-muted-foreground italic">Comment deleted</p>
      ) : (
        <Comment comment={root} taskId={taskId} people={people} tasksByKey={tasksByKey} />
      )}
      {replies.length > 0 ? (
        <div className="ml-3.5 space-y-3 border-l pl-4">
          {replies.map((reply) => (
            <Comment key={reply.id} comment={reply} taskId={taskId} people={people} tasksByKey={tasksByKey} />
          ))}
        </div>
      ) : null}
      {isReplying ? (
        <div className="pl-9.5">
          <CommentForm
            taskId={taskId}
            people={people}
            label="Write a reply…"
            saveLabel="Reply"
            savedMessage="Reply added."
            save={(data) => createTaskComment(taskId, { ...data, parent_comment_id: root.id })}
            onSaved={() => setIsReplying(false)}
            onCancel={() => setIsReplying(false)}
          />
        </div>
      ) : null}
      {!isReplying && !isDeleted ? (
        <Button type="button" variant="link" size="inline" className="ml-9.5 text-xs" onClick={() => setIsReplying(true)}>
          Reply
        </Button>
      ) : null}
    </li>
  );
}
