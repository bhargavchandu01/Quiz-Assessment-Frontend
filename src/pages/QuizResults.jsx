import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { resultsApi } from '../api/results'
import { quizzesApi } from '../api/quizzes'
import Spinner from '../components/Spinner'
import Alert from '../components/Alert'

export default function QuizResults() {
  const { id } = useParams()
  const [quiz, setQuiz] = useState(null)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([quizzesApi.getById(id), resultsApi.getByQuiz(id)])
      .then(([quizData, resultData]) => {
        setQuiz(quizData)
        setResults(resultData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />

  const completed = results.filter((r) => r.status !== 'IN_PROGRESS')
  const passCount = completed.filter((r) => r.passed).length
  const avgScore =
    completed.length > 0
      ? (completed.reduce((sum, r) => sum + (r.percentage || 0), 0) / completed.length).toFixed(1)
      : '—'

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Results: {quiz?.title}</h1>
          <p>All student attempts for this quiz.</p>
        </div>
        <Link className="btn btn-outline" to="/my-quizzes">
          Back to my quizzes
        </Link>
      </div>

      <Alert>{error}</Alert>

      <div className="grid" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="qnum">Attempts</div>
          <h3 style={{ margin: 0 }}>{results.length}</h3>
        </div>
        <div className="card">
          <div className="qnum">Passed</div>
          <h3 style={{ margin: 0 }}>
            {passCount}/{completed.length || 0}
          </h3>
        </div>
        <div className="card">
          <div className="qnum">Average score</div>
          <h3 style={{ margin: 0 }}>{avgScore === '—' ? '—' : `${avgScore}%`}</h3>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="empty-state">
          <h3>No attempts yet</h3>
          <p>Results will appear here once students take this quiz.</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Score</th>
              <th>Status</th>
              <th>Time taken</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.id}>
                <td>{r.studentUsername}</td>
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
                <td>
                  {r.timeTakenSeconds
                    ? `${Math.floor(r.timeTakenSeconds / 60)}m ${r.timeTakenSeconds % 60}s`
                    : '—'}
                </td>
                <td>{r.submittedAt ? new Date(r.submittedAt).toLocaleString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
