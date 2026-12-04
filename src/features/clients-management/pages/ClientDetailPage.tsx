import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";

import { ClientAccountCard } from "@/features/clients-management/components/ClientAccountCard";
import { ClientDetailActions } from "@/features/clients-management/components/ClientDetailActions";
import { ClientDialog } from "@/features/clients-management/components/ClientDialog";
import { ClientHistorySheet } from "@/features/clients-management/components/ClientHistorySheet";
import { ClientProfileCard } from "@/features/clients-management/components/ClientProfileCard";
import { ClientSalesHistoryPanel } from "@/features/clients-management/components/ClientSalesHistoryPanel";
import { CLIENTS_MANAGEMENT_PATH } from "@/features/clients-management/constants/routes";
import { useClientDetailQuery } from "@/features/clients-management/hooks/useClientDetailQuery";
import { useClientDialog } from "@/features/clients-management/hooks/useClientDialog";
import { CrmConfigProvider } from "@/features/crm/providers/CrmConfigProvider";
import { ClientProductionPlansSection } from "@/features/production-planner/components/ClientProductionPlansSection";
import { ClientProjectsSection } from "@/features/projects-management/components/ClientProjectsSection";
import { PageContent } from "@/shared/components/PageContent";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageHeader } from "@/shared/components/PageHeader";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { Button } from "@/shared/ui/button";

function ClientDetailBackButton() {
  return (
    <Button asChild variant="outline" className="rounded-full">
      <Link to={CLIENTS_MANAGEMENT_PATH}>
        <ArrowLeft className="mr-2 size-4" />
        Back to clients
      </Link>
    </Button>
  );
}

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
    return <DetailPageLoading backButton={<ClientDetailBackButton />} />;
  }

  if (!client) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={<ClientDetailBackButton />} />
        <ErrorBanner message={error ?? "Client not found."} onRetry={() => void reload()} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        backButton={<ClientDetailBackButton />}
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
