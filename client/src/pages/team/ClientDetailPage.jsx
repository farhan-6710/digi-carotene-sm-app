import { useState } from "react";
import { useParams } from "react-router";

import { ClientAccountCard } from "@/components/clients/ClientAccountCard";
import { ClientDetailActions } from "@/components/clients/ClientDetailActions";
import { ClientDialog } from "@/components/clients/ClientDialog";
import { ClientHistorySheet } from "@/components/clients/ClientHistorySheet";
import { ClientProfileCard } from "@/components/clients/ClientProfileCard";
import { ClientSalesHistoryPanel } from "@/components/clients/ClientSalesHistoryPanel";
import { CLIENTS_MANAGEMENT_PATH } from "@/constants/routes/clientsRoutes";
import { useClientDetailQuery } from "@/hooks/clients/useClientDetailQuery";
import { useClientDialog } from "@/hooks/clients/useClientDialog";
import { CrmConfigProvider } from "@/providers/CrmConfigProvider";
import { ClientProductionPlansSection } from "@/components/production-plans/ClientProductionPlansSection";
import { ClientProjectsSection } from "@/components/projects/ClientProjectsSection";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

function ClientDetailContent() {
  const { clientId = "" } = useParams();
  const { can } = usePermissions();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const {
    client,
    projects,
    devProjects,
    otherProjects,
    productionPlans,
    isLoading,
    error,
    setError,
    reload,
  } = useClientDetailQuery(clientId);
  const { openEditDialog, dialog } = useClientDialog({
    reload,
    setError,
  });

  if (isLoading) {
    return <DetailPageLoading backButton={<BackLinkButton to={CLIENTS_MANAGEMENT_PATH} label="Back to clients" />} />;
  }

  if (!client) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={<BackLinkButton to={CLIENTS_MANAGEMENT_PATH} label="Back to clients" />} />
        <ErrorBanner message={error ?? "Client not found."} onRetry={() => void reload()} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        backButton={<BackLinkButton to={CLIENTS_MANAGEMENT_PATH} label="Back to clients" />}
        actions={
          <ClientDetailActions
            canEdit={can("clients.update")}
            onEdit={() => openEditDialog(client)}
            onOpenHistory={() => setIsHistoryOpen(true)}
          />
        }
      />

      {error ? <ErrorBanner message={error} /> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <ClientProfileCard client={client} />
        <ClientAccountCard client={client} />
      </div>

      {client.source_lead ? <ClientSalesHistoryPanel lead={client.source_lead} /> : null}

      <ClientProjectsSection
        projects={projects}
        devProjects={devProjects}
        otherProjects={otherProjects}
        isLoading={isLoading}
      />

      <ClientProductionPlansSection
        plans={productionPlans}
        isLoading={isLoading}
      />

      {can("clients.update") ? <ClientDialog {...dialog} /> : null}
      <ClientHistorySheet
        clientId={client.id}
        open={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
      />
    </PageContent>
  );
}

export function ClientDetailPage() {
  return (
    <CrmConfigProvider>
      <ClientDetailContent />
    </CrmConfigProvider>
  );
}
