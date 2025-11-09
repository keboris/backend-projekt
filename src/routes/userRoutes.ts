import { changePassword, deleteUser, getUserById, getUsers, updateUser } from '#controllers';
import { authenticate, authorize, validateBodyZod } from '#middlewares';
import { User } from '#models';
import { changePasswordSchema, userInputSchema } from '#schemas';
import { Router } from 'express';

const userRoutes = Router();

userRoutes.get('/', getUsers);

userRoutes.get('/:id', getUserById);

userRoutes.put('/:id', authenticate, authorize(User), validateBodyZod(userInputSchema), updateUser);

userRoutes.patch('/:id', authenticate, authorize(User), validateBodyZod(changePasswordSchema), changePassword);

//userRoutes.put('/:id', validateBodyZod(userInputSchema), updateUser);
userRoutes.delete('/:id', authenticate, authorize(User), deleteUser);

export default userRoutes;
