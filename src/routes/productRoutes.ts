import { createProduct, deleteProduct, getProductById, getProducts, updateProduct } from '#controllers';
import { upload, validateBodyZod } from '#middlewares';
import { productInputSchema } from '#schemas';
import { Router } from 'express';

const productRoutes = Router();

productRoutes.get('/', getProducts);

productRoutes.post('/', upload.array('image', 5), validateBodyZod(productInputSchema), createProduct);

productRoutes.get('/:id', getProductById);
productRoutes.put('/:id', updateProduct);
productRoutes.delete('/:id', deleteProduct);

export default productRoutes;
