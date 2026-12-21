import { HttpError } from '../errors.js';

export const notFound = (req, res) => res.status(404).json({ message: 'Not found.' });

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON body.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Payload too large.' });

  console.error(err); // التفاصيل في اللوج فقط، ولا تُرسل للعميل أبداً
  res.status(500).json({ message: 'Internal server error.' });
}
