import { z } from 'zod';

const email = z
  .string({ required_error: 'Email is required.' })
  .trim()
  .toLowerCase()
  .email('Please enter a valid email address.')
  .max(254);

export const registerSchema = z.object({
  email,
  // الحد الأقصى يمنع هجمات DoS عن طريق باسورد ضخم بيستهلك CPU في الـ hashing
  password: z
    .string({ required_error: 'Password is required.' })
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.'),
});

export const loginSchema = z.object({
  email,
  password: z.string({ required_error: 'Password is required.' }).min(1).max(128),
});
