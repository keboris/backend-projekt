import type { RequestHandler } from 'express';
import { z } from 'zod/v4';
import { productInputSchema } from '#schemas';
import { Product } from '#models';
import { Types } from 'mongoose';

type ProductInputDTO = z.infer<typeof productInputSchema>;
type ProductDTO = ProductInputDTO;

//MULTIPLE UPLOAD
export const createProduct: RequestHandler<unknown, any, ProductInputDTO> = async (req, res, next) => {
  try {
    if (req.body.price) {
      req.body.price = Number(req.body.price);
    }
    const { name, description, price, categoryId } = req.body;

    if (!name || !description || !price || !categoryId) {
      return res.status(400).json({ error: 'name, description, price, and categoryId are required' });
    }
    const files = (req.files as Express.Multer.File[]) || [];

    const imageUrl = files.map(file => file.path);

    const newProduct = await Product.create({
      name,
      description,
      price,
      categoryId,
      image_url: imageUrl
    });

    console.log('cloudinary upload results');

    res.status(201).json(newProduct);
  } catch (error) {
    next(error);
  }
};

export const getProducts: RequestHandler = async (req, res) => {
  try {
    const products = await Product.find().populate('categoryId', 'name').lean();
    if (!products.length) {
      return res.status(404).json({ message: 'No Product found' });
    }

    res.json(products);
  } catch (error: unknown) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};

export const getProductById: RequestHandler = async (req, res) => {
  try {
    const {
      params: { id }
    } = req;
    const product = await Product.findById(id).populate('categoryId', 'name');
    if (!product) return res.status(404).json({ error: `Product with id:${id} not found` });
    res.json(product);
  } catch (error: unknown) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};

export const updateProduct: RequestHandler<{ id: string }, any, ProductDTO> = async (req, res) => {
  try {
    const {
      body: { name, description, price, categoryId },
      params: { id }
    } = req;
    if (!name || !description || !price || !categoryId)
      return res.status(400).json({ error: 'name, description, price, and categoryId are required' });

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    product.name = name;
    product.description = description;
    product.price = price;
    product.categoryId = new Types.ObjectId(categoryId);
    await product.save();

    const populatedProduct = await product.populate('categoryId', 'name');
    res.json({ message: 'Product updated successfully', populatedProduct });
  } catch (error: unknown) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};

export const deleteProduct: RequestHandler = async (req, res) => {
  try {
    const {
      params: { id }
    } = req;
    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    res.json({ message: `Product : ${product.name} was deleted` });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};
