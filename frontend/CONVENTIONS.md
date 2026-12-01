# Angular frontend conventions

Run `npm ci` and `npm start` from this directory. The dev server proxies
`/api` to Phase 2 on port 8080. See the [backend setup](../backend/README.md).
The production host serves the Angular entry point for frontend routes and
forwards `/api` to Spring Boot. Set the API base in
`src/environments/environment.ts` if the deployment uses another origin.

- Add one standalone page component per exported page. Register it with
  `loadComponent` and `data.breadcrumb`. The application shell implements P0.
- Use constructor injection in components and services. Angular's functional
  guards and interceptors use `inject()`. Keep view state in signals and
  editable values in reactive forms.
- Add API routes only to the registry in `src/app/core/services/api.service.ts`
  and only when the method and path appear in the [contract](../docs/api-contract.md).
  Keep JWTs in memory. Enforce permissions in the backend and use its role and
  capability responses to control UI actions.
- Use zero-based paging, camelCase sort and filter keys, ISO dates and the
  server-issued `rowVersion` where specified. Preserve backend messages.
- Keep the export's labels, display order, requiredness and format masks in
  the page and field definitions. Add `// APEX:` comments with export file and
  line references. Link decisions in [DISCOVERY](../DISCOVERY.md).
- Use the Redwood Light SCSS tokens in `src/styles/_variables.scss`. Apply
  shared styles and semantic markup for forms, data tables and notifications.
- Run `npm run build`, `npm test -- --watch=false --browsers=ChromeHeadless`
  and `node tools/check-fe.mjs` from the repository root for the last command.
  The [simulation](../docs/simulation/index.html) uses sample data and works offline.
