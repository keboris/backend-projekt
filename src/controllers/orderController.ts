import { Order, Product } from '#models';
import type { orderInputSchema } from '#schemas';
import type { RequestHandler } from 'express';
import { z } from 'zod/v4';

type OrderInputDTO = z.infer<typeof orderInputSchema>;

export const createOrder: RequestHandler<unknown, any, OrderInputDTO> = async (req, res) => {
  console.log('🚨 createOrder called');
  const { products } = req.body;
  console.log('Creating order with products:', products);

  if (!products || !Array.isArray(products) || !products.length) {
    return res.status(400).json({ error: 'Products are required' });
  }

  const productIds = products?.map(p => p.productId);
  const foundProducts = await Product.find({ _id: { $in: productIds } });
  if (foundProducts.length !== products.length) {
    return res.status(400).json({ error: 'One or more products not found' });
  }

  let total = 0;
  for (const item of products) {
    const product = foundProducts.find(p => p.id.toString() === item.productId.toString());
    if (product) {
      total += product.price * item.quantity;
    }
  }

  const order = await Order.create({
    userId: req.user?.id,
    products,
    total
  });

  await order.populate('userId', 'name email');
  await order.populate('products.productId', 'name price');

  res.status(201).json({ message: 'Order Created', order });
};

export const getOrders: RequestHandler = async (req, res) => {
  console.log('🚨 getOrders called');
  try {
    const orders = await Order.find()
      .populate('userId', 'name email roles')
      .populate('products.productId', 'name price')
      .lean();

    if (!orders.length) {
      return res.status(404).json({ message: 'No Order found' });
    }
    res.json(orders);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};

export const getOrderById: RequestHandler = async (req, res) => {
  try {
    const {
      params: { id }
    } = req;
    const order = await Order.findById(id)
      .populate('userId', 'name email')
      .populate('products.productId', 'name price');
    if (!order) return res.status(404).json({ error: 'Order not Found' });
    res.json(order);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};

export const updateOrder: RequestHandler<{ id: string }, any, OrderInputDTO> = async (req, res) => {
  try {
    const { id } = req.params;
    const { products } = req.body;

    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ error: 'userId and products (no empty array) are required' });
    }

    const productIds = products.map(p => p.productId);
    const foundProducts = await Product.find({ _id: { $in: productIds } });
    if (foundProducts.length !== products.length) {
      return res.status(400).json({ error: 'One or more products not found' });
    }

    let total = 0;
    for (const item of products) {
      const product = foundProducts.find(p => p.id.toString() === item.productId.toString());
      if (product) {
        total += product.price * item.quantity;
      }
    }

    const order = await Order.findByIdAndUpdate(
      id,
      {
        products,
        total
      },
      { new: true, runValidators: true }
    )
      .populate('userId', 'name email')
      .populate('products.productId', 'name price');

    if (!order) throw new Error('Order not found', { cause: { status: 404 } });

    res.json({ message: 'Order updated', order });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};

export const deleteOrder: RequestHandler = async (req, res) => {
  const { id } = req.params;

  const order = await Order.findByIdAndDelete(id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  res.json({ message: `Order with id:${id} was deleted` });
};
