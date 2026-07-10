// Load tasks from localStorage or start empty
let tasks = JSON.parse(localStorage.getItem('taskflow_tasks') || '[]');
let currentPriority = 'high';
let currentFilter = 'all';

// Show today's date
document.getElementById('current-date').textContent =
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

// Add task on Enter key
document.getElementById('task-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') addTask();
});

// Set priority selection
function setPriority(p, el) {
  currentPriority = p;
  document.querySelectorAll('.priority-btn').forEach(function(b) {
    b.className = 'priority-btn';
  });
  el.className = 'priority-btn active-' + p;
}

// Set filter tab
function setFilter(f, el) {
  currentFilter = f;
  document.querySelectorAll('.filter-tab').forEach(function(b) {
    b.classList.remove('active');
  });
  el.classList.add('active');
  render();
}

// Add a new task
function addTask() {
  var input = document.getElementById('task-input');
  var text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  tasks.unshift({
    id: Date.now(),
    text: text,
    done: false,
    priority: currentPriority,
    time: new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  });

  input.value = '';
  save();
  render();
}

// Toggle task complete/incomplete
function toggleTask(id) {
  var task = tasks.find(function(t) { return t.id === id; });
  if (task) task.done = !task.done;
  save();
  render();
}

// Delete a task
function deleteTask(id) {
  tasks = tasks.filter(function(t) { return t.id !== id; });
  save();
  render();
}

// Clear all completed tasks
function clearDone() {
  tasks = tasks.filter(function(t) { return !t.done; });
  save();
  render();
}

// Save to localStorage
function save() {
  localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
}

// Escape HTML to prevent XSS
function escHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Render the task list and update stats
function render() {
  var list = document.getElementById('task-list');

  // Apply filter
  var filtered = tasks;
  if (currentFilter === 'active')   filtered = tasks.filter(function(t) { return !t.done; });
  if (currentFilter === 'done')     filtered = tasks.filter(function(t) { return t.done; });
  if (currentFilter === 'high')     filtered = tasks.filter(function(t) { return t.priority === 'high'; });

  // Render tasks or empty state
  if (filtered.length === 0) {
    list.innerHTML =
      '<div class="empty-state">' +
        '<div class="empty-icon">📋</div>' +
        '<p>No tasks here yet.<br>Add something to get started!</p>' +
      '</div>';
  } else {
    list.innerHTML = filtered.map(function(t) {
      var priorityLabel = t.priority === 'high' ? 'High' : t.priority === 'med' ? 'Medium' : 'Low';
      return (
        '<div class="task-item ' + (t.done ? 'done' : '') + '">' +
          '<button class="check-btn ' + (t.done ? 'checked' : '') + '" onclick="toggleTask(' + t.id + ')"></button>' +
          '<div class="task-content">' +
            '<div class="task-text">' + escHtml(t.text) + '</div>' +
            '<div class="task-meta">' +
              '<span class="priority-badge ' + t.priority + '">' + priorityLabel + '</span>' +
              '<span class="task-time">' + t.time + '</span>' +
            '</div>' +
          '</div>' +
          '<button class="del-btn" onclick="deleteTask(' + t.id + ')" title="Delete">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<polyline points="3 6 5 6 21 6"/>' +
              '<path d="M19 6l-1 14H6L5 6"/>' +
              '<path d="M10 11v6"/>' +
              '<path d="M14 11v6"/>' +
              '<path d="M9 6V4h6v2"/>' +
            '</svg>' +
          '</button>' +
        '</div>'
      );
    }).join('');
  }

  // Update stats
  var total   = tasks.length;
  var done    = tasks.filter(function(t) { return t.done; }).length;
  var pending = total - done;
  var pct     = total > 0 ? Math.round((done / total) * 100) : 0;

  document.getElementById('stat-total').textContent   = total;
  document.getElementById('stat-done').textContent    = done;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-pct').textContent  = pct + '%';
}

// Initial render on page load
render();