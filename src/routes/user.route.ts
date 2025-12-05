import { Router } from "express";
import { getLoggedInUser } from "../controllers/user.controller.js";

const router = Router();


router.get("/", getLoggedInUser)

export default router;