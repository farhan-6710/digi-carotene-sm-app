import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

import { ClientNeedsAttention } from "@/components/client-portal/ClientNeedsAttention";
import { ClientNextPosts } from "@/components/client-portal/ClientNextPosts";
import { ClientNextShoots } from "@/components/client-portal/ClientNextShoots";
import { ClientNumbers } from "@/components/client-portal/ClientNumbers";
import { ClientSocialLinks } from "@/components/client-portal/ClientSocialLinks";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROW_CLASS } from "@/constants/dashboard/dashboard";
import { CLIENT_RESULTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { fetchPostsByClientId } from "@/services/posts/postsService";
import { fetchProductionPlansByClientId } from "@/services/production-plans/productionPlansService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { fetchShootBookings } from "@/services/shoot-bookings/shootBookingsService";
import { fetchClientTasks } from "@/services/tasks/taskPageService";

const DESCRIPTION = "See what needs your attention, what comes next and how much is done.";

// The first page of the client portal. Each card loads and fails on its own
export function ClientHomePage() {
  const { clientId, clientQuery, problem } = useOwnClient();
  const enabled = Boolean(clientId);

  // Fetch the plans and tasks that can wait for the client, then what comes next, and the social links of the projects
  const plans = useQuery({
    queryKey: QUERY_KEYS.CLIENT_PRODUCTION_PLANS(clientId),
    queryFn: () => fetchProductionPlansByClientId(clientId),
    enabled,
  });
  const tasks = useQuery({ queryKey: QUERY_KEYS.CLIENT_TASKS, queryFn: fetchClientTasks, enabled });
  const posts = useQuery({
    queryKey: QUERY_KEYS.CLIENT_POSTS(clientId),
    queryFn: () => fetchPostsByClientId(clientId),
    enabled,
  });
  const bookings = useQuery({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS, queryFn: fetchShootBookings, enabled });
  const smProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
    enabled,
  });

  if (problem) return <PageLayout heading="Your brand" description={DESCRIPTION} error={problem} />;

  return (
    <PageLayout
      heading={clientQuery.data?.client_name ?? "Your brand"}
      description={DESCRIPTION}
      error={clientQuery.error?.message}
      onRetry={() => void clientQuery.refetch()}
      actions={
        <Button asChild variant="outline">
          <Link to={CLIENT_RESULTS_PATH}>
            See your results
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      <div className={DASHBOARD_ROW_CLASS}>
        <ClientNeedsAttention plans={plans} tasks={tasks} />
        <ClientNextShoots bookings={bookings} />
      </div>
      <ClientNumbers posts={posts} bookings={bookings} />
      <div className={DASHBOARD_ROW_CLASS}>
        <ClientNextPosts posts={posts} />
        <ClientSocialLinks projects={smProjects} />
      </div>
    </PageLayout>
  );
}
