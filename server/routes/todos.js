import { Router } from "express";

import { createTodo, deleteTodo, getTodos, updateTodo } from "../controllers/todosController";
import { checkId } from "../lib/checkId";

// Addresses for a member's own to-dos, under /todos
const router = Router();

router.param("id", checkId);

router.get("/", getTodos);
router.post("/", createTodo);
router.put("/:id", updateTodo);
router.delete("/:id", deleteTodo);

export default router;
