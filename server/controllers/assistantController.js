import { decodeJwt } from "jose";

import { answerQuestion } from "../assistant/answerQuestion";
import { buildInstructions } from "../assistant/buildInstructions";
import { findQuestionProblem, toContents } from "../assistant/readQuestion";
import { getClientId } from "../lib/getClientId";
import { isDeliveryTeam } from "../lib/isDeliveryTeam";
import { sendSteps } from "../lib/sendSteps";

// Where Growth is in each portal, for the links in answers
const TEAM_GROWTH_PATH = "/team-portal/growth-and-analytics";
const CLIENT_GROWTH_PATH = "/client-portal/growth-and-analytics";

// Ask Pulse a question, with the chat so far and the page that is open. The answer comes while Gemini writes it.
// Only the team except sales and the clients use Growth, so only they may ask
export async function askAssistant(req, res) {
  const { supabase, token } = res.locals;
  const [isTeam, clientId] = await Promise.all([isDeliveryTeam(supabase), getClientId(res.locals)]);
  if (!isTeam && !clientId) return res.status(403).json({ error: "You don't have permission to do that." });

  const problem = findQuestionProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const caller = { supabase, basePath: isTeam ? TEAM_GROWTH_PATH : CLIENT_GROWTH_PATH };
  const userName = decodeJwt(token).email?.split("@")[0];
  const instructions = buildInstructions(req.body.page, userName);
  await sendSteps(res, (reply) => answerQuestion({ caller, instructions, contents: toContents(req.body) }, reply));
}
