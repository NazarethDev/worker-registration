import * as repo from "../repository/userRepository.js";
import * as employeeRepo from "../repository/employeeRepository.js";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { tokenValidLimit, secret } from "../config/enviromentVariablesProvider.js";
import { normalizeRole } from "../utils/rolesUtils.js"

export async function createUser(data, { createdBy } = {}) {
    const normalizedRole = normalizeRole(data.role);
    const hashedPassword = await bcrypt.hash(data.password, 11);

    const createdUser = await repo.createUser({
        nome: data.nome,
        email: data.email,
        password: hashedPassword,
        role: normalizedRole
    });

    if (normalizedRole === "candidato") {
        try {
            await employeeRepo.createEmployeeAccess({
                user: createdUser._id,
                ...(createdBy ? { createdBy } : {}),
                nomeCompleto: createdUser.nome,
                email: createdUser.email,
                status: "convidado"
            });
        } catch (error) {
            await repo.deleteUser(createdUser._id).catch(() => { });
            throw error;
        }
    }

    return {
        message: "Usuário criado com sucesso.",
        user: {
            id: createdUser._id,
            nome: createdUser.nome,
            email: createdUser.email,
            role: createdUser.role,
            mustChangePassword: createdUser.mustChangePassword
        },
    };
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