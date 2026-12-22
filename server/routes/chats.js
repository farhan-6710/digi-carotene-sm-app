import { Router } from "express";

import { getChats } from "../controllers/chatsController";

// Address for the chat window behind the header icon, under /chats
const router = Router();

router.get("/", getChats);

export default router;
