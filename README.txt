BRIGHT FUTURE ACADEMY - SCHOOL MANAGEMENT SYSTEM
================================================

PROJECT CONTENTS
- index.html       Dashboard
- students.html    Student registration and management
- teachers.html    Teacher registration and management
- attendance.html  Teacher-attributed student attendance
- grades.html      Teacher-attributed examination marks (0-100%)
- css/style.css    Shared responsive styles
- js/              JavaScript functionality

HOW TO RUN
1. Extract the ZIP file to a folder on your computer.
2. Open the extracted Bright-Future-school folder.
3. Open index.html in a modern browser (Chrome, Edge or Firefox).
4. Register students and teachers first.
5. Open Attendance or Grades. The dropdowns load the registered students and teachers.
6. Record attendance or marks. The data is saved in the browser's localStorage.

IMPORTANT WORKFLOW
- Students are saved under localStorage key: students
- Teachers are saved under localStorage key: teachers
- Attendance is saved under localStorage key: attendanceRecords
- Examination results are saved under localStorage key: grades
- Each attendance record and grade stores the selected teacher ID and teacher name.
- Attendance permits one record per student per date. Edit an existing record to correct it.
- Grades permit one result per student per subject. Edit an existing result to correct it.
- Marks are numerical values from 0 through 100. No letter-grade scale is imposed.
- Deleting a student or teacher does not erase historical attendance or grade records.

IMPORTANT LIMITATIONS
This is a front-end learning project. localStorage is specific to the browser profile and device. It is not a secure database, does not synchronize data between devices, and does not authenticate teachers. The teacher dropdown records attribution only; anyone who can access the browser can select a teacher. A production school system needs a backend, database, server-side validation, and secure teacher accounts.

DATA NOTE
Existing browser data from the earlier project is retained because the updated project uses the same localStorage keys: students, teachers, attendanceRecords and grades. The old JavaScript filenames were corrected in the HTML references. If the browser already contains test data, it will continue to appear.
