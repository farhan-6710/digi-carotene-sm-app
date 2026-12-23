import { TaskKeyChip } from "@/components/tasks/TaskKeyChip";
import { splitMessageWithMentions } from "@/utils/tasks/taskChatMessagePartsUtils";
import { splitTextWithTaskKeys } from "@/utils/tasks/taskKeyUtils";

// The text of a message, with mentions highlighted and task keys as links
export function TaskChatMessageBody({ body, participantNames, subtaskTitles, keyInfo }) {
  const parts = splitMessageWithMentions(body, participantNames, subtaskTitles);

  return (
    <p className="whitespace-pre-wrap wrap-anywhere">
      {parts.map((part, index) =>
        part.isMention ? (
          <span key={`${index}-${part.text}`} className="font-semibold text-primary">
            {part.text}
          </span>
        ) : (
          <span key={`${index}-${part.text.slice(0, 12)}`}>
            {(keyInfo ? splitTextWithTaskKeys(part.text) : [{ text: part.text, key: null }]).map((piece, pieceIndex) =>
              piece.key ? <TaskKeyChip key={pieceIndex} taskKey={piece.key} info={keyInfo?.[piece.key]} /> : piece.text,
            )}
          </span>
        ),
      )}
    </p>
  );
}
