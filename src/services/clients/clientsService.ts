import { DB } from "@/services/db";
import { clientSaveError, toClientColumns } from "@/services/clients/clientMappers";
import { supabase } from "@/services/supabaseClient";
import { linkProfileByEmail, resetProfilesForClient } from "@/services/auth/profilesService";
import type { Client, CreateClientInput, UpdateClientInput } from "@/features/clients-management/types/types";

export async function fetchClients(): Promise<Client[]> {
  const { data, error } = await supabase
    .from(DB.CLIENTS.TABLE)
    .select(DB.CLIENTS.SELECT)
    .order("client_name", { ascending: true });

  if (error) throw error;

  return (data ?? []) as Client[];
}

export async function fetchClientById(clientId: string): Promise<Client | null> {
  const { data, error } = await supabase
    .from(DB.CLIENTS.TABLE)
    .select(DB.CLIENTS.SELECT)
    .eq("id", clientId)
    .maybeSingle();

  if (error) throw error;

  return (data as Client | null) ?? null;
}

export async function createClient(input: CreateClientInput): Promise<Client> {
  const { data, error } = await supabase
    .from(DB.CLIENTS.TABLE)
    .insert(toClientColumns(input))
    .select(DB.CLIENTS.SELECT)
    .single();

  if (error) throw clientSaveError(error);

  if (input.email?.trim()) {
    await linkProfileByEmail(input.email).catch(() => {});
  }

  return data as Client;
}

export async function updateClient(
  clientId: string,
  input: UpdateClientInput,
): Promise<Client> {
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

  return data as Client;
}

export async function deleteClient(clientId: string): Promise<void> {
  // Unlink portal logins first; ignore failures since the FK is ON DELETE SET NULL.
  await resetProfilesForClient(clientId).catch(() => {});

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

export async function deleteClientsByIds(ids: string[]): Promise<void> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;
  for (const id of unique) {
    await deleteClient(id);
  }
}
