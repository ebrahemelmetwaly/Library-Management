/* auth.js - حماية الصفحات: لو مفيش تسجيل دخول يرجّع المستخدم لصفحة اللوجين.
   لازم يتحمّل في <head> بعد api.js عشان يشتغل قبل ظهور الصفحة. */

(function () {
    if (!isLoggedIn()) {
        window.location.replace("index.html");
        return;
    }

    // التأكد من الجلسة عند تحميل الصفحة: الـ token ممكن يكون موجود لكن منتهي،
    // فبنتحقق منه فعليًا من السيرفر، ولو غير سليم نمسح الجلسة ونرجع لصفحة اللوجين.
    // ملحوظة: فشل الشبكة وحده لا يطرد المستخدم، الرفض الصريح من السيرفر فقط.
    if (typeof fetchCurrentUser === "function") {
        fetchCurrentUser().catch(function (err) {
            if (err && /session|authentication|unauthori[sz]ed|401/i.test(err.message || "")) {
                clearSession();
                window.location.replace("index.html");
            }
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        const logoutBtn = document.getElementById("logoutBtn");
        if (logoutBtn) {
            logoutBtn.addEventListener("click", function (e) {
                e.preventDefault();
                clearSession();
                window.location.replace("index.html");
            });
        }
    });
})();
