// The title of a post, also when it has none
export const getPostTitle = (post) => post.post_title?.trim() || "Post without a title";

// Whose post it is: "Lotus Clinic social · Lotus Clinic"
export const getPostPlace = (post) =>
  [post.project_name?.trim(), post.client_name?.trim()].filter(Boolean).join(" · ");
