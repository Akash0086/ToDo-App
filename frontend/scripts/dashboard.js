import apiFetch from './api.js';
import { API_BASE_URL } from "../services/config.js";

// Ensure authenticated
const token = localStorage.getItem("accessToken");
if (!token) {
  window.location.href = "../pages/login.html";
}

let currentPage = 1;
let limit = 8;
let currentFilters = {};
let allLoadedTasks = [];

// Initialize user profile in UI
document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "User";
  const userInitial = username.charAt(0).toUpperCase();

  const userInitialEl = document.getElementById("userInitial");
  if (userInitialEl) userInitialEl.textContent = userInitial;

  const sidebarAvatar = document.getElementById("sidebarAvatar");
  if (sidebarAvatar) sidebarAvatar.textContent = userInitial;

  const sidebarUsername = document.getElementById("sidebarUsername");
  if (sidebarUsername) sidebarUsername.textContent = username;

  loadTask();
  setupModal();
});

function updateMetrics(tasks, totalCount) {
  const totalEl = document.getElementById("statTotalTasks");
  const completedEl = document.getElementById("statCompletedTasks");
  const pendingEl = document.getElementById("statPendingTasks");
  const rateEl = document.getElementById("statRate");

  if (!tasks) return;

  const completed = tasks.filter(t => t.status === "completed").length;
  const pending = tasks.filter(t => t.status === "pending").length;
  const displayTotal = totalCount !== undefined ? totalCount : tasks.length;

  if (totalEl) totalEl.textContent = displayTotal;
  if (completedEl) completedEl.textContent = completed;
  if (pendingEl) pendingEl.textContent = pending;

  if (rateEl && tasks.length > 0) {
    const rate = Math.round((completed / tasks.length) * 100);
    rateEl.textContent = `${rate}%`;
  }
}

function renderTasks(tasks) {
  const tbody = document.getElementById("todo-table");
  tbody.innerHTML = "";

  if (!tasks || tasks.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 48px; color: #94a3b8;">
          <div style="font-size: 32px; margin-bottom: 8px;">📋</div>
          <div style="font-weight: 600; font-size: 15px; color: #0f172a;">No tasks found</div>
          <p style="font-size: 13px; margin-top: 4px;">Click "+ Add Task" to create your first task.</p>
        </td>
      </tr>
    `;
    return;
  }

  tasks.forEach(task => {
    const row = document.createElement("tr");
    row.dataset.id = task.id;

    row.innerHTML = `
        <td style="font-family: monospace; font-size: 12.5px; color: #64748b;">#${task.id}</td>
        <td><strong>${task.task}</strong></td>
        <td>
          <span class="category-tag">${task.category || 'General'}</span>
        </td>
        <td>
          <span class="status ${task.status}">
            ${task.status}
          </span>
        </td>
        <td>
          <div class="action-btn-group">
            <button class="edit-btn">Edit</button>
            <button class="delete-btn">Delete</button>
          </div>
        </td>
    `;
    tbody.appendChild(row);
  });
}

//------------------------PAGINATION-BUTTON-------------------------------

function renderPagination(totalPages) {
  const container = document.getElementById("pagination");
  container.innerHTML = "";

  if (!totalPages || totalPages <= 1) return;

  const prevBtn = document.createElement("button");
  prevBtn.innerHTML = "&larr; Prev";
  prevBtn.disabled = currentPage === 1;
  prevBtn.onclick = () => {
    currentPage--;
    loadTask(currentFilters);
  };
  container.appendChild(prevBtn);

  const pageInfo = document.createElement("span");
  pageInfo.textContent = ` Page ${currentPage} of ${totalPages} `;
  container.appendChild(pageInfo);

  const nextBtn = document.createElement("button");
  nextBtn.innerHTML = "Next &rarr;";
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.onclick = () => {
    currentPage++;
    loadTask(currentFilters);
  };
  container.appendChild(nextBtn);
}

//-------------------------------------------------------------------
async function loadTask(filters = {}) {
  try {
    const query = new URLSearchParams(filters).toString();
    const data = await apiFetch(
      `${API_BASE_URL}/todo?page=${currentPage}&limit=${limit}${query ? `&${query}` : ""}`
    );

    const taskList = data.data || [];
    allLoadedTasks = taskList;
    renderTasks(taskList);

    const totalPages = data.pagination ? data.pagination.totalPages : 1;
    const totalCount = data.pagination ? data.pagination.total : taskList.length;

    renderPagination(totalPages);
    updateMetrics(taskList, totalCount);

  } catch (err) {
    console.error("Load task error:", err.message);
  }
}

//-------------------TABLE ACTIONS (DELETE & EDIT)--------------------------

const tbody = document.getElementById("todo-table");

tbody.addEventListener("click", async (e) => {
  const row = e.target.closest("tr");
  if (!row || !row.dataset.id) return;

  document.querySelectorAll("#todo-table tr").forEach(tr => {
    tr.classList.remove("active-row");
  });
  row.classList.add("active-row");

  // Delete handler
  if (e.target.classList.contains("delete-btn")) {
    const taskId = row.dataset.id;
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      await apiFetch(`${API_BASE_URL}/todo/${taskId}`, {
        method: "DELETE",
      });

      row.remove();
      loadTask(currentFilters);
    } catch (err) {
      console.error("Delete failed:", err.message);
      alert("Failed to delete task: " + err.message);
    }
  }

  // Edit handler
  if (e.target.classList.contains("edit-btn")) {
    const taskCell = row.children[1];
    const categoryCell = row.children[2];
    const statusCell = row.children[3];
    const btn = e.target;

    if (btn.textContent === 'Edit') {
      const currentTaskText = taskCell.querySelector("strong") ? taskCell.querySelector("strong").textContent : taskCell.textContent.trim();
      const currentCategory = categoryCell.textContent.trim();
      const oldStatus = statusCell.textContent.trim();

      taskCell.innerHTML = `<input type="text" value="${currentTaskText}" style="width: 100%;">`;
      categoryCell.innerHTML = `<input type="text" value="${currentCategory}" style="width: 100%;">`;

      statusCell.innerHTML = `
        <select>
          <option value="pending" ${oldStatus === "pending" ? "selected" : ""}>pending</option>
          <option value="completed" ${oldStatus === "completed" ? "selected" : ""}>completed</option>
        </select>
      `;

      btn.textContent = "Save";
      btn.style.backgroundColor = "#10b981";
      btn.style.color = "#ffffff";

    } else {
      const taskId = row.dataset.id;
      const taskInput = taskCell.querySelector("input");
      const categoryInput = categoryCell.querySelector("input");
      const statusSelect = statusCell.querySelector("select");

      const taskValue = taskInput ? taskInput.value.trim() : "";
      const categoryValue = categoryInput ? categoryInput.value.trim() : "General";
      const statusValue = statusSelect ? statusSelect.value : "pending";

      if (!taskValue) {
        alert("Task description cannot be empty");
        return;
      }

      try {
        await apiFetch(`${API_BASE_URL}/todo/${taskId}`, {
          method: "PUT",
          body: {
            task: taskValue,
            category: categoryValue,
            status: statusValue
          }
        });

        taskCell.innerHTML = `<strong>${taskValue}</strong>`;
        categoryCell.innerHTML = `<span class="category-tag">${categoryValue}</span>`;
        statusCell.innerHTML = `
          <span class="status ${statusValue}">
            ${statusValue}
          </span>
        `;

        btn.textContent = "Edit";
        btn.style.backgroundColor = "";
        btn.style.color = "";

        loadTask(currentFilters);
      } catch (err) {
        console.error("Update failed:", err.message);
        alert("Failed to update task: " + err.message);
      }
    }
  }
});

//---------------ADD TASK MODAL LOGIC------------------

function setupModal() {
  const modal = document.getElementById("addTaskModal");
  const openBtn = document.getElementById("openAddTaskModal");
  const closeBtn = document.getElementById("closeAddTaskModal");
  const cancelBtn = document.getElementById("cancelAddTaskBtn");
  const form = document.getElementById("modalTaskForm");

  if (!modal || !openBtn) return;

  function openModal() {
    modal.classList.add("open");
    const input = document.getElementById("modalTaskInput");
    if (input) {
      input.value = "";
      input.focus();
    }
  }

  function closeModal() {
    modal.classList.remove("open");
  }

  openBtn.addEventListener("click", openModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const taskInput = document.getElementById("modalTaskInput");
      const catSelect = document.getElementById("modalCategorySelect");
      const statusSelect = document.getElementById("modalStatusSelect");

      const task = taskInput.value.trim();
      const category = catSelect.value;
      const status = statusSelect ? statusSelect.value : "pending";

      if (!task) return;

      try {
        await apiFetch(`${API_BASE_URL}/todo`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: { task, category, status },
        });

        closeModal();
        loadTask(currentFilters);
      } catch (err) {
        console.error("Add task error:", err.message);
        alert("Could not create task: " + err.message);
      }
    });
  }
}

//-------------Filter logic---------------------

const filterBtn = document.getElementById("filterBtn");
if (filterBtn) {
  filterBtn.addEventListener("click", () => {
    const search = document.getElementById("searchInput").value.trim();
    const category = document.getElementById("categoryFilter").value;
    const status = document.getElementById("statusFilter").value;

    const filters = {};
    if (search) filters.search = search;
    if (category) filters.category = category;
    if (status) filters.status = status;

    currentPage = 1;
    currentFilters = filters;
    loadTask(currentFilters);
  });
}

// Enter key search in input
const searchInput = document.getElementById("searchInput");
if (searchInput) {
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      filterBtn.click();
    }
  });
}

//=================Profile dropdown=========================
const avatar = document.querySelector(".profile-avatar");
const dropdown = document.querySelector(".profile-dropdown");

if (avatar && dropdown) {
  avatar.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdown.classList.toggle("show");
  });

  document.addEventListener("click", () => {
    dropdown.classList.remove("show");
  });
}

//===================Logout==========================
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    window.location.href = "../pages/login.html";
  });
}
