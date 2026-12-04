# webdev-server

Node.js / Express HTTP API for Kambaz (CS 5610, Fall 2026), including the
**Kambaz Quizzes** final project by Yuwen Huang (section CS5610-09).

- Client repository: https://github.com/Yuwen-NEU/webdev-client (branch
  `project`); its `DESIGN.md` describes the architecture and has a user guide.
- Data lives in MongoDB through Mongoose schemas, models, and DAOs.

## Run locally

```bash
npm install
npm run seed    # load Kambaz/Database/*.json into empty collections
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

`npm run seed` only fills collections that are empty, so it is safe to run
again. The seed includes demo users (faculty `bruce_banner` / `banner123`,
student `iron_man` / `stark123`, admin `nick_fury` / `fury123`) and a sample
published quiz in course RS102 (Aerodynamics).

On Render, set `DATABASE_CONNECTION_STRING` to the Atlas URI with the
database name in the path, plus `CLIENT_URL` (the Vercel URL),
`SERVER_URL`, `SERVER_ENV=production`, and `SESSION_SECRET`.

## Permissions

`Kambaz/auth.ts` defines the role rules used by every route that changes
data. FACULTY, TA, and ADMIN users may edit; STUDENT users may only read,
enroll or unenroll themselves, take quizzes, and edit their own profile
(not their role). Signed-out requests to protected routes get 401;
students get 403. Sign-up accepts only the Student and Faculty roles.

## Routes

- `/`, `/hello`: greetings
- `/lab5/...`: Lab 5 exercises (path/query parameters, remote objects and arrays)
- `/lab6/status`, `/lab6/todos`: Lab 6 connection status and Mongoose todos CRUD
- `/api/users/...`: sign in, sign up, sign out, profile (session based)
- `/api/users` (`?role=`, `?name=`), `/api/users/:userId`: users CRUD
- `/api/courses`, `/api/courses/:courseId`: courses CRUD (deleting a course
  also removes its enrollments, quizzes, and attempts)
- `/api/users/:userId/courses`, `/api/users/:uid/courses/:cid`: enrolled courses, enroll / unenroll
- `/api/users/:userId/enrollments`: a user's enrollment documents
- `/api/courses/:cid/users`: people enrolled in a course
- `/api/courses/:courseId/modules`, `/api/modules/:moduleId`: modules
- `/api/courses/:courseId/assignments`, `/api/assignments/:assignmentId`: assignments

### Quizzes

| Method and path | Who | Purpose |
|---|---|---|
| `GET /api/courses/:cid/quizzes` | signed in | faculty: all quizzes; students: published only, without answers, with attempt count and last score |
| `POST /api/courses/:cid/quizzes` | faculty | create a quiz with default settings |
| `GET /api/quizzes/:qid` | signed in | one quiz (answers and access code removed for students) |
| `PUT /api/quizzes/:qid` | faculty | update fields, publish / unpublish, save questions (points are recomputed) |
| `DELETE /api/quizzes/:qid` | faculty | delete the quiz and its attempts |
| `POST /api/quizzes/:qid/copy` | faculty | copy the quiz (settings and questions, no attempts) into the course in `courseId`, unpublished |
| `POST /api/quizzes/:qid/start` | signed in | check availability, attempts left, and access code before a student starts |
| `POST /api/quizzes/:qid/attempts` | signed in | grade answers; saved for students, not saved for faculty previews |
| `GET /api/quizzes/:qid/attempts/latest` | signed in | the student's last attempt, with correct answers when the quiz allows it |

Code: `Kambaz/Quizzes/` (schema, model, DAO, `grading.ts`, routes) and
`Kambaz/Attempts/` (schema, model, DAO).
