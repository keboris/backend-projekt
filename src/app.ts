import express from 'express';
import '#db';
import swaggerUI from 'swagger-ui-express';
import { categoryRoutes, orderRoutes, userRoutes, productRoutes, authRoutes } from '#routes';
import { errorHandler } from '#middlewares';
import cookieParser from 'cookie-parser';
import { openapiSpec } from '#docs';

const app = express();
const port = process.env.PORT || 8080;

app.use(express.json());
app.use(cookieParser());

app.use('/auth', authRoutes);

app.use('/users', userRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/categories', categoryRoutes);

// Docs
app.use('/docs', swaggerUI.serve, swaggerUI.setup(openapiSpec));

app.use(errorHandler);

app.listen(port, () => {
  console.log(`\x1b[34mMain app listening at http://localhost:${port}\x1b[0m`);
  console.log(`\x1b[34mSwagger docs available at http://localhost:${port}/docs\x1b[0m`);
});
