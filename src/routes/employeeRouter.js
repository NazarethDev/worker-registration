import { Router } from "express";
import { authMiddleware } from "../config/authMiddleware.js";
import { requireRole } from "../config/roleMiddleware.js";
import { ROLE_CANDIDATO, ROLE_RH } from "../utils/rolesUtils.js";
import * as employeeController from "../controller/employeeController.js";

const employeeRouter = Router();

employeeRouter.use(authMiddleware);

employeeRouter.get("/me", requireRole(ROLE_CANDIDATO, ROLE_RH), employeeController.getMe);
employeeRouter.put("/me", requireRole(ROLE_CANDIDATO), employeeController.updateMe);
employeeRouter.delete("/employees/me", authMiddleware, employeeController.deleteMyAccount);

export default employeeRouter;