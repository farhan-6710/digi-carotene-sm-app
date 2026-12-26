import { Server } from "socket.io";

import { CLIENT_ORIGINS } from "./clientOrigins";
import { getTeamMemberId } from "./signedInUser";
import { createUserClient } from "./supabase";
import { verifyLogin } from "./verifyLogin";

// Live updates. After a change of a task or comment, a controller sends "tasks-changed" to every connected browser, and
// "notifications-changed" after a lead got an owner and after a change of a plan or shoot, and "roles-changed" after a
// change of a role or a team member. The messages have no content: each browser loads what it may see again, through the API
export const io = new Server({ cors: { origin: CLIENT_ORIGINS }, maxHttpBufferSize: 10_000 });

// Lets only signed-in team members connect
export async function checkConnection(socket, next) {
  try {
    const { token } = socket.handshake.auth;
    const userId = token ? await verifyLogin(token) : null;
    if (!userId) return next(new Error("Sign in to continue."));

    const teamMemberId = await getTeamMemberId({ supabase: createUserClient(token), userId });
    if (!teamMemberId) return next(new Error("Live updates are only for the team."));
    next();
  } catch (error) {
    console.error(`Checking a live connection failed: ${error.message}`);
    next(new Error("Something went wrong. Please try again."));
  }
}
io.use(checkConnection);
