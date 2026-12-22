# mediateka-api

## Docs

- `PRD.md`: product scope, business rules and open product questions. Read it before you add or change behavior that an API user can see. If the task depends on an open question, ask the user.
- `ROADMAP.md`: read it when you choose, start or finish a planned task.
- `specs/`: one spec per feature. Read the feature's spec before you plan, build, change or review that feature.
- `docs/openapi.yaml`: the API description. Update it in the same change as any endpoint change: paths, fields, limits and response codes.

When you write or change documentation, use the `/mattpocock-skills:writing-for-agents` skill.

## Checks

A code change is done when all of these pass:

- `npm run lint`
- `npm run typecheck`
- `npm run format:check`

A change to an endpoint is done only when `docs/openapi.yaml` matches the code: compare the paths, fields, limits and response codes. No test checks this.

## Reuse before you write

Request handling:

- `validate({ body, query, params })` in `src/middleware/validate.ts`: validates every request input. Read the parsed values from `req.body`, `res.locals.query` and `res.locals.params`; `req.query` and `req.params` keep the raw strings.
- `authenticate` and `getAuthUser(res)` in `src/middleware/authenticate.ts`: protect a route and read the current user.
- `readSessionToken`, `setSessionCookie`, `clearSessionCookie` in the same file: all access to the session cookie.
- `errorHandler` in `src/middleware/error-handler.ts`: builds every error response. Throw `createError(status, message)` from `http-errors`, or a `ZodError` when the error belongs to a field.

Domain and infrastructure:

- `applyCompletionRule(current, changes, now)` in `src/media/completion-rule.ts`: the only place that computes `status`, `rating` and `completedAt`. Every write to these fields goes through it.
- `mediaSelect` in `src/media/media.service.ts`: the public shape of a media item. Use it in every query that returns items.
- `hashToken` in `src/helpers/hash-token.ts`: the database stores only hashed session tokens.
- `prisma` in `src/db/prisma.ts`, `env` in `src/config/env.ts`, `logger` in `src/logger.ts`: shared instances. Add new environment variables to `envSchema` and `.env.example`.

Zod schemas:

- `src/media/media.schema.ts`: `mediaTypeSchema`, `mediaStatusSchema`, `ratingSchema`, `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`, `mediaIdParamsSchema`. `titleSchema` is private to the file: export it when another file needs it.
- `src/auth/auth.schema.ts`: `registerSchema`, `loginSchema`. `emailSchema` is private to the file and lowercases the email.
- Use `z.strictObject` for request bodies, so that unknown fields give a 400.

## Gotchas

- Put `userId` in the `where` of every media query, also when you have the item `id`. This is the only thing that keeps users' lists separate.
- `listMediaQuerySchema` ignores unknown query parameters. A new filter needs a change in the schema, in the `list` controller (it picks fields by name) and in `ListParams` and `where` in the service. If you miss one, the filter can do nothing without an error.
- Register fixed paths such as `/media/stats` before `/:id` in `src/media/media.router.ts`. Otherwise `/:id` catches them and returns 400.
- Write relative imports with the `.ts` extension. Node runs the source directly, so a `.js` import passes `npm run typecheck` and then fails at runtime.
- `generated/prisma` is gitignored build output. After a change in `prisma/schema.prisma`, it is stale until `prisma generate` runs.
- `npm run db:reset` deletes all data in `dev.db`. Get the user's explicit consent first: Prisma also blocks this command for AI agents without it.
- Vitest's global setup deletes `test.db` and applies the migrations again. All test files share that database, so start each new API test file with `prisma.user.deleteMany()` in `beforeEach`; sessions and media items are deleted with the user.
