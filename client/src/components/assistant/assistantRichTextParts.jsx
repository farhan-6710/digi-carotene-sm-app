import { Link } from "react-router";

import {
  CHAR_CLASS,
  IN_APP_LINK,
  INLINE,
  WORD_CLASS,
} from "@/constants/assistant/assistantRichText";

function renderWords(text, keyPrefix) {
  let offset = 0;
  return text.split(/(\s+)/).map((token) => {
    const start = offset;
    offset += token.length;
    if (!token || /^\s+$/.test(token)) return token;
    return (
      <span
        key={`${keyPrefix}-${start}`}
        className="inline-block whitespace-nowrap"
      >
        {Array.from(token, (char, index) => (
          <span key={index} className={CHAR_CLASS}>
            {char}
          </span>
        ))}
      </span>
    );
  });
}

// A line of an answer with its bold words and its links to pages of this app
export function renderInline(text, keyPrefix, onNavigate) {
  const nodes = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0;
    if (index > last) {
      nodes.push(...renderWords(text.slice(last, index), `${keyPrefix}-${last}`));
    }
    const [, label, href, bold] = match;
    const key = `${keyPrefix}-m${index}`;
    if (bold) {
      nodes.push(
        <strong key={key} className={`font-semibold ${WORD_CLASS}`}>
          {bold}
        </strong>,
      );
    } else if (IN_APP_LINK.test(href)) {
      nodes.push(
        <Link
          key={key}
          to={href}
          onClick={onNavigate}
          className="animate-stream-word font-medium text-primary underline underline-offset-4 hover:text-foreground"
        >
          {label}
        </Link>,
      );
    } else {
      nodes.push(...renderWords(label, key));
    }
    last = index + match[0].length;
  }
  if (last < text.length) {
    nodes.push(...renderWords(text.slice(last), `${keyPrefix}-${last}`));
  }
  return nodes;
}
