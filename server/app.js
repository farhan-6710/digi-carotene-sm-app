import cors from "cors";
import express from "express";

import { CLIENT_ORIGINS } from "./lib/clientOrigins";
import { handleErrors } from "./lib/handleErrors";
import { requireTeam } from "./lib/login/requireTeam";
import { requireUser } from "./lib/login/requireUser";
import assignmentRules from "./routes/assignmentRules";
import assistant from "./routes/assistant";
import auditLog from "./routes/auditLog";
import auth from "./routes/auth";
import clients from "./routes/clients";
import crmPicklists from "./routes/crmPicklists";
import crmPreferences from "./routes/crmPreferences";
import crmSettings from "./routes/crmSettings";
import dashboard from "./routes/dashboard";
import devProjects from "./routes/devProjects";
import leadActivities from "./routes/leadActivities";
import leadFollowUps from "./routes/leadFollowUps";
import leadMeetings from "./routes/leadMeetings";
import leadNotes from "./routes/leadNotes";
import leadSavedViews from "./routes/leadSavedViews";
import leads from "./routes/leads";
import notifications from "./routes/notifications";
import organisation from "./routes/organisation";
import organisations from "./routes/organisations";
import otherProjects from "./routes/otherProjects";
import postApprovals from "./routes/postApprovals";
import posts from "./routes/posts";
import productionPlans from "./routes/productionPlans";
import profile from "./routes/profile";
import projectAssignments from "./routes/projectAssignments";
import projects from "./routes/projects";
import results from "./routes/results";
import roles from "./routes/roles";
import salesReport from "./routes/salesReport";
import search from "./routes/search";
import share from "./routes/share";
import shootBookings from "./routes/shootBookings";
import taskChecklistItems from "./routes/taskChecklistItems";
import taskComments from "./routes/taskComments";
import taskDependencies from "./routes/taskDependencies";
import taskFiles from "./routes/taskFiles";
import taskSavedViews from "./routes/taskSavedViews";
import tasks from "./routes/tasks";
import teamMembers from "./routes/teamMembers";
import todos from "./routes/todos";

// The whole server without its port, so the tests use the same one
export const app = express();
app.disable("x-powered-by");

// Tells Render and UptimeRobot that the server is awake. It comes first, so no limit or login check can block it
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Browsers may call this API only from the client addresses. Bodies are JSON
app.use(cors({ origin: CLIENT_ORIGINS }));
app.use(express.json({ limit: "1mb" }));

// A request without a body gets an empty one, so every controller can read req.body
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});

app.use("/auth", auth);
app.use("/share", share);

// Every route below needs a signed-in user. Each address goes to its route file, which picks the function in controllers/
app.use(requireUser);

app.use("/profile", profile);
app.use("/organisation", organisation);
app.use("/organisations", organisations);
app.use("/clients", clients);
app.use("/team-members", teamMembers);
app.use("/results", results);
app.use("/projects/sm", projects);
app.use("/projects/dev", devProjects);
app.use("/projects/other", otherProjects);
app.use("/posts", posts);
app.use("/production-plans", productionPlans);
app.use("/shoot-bookings", shootBookings);
app.use("/notifications", notifications);
app.use("/assistant", assistant);
app.use("/task-comments", taskComments);
app.use("/task-files", taskFiles);
app.use("/tasks", tasks);

// The client portal calls none of the addresses below
app.use(requireTeam);
app.use("/roles", roles);
app.use("/projects", projectAssignments);
app.use("/post-approvals", postApprovals);
app.use("/dashboard", dashboard);
app.use("/todos", todos);
app.use("/assignment-rules", assignmentRules);
app.use("/audit-log", auditLog);
app.use("/crm-picklists", crmPicklists);
app.use("/crm-preferences", crmPreferences);
app.use("/crm-settings", crmSettings);
app.use("/leads", leads);
app.use("/lead-activities", leadActivities);
app.use("/lead-follow-ups", leadFollowUps);
app.use("/lead-meetings", leadMeetings);
app.use("/lead-notes", leadNotes);
app.use("/lead-saved-views", leadSavedViews);
app.use("/sales-report", salesReport);
app.use("/task-checklist-items", taskChecklistItems);
app.use("/task-dependencies", taskDependencies);
app.use("/task-saved-views", taskSavedViews);
app.use("/search", search);

app.use((_req, res) => {
  res.status(404).json({ error: "This address does not exist." });
});

app.use(handleErrors);
