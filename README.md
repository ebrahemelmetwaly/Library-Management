# Library Management

A small library app: a static HTML/CSS/JS frontend (Bootstrap) in
`Library_Managment-main/` and a Node.js API (Express 5, SQL Server, JWT)
in `library-api/`.

## Run steps

1. **Create the database** — in SQL Server, create an empty database named
   `LibraryDb` and a login/user the API can connect with (matching
   `DB_USER` / `DB_PASSWORD` in `library-api/.env`):

   ```sql
   CREATE DATABASE LibraryDb;
   ```

2. **Install dependencies** (in `library-api/`):

   ```bash
   cd library-api
   npm install
   ```

   Copy `library-api/.env.example` to `library-api/.env`, set a strong `JWT_SECRET`,
   and adjust the `DB_*` values to match your SQL Server setup. Never commit `.env`.

3. **Create the tables and seed data**:

   ```bash
   npm run db:init
   ```

   This creates `dbo.users`, `dbo.books`, `dbo.favorites` and
   `dbo.contact_messages`, and seeds 24 books across 8 categories.
   It is safe to re-run.

4. **Start the API**:

   ```bash
   npm start
   ```

   The API listens on `http://localhost:5000` (health check:
   `GET /api/health`).

5. **Open the frontend** — serve `Library_Managment-main/` with
   **Live Server** on **127.0.0.1:5500** (the origin already allowed in
   `CORS_ORIGIN`), then open `index.html`, register an account, and log in.

## API overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | — | Create an account |
| POST | `/api/auth/login` | — | Log in, returns a JWT |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/books?q=&category=&author=` | — | List/search books |
| GET | `/api/books/:id` | — | One book |
| GET | `/api/favorites` | Bearer | The logged-in user's favorite books |
| POST | `/api/favorites` `{ bookId }` | Bearer | Add a favorite |
| DELETE | `/api/favorites/:bookId` | Bearer | Remove a favorite |
| POST | `/api/contact` `{ name, email, phone, subject, message }` | optional | Send a contact message (linked to the user when a valid token is sent) |
