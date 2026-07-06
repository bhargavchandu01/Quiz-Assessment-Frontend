import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import RoleBadge from './RoleBadge'

export default function Navbar() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="mark">Q</span>
        Quiz Platform
      </div>

      <nav className="navbar-links">
        <NavLink to="/quizzes" end>
          Quizzes
        </NavLink>

        {role === 'STUDENT' && <NavLink to="/results">My Results</NavLink>}

        {(role === 'TEACHER' || role === 'ADMIN') && (
          <NavLink to="/my-quizzes">My Quizzes</NavLink>
        )}

        {role === 'ADMIN' && <NavLink to="/admin/users">Users</NavLink>}
      </nav>

      <div className="navbar-user">
        <span className="who">
          <strong>{user.username}</strong>
        </span>
        <RoleBadge role={role} />
        <button className="btn btn-outline btn-sm" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </header>
  )
}
