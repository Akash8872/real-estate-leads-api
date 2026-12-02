# Real Estate Leads API
Next.js / TypeScript / Supabase assessment project. Node.js 22 recommended.

## Setup
Run `npm install`, copy `.env.example` to `.env.local`, fill server-only credentials, and execute `supabase/schema.sql` once in a fresh Supabase SQL editor. Run `npm run dev`, `npm test`, `npm run typecheck`, and `npm run build`. Deploy to Vercel with the same three environment variables. Never commit secrets.

## API
All four operations require `x-api-key: YOUR_KEY` and JSON requests use `Content-Type: application/json`.

| Method and path | Example input | Success |
|---|---|---|
| POST /api/leads | `{"name":"Demo Lead","phone":"4165550123","source":"website"}` | 201 `{"success":true,"data":{"id":"<uuid>","status":"new",...}}` |
| GET /api/leads?status=new&source=website&page=1&limit=20 | query parameters | 200 `{"success":true,"data":[],"pagination":{"page":1,"limit":20,"total":0,"totalPages":0}}` |
| GET /api/leads/<uuid> | path ID | 200 `{"success":true,"data":{"id":"<uuid>",...}}` |
| PATCH /api/leads/<uuid> | `{"status":"contacted","note":"Called customer"}` | 200 `{"success":true,"data":{"status":"contacted",...}}` |

Optional create fields: email, budget (CAD), looking_for, notes (initial text). Notes are returned as timestamped objects. Errors use `{ "success": false, "error": { "code": "...", "message": "..." } }`. 400 invalid input, 401 unauthorized, 404 missing UUID, 409 duplicate or invalid transition, 500 unexpected failure.

## Decisions
Canadian numbers validated with libphonenumber-js and normalized to E.164. Unique phone constraint prevents duplicate concurrent submissions; duplicates return 409. Shared household numbers are a known limitation. New → contacted → qualified → closed_won; any active status may become closed_lost. Closed states are terminal, same-status updates and notes are allowed. A row-locking SQL function makes status checks and note appends atomic. Offset pagination defaults to 20, caps at 100, and sorts by creation time then UUID; cursor pagination would be better at larger scale. RLS denies direct public access; server-only service role accesses the database. Use synthetic data only in this demo.

## Tests and next steps
Vitest covers validation and authentication. Before submission, verify all endpoints against the live database, including duplicate, invalid transition, note append, filtering and missing ID. Future work: per-client keys, rate limits, audit logs, cursor pagination, request size limits and integration tests in CI.

## AI usage
ChatGPT helped scaffold code and suggest design decisions. Replace this paragraph with your actual review and a specific mistake or change you observed during testing; do not invent one.
