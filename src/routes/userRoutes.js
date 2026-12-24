import { Router } from "express";
import { authMiddleware } from "../config/authMiddleware.js";

import * as controller from "../controller/userController.js";

const userRouter = Router();

userRouter.post('/register', controller.register);
userRouter.post('/login', controller.login);

export default userRouter;