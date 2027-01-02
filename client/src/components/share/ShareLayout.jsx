import { Eye } from "lucide-react";

import { PageContent } from "@/components/layout/PageContent";
import { OrganisationLogo } from "@/components/organisation/OrganisationLogo";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PageHeader } from "@/components/shared/PageHeader";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { MessageCard } from "@/components/site/MessageCard";
import { Button } from "@/components/ui/button";

// The name of an organisation as it stands next to its logo: the first word teal, the others orange. A long name is cut off
function OrganisationName({ name }) {
  const [firstWord, ...otherWords] = name.split(" ");

  return (
    <span title={name} className="truncate font-logo text-lg leading-tight font-bold">
      <span className="text-primary">{firstWord}</span> <span className="text-logo-orange">{otherWords.join(" ")}</span>
    </span>
  );
}

// The card of the public form while it loads
function IntakeFormSkeleton() {
  return (
    <div className="mx-auto max-w-lg card-surface p-5 sm:p-6">
      <RowsSkeleton rows={5} />
    </div>
  );
}

// What stands in the middle of a shared page: its content, or why there is none
function SharedContent({ shared, heading, isForm, children }) {
  if (shared.isPending) return isForm ? <IntakeFormSkeleton /> : <DetailPageSkeleton hasPicture />;
  if (shared.data) return children;
  if (!shared.isError) {
    return (
      <FadeIn className="mx-auto max-w-md">
        <MessageCard
          picture="link-not-valid"
          title="This link does not work"
          text="It may be cut off or no longer in use. Ask the person who sent it for a new one."
        />
      </FadeIn>
    );
  }

  return (
    <PageContent>
      <PageHeader heading={heading} />
      <ErrorBanner message={shared.error.message} onRetry={() => void shared.refetch()} />
    </PageContent>
  );
}

// The frame around a shared page, for a guest without an account: which organisation shares it, and how to reach it.
// shared: the query with the shared page. Its data is null when the link is not valid, and then no organisation shows.
// isForm: the public form of the organisation, where guests also write something
export function ShareLayout({ shared, heading, isForm = false, children }) {
  const organisation = shared.data?.organisation;

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          {organisation ? (
            <FadeIn kind="header" className="flex min-w-0 items-center gap-2.5">
              <OrganisationLogo organisation={organisation} />
              <OrganisationName name={organisation.organisation_name} />
            </FadeIn>
          ) : null}
          <div className="ml-auto flex shrink-0 items-center gap-3">
            {isForm ? null : (
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Eye className="size-4" aria-hidden="true" />
                View only
              </span>
            )}
            <ThemeModeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <SharedContent shared={shared} heading={heading} isForm={isForm}>
          {children}
        </SharedContent>
      </main>
      {organisation ? (
        <footer className="border-t px-4 py-5 text-center wrap-anywhere text-muted-foreground">
          {isForm ? organisation.organisation_name : `Shared with you by ${organisation.organisation_name}`}.
          {organisation.email ? (
            <>
              {" "}
              Questions?{" "}
              <Button asChild variant="link" size="inline">
                <a href={`mailto:${organisation.email}`}>{organisation.email}</a>
              </Button>
            </>
          ) : null}
        </footer>
      ) : null}
    </div>
  );
}
