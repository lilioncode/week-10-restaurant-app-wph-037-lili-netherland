import { z } from 'zod';

const phoneRegex = /^(\+62|62|0)[0-9]{8,13}$/;

export const loginSchema = z.object({
  email: z
    .email('Please enter a valid email address')
    .trim()
    .min(1, 'Email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(80, 'Name is too long'),
    email: z
      .email('Please enter a valid email address')
      .trim()
      .min(1, 'Email is required'),
    phone: z
      .string()
      .trim()
      .min(1, 'Phone number is required')
      .regex(phoneRegex, 'Please enter a valid Indonesian phone number'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name is too long'),
  email: z
    .email('Please enter a valid email address')
    .trim()
    .min(1, 'Email is required'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required')
    .regex(phoneRegex, 'Please enter a valid Indonesian phone number'),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
