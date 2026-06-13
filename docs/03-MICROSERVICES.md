# Microservices Architecture & Contracts

Each service follows the same principles:
- Owns its data
- Exposes versioned REST + GraphQL
- Publishes and consumes domain events via Kafka
- Implements circuit breakers, retries, and distributed tracing

Full service list and inter-service contracts are maintained in this document and in `services/` folders (extractable later).

See `docs/02-SYSTEM_ARCHITECTURE.md` for diagrams and detailed flows.
