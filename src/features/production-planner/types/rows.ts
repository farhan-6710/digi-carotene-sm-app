import type { ProductionPlan, ProductionPlanAssignee } from "@/features/production-planner/types/types";
import type { MemberPlanAssignment } from "@/features/team-management/types/types";

type Rel<T> = T | T[] | null;

export type ProductionPlanRow = Omit<ProductionPlan, "clients" | "manager" | "shoot_incharge"> & {
  clients: Rel<{ id: string; client_name: string }>;
  manager: Rel<ProductionPlanAssignee>;
  shoot_incharge: Rel<ProductionPlanAssignee>;
};

export type PlanAssignmentRow = MemberPlanAssignment & {
  production_plans: MemberPlanAssignment["production_plans"] | MemberPlanAssignment["production_plans"][];
};

export type PlanRoleRow = {
  id: string;
  plan_name: string;
  client_id: string;
  clients: Rel<{ id: string; client_name: string }>;
};
