import { Category } from '#models';
import type { categoryInputSchema } from '#schemas';
import type { RequestHandler } from 'express';
import { z } from 'zod/v4';

type CategoryInputDTO = z.infer<typeof categoryInputSchema>;
type CategoryDTO = CategoryInputDTO;

export const getCategories: RequestHandler = async (req, res) => {
  try {
    const categories = await Category.find();
    if (!categories.length) {
      return res.status(404).json({ message: 'No Category found' });
    }
    res.json(categories);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};

export const getCategoryById: RequestHandler = async (req, res) => {
  try {
    const {
      params: { id }
    } = req;
    const category = await Category.findById(id);
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.json(category);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};

export const createCategory: RequestHandler<
  unknown, // URL z.B. id: string
  any, // response
  CategoryInputDTO // request
> = async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const existingCat = await Category.findOne({ name });
  if (existingCat) {
    throw new Error('Category with this name already exists', { cause: { status: 409 } });
  }

  const category = await Category.create({ name, description });
  res.status(201).json({ message: 'Category created successfully', category });
};

export const updateCategory: RequestHandler<
  { id: string },
  { message: string; updatedCategory: CategoryDTO },
  CategoryInputDTO
> = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  const updatedCategory = await Category.findByIdAndUpdate(id);

  if (!updatedCategory) {
    throw new Error('Category not found', { cause: { status: 404 } });
  }
  updatedCategory.name = name;
  updatedCategory.description = description;

  await updatedCategory.save();

  res.status(200).json({ message: 'Category updated successfully', updatedCategory });
};

export const deleteCategory: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedCategory = await Category.findByIdAndDelete(id);

    if (!deletedCategory) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json({ message: `Category with id:${id} was deleted` });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'An unknown error occurred' });
    }
  }
};
