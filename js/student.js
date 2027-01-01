const studentForm = document.getElementById("studentForm");
const studentsContainer = document.getElementById("studentsContainer");
const formMessage = document.getElementById("formMessage");
const searchStudent = document.getElementById("searchStudent");

let students = readStorage("students");

function readStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error(`Could not read ${key} from localStorage:`, error);
    return [];
  }
}

function saveStudents() {
  localStorage.setItem("students", JSON.stringify(students));
}

function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.className = isError ? "message error" : "message success";
}

function displayStudents(searchText = "") {
  studentsContainer.replaceChildren();
  const query = searchText.trim().toLowerCase();
  const filtered = students.filter((student) =>
    [student.name, student.id, student.grade].some((value) =>
      String(value || "").toLowerCase().includes(query),
    ),
  );

  if (!filtered.length) {
    studentsContainer.textContent = query ? "No matching students found." : "No students registered yet.";
    return;
  }

  filtered.forEach((student) => {
    const card = document.createElement("article");
    card.className = "student-record";
    addText(card, "h3", student.name);
    addText(card, "p", `Student ID: ${student.id}`);
    addText(card, "p", `Age: ${student.age}`);
    addText(card, "p", `Gender: ${student.gender}`);
    addText(card, "p", `Class: ${student.grade}`);
    addText(card, "p", `Phone: ${student.phone || "Not provided"}`);

    const editButton = makeButton("Edit", "btn", () => editStudent(student.id));
    const deleteButton = makeButton("Delete", "delete-btn", () => deleteStudent(student.id));
    card.append(editButton, deleteButton);
    studentsContainer.appendChild(card);
  });
}

function addText(parent, tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  parent.appendChild(element);
  return element;
}

function makeButton(label, className, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
}

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("studentName").value.trim();
  const age = Number(document.getElementById("studentAge").value);
  const gender = document.getElementById("studentGender").value;
  const grade = document.getElementById("studentGrade").value;
  const phone = document.getElementById("studentPhone").value.trim();

  if (!name || !gender || !grade || !Number.isInteger(age) || age < 5 || age > 100) {
    showMessage("Please enter a name and valid student details.", true);
    return;
  }
  if (phone && !/^[0-9+()\-\s]{7,20}$/.test(phone)) {
    showMessage("Please enter a valid phone number or leave it blank.", true);
    return;
  }

  students.push({ id: `STU${Date.now()}`, name, age, gender, grade, phone });
  saveStudents();
  studentForm.reset();
  showMessage("Student registered successfully.");
  displayStudents(searchStudent.value);
});

function editStudent(studentId) {
  const student = students.find((item) => item.id === studentId);
  if (!student) return;
  const name = prompt("Student full name:", student.name);
  if (name === null) return;
  const ageText = prompt("Student age:", String(student.age));
  if (ageText === null) return;
  const age = Number(ageText);
  const gender = prompt("Gender (Male, Female or Other):", student.gender);
  if (gender === null) return;
  const grade = prompt("Class (Grade 7 to Grade 12):", student.grade);
  if (grade === null) return;
  const phone = prompt("Phone number (optional):", student.phone || "");
  if (phone === null) return;

  const validGrades = ["Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];
  const normalizedGender = gender.trim().toLowerCase();
  if (!name.trim() || !Number.isInteger(age) || age < 5 || age > 100 || !["male", "female", "other"].includes(normalizedGender) || !validGrades.includes(grade.trim())) {
    alert("Please provide a valid name, age, gender and class.");
    return;
  }
  if (phone.trim() && !/^[0-9+()\-\s]{7,20}$/.test(phone.trim())) {
    alert("Please enter a valid phone number.");
    return;
  }

  Object.assign(student, { name: name.trim(), age, gender: normalizedGender[0].toUpperCase() + normalizedGender.slice(1), grade: grade.trim(), phone: phone.trim() });
  saveStudents();
  displayStudents(searchStudent.value);
  showMessage("Student information updated.");
}

function deleteStudent(studentId) {
  const student = students.find((item) => item.id === studentId);
  if (!student || !confirm(`Delete ${student.name} from the student register? Existing attendance and grade history will be kept.`)) return;
  students = students.filter((item) => item.id !== studentId);
  saveStudents();
  displayStudents(searchStudent.value);
  showMessage("Student deleted. Existing historical records have been preserved.");
}

searchStudent.addEventListener("input", () => displayStudents(searchStudent.value));
displayStudents();
