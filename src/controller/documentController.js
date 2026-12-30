import { HttpStatusCode } from "axios";
import { documentService } from "../service/documentService.js";

export const documentController = {
    async list(req, res, next) {
        try {
            const data = await documentService.listByEmployee(req.params.employeeId);
            return res.status(HttpStatusCode.Ok).json(data ?? {});
        } catch (err) {
            next(err);
        }
    },

    async upload(req, res, next) {
        try {
            if (!req.file) {
                return res.status(HttpStatusCode.BadRequest).json({ message: "Envie um arquivo no campo 'file'" });
            }

            const updated = await documentService.uploadDocument({
                employeeId: req.params.employeeId,
                docType: req.params.docType,
                file: req.file
            });

            return res.status(HttpStatusCode.Ok).json(updated);
        } catch (err) {
            next(err);
        }
    },

    async view(req, res, next) {
        try {
            const { name, mimeType, stream } = await documentService.viewDocument({
                employeeId: req.params.employeeId,
                docType: req.params.docType
            });

            res.setHeader("Content-Type", mimeType || "application/octet-stream");
            res.setHeader("Content-Disposition", `inline; filename="${name}"`);
            stream.pipe(res);
        } catch (err) {
            next(err);
        }
    },

    async remove(req, res, next) {
        try {
            const updated = await documentService.removeDocument({
                employeeId: req.params.employeeId,
                docType: req.params.docType
            });
            return res.status(HttpStatusCode.Ok).json(updated);
        } catch (err) {
            next(err);
        }
    }
};