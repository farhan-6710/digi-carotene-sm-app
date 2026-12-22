import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchDevProjectsByClientId } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsByClientId } from "@/services/projects/otherProjectsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";

// Get the projects and production plans of a client
export async function fetchClientWork(clientId) {
  const [projects, devProjects, otherProjects, productionPlans] = await Promise.all([
    fetchProjectsByClientId(clientId),
    fetchDevProjectsByClientId(clientId),
    fetchOtherProjectsByClientId(clientId),
    fetchProductionPlansByClientId(clientId),
  ]);
  return { projects, devProjects, otherProjects, productionPlans };
}
