import { DB } from "@/services/db";
import { clientSaveError, toClientColumns } from "@/services/clients/clientMappers";
import { supabase } from "@/services/supabaseClient";
import { linkProfileByEmail } from "@/services/team/profileLinkService";

export async function fetchClients() {
  const { data, error } = await supabase
    .from(DB.CLIENTS.TABLE)
    .select(DB.CLIENTS.SELECT)
    .order("client_name", { ascending: true });

  if (error) throw error;

  return data ?? [];
}

export async function fetchClientById(clientId) {
  const { data, error } = await supabase
    .from(DB.CLIENTS.TABLE)
    .select(DB.CLIENTS.SELECT)
    .eq("id", clientId)
    .maybeSingle();

  if (error) throw error;

  return data ?? null;
}

export async function createClient(input) {
  const { data, error } = await supabase
    .from(DB.CLIENTS.TABLE)
    .insert(toClientColumns(input))
    .select(DB.CLIENTS.SELECT)
    .single();

  if (error) throw clientSaveError(error);

  if (input.email?.trim()) {
    await linkProfileByEmail(input.email).catch(() => {});
  }

  return data;
}

export async function updateClient(clientId, input) {
  const { data, error } = await supabase
    .from(DB.CLIENTS.TABLE)
    .update({
      ...toClientColumns(input),
      ...(input.isActive !== undefined ? { is_active: input.isActive } : {}),
    })
    .eq("id", clientId)
    .select(DB.CLIENTS.SELECT)
    .single();

  if (error) throw clientSaveError(error);

  if (input.email?.trim()) {
    await linkProfileByEmail(input.email).catch(() => {});
  }

  return data;
}

export async function deleteClient(clientId) {
  const { error } = await supabase.from(DB.CLIENTS.TABLE).delete().eq("id", clientId);

  if (error) {
    if (error.code === "23503") {
      throw new Error(
        "This client is linked to portal logins or projects. Remove those first, then try again.",
      );
    }
    throw new Error(error.message ?? "Failed to delete client.");
  }
}

export async function deleteClientsByIds(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;
  for (const id of unique) {
    await deleteClient(id);
  }
}
