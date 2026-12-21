(function () {
    // المفضلة بتتقرأ وتتمسح من السيرفر (GET/DELETE /api/favorites)
    let favs = [];

    // تحويل كتاب الباك اند لشكل الكائن اللي الصفحة متعودة عليه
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
            bookLink: "bookinfo.html?id=" + book.id,
            url: book.cover_url || "images/default.jpg"
        };
    }

    async function loadFavorites() {
        const rows = await apiGetFavorites();
        favs = rows.map(mapApiBook);
        return favs;
    }

    function renderFavorites() {
        let favBox = document.getElementById("favBox");
        if (!favBox) return;

        if (favs.length === 0) {
            favBox.innerHTML = `<h1 class="text-secondary-emphasis p-4">No Favorite Books Yet</h1>`;
            return;
        }

        let x = "";
        for (let i = 0; i < favs.length; i++) {
            x += `
                <div class="item col-xl-3 col-md-4 col-sm-6">
                    <div class="item p-2 border border-1 rounded-2 bg-light-subtle position-relative">
                        <a href="bookinfo.html?id=${favs[i].id}" class="favbook-open" data-index="${i}">
                            <img src="${favs[i].url}" alt="${favs[i].Name}" class="w-100 bookimg">
                        </a>
                        <i class="fa-solid fa-heart favbook-remove"
                           title="Remove from favorites"
                           data-book-id="${favs[i].id}"
                           data-bookLink="${favs[i].bookLink}"
                           style="position:absolute; top:14px; right:14px; font-size:1.3rem; color:#dc3545; cursor:pointer; text-shadow:0 0 3px rgba(0,0,0,0.5);"></i>
                    </div>
                </div>`;
        }

        favBox.innerHTML = x;
    }

    document.addEventListener("DOMContentLoaded", function () {
        let favBox = document.getElementById("favBox");
        if (!favBox) return;

        loadFavorites()
            .then(renderFavorites)
            .catch(function (err) {
                console.error("Error loading favorites:", err);
                favBox.innerHTML = `<h1 class="text-secondary-emphasis p-4">Could not load your favorite books.</h1>`;
            });

        favBox.addEventListener("click", function (e) {
            let removeIcon = e.target.closest(".favbook-remove");
            if (removeIcon) {
                let bookId = removeIcon.getAttribute("data-book-id");
                apiRemoveFavorite(bookId)
                    .then(function () {
                        favs = favs.filter(f => String(f.id) !== String(bookId));
                        renderFavorites();
                    })
                    .catch(function (err) {
                        console.error("Error removing favorite:", err);
                    });
                return;
            }

            // رابط الكارت نفسه بيودي لـ bookinfo.html?id=... فمش محتاجين تدخل
        });
    });
})();
