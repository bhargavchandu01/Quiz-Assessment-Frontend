import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { quizzesApi } from '../api/quizzes'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'
import Alert from '../components/Alert'

export default function TeacherQuizzes() {
  const { role } = useAuth()
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = role === 'ADMIN' ? await quizzesApi.getAllIncludingInactive() : await quizzesApi.getMine()
      setQuizzes(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleToggle = async (id) => {
    try {
      await quizzesApi.toggleActive(id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quiz and all its questions? This cannot be undone.')) return
    try {
      await quizzesApi.remove(id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>{role === 'ADMIN' ? 'All quizzes' : 'My quizzes'}</h1>
          <p>Create, edit, and manage quiz content.</p>
        </div>
        <Link className="btn btn-primary" to="/my-quizzes/new">
          + New quiz
        </Link>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <Spinner />
      ) : quizzes.length === 0 ? (
        <div className="empty-state">
          <h3>No quizzes yet</h3>
          <p>Create your first quiz to get started.</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Questions</th>
              <th>Time limit</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map((quiz) => (
              <tr key={quiz.id}>
                <td>{quiz.title}</td>
                <td>{quiz.questionCount ?? 0}</td>
                <td>{quiz.timeLimitMinutes ?? '—'} min</td>
                <td>
                  <span className={`badge ${quiz.isActive ? 'badge-active' : 'badge-inactive'}`}>
                    {quiz.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className="btn-row">
                    <Link className="btn btn-outline btn-sm" to={`/my-quizzes/${quiz.id}/edit`}>
                      Edit
                    </Link>
                    <Link className="btn btn-outline btn-sm" to={`/my-quizzes/${quiz.id}/results`}>
                      Results
                    </Link>
                    <button className="btn btn-outline btn-sm" onClick={() => handleToggle(quiz.id)}>
                      {quiz.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(quiz.id)}>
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
