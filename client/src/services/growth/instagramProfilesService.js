import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

function mapProfile(row) {
  return {
    id: row.id,
    instagramId: row.instagram_id,
    username: row.username,
    followersCount: row.followers_count,
    organicAccountId: row.organic_account_id,
  };
}

export async function fetchInstagramProfiles() {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_PROFILES.TABLE)
    .select(DB.GROWTH_ORGANIC_PROFILES.SELECT)
    .order("username", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapProfile);
}

export async function createInstagramProfile(input) {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_PROFILES.TABLE)
    .insert({
      instagram_id: input.instagramId,
      username: input.username,
      followers_count: input.followersCount,
      organic_account_id: input.organicAccountId,
    })
    .select(DB.GROWTH_ORGANIC_PROFILES.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapProfile(data);
}

export async function updateInstagramProfileStats(profileId, followersCount, username) {
  const { error } = await supabase
    .from(DB.GROWTH_ORGANIC_PROFILES.TABLE)
    .update({
      followers_count: followersCount,
      username,
    })
    .eq("id", profileId);

  if (error) throw new Error(error.message);
}

export async function fetchInstagramProfileById(profileId) {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_PROFILES.TABLE)
    .select(DB.GROWTH_ORGANIC_PROFILES.SELECT)
    .eq("id", profileId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapProfile(data) : null;
}

export async function fetchInstagramProfileByOrganicAccountId(organicAccountId) {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_PROFILES.TABLE)
    .select(DB.GROWTH_ORGANIC_PROFILES.SELECT)
    .eq("organic_account_id", organicAccountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapProfile(data) : null;
}
