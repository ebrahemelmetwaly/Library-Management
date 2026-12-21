let books = [];
let categories = [];
let authors = [];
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

    return books;
}

async function displaybooks() {
    await getbooks();

    for (let i = 0; i < books.length; i++){
        if (!categories.includes(books[i].category))
            categories.push(books[i].category);
        if (!authors.includes(books[i].author))
            authors.push(books[i].author);
    }
    categories.sort();
    authors.sort();
    // filter buttons
    selectors(categories, 'categorySelect', 'Categories');
    selectors(authors, 'authorSelect', 'Authors');

    document.getElementById("categorySelect").addEventListener("change", filterBooks);
    document.getElementById("authorSelect").addEventListener("change", filterBooks);
    document.getElementById("search").addEventListener("input", filterBooks);
    // رابط الصورة نفسه بيودي لصفحة الكتاب بـ ?id=، فمفيش حاجة تتخزن محليًا
        filterBooks();

}

function selectors(data,id,name) {
    let x = `<option value='all' selected> All ${name}</option>`;
    for (let i = 0; i < data.length; i++){
        x += `
        <option value="${data[i]}">${data[i]}</option>
        `
    }
    document.getElementById(id).innerHTML = x;
}


function filterBooks() {
    let selectedCategory = document.getElementById('categorySelect').value;
    let selectedAuthor = document.getElementById('authorSelect').value;
    let searchValue = document.getElementById("search").value.toLowerCase();

    let x = "";
    for (let i = 0; i < books.length; i++) {
        let matchCategory = (selectedCategory === 'all' || books[i].category === selectedCategory);
        let matchAuthor = (selectedAuthor === 'all' || books[i].author === selectedAuthor);
        let matchSearch = (books[i].Name.toLowerCase().includes(searchValue) || books[i].author.toLowerCase().includes(searchValue));

        if (matchCategory && matchAuthor && matchSearch) {
            x += `
                <div class="item col-xl-3 col-md-4 col-sm-6 ">
                    <div class="item p-2 border border-1 rounded-2 bg-light-subtle">
               <a href="bookinfo.html?id=${books[i].id}"><img src="${books[i].url}" alt="${books[i].Name}" class="w-100 bookimg" data-index="${i}"></a>
               
             </div>
           </div> `
        }
    }

    if (x === '') {
        document.getElementById("box").innerHTML = `<h1 class=" text-secondary-emphasis p-4">No Books Matched</h1>`;
    }
    else {
        document.getElementById("box").innerHTML = x;
    }

}

displaybooks();