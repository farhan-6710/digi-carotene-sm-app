import express, { Router } from "express";

import { deleteAdAccount, getAdAccounts, updateAdAccount } from "../controllers/adAccountsController";
import { connectAdAccount, connectOrganicAccount } from "../controllers/connectAccountController";
import { getAd } from "../controllers/adsController";
import { getAdset } from "../controllers/adsetsController";
import { dismissNewBest, updateBenchmarkStatus } from "../controllers/benchmarkReviewsController";
import { createBenchmark, getActiveBenchmarks, getBenchmarks } from "../controllers/benchmarksController";
import { getCampaign, getCampaigns } from "../controllers/campaignsController";
import {
  getInstagramFollowers,
  getInstagramPost,
  getInstagramPosts,
  getInstagramProfiles,
} from "../controllers/instagramController";
import { getAdLearning, getAdsetLearning, getCampaignLearning } from "../controllers/learningController";
import { getBreakdown, getFacebookPageNumbers } from "../controllers/liveNumbersController";
import {
  deleteOrganicAccount,
  getOrganicAccounts,
  updateOrganicAccount,
} from "../controllers/organicAccountsController";
import { emailReport, sayReportTooLarge } from "../controllers/reportEmailsController";
import { syncAdAccount, syncOrganicAccount } from "../controllers/syncAccountController";
import { checkAdAccountId, checkId } from "../lib/checkId";
import { emailLimit } from "../lib/rateLimits";

// Addresses for the results of social media and ads, under /results
const router = Router();

router.param("id", checkId);

// Connecting (POST) and /sync load the last 90 days from Meta or Google, and answer with one line per step
router.get("/organic-accounts", getOrganicAccounts);
router.post("/organic-accounts", connectOrganicAccount);
router.put("/organic-accounts/:id", updateOrganicAccount);
router.delete("/organic-accounts/:id", deleteOrganicAccount);
router.post("/organic-accounts/:id/sync", syncOrganicAccount);
router.get("/organic-accounts/:id/facebook-numbers", getFacebookPageNumbers);

router.get("/ad-accounts", getAdAccounts);
router.post("/ad-accounts", connectAdAccount);
router.put("/ad-accounts/:id", updateAdAccount);
router.delete("/ad-accounts/:id", deleteAdAccount);
router.post("/ad-accounts/:id/sync", syncAdAccount);

// Instagram: posts and followers need ?profile_id=
router.get("/instagram-profiles", getInstagramProfiles);
router.get("/instagram-posts", getInstagramPosts);
router.get("/instagram-posts/:postId", getInstagramPost);
router.get("/instagram-followers", getInstagramFollowers);

// The PDF comes as a form with a file, not as JSON, so it has its own limit and is read here, after the login check
const readReportForm = express.raw({ type: "multipart/form-data", limit: "6mb" });
router.post("/report-emails", emailLimit, readReportForm, emailReport);
router.use("/report-emails", sayReportTooLarge);

// What a campaign or ad set is judged by. `level` says which of the two: campaign or adset
router.get("/active-benchmarks", checkAdAccountId, getActiveBenchmarks);
router.get("/benchmarks", checkAdAccountId, getBenchmarks);
router.post("/benchmarks", createBenchmark);
router.put("/benchmarks/:id/status", updateBenchmarkStatus);
router.put("/benchmarks/:id/new-best-dismissal", dismissNewBest);

// The stored numbers. Meta and Google make the ids of campaigns, ad sets and ads, so those are any text.
// /breakdown is not stored: it asks Meta
router.use(["/campaigns", "/adsets", "/ads"], checkAdAccountId);
router.get("/campaigns", getCampaigns);
router.get("/campaigns/:campaignId", getCampaign);
router.get("/campaigns/:campaignId/learning", getCampaignLearning);
router.get("/campaigns/:itemId/breakdown", getBreakdown("campaign"));
router.get("/adsets/:adsetId", getAdset);
router.get("/adsets/:adsetId/learning", getAdsetLearning);
router.get("/adsets/:itemId/breakdown", getBreakdown("adset"));
router.get("/ads/:adId", getAd);
router.get("/ads/:adId/learning", getAdLearning);
router.get("/ads/:itemId/breakdown", getBreakdown("ad"));

export default router;
