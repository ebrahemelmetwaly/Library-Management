import { query, sql } from '../db.js';
import { HttpError } from '../errors.js';

const BOOK_COLUMNS =
  'id, title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating';

export async function listBooks({ q, category, author } = {}) {
  const conditions = [];
  const inputs = {};

  if (q) {
    conditions.push('(title LIKE @q OR author LIKE @q)');
    inputs.q = [sql.NVarChar(255), `%${q}%`];
  }
  if (category) {
    conditions.push('category = @category');
    inputs.category = [sql.NVarChar(100), category];
  }
  if (author) {
    conditions.push('author LIKE @author');
    inputs.author = [sql.NVarChar(255), `%${author}%`];
  }

  const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
  return query(`SELECT ${BOOK_COLUMNS} FROM dbo.books${where} ORDER BY title`, inputs);
}

export async function getBookById(id) {
  const rows = await query(`SELECT ${BOOK_COLUMNS} FROM dbo.books WHERE id = @id`, {
    id: [sql.Int, id],
  });
  if (!rows[0]) throw new HttpError(404, 'Book not found.');
  return rows[0];
}
