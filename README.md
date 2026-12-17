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
To be written by me, including every AI tool used.

## Code0 activities
To be filled with 3–5 activities I actually perform: task, how Code0 helped, what I verified, outcome.
