import axios from "axios";

import { API_URL } from "@/constants/API";

// Email the PDF of a report. emails is a list, from and to are its first and last day
export async function emailReport({ emails, pdf, from, to, accountCount }) {
  const form = new FormData();
  emails.forEach((email) => form.append("to", email));
  form.append("from_date", from);
  form.append("to_date", to);
  form.append("account_count", accountCount);
  form.append("pdf", pdf);
  const res = await axios({ url: API_URL.EMAIL_REPORT.url, method: API_URL.EMAIL_REPORT.type, data: form });
  return res.data;
}
