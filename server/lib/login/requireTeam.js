import { NOT_ALLOWED } from "../permissions";
import { getTeamMember } from "../signedInUser";

// Lets only the team through, after requireUser. While an organisation is paused the database hides its team members,
// so they do not get through either
export async function requireTeam(_req, res, next) {
  if (!(await getTeamMember(res.locals))) return res.status(403).json(NOT_ALLOWED);
  next();
}
