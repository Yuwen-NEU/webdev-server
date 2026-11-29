# webdev-server

Node.js / Express HTTP server for the Kambaz application (CS5610).
From Chapter 6 on, data lives in MongoDB (database `kambaz`) through Mongoose
schemas, models, and DAOs. `Kambaz/Database/*.json` are the seed files to
import into the `users`, `courses`, `modules`, `assignments`, and
`enrollments` collections (MongoDB Compass → ADD DATA → Import JSON).

## Run locally

```bash
npm install
npm run dev     # nodemon --exec tsx index.ts, restarts on save
# or
npm start       # tsx index.ts
```

MongoDB must be reachable before the server starts. The server listens on
`PORT` or 4000. Copy `.env.example` to `.env` (not committed):

```
SERVER_ENV=development
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:4000
SESSION_SECRET=<any phrase>
DATABASE_CONNECTION_STRING=mongodb://127.0.0.1:27017/kambaz
```

On Render, set `DATABASE_CONNECTION_STRING` to the Atlas URI with `/kambaz`
in the path, plus `CLIENT_URL`, `SERVER_URL`, `SERVER_ENV=production`, and
`SESSION_SECRET`.

## Routes

- `/`, `/hello` — greetings
- `/lab5/...` — Lab 5 exercises (path/query parameters, remote objects and arrays)
- `/lab6/status`, `/lab6/todos` — Lab 6 connection status and Mongoose todos CRUD
- `/api/users/...` — sign in, sign up, sign out, profile (session based)
- `/api/users` (`?role=`, `?name=`), `/api/users/:userId` — users CRUD
- `/api/courses`, `/api/courses/:courseId` — courses CRUD
- `/api/users/:userId/courses`, `/api/users/:uid/courses/:cid` — enrolled courses, enroll / unenroll
- `/api/users/:userId/enrollments` — a user's enrollment documents
- `/api/courses/:cid/users` — people enrolled in a course
- `/api/courses/:courseId/modules`, `/api/modules/:moduleId` — modules
- `/api/courses/:courseId/assignments`, `/api/assignments/:assignmentId` — assignments
