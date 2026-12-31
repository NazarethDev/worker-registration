import express from "express";
import cors from "cors";

import { corsOptions } from "./config/corsOptions.js";
import { authMiddleware } from "./config/authMiddleware.js";
import { requireRole } from "./config/roleMiddleware.js";

import { USER_ROLES } from './utils/rolesUtils.js';


import userRouter from "./routes/userRoutes.js";
import employeeRouter from "./routes/employeeRouter.js";
import documentRouter from "./routes/documentRoutes.js";
import rhRouter from "./routes/rhRouter.js";
import healthRouter from "./routes/healthRouter.js";

const app = express();

app.use(cors(corsOptions));
app.use(express.json());

app.use("/health", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
}, healthRouter);

app.use('/user', userRouter);
app.use('/', employeeRouter);
app.use('/document', documentRouter);
app.use('/', rhRouter);


export default app;