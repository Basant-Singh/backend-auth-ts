import { Router } from "express";
import { forgotPasswordHandler, loginHandler, logoutHandler, refreshHandler, registerHandler, resetPasswordHandler, verifyEmailHandler } from "../controllers/auth.controller.js";
import { catchError } from "../utils/catchError.js";

const router = Router();

router.post("/register",registerHandler);
router.post("/login",loginHandler);
router.post("/logout",logoutHandler);
router.get("/refresh",refreshHandler);
router.post("/email/verify/:id",verifyEmailHandler);
router.post("/password/forgot",forgotPasswordHandler);
router.post("/password/reset/:id",resetPasswordHandler);

export default router;