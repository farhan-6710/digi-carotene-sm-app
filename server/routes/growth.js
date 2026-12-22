import { Router } from "express";

import {
  deleteAdAccount,
  getAdAccounts,
  updateAdAccount,
} from "../controllers/growthAdAccountsController";
import { getAd, getAdDays, getAds } from "../controllers/growthAdsController";
import { getAdset, getAdsetDays, getAdsets } from "../controllers/growthAdsetsController";
import { dismissNewBest, updateBenchmarkStatus } from "../controllers/growthBenchmarkReviewsController";
import { createBenchmark, getActiveBenchmarks, getBenchmarks } from "../controllers/growthBenchmarksController";
import { getCampaign, getCampaignDays, getCampaigns } from "../controllers/growthCampaignsController";
import {
  getInstagramFollowers,
  getInstagramPost,
  getInstagramPosts,
  getInstagramProfiles,
} from "../controllers/growthInstagramController";
import { createKpiSettings } from "../controllers/growthKpiSettingsController";
import { getAdLearning, getAdsetLearning, getCampaignLearning } from "../controllers/growthLearningController";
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

// Instagram: posts and followers need ?profile_id=
router.get("/instagram-profiles", getInstagramProfiles);
router.get("/instagram-posts", getInstagramPosts);
router.get("/instagram-posts/:postId", getInstagramPost);
router.get("/instagram-followers", getInstagramFollowers);

// What a campaign or ad set is judged by. `level` says which of the two: campaign or adset
router.post("/kpi-settings", createKpiSettings);
router.get("/active-benchmarks", checkAdAccountId, getActiveBenchmarks);
router.get("/benchmarks", checkAdAccountId, getBenchmarks);
router.post("/benchmarks", createBenchmark);
router.put("/benchmarks/:id/status", updateBenchmarkStatus);
router.put("/benchmarks/:id/new-best-dismissal", dismissNewBest);

// The stored numbers. Meta and Google make the ids of campaigns, ad sets and ads, so those are any text
router.use(["/campaigns", "/adsets", "/ads"], checkAdAccountId);
router.get("/campaigns", getCampaigns);
router.get("/campaigns/:campaignId", getCampaign);
router.get("/campaigns/:campaignId/days", getCampaignDays);
router.get("/campaigns/:campaignId/learning", getCampaignLearning);
router.get("/adsets", getAdsets);
router.get("/adsets/:adsetId", getAdset);
router.get("/adsets/:adsetId/days", getAdsetDays);
router.get("/adsets/:adsetId/learning", getAdsetLearning);
router.get("/ads", getAds);
router.get("/ads/:adId", getAd);
router.get("/ads/:adId/days", getAdDays);
router.get("/ads/:adId/learning", getAdLearning);

export default router;
