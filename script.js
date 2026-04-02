let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// Theme
const toggleBtn = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}
toggleBtn.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
};

// Notifications
if ("Notification" in window) {
  Notification.requestPermission();
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  let filtered = tasks.filter(task => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  if (filtered.length === 0) {
    list.innerHTML = "<p style='text-align:center;'>No tasks yet 🚀</p>";
  }

  filtered.forEach((task, index) => {
    const li = document.createElement("li");
    li.setAttribute("draggable", true);
    li.dataset.index = index;

    li.innerHTML = `
      <div class="task-left">
        <input type="checkbox" ${task.completed ? "checked" : ""} 
          onchange="toggleTask(${index})">

        <div>
          <span class="task-text ${task.completed ? 'completed' : ''}">
            ${task.text}
          </span>
          <div class="due-date">${task.dueDate || ""}</div>
        </div>
      </div>

      <button class="delete-btn" onclick="deleteTask(${index})">✖</button>
    `;

    li.addEventListener("dragstart", () => li.classList.add("dragging"));
    li.addEventListener("dragend", () => li.classList.remove("dragging"));

    list.appendChild(li);
  });

  addDragAndDrop();
  updateFooter();
}

function addTask() {
  const text = document.getElementById("taskInput").value.trim();
  const dueDate = document.getElementById("dueDate").value;

  if (!text) return;

  tasks.push({ text, completed: false, dueDate });

  document.getElementById("taskInput").value = "";
  document.getElementById("dueDate").value = "";

  saveTasks();
  renderTasks();
}

function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  saveTasks();
  renderTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

function filterTasks(filter) {
  currentFilter = filter;
  renderTasks();
}

function updateFooter() {
  const completed = tasks.filter(t => t.completed).length;
  document.querySelector(".footer").innerText =
    `${completed} of ${tasks.length} tasks completed`;
}

// Drag & Drop
function addDragAndDrop() {
  const list = document.getElementById("taskList");

  list.addEventListener("dragover", e => {
    e.preventDefault();
    const dragging = document.querySelector(".dragging");
    const afterElement = getDragAfterElement(list, e.clientY);

    if (!afterElement) list.appendChild(dragging);
    else list.insertBefore(dragging, afterElement);
  });

  list.addEventListener("drop", () => {
    const newTasks = [];
    document.querySelectorAll("#taskList li").forEach(li => {
      newTasks.push(tasks[li.dataset.index]);
    });

    tasks = newTasks;
    saveTasks();
    renderTasks();
  });
}

function getDragAfterElement(container, y) {
  const elements = [...container.querySelectorAll("li:not(.dragging)")];

  return elements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Notifications checker
function checkDeadlines() {
  const today = new Date().toISOString().split("T")[0];

  tasks.forEach(task => {
    if (task.dueDate === today && !task.completed) {
      new Notification("⏰ Task Due Today!", {
        body: task.text
      });
    }
  });
}

setInterval(checkDeadlines, 10000);

// Enter key
document.getElementById("taskInput").addEventListener("keypress", e => {
  if (e.key === "Enter") addTask();
});

// Initial render
renderTasks();