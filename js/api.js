const DEFAULT_TASKS = [
    { id: 1, title: "Complete JavaScript Homework", completed: false },
    { id: 2, title: "Practice Programming", completed: false },
    { id: 3, title: "Read a Book", completed: false },
    { id: 4, title: "Morning Workout", completed: true },
    { id: 5, title: "Plan Weekly Schedule", completed: true },
    { id: 6, title: "Review Project Notes", completed: false },
    { id: 7, title: "Update Portfolio Website", completed: false },
    { id: 8, title: "Drink Enough Water", completed: true },
    { id: 9, title: "Learn CSS Grid", completed: false },
    { id: 10, title: "Write Daily Journal", completed: false }
];

export async function fetchTodos() {
    // Returns a fresh copy so edits never change the original list
    return DEFAULT_TASKS.map(task => ({ ...task }));
}
