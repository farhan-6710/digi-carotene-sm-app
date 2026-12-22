import { format } from "date-fns";

function isPostedStatus(status) {
  return status === "posted";
}

function buildPostedNowFields(now = new Date()) {
  return {
    date: format(now, "yyyy-MM-dd"),
    time: format(now, "h:mm a"),
  };
}

export function getPostStatusUpdateFields(status) {
  if (!isPostedStatus(status)) {
    return { postedDate: null, postedTime: null };
  }

  const posted = buildPostedNowFields();
  return {
    postedDate: posted.date,
    postedTime: posted.time,
  };
}
