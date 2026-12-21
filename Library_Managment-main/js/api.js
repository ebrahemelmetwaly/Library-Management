/* =====================================================================
   api.js  -  الملف الوحيد اللي مطلوب من مبرمج الباك اند يعدّل فيه
   ---------------------------------------------------------------------
   1) غيّر BASE_URL لعنوان السيرفر.
   2) غيّر USE_MOCK إلى false عشان يبطل يستخدم التخزين المحلي (localStorage).
   3) تأكد إن الـ endpoints والـ JSON تطابق اللي في الباك اند.

   الشكل المتوقع للـ API:

   POST /auth/login      body: { email, password }
        -> { token: "...", user: { email: "..." } }

   POST /auth/register   body: { email, password }
        -> { message: "..." }   (أو token لو عايزين دخول مباشر)

   POST /contact         body: { name, email, phone, subject, message }
        -> { message: "..." }
        (بيتبعت معاه الهيدر Authorization: Bearer <token> لو المستخدم مسجّل)

   GET  /auth/me         -> { user: { email, role, created_at } }
   GET  /books           -> [ book, ... ]   (query اختياري: q, category, author)
   GET  /books/:id       -> book
   GET  /favorites       -> [ book, ... ]   (لازم token)
   POST /favorites       body: { bookId }   (لازم token)
   DELETE /favorites/:bookId                (لازم token)

   شكل كتاب الباك اند: { id, title, author, isbn, category, description,
   publisher, language, publication_year, pages, cover_url, rating }
   والفرونت بيحوّله لشكله المعتاد في mapApiBook() داخل home.js / catalog.js.

   في حالة الخطأ: ارجع status غير 2xx مع { message: "سبب الخطأ" }
   ===================================================================== */

const API_CONFIG = {
    BASE_URL: "http://localhost:5000/api", // TODO: عنوان الباك اند
    USE_MOCK: false,                        // TODO: اجعلها false بعد الربط
    ENDPOINTS: {
        login: "/auth/login",
        register: "/auth/register",
        me: "/auth/me",
        books: "/books",
        favorites: "/favorites",
        contact: "/contact"
    }
};

/* ---------------------------- الجلسة (Session) ---------------------------- */
const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

function saveSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user || {}));
}

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY)) || {};
    } catch (e) {
        return {};
    }
}

function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

function isLoggedIn() {
    return !!getToken();
}

/* ------------------------------ طلب عام ------------------------------ */
async function apiRequest(path, method, body) {
    const headers = { "Content-Type": "application/json" };
    const token = getToken();
    if (token) headers["Authorization"] = "Bearer " + token;

    let res;
    try {
        res = await fetch(API_CONFIG.BASE_URL + path, {
            method: method,
            headers: headers,
            body: body ? JSON.stringify(body) : undefined
        });
    } catch (e) {
        throw new Error("Cannot reach the server. Please try again later.");
    }

    let data = {};
    try {
        data = await res.json();
    } catch (e) { /* الرد مش JSON */ }

    if (!res.ok) {
        throw new Error(data.message || "Something went wrong (" + res.status + ")");
    }
    return data;
}

/* ------------------------------ Mock (مؤقت) ------------------------------ */
function mockDelay() {
    return new Promise(function (resolve) { setTimeout(resolve, 600); });
}

function mockGetUsers() {
    try {
        return JSON.parse(localStorage.getItem("mock_users")) || [];
    } catch (e) {
        return [];
    }
}

/* ------------------------------ الدوال المستخدمة في الصفحات ------------------------------ */
async function loginUser(email, password) {
    if (API_CONFIG.USE_MOCK) {
        await mockDelay();
        const user = mockGetUsers().find(function (u) {
            return u.email === email && u.password === password;
        });
        if (!user) throw new Error("Incorrect email or password.");
        return { token: "mock-token-" + Date.now(), user: { email: email } };
    }
    return apiRequest(API_CONFIG.ENDPOINTS.login, "POST", { email: email, password: password });
}

async function registerUser(email, password) {
    if (API_CONFIG.USE_MOCK) {
        await mockDelay();
        const users = mockGetUsers();
        if (users.some(function (u) { return u.email === email; })) {
            throw new Error("This email is already registered.");
        }
        users.push({ email: email, password: password });
        localStorage.setItem("mock_users", JSON.stringify(users));
        return { message: "Account created successfully." };
    }
    return apiRequest(API_CONFIG.ENDPOINTS.register, "POST", { email: email, password: password });
}

/* ------------------------------ الجلسة الحالية ------------------------------ */
// بيتستخدم عند تحميل أي صفحة محمية: لو الـ token منتهي أو غير سليم يرجع خطأ
async function fetchCurrentUser() {
    return apiRequest(API_CONFIG.ENDPOINTS.me, "GET");
}

/* ------------------------------ الكتب ------------------------------ */
async function apiGetBooks(params) {
    let path = API_CONFIG.ENDPOINTS.books;
    if (params) {
        const qs = new URLSearchParams();
        Object.keys(params).forEach(function (key) {
            if (params[key]) qs.set(key, params[key]);
        });
        const query = qs.toString();
        if (query) path += "?" + query;
    }
    const data = await apiRequest(path, "GET");
    return Array.isArray(data) ? data : (data.books || []);
}

async function apiGetBook(id) {
    return apiRequest(API_CONFIG.ENDPOINTS.books + "/" + encodeURIComponent(id), "GET");
}

/* ------------------------------ المفضلة ------------------------------ */
async function apiGetFavorites() {
    const data = await apiRequest(API_CONFIG.ENDPOINTS.favorites, "GET");
    return Array.isArray(data) ? data : (data.books || data.favorites || []);
}

async function apiAddFavorite(bookId) {
    return apiRequest(API_CONFIG.ENDPOINTS.favorites, "POST", { bookId: bookId });
}

async function apiRemoveFavorite(bookId) {
    return apiRequest(API_CONFIG.ENDPOINTS.favorites + "/" + encodeURIComponent(bookId), "DELETE");
}

async function sendContactMessage(payload) {
    if (API_CONFIG.USE_MOCK) {
        await mockDelay();
        return { message: "Message sent." };
    }
    return apiRequest(API_CONFIG.ENDPOINTS.contact, "POST", payload);
}
