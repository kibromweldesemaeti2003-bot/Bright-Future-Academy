const gradeForm = document.getElementById("gradeForm");
const gradeTeacher = document.getElementById("gradeTeacher");
const gradeStudent = document.getElementById("gradeStudent");
const gradeSubject = document.getElementById("gradeSubject");
const gradeMarks = document.getElementById("gradeMarks");
const gradeMessage = document.getElementById("gradeMessage");
const gradesContainer = document.getElementById("gradesContainer");
const searchGrade = document.getElementById("searchGrade");

function readList(key) {
  try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : []; }
  catch (error) { console.error(`Could not read ${key}:`, error); return []; }
}
const students = readList("students");
const teachers = readList("teachers");
let grades = readList("grades");
// Add IDs to older results if they were created before IDs were stored.
let gradeMigrationNeeded = false;
grades = grades.map((grade) => {
  if (grade.id !== undefined && grade.id !== null) return grade;
  gradeMigrationNeeded = true;
  return { ...grade, id: `GRD-OLD-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
});
if (gradeMigrationNeeded) localStorage.setItem("grades", JSON.stringify(grades));
function saveGrades() { localStorage.setItem("grades", JSON.stringify(grades)); }
function showGradeMessage(text, error = false) { gradeMessage.textContent = text; gradeMessage.className = error ? "message error" : "message success"; }
function fillSelect(select, items, placeholder, getLabel) {
  select.replaceChildren();
  const first = document.createElement("option"); first.value = ""; first.textContent = placeholder; select.appendChild(first);
  items.forEach((item) => { const option = document.createElement("option"); option.value = item.id; option.textContent = getLabel(item); select.appendChild(option); });
  select.disabled = items.length === 0;
}
function studentFor(grade) { return students.find((item) => String(item.id) === String(grade.studentId)); }
function teacherFor(grade) { return teachers.find((item) => String(item.id) === String(grade.teacherId)); }
function makeButton(label, className, action) { const button = document.createElement("button"); button.type = "button"; button.className = className; button.textContent = label; button.addEventListener("click", action); return button; }
function addLine(parent, tag, value) { const el = document.createElement(tag); el.textContent = value; parent.appendChild(el); }

function displayGrades() {
  gradesContainer.replaceChildren();
  const query = searchGrade.value.trim().toLowerCase();
  const filtered = grades.filter((grade) => {
    const student = studentFor(grade); const teacher = teacherFor(grade);
    return [student?.name || grade.studentName, teacher?.name || grade.teacherName, grade.subject, grade.marks, student?.grade || grade.studentGrade]
      .some((value) => String(value || "").toLowerCase().includes(query));
  });
  if (!filtered.length) { gradesContainer.textContent = grades.length ? "No examination results match your search." : "No examination results have been saved yet."; return; }
  filtered.slice().sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).forEach((grade) => {
    const student = studentFor(grade); const teacher = teacherFor(grade);
    const card = document.createElement("article"); card.className = "student-record";
    addLine(card, "h3", student?.name || grade.studentName || "Student record");
    addLine(card, "p", `Student ID: ${grade.studentId}`);
    addLine(card, "p", `Class: ${student?.grade || grade.studentGrade || "Not available"}`);
    addLine(card, "p", `Subject: ${grade.subject}`);
    addLine(card, "p", `Marks: ${Number(grade.marks)}%`);
    addLine(card, "p", `Recorded by: ${teacher?.name || grade.teacherName || "Not recorded (older record)"}`);
    card.append(makeButton("Edit", "btn", () => editGrade(grade.id)), makeButton("Delete", "delete-btn", () => deleteGrade(grade.id)));
    gradesContainer.appendChild(card);
  });
}

gradeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const teacher = teachers.find((item) => String(item.id) === gradeTeacher.value);
  const student = students.find((item) => String(item.id) === gradeStudent.value);
  const subject = gradeSubject.value.trim();
  const marksText = gradeMarks.value;
  const marks = Number(marksText);
  if (!teacher || !student) { showGradeMessage("Select a registered teacher and student.", true); return; }
  if (!subject) { showGradeMessage("Enter a subject name.", true); return; }
  if (marksText === "" || !Number.isFinite(marks) || marks < 0 || marks > 100) { showGradeMessage("Marks must be a number from 0 to 100.", true); return; }
  const duplicate = grades.some((grade) => String(grade.studentId) === String(student.id) && grade.subject.trim().toLowerCase() === subject.toLowerCase());
  if (duplicate) { showGradeMessage("A result for this student and subject already exists. Edit the existing result if needed.", true); return; }
  grades.push({ id: `GRD${Date.now()}`, studentId: student.id, studentName: student.name, studentGrade: student.grade, teacherId: teacher.id, teacherName: teacher.name, subject, marks, createdAt: new Date().toISOString() });
  saveGrades(); gradeForm.reset(); showGradeMessage("Examination result saved successfully."); displayGrades();
});

function editGrade(gradeId) {
  const grade = grades.find((item) => item.id === gradeId); if (!grade) return;
  const subject = prompt("Subject:", grade.subject); if (subject === null) return;
  const marksText = prompt("Marks out of 100:", String(grade.marks)); if (marksText === null) return;
  const marks = Number(marksText);
  if (!subject.trim() || marksText.trim() === "" || !Number.isFinite(marks) || marks < 0 || marks > 100) { alert("Enter a subject and a mark from 0 to 100."); return; }
  const duplicate = grades.some((item) => item.id !== gradeId && String(item.studentId) === String(grade.studentId) && item.subject.trim().toLowerCase() === subject.trim().toLowerCase());
  if (duplicate) { alert("A result for this student and subject already exists."); return; }
  grade.subject = subject.trim(); grade.marks = marks; grade.updatedAt = new Date().toISOString();
  saveGrades(); displayGrades(); showGradeMessage("Examination result updated.");
}
function deleteGrade(gradeId) {
  if (!confirm("Delete this examination result?")) return;
  grades = grades.filter((item) => item.id !== gradeId); saveGrades(); displayGrades(); showGradeMessage("Examination result deleted.");
}

searchGrade.addEventListener("input", displayGrades);
fillSelect(gradeTeacher, teachers, teachers.length ? "Select a registered teacher" : "Register a teacher first", (teacher) => `${teacher.name} — ${teacher.subject}`);
fillSelect(gradeStudent, students, students.length ? "Select a registered student" : "Register a student first", (student) => `${student.name} — ${student.grade}`);
if (!teachers.length || !students.length) showGradeMessage("Register at least one teacher and one student before recording marks.", true);
displayGrades();
