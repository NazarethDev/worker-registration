import { HttpStatusCode } from "axios";
import * as employeeService from "../service/employeeService.js";

export async function getMe(req, res) {
    try {
        const profile = await employeeService.getMyEmployeeProfile(req.userId);
        return res.status(HttpStatusCode.Ok).json(profile);
    } catch (error) {
        const status = error.statusCode || HttpStatusCode.InternalServerError;
        return res.status(status).json({ message: error.message });
    }
}

export async function updateMe(req, res) {
    try {
        const updated = await employeeService.updateMyEmployeeProfile(req.userId, req.body);
        return res.status(HttpStatusCode.Ok).json(updated);
    } catch (error) {
        const status = error.statusCode || HttpStatusCode.InternalServerError;
        return res.status(status).json({ message: error.message });
    }
}