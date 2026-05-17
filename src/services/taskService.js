const taskRepository = require('../repositories/taskRepository');
const { createTask, validateTaskData } = require('../models/task');

class ValidationError extends Error {
  constructor(errors) {
    super('Datos de validación incorrectos');
    this.name = 'ValidationError';
    this.errors = errors;
  }
}

class NotFoundError extends Error {
  constructor(id) {
    super(`Tarea con id "${id}" no encontrada`);
    this.name = 'NotFoundError';
  }
}

function getAllTasks(filters = {}) {
  return taskRepository.findAll(filters);
}

function getTaskById(id) {
  if (!id) {
    throw new ValidationError([{ field: 'id', code: 'REQUIRED', message: 'El id es obligatorio' }]);
  }

  const task = taskRepository.findById(id);
  if (!task) {
    throw new NotFoundError(id);
  }

  return task;
}

function createNewTask(data) {
  const errors = validateTaskData(data);
  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  const task = createTask({
    title: data.title.trim(),
    description: data.description ? data.description.trim() : null,
    priority: data.priority
  });

  return taskRepository.save(task);
}

function updateTask(id, data) {
  const task = getTaskById(id);

  const updateData = { ...data };
  if (updateData.title !== undefined) {
    const errors = validateTaskData(updateData);
    if (errors.length > 0) {
      throw new ValidationError(errors);
    }
    updateData.title = updateData.title.trim();
  }

  const updatedTask = {
    ...task,
    ...updateData,
    id: task.id,
    createdAt: task.createdAt,
    updatedAt: new Date().toISOString()
  };

  return taskRepository.save(updatedTask);
}

function deleteTask(id) {
  getTaskById(id);
  return taskRepository.remove(id);
}

function toggleTask(id) {
  const task = getTaskById(id);
  return updateTask(id, { completed: !task.completed });
}

module.exports = {
  getAllTasks,
  getTaskById,
  createNewTask,
  updateTask,
  deleteTask,
  toggleTask,
  ValidationError,
  NotFoundError
};
