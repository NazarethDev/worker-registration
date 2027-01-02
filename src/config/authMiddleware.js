import jwt from 'jsonwebtoken';
import { secret } from './environmentVariablesProvider.js';
import { HttpStatusCode } from 'axios';
import { user } from '../model/userModel.js';

export const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(HttpStatusCode.Unauthorized).json({ message: 'Token não fornecido.' });
    }

    const parts = authHeader.split(' ');

    if (parts.length !== 2) {
        return res.status(HttpStatusCode.Unauthorized).json({ message: 'Erro no formato do token.' });
    }

    const [scheme, token] = parts;

    if (!/^Bearer$/i.test(scheme)) {
        return res.status(HttpStatusCode.Unauthorized).json({ message: 'Token malformatado.' });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, secret);
    } catch (err) {
        return res.status(HttpStatusCode.Unauthorized).json({ message: 'Token inválido ou expirado.' });
    }

    try {
        let role = decoded.role;

        if (!role) {
            const dbUser = await user.findById(decoded.id).select('role').lean();
            if (!dbUser) {
                return res.status(HttpStatusCode.Unauthorized).json({ message: 'Usuário não encontrado.' });
            }
            role = dbUser.role;
        }

        req.userId = decoded.id;
        req.userRole = role;
        req.user = { id: decoded.id, role };
        return next();
    } catch (err) {
        return res.status(HttpStatusCode.InternalServerError).json({ message: 'Erro ao validar usuário.' });
    }
}; 