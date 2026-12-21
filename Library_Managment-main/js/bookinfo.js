
// الكتاب بيتحمّل من الباك اند بـ GET /api/books/:id، والآيدي بييجي من ?id= في الرابط.
// كاحتياطي بنقبل آيدي كتاب اتخزن قبل كده في localStorage "thebook".
// لو مفيش كتاب مختار أصلًا بنعرض رسالة واضحة بدل ما الصفحة تقع.

let book = null;

const languageNames = {
    "eng": "English",
    "ara": "Arabic",
    "fre": "French",
    "fra": "French",
    "spa": "Spanish",
    "ger": "German",
    "deu": "German",
    "ita": "Italian",
    "por": "Portuguese",
    "rus": "Russian",
    "chi": "Chinese",
    "zho": "Chinese",
    "jpn": "Japanese",
    "kor": "Korean",
    "tur": "Turkish",
    "heb": "Hebrew",
    "dut": "Dutch",
    "nld": "Dutch"
};

// تحويل كتاب الباك اند لشكل الكائن اللي الصفحة متعودة عليه
function mapApiBook(row) {
  return {
    id: row.id,
    Name: row.title || "Unknown Title",
    author: row.author || "Unknown",
    description: row.description || "No description available.",
    publicationYear: row.publication_year != null ? row.publication_year : "N/A",
    pages: row.pages != null ? row.pages : "N/A",
    category: row.category || "General",
    publisher: row.publisher || "Unknown",
    language: row.language || "Unknown",
    alreadyReadCount: 0,
    bookLink: "bookinfo.html?id=" + row.id,
    url: row.cover_url || "images/default.jpg"
  };
}

function selectedBookId() {
  const fromUrl = new URLSearchParams(window.location.search).get("id");
  if (fromUrl) return fromUrl;
  try {
    const stored = JSON.parse(localStorage.getItem("thebook") || "null");
    if (stored && stored.id) return stored.id;
  } catch (e) { /* تجاهل */ }
  return null;
}

function showNoBook() {
  document.getElementById('bookname').innerHTML = "No book selected";
  document.getElementById('bookauthor').innerHTML = "";
  document.getElementById('categoryname').innerHTML = "";
  document.getElementById('year').innerHTML = "";
  document.getElementById('language').innerHTML = "";
  document.getElementById('desription').innerHTML =
    'Please choose a book from the <a href="catalog.html">catalog</a> first.';
}

let starReview = document.querySelectorAll('.starreview');
let ratingKey;
let commentsKey;
let savedComments = [];

function printStars(index) {
  for (let j = 0; j < starReview.length; j++) {
    if (j < index) {
      starReview[j].classList.remove('fa-regular');
      starReview[j].classList.add('fa-solid', 'filled');
    } else {
      starReview[j].classList.add('fa-regular');
      starReview[j].classList.remove('fa-solid', 'filled');
    }
  }
}

function buildReviewCard(text, rating, id) {
  const starsHtml = Array.from({ length: 5 }, function (_, i) {
    return `<i class="fa-${i < rating ? 'solid' : 'regular'} fa-star star"></i>`;
  }).join('');

  const reviewCard = document.createElement('div');
  reviewCard.className = 'rev1 border border-1 rounded-2 w-md-75 py-2 mt-3 px-3';
  reviewCard.innerHTML =
    `<div class="d-flex justify-content-between align-items-start">
      <img src="images/person.jpg" width="80" height="80" class="rounded-circle mb-2 border border-1 border-secondary-subtle" alt="">
      <div>
        <i class="fa-solid fa-trash text-muted" style="cursor:pointer;" id="delete-btn"></i>
      </div>
    </div>
    <h6>You</h6>
    <p class="review-text">${text}</p>
    <div class="rewstar">${starsHtml}</div>`
  ;

  reviewCard.querySelector('#delete-btn').addEventListener('click', function () {
    savedComments = savedComments.filter(function (c) {
      return c.id !== id;
    });
    localStorage.setItem(commentsKey, JSON.stringify(savedComments));
    reviewCard.remove();
  });

  return reviewCard;
}

function initReviews() {
  ratingKey = 'bookRating_' + book.id;
  commentsKey = 'bookComments_' + book.id;
  let savedRating = localStorage.getItem(ratingKey) || 0;
  printStars(savedRating);

  for (let i = 0; i < starReview.length; i++) {
    starReview[i].addEventListener("click", function (e) {
      let index = e.target.getAttribute("data-value");
      localStorage.setItem(ratingKey, index);
      printStars(index);
    });
  }

  savedComments = JSON.parse(localStorage.getItem(commentsKey)) || [];
  savedComments.forEach(function (c) {
    document.getElementById('reviewsList').prepend(buildReviewCard(c.text, c.rating, c.id));
  });

  document.getElementById('sendBtn').addEventListener('click', function () {
    const input = document.getElementById('commentInput');
    const text = input.value.trim();
    let currentRating = localStorage.getItem(ratingKey) || 0;

    if (!text) return;

    const newComment = { id: Date.now(), text: text, rating: currentRating };

    document.getElementById('reviewsList').prepend(buildReviewCard(newComment.text, newComment.rating, newComment.id));

    savedComments.push(newComment);
    localStorage.setItem(commentsKey, JSON.stringify(savedComments));

    input.value = '';
  });
}

async function initBookInfo() {
  const id = selectedBookId();
  if (!id) {
    showNoBook();
    return;
  }

  try {
    book = mapApiBook(await apiGetBook(id));
  } catch (err) {
    console.error("Error loading book:", err);
    showNoBook();
    return;
  }

  // favorites.js بيقرأ الآيدي من الرابط ويدير حالة القلب وحفظ المفضلة
  document.getElementById('displayedbook').setAttribute("src", book.url);
  document.getElementById('bookname').innerHTML = book.Name;
  document.getElementById('bookauthor').innerHTML = book.author;
  document.getElementById('categoryname').innerHTML = book.category;
  document.getElementById('desription').innerHTML = book.description;
  document.getElementById('year').innerHTML = `Year : ${book.publicationYear}`;
  document.getElementById('language').innerHTML = `Language : ${languageNames[book.language] || book.language}`;

  initReviews();
  initBookButtons();
}


const installedKey = "installedBooks";

function getInstalledIds() {
  try {
    return JSON.parse(localStorage.getItem(installedKey) || "[]");
  } catch (e) {
    return [];
  }
}

function isInstalled(id) {
  return getInstalledIds().some(function (x) { return String(x) === String(id); });
}

function refreshInstallButton() {
  const btn = document.getElementById("installBtn");
  if (!btn || !book) return;
  if (isInstalled(book.id)) {
    btn.textContent = "Installed";
    btn.classList.add("opacity-75");
  } else {
    btn.textContent = "Install";
    btn.classList.remove("opacity-75");
  }
}

function bookFilePath() {
  return "books/" + encodeURIComponent(book.id) + ".pdf";
}

function toggleInstall() {
  if (!book) return;
  const ids = getInstalledIds();
  if (!isInstalled(book.id)) {
    // تنزيل ملف الكتاب على الجهاز
    const a = document.createElement("a");
    a.href = bookFilePath();
    a.download = String(book.Name).replace(/[\\/:*?"<>|]+/g, "").trim() + ".pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    ids.push(book.id);
  } else {
    // الضغط مرة ثانية يزيل علامة التثبيت فقط
    const i = ids.findIndex(function (x) { return String(x) === String(book.id); });
    ids.splice(i, 1);
  }
  localStorage.setItem(installedKey, JSON.stringify(ids));
  refreshInstallButton();
}

function openReadingView() {
  if (!book) return;
  window.open(bookFilePath(), "_blank");
}

function initBookButtons() {
  const installBtn = document.getElementById("installBtn");
  const readBtn = document.getElementById("readBtn");
  if (installBtn) installBtn.addEventListener("click", toggleInstall);
  if (readBtn) readBtn.addEventListener("click", openReadingView);
  refreshInstallButton();
}

initBookInfo();
