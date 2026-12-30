// The form of a production plan starts from the saved plan, or empty for a new one (plan: null)
export function toPlanForm(plan) {
  return {
    clientId: plan?.client_id ?? "",
    planName: plan?.plan_name ?? "",
    planDescription: plan?.plan_description ?? "",
    shootDate: plan?.shoot_date ?? "",
    reelsCount: String(plan?.reels_count ?? 0),
    imagesCount: String(plan?.images_count ?? 0),
    carouselsCount: String(plan?.carousels_count ?? 0),
    managerId: plan?.manager_id ?? "",
    shootInchargeId: plan?.shoot_incharge_id ?? "",
  };
}

// Save is possible once client, name, shoot date, manager and shoot incharge are set
export function hasRequiredPlanFields(form) {
  return Boolean(form.clientId && form.planName.trim() && form.shootDate && form.managerId && form.shootInchargeId);
}

// What the server saves. It trims the text and checks every value. An empty count is not valid
export function toPlanData(form) {
  return {
    client_id: form.clientId,
    plan_name: form.planName,
    plan_description: form.planDescription,
    shoot_date: form.shootDate,
    reels_count: parseInt(form.reelsCount, 10),
    images_count: parseInt(form.imagesCount, 10),
    carousels_count: parseInt(form.carouselsCount, 10),
    manager_id: form.managerId,
    shoot_incharge_id: form.shootInchargeId,
  };
}

// Such as "4 reels, 1 image". Empty when nothing is planned.
// A number and its word stay on one line: \u00a0 is a space that does not break
export function formatPlanDeliverables(plan) {
  return [
    plan.reels_count > 0
      ? `${plan.reels_count}\u00a0reel${plan.reels_count > 1 ? "s" : ""}`
      : null,
    plan.images_count > 0
      ? `${plan.images_count}\u00a0image${plan.images_count > 1 ? "s" : ""}`
      : null,
    plan.carousels_count > 0
      ? `${plan.carousels_count}\u00a0carousel${plan.carousels_count > 1 ? "s" : ""}`
      : null,
  ]
    .filter(Boolean)
    .join(", ");
}

export function getProductionPlanDisplayLabel(plan) {
  const clientName = plan.clients?.client_name;
  return clientName ? `${plan.plan_name} (${clientName})` : plan.plan_name;
}
