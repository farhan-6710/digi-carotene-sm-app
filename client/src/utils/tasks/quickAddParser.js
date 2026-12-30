import { END_OF_DAY_TIME } from "@/constants/tasks/taskForm";
import { extractDue } from "@/utils/tasks/quickAddDates";
import { getToday } from "@/utils/tasks/rescheduleUtils";

// Words after `!`
const PRIORITY_WORDS = {
  high: "high", urgent: "high", h: "high",
  medium: "medium", med: "medium", m: "medium",
  low: "low", l: "low",
};

// Words after `#`
const TYPE_WORDS = {
  design: "design",
  video: "video_edit", video_edit: "video_edit", edit: "video_edit",
  copy: "copy", writing: "copy",
  ads: "ads", ad: "ads",
  posting: "posting", post: "posting",
  report: "report",
  meeting: "meeting", call: "meeting",
  admin: "admin",
  other: "other",
};

const MENTION = /(^|\s)@([\w.-]*\w)/g;
const PRIORITY = /(^|\s)!(\w+)/g;
const TYPE = /(^|\s)#(\w+)/g;
const TRAILING_FILLER = /\s+(?:on|by|at|due)\s*$/i;

// Takes every `<mark>word` out of the text and returns the words
function takeMarked(text, pattern) {
  const words = [...text.matchAll(pattern)].map((match) => match[2]);
  return { rest: text.replace(pattern, " "), words };
}

function pickOne(words, table, mark) {
  if (words.length === 0) return { ok: true, value: null };
  const word = words.at(-1);
  const found = table[word.toLowerCase()];
  return found ? { ok: true, value: found } : { ok: false, error: `Unknown word "${mark}${word}".` };
}

// "Menu design @Sriram tomorrow 5pm !high #design" → title, person, due date, priority and type. The last `!` and `#`
// win. A phrase with no date is due at the end of today
export function parseQuickAdd(input, now) {
  const mentions = takeMarked(input, MENTION);
  const priorityWords = takeMarked(mentions.rest, PRIORITY);
  const typeWords = takeMarked(priorityWords.rest, TYPE);

  const priority = pickOne(priorityWords.words, PRIORITY_WORDS, "!");
  if (!priority.ok) return priority;
  const type = pickOne(typeWords.words, TYPE_WORDS, "#");
  if (!type.ok) return type;
  const due = extractDue(typeWords.rest, now);
  if (!due.ok) return due;

  const title = due.value.rest.replace(/\s+/g, " ").trim().replace(TRAILING_FILLER, "").trim();
  if (!title) return { ok: false, error: "Add a title." };

  return {
    ok: true,
    value: {
      title,
      mentions: mentions.words,
      priority: priority.value,
      type: type.value,
      due: {
        date: due.value.date ?? getToday(now),
        time: due.value.time ?? END_OF_DAY_TIME,
        isDefault: due.value.date === null,
      },
    },
  };
}
