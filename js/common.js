// פונקציות עזר שמשמשות את כל העמודים

// כותבת טקסט או HTML בתוך האלמנט עם ה-id שקיבלה
function showMessage(elementId, text) {
    document.getElementById(elementId).innerHTML = text;
}


// הופכת אובייקט תאריך למחרוזת YYYY-MM-DD, כמו ששדה date מחזיר
function formatDate(dateObject) {
    const year = dateObject.getFullYear();
    let month = dateObject.getMonth() + 1; // החודשים מתחילים מ-0
    let day = dateObject.getDate();

    if (month < 10) {
        month = "0" + month;
    }
    if (day < 10) {
        day = "0" + day;
    }
    return year + "-" + month + "-" + day;
}

// תאריך לתצוגה: "2026-12-15" הופך ל-"15/12"
function shortDate(date) {
    return date.slice(8, 10) + "/" + date.slice(5, 7);
}

function getToday() {
    return formatDate(new Date());
}

// השעה הנוכחית בפורמט HH:MM, כמו ששדה time מחזיר
function getCurrentTime() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();

    if (hours < 10) {
        hours = "0" + hours;
    }
    if (minutes < 10) {
        minutes = "0" + minutes;
    }
    return hours + ":" + minutes;
}

// לשוניות בראש העמוד: מציגה את האזור שנבחר ומסתירה את השאר
// כל עמוד עם לשוניות מגדיר מערך PAGE_SECTIONS עם שמות האזורים שלו
function showSection(name) {
    for (let section of PAGE_SECTIONS) {
        if (section == name) {
            document.getElementById(section + "-section").style.display = "block";
            document.getElementById(section + "-tab").className = "tab-btn active";
        } else {
            document.getElementById(section + "-section").style.display = "none";
            document.getElementById(section + "-tab").className = "tab-btn";
        }
    }
}

// שליחה בלחיצה או ב-Enter, בלי מעבר אוטומטי לעמוד אחר.
function bindForm(formId, handler) {
    document.getElementById(formId).addEventListener("submit", function(event) {
        event.preventDefault();
        handler();
    });
}

// תאריך יחסי להיום, כדי שנתוני הדמה יישארו רלוונטיים.
function dateFromToday(offset) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return formatDate(date);
}

// חפיפה קיימת רק אם שני הטווחים חולקים זמן ממשי, לא רק נקודת גבול.
function overlaps(date, start, end, booking) {
    return date == booking.date && start < booking.end && end > booking.start;
}
