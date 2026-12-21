import { query, sql } from '../db.js';
import { HttpError } from '../errors.js';
import { getBookById } from './books.service.js';

const BOOK_COLUMNS =
  'b.id, b.title, b.author, b.isbn, b.category, b.description, b.publisher, b.language, b.publication_year, b.pages, b.cover_url, b.rating';

export async function listFavorites(userId) {
  return query(
    `SELECT ${BOOK_COLUMNS}, f.created_at AS favorited_at
       FROM dbo.favorites f
       JOIN dbo.books b ON b.id = f.book_id
      WHERE f.user_id = @userId
      ORDER BY f.created_at DESC`,
    { userId: [sql.UniqueIdentifier, userId] },
  );
}

export async function addFavorite(userId, bookId) {
  const book = await getBookById(bookId); // 404 لو الكتاب مش موجود

  // الإضافة متكررة بنفس الكتاب لا تعتبر خطأ: لو موجود بالفعل نرجع بنجاح
  await query(
    `IF NOT EXISTS (SELECT 1 FROM dbo.favorites WHERE user_id = @userId AND book_id = @bookId)
       INSERT INTO dbo.favorites (user_id, book_id) VALUES (@userId, @bookId)`,
    {
      userId: [sql.UniqueIdentifier, userId],
      bookId: [sql.Int, bookId],
    },
  );
  return book;
}

export async function removeFavorite(userId, bookId) {
  const rows = await query(
    'SELECT id FROM dbo.books WHERE id = @bookId',
    { bookId: [sql.Int, bookId] },
  );
  if (!rows[0]) throw new HttpError(404, 'Book not found.');

  await query('DELETE FROM dbo.favorites WHERE user_id = @userId AND book_id = @bookId', {
    userId: [sql.UniqueIdentifier, userId],
    bookId: [sql.Int, bookId],
  });
}
