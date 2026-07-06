import { useEffect, useState } from 'react'
import { usersApi } from '../api/users'
import { useAuth } from '../context/AuthContext'
import RoleBadge from '../components/RoleBadge'
import Spinner from '../components/Spinner'
import Alert from '../components/Alert'

const ROLES = ['STUDENT', 'TEACHER', 'ADMIN']

export default function AdminUsers() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterRole, setFilterRole] = useState('')

  const load = async (role) => {
    setLoading(true)
    setError('')
    try {
      const data = role ? await usersApi.getByRole(role) : await usersApi.getAll()
      setUsers(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(filterRole)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterRole])

  const handleRoleChange = async (id, role) => {
    try {
      await usersApi.updateRole(id, role)
      load(filterRole)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return
    try {
      await usersApi.remove(id)
      load(filterRole)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p>Manage accounts and roles.</p>
        </div>
        <select
          style={{ width: 180 }}
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <Spinner />
      ) : (
        <table>
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Quizzes taken</th>
              <th>Quizzes created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className={u.username === me?.username ? 'me' : ''}>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>
                  <RoleBadge role={u.role} />
                </td>
                <td>{u.totalQuizzesTaken}</td>
                <td>{u.totalQuizzesCreated}</td>
                <td>
                  <div className="btn-row">
                    <select
                      style={{ width: 130 }}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      disabled={u.username === me?.username}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(u.id)}
                      disabled={u.username === me?.username}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
