import { Router } from "express";

import { deletePost, getPost, getPosts } from "../controllers/postsController";
import { createPost, updatePost } from "../controllers/postSaveController";
import { updatePostStatus, updatePostStatuses } from "../controllers/postStatusController";
import { checkId } from "../lib/checkId";

// Addresses for social media posts, under /posts
const router = Router();

router.param("id", checkId);

router.get("/", getPosts);
router.get("/:id", getPost);
router.post("/", createPost);
router.put("/status", updatePostStatuses);
router.put("/:id", updatePost);
router.put("/:id/status", updatePostStatus);
router.delete("/:id", deletePost);

export default router;
