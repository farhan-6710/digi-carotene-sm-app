import { Router } from "express";

import {
  deleteAdAccount,
  getAdAccounts,
  updateAdAccount,
} from "../controllers/growthAdAccountsController";
import { getAd, getAdDays, getAds } from "../controllers/growthAdsController";
import { getAdset, getAdsetDays, getAdsets } from "../controllers/growthAdsetsController";
import { getCampaign, getCampaignDays, getCampaigns } from "../controllers/growthCampaignsController";
import {
  deleteOrganicAccount,
  getOrganicAccounts,
  updateOrganicAccount,
} from "../controllers/growthOrganicAccountsController";
import { checkAdAccountId } from "../lib/checkAdAccountId";
import { checkId } from "../lib/checkId";

// Addresses for Growth, under /growth
const router = Router();

router.param("id", checkId);

router.get("/organic-accounts", getOrganicAccounts);
router.put("/organic-accounts/:id", updateOrganicAccount);
router.delete("/organic-accounts/:id", deleteOrganicAccount);

router.get("/ad-accounts", getAdAccounts);
router.put("/ad-accounts/:id", updateAdAccount);
router.delete("/ad-accounts/:id", deleteAdAccount);

// The stored numbers. Meta and Google make the ids of campaigns, ad sets and ads, so those are any text
router.use(["/campaigns", "/adsets", "/ads"], checkAdAccountId);
router.get("/campaigns", getCampaigns);
router.get("/campaigns/:campaignId", getCampaign);
router.get("/campaigns/:campaignId/days", getCampaignDays);
router.get("/adsets", getAdsets);
router.get("/adsets/:adsetId", getAdset);
router.get("/adsets/:adsetId/days", getAdsetDays);
router.get("/ads", getAds);
router.get("/ads/:adId", getAd);
router.get("/ads/:adId/days", getAdDays);

export default router;
