import { employee } from "../model/employeeModel.js";
import { docs } from "../model/documentModel.js";


import { CANDIDATE_UPDATABLE_FIELDS, RH_UPDATABLE_FIELDS, sanitizeEmployeeUpdate } from "../utils/employeeFields.js";

export async function createEmployeeAccess(data) {
    return await employee.create(data);
}

export async function findAllEmployees(filter = {}) {
    return await employee
        .find(filter)
        .populate("user", "nome email role")
        .sort({ createdAt: -1 })
        .lean();
}

export async function findEmployeeById(employeeId, { includeSensitive = false } = {}) {
    const query = employee
        .findById(employeeId)
        .populate("user", "nome email role")
        .populate("documents");

    if (includeSensitive) {
        query.select("+identidadeGenero");
    }
    return await query;
}

export async function findEmployeeByUserId(userId, { includeSensitive = false } = {}) {
    const query = employee
        .findOne({ user: userId })
        .populate("documents");

    if (includeSensitive) {
        query.select("+identidadeGenero");
    }

    return await query;
}

export async function updateEmployeeByCandidate(userId, payload) {
    const safeSet = sanitizeEmployeeUpdate(payload, CANDIDATE_UPDATABLE_FIELDS);
    if (Object.keys(safeSet).length === 0) {
        return { empty: true };
    }

    const current = await employee.findOne({ user: userId }).select("status").lean();
    if (!current) return null;

    if (current.status === "convidado") {
        safeSet.status = "em_andamento";
    }

    return await employee.findOneAndUpdate(
        { user: userId },
        { $set: safeSet },
        { returnDocument: "after", runValidators: true }
    );
}

export async function updateEmployeeByRH(employeeId, payload) {
    const safeSet = sanitizeEmployeeUpdate(payload, RH_UPDATABLE_FIELDS);
    if (Object.keys(safeSet).length === 0) {
        return { empty: true };
    }

    return await employee.findByIdAndUpdate(
        employeeId,
        { $set: safeSet },
        { returnDocument: "after", runValidators: true }
    );
}

export async function findDocumentsByEmployeeId(employeeId) {
    return await docs.findOne({ employee: employeeId }).lean();
}

export async function deleteEmployeeById(employeeId) {
    return await employee.findByIdAndDelete(employeeId);
}

export async function unlinkUserFromEmployee(employeeId) {
    return await employee.findByIdAndUpdate(
        employeeId,
        { $unset: { user: "" } },
        { returnDocument: "after" }
    );
}