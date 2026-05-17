# claude-code-api-rest-example

API REST básica de gestión de tareas (ToDo) construida paso a paso
aplicando las técnicas del **Capítulo 6 - Generación de Código Desde Cero**
del libro *Claude Code para desarrolladores* de Roberto Manchado.

## Conceptos del Capítulo 6 aplicados

| Sección | Concepto | Dónde se aplica |
|---------|----------|-----------------|
| 6.1 | Contexto del proyecto antes de generar código | `CLAUDE.md` |
| 6.2 | Requisitos DEBE/DEBERÍA con casos edge | Validaciones en `models/task.js` |
| 6.3 | Arquitectura por capas | Modelo → Repositorio → Servicio → Controlador |
| 6.3 | Errores tipados | `ValidationError`, `NotFoundError` en el servicio |
| 6.4 | Ejemplo práctico API REST | Este repositorio completo |
| 6.6 | Testing a tres niveles | Tests unitarios + integración con Jest |

## Arquitectura

```
src/
├── models/
│   └── task.js           # Entidad: estructura + validaciones
├── repositories/
│   └── taskRepository.js # Acceso a datos: CRUD en memoria
├── services/
│   └── taskService.js    # Lógica de negocio + errores tipados
├── controllers/
│   └── taskController.js # HTTP: parsea requests, formatea responses
├── routes/
│   └── tasks.js          # Definición de rutas Express
├── app.js                # Configuración Express
└── server.js             # Punto de entrada
tests/
├── task.service.test.js  # Tests unitarios del servicio (20 tests)
└── task.api.test.js      # Tests de integración REST (20 tests)
```

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/tasks` | Listar tareas (filtros: `?completed=true`, `?priority=high`) |
| GET | `/api/tasks/:id` | Obtener tarea por ID |
| POST | `/api/tasks` | Crear tarea |
| PUT | `/api/tasks/:id` | Actualizar tarea |
| DELETE | `/api/tasks/:id` | Eliminar tarea |
| PATCH | `/api/tasks/:id/toggle` | Alternar estado completado |
| GET | `/health` | Estado del servidor |

## Modelo de tarea

```json
{
  "id": "uuid-auto-generado",
  "title": "string (requerido, máx 200 chars)",
  "description": "string|null (opcional, máx 1000 chars)",
  "completed": false,
  "priority": "low|medium|high",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z"
}
```

## Instalación y uso

```bash
# Instalar dependencias
npm install

# Iniciar en desarrollo
npm run dev

# Iniciar en producción
npm start
```

## Tests

```bash
# Ejecutar todos los tests con cobertura
npm test

# Modo watch
npm run test:watch
```

## Ejemplos con curl

```bash
# Listar todas las tareas
curl http://localhost:3000/api/tasks

# Crear una tarea
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Leer el capítulo 6", "priority": "high"}'

# Obtener una tarea
curl http://localhost:3000/api/tasks/{id}

# Actualizar una tarea
curl -X PUT http://localhost:3000/api/tasks/{id} \
  -H "Content-Type: application/json" \
  -d '{"title": "Título actualizado", "description": "Nueva descripción"}'

# Marcar como completada
curl -X PATCH http://localhost:3000/api/tasks/{id}/toggle

# Filtrar pendientes con prioridad alta
curl "http://localhost:3000/api/tasks?completed=false&priority=high"

# Eliminar una tarea
curl -X DELETE http://localhost:3000/api/tasks/{id}
```

## Respuestas de error

La API devuelve errores en formato uniforme:

```json
// 400 Bad Request - validación fallida
{
  "error": "Datos de validación incorrectos",
  "errors": [
    { "field": "title", "code": "REQUIRED", "message": "El título es obligatorio" }
  ]
}

// 404 Not Found
{ "error": "Tarea con id \"abc\" no encontrada" }
```
