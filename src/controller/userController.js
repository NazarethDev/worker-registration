import { HttpStatusCode } from "axios";

import * as service from "../service/userService.js";

export async function register(req, res) {
    try {
        const user = await service.createUser(req.body);
        return res.status(HttpStatusCode.Created).json(user);
    } catch (error) {
        return res.status(HttpStatusCode.BadRequest).json({ message: error.message });
    }
};

export async function login(req, res) {
    try {
        const result = await service.authenticateUser(req.body);
        return res.status(HttpStatusCode.Ok).json(result);
    } catch (error) {
        return res.status(HttpStatusCode.Unauthorized).json({ message: error.message });
    }
};

export async function changePassword(req, res, next) {
    try {
        const userId = req.user?.id ?? req.user?._id;
        const result = await service.changePassword(userId, req.body);
        return res.status(HttpStatusCode.Ok).json(result);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        next(error);
    }
}

export async function forgotPassword(req, res, next) {
    try {
        const result = await service.requestPasswordReset(req.body?.email);
        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

export async function resetPassword(req, res, next) {
    try {
        const result = await service.resetPassword(req.body ?? {});
        return res.status(200).json(result);
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        next(error);
    }
}