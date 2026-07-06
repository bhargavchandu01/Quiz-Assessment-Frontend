import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Wrap a page element with this to require authentication,
 * and optionally restrict to a set of roles.
 *
 * <ProtectedRoute roles={['TEACHER', 'ADMIN']}>
 *   <TeacherQuizzes />
 * </ProtectedRoute>
 */
export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, role } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to="/quizzes" replace />
  }

  return children
}
