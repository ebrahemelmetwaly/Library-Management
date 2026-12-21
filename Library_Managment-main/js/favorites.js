

(function () {
    // المفضلة دلوقتي على السيرفر (GET/POST/DELETE /api/favorites)،
    // ودي نسخة محلية في الذاكرة من آيديهات الكتب المفضلة عشان رسم القلوب بسرعة
    let favoriteIds = null; // null = لسه ما اتحملتش
    let favoritesReady = null;

    function loadFavorites() {
        if (!favoritesReady) {
            favoritesReady = apiGetFavorites()
                .then(function (rows) {
                    favoriteIds = new Set(rows.map(function (b) { return Number(b.id); }));
                    return favoriteIds;
                })
                .catch(function (err) {
                    console.error("Error loading favorites:", err);
                    favoriteIds = new Set();
                    return favoriteIds;
                });
        }
        return favoritesReady;
    }

    function isFavorite(book) {
        return !!book && !!favoriteIds && favoriteIds.has(Number(book.id));
    }

    async function toggleFavorite(book) {
        await loadFavorites();
        if (isFavorite(book)) {
            await apiRemoveFavorite(book.id);
            favoriteIds.delete(Number(book.id));
            return false;
        }
        await apiAddFavorite(book.id);
        favoriteIds.add(Number(book.id));
        return true;
    }

    function injectStyles() {
        if (document.getElementById("fav-heart-styles")) return;
        let style = document.createElement("style");
        style.id = "fav-heart-styles";
        style.textContent = `
            .fav-heart-injected{
                position: absolute;
                top: 14px;
                right: 14px;
                font-size: 1.3rem;
                color: #fff;
                text-shadow: 0 0 3px rgba(0,0,0,0.8), 0 0 6px rgba(0,0,0,0.6);
                cursor: pointer;
                opacity: 0;
                z-index: 2;
                transition: opacity 0.15s ease, transform 0.15s ease;
            }
            .item:hover .fav-heart-injected{ opacity: 1; }
            .fav-heart-injected:hover{ transform: scale(1.15); }
            .fav-heart-injected.active{ opacity: 1; color: #dc3545; text-shadow: none; }
        `;
        document.head.appendChild(style);
    }


    function setupCatalogHearts() {
        let box = document.getElementById("box");
        if (!box) return; // not the catalog page

        injectStyles();

        function decorateCards() {
            box.querySelectorAll(".bookimg").forEach(img => {
                let card = img.closest(".item");
                if (!card) return;
                let index = img.getAttribute("data-index");
                let book = (typeof books !== "undefined") ? books[index] : null;
                if (!book) return;

                // قلب موجود بالفعل: نحدّث حالته بس (المفضلة ممكن تكون اتحملت بعده)
                let existing = card.querySelector(".fav-heart-injected");
                if (existing) {
                    let fav = isFavorite(book);
                    existing.classList.toggle("fa-solid", fav);
                    existing.classList.toggle("active", fav);
                    existing.classList.toggle("fa-regular", !fav);
                    return;
                }

                card.style.position = "relative";

                let heart = document.createElement("i");
                heart.className = "fa-heart fav-heart-injected " + (isFavorite(book) ? "fa-solid active" : "fa-regular");
                heart.title = "Add to favorites";
                heart.addEventListener("click", function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleFavorite(book).then(function (nowFav) {
                        heart.classList.toggle("fa-solid", nowFav);
                        heart.classList.toggle("active", nowFav);
                        heart.classList.toggle("fa-regular", !nowFav);
                    }).catch(function (err) {
                        console.error("Error updating favorites:", err);
                    });
                });
                card.appendChild(heart);
            });
        }


        new MutationObserver(decorateCards).observe(box, { childList: true });
        // نرسم القلوب بعد ما المفضلة تتحمل عشان حالتها تبقى صح من أول مرة
        loadFavorites().then(decorateCards);
        decorateCards();
    }


    function setupBookInfoHeart() {
        let openHeart = document.getElementById("openheart");
        let closeHeart = document.getElementById("closeheart");
        if (!openHeart || !closeHeart) return;

        // الكتاب الحالي بييجي من ?id= في الرابط (bookinfo.js بيحمّله من الـ API)
        let idFromUrl = new URLSearchParams(window.location.search).get("id");
        let stored = null;
        try { stored = JSON.parse(localStorage.getItem("thebook") || "null"); } catch (e) { /* تجاهل */ }
        let bookId = idFromUrl ? Number(idFromUrl) : (stored && stored.id ? Number(stored.id) : null);
        if (!bookId) return;

        let book = { id: bookId };

        function paint() {
            let fav = isFavorite(book);
            openHeart.classList.toggle("d-none", fav);
            closeHeart.classList.toggle("d-none", !fav);
        }

        loadFavorites().then(paint);

        function onToggle() {
            toggleFavorite(book).then(paint).catch(function (err) {
                console.error("Error updating favorites:", err);
            });
        }
        openHeart.addEventListener("click", onToggle);
        closeHeart.addEventListener("click", onToggle);
    }

    document.addEventListener("DOMContentLoaded", function () {
        setupCatalogHearts();
        setupBookInfoHeart();
    });
})();
