// עמוד החניה שלי

// נתונים לדוגמה: החניה של המשתמש, הבקשות וההזמנות
const myParking = { number: 14, status: "הרכב שלי בחניה", freeUntil: "" };

let helpCount = 3;

// במקום למחוק פריט מהמערך, משנים לו את הסטטוס ומציגים רק את מה שרלוונטי
const pendingRequests = [
    { name: "רוני אברהם", apartment: 7, phone: "054-1112233", date: dateFromToday(3), start: "18:00", end: "22:00", note: "מגיעים אליי הורים", status: "ממתינה" },
    { name: "שירה גל", apartment: 3, phone: "050-9998877", date: dateFromToday(3), start: "09:00", end: "13:00", note: "", status: "ממתינה" }
];

const futureBookings = [
    { name: "דנה כהן", apartment: 2, phone: "050-1234567", date: dateFromToday(3), start: "12:00", end: "14:00" }
];

const historyBookings = [
    { name: "יוסי לוי", apartment: 5, phone: "052-7654321", date: dateFromToday(-7) },
    { name: "מירב שושן", apartment: 9, phone: "053-5556666", date: dateFromToday(-15) }
];

const plannedLeaves = [];

const availabilityWindows = [
    { days: ["א'", "ב'", "ג'", "ד'", "ה'"], start: "08:00", end: "17:00", status: "פעיל" }
];

// האזורים שיש להם לשונית בראש העמוד
const PAGE_SECTIONS = ["leave", "pending", "bookings", "availability"];

// התרגום מערכי ה-checkbox לשמות הימים בעברית
const DAY_NAMES = { sun: "א'", mon: "ב'", tue: "ג'", wed: "ד'", thu: "ה'", fri: "ו'", sat: "ש'" };


bindForm("leave-form", handleLeaveNow);
bindForm("planned-leave-form", handlePlannedLeave);
bindForm("availability-form", handleAddWindow);
document.getElementById("future-tab").addEventListener("click", showFutureTab);
document.getElementById("history-tab").addEventListener("click", showHistoryTab);

// הצגת כל הנתונים כשהעמוד נטען
renderParkingStatus();
renderPlannedLeaves();
renderAvailability();
renderPending();
renderFutureBookings();
renderHistoryBookings();
showMessage("help-count", helpCount);
showFutureTab();
showSection("leave");


// סטטוס החניה

function renderParkingStatus() {
    showMessage("parking-number", myParking.number);

    const statusElement = document.getElementById("parking-status");
    if (myParking.status == "פנויה לשכנים") {
        statusElement.innerHTML = "פנויה לשכנים עד " + myParking.freeUntil;
        statusElement.className = "status status-free";
    } else if (myParking.status == "מושאלת לשכן") {
        statusElement.innerHTML = "מושאלת לשכן";
        statusElement.className = "status status-borrowed";
    } else {
        statusElement.innerHTML = "הרכב שלי בחניה";
        statusElement.className = "status status-occupied";
    }
}


// יציאה עכשיו

function handleLeaveNow() {
    const returnTime = document.getElementById("return-time").value;
    showMessage("return-time-error", "");

    if (returnTime == "") {
        showMessage("return-time-error", "* יש לבחור שעת חזרה משוערת");
        return;
    }
    if (returnTime <= getCurrentTime()) {
        showMessage("return-time-error", "* שעת החזרה חייבת להיות מאוחרת מהשעה הנוכחית");
        return;
    }

    myParking.status = "פנויה לשכנים";
    myParking.freeUntil = returnTime;
    renderParkingStatus();

    showMessage("active-leave",
        '<p>החניה פנויה לשכנים עד ' + returnTime + '. כדי לשנות את שעת החזרה, בחרו שעה חדשה ולחצו שוב "יצאתי עכשיו".</p>' +
        '<button type="button" class="btn btn-danger" onclick="cancelLeaveNow()">ביטול היציאה</button>');
    showMessage("leave-message", "הזמינות עודכנה בהצלחה");
}

function cancelLeaveNow() {
    myParking.status = "הרכב שלי בחניה";
    myParking.freeUntil = "";
    renderParkingStatus();
    showMessage("active-leave", "");
    showMessage("leave-message", "היציאה בוטלה");
}


// יציאה חד-פעמית מתוכננת

function handlePlannedLeave() {
    const date = document.getElementById("planned-date").value;
    const start = document.getElementById("planned-start").value;
    const end = document.getElementById("planned-end").value;

    showMessage("planned-date-error", "");
    showMessage("planned-start-error", "");
    showMessage("planned-end-error", "");

    let isValid = true;

    if (date == "") {
        showMessage("planned-date-error", "* יש לבחור תאריך");
        isValid = false;
    } else if (date < getToday()) {
        showMessage("planned-date-error", "* לא ניתן לבחור תאריך שעבר");
        isValid = false;
    }

    if (start == "") {
        showMessage("planned-start-error", "* יש לבחור שעת יציאה");
        isValid = false;
    } else if (date == getToday() && start < getCurrentTime()) {
        showMessage("planned-start-error", "* שעת היציאה כבר עברה");
        isValid = false;
    }

    if (end == "") {
        showMessage("planned-end-error", "* יש לבחור שעת חזרה");
        isValid = false;
    } else if (start != "" && end <= start) {
        showMessage("planned-end-error", "* שעת החזרה חייבת להיות אחרי שעת היציאה");
        isValid = false;
    }

    if (isValid == false) {
        return;
    }

    plannedLeaves.push({ date: date, start: start, end: end, status: "פעיל" });
    renderPlannedLeaves();
    showMessage("leave-message", "היציאה נשמרה בהצלחה");
}

function cancelPlannedLeave(index) {
    plannedLeaves[index].status = "בוטל";
    renderPlannedLeaves();
    showMessage("leave-message", "היציאה בוטלה");
}

function renderPlannedLeaves() {
    let html = "";
    for (let i = 0; i < plannedLeaves.length; i++) {
        const leave = plannedLeaves[i];
        if (leave.status == "פעיל") {
            html += '<li>' + shortDate(leave.date) + ' · ' + leave.start + '-' + leave.end +
                    ' <button type="button" class="btn btn-danger" onclick="cancelPlannedLeave(' + i + ')">ביטול</button></li>';
        }
    }
    showMessage("planned-leaves-list", html);
}


// זמינות קבועה

function handleAddWindow() {
    const start = document.getElementById("window-start").value;
    const end = document.getElementById("window-end").value;

    // אוספים את הימים שסומנו
    const checkboxes = document.getElementById("days-group").getElementsByTagName("input");
    const selectedDays = [];
    for (let checkbox of checkboxes) {
        if (checkbox.checked) {
            selectedDays.push(DAY_NAMES[checkbox.value]);
        }
    }

    showMessage("days-error", "");
    showMessage("window-start-error", "");
    showMessage("window-end-error", "");

    let isValid = true;

    if (selectedDays.length == 0) {
        showMessage("days-error", "* יש לבחור לפחות יום אחד");
        isValid = false;
    }

    if (start == "") {
        showMessage("window-start-error", "* יש לבחור שעת התחלה");
        isValid = false;
    }

    if (end == "") {
        showMessage("window-end-error", "* יש לבחור שעת סיום");
        isValid = false;
    } else if (start != "" && end <= start) {
        showMessage("window-end-error", "* שעת הסיום חייבת להיות אחרי שעת ההתחלה");
        isValid = false;
    }

    if (isValid == false) {
        return;
    }

    availabilityWindows.push({ days: selectedDays, start: start, end: end, status: "פעיל" });
    renderAvailability();
    showMessage("availability-message", "הזמינות עודכנה בהצלחה");
}

// השהייה וחידוש באותו כפתור
function togglePauseWindow(index) {
    const timeWindow = availabilityWindows[index];
    if (timeWindow.status == "פעיל") {
        timeWindow.status = "מושהה";
        showMessage("availability-message", "החלון הושהה");
    } else {
        timeWindow.status = "פעיל";
        showMessage("availability-message", "החלון חודש");
    }
    renderAvailability();
}

function deleteWindow(index) {
    availabilityWindows[index].status = "נמחק";
    renderAvailability();
    showMessage("availability-message", "החלון נמחק");
}

function renderAvailability() {
    let html = '<tr><th>ימים</th><th>שעות</th><th>פעולות</th></tr>';

    for (let i = 0; i < availabilityWindows.length; i++) {
        const timeWindow = availabilityWindows[i];
        if (timeWindow.status == "נמחק") {
            continue;
        }

        let pauseText = "השהייה";
        let hoursText = timeWindow.start + '-' + timeWindow.end;
        if (timeWindow.status == "מושהה") {
            pauseText = "חידוש";
            hoursText += " (מושהה)";
        }

        // מחברים את הימים למחרוזת אחת: "א', ב', ג'"
        let daysText = "";
        for (let d = 0; d < timeWindow.days.length; d++) {
            if (d > 0) {
                daysText += ", ";
            }
            daysText += timeWindow.days[d];
        }

        html += '<tr>' +
                    '<td>' + daysText + '</td>' +
                    '<td>' + hoursText + '</td>' +
                    '<td>' +
                        '<button type="button" class="btn" onclick="togglePauseWindow(' + i + ')">' + pauseText + '</button> ' +
                        '<button type="button" class="btn btn-danger" onclick="deleteWindow(' + i + ')">מחיקה</button>' +
                    '</td>' +
                '</tr>';
    }
    showMessage("availability-table", html);
}


// בקשות שממתינות לאישור שלי

function approveRequest(index) {
    const request = pendingRequests[index];
    if (request.status != "ממתינה") {
        return;
    }
    for (let booking of futureBookings) {
        if (overlaps(request.date, request.start, request.end, booking)) {
            showMessage("pending-message", "לא ניתן לאשר: קיימת הזמנה חופפת.");
            return;
        }
    }
    request.status = "אושרה";

    futureBookings.push({ name: request.name, apartment: request.apartment, phone: request.phone,
                          date: request.date, start: request.start, end: request.end });
    helpCount++;

    renderPending();
    renderFutureBookings();
    showMessage("help-count", helpCount);
    showMessage("pending-message", "הבקשה אושרה והועברה להזמנות העתידיות.");
}

function rejectRequest(index) {
    pendingRequests[index].status = "נדחתה";
    renderPending();
    showMessage("pending-message", "הבקשה נדחתה.");
}

function renderPending() {
    let html = "";
    let pendingCount = 0;

    for (let i = 0; i < pendingRequests.length; i++) {
        const request = pendingRequests[i];
        if (request.status != "ממתינה") {
            continue;
        }

        pendingCount++;

        let note = request.note;
        if (note == "") {
            note = "ללא הערה";
        }

        html += '<li>' +
                    '<p>' + request.name + ', דירה ' + request.apartment + ' · ' + shortDate(request.date) + ' ' + request.start + '-' + request.end + '</p>' +
                    '<p>' + note + '</p>' +
                    '<button type="button" class="btn btn-primary" onclick="approveRequest(' + i + ')">אשר</button> ' +
                    '<button type="button" class="btn btn-danger" onclick="rejectRequest(' + i + ')">דחה</button>' +
                '</li>';
    }

    if (html == "") {
        html = "<li>אין בקשות שממתינות לאישור.</li>";
    }
    showMessage("pending-list", html);

    // המספר על הלשונית "בקשות" - מוסתר כשאין בקשות
    const badge = document.getElementById("pending-count");
    if (pendingCount > 0) {
        badge.innerHTML = pendingCount;
        badge.style.display = "inline";
    } else {
        badge.style.display = "none";
    }
}


// הזמנות החניה שלי

function renderFutureBookings() {
    let html = '<tr><th>תאריך</th><th>שעות</th><th>שכן</th><th>טלפון</th></tr>';
    for (let booking of futureBookings) {
        html += '<tr>' +
                    '<td>' + shortDate(booking.date) + '</td>' +
                    '<td>' + booking.start + '-' + booking.end + '</td>' +
                    '<td>' + booking.name + '<br>דירה ' + booking.apartment + '</td>' +
                    '<td>' + booking.phone + '</td>' +
                '</tr>';
    }
    showMessage("future-table", html);
}

function renderHistoryBookings() {
    let html = '<tr><th>תאריך</th><th>שכן</th><th>טלפון</th></tr>';
    for (let booking of historyBookings) {
        html += '<tr>' +
                    '<td>' + shortDate(booking.date) + '</td>' +
                    '<td>' + booking.name + '<br>דירה ' + booking.apartment + '</td>' +
                    '<td>' + booking.phone + '</td>' +
                '</tr>';
    }
    showMessage("history-table", html);
}

// לשוניות: מציגים חלק אחד ומסתירים את השני
function showFutureTab() {
    document.getElementById("future-bookings").style.display = "block";
    document.getElementById("history-bookings").style.display = "none";
    document.getElementById("future-tab").className = "tab-btn active";
    document.getElementById("history-tab").className = "tab-btn";
}

function showHistoryTab() {
    document.getElementById("future-bookings").style.display = "none";
    document.getElementById("history-bookings").style.display = "block";
    document.getElementById("future-tab").className = "tab-btn";
    document.getElementById("history-tab").className = "tab-btn active";
}

