// עמוד הרשמה

bindForm("register-form", handleRegister);


function handleRegister() {
    const name = document.getElementById("reg-name").value;
    const phone = document.getElementById("reg-phone").value;
    const email = document.getElementById("reg-email").value;
    const password = document.getElementById("reg-password").value;
    const buildingCode = document.getElementById("reg-building-code").value;

    const errorIds = ["reg-name-error", "reg-phone-error", "reg-email-error", "reg-password-error",
                      "reg-building-code-error", "reg-apartment-error", "reg-parking-error"];
    for (let id of errorIds) {
        showMessage(id, "");
    }

    let isValid = true;

    if (name.trim().length < 2) {
        showMessage("reg-name-error", "* יש להזין שם מלא");
        isValid = false;
    }

    if (phone == "") {
        showMessage("reg-phone-error", "* יש להזין מספר טלפון");
        isValid = false;
    } else if (isValidPhone(phone) == false) {
        showMessage("reg-phone-error", "* מספר טלפון נייד צריך להיות 10 ספרות ולהתחיל ב-05");
        isValid = false;
    }

    if (email == "") {
        showMessage("reg-email-error", "* יש להזין אימייל");
        isValid = false;
    } else if (document.getElementById("reg-email").checkValidity() == false) {
        showMessage("reg-email-error", "* כתובת האימייל אינה תקינה");
        isValid = false;
    }

    if (password.length < 8) {
        showMessage("reg-password-error", "* הסיסמה צריכה להכיל לפחות 8 תווים");
        isValid = false;
    }

    if (buildingCode.trim() == "") {
        showMessage("reg-building-code-error", "* יש להזין את קוד הבניין שקיבלתם מוועד הבית");
        isValid = false;
    }

    if (document.getElementById("reg-apartment").checkValidity() == false) {
        showMessage("reg-apartment-error", "* יש להזין מספר דירה שלם וחיובי");
        isValid = false;
    }

    // מספר חניה לא חובה, אבל אם הוזן הוא צריך להיות חיובי
    if (document.getElementById("reg-parking").checkValidity() == false) {
        showMessage("reg-parking-error", "* מספר החניה צריך להיות מספר שלם וחיובי");
        isValid = false;
    }

    if (isValid == false) {
        return;
    }

    // הקלט תקין - עוברים לעמוד החיפוש
    window.location.href = "search.html";
}


// טלפון תקין: 10 ספרות שמתחילות ב-05. מקפים מותרים (050-1234567)
function isValidPhone(phone) {
    let digits = "";
    for (let char of phone) {
        if (char >= "0" && char <= "9") {
            digits += char;
        } else if (char != "-") {
            return false;
        }
    }
    return digits.length == 10 && digits.slice(0, 2) == "05";
}
