import { Bookmark, Eye, FileText, Heart, MessageCircle, Share2, ThumbsUp } from "lucide-react";

import { formatCompact } from "@/utils/results/shared/formatters";

const sum = (posts, name) => posts.reduce((total, post) => total + post[name], 0);

// "4.5 a post", or nothing without posts
function perPost(posts, name) {
  if (posts.length === 0) return null;
  const average = sum(posts, name) / posts.length;
  return `${average < 10 ? Number(average.toFixed(1)) : formatCompact(average)} a post`;
}

const toCard = (posts, id, icon, label) => ({
  id,
  icon,
  label,
  value: formatCompact(sum(posts, id)),
  description: perPost(posts, id),
});

// The number cards above the posts of an Instagram account
export const buildInstagramPostsCards = (posts) => [
  { id: "posts", icon: FileText, label: "Posts", value: formatCompact(posts.length) },
  toCard(posts, "reach", Eye, "Reach"),
  toCard(posts, "likes", Heart, "Likes"),
  toCard(posts, "comments", MessageCircle, "Comments"),
  toCard(posts, "saves", Bookmark, "Saves"),
];

// The number cards above the posts of a Facebook Page
export const buildFacebookPostsCards = (posts) => [
  { id: "posts", icon: FileText, label: "Posts", value: formatCompact(posts.length) },
  toCard(posts, "likes", ThumbsUp, "Reactions"),
  toCard(posts, "comments", MessageCircle, "Comments"),
  toCard(posts, "shares", Share2, "Shares"),
];
