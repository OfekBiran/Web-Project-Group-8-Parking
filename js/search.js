// עמוד חיפוש חניה

// נתונים לדוגמה: החניות שפורסמו בבניין
const MY_PARKING_NUMBER = 14;

// days - ימי השבוע בזמינות קבועה (0 = ראשון, 6 = שבת)
// date - התאריך ביציאה חד-פעמית
const parkings = [
    { parkingNumber: 3,  ownerName: "דנה כהן",   apartment: 2,  type: "קבועה",     days: [0, 1, 2, 3, 4], from: "08:00", to: "17:00" },
    { parkingNumber: 7,  ownerName: "יוסי לוי",   apartment: 5,  type: "קבועה",     days: [5, 6],          from: "09:00", to: "23:00" },
    { parkingNumber: 11, ownerName: "מירב שושן", apartment: 9,  type: "חד-פעמית", date: getToday(),      from: "16:00", to: "23:30" },
    { parkingNumber: 14, ownerName: "אני",        apartment: 12, type: "קבועה",     days: [0, 1, 2, 3, 4], from: "07:00", to: "19:00" },
    { parkingNumber: 18, ownerName: "אבי מזרחי", apartment: 15, type: "קבועה",     days: [0, 2, 4],       from: "18:00", to: "23:59" }
];

// הבקשות שהמשתמש כבר שלח בעבר
const myRequests = [
    { parkingNumber: 3, ownerName: "דנה כהן", phone: "050-1234567", date: dateFromToday(1 + (7 - new Date().getDay()) % 7), start: "10:00", end: "14:00", status: "אושרה" },
    { parkingNumber: 7, ownerName: "יוסי לוי", phone: "052-7654321", date: dateFromToday(-1), start: "19:00", end: "22:00", status: "נדחתה" }
];

// האזורים שיש להם לשונית בראש העמוד
const PAGE_SECTIONS = ["search", "my-requests"];

// החיפוש האחרון והתוצאות שלו - נשמרים כדי שנדע לאיזו חניה ולאיזה זמן שולחים בקשה
let lastSearch;
let lastResults = [];

bindForm("search-form", handleSearch);

// מציגים את הבקשות הקיימות כבר כשהעמוד נטען
renderRequests();
showSection("search");

// אזור התוצאות מוסתר עד החיפוש הראשון
const resultsSection = document.getElementById("results-section");
resultsSection.style.display = "none";


function handleSearch() {
    const date = document.getElementById("search-date").value;
    const start = document.getElementById("search-start").value;
    const end = document.getElementById("search-end").value;
    const note = document.getElementById("search-note").value;

    // ניקוי תוצאות והודעות מחיפוש קודם
    clearErrors();
    showMessage("search-message", "");
    showMessage("results-list", "");
    showMessage("no-results-message", "");

    if (validateSearch(date, start, end) == false) {
        resultsSection.style.display = "none";
        return;
    }

    lastSearch = { date: date, start: start, end: end, note: note };
    lastResults = findAvailableParkings(date, start, end);
    renderResults(lastResults);
    resultsSection.style.display = "block";
}


function validateSearch(date, start, end) {
    let isValid = true;

    // תאריכים ושעות אפשר להשוות כמחרוזות כי הפורמט קבוע
    if (date == "") {
        showMessage("search-date-error", "* יש לבחור תאריך");
        isValid = false;
    } else if (date < getToday()) {
        showMessage("search-date-error", "* לא ניתן לחפש חניה בתאריך שעבר");
        isValid = false;
    }

    if (start == "") {
        showMessage("search-start-error", "* יש לבחור שעת התחלה");
        isValid = false;
    } else if (date == getToday() && start < getCurrentTime()) {
        showMessage("search-start-error", "* שעת ההתחלה כבר עברה");
        isValid = false;
    }

    if (end == "") {
        showMessage("search-end-error", "* יש לבחור שעת סיום");
        isValid = false;
    } else if (start != "" && end <= start) {
        showMessage("search-end-error", "* שעת הסיום חייבת להיות אחרי שעת ההתחלה");
        isValid = false;
    }

    return isValid;
}


// מחזירה את החניות שפנויות בתאריך ובכל טווח השעות המבוקש
function findAvailableParkings(date, start, end) {
    const dayOfWeek = new Date(date + "T00:00").getDay();
    const results = [];

    for (let parking of parkings) {
        if (parking.parkingNumber == MY_PARKING_NUMBER) {
            continue;
        }

        let isOnThisDate;
        if (parking.type == "קבועה") {
            isOnThisDate = parking.days.includes(dayOfWeek);
        } else {
            isOnThisDate = (parking.date == date);
        }

        const coversRange = (parking.from <= start && parking.to >= end);

        if (isOnThisDate && coversRange && !hasApprovedOverlap(parking.parkingNumber, date, start, end)) {
            results.push(parking);
        }
    }

    return results;
}


function renderResults(results) {
    if (results.length == 0) {
        showMessage("no-results-message", "אין חניות פנויות בטווח המבוקש. נסה לחפש זמן אחר.");
        return;
    }

    let html = "";
    for (let i = 0; i < results.length; i++) {
        const parking = results[i];
        // i נשלח לפונקציה כדי שתדע על איזה כרטיס לחצו
        html += '<article class="parking-card">' +
                    '<h3>חניה ' + parking.parkingNumber + ' · דירה ' + parking.apartment + ' · ' + parking.ownerName + '</h3>' +
                    '<p>זמינות ' + parking.type + ' · פנויה עד ' + parking.to + '</p>' +
                    '<span class="status status-free">פנויה</span>' +
                    '<button type="button" class="btn btn-primary" onclick="sendRequest(' + i + ')">שלח בקשה</button>' +
                '</article>';
    }
    showMessage("results-list", html);
}


// לחיצה על "שלח בקשה" בכרטיס מספר index
function sendRequest(index) {
    const parking = lastResults[index];

    if (isAlreadyRequested(parking.parkingNumber)) {
        showMessage("requests-message", "קיימת בקשה פעילה שלך לחניה זו בטווח שעות חופף.");
        showSection("my-requests");
        return;
    }

    if (hasApprovedOverlap(parking.parkingNumber, lastSearch.date, lastSearch.start, lastSearch.end) ||
        lastSearch.date < getToday() ||
        (lastSearch.date == getToday() && lastSearch.start < getCurrentTime())) {
        showMessage("search-message", "החניה אינה זמינה עוד בזמן המבוקש. חפשו מחדש.");
        return;
    }

    myRequests.push({
        parkingNumber: parking.parkingNumber,
        ownerName: parking.ownerName,
        phone: "",
        date: lastSearch.date,
        start: lastSearch.start,
        end: lastSearch.end,
        note: lastSearch.note,
        status: "ממתינה לאישור"
    });

    showMessage("requests-message", "הבקשה לחניה " + parking.parkingNumber + " נשלחה וממתינה לאישור.");
    renderRequests();
    showSection("my-requests");
}


// בודקת אם קיימת בקשה פעילה לאותה חניה בטווח שעות חופף
function isAlreadyRequested(parkingNumber) {
    for (let request of myRequests) {
        const sameParking = request.parkingNumber == parkingNumber;
        const hasOverlap = overlaps(lastSearch.date, lastSearch.start, lastSearch.end, request);
        const isActive = request.status == "ממתינה לאישור" || request.status == "אושרה";

        if (sameParking && hasOverlap && isActive) {
            return true;
        }
    }
    return false;
}


// לחיצה על "ביטול" בבקשה מספר index
function cancelRequest(index) {
    myRequests[index].status = "בוטלה";
    showMessage("requests-message", "הבקשה בוטלה.");
    renderRequests();
}


function renderRequests() {
    if (myRequests.length == 0) {
        showMessage("my-requests-list", "<li>עוד לא שלחת בקשות.</li>");
        return;
    }

    let html = "";
    for (let i = 0; i < myRequests.length; i++) {
        const request = myRequests[i];

        html += '<li>' + shortDate(request.date) + ' · ' + request.start + '-' + request.end +
                ' · חניה ' + request.parkingNumber + ' · ' + request.ownerName;

        // הטלפון של בעל החניה מוצג רק אחרי אישור
        if (request.status == "אושרה") {
            html += ' · ' + request.phone;
        }

        html += ' <span class="status ' + getStatusClass(request.status) + '">' + request.status + '</span>';

        // אפשר לבטל רק בקשה שממתינה או שאושרה
        if (request.status == "ממתינה לאישור" || request.status == "אושרה") {
            html += ' <button type="button" class="btn btn-danger" onclick="cancelRequest(' + i + ')">ביטול</button>';
        }

        html += '</li>';
    }
    showMessage("my-requests-list", html);
}


function clearErrors() {
    showMessage("search-date-error", "");
    showMessage("search-start-error", "");
    showMessage("search-end-error", "");
}

// מחזירה את מחלקת ה-CSS שמתאימה לכל סטטוס, לפי צבעי הסטטוס שבאפיון
function getStatusClass(status) {
    switch (status) {
        case "אושרה":
            return "status-approved";
        case "נדחתה":
            return "status-rejected";
        case "בוטלה":
            return "status-rejected";
        default:
            return "status-pending";
    }
}

// בודקת הזמנות מאושרות בנתוני הדמה של עמוד החיפוש.
function hasApprovedOverlap(parkingNumber, date, start, end) {
    for (let request of myRequests) {
        if (request.parkingNumber == parkingNumber && request.status == "אושרה" &&
            overlaps(date, start, end, request)) {
            return true;
        }
    }
    return false;
}