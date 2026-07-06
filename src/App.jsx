import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'

import Login from './pages/Login'
import Register from './pages/Register'
import QuizList from './pages/QuizList'
import QuizTake from './pages/QuizTake'
import ResultDetail from './pages/ResultDetail'
import MyResults from './pages/MyResults'
import Leaderboard from './pages/Leaderboard'
import TeacherQuizzes from './pages/TeacherQuizzes'
import QuizEditor from './pages/QuizEditor'
import QuizResults from './pages/QuizResults'
import AdminUsers from './pages/AdminUsers'
import NotFound from './pages/NotFound'

function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/quizzes" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/quizzes" replace /> : <Register />}
        />

        <Route
          path="/quizzes"
          element={
            <ProtectedRoute>
              <QuizList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizzes/:id/take"
          element={
            <ProtectedRoute roles={['STUDENT']}>
              <QuizTake />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizzes/:id/leaderboard"
          element={
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/results"
          element={
            <ProtectedRoute roles={['STUDENT']}>
              <MyResults />
            </ProtectedRoute>
          }
        />
        <Route
          path="/results/:id"
          element={
            <ProtectedRoute>
              <ResultDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-quizzes"
          element={
            <ProtectedRoute roles={['TEACHER', 'ADMIN']}>
              <TeacherQuizzes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-quizzes/new"
          element={
            <ProtectedRoute roles={['TEACHER', 'ADMIN']}>
              <QuizEditor />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-quizzes/:id/edit"
          element={
            <ProtectedRoute roles={['TEACHER', 'ADMIN']}>
              <QuizEditor />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-quizzes/:id/results"
          element={
            <ProtectedRoute roles={['TEACHER', 'ADMIN']}>
              <QuizResults />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/quizzes" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
