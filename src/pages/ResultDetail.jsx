import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { resultsApi } from '../api/results'
import Spinner from '../components/Spinner'
import Alert from '../components/Alert'

export default function ResultDetail() {
  const { id } = useParams()
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    resultsApi
      .getById(id)
      .then(setResult)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />
  if (error) {
    return (
      <div className="container">
        <Alert>{error}</Alert>
      </div>
    )
  }
  if (!result) return null

  const passed = result.passed
  const mins = result.timeTakenSeconds ? Math.floor(result.timeTakenSeconds / 60) : 0
  const secs = result.timeTakenSeconds ? result.timeTakenSeconds % 60 : 0

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>{result.quizTitle}</h1>
          <p>Result summary and answer breakdown.</p>
        </div>
        <div className="btn-row">
          <Link className="btn btn-outline" to="/results">
            All results
          </Link>
          <Link className="btn btn-outline" to={`/quizzes/${result.quizId}/leaderboard`}>
            Leaderboard
          </Link>
        </div>
      </div>

      <div className={`score-hero ${passed ? 'pass' : 'fail'}`}>
        <div className="num">{result.percentage?.toFixed(1)}%</div>
        <div className="details">
          <div>
            <strong>
              {result.scoreObtained} / {result.totalMarks}
            </strong>{' '}
            marks obtained
          </div>
          <div>
            Status: <strong>{passed ? 'Passed' : 'Not passed'}</strong>
          </div>
          <div>
            Time taken:{' '}
            <strong>
              {mins}m {secs}s
            </strong>
          </div>
        </div>
      </div>

      <div className="section-title">Answer breakdown</div>
      {result.answerDetails?.map((ans, idx) => (
        <div className="question-card" key={ans.questionId}>
          <div className="qnum">Question {idx + 1}</div>
          <h3>{ans.questionText}</h3>
          <div className="btn-row" style={{ marginBottom: 10 }}>
            <span className={`badge ${ans.isCorrect ? 'badge-pass' : 'badge-fail'}`}>
              {ans.isCorrect ? 'Correct' : 'Incorrect'}
            </span>
            <span className="badge badge-inactive">
              {ans.marksObtained}/{ans.marks} marks
            </span>
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', margin: 0 }}>
            Your answer: <strong>{ans.selectedAnswer || '—'}</strong>
            {!ans.isCorrect && (
              <>
                {' '}
                &nbsp;·&nbsp; Correct answer: <strong>{ans.correctAnswer}</strong>
              </>
            )}
          </p>
        </div>
      ))}
    </div>
  )
}
