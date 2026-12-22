import { Router } from "express";

import { removePassword, requestPasswordReset, updatePassword } from "../controllers/accountController";
import {
  exchangeCode,
  getUser,
  login,
  logout,
  refreshSession,
  signup,
  startGoogleLogin,
} from "../controllers/authController";
import { sendInvite } from "../controllers/inviteController";
import { loginLimit, refreshLimit } from "../lib/rateLimits";
import { requireUser } from "../lib/requireUser";

const router = Router();

// These run by themselves or must always work, so they come before the login limit
router.post("/refresh", refreshLimit, refreshSession);
router.get("/user", requireUser, getUser);
router.post("/logout", requireUser, logout);

router.use(loginLimit);

// For everyone
router.post("/login", login);
router.post("/signup", signup);
router.post("/google", startGoogleLogin);
router.post("/exchange", exchangeCode);
router.post("/password-reset", requestPasswordReset);

// Only for signed-in users
router.put("/password", requireUser, updatePassword);
router.delete("/password", requireUser, removePassword);
router.post("/invite", requireUser, sendInvite);

export default router;
