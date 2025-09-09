function toggleHistory() {
  const sidebar = document.getElementById("sidebar");
  sidebar.classList.toggle("open");
}

// Add Task to main list and history
function addTask() {
  const input = document.getElementById("task-input");
  const taskText = input.value.trim();
  if (taskText === "") {
    alert("Please enter a task.");
    return;
  }
  const ul = document.getElementById("task-list-ul");
  const li = document.createElement("li");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  const span = document.createElement("span");
  span.textContent = taskText;
  span.className = "task-text";

  checkbox.addEventListener("change", () => {
    span.classList.toggle("completed");
  });

  li.appendChild(checkbox);
  li.appendChild(span);
  ul.appendChild(li);

  input.value = "";
  // Yaha localStorage/history ko touch nahi karna hai
}


// Save task history by date (localStorage)
function saveTaskToHistory(taskText) {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const taskObj = {
    text: taskText,
    date: new Date().toLocaleDateString(), // only date part
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
  tasks.push(taskObj);
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadHistory() {
  const historyContainer = document.getElementById("history-container");
  historyContainer.innerHTML = "";
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  if (tasks.length === 0) {
    historyContainer.innerHTML = "<p>No task history yet.</p>";
    return;
  }

  // Group tasks by date
  const grouped = {};
  tasks.forEach((task, index) => {
    if (!grouped[task.date]) grouped[task.date] = [];
    grouped[task.date].push({ ...task, index }); // Keep index for delete
  });

  Object.keys(grouped)
    .sort((a, b) => new Date(b) - new Date(a))
    .forEach((dateStr) => {
      const dateDiv = document.createElement("div");
      dateDiv.className = "history-date-heading";
      dateDiv.textContent = dateStr;
      historyContainer.appendChild(dateDiv);

      grouped[dateStr].forEach((task) => {
        const taskDiv = document.createElement("div");
        taskDiv.className = "history-item";
        taskDiv.innerHTML = `
        <span>${task.text}</span><small>${task.date}, ${task.time}</small>
        <button class="delete-btn" title="Delete Task">Delete</button>
      `;
        // Delete button event
        taskDiv.querySelector(".delete-btn").addEventListener("click", () => {
          deleteTask(task.index);
        });
        historyContainer.appendChild(taskDiv);
      });
    });
}

function deleteTask(taskIndex) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.splice(taskIndex, 1); // Remove task by index
  localStorage.setItem("tasks", JSON.stringify(tasks));
  loadHistory();
}

// Auto-load history on page load
window.addEventListener("DOMContentLoaded", () => {
  loadHistory();
});

document.getElementById("submit-all-btn").addEventListener("click", function() {
  const ul = document.getElementById("task-list-ul");
  const listItems = ul.querySelectorAll("li");
  const tasksToSubmit = [];

  listItems.forEach(li => {
    const checkbox = li.querySelector(".task-checkbox");
    const taskText = li.querySelector(".task-text").textContent;
    if (checkbox.checked) {
      tasksToSubmit.push(taskText);
    }
  });

  if (tasksToSubmit.length === 0) {
    alert("Please check at least one task to submit.");
    return;
  }

  // History me bulk push karo
  const existingTasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const nowDate = new Date().toLocaleDateString();
  const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  tasksToSubmit.forEach(taskText => {
    existingTasks.push({
      text: taskText,
      date: nowDate,
      time: nowTime
    });
  });
  localStorage.setItem("tasks", JSON.stringify(existingTasks));

  // Submit hue tasks ko main list se remove karna hai:
  listItems.forEach(li => {
    const checkbox = li.querySelector(".task-checkbox");
    if (checkbox.checked) {
      li.remove();
    }
  });

  loadHistory(); // Sidebar update karo
});