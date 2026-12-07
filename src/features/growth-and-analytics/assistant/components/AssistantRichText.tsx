import { Fragment } from "react";

import { Caret } from "@/features/growth-and-analytics/assistant/components/AssistantCaret";
import { renderInline } from "@/features/growth-and-analytics/assistant/components/assistantRichTextParts";
import { LIST_ITEM } from "@/features/growth-and-analytics/assistant/constants/assistantRichText";
import type { AssistantRichTextProps } from "@/features/growth-and-analytics/assistant/types/components";

/** Small markdown subset: paragraphs, "- " lists, bold, in-app links. */
export function AssistantRichText({
  text,
  onNavigate,
  streaming = false,
}: AssistantRichTextProps) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-2">
      {blocks.map((block, blockIndex) => {
        const lines = block.split("\n").filter((line) => line.trim());
        const caret =
          streaming && blockIndex === blocks.length - 1 ? <Caret /> : null;
        if (lines.length && lines.every((line) => LIST_ITEM.test(line))) {
          return (
            <ul
              key={blockIndex}
              className="list-disc space-y-1 pl-5 marker:text-muted-foreground"
            >
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>
                  {renderInline(
                    line.replace(LIST_ITEM, ""),
                    `${blockIndex}-${lineIndex}`,
                    onNavigate,
                  )}
                  {lineIndex === lines.length - 1 ? caret : null}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={blockIndex}>
            {lines.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 ? <br /> : null}
                {renderInline(line, `${blockIndex}-${lineIndex}`, onNavigate)}
              </Fragment>
            ))}
            {caret}
          </p>
        );
      })}
    </div>
  );
}
