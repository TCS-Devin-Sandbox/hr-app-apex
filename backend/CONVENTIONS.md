# Backend conventions

- Java 21, Spring Boot 3.3, PostgreSQL 14+, Maven. Use constructor injection.
- Use `com.tcs.hr` with `config`, `controller`, `domain`, `repository`, `dto`, `exception`, `service`, `security`, `workflow` and `job`. Shared query and time helpers are in `support`. Tests use the corresponding package or the shared integration support.
- Keep HTTP access checks, binding, and DTOs at the controller boundary. Controllers call services, never repositories. Services own transactions. Bind SQL values as parameters and inject a `Clock` for application time.
- Use camelCase JSON, ISO-8601 dates, and allowlisted paging and sorting. Use the APEX export's validation label and text; document built-in defaults and other assumptions explicitly. Cite the export file and line in `// APEX:` comments on traced targets.
- Set JWT signing material and database credentials through the environment. Use BCrypt for passwords and `@PreAuthorize` for role-protected operations; test both permission outcomes. Local demo accounts are opt-in via the dev profile.
- Change request status only through `WorkflowService`; seed transition rules in Flyway, enforce guards and roles, and record actor, time and comment. If a workflow conflict occurs, return the underlying error text (A20).
- Keep V1 byte-identical to `ddl/schema.sql`; add later changes as migrations. Hibernate validates, never creates tables. Use PostgreSQL Testcontainers for integration tests, including migrations and the opt-in purge.
- Update the API contract, manifest, and traceability with each behavioral change. Run `mvn -f backend/pom.xml verify` and `node tools/check-migration.mjs` from the repository root.
