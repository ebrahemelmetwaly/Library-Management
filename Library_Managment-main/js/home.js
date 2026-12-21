
let books = [];

const hoverStyles = document.createElement('style');
hoverStyles.innerHTML = `
  .book-card {
    transition: transform 0.2s ease-in-out;
  }
  .book-card:hover {
    transform: translateY(-4px);
  }
  .image-container {
    position: relative;
    overflow: hidden;
    height: 180px;
  }
  .book-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.85);
    color: white;
    opacity: 0;
    transition: opacity 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    font-size: 11px;
    text-align: center;
    overflow: hidden;
  }
  .image-container:hover .book-overlay {
    opacity: 1;
  }
`;
document.head.appendChild(hoverStyles);


// تحويل كتاب الباك اند لشكل الكائن اللي الصفحات متعودة عليه
function mapApiBook(book) {
  return {
    id: book.id,
    Name: book.title || "Unknown Title",
    author: book.author || "Unknown",
    description: book.description || "No description available.",
    publicationYear: book.publication_year != null ? book.publication_year : "N/A",
    pages: book.pages != null ? book.pages : "N/A",
    category: book.category || "General",
    publisher: book.publisher || "Unknown",
    language: book.language || "Unknown",
    alreadyReadCount: 0,
    bookLink: "bookinfo.html?id=" + book.id,
    url: book.cover_url || "images/default.jpg"
  };
}

async function getbooks() {
  try {
    const rows = await apiGetBooks();
    books = rows.map(mapApiBook);
  } catch (error) {
    console.error("Error fetching books from the library API:", error);
    books = [];
  }
}


function renderSection(containerId, booksList) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = ""; 

  booksList.forEach((book) => {
    const card = document.createElement("div");
    card.className = "book-card text-center p-2 m-2 border rounded bg-white shadow-sm";
    card.style.cursor = "pointer";
    card.style.width = "160px";

    card.innerHTML = `
      <div class="image-container rounded mb-2">
        <img src="${book.url}" alt="${book.Name}" class="img-fluid rounded" style="height: 180px; width: 100%; object-fit: cover;">
        <div class="book-overlay">
          <span>${book.description}</span>
        </div>
      </div>
      <h6 class="fw-bold text-dark text-truncate mb-1">${book.Name}</h6>
      <p class="text-muted small mb-0 text-truncate">${book.author}</p>
    `;

    
    card.addEventListener("click", function () {
      window.location.href = "bookinfo.html?id=" + book.id;
    });

    container.appendChild(card);
  });
}


async function displaybooks() {
  await getbooks();

  if (books.length === 0) return;


  const topBooksList = books.slice(0, 6);
  const newBooksList = books.slice(6, 12);
  const recommendedBooksList = books.slice(12, 18);

  renderSection("top-books", topBooksList);
  renderSection("new-books", newBooksList);
  renderSection("recommended-books", recommendedBooksList);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", displaybooks);
} else {
  displaybooks();
}