import { TaskKeyChip } from "@/components/tasks/TaskKeyChip";
import { splitMentions } from "@/utils/tasks/commentMentions";
import { splitTextWithTaskKeys } from "@/utils/tasks/taskKeyUtils";

// The text of a comment, with the mentioned names highlighted. tasksByKey: makes task keys such as DC-12 a link.
// The client portal has none
export function CommentText({ text, names, tasksByKey }) {
  return (
    <p className="whitespace-pre-wrap wrap-anywhere">
      {splitMentions(text, names).map((piece, index) => {
        if (piece.isMention) return <span key={index} className="font-semibold text-primary">{piece.text}</span>;
        if (!tasksByKey) return piece.text;
        return splitTextWithTaskKeys(piece.text).map((part, partIndex) =>
          part.key ? <TaskKeyChip key={`${index}-${partIndex}`} taskKey={part.key} info={tasksByKey[part.key]} /> : part.text,
        );
      })}
    </p>
  );
}
