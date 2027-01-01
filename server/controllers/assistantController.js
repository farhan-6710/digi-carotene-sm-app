import { decodeJwt } from "jose";

import { answerQuestion } from "../assistant/answerQuestion";
import { buildInstructions } from "../assistant/buildInstructions";
import { answerWithText, getKeyHelp, readGeminiKey } from "../assistant/geminiKey";
import { findQuestionProblem, toContents } from "../assistant/readQuestion";
import { getOrganisationName } from "../lib/organisation";
import { can, NOT_ALLOWED } from "../lib/permissions";
import { sendSteps } from "../lib/sendSteps";
import { getClientId, getTeamMember } from "../lib/signedInUser";

// The pages of each portal that Pulse may link to. The same addresses are in the client, in constants/routes/
const TEAM_PATHS = {
  overviewPath: "/team-portal/social-media",
  postsPath: "/team-portal/social-media/posts",
  adsPath: "/team-portal/ads",
};
const CLIENT_PATHS = {
  overviewPath: "/client-portal/results",
  postsPath: "/client-portal/results/posts",
  adsPath: "/client-portal/results/ads",
};

// Ask Pulse a question, with the chat so far and the page that is open. The answer comes while Gemini writes it.
// It answers from the results, so only who may read those and the clients may ask
export async function askAssistant(req, res) {
  const { supabase, token } = res.locals;
  const [member, clientId] = await Promise.all([getTeamMember(res.locals), getClientId(res.locals)]);
  const isTeam = can(member, "results.read");
  if (!isTeam && !clientId) return res.status(403).json(NOT_ALLOWED);

  const problem = findQuestionProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  // Without a key that we can read, the answer says who adds it and where
  const { isSaved, key } = await readGeminiKey(supabase);
  const help = getKeyHelp(member);
  if (!key) {
    const text = isSaved ? help.replace : help.add;
    return sendSteps(res, ({ send }) => answerWithText(text, (piece) => send({ text: piece })));
  }

  const paths = isTeam ? TEAM_PATHS : CLIENT_PATHS;
  const caller = { supabase, paths };
  const userName = decodeJwt(token).email?.split("@")[0];
  const instructions = buildInstructions(req.body.page, userName, paths, await getOrganisationName(supabase));
  const question = { key, replaceHelp: help.replace, caller, instructions, contents: toContents(req.body) };
  await sendSteps(res, (reply) => answerQuestion(question, reply));
}
