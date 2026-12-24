import { employee } from "../model/employeeModel.js"

export async function createEmployeeAccess(data) {
    return await employee.create(data);
}