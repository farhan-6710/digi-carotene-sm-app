import { getOrganisationId } from "./organisation";
import { io } from "./socket";

// Send a live message such as "tasks-changed" to everyone who is connected from the organisation of the signed-in
// person, never to another organisation. Nobody waits for it, and a message that fails is only logged, because the
// change is saved already. Someone who may take away their own access puts organisationId in res.locals before that
export async function tellOrganisation(locals, message) {
  try {
    const organisationId = locals.organisationId ?? (await getOrganisationId(locals.supabase));
    if (organisationId) io.to(organisationId).emit(message);
  } catch (error) {
    console.error(`A live message was not sent: ${error.message}`);
  }
}
