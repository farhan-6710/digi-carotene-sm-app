import {
  DEFAULT_POST_STATUS,
  DEFAULT_POST_TYPE,
} from "@/features/posts-management/constants/postsManagement";
import { DEFAULT_POST_TIME } from "@/features/posts-management/constants/postSchedule";
import { toPostDateTimeValue } from "@/features/posts-management/utils/postScheduleUtils";
import { normalizePostTime } from "@/features/posts-management/utils/postTimeUtils";

export const emptyPostFormValues = () => ({
  projectId: "",
  projectName: "",
  postTitle: "",
  postType: DEFAULT_POST_TYPE,
  socials: [],
  postLinks: {},
  toBePostedOn: null,
  postedOn: null,
  clientStatus: DEFAULT_POST_STATUS,
});

export function buildAddFormValues(slotYear, slotMonth, date) {
  return {
    ...emptyPostFormValues(),
    toBePostedOn: {
      year: slotYear,
      month: slotMonth,
      day: date,
      time: DEFAULT_POST_TIME,
    },
  };
}

function getSlotProjectLabel(client) {
  return client.clientName
    ? `${client.name} (${client.clientName})`
    : client.name;
}

export function buildEditFormValues(client, slotYear, slotMonth, date) {
  return {
    projectId: client.projectId,
    projectName: getSlotProjectLabel(client),
    postTitle: client.postTitle ?? "",
    postType: client.postType,
    socials: client.socials ?? [],
    postLinks: client.postLinks ?? {},
    toBePostedOn:
      toPostDateTimeValue(client.toBePostedDate, client.toBePostedTime) ?? {
        year: slotYear,
        month: slotMonth,
        day: date,
        time: normalizePostTime(client.toBePostedTime),
      },
    postedOn: toPostDateTimeValue(client.postedDate, client.postedTime),
    clientStatus: client.status,
  };
}

function createDraftDayId() {
  return `day-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createDraftDay(values) {
  return {
    id: createDraftDayId(),
    values,
  };
}
