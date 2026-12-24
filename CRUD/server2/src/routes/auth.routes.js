import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import * as auth from "../controllers/auth.controller.js";

const router = Router();
router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/logout", auth.logout);
router.get("/me", protect, auth.me);
export default router;
