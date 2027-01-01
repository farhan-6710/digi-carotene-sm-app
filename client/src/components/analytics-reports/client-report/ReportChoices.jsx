import { useId } from "react";

import { ReportAccounts } from "@/components/analytics-reports/client-report/ReportAccounts";
import { ComboBox } from "@/components/shared/ComboBox";
import { FadeIn } from "@/components/shared/FadeIn";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { REPORT_PRESETS } from "@/constants/analytics-reports/client-report/clientReport";

// The three choices of a report: the client, its accounts and the period
export function ReportChoices({ clients, isLoading, client, leftOutIds, periodProps, onClientChange, onLeftOutChange }) {
  const id = useId();

  return (
    <FadeIn as="section" aria-label="Report options" className="space-y-5 card-surface p-4 sm:p-5">
      <div className="space-y-2">
        <label htmlFor={`${id}-client`} className="text-sm font-semibold">
          Client
        </label>
        <ComboBox
          id={`${id}-client`}
          value={client?.id ?? ""}
          onChange={onClientChange}
          options={clients.map(({ id: value, name, group }) => ({ value, label: name, group }))}
          isLoading={isLoading}
          placeholder="Search clients..."
          listTitle="Choose a client"
          emptyMessage="No clients yet."
          noMatchMessage="No client has this name."
        />
      </div>

      {client?.accounts.length > 0 ? (
        <ReportAccounts client={client} leftOutIds={leftOutIds} onLeftOutChange={onLeftOutChange} />
      ) : null}

      <div className="flex flex-col items-start gap-2">
        <span className="text-sm font-semibold">Period</span>
        <PeriodPicker {...periodProps} presets={REPORT_PRESETS} size="default" />
      </div>
    </FadeIn>
  );
}
