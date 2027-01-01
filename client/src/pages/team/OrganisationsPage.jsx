import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { OrganisationsTableRow } from "@/components/organisation/OrganisationsTableRow";
import { PauseOrganisationDialog } from "@/components/organisation/PauseOrganisationDialog";
import { DataTable } from "@/components/shared/DataTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOrganisation } from "@/hooks/organisation/useOrganisation";
import { fetchOrganisations } from "@/services/organisation/organisationsService";

const GRID_CLASS = "grid-cols-[minmax(0,2fr)_minmax(0,2fr)_7rem_4rem_4rem_5rem_5rem]";
const COLUMNS = [
  { label: "Organisation" }, { label: "Contact email" }, { label: "Created on" }, { label: "Team", align: "right" },
  { label: "Clients", align: "right" },
  { label: "Status" }, { label: "" },
];

// All organisations, to pause and open them. Only for the owner of the app
export function OrganisationsPage() {
  const ownOrganisation = useOrganisation();
  const [changing, setChanging] = useState(null); // the organisation to pause or open

  // Fetch all organisations using the organisations API
  const organisationsQuery = useQuery({ queryKey: QUERY_KEYS.ORGANISATIONS, queryFn: fetchOrganisations });
  const organisations = organisationsQuery.data ?? [];

  return (
    <PageLayout
      heading="Organisations"
      description="Every agency that uses the app."
      error={organisationsQuery.error?.message}
      onRetry={() => void organisationsQuery.refetch()}
      dialog={
        changing ? <PauseOrganisationDialog key="status" organisation={changing} onClose={() => setChanging(null)} /> : null
      }
    >
      {organisationsQuery.isLoadingError ? null : (
        <DataTable
          title="Organisations"
          count={organisationsQuery.data?.length}
          gridClass={GRID_CLASS}
          columns={COLUMNS}
          isLoading={organisationsQuery.isPending}
          isEmpty={organisations.length === 0}
          emptyMessage="No organisations yet. Each one appears here when an agency creates it."
        >
          {organisations.map((organisation) => (
            <OrganisationsTableRow
              key={organisation.id}
              organisation={organisation}
              gridClass={GRID_CLASS}
              isOwn={organisation.id === ownOrganisation.id}
              onChangeStatus={() => setChanging(organisation)}
            />
          ))}
        </DataTable>
      )}
    </PageLayout>
  );
}
