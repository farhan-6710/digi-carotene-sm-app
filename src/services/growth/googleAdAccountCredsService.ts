import { DB } from "@/services/db";
import { type GoogleAdsApiSession, openGoogleAdsSession } from "@/services/growth/googleAdsService";
import { supabase } from "@/services/supabaseClient";

type GoogleAccountCreds = {
  id: string;
  ad_account_id: string;
  manager_id: string | null;
  developer_token: string | null;
  oauth_client_id: string | null;
  oauth_client_secret: string | null;
  oauth_refresh_token: string | null;
};

export async function fetchGoogleAccountCreds(
  adAccountRowId: string,
): Promise<GoogleAccountCreds> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select(
      "id, ad_account_id, manager_id, developer_token, oauth_client_id, oauth_client_secret, oauth_refresh_token",
    )
    .eq("id", adAccountRowId)
    .eq("platform", "google_ads")
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Google Ads account not found.");
  return data as GoogleAccountCreds;
}

export async function openGoogleAdsSessionForAccount(
  adAccountRowId: string,
): Promise<GoogleAdsApiSession> {
  const creds = await fetchGoogleAccountCreds(adAccountRowId);
  return openGoogleAdsSession({
    customerId: creds.ad_account_id,
    managerId: creds.manager_id ?? "",
    developerToken: creds.developer_token ?? "",
    oauthClientId: creds.oauth_client_id ?? "",
    oauthClientSecret: creds.oauth_client_secret ?? "",
    oauthRefreshToken: creds.oauth_refresh_token ?? "",
  });
}
