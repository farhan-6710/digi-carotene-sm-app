import { isFilled } from "../lib/isFilled";

const MAX_QUESTION_LENGTH = 2000;
const MAX_HISTORY = 30;

// Ids and the address of the open page: short, and on one line because they go into the instructions
const SHORT_TEXT = /^[^\r\n]{0,300}$/;
const PAGE_FIELDS = ["current_path", "ad_account_id", "organic_account_id", "campaign_id", "adset_id", "ad_id", "post_id"];

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isShortText = (value) => typeof value === "string" && SHORT_TEXT.test(value);
const isTextOrMissing = (value) => value === undefined || typeof value === "string";
const isCallOrMissing = (value) => value === undefined || (isObject(value) && isFilled(value.name));

// A part of the history that Gemini or our server made before
function isPart(part) {
  if (!isObject(part)) return false;
  const { text, thoughtSignature, functionCall, functionResponse } = part;
  if (!isTextOrMissing(text) || !isTextOrMissing(thoughtSignature)) return false;
  if (!isCallOrMissing(functionCall) || !isCallOrMissing(functionResponse)) return false;
  return Boolean(text || thoughtSignature || functionCall || functionResponse);
}

const isContent = (content) =>
  isObject(content) &&
  ["user", "model"].includes(content.role) &&
  Array.isArray(content.parts) &&
  content.parts.length > 0 &&
  content.parts.every(isPart);

// Only what we know goes to Gemini, so nobody can add a file or a link to it
const toContent = ({ role, parts }) => ({
  role,
  parts: parts.map(({ text, thought, thoughtSignature, functionCall, functionResponse }) => ({
    text,
    thought,
    thoughtSignature,
    functionCall,
    functionResponse,
  })),
});

// Why this question can't be asked, or null when it can
export function findQuestionProblem({ question, history, page }) {
  if (!isFilled(question)) return "Write a question first.";
  if (question.trim().length > MAX_QUESTION_LENGTH) return "Your question is too long. Make it shorter.";
  if (!Array.isArray(history) || history.length > MAX_HISTORY || !history.every(isContent)) {
    return "This chat can't be continued. Start a new chat.";
  }
  if (!isObject(page) || !PAGE_FIELDS.every((field) => isShortText(page[field]))) return "The request is not valid.";
  return null;
}

// The chat for Gemini, with the new question last
export const toContents = ({ question, history }) => [
  ...history.map(toContent),
  { role: "user", parts: [{ text: question.trim() }] },
];
