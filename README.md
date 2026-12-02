# Real Estate Leads API

A centralized REST API for managing real estate leads in the Greater Toronto Area. Built for the White & Gold AI Solutions software developer assessment using Next.js, TypeScript, Supabase PostgreSQL, Zod, libphonenumber-js and Vitest.

**Live API:** https://real-estate-leads-api-five.vercel.app  
**Repository:** https://github.com/Akash8872/real-estate-leads-api

## Local setup

Node.js 22 recommended. Clone the repository, install dependencies and copy the environment template:

```powershell
git clone https://github.com/Akash8872/real-estate-leads-api.git
cd real-estate-leads-api
npm ci
Copy-Item .env.example .env.local
```

Create a Supabase project and execute `supabase/schema.sql` once in its SQL editor. Set the following server-only variables in `.env.local`:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
LEADS_API_KEY=
```

Use the project URL, server-side Supabase credential and a randomly generated API key. Never commit these values. Run `npm run dev` and access `http://localhost:3000`. For Vercel, configure the same variables in Production and redeploy after changes.

## API reference

Every API request requires `x-api-key: YOUR_KEY`. JSON bodies require `Content-Type: application/json`. Examples below use abbreviated response objects for readability; actual responses include the full lead record.

| Method and path | Purpose |
|---|---|
| POST /api/leads | Create a lead |
| GET /api/leads | List, filter and paginate leads |
| GET /api/leads/:id | Retrieve one lead |
| PATCH /api/leads/:id | Change status and/or append a note |

**POST /api/leads** — request:
```json
{"name":"Demo Lead","phone":"4165550123","source":"website","budget":850000,"notes":"Interested in a showing"}
```
201 response (abridged):
```json
{"success":true,"data":{"id":"785b1406-c8d7-474a-a661-0884fc546e40","phone":"+14165550123","status":"new"}}
```
Required: name, phone, source. Sources: website, instagram, facebook, phone, referral. Optional: email, budget (CAD), looking_for, notes (initial text).

**GET /api/leads?status=new&source=website&page=1&limit=20** — example 200 response for no matching records:
```json
{"success":true,"data":[],"pagination":{"page":1,"limit":20,"total":0,"totalPages":0}}
```

**GET /api/leads/:id** — replace `:id` with a returned UUID. Example 200 response (abridged):
```json
{"success":true,"data":{"id":"785b1406-c8d7-474a-a661-0884fc546e40","name":"Demo Lead","status":"new"}}
```

**PATCH /api/leads/:id** — request:
```json
{"status":"contacted","note":"Called customer"}
```
Example 200 response (abridged):
```json
{"success":true,"data":{"status":"contacted","notes":[{"text":"Interested in a showing","created_at":"2026-12-02T17:45:00Z"},{"text":"Called customer","created_at":"2026-12-02T17:46:00Z"}]}}
```

Errors follow the shape `{"success":false,"error":{"code":"...","message":"..."}}`. HTTP statuses: 400 invalid input, 401 unauthorized, 404 missing lead, 409 duplicate or invalid transition, 500 unexpected failure.

## Design decisions and assumptions

- Canadian phone numbers are validated and normalized to E.164. A unique database constraint prevents duplicate phone records, including concurrent inserts; duplicates return 409. Shared household numbers are a limitation.
- Status progression: `new -> contacted -> qualified -> closed_won`. Any active status can move to `closed_lost`. Closed statuses are terminal; same-status updates and note-only updates are allowed.
- Notes are appended as timestamped JSON objects. A row-locking SQL function checks transitions and appends notes atomically.
- Offset pagination defaults to 20 and caps at 100, with deterministic ordering by creation time and UUID.
- RLS and database grants restrict direct public access. The server uses the Supabase service role; API clients use a separate shared API key. Use synthetic data only in this assessment.

## Testing and limitations

Run `npm test`, `npm run typecheck`, `npm run build` and `npm audit`. During development, eight automated tests, fifteen planned local manual checks and eight planned production checks passed. Production checks included create, list, retrieve, update, filters, missing authentication, duplicate phone and invalid phone. One interrupted production PATCH succeeded on retry; the connection issue was not diagnosed.

Future work: per-client authentication, rate limits, audit logs, cursor pagination, request size limits, idempotency keys and database integration tests in CI. Concurrent-request behavior and large-scale pagination have not been independently load-tested.

## AI usage

ChatGPT helped scaffold the application and suggest design decisions and debugging steps. The initial generated dependency versions produced npm audit findings. During local testing I upgraded Zod and Vitest, reran the audit (zero reported vulnerabilities at that time), automated tests, type checking and production build. I also manually exercised the API locally and on Vercel. The initial deployment lacked the required environment variables, which I configured before retesting. AI-generated code and recommendations were reviewed through these checks rather than assumed correct.
