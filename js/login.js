// עמוד התחברות

bindForm("login-form", handleLogin);


function handleLogin() {
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    showMessage("login-email-error", "");
    showMessage("login-password-error", "");

    let isValid = true;

    if (email == "") {
        showMessage("login-email-error", "* יש להזין אימייל");
        isValid = false;
    } else if (document.getElementById("login-email").checkValidity() == false) {
        showMessage("login-email-error", "* כתובת האימייל אינה תקינה");
        isValid = false;
    }

    if (password == "") {
        showMessage("login-password-error", "* יש להזין סיסמה");
        isValid = false;
    }

    if (isValid == false) {
        return;
    }

    // הקלט תקין - עוברים לעמוד החיפוש
    window.location.href = "search.html";
}
