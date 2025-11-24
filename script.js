let fullCourseList = [];
let displayedCourses = [];

// Course class for encapsulating each course's data and formatting
class Course {
    constructor(data) {
        this.id = data.id;
        this.title = data.title;
        this.department = data.department;
        this.level = data.level;
        this.credits = data.credits;
        this.instructor = data.instructor || "N/A";
        this.description = data.description;
        this.semester = data.semester;
    }

    // Format course details: bold label AND value for requested fields
    getDetailsHTML() {
        return `
            <h2><strong>${this.id}</strong></h2>
            <p><strong>Title:</strong> <strong>${this.title}</strong></p>
            <p><strong>Department:</strong> <strong>${this.department}</strong></p>
            <p><strong>Level:</strong> <strong>${this.level}</strong></p>
            <p><strong>Credits:</strong> <strong>${this.credits}</strong></p>
            <p><strong>Instructor:</strong> ${this.instructor}</p>
            <p><strong>Semester:</strong> ${this.semester}</p>
            <p>${this.description}</p>
        `;
    }
}

// Load JSON file
document.getElementById("courseFileInput").addEventListener("change", function () {
    const file = this.files[0];
    const err = document.getElementById("warningText");
    err.textContent = "";

    if (!file) {
        err.textContent = "No file selected.";
        return;
    }
    if (!file.name.endsWith(".json")) {
        err.textContent = "Invalid JSON file format.";
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const data = JSON.parse(e.target.result);

            if (!Array.isArray(data)) throw new Error();

            fullCourseList = data.map(c => new Course(c));
            displayedCourses = [...fullCourseList];

            buildFilterOptions();
            showCourseSidebar();
        } catch {
            err.textContent = "Invalid JSON file format.";
        }
    };

    reader.readAsText(file);
});

// Filtering dropdowns
function buildFilterOptions() {
    buildDropdown("deptSelect", "department");
    buildDropdown("levelSelect", "level");
    buildDropdown("creditSelect", "credits");
    buildDropdown("profSelect", "instructor");
}

function buildDropdown(id, key) {
    const select = document.getElementById(id);
    select.innerHTML = `<option value="All">All</option>`;
    const unique = [...new Set(fullCourseList.map(c => c[key]))];
    unique.forEach(val => {
        select.innerHTML += `<option value="${val}">${val}</option>`;
    });
    select.addEventListener("change", applyFiltersAndSort);
}

// Filtering and sorting logic
function applyFiltersAndSort() {
    const dept = document.getElementById("deptSelect").value;
    const lvl = document.getElementById("levelSelect").value;
    const cred = document.getElementById("creditSelect").value;
    const inst = document.getElementById("profSelect").value;
    const sortOpt = document.getElementById("sortOrderSelect").value;

    displayedCourses = fullCourseList.filter(c => {
        return (dept === "All" || c.department === dept) &&
               (lvl === "All" || c.level == lvl) &&
               (cred === "All" || c.credits == cred) &&
               (inst === "All" || c.instructor === inst);
    });

    applySort(sortOpt);
    showCourseSidebar();
}

// Sorting
document.getElementById("sortOrderSelect").addEventListener("change", applyFiltersAndSort);

function applySort(option) {
    if (option === "none") return;
    if (option === "idAsc") {
        displayedCourses.sort((a,b) => a.id.localeCompare(b.id));
    } else if (option === "idDesc") {
        displayedCourses.sort((a,b) => b.id.localeCompare(a.id));
    } else if (option === "titleAsc") {
        displayedCourses.sort((a,b) => a.title.localeCompare(b.title));
    } else if (option === "titleDesc") {
        displayedCourses.sort((a,b) => b.title.localeCompare(a.title));
    } else if (option === "semFirst" || option === "semLast") {
        displayedCourses.sort((a,b) => {
            const sA = normalizeSemester(a.semester);
            const sB = normalizeSemester(b.semester);
            return option === "semFirst" ? sA - sB : sB - sA;
        });
    }
}

function normalizeSemester(sem) {
    const [season, year] = sem.split(" ");
    const order = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };
    return parseInt(year) * 10 + order[season];
}

// Display sidebar list
function showCourseSidebar() {
    const sidebar = document.getElementById("courseSidebar");
    sidebar.innerHTML = "";

    displayedCourses.forEach(course => {
        const div = document.createElement("div");
        div.className = "courseBlock";
        div.textContent = course.id;
        div.addEventListener("click", () => {
            document.getElementById("courseDetails").innerHTML = course.getDetailsHTML();
        });
        sidebar.appendChild(div);
    });
}
