const todoList = document.getElementById("todo-list");
const loading = document.getElementById("loading");
const message = document.getElementById("message");

// Daily Progress Elements
const progressCircle = document.getElementById("progress-circle");
const progressPercentage = document.getElementById("progress-percentage");
const progressFill = document.getElementById("progress-fill");
const progressSummary = document.getElementById("progress-summary");
const progressCount = document.getElementById("progress-count");
const tasksRemaining = document.getElementById("tasks-remaining");

// ==============================
// CARD ICONS AND COLORS
// ==============================

const COLOR_COUNT = 3;

const TASK_ICONS = [
    '<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>',
    '<rect x="2" y="3" width="20" height="14" rx="2"></rect><path d="M8 21h8M12 17v4"></path>',
    '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"></path><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"></path>',
    '<circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="4"></circle>',
    '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>'
];

const EDIT_ICON = '<path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path>';
const DELETE_ICON = '<path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path>';
const CHECK_ICON = '<path d="M20 6 9 17l-5-5"></path>';

function createSvg(inner, size, strokeWidth) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

function createIconButton(action, id, label, icon) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "task-icon-btn";
    button.dataset.action = action;
    button.dataset.id = id;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.innerHTML = createSvg(icon, 18, 2);

    return button;
}

// ==============================
// TASK CARD (used by Home and Calendar)
// ==============================

export function createTaskCard(todo) {
    const key = Math.abs(Number(todo.id)) || 0;

    const item = document.createElement("div");
    item.className =
        `todo-item task-card task-color-${key % COLOR_COUNT}`;

    if (todo.completed) {
        item.classList.add("is-done");
    }

    // Left Icon
    const iconBox = document.createElement("div");
    iconBox.className = "task-icon";
    iconBox.innerHTML = createSvg(
        TASK_ICONS[key % TASK_ICONS.length],
        24,
        2
    );

    // Main Row: Title + Status
    const mainRow = document.createElement("div");
    mainRow.className = "todo-main-row";

    const title = document.createElement("span");
    title.textContent = todo.title;
    title.className = "todo-title";

    if (todo.completed) {
        title.classList.add("completed");
    }

    const status = document.createElement("p");
    status.className = "task-status";
    status.textContent = todo.completed ? "Completed" : "Pending";

    mainRow.append(title, status);

    // Action Buttons
    const actions = document.createElement("div");
    actions.className = "todo-actions";

    const editButton = createIconButton(
        "edit",
        todo.id,
        "Edit task",
        EDIT_ICON
    );

    const deleteButton = createIconButton(
        "delete",
        todo.id,
        "Delete task",
        DELETE_ICON
    );

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.className = "task-check";
    completeButton.dataset.action = "complete";
    completeButton.dataset.id = todo.id;
    completeButton.setAttribute(
        "aria-label",
        todo.completed ? "Mark as pending" : "Mark as complete"
    );
    completeButton.title =
        todo.completed ? "Mark as pending" : "Mark as complete";
    completeButton.innerHTML = createSvg(CHECK_ICON, 24, 3);

    actions.append(editButton, deleteButton, completeButton);

    item.append(iconBox, mainRow, actions);

    return item;
}

// ==============================
// RENDER HOME TASKS
// ==============================

export function renderTodos(todos) {
    todoList.innerHTML = "";
    message.textContent = "";

    updateProgress(todos);

    if (todos.length === 0) {
        showEmpty();
        return;
    }

    todos.forEach(todo => {
        todoList.appendChild(createTaskCard(todo));
    });
}

// ==============================
// DAILY PROGRESS
// ==============================

function updateProgress(todos) {
    const totalTasks = todos.length;

    const completedTasks = todos.filter(
        todo => todo.completed
    ).length;

    const remainingTasks = totalTasks - completedTasks;

    const percentage = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    // Logo Matching Mint Green + Soft Black
    progressCircle.style.background = `conic-gradient(
            #E6FFF3 0% ${percentage}%,
        #0B3A36 ${percentage}% 100%
    )`;

    progressCircle.setAttribute("aria-valuenow", String(percentage));

    progressPercentage.textContent = `${percentage}%`;
    progressFill.style.width = `${percentage}%`;
    progressSummary.textContent = `${percentage}% Complete`;

    progressCount.textContent = `${completedTasks} of ${totalTasks}`;
    tasksRemaining.textContent = `${remainingTasks} remaining today`;
}

// ==============================
// LOADING
// ==============================

export function showLoading() {
    loading.style.display = "block";
}

export function hideLoading() {
    loading.style.display = "none";
}

// ==============================
// MESSAGE
// ==============================

export function showMessage(text) {
    message.textContent = text;
}

// ==============================
// ERROR
// ==============================

export function showError(text) {
    todoList.textContent = text;
}

// ==============================
// EMPTY STATE
// ==============================

export function showEmpty() {
    todoList.textContent = "No tasks found.";
}
