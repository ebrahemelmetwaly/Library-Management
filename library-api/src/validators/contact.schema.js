import { z } from 'zod';

export const contactSchema = z.object({
  name: z
    .string({ required_error: 'Name is required.' })
    .trim()
    .min(3, 'Name must be at least 3 characters.')
    .max(100, 'Name is too long.'),
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(254),
  // الهاتف اختياري: النص الفارغ يتحول إلى NULL بدل ما يفشل التحقق
  phone: z
    .string()
    .trim()
    .max(20, 'Phone number is too long.')
    .optional()
    .transform((v) => (v ? v : null)),
  subject: z
    .string({ required_error: 'Subject is required.' })
    .trim()
    .min(1, 'Subject is required.')
    .max(100, 'Subject is too long.'),
  message: z
    .string({ required_error: 'Message is required.' })
    .trim()
    .min(10, 'Message must be at least 10 characters.')
    .max(2000, 'Message is too long.'),
});
