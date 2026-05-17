const { v4: uuidv4 } = require('uuid');

const PRIORITIES = ['low', 'medium', 'high'];

function createTask(data) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    title: data.title,
    description: data.description || null,
    completed: false,
    priority: data.priority || 'medium',
    createdAt: now,
    updatedAt: now
  };
}

function validateTaskData(data) {
  const errors = [];

  if (!data.title || typeof data.title !== 'string') {
    errors.push({ field: 'title', code: 'REQUIRED', message: 'El título es obligatorio' });
  } else if (data.title.trim().length === 0) {
    errors.push({ field: 'title', code: 'EMPTY', message: 'El título no puede estar vacío' });
  } else if (data.title.length > 200) {
    errors.push({ field: 'title', code: 'TOO_LONG', message: 'El título no puede superar 200 caracteres' });
  }

  if (data.description !== undefined && data.description !== null) {
    if (typeof data.description !== 'string') {
      errors.push({ field: 'description', code: 'INVALID_TYPE', message: 'La descripción debe ser un texto' });
    } else if (data.description.length > 1000) {
      errors.push({ field: 'description', code: 'TOO_LONG', message: 'La descripción no puede superar 1000 caracteres' });
    }
  }

  if (data.priority !== undefined && !PRIORITIES.includes(data.priority)) {
    errors.push({
      field: 'priority',
      code: 'INVALID_VALUE',
      message: `La prioridad debe ser: ${PRIORITIES.join(', ')}`
    });
  }

  return errors;
}

module.exports = { createTask, validateTaskData, PRIORITIES };
