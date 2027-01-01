const teacherForm = document.getElementById("teacherForm");
const teachersContainer = document.getElementById("teachersContainer");
const searchTeacher = document.getElementById("searchTeacher");
const teacherMessage = document.getElementById("teacherMessage");

let teachers = readTeachers();
function readTeachers() {
  try {
    const value = JSON.parse(localStorage.getItem("teachers"));
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error("Could not read teachers:", error);
    return [];
  }
}
function saveTeachers() {
  localStorage.setItem("teachers", JSON.stringify(teachers));
}
function message(text, error = false) {
  teacherMessage.textContent = text;
  teacherMessage.className = error ? "message error" : "message success";
}
function textElement(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.appendChild(element);
}
function actionButton(text, className, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", action);
  return button;
}
function displayTeachers(searchText = "") {
  teachersContainer.replaceChildren();
  const query = searchText.trim().toLowerCase();
  const filtered = teachers.filter((teacher) =>
    [teacher.name, teacher.id, teacher.subject].some((value) => String(value || "").toLowerCase().includes(query)),
  );
  if (!filtered.length) {
    teachersContainer.textContent = query ? "No matching teachers found." : "No teachers registered yet.";
    return;
  }
  filtered.forEach((teacher) => {
    const card = document.createElement("article");
    card.className = "student-record";
    textElement(card, "h3", teacher.name);
    textElement(card, "p", `Teacher ID: ${teacher.id}`);
    textElement(card, "p", `Subject: ${teacher.subject}`);
    textElement(card, "p", `Phone: ${teacher.phone || "Not provided"}`);
    card.append(actionButton("Edit", "btn", () => editTeacher(teacher.id)), actionButton("Delete", "delete-btn", () => deleteTeacher(teacher.id)));
    teachersContainer.appendChild(card);
  });
}

teacherForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("teacherName").value.trim();
  const subject = document.getElementById("teacherSubject").value.trim();
  const phone = document.getElementById("teacherPhone").value.trim();
  if (!name || !subject) {
    message("Teacher name and subject are required.", true);
    return;
  }
  if (phone && !/^[0-9+()\-\s]{7,20}$/.test(phone)) {
    message("Please enter a valid phone number or leave it blank.", true);
    return;
  }
  teachers.push({ id: `TCH${Date.now()}`, name, subject, phone });
  saveTeachers();
  teacherForm.reset();
  message("Teacher registered successfully.");
  displayTeachers(searchTeacher.value);
});

function editTeacher(teacherId) {
  const teacher = teachers.find((item) => item.id === teacherId);
  if (!teacher) return;
  const name = prompt("Teacher full name:", teacher.name);
  if (name === null) return;
  const subject = prompt("Teaching subject:", teacher.subject);
  if (subject === null) return;
  const phone = prompt("Phone number (optional):", teacher.phone || "");
  if (phone === null) return;
  if (!name.trim() || !subject.trim()) {
    alert("Teacher name and subject are required.");
    return;
  }
  if (phone.trim() && !/^[0-9+()\-\s]{7,20}$/.test(phone.trim())) {
    alert("Please enter a valid phone number.");
    return;
  }
  Object.assign(teacher, { name: name.trim(), subject: subject.trim(), phone: phone.trim() });
  saveTeachers();
  displayTeachers(searchTeacher.value);
  message("Teacher information updated.");
}
function deleteTeacher(teacherId) {
  const teacher = teachers.find((item) => item.id === teacherId);
  if (!teacher || !confirm(`Delete ${teacher.name} from the teacher register? Existing records will be preserved.`)) return;
  teachers = teachers.filter((item) => item.id !== teacherId);
  saveTeachers();
  displayTeachers(searchTeacher.value);
  message("Teacher deleted. Existing attendance and grade history have been preserved.");
}
searchTeacher.addEventListener("input", () => displayTeachers(searchTeacher.value));
displayTeachers();
