const attendanceForm = document.getElementById("attendanceForm");
const attendanceTeacher = document.getElementById("attendanceTeacher");
const attendanceStudent = document.getElementById("attendanceStudent");
const attendanceDate = document.getElementById("attendanceDate");
const attendanceStatus = document.getElementById("attendanceStatus");
const attendanceMessage = document.getElementById("attendanceMessage");
const attendanceContainer = document.getElementById("attendanceContainer");
const searchAttendance = document.getElementById("searchAttendance");
const filterDate = document.getElementById("filterDate");

function readList(key) {
  try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : []; }
  catch (error) { console.error(`Could not read ${key}:`, error); return []; }
}
const students = readList("students");
const teachers = readList("teachers");
let attendanceRecords = readList("attendanceRecords");
// Give older records stable IDs so their edit/delete controls work in this version.
let attendanceMigrationNeeded = false;
attendanceRecords = attendanceRecords.map((record) => {
  if (record.id) return record;
  attendanceMigrationNeeded = true;
  return { ...record, id: `ATT-OLD-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
});
if (attendanceMigrationNeeded) localStorage.setItem("attendanceRecords", JSON.stringify(attendanceRecords));

function saveAttendance() { localStorage.setItem("attendanceRecords", JSON.stringify(attendanceRecords)); }
function showAttendanceMessage(text, error = false) {
  attendanceMessage.textContent = text;
  attendanceMessage.className = error ? "message error" : "message success";
}
function fillSelect(select, items, placeholder, getLabel) {
  select.replaceChildren();
  const first = document.createElement("option");
  first.value = "";
  first.textContent = placeholder;
  select.appendChild(first);
  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = getLabel(item);
    select.appendChild(option);
  });
  select.disabled = items.length === 0;
}
function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
function studentFor(record) { return students.find((item) => String(item.id) === String(record.studentId)); }
function teacherFor(record) { return teachers.find((item) => String(item.id) === String(record.teacherId)); }
function displayAttendance() {
  attendanceContainer.replaceChildren();
  const query = searchAttendance.value.trim().toLowerCase();
  const date = filterDate.value;
  const filtered = attendanceRecords.filter((record) => {
    const student = studentFor(record);
    const teacher = teacherFor(record);
    const studentName = student?.name || record.studentName || "";
    const teacherName = teacher?.name || record.teacherName || "";
    return (!date || record.date === date) && [studentName, teacherName, record.status].some((value) => String(value || "").toLowerCase().includes(query));
  });
  if (!filtered.length) {
    attendanceContainer.textContent = attendanceRecords.length ? "No attendance records match your search or date filter." : "No attendance records have been saved yet.";
    return;
  }
  filtered.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).forEach((record) => {
    const student = studentFor(record);
    const teacher = teacherFor(record);
    const card = document.createElement("article");
    card.className = "student-record";
    addLine(card, "h3", student?.name || record.studentName || "Student record");
    addLine(card, "p", `Student ID: ${record.studentId}`);
    addLine(card, "p", `Class: ${student?.grade || record.studentGrade || "Not available"}`);
    addLine(card, "p", `Date: ${record.date}`);
    addLine(card, "p", `Status: ${record.status}`);
    addLine(card, "p", `Recorded by: ${teacher?.name || record.teacherName || "Former teacher"}`);
    card.append(makeButton("Edit", "btn", () => editAttendance(record.id)), makeButton("Delete", "delete-btn", () => deleteAttendance(record.id)));
    attendanceContainer.appendChild(card);
  });
}
function addLine(parent, tag, value) { const el = document.createElement(tag); el.textContent = value; parent.appendChild(el); }
function makeButton(label, className, action) { const button = document.createElement("button"); button.type = "button"; button.className = className; button.textContent = label; button.addEventListener("click", action); return button; }

attendanceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const teacher = teachers.find((item) => String(item.id) === attendanceTeacher.value);
  const student = students.find((item) => String(item.id) === attendanceStudent.value);
  const date = attendanceDate.value;
  const status = attendanceStatus.value;
  if (!teacher || !student || !date || !status) {
    showAttendanceMessage("Please select a registered teacher, student, date and status.", true);
    return;
  }
  const duplicate = attendanceRecords.some((record) => String(record.studentId) === String(student.id) && record.date === date);
  if (duplicate) {
    showAttendanceMessage("Attendance has already been recorded for this student on this date. Edit the existing record if needed.", true);
    return;
  }
  attendanceRecords.push({ id: `ATT${Date.now()}`, studentId: student.id, studentName: student.name, studentGrade: student.grade, teacherId: teacher.id, teacherName: teacher.name, date, status, createdAt: new Date().toISOString() });
  saveAttendance();
  attendanceForm.reset();
  attendanceDate.value = localToday();
  showAttendanceMessage("Attendance saved successfully.");
  displayAttendance();
});

function editAttendance(recordId) {
  const record = attendanceRecords.find((item) => item.id === recordId);
  if (!record) return;
  const statusText = prompt("Attendance status (Present, Absent, Late or Excused):", record.status);
  if (statusText === null) return;
  const status = statusText.trim().toLowerCase();
  const allowed = { present: "Present", absent: "Absent", late: "Late", excused: "Excused" };
  if (!allowed[status]) { alert("Enter Present, Absent, Late or Excused."); return; }
  const date = prompt("Attendance date (YYYY-MM-DD):", record.date);
  if (date === null) return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00`))) { alert("Enter a valid date in YYYY-MM-DD format."); return; }
  const duplicate = attendanceRecords.some((item) => item.id !== recordId && String(item.studentId) === String(record.studentId) && item.date === date);
  if (duplicate) { alert("That student already has an attendance record for this date."); return; }
  record.status = allowed[status];
  record.date = date;
  saveAttendance();
  displayAttendance();
  showAttendanceMessage("Attendance record updated.");
}
function deleteAttendance(recordId) {
  if (!confirm("Delete this attendance record?")) return;
  attendanceRecords = attendanceRecords.filter((item) => item.id !== recordId);
  saveAttendance();
  displayAttendance();
  showAttendanceMessage("Attendance record deleted.");
}

searchAttendance.addEventListener("input", displayAttendance);
filterDate.addEventListener("change", displayAttendance);
fillSelect(attendanceTeacher, teachers, teachers.length ? "Select a registered teacher" : "Register a teacher first", (teacher) => `${teacher.name} — ${teacher.subject}`);
fillSelect(attendanceStudent, students, students.length ? "Select a registered student" : "Register a student first", (student) => `${student.name} — ${student.grade}`);
attendanceDate.value = localToday();
if (!teachers.length || !students.length) showAttendanceMessage("Register at least one teacher and one student before recording attendance.", true);
displayAttendance();
