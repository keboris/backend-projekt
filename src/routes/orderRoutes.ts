import { createOrder, deleteOrder, getOrderById, getOrders, updateOrder } from '#controllers';
import { authenticate, authorize, validateBodyZod } from '#middlewares';
import { Order } from '#models';
import { orderInputSchema } from '#schemas';
import { Router } from 'express';

const orderRoutes = Router();

//orderRoutes.get('/', getOrders);

orderRoutes.use((req, res, next) => {
  console.log('🟢 METHOD:', req.method, '| PATH:', req.originalUrl);
  next();
});

// prettier-ignore
orderRoutes.route('/')
  .get(getOrders)
  .post(authenticate, 
    authorize(Order), 
    validateBodyZod(orderInputSchema), 
    createOrder);

// prettier-ignore
orderRoutes
  .route('/:id')
  .get(getOrderById)
  .put(authenticate, 
    authorize(Order), 
    validateBodyZod(orderInputSchema),
    updateOrder)
  .delete(authenticate, authorize(Order), deleteOrder);

export default orderRoutes;
