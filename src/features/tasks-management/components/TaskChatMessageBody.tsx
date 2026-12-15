import { TaskKeyChip } from "@/features/tasks-management/components/TaskKeyChip";
import type { TaskKeyInfo } from "@/features/tasks-management/types/taskKeys";
import { splitMessageWithMentions } from "@/features/tasks-management/utils/taskChatMessagePartsUtils";
import { splitTextWithTaskKeys } from "@/features/tasks-management/utils/taskKeyUtils";
import { cn } from "@/shared/lib/utils";

type TaskChatMessageBodyProps = {
  body: string;
  participantNames: string[];
  subtaskTitles: string[];
  isMine: boolean;
  /** Task keys render as chips when set (team portal only). */
  keyInfo?: Record<string, TaskKeyInfo>;
};

export function TaskChatMessageBody({ body, participantNames, subtaskTitles, isMine, keyInfo }: TaskChatMessageBodyProps) {
  const parts = splitMessageWithMentions(body, participantNames, subtaskTitles);

  return (
    <p className="whitespace-pre-wrap break-words">
      {parts.map((part, index) =>
        part.isMention ? (
          <span key={`${index}-${part.text}`} className={cn("font-semibold", isMine ? "text-primary-foreground underline" : "text-primary")}>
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
