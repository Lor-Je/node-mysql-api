import { expressjwt as jwt } from 'express-jwt';
import db from '../_helpers/db';

const config = require('../config.json');
const secret = config.secret;

export default function authorize(roles: any = []) {
    // roles param can be a single role string (e.g. Role.User or 'User')
    // or an array of roles (e.g. [Role.Admin, Role.User] or ['Admin', 'User'])
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return [
        // Authenticate JWT token and attach user to request object (req.auth)
        jwt({ secret, algorithms: ['HS256'] }),

        // Authorize based on user role
        async (req: any, res: any, next: any) => {
            const account = await db.Account.findByPk(req.auth.id);

            if (!account || (roles.length && !roles.includes(account.role))) {
                // Account no longer exists or role not authorized
                return res.status(401).json({ message: 'Unauthorized' });
            }

            // Authentication and authorization successful
            req.auth.role = account.role;
            const refreshTokens = await account.getRefreshTokens();
            req.auth.ownsToken = (token: any) => !!refreshTokens.find((x: any) => x.token === token);
            next();
        }
    ];
}
