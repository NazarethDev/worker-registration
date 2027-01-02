import nodemailer from "nodemailer";

import { MAIL_HOST, MAIL_PORT, MAIL_SECURE, MAIL_USER, MAIL_PASS, MAIL_FROM, FRONTEND_URL } from "../config/environmentVariablesProvider.js";

const transporter = nodemailer.createTransport({
    host: MAIL_HOST,
    port: Number(MAIL_PORT) || 465,
    secure: MAIL_SECURE === "true",
    auth: {
        user: MAIL_USER,
        pass: MAIL_PASS
    }
});

export async function sendCandidateInviteEmail({ to, nome, email, temporaryPassword }) {
    const loginUrl = `${FRONTEND_URL || "http://localhost:5173"}/login`;

    const subject = "Início do processo de admissão - Envio de documentos";

    const text = [
        `Olá, ${nome}!`,
        "",
        "Seu cadastro foi criado para o início da coleta de documentos da sua admissão.",
        "",
        "Dados de acesso:",
        `E-mail: ${email}`,
        `Senha provisória: ${temporaryPassword}`,
        `Acesse em: ${loginUrl}`,
        "",
        "Por segurança, você deverá alterar sua senha no primeiro acesso."
    ].join("\n");

    const html = `
        <div style="font-family: Arial, sans-serif; color: #222; line-height: 1.5; max-width: 560px;">
            <h2 style="margin-bottom: 8px;">Olá, ${nome}!</h2>
            <p>Seu cadastro foi criado para o início da coleta de documentos da sua admissão.</p>

            <div style="background: #f4f4f5; padding: 14px 16px; border-radius: 6px; margin: 16px 0;">
                <p style="margin: 4px 0;"><strong>E-mail:</strong> ${email}</p>
                <p style="margin: 4px 0;"><strong>Senha provisória:</strong> ${temporaryPassword}</p>
            </div>

            <p>
                <a href="${loginUrl}" style="display: inline-block; padding: 10px 16px; background: #0d6efd; color: #fff; text-decoration: none; border-radius: 4px;">
                    Acessar sistema
                </a>
            </p>

            <p style="font-size: 13px; color: #555; margin-top: 16px;">
                Por segurança, você deverá alterar sua senha no primeiro acesso.
            </p>
        </div>
    `;

    return await transporter.sendMail({
        from: MAIL_FROM || MAIL_USER,
        to,
        subject,
        text,
        html
    });
}

export async function sendPasswordResetEmail({ to, nome, resetUrl, expiresInMinutes = 15 }) {
    const subject = "Redefinição de senha - Coleta de documentos";

    const text = [
        `Olá, ${nome}!`,
        "",
        "Recebemos uma solicitação para redefinir a senha da sua conta.",
        `Acesse o link a seguir para criar uma nova senha: ${resetUrl}`,
        "",
        `Este link expira em ${expiresInMinutes} minutos.`,
        "Se você não solicitou essa alteração, ignore este e-mail."
    ].join("\n");

    const html = `
        <div style="font-family: Arial, sans-serif; color: #222; line-height: 1.5; max-width: 560px;">
            <h2 style="margin-bottom: 8px;">Olá, ${nome}!</h2>
            <p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>

            <p style="margin: 18px 0;">
                <a href="${resetUrl}" style="display: inline-block; padding: 10px 16px; background: #0d6efd; color: #fff; text-decoration: none; border-radius: 4px;">
                    Redefinir senha
                </a>
            </p>

            <p style="font-size: 13px; color: #555;">
                Este link expira em ${expiresInMinutes} minutos. Se você não solicitou essa alteração, ignore este e-mail.
            </p>
        </div>
    `;

    return await transporter.sendMail({
        from: MAIL_FROM || MAIL_USER,
        to,
        subject,
        text,
        html
    });
}