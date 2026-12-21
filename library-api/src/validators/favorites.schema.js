import { z } from 'zod';

export const addFavoriteSchema = z.object({
  bookId: z.coerce
    .number({ required_error: 'bookId is required.', invalid_type_error: 'bookId must be a number.' })
    .int('bookId must be an integer.')
    .positive('bookId must be a positive number.'),
});
