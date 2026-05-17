const request = require('supertest');
const app = require('../src/app');
const taskRepository = require('../src/repositories/taskRepository');

beforeEach(() => {
  taskRepository.clear();
});

describe('GET /health', () => {
  test('retorna estado ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /api/tasks', () => {
  test('retorna lista vacía cuando no hay tareas', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.total).toBe(0);
  });

  test('retorna las tareas creadas', async () => {
    await request(app).post('/api/tasks').send({ title: 'Tarea 1' });
    await request(app).post('/api/tasks').send({ title: 'Tarea 2' });

    const res = await request(app).get('/api/tasks');
    expect(res.body.total).toBe(2);
  });

  test('filtra tareas completadas con ?completed=true', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Completar' });
    await request(app).post('/api/tasks').send({ title: 'Pendiente' });
    await request(app).patch(`/api/tasks/${created.body.data.id}/toggle`);

    const res = await request(app).get('/api/tasks?completed=true');
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].title).toBe('Completar');
  });

  test('filtra tareas por prioridad con ?priority=high', async () => {
    await request(app).post('/api/tasks').send({ title: 'Normal' });
    await request(app).post('/api/tasks').send({ title: 'Urgente', priority: 'high' });

    const res = await request(app).get('/api/tasks?priority=high');
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].priority).toBe('high');
  });
});

describe('GET /api/tasks/:id', () => {
  test('retorna la tarea si existe', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Mi tarea' });
    const id = created.body.data.id;

    const res = await request(app).get(`/api/tasks/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Mi tarea');
  });

  test('retorna 404 para tarea inexistente', async () => {
    const res = await request(app).get('/api/tasks/id-que-no-existe');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});

describe('POST /api/tasks', () => {
  test('crea una tarea con datos válidos', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Nueva tarea', priority: 'high' });

    expect(res.status).toBe(201);
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.title).toBe('Nueva tarea');
    expect(res.body.data.priority).toBe('high');
    expect(res.body.data.completed).toBe(false);
  });

  test('retorna 400 si el título está vacío', async () => {
    const res = await request(app).post('/api/tasks').send({ title: '' });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors[0].field).toBe('title');
  });

  test('retorna 400 si no hay cuerpo', async () => {
    const res = await request(app).post('/api/tasks').send({});
    expect(res.status).toBe(400);
  });

  test('retorna 400 con prioridad inválida', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'Test', priority: 'extrema' });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/tasks/:id', () => {
  test('actualiza una tarea existente', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Original' });
    const id = created.body.data.id;

    const res = await request(app).put(`/api/tasks/${id}`).send({ title: 'Actualizada' });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Actualizada');
    expect(res.body.data.id).toBe(id);
  });

  test('retorna 404 para tarea inexistente', async () => {
    const res = await request(app).put('/api/tasks/no-existe').send({ title: 'Test' });
    expect(res.status).toBe(404);
  });

  test('retorna 400 con título vacío en actualización', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Original' });
    const id = created.body.data.id;

    const res = await request(app).put(`/api/tasks/${id}`).send({ title: '' });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/tasks/:id', () => {
  test('elimina una tarea existente y retorna 204', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'A eliminar' });
    const id = created.body.data.id;

    const res = await request(app).delete(`/api/tasks/${id}`);
    expect(res.status).toBe(204);

    const check = await request(app).get(`/api/tasks/${id}`);
    expect(check.status).toBe(404);
  });

  test('retorna 404 para tarea inexistente', async () => {
    const res = await request(app).delete('/api/tasks/no-existe');
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/tasks/:id/toggle', () => {
  test('marca una tarea como completada', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Pendiente' });
    const id = created.body.data.id;

    const res = await request(app).patch(`/api/tasks/${id}/toggle`);
    expect(res.status).toBe(200);
    expect(res.body.data.completed).toBe(true);
  });

  test('desmarca una tarea completada', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Tarea' });
    const id = created.body.data.id;

    await request(app).patch(`/api/tasks/${id}/toggle`);
    const res = await request(app).patch(`/api/tasks/${id}/toggle`);
    expect(res.body.data.completed).toBe(false);
  });

  test('retorna 404 para tarea inexistente', async () => {
    const res = await request(app).patch('/api/tasks/no-existe/toggle');
    expect(res.status).toBe(404);
  });
});

describe('Rutas no encontradas', () => {
  test('retorna 404 para rutas inexistentes', async () => {
    const res = await request(app).get('/api/ruta-inexistente');
    expect(res.status).toBe(404);
  });
});
