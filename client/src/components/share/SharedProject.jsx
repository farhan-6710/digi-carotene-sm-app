import { FolderKanban } from "lucide-react";

import { PageContent } from "@/components/layout/PageContent";
import { NextPost } from "@/components/projects/NextPost";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { SharedProjectDetailsCard } from "@/components/share/SharedProjectDetailsCard";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RecordColumns } from "@/components/shared/DetailColumns";
import { RecordHero } from "@/components/shared/DetailHero";
import { RecordNumbers } from "@/components/shared/DetailNumbers";
import { RecordPicture } from "@/components/shared/DetailPicture";
import { nextPostsFirst } from "@/utils/projects/nextPostsFirst";
import { buildPostNumbers } from "@/utils/projects/projectNumbers";

// A shared project: how far its posts are and what is next, view only. error: when loading it again failed
export function SharedProject({ project, posts, error, onRetry }) {
  return (
    <PageContent className="space-y-5">
      <RecordHero
        picture={<RecordPicture icon={FolderKanban} />}
        eyebrow={project.clients?.client_name}
        title={project.project_name}
        facts={<ProjectFacts project={project} hasDueDate />}
        nextStep={<NextPost posts={posts} />}
      >
        <RecordNumbers numbers={buildPostNumbers(posts)} />
      </RecordHero>
      {error ? <ErrorBanner message={error} onRetry={onRetry} /> : null}
      <RecordColumns side={<SharedProjectDetailsCard project={project} />}>
        <ProjectPostsTable posts={nextPostsFirst(posts)} />
      </RecordColumns>
    </PageContent>
  );
}
