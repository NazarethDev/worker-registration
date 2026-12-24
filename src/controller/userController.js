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