let allCourses = [];
let filteredCourses = [];

//Course Class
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

    getDetailsHTML() {
        return `
            <h2>${this.id}</h2>
            <p><strong>Title:</strong> ${this.title}</p>
            <p><strong>Department:</strong> ${this.department}</p>
            <p><strong>Level:</strong> ${this.level}</p>
            <p><strong>Credits:</strong> ${this.credits}</p>
            <p><strong>Instructor:</strong> ${this.instructor}</p>
            <p><strong>Semester:</strong> ${this.semester}</p>
            <p>${this.description}</p>
        `;
    }
}

//JSON FILE LOADING
document.getElementById("fileInput").addEventListener("change", function () {
    const file = this.files[0];
    const err = document.getElementById("errorMsg");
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

            // MUST be an array
            if (!Array.isArray(data)) {
                throw new Error();
            }

            allCourses = data.map(c => new Course(c));
            filteredCourses = [...allCourses];

            buildFilterOptions();
            displayCourseList();

        } catch {
            err.textContent = "Invalid JSON file format.";
        }
    };

    reader.readAsText(file);
});

//FILTER DROPDOWNS
function buildFilterOptions() {
    buildDropdown("filterDept", "department");
    buildDropdown("filterLevel", "level");
    buildDropdown("filterCredits", "credits");
    buildDropdown("filterInstructor", "instructor");
}

function buildDropdown(id, key) {
    const select = document.getElementById(id);
    select.innerHTML = `<option value="All">All</option>`;

    const unique = [...new Set(allCourses.map(c => c[key]))];

    unique.forEach(val => {
        select.innerHTML += `<option value="${val}">${val}</option>`;
    });

    select.addEventListener("change", applyFiltersAndSort);
}

//APPLY FILTERS
function applyFiltersAndSort() {
    const dept = document.getElementById("filterDept").value;
    const lvl = document.getElementById("filterLevel").value;
    const cred = document.getElementById("filterCredits").value;
    const inst = document.getElementById("filterInstructor").value;
    const sortOpt = document.getElementById("sortBy").value;

    filteredCourses = allCourses.filter(c => {
        return (dept === "All" || c.department === dept) &&
               (lvl === "All" || c.level == lvl) &&
               (cred === "All" || c.credits == cred) &&
               (inst === "All" || c.instructor === inst);
    });

    applySort(sortOpt);
    displayCourseList();
}

//SORTING
document.getElementById("sortBy").addEventListener("change", applyFiltersAndSort);

function applySort(option) {
    if (option === "none") return;

    if (option === "id-asc") {
        filteredCourses.sort((a,b) => a.id.localeCompare(b.id));
    } else if (option === "id-desc") {
        filteredCourses.sort((a,b) => b.id.localeCompare(a.id));
    } else if (option === "title-asc") {
        filteredCourses.sort((a,b) => a.title.localeCompare(b.title));
    } else if (option === "title-desc") {
        filteredCourses.sort((a,b) => b.title.localeCompare(a.title));
    } else if (option === "sem-earliest" || option === "sem-latest") {
        filteredCourses.sort((a,b) => {
            const sA = normalizeSemester(a.semester);
            const sB = normalizeSemester(b.semester);
            return option === "sem-earliest" ? sA - sB : sB - sA;
        });
    }
}

function normalizeSemester(sem) {
    const [season, year] = sem.split(" ");
    const order = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };
    return parseInt(year) * 10 + order[season];
}

//DISPLAY LIST
function displayCourseList() {
    const list = document.getElementById("courseList");
    list.innerHTML = "";

    filteredCourses.forEach(course => {
        const div = document.createElement("div");
        div.className = "courseItem";
        div.textContent = course.id;

        div.addEventListener("click", () => {
            document.getElementById("courseDetails").innerHTML = course.getDetailsHTML();
        });

        list.appendChild(div);
    });
}