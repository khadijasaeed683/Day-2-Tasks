import StudentManager from './studentManager.js';

// --- DOM refs ---
const form = document.getElementById('studentForm');
const studentTableBody = document.getElementById('studentTableBody');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

const manager = new StudentManager();
let editingId = null; // null = adding, string = editing

// --- Render function ---
function renderStudents(studentsArray) {
  // ✅ Nullish Coalescing (??): if studentsArray is null/undefined, use all students
  const students = studentsArray ?? manager.getAllStudents();

  if (students.length === 0) {
    studentTableBody.innerHTML =
      `<tr><td colspan="6" style="text-align:center;">No students found</td></tr>`;
    return;
  }

  // ✅ Template literals + .map() to build HTML
  studentTableBody.innerHTML = students
    .map(
      (student) => `
        <tr>
          <td>${student.id}</td>
          <td>${student.name}</td>
          <td>${student.age}</td>
          <td>${student.grade}</td>
          <td>${student.email ?? 'N/A'}</td> <!-- ✅ Nullish Coalescing -->
          <td>
            <button class="edit-btn" data-id="${student.id}">Edit</button>
            <button class="delete-btn" data-id="${student.id}">Delete</button>
          </td>
        </tr>
      `
    )
    .join('');

  // Attach event listeners to the newly created buttons
  document.querySelectorAll('.edit-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      const student = manager.getAllStudents().find((s) => s.id === id);
      if (student) fillFormForEdit(student);
    });
  });

  document.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      if (confirm('Are you sure you want to delete this student?')) {
        manager.removeStudent(id);
        renderStudents();
        resetForm();
      }
    });
  });
}

// --- Fill form for editing ---
function fillFormForEdit(student) {
  editingId = student.id;
  document.getElementById('name').value = student.name;
  document.getElementById('age').value = student.age;
  document.getElementById('grade').value = student.grade;
  document.getElementById('email').value = student.email ?? ''; // ✅ Nullish Coalescing

  formTitle.textContent = 'Edit Student';
  submitBtn.textContent = 'Update Student';
  cancelEditBtn.style.display = 'inline-block';
}

// --- Reset form to "Add" mode ---
function resetForm() {
  form.reset();
  editingId = null;
  formTitle.textContent = 'Add New Student';
  submitBtn.textContent = 'Add Student';
  cancelEditBtn.style.display = 'none';
}


// --- Handle form submit (Add / Update) ---
form.addEventListener('submit', (e) => {
  e.preventDefault();

  // Destructuring to grab values from the DOM
  const name = document.getElementById('name').value.trim();
  const age = parseInt(document.getElementById('age').value);
  const grade = document.getElementById('grade').value.trim();
  const email = document.getElementById('email').value.trim();

  if (!name || !age || !grade) {
    alert('Name, Age, and Grade are required!');
    return;
  }

  if (editingId) {
    // UPDATE mode
    // ✅ Spread operator: we pass an object that merges with the existing student
    const updated = manager.updateStudent(editingId, {
      name,
      age,
      grade,
      email: email || undefined, // if empty, set to undefined
    });
    if (updated) {
      renderStudents();
      resetForm();
    }
  } else {
    // ADD mode
    manager.addStudent(name, age, grade, email || undefined);
    renderStudents();
    resetForm();
  }
});

// --- Cancel edit ---
cancelEditBtn.addEventListener('click', resetForm);

// --- Search ---
function performSearch() {
  const query = searchInput.value.trim();
  if (query === '') {
    renderStudents(); // show all
  } else {
    const results = manager.searchStudents(query);
    renderStudents(results);
  }
}

searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') performSearch();
});

clearSearchBtn.addEventListener('click', () => {
  searchInput.value = '';
  renderStudents();
  resetForm();
});

// --- Initial render ---
renderStudents();
resetForm();