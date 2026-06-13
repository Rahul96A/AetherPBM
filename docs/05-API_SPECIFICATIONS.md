# AetherPBM API Specifications

## REST Endpoints (Core)

### Claims
- `POST /api/claims/adjudicate`
- `GET /api/claims/:id`
- `POST /api/claims/batch`

### AI
- `POST /api/ai/ask` — Natural language queries with RAG

### Executive
- `GET /api/metrics/executive`

Full OpenAPI spec + GraphQL schema are generated from the running backend in production.

See the reference implementation in `apps/api` for current contracts.
