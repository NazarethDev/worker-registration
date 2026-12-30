import * as employeeRepo from "../repository/employeeRepository.js";
import { documentRepository } from "../repository/documentRepository.js";

export async function listAdmissions(queryParams = {}) {
    const filter = {};
    if (queryParams.status) {
        filter.status = queryParams.status;
    }

    return await employeeRepo.findAllEmployees(filter);
}

export async function getAdmissionById(employeeId) {
    const admission = await employeeRepo.findEmployeeById(employeeId, {
        includeSensitive: true
    });

    if (!admission) {
        const error = new Error("Processo de admissão não encontrado.");
        error.statusCode = 404;
        throw error;
    }

    return admission;
}

export async function updateAdmissionByRH(employeeId, payload) {
    const updated = await employeeRepo.updateEmployeeByRH(employeeId, payload);

    if (updated?.empty) {
        const error = new Error("Nenhum campo válido informado para atualização.");
        error.statusCode = 400;
        throw error;
    }

    if (!updated) {
        const error = new Error("Processo de admissão não encontrado.");
        error.statusCode = 404;
        throw error;
    }

    return updated;
}