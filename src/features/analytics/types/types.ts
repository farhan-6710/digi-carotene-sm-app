import type { Post } from "@/features/posts-management/types/types";
import type { Client } from "@/features/clients-management/types/types";
import type { TeamMember } from "@/features/team-management/types/types";
import type { ProjectListItem } from "@/features/sm-projects/types/types";

export type AnalyticsResolvedDateRange = {
  from: Date;
  to: Date;
};

export type PostActivityLevel = 0 | 1 | 2 | 3 | 4;

export type DayContribution = {
  date: string;
  completedCount: number;
  level: PostActivityLevel;
  isFuture: boolean;
};

export type ContributionWeek = {
  index: number;
  days: (DayContribution | null)[];
};

export type MonthLabel = {
  label: string;
  startColumn: number;
  endColumn: number;
};

export type PostsTopClient = {
  name: string;
  posts: number;
  posted: number;
  backlogs: number;
};

export type AnalyticsDataset = {
  posts: Post[];
  clients: Client[];
  teamMembers: TeamMember[];
  projects: ProjectListItem[];
};

export type CategoryDatum = {
  key: string;
  label: string;
  value: number;
  color: string;
};

export type LabeledValue = {
  label: string;
  value: number;
};

export type MonthlyTrendDatum = {
  month: string;
  posted: number;
  scheduled: number;
  notPosted: number;
};

export type EntityPostBreakdown = {
  id: string;
  name: string;
  meta?: string;
  total: number;
  posted: number;
  scheduled: number;
  notPosted: number;
};
