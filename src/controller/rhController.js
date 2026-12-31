import { HttpStatusCode } from "axios";
import * as rhService from "../service/rhService.js";
import { deleteEmployeeAndUser } from "../service/employeeService.js";

export async function listAdmissions(req, res) {
    try {
        const admissions = await rhService.listAdmissions(req.query);
        return res.status(HttpStatusCode.Ok).json(admissions);
    } catch (error) {
        const status = error.statusCode || HttpStatusCode.InternalServerError;
        return res.status(status).json({ message: error.message });
    }
}

export async function getAdmissionById(req, res) {
    try {
        const admission = await rhService.getAdmissionById(req.params.id);
        return res.status(HttpStatusCode.Ok).json(admission);
    } catch (error) {
        const status = error.statusCode || HttpStatusCode.InternalServerError;
        return res.status(status).json({ message: error.message });
    }
}

export async function updateAdmission(req, res) {
    try {
        const updated = await rhService.updateAdmissionByRH(req.params.id, req.body);
        return res.status(HttpStatusCode.Ok).json(updated);
    } catch (error) {
        const status = error.statusCode || HttpStatusCode.InternalServerError;
        return res.status(status).json({ message: error.message });
    }
}

export async function deleteAdmission(req, res) {
    try {
        const result = await deleteEmployeeAndUser({
            employeeId: req.params.id,
            requester: req.user
        });
        return res.status(HttpStatusCode.Ok).json(result);
    } catch (error) {
        const status = error.statusCode || HttpStatusCode.InternalServerError;
        return res.status(status).json({ message: error.message });
    }
}