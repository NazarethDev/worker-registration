import * as repo from "../repository/userRepository.js";
import * as employeeRepo from "../repository/employeeRepository.js";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { tokenValidLimit, secret } from "../config/enviromentVariablesProvider.js";
import { normalizeRole } from "../utils/rolesUtils.js"

export async function createUser(data) {
    const nomalizedRole = normalizeRole(data.role);
    const hashedPassword = await bcrypt.hash(data.password, 11);

    const user = await repo.createUser({
        nome: data.nome,
        email: data.email,
        password: hashedPassword,
        role: nomalizedRole
    });

    if (nomalizedRole == 'candidato') {
        data = {
            user: user._id,
            nomeCompleto: user.nome,
            email: user.email,
            status: 'convidado'
        }
        await employeeRepo.createEmployeeAccess(data)
    } 

    return await authenticateUser({
        email: data.email,
        password: data.password
    });
}

export async function authenticateUser(data) {
    const user = await repo.findByEmail(data.email);
    if (!user) {
        throw new Error('Credenciais inválidas.');
    }
    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
        throw new Error('Credenciais inválidas.');
    }
    const token = jwt.sign(
        { id: user._id, email: user.email },
        secret,
        { expiresIn: tokenValidLimit }
    );
    return {
        user: {
            id: user._id,
            nome: user.nome,
            email: user.email,
        },
        token,
    };
}