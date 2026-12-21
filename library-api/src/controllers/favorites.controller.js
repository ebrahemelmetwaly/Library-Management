import * as favoritesService from '../services/favorites.service.js';
import { HttpError } from '../errors.js';

export async function listFavorites(req, res) {
  res.status(200).json(await favoritesService.listFavorites(req.user.id));
}

export async function addFavorite(req, res) {
  const book = await favoritesService.addFavorite(req.user.id, req.body.bookId);
  res.status(201).json({ message: 'Book added to favorites.', book });
}

export async function removeFavorite(req, res) {
  const bookId = Number.parseInt(req.params.bookId, 10);
  if (!Number.isInteger(bookId) || bookId <= 0) throw new HttpError(404, 'Book not found.');
  await favoritesService.removeFavorite(req.user.id, bookId);
  res.status(200).json({ message: 'Book removed from favorites.' });
}
