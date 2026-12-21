IF OBJECT_ID(N'dbo.users', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.users (
    id            UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_users PRIMARY KEY DEFAULT NEWID(),
    email         NVARCHAR(254)    NOT NULL CONSTRAINT UQ_users_email UNIQUE,
    password_hash NVARCHAR(255)    NOT NULL,
    role          NVARCHAR(20)     NOT NULL CONSTRAINT DF_users_role DEFAULT 'member'
                                   CONSTRAINT CK_users_role CHECK (role IN ('member', 'admin')),
    created_at    DATETIME2        NOT NULL CONSTRAINT DF_users_created DEFAULT SYSUTCDATETIME()
  );
END

IF OBJECT_ID(N'dbo.books', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.books (
    id               INT            NOT NULL IDENTITY(1,1) CONSTRAINT PK_books PRIMARY KEY,
    title            NVARCHAR(255)  NOT NULL,
    author           NVARCHAR(255)  NOT NULL,
    isbn             NVARCHAR(20)   NOT NULL CONSTRAINT UQ_books_isbn UNIQUE,
    category         NVARCHAR(100)  NOT NULL,
    description      NVARCHAR(MAX)  NULL,
    publisher        NVARCHAR(255)  NULL,
    language         NVARCHAR(50)   NULL,
    publication_year INT            NULL,
    pages            INT            NULL,
    cover_url        NVARCHAR(1000) NULL,
    rating           DECIMAL(3,1)   NULL CONSTRAINT CK_books_rating CHECK (rating IS NULL OR (rating >= 0 AND rating <= 5))
  );
END

IF OBJECT_ID(N'dbo.favorites', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.favorites (
    user_id    UNIQUEIDENTIFIER NOT NULL CONSTRAINT FK_favorites_user FOREIGN KEY REFERENCES dbo.users(id) ON DELETE CASCADE,
    book_id    INT              NOT NULL CONSTRAINT FK_favorites_book FOREIGN KEY REFERENCES dbo.books(id) ON DELETE CASCADE,
    created_at DATETIME2        NOT NULL CONSTRAINT DF_favorites_created DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_favorites PRIMARY KEY (user_id, book_id)
  );
END

IF OBJECT_ID(N'dbo.contact_messages', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.contact_messages (
    id         UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_contact_messages PRIMARY KEY DEFAULT NEWID(),
    user_id    UNIQUEIDENTIFIER NULL CONSTRAINT FK_contact_messages_user FOREIGN KEY REFERENCES dbo.users(id) ON DELETE SET NULL,
    name       NVARCHAR(100)    NOT NULL,
    email      NVARCHAR(254)    NOT NULL,
    phone      NVARCHAR(20)     NULL,
    subject    NVARCHAR(100)    NOT NULL,
    message    NVARCHAR(2000)   NOT NULL,
    created_at DATETIME2        NOT NULL CONSTRAINT DF_contact_messages_created DEFAULT SYSUTCDATETIME()
  );
END

-- Seed books: 24 public-domain books across 8 categories. Each has its full text in
-- Library_Managment-main/books/<id>.pdf (ids 1-24 follow this insert order on a fresh
-- database). Idempotent: each row is only inserted when its ISBN is not already present,
-- so db:init can be re-run.
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781847496140')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'The Great Gatsby', N'F. Scott Fitzgerald', N'9781847496140', N'Fiction', N'A mysterious millionaire''s glittering parties mask a quiet obsession in Jazz Age Long Island.', N'Project Gutenberg', N'eng', 1925, 150, N'https://covers.openlibrary.org/b/isbn/9781847496140-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781405076500')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Frankenstein', N'Mary Shelley', N'9781405076500', N'Fiction', N'A young scientist brings a creature to life and then recoils from what he has made, in the founding novel of science fiction.', N'Project Gutenberg', N'eng', 1818, 196, N'https://covers.openlibrary.org/b/isbn/9781405076500-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9786057941732')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'The Picture of Dorian Gray', N'Oscar Wilde', N'9786057941732', N'Fiction', N'A handsome young man stays unchanged while his portrait takes on the marks of his choices.', N'Project Gutenberg', N'eng', 1890, 215, N'https://covers.openlibrary.org/b/isbn/9786057941732-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781515429777')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'The Hound of the Baskervilles', N'Arthur Conan Doyle', N'9781515429777', N'Mystery', N'Sherlock Holmes investigates a family curse and a spectral hound on the Devon moors.', N'Project Gutenberg', N'eng', 1902, 167, N'https://covers.openlibrary.org/b/isbn/9781515429777-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781519344427')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'The Adventures of Sherlock Holmes', N'Arthur Conan Doyle', N'9781519344427', N'Mystery', N'Twelve short cases in which Holmes and Dr. Watson untangle puzzles across Victorian London.', N'Project Gutenberg', N'eng', 1892, 291, N'https://covers.openlibrary.org/b/isbn/9781519344427-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9780708924419')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'The Secret Adversary', N'Agatha Christie', N'9780708924419', N'Mystery', N'Two young friends, short of money, stumble into a plot involving a missing document and a shadowy criminal mastermind.', N'Project Gutenberg', N'eng', 1922, 255, N'https://covers.openlibrary.org/b/isbn/9780708924419-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781515422990')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Alice''s Adventures in Wonderland', N'Lewis Carroll', N'9781515422990', N'Fantasy', N'A girl follows a white rabbit down a hole and meets a series of strange characters in a world that runs on dream logic.', N'Project Gutenberg', N'eng', 1865, 79, N'https://covers.openlibrary.org/b/isbn/9781515422990-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781926444208')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'The Wonderful Wizard of Oz', N'L. Frank Baum', N'9781926444208', N'Fantasy', N'A Kansas girl is swept to a magical land and sets out along the yellow brick road to find a way home.', N'Project Gutenberg', N'eng', 1900, 114, N'https://covers.openlibrary.org/b/isbn/9781926444208-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9786052302101')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Peter Pan', N'J. M. Barrie', N'9786052302101', N'Fantasy', N'Three children fly to Neverland with the boy who never grows up and face pirates, fairies and the pull of home.', N'Project Gutenberg', N'eng', 1911, 146, N'https://covers.openlibrary.org/b/isbn/9786052302101-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9780375751462')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'On the Origin of Species', N'Charles Darwin', N'9780375751462', N'Science', N'Darwin sets out his evidence that species change over time through natural selection.', N'Project Gutenberg', N'eng', 1859, 568, N'https://covers.openlibrary.org/b/isbn/9780375751462-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781499151312')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Opticks', N'Isaac Newton', N'9781499151312', N'Science', N'Newton reports his experiments on light, colour and refraction in his own words.', N'Project Gutenberg', N'eng', 1704, 248, N'https://covers.openlibrary.org/b/isbn/9781499151312-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781853264764')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'The Voyage of the Beagle', N'Charles Darwin', N'9781853264764', N'Science', N'Darwin''s own account of the five-year voyage that shaped his ideas about geology, wildlife and life on Earth.', N'Project Gutenberg', N'eng', 1839, 545, N'https://covers.openlibrary.org/b/isbn/9781853264764-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9780341972372')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'History of the Peloponnesian War', N'Thucydides', N'9780341972372', N'History', N'An eyewitness-era account of the long war between Athens and Sparta, and an early model of critical history writing.', N'Project Gutenberg', N'eng', NULL, 516, N'https://covers.openlibrary.org/b/isbn/9780341972372-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781602069312')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'A Short History of the World', N'H. G. Wells', N'9781602069312', N'History', N'A single-volume tour of human history, from the formation of the Earth to the years after the First World War.', N'Project Gutenberg', N'eng', 1922, 397, N'https://covers.openlibrary.org/b/isbn/9781602069312-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9780359786664')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'The Gallic War', N'Julius Caesar', N'9780359786664', N'History', N'Caesar''s own commentaries on his campaigns in Gaul, written in plain, controlled prose.', N'Project Gutenberg', N'eng', NULL, 419, N'https://covers.openlibrary.org/b/isbn/9780359786664-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9780613124737')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'The Autobiography of Benjamin Franklin', N'Benjamin Franklin', N'9780613124737', N'Biography', N'Franklin looks back on his rise from a Boston printer''s apprentice to scientist and statesman.', N'Project Gutenberg', N'eng', 1791, 169, N'https://covers.openlibrary.org/b/isbn/9780613124737-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781492398868')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Narrative of the Life of Frederick Douglass', N'Frederick Douglass', N'9781492398868', N'Biography', N'Douglass tells how he was born into slavery, taught himself to read and escaped to freedom.', N'Project Gutenberg', N'eng', 1845, 103, N'https://covers.openlibrary.org/b/isbn/9781492398868-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781774261422')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Up from Slavery', N'Booker T. Washington', N'9781774261422', N'Biography', N'Booker T. Washington recounts his path from enslaved child to educator and founder of Tuskegee Institute.', N'Project Gutenberg', N'eng', 1901, 191, N'https://covers.openlibrary.org/b/isbn/9781774261422-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781537062426')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'As a Man Thinketh', N'James Allen', N'9781537062426', N'Self-Development', N'A short essay on how thoughts shape character and circumstances.', N'Project Gutenberg', N'eng', 1903, 23, N'https://covers.openlibrary.org/b/isbn/9781537062426-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781543286212')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Meditations', N'Marcus Aurelius', N'9781543286212', N'Self-Development', N'The private notes of a Roman emperor on discipline, duty and keeping a calm mind.', N'Project Gutenberg', N'eng', 180, 184, N'https://covers.openlibrary.org/b/isbn/9781543286212-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9780255363655')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Self-Help', N'Samuel Smiles', N'9780255363655', N'Self-Development', N'A Victorian classic on perseverance, character and improving oneself through effort, with stories of people who did.', N'Project Gutenberg', N'eng', 1859, 360, N'https://covers.openlibrary.org/b/isbn/9780255363655-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9781515248361')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Pride and Prejudice', N'Jane Austen', N'9781515248361', N'Romance', N'Elizabeth Bennet spars with the proud Mr Darcy in Austen''s sparkling comedy of manners and marriage.', N'Project Gutenberg', N'eng', 1813, 362, N'https://covers.openlibrary.org/b/isbn/9781515248361-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9780062085634')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Jane Eyre', N'Charlotte Bronte', N'9780062085634', N'Romance', N'An orphaned governess finds love and a dark secret at Thornfield Hall.', N'Project Gutenberg', N'eng', 1847, 519, N'https://covers.openlibrary.org/b/isbn/9780062085634-L.jpg', NULL);
IF NOT EXISTS (SELECT 1 FROM dbo.books WHERE isbn = N'9788484285649')
  INSERT INTO dbo.books (title, author, isbn, category, description, publisher, language, publication_year, pages, cover_url, rating) VALUES (N'Emma', N'Jane Austen', N'9788484285649', N'Romance', N'A confident young woman plays matchmaker and learns how little she understands her own heart.', N'Project Gutenberg', N'eng', 1815, 427, N'https://covers.openlibrary.org/b/isbn/9788484285649-L.jpg', NULL);
