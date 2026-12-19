
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const submitBtn = document.getElementById("submitBtn");
const emptyMessage = document.getElementById("emptyMessage");

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    if (!Array.isArray(tasks)) tasks = [];
} catch {
    tasks = [];
}

let editId = null;

// Save tasks in LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Add or update a task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (!taskName) return;

    if (editId !== null) {
        tasks = tasks.map(task =>
            task.id === editId
                ? { ...task, name: taskName }
                : task
        );

        editId = null;
        submitBtn.textContent = "Add Task";
    } else {
        const newTask = {
            id: Date.now(),
            name: taskName,
            completed: false
        };

        tasks.push(newTask);
    }

    taskInput.value = "";
    saveTasks();
    renderTasks();
});

// Display all tasks
function renderTasks() {
    taskList.replaceChildren();

    tasks.forEach(task => {
        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task as complete");

        checkbox.addEventListener("change", function() {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        const taskText = document.createElement("span");
        taskText.className = "task-text";
        taskText.textContent = task.name;

        if (task.completed) {
            taskText.classList.add("completed");
        }

        const actions = document.createElement("div");
        actions.className = "actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {
            taskInput.value = task.name;
            editId = task.id;
            submitBtn.textContent = "Update Task";
            taskInput.focus();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            tasks = tasks.filter(item => item.id !== task.id);

            if (editId === task.id) {
                editId = null;
                taskInput.value = "";
                submitBtn.textContent = "Add Task";
            }

            saveTasks();
            renderTasks();
        });

        actions.append(editButton, deleteButton);
        taskItem.append(checkbox, taskText, actions);
        taskList.appendChild(taskItem);
    });

    // Update task counts
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    document.getElementById("totalTasks").textContent = tasks.length;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    emptyMessage.style.display =
        tasks.length === 0 ? "block" : "none";
}

// Initial display
renderTasks();
