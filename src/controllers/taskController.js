const taskService = require('../services/taskService');

function parseFilters(query) {
  const filters = {};

  if (query.completed !== undefined) {
    filters.completed = query.completed === 'true';
  }

  if (query.priority) {
    filters.priority = query.priority;
  }

  return filters;
}

function getTasks(req, res) {
  try {
    const filters = parseFilters(req.query);
    const tasks = taskService.getAllTasks(filters);
    res.json({ data: tasks, total: tasks.length });
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

function getTask(req, res) {
  try {
    const task = taskService.getTaskById(req.params.id);
    res.json({ data: task });
  } catch (error) {
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

function createTask(req, res) {
  try {
    const task = taskService.createNewTask(req.body);
    res.status(201).json({ data: task });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message, errors: error.errors });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

function updateTask(req, res) {
  try {
    const task = taskService.updateTask(req.params.id, req.body);
    res.json({ data: task });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message, errors: error.errors });
    }
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

function deleteTask(req, res) {
  try {
    taskService.deleteTask(req.params.id);
    res.status(204).send();
  } catch (error) {
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

function toggleTask(req, res) {
  try {
    const task = taskService.toggleTask(req.params.id);
    res.json({ data: task });
  } catch (error) {
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, toggleTask };
