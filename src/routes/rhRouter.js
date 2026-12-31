import { Router } from "express";
import { authMiddleware } from "../config/authMiddleware.js";
import { requireRole } from "../config/roleMiddleware.js";
import { ROLE_RH } from "../utils/rolesUtils.js";
import * as rhController from "../controller/rhController.js";

const rhRouter = Router();

rhRouter.use(authMiddleware, requireRole(ROLE_RH));

rhRouter.get("/admissions", rhController.listAdmissions);
rhRouter.get("/admissions/:id", rhController.getAdmissionById);
rhRouter.put("/admissions/:id", rhController.updateAdmission);
rhRouter.delete("/admissions/:id", rhController.deleteAdmission);

export default rhRouter;