import { Router } from "express";
import * as healthController from "../controller/healthController.js";

const healthRouter = Router();

healthRouter.get("/", healthController.liveness);
healthRouter.get("/ready", healthController.readiness);

export default healthRouter;