import { connectAdAccount } from "@/services/growth/adAccountConnectService";
import { updateAdAccount } from "@/services/growth/adAccountUpdateService";
import { connectOrganicAccount } from "@/services/growth/organicAccountConnectService";
import { updateOrganicAccount } from "@/services/growth/organicAccountUpdateService";

/** Connects or updates an organic account; returns the success toast text. */
export async function saveOrganicAccount(form, editId, options) {
  if (editId) {
    await updateOrganicAccount(editId, form);
    return "Organic account updated.";
  }
  await connectOrganicAccount(form, options);
  return "Account connected and data synced.";
}

/** Connects or updates an ad account; returns the success toast text. */
export async function saveAdAccount(form, editId, options) {
  if (editId) {
    await updateAdAccount(editId, form);
    return "Ad account updated.";
  }
  await connectAdAccount(form, options);
  return "Ad account connected and data synced.";
}
