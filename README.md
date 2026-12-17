# TraceBin
A small error tracker. Apps report errors to an API; repeats are grouped into one issue.

## Features
Register/login, projects with hashed API keys, error grouping, open/resolved filter, stack trace view, automatic reopening.

## Stack and architecture
React (Vite) → Express REST API → MongoDB (Mongoose).
- `client/src`: screens and one fetch wrapper (`api.js`)
- `server/src/routes`: auth, projects, issues, event ingestion
- `server/src/fingerprint.js`: grouping logic
- Collections: users, projects, issues (keeps the last 10 events)

| Method | Endpoint | Auth |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | none |
| GET, POST | /api/projects | JWT |
| GET | /api/projects/:id/issues?status= | JWT |
| GET, PATCH | /api/issues/:id | JWT |
| POST | /api/events | x-api-key |

## Run it
Needs Node 20.19+ (or 22.12+) and MongoDB (local or Atlas).

    cd server && npm install && cp .env.example .env   # edit .env
    npm run dev
    cd client && npm install && cp .env.example .env && npm run dev   # second terminal

Open http://localhost:5173, create a project, then: `cd server && API_KEY=tb_... npm run seed`

## Tests
    cd server && npm test
    TEST_MONGO_URI=mongodb://127.0.0.1:27017/tracebin_test npm test   # includes the database flow; wipes that database

## Limitations
No rate limiting or pagination (latest 100 issues). The JWT is kept in localStorage, which script injection could read. Grouping can merge or split errors wrongly because it relies on message shape and the first stack frame.

## Screenshots
![Issue list](screenshots/issues.png)

## AI development experience
Claude generated the initial code and helped me with setup and reviewing Code0's answers. I ran and tested the app on my laptop and used Code0 to explore and review it.

## Code0 activities

### 1. Tracing error ingestion
**Task:** Trace POST /api/events to the database and explain grouping.
**How Code0 helped:** Found the route, validation, fingerprint function and database upsert.
**What I verified:** Ran the seed script: errors for users 1, 2 and 3 grouped into one issue, so messages don't need to be identical as Code0 claimed.
**Outcome:** Corrected that claim. Numbers in messages are ignored when grouping. No code changed.

### 2. Security review
**Task:** Review authentication, API key handling and ownership checks.
**How Code0 helped:** Its Security Reviewer flagged missing rate limiting and confirmed the ownership checks.
**What I verified:** Checked auth.js. Tokens expire after 1 day and passwords are hashed with bcrypt, although Code0 reported no expiry and could not find the password code.
**Outcome:** Rejected the incorrect findings. Rate limiting remains a known limitation. No code changed.

### 3. Mapping backend dependencies
**Task:** See how the route files connect to the rest of the backend.
**How Code0 helped:** The Functions view mapped the four route files to the files they are linked with.
**What I verified:** Checked the imports in ingest.js, which uses models.js, middleware.js and fingerprint.js. The map also lists app.js and server.js under "goes through", but app.js mounts the routes and server.js only starts the app.
**Outcome:** Understood that ingest.js and projects.js both use fingerprint.js. No code changed.