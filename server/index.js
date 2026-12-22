import cors from "cors";
import express from "express";

import { CLIENT_ORIGINS } from "./lib/clientOrigins";
import { fillEmptyBody } from "./lib/fillEmptyBody";
import { handleErrors } from "./lib/handleErrors";
import { requireUser } from "./lib/requireUser";
import { io } from "./lib/socket";
import assignmentRules from "./routes/assignmentRules";
import assistant from "./routes/assistant";
import auditLog from "./routes/auditLog";
import auth from "./routes/auth";
import chats from "./routes/chats";
import clients from "./routes/clients";
import crmPicklists from "./routes/crmPicklists";
import crmPreferences from "./routes/crmPreferences";
import crmSavedViews from "./routes/crmSavedViews";
import crmSettings from "./routes/crmSettings";
import crmToday from "./routes/crmToday";
import devProjects from "./routes/devProjects";
import growth from "./routes/growth";
import leadActivities from "./routes/leadActivities";
import leadFollowUps from "./routes/leadFollowUps";
import leadMeetings from "./routes/leadMeetings";
import leadNotes from "./routes/leadNotes";
import leads from "./routes/leads";
import messages from "./routes/messages";
import notifications from "./routes/notifications";
import otherProjects from "./routes/otherProjects";
import postApprovals from "./routes/postApprovals";
import posts from "./routes/posts";
import productionPlans from "./routes/productionPlans";
import profile from "./routes/profile";
import projectAssignments from "./routes/projectAssignments";
import projects from "./routes/projects";
import salesOverview from "./routes/salesOverview";
import share from "./routes/share";
import shootBookings from "./routes/shootBookings";
import taskAttachments from "./routes/taskAttachments";
import taskChecklistItems from "./routes/taskChecklistItems";
import taskComments from "./routes/taskComments";
import taskDependencies from "./routes/taskDependencies";
import taskSavedViews from "./routes/taskSavedViews";
import tasks from "./routes/tasks";
import teamMembers from "./routes/teamMembers";
import todos from "./routes/todos";

const app = express();
const PORT = process.env.PORT || 4000;

// The host's proxy passes on the visitor's address, which the rate limits count by
app.set("trust proxy", 1);

// Tells Render and UptimeRobot that the server is awake. It comes first, so no limit or login check can block it
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Browsers may call this API only from the client addresses. Bodies are JSON
app.use(cors({ origin: CLIENT_ORIGINS }));
app.use(express.json({ limit: "1mb" }));
app.use(fillEmptyBody);

app.use("/auth", auth);
app.use("/share", share);

// Every route below needs a signed-in user
app.use(requireUser);

// Each address goes to its route file, which picks the function in controllers/
app.use("/profile", profile);
app.use("/clients", clients);
app.use("/team-members", teamMembers);
app.use("/projects/sm", projects);
app.use("/projects/dev", devProjects);
app.use("/projects/other", otherProjects);
app.use("/projects", projectAssignments);
app.use("/posts", posts);
app.use("/post-approvals", postApprovals);
app.use("/production-plans", productionPlans);
app.use("/shoot-bookings", shootBookings);
app.use("/messages", messages);
app.use("/chats", chats);
app.use("/notifications", notifications);
app.use("/todos", todos);
app.use("/assignment-rules", assignmentRules);
app.use("/assistant", assistant);
app.use("/audit-log", auditLog);
app.use("/crm-picklists", crmPicklists);
app.use("/crm-preferences", crmPreferences);
app.use("/crm-saved-views", crmSavedViews);
app.use("/crm-settings", crmSettings);
app.use("/crm-today", crmToday);
app.use("/growth", growth);
app.use("/leads", leads);
app.use("/lead-activities", leadActivities);
app.use("/lead-follow-ups", leadFollowUps);
app.use("/lead-meetings", leadMeetings);
app.use("/lead-notes", leadNotes);
app.use("/sales-overview", salesOverview);
app.use("/task-attachments", taskAttachments);
app.use("/task-checklist-items", taskChecklistItems);
app.use("/task-comments", taskComments);
app.use("/task-dependencies", taskDependencies);
app.use("/task-saved-views", taskSavedViews);
app.use("/tasks", tasks);

app.use((_req, res) => {
  res.status(404).json({ error: "This address does not exist." });
});

app.use(handleErrors);

const server = app.listen(PORT, (error) => {
  if (error) throw error; // such as a port that is already in use
  console.log(`Server running on http://localhost:${PORT}`);
});

// Live updates use the same address and port
io.attach(server);
