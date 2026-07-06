import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { resultsApi } from '../api/results'
import Spinner from '../components/Spinner'
import Alert from '../components/Alert'

export default function MyResults() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    resultsApi
      .getMine()
      .then(setResults)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>My results</h1>
          <p>Your quiz attempt history.</p>
        </div>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <Spinner />
      ) : results.length === 0 ? (
        <div className="empty-state">
          <h3>No attempts yet</h3>
          <p>Take a quiz to see your results here.</p>
          <Link className="btn btn-primary" to="/quizzes" style={{ marginTop: 12 }}>
            Browse quizzes
          </Link>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Quiz</th>
              <th>Score</th>
              <th>Status</th>
              <th>Submitted</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.id}>
                <td>{r.quizTitle}</td>
                <td>
                  {r.status === 'IN_PROGRESS'
                    ? '—'
                    : `${r.scoreObtained}/${r.totalMarks} (${r.percentage?.toFixed(0)}%)`}
                </td>
                <td>
                  {r.status === 'IN_PROGRESS' ? (
                    <span className="badge badge-inactive">In progress</span>
                  ) : (
                    <span className={`badge ${r.passed ? 'badge-pass' : 'badge-fail'}`}>
                      {r.passed ? 'Passed' : 'Failed'}
                    </span>
                  )}
                </td>
                <td>{r.submittedAt ? new Date(r.submittedAt).toLocaleString() : '—'}</td>
                <td>
                  {r.status !== 'IN_PROGRESS' && (
                    <Link className="btn btn-outline btn-sm" to={`/results/${r.id}`}>
                      View
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
