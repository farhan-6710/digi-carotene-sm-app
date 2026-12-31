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

// Such as "4 reels" or "1 reel", and null for none. The number and its word stay on one line: \u00a0 is a space that does
// not break
function getCountText(count, word) {
  if (count === 1) return `1\u00a0${word}`;
  if (count > 1) return `${count}\u00a0${word}s`;
  return null;
}

// Such as "4 reels, 1 image". Empty when nothing is planned
export function formatPlanDeliverables(plan) {
  return [
    getCountText(plan.reels_count, "reel"),
    getCountText(plan.images_count, "image"),
    getCountText(plan.carousels_count, "carousel"),
  ]
    .filter(Boolean)
    .join(", ");
}

export function getProductionPlanDisplayLabel(plan) {
  const clientName = plan.clients?.client_name;
  return clientName ? `${plan.plan_name} (${clientName})` : plan.plan_name;
}
