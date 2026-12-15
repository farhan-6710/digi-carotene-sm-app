// Central map of database tables and the columns each service reads.
// Use it like: DB.POSTS.TABLE and DB.POSTS.SELECT.
// Each domain lives in services/db/; this file only joins them.

import { CORE_TABLES } from "@/services/db/coreTables";
import { CRM_TABLES } from "@/services/db/crmTables";
import { GROWTH_TABLES } from "@/services/db/growthTables";
import { TASK_TABLES } from "@/services/db/taskTables";

export const DB = {
  ...CORE_TABLES,
  ...CRM_TABLES,
  ...GROWTH_TABLES,
  ...TASK_TABLES,
} as const;
