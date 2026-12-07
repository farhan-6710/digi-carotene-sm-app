import type { PostLinks, PostType, StatusKey } from "@/features/posts-management/types/types";

export type SlotClient = {
  id: string;
  projectId: string;
  name: string;
  clientName?: string;
  postTitle: string | null;
  postType: PostType;
  socials: string[] | null;
  postLinks: PostLinks | null;
  toBePostedDate: string;
  toBePostedTime: string;
  postedDate: string | null;
  postedTime: string | null;
  status: StatusKey;
};

export type Slot = {
  year: number;
  month: number;
  date: number;
  day: string;
  clients: SlotClient[];
};

export type ActiveSlot = {
  year: number;
  month: number;
  date: number;
  day: string;
};

export type Week = {
  label: string;
  range: string;
  dates: number[];
};

export type DelayInfo = {
  isDelayed: boolean;
  hours: number;
};
