import { QUICK_ADD_DEFAULT_TIME, QUICK_ADD_PRIORITIES, QUICK_ADD_TYPES } from "@/features/tasks-management/constants/quickAdd";
import type { ParsedQuickAdd } from "@/features/tasks-management/types/quickAdd";
import type { TaskPriority } from "@/features/tasks-management/types/types";
import { extractDue } from "@/features/tasks-management/utils/quickAddDates";
import { istDate } from "@/features/tasks-management/utils/taskFilters";
import type { Result } from "@/shared/types/result";

const MENTION = /(^|\s)@([\w.-]*\w)/g;
const PRIORITY = /(^|\s)!(\w+)/g;
const TYPE = /(^|\s)#(\w+)/g;
const TRAILING_FILLER = /\s+(?:on|by|at|due)\s*$/i;

/** Takes every `<mark>word` out of the text and returns the words. */
function takeMarked(text: string, pattern: RegExp): { rest: string; words: string[] } {
  const words = [...text.matchAll(pattern)].map((match) => match[2]);
  return { rest: text.replace(pattern, " "), words };
}

function pickOne<T>(words: string[], table: Record<string, T>, mark: string): Result<T | null> {
  if (words.length === 0) return { ok: true, value: null };
  const found = table[words[words.length - 1].toLowerCase()];
  return found ? { ok: true, value: found } : { ok: false, error: `Unknown word "${mark}${words[words.length - 1]}".` };
}

/**
 * "Menu design @Sriram tomorrow 5pm !high #design" → title, person, due date, priority and type.
 * The last `!` and `#` win. A phrase with no date is due at the end of today.
 */
export function parseQuickAdd(input: string, now: Date): Result<ParsedQuickAdd> {
  const mentions = takeMarked(input, MENTION);
  const priorityWords = takeMarked(mentions.rest, PRIORITY);
  const typeWords = takeMarked(priorityWords.rest, TYPE);

  const priority = pickOne<TaskPriority>(priorityWords.words, QUICK_ADD_PRIORITIES, "!");
  if (!priority.ok) return priority;
  const type = pickOne(typeWords.words, QUICK_ADD_TYPES, "#");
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
        date: due.value.date ?? istDate(now.getTime()),
        time: due.value.time ?? QUICK_ADD_DEFAULT_TIME,
        isDefault: due.value.date === null,
      },
    },
  };
}
