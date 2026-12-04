// ============================================
// STUDENTHUB - MAIN JAVASCRIPT - CONNECTED TO BACKEND + MySQL
// ============================================

const API = "http://localhost:5000/api/students";

let students = [];

let courses = JSON.parse(
    localStorage.getItem("studentHubCourses") || "[]"
);

// Add default courses if no courses exist
if (courses.length === 0) {
    courses = [
        { id: 1, name: "JavaScript" },
        { id: 2, name: "Python" },
        { id: 3, name: "React JS" },
        { id: 4, name: "SQL" }
    ];
    saveCourses();
}

// ============================================
// SAVE DATA - COURSES ONLY IN LOCALSTORAGE
// ============================================

function saveCourses() {
    localStorage.setItem(
        "studentHubCourses",
        JSON.stringify(courses)
    );
}

// ============================================
// LOAD STUDENTS FROM BACKEND (MySQL)
// ============================================

async function loadStudentsFromDB() {
    try {
        const res = await fetch(API);
        students = await res.json();
    } catch (e) {
        console.log("Backend connect avvaledu:", e);
        students = [];
    }
    displayStudents();
    displayCourses();
    updateDashboard();
}

// ============================================
// SAFE HTML DISPLAY
// ============================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };
        return entities[char];
    });
}

// ============================================
// INITIALIZE DASHBOARD
// ============================================

document.addEventListener("DOMContentLoaded", async function () {

    if (typeof checkAuthentication === "function" &&
        !checkAuthentication()) {
        return;
    }

    const adminName = sessionStorage.getItem("studentHubAdminName");

    document.getElementById("adminName").textContent =
        adminName || "Administrator";

    await loadStudentsFromDB();
    displayCourses();
    updateDashboard();
    loadCourseOptions();
    setupNavigation();
    setupStudentForm();
    setupCourseForm();
    setupSearch();
    setupAdminSettings();

});

// ============================================
// NAVIGATION
// ============================================

function setupNavigation() {
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            const section = this.dataset.section;
            showSection(section);
        });
    });
}

function showSection(sectionId) {
    const sections = document.querySelectorAll(".content-section");
    sections.forEach(section => {
        section.classList.add("hidden");
    });

    const selectedSection = document.getElementById(sectionId);
    if (!selectedSection) return;
    selectedSection.classList.remove("hidden");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionId
        );
    });

    if (sectionId === "dashboard") {
        updateDashboard();
    }
    if (sectionId === "students") {
        displayStudents();
    }
    if (sectionId === "courses") {
        displayCourses();
    }
}

// ============================================
// STUDENT MANAGEMENT - CONNECTED TO BACKEND
// ============================================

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
            String(student.id) !== editId
        );

        if (duplicateEmail) {
            showStudentMessage("This email already exists.", true);
            return;
        }

        try {
            if (editId) {
                // UPDATE - PUT to Backend
                await fetch(`${API}/${editId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, email, phone, course, status })
                });
                showStudentMessage("Student updated successfully!");
            } else {
                // ADD - POST to Backend
                await fetch(API, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, email, phone, course, status })
                });
                showStudentMessage("Student added successfully!");
            }
        } catch (e) {
            showStudentMessage("Backend connect avvaledu! Backend run chesthunda chudu.", true);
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

// ============================================
// DISPLAY STUDENTS
// ============================================

function displayStudents(filteredStudents = students) {
    const table = document.getElementById("studentTable");
    if (!table) return;

    if (filteredStudents.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7">No students found.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = filteredStudents.map(student => `
        <tr>
            <td>${escapeHTML(student.id)}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.phone)}</td>
            <td>${escapeHTML(student.course)}</td>
            <td>
                <span class="status ${student.status === "Active" ? "Active" : "Inactive"}">
                    ${escapeHTML(student.status)}
                </span>
            </td>
            <td>
                <button class="edit-btn"
                    onclick="editStudent('${escapeHTML(student.id)}')">
                    Edit
                </button>
                <button class="delete-btn"
                    onclick="deleteStudent('${escapeHTML(student.id)}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// ============================================
// EDIT STUDENT
// ============================================

function editStudent(id) {
    const student = students.find(
        item => String(item.id) === String(id)
    );
    if (!student) return;

    loadCourseOptions();

    document.getElementById("editStudentId").value = student.id;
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

// ============================================
// DELETE STUDENT - FROM BACKEND
// ============================================

async function deleteStudent(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );
    if (!confirmDelete) return;

    try {
        await fetch(`${API}/${id}`, { method: "DELETE" });
    } catch (e) {
        alert("Backend connect avvaledu!");
        return;
    }

    await loadStudentsFromDB();
}

// ============================================
// RESET STUDENT FORM
// ============================================

function resetStudentForm() {
    document.getElementById("studentFormElement").reset();
    document.getElementById("editStudentId").value = "";
    document.getElementById("studentFormTitle").textContent = "Add New Student";
    document.getElementById("saveStudentBtn").textContent = "Add Student";
    document.getElementById("studentMessage").textContent = "";
    loadCourseOptions();
    showSection("students");
}

// ============================================
// SEARCH STUDENTS
// ============================================

function setupSearch() {
    const searchInput = document.getElementById("searchStudent");
    searchInput.addEventListener("input", function () {
        const searchValue = this.value.toLowerCase().trim();
        const filtered = students.filter(student => {
            return (
                String(student.id).toLowerCase().includes(searchValue) ||
                String(student.name || "").toLowerCase().includes(searchValue) ||
                String(student.email || "").toLowerCase().includes(searchValue) ||
                String(student.phone || "").toLowerCase().includes(searchValue) ||
                String(student.course || "").toLowerCase().includes(searchValue)
            );
        });
        displayStudents(filtered);
    });
}

// ============================================
// COURSE MANAGEMENT
// ============================================

function setupCourseForm() {
    const form = document.getElementById("courseForm");
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("courseName").value.trim();
        if (!name) return;

        const exists = courses.some(course =>
            course.name.toLowerCase() === name.toLowerCase()
        );
        if (exists) {
            showCourseMessage("Course already exists.", true);
            return;
        }

        const newCourse = { id: Date.now(), name };
        courses.push(newCourse);
        saveCourses();
        displayCourses();
        loadCourseOptions();
        updateDashboard();
        form.reset();
        showCourseMessage("Course added successfully!");
    });
}

// ============================================
// DISPLAY COURSES
// ============================================

function displayCourses() {
    const courseList = document.getElementById("courseList");
    if (!courseList) return;

    if (courses.length === 0) {
        courseList.innerHTML = "<p>No courses available.</p>";
        return;
    }

    courseList.innerHTML = courses.map(course => `
        <div class="course-card">
            <h4>${escapeHTML(course.name)}</h4>
            <p>
                ${students.filter(student =>
                    student.course === course.name
                ).length} Students
            </p>
            <button class="delete-btn"
                onclick="deleteCourse('${escapeHTML(course.id)}')">
                Delete Course
            </button>
        </div>
    `).join("");
}

// ============================================
// DELETE COURSE
// ============================================

function deleteCourse(id) {
    const course = courses.find(
        item => String(item.id) === String(id)
    );
    if (!course) return;

    const assigned = students.some(
        student => student.course === course.name
    );
    if (assigned) {
        alert("Cannot delete this course because students are assigned to it.");
        return;
    }
    if (!confirm("Are you sure you want to delete this course?")) {
        return;
    }
    courses = courses.filter(item => String(item.id) !== String(id));
    saveCourses();
    displayCourses();
    loadCourseOptions();
    updateDashboard();
    showCourseMessage("Course deleted successfully!");
}

// ============================================
// LOAD COURSES INTO STUDENT FORM
// ============================================

function loadCourseOptions() {
    const select = document.getElementById("studentCourse");
    if (!select) return;

    const previousValue = select.value;
    select.innerHTML = `
        <option value="">Select Course</option>
        ${courses.map(course => `
            <option value="${escapeHTML(course.name)}">
                ${escapeHTML(course.name)}
            </option>
        `).join("")}
    `;
    if (courses.some(course => course.name === previousValue)) {
        select.value = previousValue;
    }
}

// ============================================
// COURSE MESSAGE
// ============================================

function showCourseMessage(message, isError = false) {
    const element = document.getElementById("courseMessage");
    element.textContent = message;
    element.style.color = isError ? "red" : "green";
}

// ============================================
// DASHBOARD STATISTICS
// ============================================

function updateDashboard() {
    const totalStudents = students.length;
    const totalCourses = courses.length;
    const activeStudents = students.filter(
        student => student.status === "Active"
    ).length;
    const inactiveStudents = students.filter(
        student => student.status === "Inactive"
    ).length;

    document.getElementById("totalStudents").textContent = totalStudents;
    document.getElementById("totalCourses").textContent = totalCourses;
    document.getElementById("activeStudents").textContent = activeStudents;
    document.getElementById("inactiveStudents").textContent = inactiveStudents;
    displayRecentStudents();
}

// ============================================
// RECENT STUDENTS
// ============================================

function displayRecentStudents() {
    const table = document.getElementById("recentStudents");
    if (!table) return;

    const recent = [...students].slice(-5).reverse();
    if (recent.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5">No students added yet.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = recent.map(student => `
        <tr>
            <td>${escapeHTML(student.id)}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.course)}</td>
            <td>${escapeHTML(student.status)}</td>
        </tr>
    `).join("");
}

// ============================================
// ADMIN SETTINGS
// ============================================

function setupAdminSettings() {
    const form = document.getElementById("adminForm");
    const admin = getAdmin();
    document.getElementById("newUsername").value = admin.username;

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const username = document.getElementById("newUsername").value.trim();
        const password = document.getElementById("newPassword").value;

        if (!username || !password) {
            showSettingsMessage("Please enter username and password.", true);
            return;
        }
        if (password.length < 6) {
            showSettingsMessage("Password must contain at least 6 characters.", true);
            return;
        }

        const updatedAdmin = {
            username,
            password,
            name: admin.name || "Administrator"
        };

        localStorage.setItem("studentHubAdmin", JSON.stringify(updatedAdmin));
        sessionStorage.setItem("studentHubAdminName", updatedAdmin.name);
        document.getElementById("newPassword").value = "";
        showSettingsMessage("Admin credentials updated successfully. Use the new credentials next time you log in.");
    });
}

// ============================================
// SETTINGS MESSAGE
// ============================================

function showSettingsMessage(message, isError = false) {
    const element = document.getElementById("settingsMessage");
    element.textContent = message;
    element.style.color = isError ? "red" : "green";
}