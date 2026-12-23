import { PageTabs } from "@/components/shared/PageTabs";
import { DEVELOPMENT_PROJECTS_PATH } from "@/constants/routes/devProjectsRoutes";
import { OTHER_PROJECTS_PATH } from "@/constants/routes/otherProjectsRoutes";
import { PROJECT_COMMITMENTS_PATH, PROJECTS_PATH } from "@/constants/routes/projectsRoutes";

const TABS = [
  { id: "social-media", label: "Social media", to: PROJECTS_PATH },
  { id: "development", label: "Development", to: DEVELOPMENT_PROJECTS_PATH },
  { id: "other", label: "Other", to: OTHER_PROJECTS_PATH },
  { id: "commitments", label: "Commitments", to: PROJECT_COMMITMENTS_PATH },
];

// The tabs above the projects: one for each kind, and what the social media projects promise
export function ProjectsTabs({ activeId }) {
  return <PageTabs label="Kinds of projects" items={TABS} activeId={activeId} />;
}
