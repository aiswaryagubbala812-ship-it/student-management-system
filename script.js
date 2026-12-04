// ============================================
// STUDENTHUB - MAIN JAVASCRIPT - CONNECTED TO MONGODB
// ============================================
const API = "https://student-management-backend-topaz.vercel.app/api/students";

let students = [];
let courses = JSON.parse(localStorage.getItem("studentHubCourses") || "[]");

if (courses.length === 0) {
    courses = [
        { id: 1, name: "JavaScript" },
        { id: 2, name: "Python" },
        { id: 3, name: "React JS" },
        { id: 4, name: "SQL" }
    ];
    saveCourses();
}

function saveCourses() {
    localStorage.setItem("studentHubCourses", JSON.stringify(courses));
}

function getId(student) {
    return student._id || student.id;
}

async function loadStudentsFromDB() {
    try {
        const res = await fetch(API);
        students = await res.json();
        if (!Array.isArray(students)) students = [];
    } catch (e) {
        console.log("Backend connect avvaledu:", e);
        students = [];
    }
    displayStudents();
    displayCourses();
    updateDashboard();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
        return entities[char];
    });
}

document.addEventListener("DOMContentLoaded", async function () {
    if (typeof checkAuthentication === "function" && !checkAuthentication()) return;
    const adminName = sessionStorage.getItem("studentHubAdminName");
    document.getElementById("adminName").textContent = adminName || "Administrator";
    await loadStudentsFromDB();
    displayCourses();
    updateDashboard();
    loadCourseOptions();
    setupNavigation();
    setupStudentForm();
    setupCourseForm();
    setupAdminSettings();
});

// NAVIGATION
function setupNavigation() {
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            const section = this.dataset.section;
            if (section === "studentForm") { openAddStudent(); return; }
            showSection(section);
        });
    });
}

function showSection(sectionId) {
    document.querySelectorAll(".content-section").forEach(s => s.classList.add("hidden"));
    const selected = document.getElementById(sectionId);
    if (!selected) return;
    selected.classList.remove("hidden");
    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.section === sectionId);
    });
    if (sectionId === "dashboard") updateDashboard();
    if (sectionId === "students") displayStudents();
    if (sectionId === "courses") displayCourses();
}

// ADD / EDIT STUDENT
function setupStudentForm() {
    const form = document.getElementById("studentFormElement");
    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const editId = document.getElementById("editStudentId").value;
        const name = document.getElementById("studentName").value.trim();
        const email = document.getElementById("studentEmail").value.trim();
        const phone = document.getElementById("studentPhone").value.trim();
        const course = document.getElementById("studentCourse").value;
        const status = document.getElementById("studentStatus").value;

        if (!name || !email || !phone || !course) {
            showStudentMessage("Please fill all fields.", true);
            return;
        }
        const duplicateEmail = students.some(student =>
            student.email.toLowerCase() === email.toLowerCase() &&
            String(getId(student)) !== String(editId)
        );
        if (duplicateEmail) { showStudentMessage("This email already exists.", true); return; }

        try {
            if (editId) {
                const res = await fetch(`${API}/${editId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, email, phone, course, status })
                });
                if (!res.ok) throw new Error("Update failed");
                showStudentMessage("Student updated successfully!");
            } else {
                const res = await fetch(API, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, email, phone, course, status })
                });
                if (!res.ok) throw new Error("Add failed");
                showStudentMessage("Student added successfully!");
            }
        } catch (e) {
            showStudentMessage("Backend connect avvaledu!", true);
            return;
        }
        await loadStudentsFromDB();
        resetStudentForm();
    });
}

function showStudentMessage(message, isError = false) {
    const element = document.getElementById("studentMessage");
    element.textContent = message;
    element.style.color = isError ? "red" : "green";
}

function displayStudents(filteredStudents = students) {
    const table = document.getElementById("studentTable");
    if (!table) return;
    if (filteredStudents.length === 0) {
        table.innerHTML = `<tr><td colspan="7">No students found.</td></tr>`;
        return;
    }
    table.innerHTML = filteredStudents.map((student, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.phone)}</td>
            <td>${escapeHTML(student.course)}</td>
            <td><span class="status ${student.status === "Active" ? "Active" : "Inactive"}">${escapeHTML(student.status)}</span></td>
            <td>
                <button class="edit-btn" onclick="editStudent('${getId(student)}')">Edit</button>
                <button class="delete-btn" onclick="deleteStudent('${getId(student)}')">Delete</button>
            </td>
        </tr>
    `).join("");
}

// EDIT
function editStudent(id) {
    const student = students.find(item => String(getId(item)) === String(id));
    if (!student) return;
    loadCourseOptions();
    document.getElementById("editStudentId").value = getId(student);
    document.getElementById("studentName").value = student.name;
    document.getElementById("studentEmail").value = student.email;
    document.getElementById("studentPhone").value = student.phone;
    document.getElementById("studentCourse").value = student.course;
    document.getElementById("studentStatus").value = student.status;
    document.getElementById("studentFormTitle").textContent = "Edit Student";
    document.getElementById("saveStudentBtn").textContent = "Update Student";
    document.getElementById("studentMessage").textContent = "";
    showSection("studentForm");
}

// ADD - Form clear
function openAddStudent() {
    document.getElementById("studentFormElement").reset();
    document.getElementById("editStudentId").value = "";
    document.getElementById("studentFormTitle").textContent = "Add New Student";
    document.getElementById("saveStudentBtn").textContent = "Add Student";
    document.getElementById("studentMessage").textContent = "";
    loadCourseOptions();
    showSection("studentForm");
}

async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) return;
    try { await fetch(`${API}/${id}`, { method: "DELETE" }); }
    catch (e) { alert("Backend connect avvaledu!"); return; }
    await loadStudentsFromDB();
}

function resetStudentForm() {
    document.getElementById("studentFormElement").reset();
    document.getElementById("editStudentId").value = "";
    document.getElementById("studentFormTitle").textContent = "Add New Student";
    document.getElementById("saveStudentBtn").textContent = "Add Student";
    document.getElementById("studentMessage").textContent = "";
    loadCourseOptions();
    showSection("students");
}

// SEARCH - FIXED
function searchStudents(query) {
    const q = (query || "").toLowerCase().trim();
    if (!q) { displayStudents(students); return; }
    const filtered = students.filter(s =>
        String(s.name || "").toLowerCase().includes(q) ||
        String(s.email || "").toLowerCase().includes(q) ||
        String(s.phone || "").toLowerCase().includes(q) ||
        String(s.course || "").toLowerCase().includes(q) ||
        String(s.status || "").toLowerCase().includes(q)
    );
    displayStudents(filtered);
}

// COURSES
function setupCourseForm() {
    const form = document.getElementById("courseForm");
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("courseName").value.trim();
        if (!name) return;
        const exists = courses.some(c => c.name.toLowerCase() === name.toLowerCase());
        if (exists) { showCourseMessage("Course already exists.", true); return; }
        courses.push({ id: Date.now(), name });
        saveCourses();
        displayCourses();
        loadCourseOptions();
        updateDashboard();
        form.reset();
        showCourseMessage("Course added successfully!");
    });
}

function displayCourses() {
    const courseList = document.getElementById("courseList");
    if (!courseList) return;
    if (courses.length === 0) { courseList.innerHTML = "<p>No courses available.</p>"; return; }
    courseList.innerHTML = courses.map(course => `
        <div class="course-card">
            <h4>${escapeHTML(course.name)}</h4>
            <p>${students.filter(s => s.course === course.name).length} Students</p>
            <button class="delete-btn" onclick="deleteCourse('${escapeHTML(course.id)}')">Delete Course</button>
        </div>
    `).join("");
}

function deleteCourse(id) {
    const course = courses.find(item => String(item.id) === String(id));
    if (!course) return;
    const assigned = students.some(s => s.course === course.name);
    if (assigned) { alert("Cannot delete this course because students are assigned to it."); return; }
    if (!confirm("Are you sure you want to delete this course?")) return;
    courses = courses.filter(item => String(item.id) !== String(id));
    saveCourses();
    displayCourses();
    loadCourseOptions();
    updateDashboard();
    showCourseMessage("Course deleted successfully!");
}

function loadCourseOptions() {
    const select = document.getElementById("studentCourse");
    if (!select) return;
    const previousValue = select.value;
    select.innerHTML = `<option value="">Select Course</option>
        ${courses.map(c => `<option value="${escapeHTML(c.name)}">${escapeHTML(c.name)}</option>`).join("")}`;
    if (courses.some(c => c.name === previousValue)) select.value = previousValue;
}

function showCourseMessage(message, isError = false) {
    const element = document.getElementById("courseMessage");
    element.textContent = message;
    element.style.color = isError ? "red" : "green";
}

// DASHBOARD
function updateDashboard() {
    document.getElementById("totalStudents").textContent = students.length;
    document.getElementById("totalCourses").textContent = courses.length;
    document.getElementById("activeStudents").textContent = students.filter(s => s.status === "Active").length;
    document.getElementById("inactiveStudents").textContent = students.filter(s => s.status === "Inactive").length;
    displayRecentStudents();
}

function displayRecentStudents() {
    const table = document.getElementById("recentStudents");
    if (!table) return;
    const recent = [...students].slice(-5).reverse();
    if (recent.length === 0) { table.innerHTML = `<tr><td colspan="5">No students added yet.</td></tr>`; return; }
    table.innerHTML = recent.map((student, i) => `
        <tr><td>${i + 1}</td><td>${escapeHTML(student.name)}</td><td>${escapeHTML(student.email)}</td><td>${escapeHTML(student.course)}</td><td>${escapeHTML(student.status)}</td></tr>
    `).join("");
}

// ADMIN SETTINGS
function setupAdminSettings() {
    const form = document.getElementById("adminForm");
    const admin = getAdmin();
    document.getElementById("newUsername").value = admin.username;
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const username = document.getElementById("newUsername").value.trim();
        const password = document.getElementById("newPassword").value;
        if (!username || !password) { showSettingsMessage("Please enter username and password.", true); return; }
        if (password.length < 6) { showSettingsMessage("Password must contain at least 6 characters.", true); return; }
        const updatedAdmin = { username, password, name: admin.name || "Administrator" };
        localStorage.setItem("studentHubAdmin", JSON.stringify(updatedAdmin));
        sessionStorage.setItem("studentHubAdminName", updatedAdmin.name);
        document.getElementById("newPassword").value = "";
        showSettingsMessage("Admin credentials updated successfully. Use the new credentials next time you log in.");
    });
}

function showSettingsMessage(message, isError = false) {
    const element = document.getElementById("settingsMessage");
    element.textContent = message;
    element.style.color = isError ? "red" : "green";
}