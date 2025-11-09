import { register, login, logout, me, refresh, logoutAll } from '#controllers';
import { authenticate, validateBodyZod } from '#middlewares';
import { authLoginSchema, authRegisterSchema } from '#schemas';
import { Router } from 'express';

const authRoutes = Router();

authRoutes.post('/register', validateBodyZod(authRegisterSchema), register);
authRoutes.post('/login', validateBodyZod(authLoginSchema), login);
authRoutes.post('/refresh', authenticate, refresh);

authRoutes.get('/me', authenticate, me);

authRoutes.delete('/logout', authenticate, logout);
authRoutes.delete('/logout-all', authenticate, logoutAll);

export default authRoutes;
