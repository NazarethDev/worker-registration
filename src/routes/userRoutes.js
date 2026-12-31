import { Router } from "express";
import { authMiddleware } from "../config/authMiddleware.js";

import * as controller from "../controller/userController.js";

const userRouter = Router();

userRouter.post('/register', controller.register);
userRouter.post('/login', controller.login);
userRouter.put('/me/password', authMiddleware, controller.changePassword);
userRouter.post("/forgot-password", controller.forgotPassword); //solicita o link para reinicialização da senha, com o token sendo enviado no botão que há no e-mail
userRouter.post("/reset-password", controller.resetPassword); // reinicia a senha do usuário, para a nova indicada por ele. O token recebido precisa estar no body da requisição.

export default userRouter;