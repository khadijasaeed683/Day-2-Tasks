/* =========================================================
   Flowboard — script.js
   Implements: DOM traversal, event delegation, bubbling,
   capturing, dynamic element creation, MutationObserver.
   ========================================================= */

/* ---------- State ---------- */
// In-memory task store. Each task: { id, title, desc, priority, status }
let tasks = [];
let idCounter = 1;

/* ---------- DOM Traversal: cache key elements ---------- */
// querySelectorAll + closest() are traversal tools used throughout.
const board = document.getElementById('board');
const columns = [...board.querySelectorAll('.column')]; // traverse board's children
const modalOverlay = document.getElementById('modalOverlay');
const taskForm = document.getElementById('taskForm');
const addTaskBtn = document.getElementById('addTaskBtn');
const cancelTaskBtn = document.getElementById('cancelTaskBtn');
const liveRegion = document.getElementById('liveRegion');

const STATUSES = ['todo', 'inprogress', 'done'];

/* ---------- Seed data ---------- */
function seedTasks() {
  tasks = [
    { id: idCounter++, title: 'Wireframe scholarship search flow', desc: 'Sketch the discovery + filter screens.', priority: 'high', status: 'todo' },
    { id: idCounter++, title: 'Set up OpenMP benchmark script', desc: 'Automate 1/2/4 thread runs.', priority: 'medium', status: 'inprogress' },
    { id: idCounter++, title: 'Publish portfolio dark mode', desc: 'Ship toggle + persist preference.', priority: 'low', status: 'done' },
  ];
}

/* =========================================================
   RENDERING
   Demonstrates DYNAMIC ELEMENT CREATION: cards are built
   entirely with document.createElement, not innerHTML, so
   user-entered text can never be interpreted as markup.
   ========================================================= */
function createTaskCardElement(task) {
  const card = document.createElement('article');
  card.className = 'task-card';
  card.draggable = true;
  card.tabIndex = 0;
  card.dataset.id = task.id;       // data-id used for DOM traversal lookups later
  card.dataset.status = task.status;
  card.setAttribute('aria-label', `${task.title}, priority ${task.priority}`);

  const top = document.createElement('div');
  top.className = 'task-card-top';

  const title = document.createElement('h3');
  title.className = 'task-title';
  title.textContent = task.title;

  const delBtn = document.createElement('button');
  delBtn.className = 'delete-btn';
  delBtn.type = 'button';
  delBtn.title = 'Delete task';
  delBtn.dataset.action = 'delete'; // used by the delegated click handler
  delBtn.textContent = '✕';

  top.append(title, delBtn);

  const desc = document.createElement('p');
  desc.className = 'task-desc';
  if (task.desc) desc.textContent = task.desc;

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  const tag = document.createElement('span');
  tag.className = `priority-tag priority-${task.priority}`;
  tag.textContent = task.priority;

  meta.append(tag);
  card.append(top);
  if (task.desc) card.append(desc);
  card.append(meta);

  return card;
}

function renderColumn(status) {
  const list = document.getElementById(`list-${status}`);
  const count = document.getElementById(`count-${status}`);
  const columnTasks = tasks.filter(t => t.status === status);

  list.innerHTML = ''; // clear before re-render

  if (columnTasks.length === 0) {
    const hint = document.createElement('div');
    hint.className = 'empty-hint';
    hint.textContent = 'Drop tasks here';
    list.append(hint);
  } else {
    columnTasks.forEach(t => list.append(createTaskCardElement(t)));
  }

  count.textContent = columnTasks.length;
}

function renderBoard() {
  STATUSES.forEach(renderColumn);
}

/* =========================================================
   MUTATIONOBSERVER
   Watches each task-list for newly inserted .task-card nodes
   and gives them a brief "just-added" pop-in animation. This
   decouples the animation from *how* a card was inserted
   (manual add, drag-drop move, future API sync, etc.).
   ========================================================= */
function observeListMutations() {
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1 && node.classList.contains('task-card')) {
          node.classList.add('just-added');
          // Clean up the class after the animation finishes
          node.addEventListener('animationend', () => {
            node.classList.remove('just-added');
          }, { once: true });
        }
      });
    });
  });

  document.querySelectorAll('.task-list').forEach(list => {
    observer.observe(list, { childList: true });
  });
}

/* =========================================================
   EVENT DELEGATION
   A single click listener on the board handles delete clicks
   for every card, present or future, instead of attaching a
   listener per card.
   ========================================================= */
board.addEventListener('click', e => {
  // DOM TRAVERSAL: walk up from the click target to find the
  // nearest delete button, if any (closest() climbs ancestors).
  const deleteBtn = e.target.closest('[data-action="delete"]');
  if (!deleteBtn) return;

  const card = deleteBtn.closest('.task-card'); // traverse up to the card
  const id = Number(card.dataset.id);

  tasks = tasks.filter(t => t.id !== id);
  renderBoard();
  announce('Task deleted');
});

/* =========================================================
   EVENT BUBBLING demo
   Both the task-list (child-ish container) and the column
   (ancestor) listen for 'dragenter' in the bubbling phase.
   The column-level listener relies on the event bubbling up
   from whichever child element the user is hovering over.
   ========================================================= */
columns.forEach(column => {
  column.addEventListener('dragenter', () => {
    column.classList.add('drag-over-ancestor'); // purely illustrative hook
  }); // bubbling phase (default), fires after any inner handlers
});

/* =========================================================
   EVENT CAPTURING demo
   The board listens for 'dragstart' in the CAPTURING phase
   (third argument `true`), so it sees the event before it
   reaches the actual .task-card target. Used here to log/track
   which card began dragging at the earliest possible point.
   ========================================================= */
let draggedId = null;

board.addEventListener('dragstart', e => {
  const card = e.target.closest('.task-card');
  if (!card) return;
  draggedId = Number(card.dataset.id);
  card.classList.add('dragging');
  e.dataTransfer.setData('text/plain', String(draggedId));
  e.dataTransfer.effectAllowed = 'move';
}, true); // <-- capturing phase

board.addEventListener('dragend', e => {
  const card = e.target.closest('.task-card');
  if (card) card.classList.remove('dragging');
  draggedId = null;
}); // bubbling phase cleanup

/* =========================================================
   DRAG & DROP over task-list columns
   ========================================================= */
document.querySelectorAll('.task-list').forEach(list => {
  list.addEventListener('dragover', e => {
    e.preventDefault(); // required to allow dropping
    list.classList.add('drag-over');
  });

  list.addEventListener('dragleave', () => {
    list.classList.remove('drag-over');
  });

  list.addEventListener('drop', e => {
    e.preventDefault();
    list.classList.remove('drag-over');

    const id = Number(e.dataTransfer.getData('text/plain'));
    const newStatus = list.dataset.status;
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    task.status = newStatus;
    renderBoard();
    announce(`Task moved to ${labelForStatus(newStatus)}`);
  });
});

function labelForStatus(status) {
  return { todo: 'To Do', inprogress: 'In Progress', done: 'Done' }[status] || status;
}

/* =========================================================
   MODAL: add task
   ========================================================= */
function openModal() {
  modalOverlay.classList.add('open');
  document.getElementById('taskTitle').focus();
}
function closeModal() {
  modalOverlay.classList.remove('open');
  taskForm.reset();
}

addTaskBtn.addEventListener('click', openModal);
cancelTaskBtn.addEventListener('click', closeModal);

// Close modal when clicking the dimmed overlay itself (not its children)
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

taskForm.addEventListener('submit', e => {
  e.preventDefault();

  const title = document.getElementById('taskTitle').value.trim();
  const desc = document.getElementById('taskDesc').value.trim();
  const priority = document.getElementById('taskPriority').value;

  if (!title) return;

  tasks.push({ id: idCounter++, title, desc, priority, status: 'todo' });
  renderBoard();
  announce(`Task "${title}" added to To Do`);
  closeModal();
});

/* ---------- Accessibility helper ---------- */
function announce(message) {
  liveRegion.textContent = message;
}

/* ---------- Init ---------- */
seedTasks();
renderBoard();
observeListMutations();
