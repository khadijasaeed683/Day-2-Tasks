import { saveStudents, loadStudents } from './storage.js';

class StudentManager {
  constructor() {
    // Load from storage or start empty
    this.students = loadStudents() || [];
  }

  // Add a new student
  addStudent(name, age, grade, email) {
    // Generate a simple unique ID
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    const student = { id, name, age, grade, email };
    this.students.push(student);
    saveStudents(this.students);
    return student;
  }

  // Update an existing student by ID
  updateStudent(id, updatedData) {
    const index = this.students.findIndex((s) => s.id === id);
    if (index === -1) return null;

    // Uses Spread operator to merge old + new data
    this.students[index] = { ...this.students[index], ...updatedData };
    saveStudents(this.students);
    return this.students[index];
  }

  // Remove a student by ID
  removeStudent(id) {
    const index = this.students.findIndex((s) => s.id === id);
    if (index === -1) return false;
    this.students.splice(index, 1);
    saveStudents(this.students);
    return true;
  }

  // Search students (by name, ID, or email – case‑insensitive)
  searchStudents(query) {
    const lowerQuery = query.toLowerCase();
    return this.students.filter((s) =>
      s.name.toLowerCase().includes(lowerQuery) ||
      s.id.toLowerCase().includes(lowerQuery) ||
      // Uses Optional Chaining (?.) – email may be undefined
      s.email?.toLowerCase().includes(lowerQuery)
    );
  }

  // Get all students
  getAllStudents() {
    return this.students;
  }

  
// Usage: manager.calculateAverage(90, 85, 78, 92);
}

export default StudentManager;