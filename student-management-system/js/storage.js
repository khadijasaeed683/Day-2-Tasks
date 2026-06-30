const STORAGE_KEY = 'students_data';

export function saveStudents(students) {
  try {
    console.log('Attempting to save:', students); // Check what is actually arriving here
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    console.log('Save successful!');
  } catch (error) {
    console.error('Error saving to localStorage. Quota exceeded or restricted?', error);
  }
}

export function loadStudents() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error parsing data from localStorage:', error);
    return null;
  }
}