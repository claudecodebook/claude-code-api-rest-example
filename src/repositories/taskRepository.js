const tasks = new Map();

function findAll(filters = {}) {
  let result = Array.from(tasks.values());

  if (filters.completed !== undefined) {
    result = result.filter(t => t.completed === filters.completed);
  }

  if (filters.priority) {
    result = result.filter(t => t.priority === filters.priority);
  }

  return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function findById(id) {
  return tasks.get(id) || null;
}

function save(task) {
  tasks.set(task.id, { ...task });
  return tasks.get(task.id);
}

function remove(id) {
  return tasks.delete(id);
}

function count() {
  return tasks.size;
}

function clear() {
  tasks.clear();
}

module.exports = { findAll, findById, save, remove, count, clear };
