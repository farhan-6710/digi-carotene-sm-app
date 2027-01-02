import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useReducedMotion } from "framer-motion";

import { AssistantTable } from "@/components/assistant/AssistantTable";
import { IN_APP_LINK, LINK_OR_BOLD } from "@/constants/assistant/answerText";
import { getAnswerBlocks } from "@/utils/assistant/answerBlocks";

// The rest of the text is shown within about half a second
const CATCH_UP_FRAMES = 30;

// Shows a text a few letters at a time, so the pieces of an answer read as typing. A text that is not new is there at
// once, and so is every text with reduced motion
function useTypewriter(text, isNew) {
  const isReduced = useReducedMotion();
  const [length, setLength] = useState(isNew ? 0 : text.length);

  useEffect(() => {
    if (isReduced || length >= text.length) return;
    const frame = requestAnimationFrame(() => setLength(length + Math.ceil((text.length - length) / CATCH_UP_FRAMES)));
    return () => cancelAnimationFrame(frame);
  }, [isReduced, length, text.length]);

  return isReduced ? text : text.slice(0, length);
}

// A line of an answer with its bold words, and its links to pages of this app. A link to another website is only text
function renderLine(line, onNavigate) {
  const parts = [];
  let end = 0;
  for (const match of line.matchAll(LINK_OR_BOLD)) {
    const [whole, label, href, bold] = match;
    parts.push(line.slice(end, match.index));
    end = match.index + whole.length;
    if (bold) {
      parts.push(<strong key={match.index} className="font-semibold">{renderLine(bold, onNavigate)}</strong>);
    } else if (IN_APP_LINK.test(href)) {
      parts.push(
        <Link key={match.index} to={href} onClick={onNavigate} className="text-primary underline underline-offset-4">
          {label}
        </Link>,
      );
    } else {
      parts.push(label);
    }
  }
  return [...parts, line.slice(end)];
}

// One answer of Pulse: paragraphs, small headings, lists and tables, over the whole width so that tables fit.
// A new one appears as if it is being typed
export function AssistantAnswer({ message, isNew, onNavigate }) {
  const text = useTypewriter(message.text, isNew);
  const show = (line) => renderLine(line, onNavigate);

  return (
    <div className="space-y-3 leading-relaxed wrap-anywhere">
      {getAnswerBlocks(text).map((block, index) => {
        if (block.type === "table") return <AssistantTable key={index} head={block.head} rows={block.rows} renderCell={show} />;
        if (block.type === "heading") return <h3 key={index} className="font-semibold">{show(block.lines[0])}</h3>;
        if (block.type === "paragraph") {
          return <p key={index} className="whitespace-pre-line">{show(block.lines.join("\n"))}</p>;
        }
        const List = block.type === "numbers" ? "ol" : "ul";
        return (
          <List
            key={index}
            start={block.start}
            className={`space-y-1.5 pl-5 marker:text-muted-foreground ${List === "ol" ? "list-decimal" : "list-disc"}`}
          >
            {block.lines.map((line, lineIndex) => <li key={lineIndex}>{show(line)}</li>)}
          </List>
        );
      })}
    </div>
  );
}
