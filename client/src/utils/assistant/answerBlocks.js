import { BULLET, HEADING, NUMBER, TABLE_LINE, TABLE_ROW } from "@/constants/assistant/answerText";

const getCells = (line) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());

// What one line of an answer is: { type, text }, or null for an empty line
function readLine(line) {
  if (!line.trim()) return null;
  if (TABLE_ROW.test(line)) return { type: "table", text: line };
  if (HEADING.test(line)) return { type: "heading", text: line.replace(HEADING, "") };
  if (BULLET.test(line)) return { type: "bullets", text: line.replace(BULLET, "") };
  const number = line.match(NUMBER);
  if (number) return { type: "numbers", text: line.replace(NUMBER, ""), start: Number(number[1]) };
  return { type: "paragraph", text: line.trim() };
}

// Split an answer into its paragraphs, headings, lists and tables: { type, lines }. A list of numbers has `start`, and a
// table has `head` and `rows` in place of lines
export function getAnswerBlocks(text) {
  const blocks = [];
  let open = null;
  for (const line of text.split("\n")) {
    const next = readLine(line);
    if (next && open?.type === next.type && next.type !== "heading") {
      open.lines.push(next.text);
    } else if (next) {
      open = { type: next.type, lines: [next.text], start: next.start };
      blocks.push(open);
    } else if (open?.type === "paragraph" || open?.type === "table") {
      // An empty line ends a paragraph or a table, but a list goes on after it
      open = null;
    }
  }
  return blocks.map((block) => (block.type === "table" ? toTable(block) : block));
}

function toTable({ type, lines }) {
  const [head, ...rows] = lines.filter((line) => !TABLE_LINE.test(line)).map(getCells);
  return { type, head: head ?? [], rows };
}

// An answer without its signs, for a screen reader
export const getPlainAnswer = (text) =>
  text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*|^\s*#{1,6}\s+/gm, "").replace(/^\s*\|[\s:|-]+$/gm, "").replace(/\|/g, " ");
