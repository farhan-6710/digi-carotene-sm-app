// Central map of the Growth tables and the columns each service reads, for the services that still ask Supabase directly.
// Use it like: DB.X.TABLE and DB.X.SELECT.
export { GROWTH_TABLES as DB } from "@/services/db/growthTables";
