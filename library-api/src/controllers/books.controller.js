import * as booksService from '../services/books.service.js';
import { HttpError } from '../errors.js';

export async function listBooks(req, res) {
  const { q, category, author } = req.query;
  const books = await booksService.listBooks({
    q: typeof q === 'string' && q.trim() ? q.trim() : undefined,
    category: typeof category === 'string' && category.trim() ? category.trim() : undefined,
    author: typeof author === 'string' && author.trim() ? author.trim() : undefined,
  });
  res.status(200).json(books);
}

export async function getBook(req, res) {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Book not found.');
  res.status(200).json(await booksService.getBookById(id));
}
