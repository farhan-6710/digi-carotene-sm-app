import { Router } from "express";

import {
  exchangeCode,
  login,
  logout,
  refreshSession,
  requestPasswordReset,
  signup,
  startGoogleLogin,
  updatePassword,
} from "../controllers/authController";
import { emailTriesLimit, loginLimit, refreshLimit } from "../lib/rateLimits";
import { requireUser } from "../lib/login/requireUser";

// Addresses for signing in and passwords, under /auth
const router = Router();

// These run by themselves or must always work, so they come before the login limit
router.post("/refresh", refreshLimit, refreshSession);
router.post("/logout", requireUser, logout);

router.use(loginLimit);

// For everyone
router.post("/login", emailTriesLimit, login);
router.post("/signup", signup);
router.post("/google", startGoogleLogin);
router.post("/exchange", exchangeCode);
router.post("/password-reset", requestPasswordReset);

// Only for signed-in users
router.put("/password", requireUser, updatePassword);

export default router;
