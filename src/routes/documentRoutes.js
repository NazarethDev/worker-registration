// src/routes/documentRoutes.js
import { Router } from "express";
import { documentController } from "../controller/documentController.js";
import { uploadSingleDoc } from "../config/uploadMiddleware.js";
import { authMiddleware } from "../config/authMiddleware.js";


const documentRouter = Router();

documentRouter.use(authMiddleware);

documentRouter.get("/employees/:employeeId/documents", documentController.list);
documentRouter.put("/employees/:employeeId/documents/:docType", uploadSingleDoc, documentController.upload);
documentRouter.get("/employees/:employeeId/documents/:docType/view", documentController.view);
documentRouter.delete("/employees/:employeeId/documents/:docType", documentController.remove);

export default documentRouter;