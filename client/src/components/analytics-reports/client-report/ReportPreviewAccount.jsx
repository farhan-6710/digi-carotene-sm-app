import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { REPORT_PLATFORM_LABEL } from "@/constants/analytics-reports/client-report/clientReport";

const LOADING_STATS = ["one", "two", "three", "four"].map((label) => ({ label, value: "00.0K" }));

function PreviewStats({ stats }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{stat.label}</dt>
          <dd className="text-base font-semibold break-words tabular-nums">{stat.value}</dd>
          {stat.detail ? <dd className="text-xs text-muted-foreground">{stat.detail}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

// What is missing and why, the numbers, and the name of the table that is only in the PDF
function PreviewContent({ notes, stats, table }) {
  return (
    <>
      {notes.map((note) => (
        <p key={note.text} className="rounded-md border bg-background px-3 py-2 text-sm">
          {note.text} {note.hint ? <span className="text-muted-foreground">{note.hint}</span> : null}
        </p>
      ))}
      {stats.length > 0 ? <PreviewStats stats={stats} /> : null}
      {table ? <p className="text-xs text-muted-foreground">Also in the PDF, as a table: {table.title}</p> : null}
    </>
  );
}

// One account in the preview: its numbers, the table that is only in the PDF, and what is missing and why.
// part: the query that loads it
export function ReportPreviewAccount({ account, part }) {
  return (
    <div className="space-y-3 py-4">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold">{REPORT_PLATFORM_LABEL[account.platform]}</h3>
        <p className="text-xs break-words text-muted-foreground">{account.account_name}</p>
      </div>

      {part.isError ? <ErrorBanner message={part.error.message} onRetry={() => void part.refetch()} /> : null}
      {part.isPending ? (
        <LoadingSkeleton>
          <PreviewStats stats={LOADING_STATS} />
        </LoadingSkeleton>
      ) : null}

      {part.data ? <PreviewContent notes={part.data.notes} stats={part.data.stats} table={part.data.table} /> : null}
    </div>
  );
}
