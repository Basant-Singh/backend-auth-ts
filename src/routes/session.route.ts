import { Router } from "express";
import { deleteSessionsHandler, getSessionsHandler } from "../controllers/session.controller.js";

const router = Router();

router.get("/", getSessionsHandler)
router.delete("/:id", deleteSessionsHandler)

export default router;