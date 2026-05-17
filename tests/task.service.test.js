const taskService = require('../src/services/taskService');
const taskRepository = require('../src/repositories/taskRepository');

beforeEach(() => {
  taskRepository.clear();
});

describe('createNewTask', () => {
  test('crea una tarea con datos válidos', () => {
    const task = taskService.createNewTask({ title: 'Mi primera tarea' });

    expect(task.id).toBeDefined();
    expect(task.title).toBe('Mi primera tarea');
    expect(task.completed).toBe(false);
    expect(task.priority).toBe('medium');
    expect(task.createdAt).toBeDefined();
  });

  test('asigna prioridad personalizada', () => {
    const task = taskService.createNewTask({ title: 'Urgente', priority: 'high' });
    expect(task.priority).toBe('high');
  });

  test('recorta espacios del título', () => {
    const task = taskService.createNewTask({ title: '  Tarea con espacios  ' });
    expect(task.title).toBe('Tarea con espacios');
  });

  test('lanza ValidationError si el título está vacío', () => {
    expect(() => taskService.createNewTask({ title: '' }))
      .toThrow(taskService.ValidationError);
  });

  test('lanza ValidationError si no hay título', () => {
    expect(() => taskService.createNewTask({}))
      .toThrow(taskService.ValidationError);
  });

  test('lanza ValidationError si el título supera 200 caracteres', () => {
    expect(() => taskService.createNewTask({ title: 'a'.repeat(201) }))
      .toThrow(taskService.ValidationError);
  });

  test('lanza ValidationError con prioridad inválida', () => {
    expect(() => taskService.createNewTask({ title: 'Tarea', priority: 'urgente' }))
      .toThrow(taskService.ValidationError);
  });
});

describe('getTaskById', () => {
  test('retorna la tarea si existe', () => {
    const created = taskService.createNewTask({ title: 'Tarea existente' });
    const found = taskService.getTaskById(created.id);
    expect(found.id).toBe(created.id);
    expect(found.title).toBe('Tarea existente');
  });

  test('lanza NotFoundError si la tarea no existe', () => {
    expect(() => taskService.getTaskById('id-inexistente'))
      .toThrow(taskService.NotFoundError);
  });
});

describe('updateTask', () => {
  test('actualiza el título de una tarea', () => {
    const task = taskService.createNewTask({ title: 'Título original' });
    const updated = taskService.updateTask(task.id, { title: 'Título actualizado' });
    expect(updated.title).toBe('Título actualizado');
  });

  test('no modifica el id ni createdAt al actualizar', () => {
    const task = taskService.createNewTask({ title: 'Tarea' });
    const updated = taskService.updateTask(task.id, { title: 'Nuevo título' });
    expect(updated.id).toBe(task.id);
    expect(updated.createdAt).toBe(task.createdAt);
  });

  test('actualiza updatedAt al modificar', () => {
    jest.useFakeTimers();
    const task = taskService.createNewTask({ title: 'Tarea' });
    jest.advanceTimersByTime(1000);
    const updated = taskService.updateTask(task.id, { title: 'Actualizada' });
    expect(updated.updatedAt).not.toBe(task.updatedAt);
    jest.useRealTimers();
  });

  test('lanza NotFoundError si la tarea no existe', () => {
    expect(() => taskService.updateTask('inexistente', { title: 'Test' }))
      .toThrow(taskService.NotFoundError);
  });
});

describe('deleteTask', () => {
  test('elimina una tarea existente', () => {
    const task = taskService.createNewTask({ title: 'Tarea a eliminar' });
    taskService.deleteTask(task.id);
    expect(() => taskService.getTaskById(task.id))
      .toThrow(taskService.NotFoundError);
  });

  test('lanza NotFoundError al eliminar una tarea inexistente', () => {
    expect(() => taskService.deleteTask('inexistente'))
      .toThrow(taskService.NotFoundError);
  });
});

describe('toggleTask', () => {
  test('marca una tarea como completada', () => {
    const task = taskService.createNewTask({ title: 'Tarea pendiente' });
    const toggled = taskService.toggleTask(task.id);
    expect(toggled.completed).toBe(true);
  });

  test('desmarca una tarea completada', () => {
    const task = taskService.createNewTask({ title: 'Tarea' });
    taskService.toggleTask(task.id);
    const toggled = taskService.toggleTask(task.id);
    expect(toggled.completed).toBe(false);
  });
});

describe('getAllTasks', () => {
  test('retorna lista vacía si no hay tareas', () => {
    expect(taskService.getAllTasks()).toEqual([]);
  });

  test('filtra tareas por estado completado', () => {
    taskService.createNewTask({ title: 'Pendiente' });
    const created = taskService.createNewTask({ title: 'Completada' });
    taskService.toggleTask(created.id);

    const completed = taskService.getAllTasks({ completed: true });
    expect(completed).toHaveLength(1);
    expect(completed[0].title).toBe('Completada');
  });

  test('filtra tareas por prioridad', () => {
    taskService.createNewTask({ title: 'Normal', priority: 'medium' });
    taskService.createNewTask({ title: 'Urgente', priority: 'high' });

    const high = taskService.getAllTasks({ priority: 'high' });
    expect(high).toHaveLength(1);
    expect(high[0].title).toBe('Urgente');
  });
});
