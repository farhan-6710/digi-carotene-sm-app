import { Fragment } from "react";

import { AssistantCaret } from "@/components/assistant/AssistantCaret";
import { renderInline } from "@/components/assistant/assistantRichTextParts";
import { LIST_ITEM } from "@/constants/assistant/assistantRichText";

// Small markdown subset: paragraphs, "- " lists, bold, in-app links
export function AssistantRichText({
  text,
  onNavigate,
  streaming = false,
}) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-2">
      {blocks.map((block, blockIndex) => {
        const lines = block.split("\n").filter((line) => line.trim());
        const caret =
          streaming && blockIndex === blocks.length - 1 ? <AssistantCaret /> : null;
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
