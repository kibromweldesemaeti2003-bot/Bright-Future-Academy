function readDashboardList(key) {
  try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : []; }
  catch (error) { console.error(`Could not read ${key}:`, error); return []; }
}
const students = readDashboardList("students");
const teachers = readDashboardList("teachers");
const attendance = readDashboardList("attendanceRecords");
const grades = readDashboardList("grades");
const male = students.filter((student) => String(student.gender || "").toLowerCase() === "male").length;
const female = students.filter((student) => String(student.gender || "").toLowerCase() === "female").length;
const classes = new Set(students.map((student) => student.grade).filter(Boolean)).size;
const average = grades.length ? grades.reduce((sum, grade) => sum + Number(grade.marks || 0), 0) / grades.length : null;
const values = {
  totalStudents: students.length,
  totalTeachers: teachers.length,
  maleStudents: male,
  femaleStudents: female,
  totalClasses: classes,
  totalAttendance: attendance.length,
  totalGrades: grades.length,
  averageMark: average === null ? "—" : `${average.toFixed(1)}%`,
};
Object.entries(values).forEach(([id, value]) => { const element = document.getElementById(id); if (element) element.textContent = value; });
