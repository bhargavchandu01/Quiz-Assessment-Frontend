import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { quizzesApi } from '../api/quizzes'
import Spinner from '../components/Spinner'
import Alert from '../components/Alert'

export default function QuizList() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [keyword, setKeyword] = useState('')

  const loadQuizzes = async (searchKeyword) => {
    setLoading(true)
    setError('')
    try {
      const data = searchKeyword
        ? await quizzesApi.search(searchKeyword)
        : await quizzesApi.getActive()
      setQuizzes(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQuizzes()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    loadQuizzes(keyword.trim())
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Available quizzes</h1>
          <p>Pick a quiz to test your knowledge.</p>
        </div>
        <form className="btn-row" onSubmit={handleSearch}>
          <input
            style={{ minWidth: 220 }}
            placeholder="Search quizzes…"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button className="btn btn-outline" type="submit">
            Search
          </button>
        </form>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <Spinner />
      ) : quizzes.length === 0 ? (
        <div className="empty-state">
          <h3>No quizzes found</h3>
          <p>Try a different search term, or check back later.</p>
        </div>
      ) : (
        <div className="grid">
          {quizzes.map((quiz) => (
            <div className="card card-quiz" key={quiz.id}>
              <h3>{quiz.title}</h3>
              <p>{quiz.description || 'No description provided.'}</p>
              <div className="card-quiz-meta">
                <span>{quiz.timeLimitMinutes ?? '—'} min</span>
                <span>{quiz.questionCount ?? '—'} questions</span>
                <span>{quiz.totalMarks ?? '—'} marks</span>
                <span>Pass {quiz.passingScore ?? '—'}%</span>
              </div>
              <div className="btn-row">
                <Link className="btn btn-primary btn-sm" to={`/quizzes/${quiz.id}/take`}>
                  Start quiz
                </Link>
                <Link className="btn btn-outline btn-sm" to={`/quizzes/${quiz.id}/leaderboard`}>
                  Leaderboard
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
