import { PageTabs } from "@/components/shared/PageTabs";
import { DEVELOPMENT_PROJECTS_PATH } from "@/constants/routes/devProjectsRoutes";
import { OTHER_PROJECTS_PATH } from "@/constants/routes/otherProjectsRoutes";
import { PROMISED_POSTS_PATH, PROJECTS_PATH } from "@/constants/routes/projectsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";

const TABS = [
  { id: "social-media", label: "Social media", to: PROJECTS_PATH },
  { id: "development", label: "Development", to: DEVELOPMENT_PROJECTS_PATH },
  { id: "other", label: "Other", to: OTHER_PROJECTS_PATH },
  { id: "promised-posts", label: "Promised posts", to: PROMISED_POSTS_PATH, permission: "posts.read" },
];

// The tabs above the projects: one for each kind, and what the social media projects promise
export function ProjectsTabs({ activeId }) {
  const { can } = usePermission();
  const tabs = TABS.filter(({ permission }) => !permission || can(permission));

  return <PageTabs label="Kinds of projects" items={tabs} activeId={activeId} />;
}
