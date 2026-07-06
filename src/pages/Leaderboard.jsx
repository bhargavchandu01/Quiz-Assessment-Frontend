import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { resultsApi } from '../api/results'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'
import Alert from '../components/Alert'

const rankClass = (idx) => (idx === 0 ? 'rank-1' : idx === 1 ? 'rank-2' : idx === 2 ? 'rank-3' : '')

export default function Leaderboard() {
  const { id } = useParams()
  const { user } = useAuth()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    resultsApi
      .getLeaderboard(id)
      .then(setEntries)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Leaderboard</h1>
          <p>Top scores for this quiz.</p>
        </div>
        <Link className="btn btn-outline" to="/quizzes">
          Back to quizzes
        </Link>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <Spinner />
      ) : entries.length === 0 ? (
        <div className="empty-state">
          <h3>No results yet</h3>
          <p>Be the first to complete this quiz.</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Student</th>
              <th>Score</th>
              <th>Time taken</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, idx) => (
              <tr key={entry.id} className={entry.studentUsername === user?.username ? 'me' : ''}>
                <td className={`rank ${rankClass(idx)}`}>#{idx + 1}</td>
                <td>{entry.studentUsername}</td>
                <td>
                  {entry.scoreObtained}/{entry.totalMarks} ({entry.percentage?.toFixed(0)}%)
                </td>
                <td>
                  {entry.timeTakenSeconds
                    ? `${Math.floor(entry.timeTakenSeconds / 60)}m ${entry.timeTakenSeconds % 60}s`
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
