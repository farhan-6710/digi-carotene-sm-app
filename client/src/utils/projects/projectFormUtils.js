// Save is possible once name, client and manager are set
export function hasRequiredProjectFields(form) {
  return Boolean(form.projectName.trim() && form.clientId && form.managerId);
}

// Picking a manager takes them out of the team members
export function withManager(form, managerId) {
  return { ...form, managerId, teamMemberIds: form.teamMemberIds.filter((id) => id !== managerId) };
}

// The form of a social media project starts from the saved project, or empty for a new one (project: null)
export function toProjectForm(project) {
  return {
    projectName: project?.project_name ?? "",
    clientId: project?.client_id ?? "",
    managerId: project?.manager_id ?? "",
    teamMemberIds: project?.team_member_ids ?? [],
    ...toSocialsForm(project),
    startDate: project?.start_date ?? "",
    etaDate: project?.eta_date ?? "",
    committedSinglePosts: String(project?.committed_single_posts ?? 0),
    committedCarousels: String(project?.committed_carousels ?? 0),
    committedReels: String(project?.committed_reels ?? 0),
    committedStories: String(project?.committed_stories ?? 0),
    committedVideos: String(project?.committed_videos ?? 0),
    isActive: project?.is_active ?? true,
  };
}

export function toSocialsForm(project) {
  return {
    facebook: project?.socials?.facebook ?? "",
    instagram: project?.socials?.instagram ?? "",
    linkedin: project?.socials?.linkedin ?? "",
    youtube: project?.socials?.youtube ?? "",
    google: project?.socials?.google ?? "",
  };
}

// What the server saves. It trims the text and checks every value. An empty count is 0
export function toProjectData(form) {
  return {
    project_name: form.projectName,
    client_id: form.clientId,
    manager_id: form.managerId,
    team_member_ids: form.teamMemberIds,
    socials: toSocialsData(form),
    start_date: form.startDate || null,
    eta_date: form.etaDate || null,
    committed_single_posts: Number(form.committedSinglePosts),
    committed_carousels: Number(form.committedCarousels),
    committed_reels: Number(form.committedReels),
    committed_stories: Number(form.committedStories),
    committed_videos: Number(form.committedVideos),
    is_active: form.isActive,
  };
}

export function toSocialsData({ facebook, instagram, linkedin, youtube, google }) {
  return { facebook, instagram, linkedin, youtube, google };
}

export function getProjectDisplayLabel(project) {
  const clientName = project.clients?.client_name;
  return clientName
    ? `${project.project_name} (${clientName})`
    : project.project_name;
}
