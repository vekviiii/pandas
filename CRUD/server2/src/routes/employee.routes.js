import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import * as employee from "../controllers/employee.controller.js";

const router = Router();
router.use(protect);
router.route("/").get(employee.list).post(employee.create);
router.route("/:id").put(employee.update).delete(employee.remove);
export default router;
