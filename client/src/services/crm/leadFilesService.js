import axios from "axios";

import { API_URL } from "@/constants/API";

// Save one group of rows from a file, at most 200. Answers { created, updated, failed }
export async function importLeads(rows) {
  const res = await axios({ url: API_URL.IMPORT_LEADS.url, method: API_URL.IMPORT_LEADS.type, data: { rows } });
  return res.data;
}

// Write a finished import in the audit log: { file_name, created, updated, skipped, failed }
export async function saveImportLog(data) {
  const res = await axios({ url: API_URL.SAVE_IMPORT_LOG.url, method: API_URL.SAVE_IMPORT_LOG.type, data });
  return res.data;
}

// Get when these leads entered each stage, for the file. The server writes the export in the audit log
export async function exportLeads(ids) {
  const res = await axios({ url: API_URL.EXPORT_LEADS.url, method: API_URL.EXPORT_LEADS.type, data: { ids } });
  return res.data;
}
