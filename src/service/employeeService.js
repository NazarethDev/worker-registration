import * as employeeRepo from "../repository/employeeRepository.js";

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