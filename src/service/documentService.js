import { employee as Employee } from "../model/employeeModel.js";
import { documentRepository } from "../repository/documentRepository.js";
import {
    deleteDriveFile,
    getDriveFileStream,
    getOrCreateEmployeeFolder,
    upsertDriveFile
} from "../integrations/driveClient.js";

const ALLOWED_DOC_TYPES = new Set([
    "identificacao",
    "comprovanteResidencia",
    "carteiraTrabalho",
    "certidao",
    "reservista",
    "comprovanteEscolaridade",
    "ASO",
    "foto"
]);

function validateDocType(docType) {
    if (!ALLOWED_DOC_TYPES.has(docType)) {
        const error = new Error(`Tipo de documento inválido: ${docType}`);
        error.statusCode = 400;
        throw error;
    }
}

export const documentService = {
    async listByEmployee(employeeId) {
        const record = await documentRepository.findByEmployeeId(employeeId);
        return record;
    },

    async uploadDocument({ employeeId, docType, file }) {
        validateDocType(docType);

        const emp = await Employee.findById(employeeId).select("nomeCompleto");
        if (!emp) {
            const error = new Error("Funcionário não encontrado");
            error.statusCode = 404;
            throw error;
        }

        const current = await documentRepository.findByEmployeeId(employeeId);
        const previous = current?.[docType];

        const folderId = await getOrCreateEmployeeFolder(emp.nomeCompleto);
        const { fileId, url } = await upsertDriveFile({
            folderId,
            fileName: docType,
            mimeType: file.mimetype,
            buffer: file.buffer,
            existingFileId: previous?.fileId ?? null
        });

        return documentRepository.upsertDocEntry(employeeId, docType, {
            uploaded: true,
            url,
            fileId
        });
    },

    async viewDocument({ employeeId, docType }) {
        validateDocType(docType);

        const current = await documentRepository.findByEmployeeId(employeeId);
        const entry = current?.[docType];

        if (!entry?.uploaded || !entry?.fileId) {
            const error = new Error("Documento não encontrado");
            error.statusCode = 404;
            throw error;
        }

        return getDriveFileStream(entry.fileId);
    },

    async removeDocument({ employeeId, docType }) {
        validateDocType(docType);

        const current = await documentRepository.findByEmployeeId(employeeId);
        const entry = current?.[docType];

        if (entry?.fileId) {
            await deleteDriveFile(entry.fileId);
        }

        return documentRepository.resetDocEntry(employeeId, docType);
    }
};