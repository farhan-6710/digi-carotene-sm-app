import { FolderKanban } from "lucide-react";

import { ClientNameLink } from "@/components/clients/ClientNameLink";
import { AddProjectPostButton } from "@/components/projects/AddProjectPostButton";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { ProjectMonth } from "@/components/projects/ProjectMonth";
import { ProjectNextStep } from "@/components/projects/ProjectNextStep";
import { SocialMediaProjectActions } from "@/components/projects/SocialMediaProjectActions";
import { RecordHero } from "@/components/shared/RecordHero";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { getMonthNextStep } from "@/utils/projects/monthNextStep";
import { getMonthProgress } from "@/utils/projects/monthProgress";

// The top card of a social media project: whose it is, how the month goes, and what to add next.
// posts: null for a person who may not see them
export function SocialMediaProjectHero({ project, posts, back, onEdit, onDelete }) {
  const today = new Date();
  const progress = posts ? getMonthProgress(project, posts, today) : null;

  return (
    <RecordHero
      back={back}
      picture={<RecordPicture icon={FolderKanban} />}
      eyebrow={<ClientNameLink clientId={project.client_id} name={project.clients?.client_name} />}
      title={project.project_name}
      facts={<ProjectFacts project={project} hasDueDate />}
      actions={<SocialMediaProjectActions project={project} onEdit={onEdit} onDelete={onDelete} />}
      nextStep={
        progress ? (
          <ProjectNextStep button={<AddProjectPostButton project={project} />}>
            {project.is_active ? getMonthNextStep(progress, today) : "This project is inactive."}
          </ProjectNextStep>
        ) : null
      }
    >
      {progress ? <ProjectMonth project={project} progress={progress} today={today} /> : null}
    </RecordHero>
  );
}
