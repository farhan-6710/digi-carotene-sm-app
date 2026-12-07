import { splitMessageWithMentions } from "@/features/tasks-management/utils/taskChatMessagePartsUtils";
import { cn } from "@/shared/lib/utils";

type TaskChatMessageBodyProps = {
  body: string;
  participantNames: string[];
  subtaskTitles: string[];
  isMine: boolean;
};

export function TaskChatMessageBody({
  body,
  participantNames,
  subtaskTitles,
  isMine,
}: TaskChatMessageBodyProps) {
  const parts = splitMessageWithMentions(body, participantNames, subtaskTitles);

  return (
    <p className="whitespace-pre-wrap break-words">
      {parts.map((part, index) =>
        part.isMention ? (
          <span
            key={`${index}-${part.text}`}
            className={cn(
              "font-semibold",
              isMine ? "text-primary-foreground underline" : "text-primary",
            )}
          >
            {part.text}
          </span>
        ) : (
          <span key={`${index}-${part.text.slice(0, 12)}`}>{part.text}</span>
        ),
      )}
    </p>
  );
}
