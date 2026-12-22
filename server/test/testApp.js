import express from "express";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import inject from "light-my-request";
import { vi } from "vitest";

import { handleErrors } from "../lib/handleErrors";
import { requireUser } from "../lib/requireUser";
import assignmentRules from "../routes/assignmentRules";
import auditLog from "../routes/auditLog";
import auth from "../routes/auth";
import chats from "../routes/chats";
import clients from "../routes/clients";
import crmPicklists from "../routes/crmPicklists";
import crmPreferences from "../routes/crmPreferences";
import crmSavedViews from "../routes/crmSavedViews";
import crmSettings from "../routes/crmSettings";
import crmToday from "../routes/crmToday";
import devProjects from "../routes/devProjects";
import leadActivities from "../routes/leadActivities";
import leadFollowUps from "../routes/leadFollowUps";
import leadMeetings from "../routes/leadMeetings";
import leadNotes from "../routes/leadNotes";
import leads from "../routes/leads";
import messages from "../routes/messages";
import notifications from "../routes/notifications";
import otherProjects from "../routes/otherProjects";
import postApprovals from "../routes/postApprovals";
import posts from "../routes/posts";
import productionPlans from "../routes/productionPlans";
import projectAssignments from "../routes/projectAssignments";
import projects from "../routes/projects";
import salesOverview from "../routes/salesOverview";
import share from "../routes/share";
import shootBookings from "../routes/shootBookings";
import taskChecklistItems from "../routes/taskChecklistItems";
import taskDependencies from "../routes/taskDependencies";
import taskSavedViews from "../routes/taskSavedViews";
import tasks from "../routes/tasks";
import teamMembers from "../routes/teamMembers";
import todos from "../routes/todos";

export const USER_ID = "6f1c1d5e-0000-4000-8000-000000000001";

// Supabase's signing key, made for this test run
const { publicKey, privateKey } = await generateKeyPair("ES256");
const publicJwk = { ...(await exportJWK(publicKey)), kid: "test", alg: "ES256" };

// A login token as Supabase signs them. Pass `key` or `expires` to make a bad one
export function makeToken({ key = privateKey, expires = "1h" } = {}) {
  return new SignJWT({ role: "authenticated" })
    .setProtectedHeader({ alg: "ES256", kid: "test" })
    .setSubject(USER_ID)
    .setIssuer(`${process.env.SUPABASE_URL}/auth/v1`)
    .setAudience("authenticated")
    .setExpirationTime(expires)
    .sign(key);
}

// Stands in for Supabase and returns the calls it got. `answers`: "/path" or "METHOD /path" to [status, body, headers]
export function fakeSupabase(answers = {}) {
  const calls = [];
  vi.stubGlobal("fetch", async (input, options = {}) => {
    const { pathname, search } = new URL(input);
    if (pathname.endsWith("/jwks.json")) return Response.json({ keys: [publicJwk] });

    const path = pathname + search;
    calls.push({ method: options.method, path, body: options.body ? JSON.parse(options.body) : null });
    const isMatch = (start) => path.startsWith(start) || `${options.method} ${path}`.startsWith(start);
    const [status, body, headers] = answers[Object.keys(answers).find(isMatch)] ?? [200, {}];
    return Response.json(body, { status, headers });
  });
  return calls;
}

// Sends a request to the routes without opening a port
const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});
app.use("/auth", auth);
app.use("/share", share);
app.use("/clients", requireUser, clients);
app.use("/team-members", requireUser, teamMembers);
app.use("/projects/sm", requireUser, projects);
app.use("/projects/dev", requireUser, devProjects);
app.use("/projects/other", requireUser, otherProjects);
app.use("/projects", requireUser, projectAssignments);
app.use("/posts", requireUser, posts);
app.use("/post-approvals", requireUser, postApprovals);
app.use("/production-plans", requireUser, productionPlans);
app.use("/shoot-bookings", requireUser, shootBookings);
app.use("/messages", requireUser, messages);
app.use("/chats", requireUser, chats);
app.use("/notifications", requireUser, notifications);
app.use("/todos", requireUser, todos);
app.use("/assignment-rules", requireUser, assignmentRules);
app.use("/audit-log", requireUser, auditLog);
app.use("/crm-picklists", requireUser, crmPicklists);
app.use("/crm-preferences", requireUser, crmPreferences);
app.use("/crm-saved-views", requireUser, crmSavedViews);
app.use("/crm-settings", requireUser, crmSettings);
app.use("/crm-today", requireUser, crmToday);
app.use("/leads", requireUser, leads);
app.use("/lead-activities", requireUser, leadActivities);
app.use("/lead-follow-ups", requireUser, leadFollowUps);
app.use("/lead-meetings", requireUser, leadMeetings);
app.use("/lead-notes", requireUser, leadNotes);
app.use("/sales-overview", requireUser, salesOverview);
app.use("/task-checklist-items", requireUser, taskChecklistItems);
app.use("/task-dependencies", requireUser, taskDependencies);
app.use("/task-saved-views", requireUser, taskSavedViews);
app.use("/tasks", requireUser, tasks);
app.use(handleErrors);

export function send(method, url, { body, token, address = "10.0.0.1" } = {}) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  return inject(app, { method, url, payload: body, headers, remoteAddress: address });
}
