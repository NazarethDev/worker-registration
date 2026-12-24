import { HttpStatusCode } from 'axios';
import { USER_ROLES } from '../utils/rolesUtils.js';

export const requireRole = (...allowedRoles) => {
    const invalidRoles = allowedRoles.filter((role) => !USER_ROLES.includes(role));
    if (invalidRoles.length > 0) {
        throw new Error(`Role inválida em requireRole: ${invalidRoles.join(', ')}`);
    }

    return (req, res, next) => {
        const role = req.user?.role ?? req.userRole;

        if (!req.userId || !role) {
            return res.status(HttpStatusCode.Unauthorized).json({ message: 'Não autenticado.' });
        }

        if (!allowedRoles.includes(role)) {
            return res.status(HttpStatusCode.Forbidden).json({ message: 'Acesso negado.' });
        }

        return next();
    };
};