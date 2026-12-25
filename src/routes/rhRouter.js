import { Router } from "express";
import { authMiddleware } from "../config/authMiddleware.js";
import { requireRole } from "../middlewares/roleMiddleware.js";
import { ROLE_RH } from "../utils/rolesUtils.js";
import * as rhController from "../controller/rhController.js";

const router = Router();

router.use(authMiddleware, requireRole(ROLE_RH));

router.get("/admissions", rhController.listAdmissions);
router.get("/admissions/:id", rhController.getAdmissionById);
router.put("/admissions/:id", rhController.updateAdmission);

export default router;