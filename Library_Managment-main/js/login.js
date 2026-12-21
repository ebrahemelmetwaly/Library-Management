// لو المستخدم مسجّل دخول بالفعل ادخله على الموقع مباشرة
if (isLoggedIn()) {
    window.location.replace("home.html");
}

const loginsection = document.getElementById("loginsection");
const registersection = document.getElementById("registersection");
const toregister = document.getElementById("toregister");
const tologin = document.getElementById("tologin");
const registerform = document.getElementById("registerform");
const loginform = document.getElementById("loginform");
const messageBox = document.getElementById("message");
const loginbtn = document.getElementById("loginbtn");
const registerbtn = document.getElementById("registerbtn");

function showMessage(text, type) {
    messageBox.textContent = text;
    messageBox.className = "alert alert-" + type + " mx-3 mt-3 mb-0 py-2 small";
}

function hideMessage() {
    messageBox.className = "alert hidden mx-3 mt-3 mb-0 py-2 small";
}

toregister.onclick = function (e) {
    e.preventDefault();
    hideMessage();
    loginsection.classList.add("hidden");
    registersection.classList.remove("hidden");
};

tologin.onclick = function (e) {
    e.preventDefault();
    hideMessage();
    registersection.classList.add("hidden");
    loginsection.classList.remove("hidden");
};

registerform.onsubmit = async function (e) {
    e.preventDefault();
    hideMessage();

    const email = document.getElementById("registeremail").value.trim();
    const password = document.getElementById("registerpassword").value;
    const password2 = document.getElementById("registerpassword2").value;

    if (password.length < 8) {
        showMessage("Password must be at least 8 characters.", "danger");
        return;
    }
    if (password !== password2) {
        showMessage("Passwords do not match.", "danger");
        return;
    }

    registerbtn.disabled = true;
    try {
        await registerUser(email, password);
        registerform.reset();
        registersection.classList.add("hidden");
        loginsection.classList.remove("hidden");
        showMessage("Account created successfully! Please login.", "success");
    } catch (err) {
        showMessage(err.message, "danger");
    } finally {
        registerbtn.disabled = false;
    }
};

loginform.onsubmit = async function (e) {
    e.preventDefault();
    hideMessage();

    const email = document.getElementById("loginemail").value.trim();
    const password = document.getElementById("loginpassword").value;

    loginbtn.disabled = true;
    try {
        const data = await loginUser(email, password);
        saveSession(data.token, data.user || { email: email });
        window.location.replace("home.html");
    } catch (err) {
        showMessage(err.message, "danger");
        loginbtn.disabled = false;
    }
};
