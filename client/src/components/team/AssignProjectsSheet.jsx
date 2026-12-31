import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProjectMultiSelect } from "@/components/projects/ProjectMultiSelect";
import { FormSheet } from "@/components/shared/FormSheet";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { createProjectAssignment } from "@/services/projects/projectAssignmentsService";
import { parseProjectKey } from "@/utils/projects/projectKind";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// Puts a team member on one or more projects. currentProjectKeys: the ones they already have, left out of the list
export function AssignProjectsSheet({ member, currentProjectKeys, onClose }) {
  const queryClient = useQueryClient();
  const [projectKeys, setProjectKeys] = useState([]);

  // Assign the projects one by one. Those that are saved leave the field, so a second try does not send them again
  const assignMutation = useMutation({
    mutationFn: async () => {
      for (const key of projectKeys) {
        const { kind, id } = parseProjectKey(key);
        await createProjectAssignment(kind, member.id, id);
        setProjectKeys((keys) => keys.filter((other) => other !== key));
      }
    },
    onSuccess: () => {
      showToast("success", `Projects assigned to ${member.member_name}.`);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => refreshProjects(queryClient),
  });

  return (
    <FormSheet
      title="Assign projects"
      description={`Choose the projects ${member.member_name} works on. To make them manager, edit the project.`}
      hasUnsavedChanges={projectKeys.length > 0}
      isSaving={assignMutation.isPending}
      canSave={projectKeys.length > 0}
      saveLabel="Assign"
      onSave={() => assignMutation.mutate()}
      onClose={onClose}
    >
      <div className="space-y-2">
        <span className={FIELD_LABEL_CLASS}>Projects</span>
        <ProjectMultiSelect
          value={projectKeys}
          onChange={setProjectKeys}
          excludeProjectIds={currentProjectKeys}
          disabled={assignMutation.isPending}
        />
      </div>
    </FormSheet>
  );
}
