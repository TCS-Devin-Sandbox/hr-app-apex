# HR App frontend

Angular 21 frontend for the f101 APEX export. The app runs through
the [Phase 2 API contract](../docs/api-contract.md).

Start the Compose database and Spring Boot using the
[backend run instructions](../backend/README.md). Then run from this
directory with Node.js 22.12 or newer and npm:

```sh
npm ci
npm start
```

Angular serves on port 4200 and proxies `/api` to port 8080. The backend
run instructions explain how to provision dev-only credentials for all
three roles. A page reload clears the in-memory access token.

```sh
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
# From the repository root
node tools/check-fe.mjs
```

See [frontend conventions](CONVENTIONS.md) and
[export traceability](../docs/FE-TRACEABILITY.md). Open the
[offline simulation](../docs/simulation/index.html) to explore the UI
with sample data.
