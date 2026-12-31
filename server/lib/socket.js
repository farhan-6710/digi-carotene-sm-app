import { Server } from "socket.io";

import { CLIENT_ORIGINS } from "./clientOrigins";
import { getOrganisationId } from "./organisation";
import { getTeamMemberId } from "./signedInUser";
import { createUserClient } from "./supabase";
import { verifyLogin } from "./login/verifyLogin";

// Live updates. After a change of a task or comment, a controller sends "tasks-changed" to everyone who is connected from
// the same organisation (lib/tellOrganisation.js), "shoots-changed" after a change of a shoot, "notifications-changed"
// after a lead got an owner and after a change of a plan, and "roles-changed" after a change of a role or a team member,
// and when an organisation is paused, opened or deleted.
// The messages have no content: each browser loads what it may see again, through the API
export const io = new Server({ cors: { origin: CLIENT_ORIGINS }, maxHttpBufferSize: 10_000 });

// Lets only signed-in team members connect, and puts each in the room of their organisation. Without an organisation, or
// while it is paused, nobody connects
export async function checkConnection(socket, next) {
  try {
    const { token } = socket.handshake.auth;
    const userId = token ? await verifyLogin(token) : null;
    if (!userId) return next(new Error("Sign in to continue."));

    const supabase = createUserClient(token);
    const [teamMemberId, organisationId] = await Promise.all([
      getTeamMemberId({ supabase, userId }),
      getOrganisationId(supabase),
    ]);
    if (!teamMemberId || !organisationId) return next(new Error("Live updates are only for the team."));
    socket.join(organisationId);
    next();
  } catch (error) {
    console.error(`Checking a live connection failed: ${error.message}`);
    next(new Error("Something went wrong. Please try again."));
  }
}
io.use(checkConnection);
