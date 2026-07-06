# Quiz Assessment Platform — Frontend

React + Vite client for the Spring Boot Quiz Assessment Platform backend.

## Stack
- React 18 + Vite
- React Router v6 (client-side routing, role-protected routes)
- Axios (with a JWT-attaching interceptor)
- Plain CSS (no framework) — design tokens in `src/index.css`

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173` by default. `.env` controls the backend URL:

```
VITE_API_BASE_URL=http://localhost:8080/api
```

> The backend's `AppConfig.corsConfigurationSource()` already whitelists `http://localhost:5173`, so no backend changes are needed if you run the frontend on the default Vite port.

## Running against the backend
1. Start the Spring Boot app (STS or `mvnw spring-boot:run`) — it listens on port `8080`.
2. Start this frontend with `npm run dev`.
3. Log in with a seed account (password `password123` for all):
   `admin`, `teacher1`, `teacher2`, `student1`, `student2`.

## Project structure

```
src/
  api/            Axios calls, one file per backend controller
    axiosClient.js   Base instance + JWT interceptor + error normalization
    auth.js, quizzes.js, questions.js, results.js, users.js
  context/
    AuthContext.jsx  Holds logged-in user + token, exposes login/register/logout
  components/
    Navbar.jsx, ProtectedRoute.jsx, RoleBadge.jsx, Alert.jsx, Spinner.jsx
  pages/
    Login.jsx, Register.jsx
    QuizList.jsx            student/all-role quiz browser + search
    QuizTake.jsx             timed quiz-taking flow (start → answer → submit)
    ResultDetail.jsx         graded result + per-question breakdown
    MyResults.jsx            student's own attempt history
    Leaderboard.jsx          per-quiz ranked leaderboard
    TeacherQuizzes.jsx       teacher/admin quiz management list
    QuizEditor.jsx           create/edit quiz + add/edit/delete questions
    QuizResults.jsx          teacher view of all submissions for one quiz
    AdminUsers.jsx           admin user list, role changes, delete
    NotFound.jsx
```

## Role-based routes
| Route | Roles |
|---|---|
| `/quizzes` | any authenticated user |
| `/quizzes/:id/take` | STUDENT |
| `/quizzes/:id/leaderboard` | any authenticated user |
| `/results`, `/results/:id` | STUDENT (own results) |
| `/my-quizzes`, `/my-quizzes/new`, `/my-quizzes/:id/edit`, `/my-quizzes/:id/results` | TEACHER, ADMIN |
| `/admin/users` | ADMIN |

`ProtectedRoute` redirects unauthenticated users to `/login` and redirects users lacking the required role back to `/quizzes`.

## Notes on backend integration
- JWT is stored in `localStorage` (`quiz_token`) and attached to every request via an Axios request interceptor.
- A 401 response clears the stored session (interceptor in `axiosClient.js`), so an expired token forces a fresh login on the next protected action.
- Backend validation errors (`fieldErrors` map) are surfaced under each form field where relevant (e.g. registration, quiz/question forms).
- `QuizTake.jsx` calls `POST /api/results/start/{quizId}` once on mount (guarded against React StrictMode's double-invoke in dev) to get a `resultId`, then posts to `/api/results/submit` with that id, the quiz id, and an `{questionId: "A"|"B"|"C"|"D"}` answers map. The timer auto-submits when it reaches zero.

## Build for production

```bash
npm run build
```

Outputs static files to `dist/`, deployable to any static host (Netlify, Vercel, Render static site, etc). Set `VITE_API_BASE_URL` to your deployed backend URL before building.
