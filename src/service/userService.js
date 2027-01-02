import * as repo from "../repository/userRepository.js";
import * as employeeRepo from "../repository/employeeRepository.js";

import { sendCandidateInviteEmail, sendPasswordResetEmail } from "../integrations/mailClient.js";

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { HttpStatusCode } from "axios";

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutos

import { tokenValidLimit, secret } from "../config/environmentVariablesProvider.js";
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

    let emloyeeRecord = null;
    let inviteEmailSent = false;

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

        try {
            await sendCandidateInviteEmail({
                to: createdUser.email,
                nome: createdUser.nome,
                email: createdUser.email,
                temporaryPassword: data.password
            });
            inviteEmailSent = true;
        } catch (mailError) {

            console.error("Falha ao enviar e-mail de convite:", mailError.message);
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

export async function changePassword(userId, { currentPassword, newPassword }) {
    if (!currentPassword || !newPassword) {
        const error = new Error("Informe a senha atual e a nova senha.");
        error.statusCode = 400;
        throw error;
    }

    if (newPassword.length < 8) {
        const error = new Error("A nova senha deve ter pelo menos 8 caracteres.");
        error.statusCode = 400;
        throw error;
    }

    if (currentPassword === newPassword) {
        const error = new Error("A nova senha deve ser diferente da senha atual.");
        error.statusCode = 400;
        throw error;
    }

    const existingUser = await repo.findByIdWithPassword(userId);
    if (!existingUser) {
        const error = new Error("Usuário não encontrado.");
        error.statusCode = 404;
        throw error;
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, existingUser.password);
    if (!isCurrentValid) {
        const error = new Error("Senha atual inválida.");
        error.statusCode = 401;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 11);
    await repo.updatePassword(existingUser._id, hashedPassword, {
        mustChangePassword: false
    });

    return {
        message: "Senha alterada com sucesso."
    };
}

function hashResetToken(rawToken) {
    return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function requestPasswordReset(email) {
    const genericResponse = {
        message: "Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha."
    };

    if (!email) {
        return genericResponse;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await repo.findByEmail(normalizedEmail);

    if (!existingUser) {
        return genericResponse;
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await repo.setResetPasswordToken(existingUser._id, tokenHash, expiresAt);

    const baseUrl = FRONTEND_URL || "http://localhost:5173";
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

    try {
        await sendPasswordResetEmail({
            to: existingUser.email,
            nome: existingUser.nome,
            resetUrl,
            expiresInMinutes: 15
        });
    } catch (mailError) {
        console.error("Falha ao enviar e-mail de redefinição de senha:", mailError.message);
    }

    return genericResponse;
}

export async function resetPassword({ token, newPassword }) {
    if (!token || !newPassword) {
        const error = new Error("Token e nova senha são obrigatórios.");
        error.statusCode = 400;
        throw error;
    }

    if (newPassword.length < 8) {
        const error = new Error("A nova senha deve ter pelo menos 8 caracteres.");
        error.statusCode = 400;
        throw error;
    }

    const tokenHash = hashResetToken(token);
    const existingUser = await repo.findByValidResetToken(tokenHash);

    if (!existingUser) {
        const error = new Error("Token inválido ou expirado.");
        error.statusCode = 400;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 11);
    await repo.updatePasswordAndClearReset(existingUser._id, hashedPassword, {
        mustChangePassword: false
    });

    return {
        message: "Senha redefinida com sucesso."
    };
}