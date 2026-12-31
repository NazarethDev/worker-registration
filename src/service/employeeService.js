import * as employeeRepo from "../repository/employeeRepository.js";
import * as userRepo from "../repository/userRepository.js";
import { documentRepository } from "../repository/documentRepository.js"
import { deleteDriveFileSafe, findEmployeeFolderId } from "../integrations/driveClient.js";

const DOC_FIELDS = [
    "identificacaoFrente",
    "identificacaoVerso",
    "comprovanteResidencia",
    "carteiraTrabalho",
    "certidao",
    "reservista",
    "comprovanteEscolaridade",
    "ASO",
    "foto"
]

export async function getMyEmployeeProfile(userId) {
    const profile = await employeeRepo.findEmployeeByUserId(userId, {
        includeSensitive: true
    });

    if (!profile) {
        const error = new Error("Cadastro de admissão não encontrado para este usuário.");
        error.statusCode = 404;
        throw error;
    }

    return profile;
}

export async function updateMyEmployeeProfile(userId, payload) {
    const updated = await employeeRepo.updateEmployeeByCandidate(userId, payload);

    if (updated?.empty) {
        const error = new Error("Nenhum campo válido informado para atualização.");
        error.statusCode = 400;
        throw error;
    }

    if (!updated) {
        const error = new Error("Cadastro de admissão não encontrado para este usuário.");
        error.statusCode = 404;
        throw error;
    }

    return updated;
}

function extractDriveFileIds(docRecord) {
    if (!docRecord) return [];
    const ids = new Set();

    for (const field of DOC_FIELDS) {
        const fileId = docRecord[field]?.fileId;
        if (fileId) ids.add(fileId);
    }

    return [...ids];
}

export async function deleteMyAccount(requester) {
    const userId = requester?.id ?? requester?._id;
    const emp = await employeeRepo.findEmployeeByUserId(userId);

    if (!emp) {
        const error = new Error("Cadastro de candidato não encontrado.");
        error.statusCode = 404;
        throw error;
    }

    return await deleteEmployeeAndUser({
        employeeId: emp._id,
        requester
    });
}

export async function deleteEmployeeAndUser({ employeeId, requester }) {
    const emp = await employeeRepo.findEmployeeById(employeeId);
    if (!emp) {
        const error = new Error("Funcionário/candidato não encontrado.");
        error.statusCode = 404;
        throw error;
    }

    const requesterId = String(requester.id ?? requester._id);
    const isRH = requester.role === "rh";
    const isOwner = emp.user && String(emp.user._id ?? emp.user) === requesterId;

    if (!isRH && !isOwner) {
        const error = new Error("Você não tem permissão para excluir este registro.");
        error.statusCode = 403;
        throw error;
    }

    const userId = emp.user?._id ?? emp.user ?? null;

    if (!isRH && emp.status === "concluido") {
        await employeeRepo.unlinkUserFromEmployee(emp._id);

        if (userId) {
            await userRepo.deleteUser(userId);
        }

        return {
            message: "Usuário excluído. Os dados e documentos da admissão foram preservados pois o processo já está concluído.",
            deleted: {
                employeeDeleted: false,
                userDeleted: Boolean(userId),
                driveFilesProcessed: 0,
                driveFolderDeleted: false
            }
        };
    }

    const docRecord = await documentRepository.findByEmployeeId(emp._id);
    const fileIds = extractDriveFileIds(docRecord);
    const folderId = emp.nomeCompleto
        ? await findEmployeeFolderId(emp.nomeCompleto).catch(() => null)
        : null;

    const driveResults = await Promise.all(
        fileIds.map((id) => deleteDriveFileSafe(id))
    );

    if (folderId) {
        await deleteDriveFileSafe(folderId).catch((err) => {
            console.warn("Não foi possível remover a pasta do Drive:", err.message);
        });
    }

    await documentRepository.deleteByEmployeeId(emp._id);
    await employeeRepo.deleteEmployeeById(emp._id);

    if (userId) {
        await userRepo.deleteUser(userId);
    }

    return {
        message: "Usuário, funcionário e registros do Google Drive excluídos com sucesso.",
        deleted: {
            employeeDeleted: true,
            userDeleted: Boolean(userId),
            driveFilesProcessed: driveResults.length,
            driveFolderDeleted: Boolean(folderId)
        }
    };
}