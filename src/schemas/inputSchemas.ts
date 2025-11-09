import { z } from 'zod';
import { de } from 'zod/locales';

export const userInputSchema = z
  .object({
    name: z.string({ error: 'name must be a string' }).min(2, { message: 'name must be at least 2 chars long' }),

    email: z.string({ error: 'email must be a string' }).email({ message: 'email must be a valid email address' })
  })
  .strict();

export const categoryInputSchema = z
  .object({
    name: z.string({ error: 'name must be a string' }).min(3, { message: 'name must be at least 3 chars' }),
    description: z
      .string({ error: 'description must be a string' })
      .min(5, { message: 'description must be at least 5 characters long' })
  })
  .strict();

export const productInputSchema = z
  .object({
    name: z.string({ error: 'name must be a string' }).min(5, { message: 'title must be at least 5 characters long' }),

    description: z
      .string({ error: 'description must be a string' })
      .min(5, { message: 'description must be at least 5 characters long' }),

    price: z.coerce.number({ error: 'price must be a number' }).positive(),

    categoryId: z.string({ error: 'categoryId must be a string' }).min(24, { message: 'categoryId is required' }),
    //image_url: z.url().optional(), //upload single
    image_url: z.array(z.string()).optional(), //multiple
    createdAt: z.date().optional(),
    updatedAt: z.date().optional()
  })
  .strict();

export const orderInputSchema = z.object({
  products: z.array(
    z.object({
      productId: z.string({ error: 'productId must be a string' }).min(24, { message: 'productId is required' }),
      quantity: z.number({ error: 'quantity must be a number' })
    })
  )
});

export const authRegisterSchema = z
  .object({
    email: z.string({ error: 'email must be a string' }).email({ message: 'email must be a valid email address' }),
    password: z
      .string({ error: 'password must be a string' })
      .min(6, { message: 'password must be at least 6 characters long' })
      .max(64, { message: 'password must be at most 64 characters long' })
      .regex(/[A-Z]/, { message: 'password must contain at least one uppercase letter' })
      .regex(/[a-z]/, { message: 'password must contain at least one lowercase letter' })
      .regex(/[0-9]/, { message: 'password must contain at least one number' })
      .regex(/[^A-Za-z0-9]/, { message: 'password must contain at least one special character' }),
    name: z.string({ error: 'name must be a string' }).min(2, { message: 'name must be at least 2 characters long' })
  })
  .strict();

export const authLoginSchema = z
  .object({
    email: z.string({ error: 'email must be a string' }).email({ message: 'email must be a valid email address' }),
    password: z
      .string({ error: 'password must be a string' })
      .min(6, { message: 'password must be at least 6 characters long' })
      .max(64, { message: 'password must be at most 64 characters long' })
  })
  .strict();

export const changePasswordSchema = z
  .object({
    oldPassword: z
      .string({ error: 'oldPassword must be a string' })
      .min(6, { message: 'oldPassword must be at least 6 characters long' })
      .max(64, { message: 'oldPassword must be at most 64 characters long' }),
    newPassword: z
      .string({ error: 'newPassword must be a string' })
      .min(6, { message: 'newPassword must be at least 6 characters long' })
      .max(64, { message: 'newPassword must be at most 64 characters long' })
      .regex(/[A-Z]/, { message: 'newPassword must contain at least one uppercase letter' })
      .regex(/[a-z]/, { message: 'newPassword must contain at least one lowercase letter' })
      .regex(/[0-9]/, { message: 'newPassword must contain at least one number' })
      .regex(/[^A-Za-z0-9]/, { message: 'newPassword must contain at least one special character' }),
    confirmNewPassword: z
      .string({ error: 'confirmNewPassword must be a string' })
      .min(6, { message: 'confirmNewPassword must be at least 6 characters long' })
      .max(64, { message: 'confirmNewPassword must be at most 64 characters long' })
  })
  .refine(data => data.newPassword === data.confirmNewPassword, {
    path: ['confirmNewPassword'],
    message: 'newPassword and confirmNewPassword must match'
  })
  .strict();
