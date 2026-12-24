import express from "express";
import cors from "cors";

import { corsOptions } from "./config/corsOptions.js";
import { authMiddleware } from "./config/authMiddleware.js";
import { requireRole } from "./config/roleMiddleware.js";

import { USER_ROLES } from './utils/rolesUtils.js';


import userRouter from "./routes/userRoutes.js";

const app = express();

app.use(cors(corsOptions));
app.use(express.json());

app.use('/user', userRouter);

export default app;