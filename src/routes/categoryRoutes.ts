import { createCategory, deleteCategory, getCategories, getCategoryById, updateCategory } from '#controllers';
import { validateBodyZod } from '#middlewares';
import { categoryInputSchema } from '#schemas';
import { Router } from 'express';

const categoryRoutes = Router();

categoryRoutes.get('/', getCategories);

categoryRoutes.post('/', validateBodyZod(categoryInputSchema), createCategory);

categoryRoutes.get('/:id', getCategoryById);
categoryRoutes.put('/:id', updateCategory);
categoryRoutes.delete('/:id', deleteCategory);

export default categoryRoutes;
