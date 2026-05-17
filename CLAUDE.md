# Contexto del proyecto

API REST de gestión de tareas (ToDo). Ejemplo del Capítulo 6 del libro
*Claude Code para desarrolladores*.

## Stack tecnológico

- **Runtime**: Node.js 18+
- **Framework**: Express 4.x
- **Almacenamiento**: En memoria (Map de JavaScript)
- **Testing**: Jest + Supertest

## Arquitectura

Arquitectura por capas estricta (capítulo 6.3):

1. **Modelo** (`src/models/`) — Estructura de datos y validaciones
2. **Repositorio** (`src/repositories/`) — Acceso a datos, solo CRUD
3. **Servicio** (`src/services/`) — Lógica de negocio, errores tipados
4. **Controlador** (`src/controllers/`) — HTTP: request/response
5. **Rutas** (`src/routes/`) — Definición de endpoints

## Convenciones

- Errores tipados: `ValidationError` y `NotFoundError`
- Respuestas normalizadas: `{ data: ... }` en éxito, `{ error: ... }` en fallo
- Validaciones en modelo, lógica en servicio, HTTP en controlador
- El repositorio NO contiene lógica de negocio

## Tests

```bash
npm test          # todos los tests con cobertura
npm run test:watch # modo watch
```
