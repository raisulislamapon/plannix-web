import { fetchTodos } from "./api.js";
import {
    renderTodos,
    createTaskCard,
    showLoading,
    hideLoading,
    showMessage,
    showError,
    showEmpty
} from "./ui.js";

// ==============================
// HOME ELEMENTS
// ==============================

const todoList = document.getElementById("todo-list");
const loading = document.getElementById("loading");
const message = document.getElementById("message");

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");

const showAddFormButton = document.getElementById("show-add-form");
const cancelAddFormButton = document.getElementById("cancel-add-form");

const filterButtons = document.querySelectorAll(".filter-btn");
const taskSearchInput = document.getElementById("task-search-input");
const taskSortSelect = document.getElementById("task-sort");

const countAll = document.getElementById("count-all");
const countPending = document.getElementById("count-pending");
const countCompleted = document.getElementById("count-completed");

const tasksSection = document.querySelector(".tasks-section");

let currentFilter = "all";
let currentSearch = "";
let currentSort = "newest";

// ==============================
// SHOW ALL / SHOW LESS
// ==============================

const TASKS_LIMIT = 5;
let showAllTasks = false;

// JavaScript দিয়ে Toggle Button তৈরি
const tasksToggleButton = document.createElement("button");

tasksToggleButton.type = "button";
tasksToggleButton.className = "tasks-toggle-btn";
tasksToggleButton.textContent = "Show All Tasks";
tasksToggleButton.hidden = true;
tasksToggleButton.setAttribute("aria-expanded", "false");

// Task List-এর ঠিক নিচে Button বসানো
todoList.insertAdjacentElement("afterend", tasksToggleButton);

// Button Click
tasksToggleButton.addEventListener("click", () => {
    showAllTasks = !showAllTasks;
    renderHomeTasks();
});

// ==============================
// NAVIGATION ELEMENTS
// ==============================

const homePage = document.getElementById("home-page");
const calendarPage = document.getElementById("calendar-page");
const profilePage = document.getElementById("profile-page");

const calendarButton = document.getElementById("calendar-btn");
const profileButton = document.getElementById("profile-btn");

const calendarBackButton = document.getElementById("calendar-back");
const profileBackButton = document.getElementById("profile-back");
const profileBackTopButton = document.getElementById("profile-back-top");

const bottomNavItems = document.querySelectorAll(".nav-item");
const navAddButton = document.getElementById("nav-add");

// ==============================
// CALENDAR ELEMENTS
// ==============================

const calendarMonth = document.getElementById("calendar-month");
const calendarGrid = document.getElementById("calendar-grid");

const previousMonthButton = document.getElementById("prev-month");
const nextMonthButton = document.getElementById("next-month");

const selectedDateText = document.getElementById("selected-date");

const calendarTaskForm = document.getElementById("calendar-task-form");
const calendarTaskInput = document.getElementById("calendar-task-input");

const calendarTaskMessage = document.getElementById("calendar-task-message");
const calendarTaskList = document.getElementById("calendar-task-list");

// ==============================
// PROFILE ELEMENTS
// ==============================

const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");
const saveProfileButton = document.getElementById("save-profile");
const profileMessage = document.getElementById("profile-message");
const profileAvatar = document.getElementById("profile-avatar");

const dashboardTitle = document.getElementById("dashboard-title");

// Profile Photo Elements
const photoInput = document.getElementById("photoInput");
const avatarImg = document.getElementById("avatarImg");
const avatarInitial = document.getElementById("avatarInitial");

const changePhotoButton = document.getElementById("changePhotoBtn");
const removePhotoButton = document.getElementById("removePhotoBtn");

// Camera dropdown elements
const photoMenuButton = document.getElementById("photoMenuBtn");
const photoDropdown = document.getElementById("photoDropdown");
const profileDisplayName = document.getElementById("profileDisplayName");

// Photo Preview elements
const seePhotoButton = document.getElementById("seePhotoBtn");
const photoPreviewModal = document.getElementById("photoPreviewModal");
const photoPreviewImage = document.getElementById("photoPreviewImage");
const closePhotoPreviewButton = document.getElementById("closePhotoPreview");

// Header profile button photo
const headerAvatarImg = document.getElementById("headerAvatarImg");
const headerAvatarIcon = document.getElementById("headerAvatarIcon");

// ==============================
// DATA
// ==============================

let apiTodos = [];

let currentDate = new Date();
let selectedDate = getDateKey(new Date());

// ==============================
// DATE HELPER
// ==============================

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// ==============================
// NAVIGATION
// ==============================

function setActiveNav(name) {
    bottomNavItems.forEach(item => {
        const isActive = item.dataset.nav === name;

        item.classList.toggle("active", isActive);

        if (isActive) {
            item.setAttribute("aria-current", "page");
        } else {
            item.removeAttribute("aria-current");
        }
    });
}

function showPage(page) {
    homePage.hidden = true;
    calendarPage.hidden = true;
    profilePage.hidden = true;

    page.hidden = false;

    // Profile পেজে ওপরের হেডার লুকানো হবে
    document.body.classList.toggle("profile-open", page === profilePage);

    if (page === calendarPage) {
        setActiveNav("calendar");
    } else if (page === profilePage) {
        setActiveNav("profile");
    } else {
        setActiveNav("home");
    }
}

function openHome() {
    showPage(homePage);
    renderHomeTasks();
}

function openCalendar() {
    showPage(calendarPage);
    renderCalendar();
    renderCalendarTasks();
}

function openProfile() {
    showPage(profilePage);
    loadProfile();
}

calendarButton?.addEventListener("click", openCalendar);
profileButton.addEventListener("click", openProfile);

calendarBackButton.addEventListener("click", openHome);
profileBackButton.addEventListener("click", openHome);
profileBackTopButton.addEventListener("click", openHome);

// ==============================
// BOTTOM NAVIGATION
// ==============================

bottomNavItems.forEach(item => {
    item.addEventListener("click", () => {
        const target = item.dataset.nav;

        if (target === "calendar") {
            openCalendar();
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        if (target === "profile") {
            openProfile();
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        openHome();

        if (target === "tasks") {
            setActiveNav("tasks");

            tasksSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    });
});

navAddButton.addEventListener("click", () => {
    openHome();
    setActiveNav("tasks");

    todoForm.hidden = false;
    todoInput.focus();

    todoForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

// ==============================
// HOME TASKS
// ==============================

async function loadTodos() {
    showLoading();
    showMessage("");

    try {
        apiTodos = await fetchTodos();
        renderHomeTasks();

    } catch (error) {
        showError("Failed to load tasks. Please try again.");

    } finally {
        hideLoading();
    }
}

function getHomeTasks() {
    const calendarTasks = getCalendarTasks();

    const todayTasks =
        calendarTasks[getDateKey(new Date())] || [];

    return [...apiTodos, ...todayTasks];
}

// ==============================
// FILTER TAB COUNTS
// ==============================

function updateFilterCounts(tasks) {
    const completedTasks = tasks.filter(
        task => task.completed
    ).length;

    countAll.textContent = tasks.length;
    countPending.textContent = tasks.length - completedTasks;
    countCompleted.textContent = completedTasks;
}

// ==============================
// TASK FILTER SYSTEM
// ==============================

function filterTasks(tasks) {
    if (currentFilter === "pending") {
        return tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed);
    }

    return tasks;
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(item => {
            const isActive = item === button;

            item.classList.toggle("active", isActive);
            item.setAttribute("aria-pressed", String(isActive));
        });

        renderHomeTasks();
    });
});

// ==============================
// TASK SEARCH SYSTEM
// ==============================

taskSearchInput.addEventListener("input", () => {
    currentSearch = taskSearchInput.value.trim().toLowerCase();

    renderHomeTasks();
});

// ==============================
// TASK SORTING SYSTEM
// ==============================

taskSortSelect.addEventListener("change", () => {
    currentSort = taskSortSelect.value;

    renderHomeTasks();
});

function sortTasks(tasks) {
    const sortedTasks = [...tasks];

    if (currentSort === "newest") {
        sortedTasks.sort((a, b) => Number(b.id) - Number(a.id));
    }

    else if (currentSort === "oldest") {
        sortedTasks.sort((a, b) => Number(a.id) - Number(b.id));
    }

    else if (currentSort === "az") {
        sortedTasks.sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    }

    else if (currentSort === "za") {
        sortedTasks.sort((a, b) =>
            b.title.localeCompare(a.title)
        );
    }

    return sortedTasks;
}

// ==============================
// RENDER HOME TASKS
// ==============================

function renderHomeTasks() {
    const allTasks = getHomeTasks();

    updateFilterCounts(allTasks);

    const searchedTasks = allTasks.filter(task =>
        task.title.toLowerCase().includes(currentSearch)
    );

    const filteredTasks = filterTasks(searchedTasks);

    const visibleTasks = sortTasks(filteredTasks);

    // No Task Found
    if (visibleTasks.length === 0) {
        renderTodos([]);

        tasksToggleButton.hidden = true;
        showAllTasks = false;

        if (allTasks.length === 0) {
            showEmpty();
        } else if (currentSearch !== "") {
            todoList.textContent = "No matching tasks found.";
        } else if (currentFilter === "pending") {
            todoList.textContent = "No pending tasks.";
        } else if (currentFilter === "completed") {
            todoList.textContent = "No completed tasks yet.";
        } else {
            showEmpty();
        }

        return;
    }

    // কতগুলো Task দেখানো হবে
    const displayedTasks = showAllTasks
        ? visibleTasks
        : visibleTasks.slice(0, TASKS_LIMIT);

    // Task Render
    renderTodos(displayedTasks);

    // Toggle Button Control
    if (visibleTasks.length > TASKS_LIMIT) {
        tasksToggleButton.hidden = false;

        if (showAllTasks) {
            tasksToggleButton.textContent = "Show Less";
            tasksToggleButton.setAttribute("aria-expanded", "true");
        } else {
            tasksToggleButton.textContent = "Show All Tasks";
            tasksToggleButton.setAttribute("aria-expanded", "false");
        }

    } else {
        tasksToggleButton.hidden = true;
        showAllTasks = false;
    }
}

// ==============================
// ADD NEW HOME TASK
// ==============================

showAddFormButton.addEventListener("click", () => {
    todoForm.hidden = false;
    todoInput.focus();
});

cancelAddFormButton.addEventListener("click", () => {
    todoForm.hidden = true;
    todoInput.value = "";
    showMessage("");
});

todoForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = todoInput.value.trim();

    if (!title) {
        showMessage("Please enter a task name.");
        return;
    }

    const calendarTasks = getCalendarTasks();
    const today = getDateKey(new Date());

    if (!calendarTasks[today]) {
        calendarTasks[today] = [];
    }

    calendarTasks[today].push({
        id: Date.now(),
        title,
        completed: false
    });

    saveCalendarTasks(calendarTasks);

    // নতুন Task যোগ হলে আবার প্রথম ৫টি দেখাবে
    showAllTasks = false;

    todoInput.value = "";
    todoForm.hidden = true;

    showMessage("");
    renderHomeTasks();
});

// ==============================
// HOME TASK COMPLETE, DELETE AND EDIT
// ==============================

todoList.addEventListener("click", (event) => {
    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const calendarTasks = getCalendarTasks();
    const today = getDateKey(new Date());
    const todayTasks = calendarTasks[today] || [];

    const calendarTask = todayTasks.find(
        task => task.id === id
    );

    const apiTask = apiTodos.find(
        task => task.id === id
    );

    const task = calendarTask || apiTask;

    if (!task) return;

    // EDIT TASK
    if (action === "edit") {
        const item = button.closest(".todo-item");

        if (!item) return;

        const input = document.createElement("input");
        input.type = "text";
        input.className = "edit-task-input";
        input.value = task.title;
        input.maxLength = 150;

        const saveButton = document.createElement("button");
        saveButton.textContent = "Save";
        saveButton.dataset.action = "save-edit";
        saveButton.dataset.id = id;

        const cancelButton = document.createElement("button");
        cancelButton.textContent = "Cancel";
        cancelButton.dataset.action = "cancel-edit";
        cancelButton.dataset.id = id;

        item.innerHTML = "";
        item.append(input, saveButton, cancelButton);

        input.focus();
        input.select();

        return;
    }

    // SAVE EDIT
    if (action === "save-edit") {
        const item = button.closest(".todo-item");
        const input = item.querySelector(".edit-task-input");

        const newTitle = input.value.trim();

        if (!newTitle) {
            message.textContent = "Task name cannot be empty.";
            input.focus();
            return;
        }

        task.title = newTitle;

        if (calendarTask) {
            saveCalendarTasks(calendarTasks);
        }

        renderHomeTasks();
        return;
    }

    // CANCEL EDIT
    if (action === "cancel-edit") {
        renderHomeTasks();
        return;
    }

    // COMPLETE TASK
    if (action === "complete") {
        task.completed = !task.completed;

        if (calendarTask) {
            saveCalendarTasks(calendarTasks);
        }
    }

    // DELETE TASK
    if (action === "delete") {
        if (calendarTask) {
            calendarTasks[today] = todayTasks.filter(
                item => item.id !== id
            );

            saveCalendarTasks(calendarTasks);

        } else {
            apiTodos = apiTodos.filter(
                item => item.id !== id
            );
        }
    }

    renderHomeTasks();
});

// ==============================
// CALENDAR TASK STORAGE
// ==============================

function getCalendarTasks() {
    return JSON.parse(
        localStorage.getItem("calendarTasks")
    ) || {};
}

function saveCalendarTasks(tasks) {
    localStorage.setItem(
        "calendarTasks",
        JSON.stringify(tasks)
    );
}

// ==============================
// CALENDAR RENDERING
// ==============================

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    calendarMonth.textContent = currentDate.toLocaleDateString(
        "en-US",
        {
            month: "long",
            year: "numeric"
        }
    );

    calendarGrid.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(
        year,
        month + 1,
        0
    ).getDate();

    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement("div");
        calendarGrid.appendChild(emptyCell);
    }

    for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month, day);
        const dateKey = getDateKey(date);

        const dayButton = document.createElement("button");

        dayButton.className = "calendar-day";
        dayButton.textContent = day;

        if (dateKey === getDateKey(new Date())) {
            dayButton.classList.add("today");
        }

        if (dateKey === selectedDate) {
            dayButton.classList.add("selected");
        }

        dayButton.addEventListener("click", () => {
            selectedDate = dateKey;
            calendarTaskMessage.textContent = "";

            renderCalendar();
            renderCalendarTasks();
        });

        calendarGrid.appendChild(dayButton);
    }

    selectedDateText.textContent = new Date(
        selectedDate + "T00:00:00"
    ).toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        }
    );
}

// ==============================
// CALENDAR MONTH NAVIGATION
// ==============================

previousMonthButton.addEventListener("click", () => {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() - 1);

    renderCalendar();
});

nextMonthButton.addEventListener("click", () => {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() + 1);

    renderCalendar();
});

// ==============================
// ADD CALENDAR TASK
// ==============================

calendarTaskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = calendarTaskInput.value.trim();

    if (!title) {
        calendarTaskMessage.textContent =
            "Please enter a task name.";
        return;
    }

    const tasks = getCalendarTasks();

    if (!tasks[selectedDate]) {
        tasks[selectedDate] = [];
    }

    tasks[selectedDate].push({
        id: Date.now(),
        title,
        completed: false
    });

    saveCalendarTasks(tasks);

    calendarTaskInput.value = "";

    calendarTaskMessage.textContent =
        "Task added successfully!";

    renderCalendarTasks();

    if (selectedDate === getDateKey(new Date())) {
        showAllTasks = false;
        renderHomeTasks();
    }
});

// ==============================
// RENDER CALENDAR TASKS
// ==============================

function renderCalendarTasks() {
    calendarTaskList.innerHTML = "";

    const tasks = getCalendarTasks();
    const selectedTasks = tasks[selectedDate] || [];

    if (selectedTasks.length === 0) {
        calendarTaskList.textContent =
            "No tasks for this date.";
        return;
    }

    selectedTasks.forEach(task => {
        calendarTaskList.appendChild(createTaskCard(task));
    });
}

// ==============================
// CALENDAR TASK COMPLETE, DELETE AND EDIT
// ==============================

calendarTaskList.addEventListener("click", (event) => {
    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const tasks = getCalendarTasks();
    const selectedTasks = tasks[selectedDate] || [];

    const task = selectedTasks.find(
        item => item.id === id
    );

    if (!task) return;

    // EDIT TASK
    if (action === "edit") {
        const item = button.closest(".todo-item");

        const input = document.createElement("input");
        input.type = "text";
        input.className = "edit-task-input";
        input.value = task.title;
        input.maxLength = 150;

        const saveButton = document.createElement("button");
        saveButton.textContent = "Save";
        saveButton.dataset.action = "save-edit";
        saveButton.dataset.id = id;

        const cancelButton = document.createElement("button");
        cancelButton.textContent = "Cancel";
        cancelButton.dataset.action = "cancel-edit";
        cancelButton.dataset.id = id;

        item.innerHTML = "";
        item.append(input, saveButton, cancelButton);

        input.focus();
        input.select();

        return;
    }

    // SAVE EDIT
    if (action === "save-edit") {
        const item = button.closest(".todo-item");
        const input = item.querySelector(".edit-task-input");

        const newTitle = input.value.trim();

        if (!newTitle) {
            calendarTaskMessage.textContent =
                "Task name cannot be empty.";
            input.focus();
            return;
        }

        task.title = newTitle;

        saveCalendarTasks(tasks);

        calendarTaskMessage.textContent =
            "Task updated successfully!";

        renderCalendarTasks();

        if (selectedDate === getDateKey(new Date())) {
            renderHomeTasks();
        }

        return;
    }

    // CANCEL EDIT
    if (action === "cancel-edit") {
        renderCalendarTasks();
        return;
    }

    // COMPLETE TASK
    if (action === "complete") {
        task.completed = !task.completed;
    }

    // DELETE TASK
    if (action === "delete") {
        tasks[selectedDate] = selectedTasks.filter(
            item => item.id !== id
        );
    }

    saveCalendarTasks(tasks);

    renderCalendarTasks();

    if (selectedDate === getDateKey(new Date())) {
        renderHomeTasks();
    }
});

// ==============================
// PROFILE AVATAR AND DASHBOARD
// ==============================

function updateDashboardTitle(name) {
    if (dashboardTitle) {
        dashboardTitle.textContent = name
            ? `${name}'s Daily Overview`
            : "Your Daily Overview";
    }

    if (profileDisplayName) {
        profileDisplayName.textContent = name || "My Profile";
    }
}

// ==============================
// PROFILE PHOTO DISPLAY
// ==============================

function showPhoto(src) {
    // হেডারের Profile বাটনের ছবি
    if (headerAvatarImg && headerAvatarIcon) {
        if (src) {
            headerAvatarImg.src = src;
            headerAvatarImg.hidden = false;
            headerAvatarIcon.setAttribute("hidden", "");
        } else {
            headerAvatarImg.removeAttribute("src");
            headerAvatarImg.hidden = true;
            headerAvatarIcon.removeAttribute("hidden");
        }
    }

    // প্রোফাইল পেজের ছবি
    if (!avatarImg || !avatarInitial) return;

    if (src) {
        avatarImg.src = src;
        avatarImg.hidden = false;
        avatarInitial.hidden = true;
    } else {
        avatarImg.removeAttribute("src");
        avatarImg.hidden = true;
        avatarInitial.hidden = false;
    }
}

// ==============================
// PROFILE PHOTO CAMERA DROPDOWN
// ==============================

function closePhotoDropdown() {
    if (photoDropdown) {
        photoDropdown.hidden = true;
    }

    if (photoMenuButton) {
        photoMenuButton.setAttribute("aria-expanded", "false");
    }
}

if (photoMenuButton && photoDropdown) {
    photoMenuButton.addEventListener("click", (event) => {
        event.stopPropagation();

        const isOpen = !photoDropdown.hidden;
        photoDropdown.hidden = isOpen;

        photoMenuButton.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );
    });

    photoDropdown.addEventListener("click", (event) => {
        event.stopPropagation();
    });

    document.addEventListener("click", closePhotoDropdown);

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closePhotoDropdown();
        }
    });
}

// ==============================
// PROFILE PHOTO PREVIEW
// ==============================

function closePhotoPreview() {
    if (photoPreviewModal) {
        photoPreviewModal.hidden = true;
    }

    if (photoPreviewImage) {
        photoPreviewImage.removeAttribute("src");
    }
}

// SEE PHOTO BUTTON

if (seePhotoButton) {
    seePhotoButton.addEventListener("click", () => {
        closePhotoDropdown();

        const savedPhoto = localStorage.getItem("profilePhoto");

        if (!savedPhoto) {
            profileMessage.textContent =
                "No profile photo available.";
            return;
        }

        if (photoPreviewImage && photoPreviewModal) {
            photoPreviewImage.src = savedPhoto;
            photoPreviewModal.hidden = false;
        }
    });
}

// CLOSE BUTTON

if (closePhotoPreviewButton) {
    closePhotoPreviewButton.addEventListener(
        "click",
        closePhotoPreview
    );
}

// CLOSE WHEN CLICKING OUTSIDE THE IMAGE

if (photoPreviewModal) {
    photoPreviewModal.addEventListener("click", (event) => {
        if (event.target === photoPreviewModal) {
            closePhotoPreview();
        }
    });
}

// CLOSE WITH ESCAPE KEY

document.addEventListener("keydown", (event) => {
    if (
        event.key === "Escape" &&
        photoPreviewModal &&
        !photoPreviewModal.hidden
    ) {
        closePhotoPreview();
    }
});

// ==============================
// CHANGE PROFILE PHOTO
// ==============================

if (changePhotoButton && photoInput) {
    changePhotoButton.addEventListener("click", () => {
        closePhotoDropdown();
        photoInput.click();
    });
}

// ==============================
// PROFILE PHOTO UPLOAD
// ==============================

if (photoInput) {
    photoInput.addEventListener("change", () => {
        const file = photoInput.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            profileMessage.textContent =
                "Please select a valid image.";
            photoInput.value = "";
            return;
        }

        const img = new Image();
        const objectURL = URL.createObjectURL(file);

        img.onload = () => {
            const size = 256;

            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;

            const context = canvas.getContext("2d");

            const cropSize = Math.min(img.width, img.height);

            const cropX = (img.width - cropSize) / 2;
            const cropY = (img.height - cropSize) / 2;

            context.drawImage(
                img,
                cropX,
                cropY,
                cropSize,
                cropSize,
                0,
                0,
                size,
                size
            );

            const imageData = canvas.toDataURL(
                "image/jpeg",
                0.85
            );

            try {
                localStorage.setItem("profilePhoto", imageData);

                showPhoto(imageData);

                profileMessage.textContent =
                    "Profile photo updated successfully!";

            } catch (error) {
                profileMessage.textContent =
                    "Unable to save photo. Please choose a smaller image.";
            }

            URL.revokeObjectURL(objectURL);
            photoInput.value = "";
        };

        img.onerror = () => {
            profileMessage.textContent =
                "Unable to load this image. Please try another photo.";

            URL.revokeObjectURL(objectURL);
            photoInput.value = "";
        };

        img.src = objectURL;
    });
}

// ==============================
// REMOVE PROFILE PHOTO
// ==============================

if (removePhotoButton) {
    removePhotoButton.addEventListener("click", () => {
        closePhotoDropdown();
        closePhotoPreview();

        localStorage.removeItem("profilePhoto");

        showPhoto(null);

        profileMessage.textContent =
            "Profile photo removed successfully!";
    });
}

// ==============================
// LOAD PROFILE
// ==============================

function loadProfile() {
    const profile = JSON.parse(
        localStorage.getItem("todoProfile")
    ) || {};

    profileName.value = profile.name || "";
    profileEmail.value = profile.email || "";

    updateDashboardTitle(profile.name);

    const savedPhoto = localStorage.getItem("profilePhoto");

    showPhoto(savedPhoto);
}

// ==============================
// SAVE PROFILE
// ==============================

saveProfileButton.addEventListener("click", () => {
    const name = profileName.value.trim();
    const email = profileEmail.value.trim();

    if (!name) {
        profileMessage.textContent =
            "Please enter your name.";
        return;
    }

    localStorage.setItem(
        "todoProfile",
        JSON.stringify({
            name,
            email
        })
    );

    updateDashboardTitle(name);

    profileMessage.textContent =
        "Profile saved successfully!";
});

// ==============================
// START APP
// ==============================

loadTodos();
renderCalendar();
renderCalendarTasks();
loadProfile();
