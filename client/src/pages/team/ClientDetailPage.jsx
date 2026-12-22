import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { ClientAccountCard } from "@/components/clients/ClientAccountCard";
import { ClientDetailActions } from "@/components/clients/ClientDetailActions";
import { ClientFormDialog } from "@/components/clients/ClientFormDialog";
import { ClientHistorySheet } from "@/components/clients/ClientHistorySheet";
import { ClientProfileCard } from "@/components/clients/ClientProfileCard";
import { ClientSalesHistoryPanel } from "@/components/clients/ClientSalesHistoryPanel";
import { PageContent } from "@/components/layout/PageContent";
import { ClientProductionPlansSection } from "@/components/production-plans/ClientProductionPlansSection";
import { ClientProjectsSection } from "@/components/projects/ClientProjectsSection";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { CLIENTS_MANAGEMENT_PATH } from "@/constants/routes/clientsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { CrmConfigProvider } from "@/providers/CrmConfigProvider";
import { fetchClientById } from "@/services/clients/clientsService";
import { fetchClientWork } from "@/services/clients/clientWorkService";

const backButton = <BackLinkButton to={CLIENTS_MANAGEMENT_PATH} label="Back to clients" />;

// One client: profile, account, sales history, projects and production plans
export function ClientDetailPage() {
  return (
    <CrmConfigProvider>
      <ClientDetailContent />
    </CrmConfigProvider>
  );
}

function ClientDetailContent() {
  const { clientId } = useParams();
  const { can } = usePermissions();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the client, and their projects and production plans
  const clientQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT(clientId), queryFn: () => fetchClientById(clientId) });
  const workQuery = useQuery({
    queryKey: QUERY_KEYS.CLIENT_WORK(clientId),
    queryFn: () => fetchClientWork(clientId),
  });
  const client = clientQuery.data;
  const error = clientQuery.error ?? workQuery.error;

  const reload = () => {
    void clientQuery.refetch();
    void workQuery.refetch();
  };

  if (clientQuery.isPending || workQuery.isPending) return <DetailPageLoading backButton={backButton} />;

  if (!client || workQuery.isLoadingError) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={backButton} />
        <ErrorBanner message={error?.message ?? "Client not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        backButton={backButton}
        actions={
          <ClientDetailActions
            canEdit={can("clients.update")}
            onEdit={() => setIsFormOpen(true)}
            onOpenHistory={() => setIsHistoryOpen(true)}
          />
        }
      />

      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <ClientProfileCard client={client} />
        <ClientAccountCard client={client} />
      </div>

      {client.source_lead ? <ClientSalesHistoryPanel lead={client.source_lead} /> : null}

      <ClientProjectsSection
        projects={workQuery.data.projects}
        devProjects={workQuery.data.devProjects}
        otherProjects={workQuery.data.otherProjects}
      />

      <ClientProductionPlansSection plans={workQuery.data.productionPlans} />

      {can("clients.update") ? (
        <ClientFormDialog client={client} open={isFormOpen} onOpenChange={setIsFormOpen} />
      ) : null}
      <ClientHistorySheet clientId={client.id} open={isHistoryOpen} onOpenChange={setIsHistoryOpen} />
    </PageContent>
  );
}
