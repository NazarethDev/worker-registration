import { Router } from "express";
import { authMiddleware } from "../config/authMiddleware.js";
import { requireRole } from "../middlewares/roleMiddleware.js";
import { USER_ROLES } from "../utils/rolesUtils.js";
import * as employeeController from "../controller/employeeController.js";

const [, candidato] = USER_ROLES;
const router = Router();

router.use(authMiddleware);

router.get("/me", requireRole(USER_ROLES), employeeController.getMe);
router.put("/me", requireRole(candidato), employeeController.updateMe);

export default router;