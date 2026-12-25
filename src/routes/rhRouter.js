import { Router } from "express";
import { authMiddleware } from "../config/authMiddleware.js";
import { requireRole } from "../middlewares/roleMiddleware.js";
import { USER_ROLES } from "../utils/roleUtils.js";
import * as rhController from "../controller/rhController.js";

const [RH] = USER_ROLES;
const router = Router();

router.use(authMiddleware, requireRole(RH));

router.get("/admissions", rhController.listAdmissions);
router.get("/admissions/:id", rhController.getAdmissionById);
router.put("/admissions/:id", rhController.updateAdmission);

export default router;