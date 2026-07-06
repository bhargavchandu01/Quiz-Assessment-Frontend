import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { quizzesApi } from '../api/quizzes'
import { questionsApi } from '../api/questions'
import { resultsApi } from '../api/results'
import Spinner from '../components/Spinner'
import Alert from '../components/Alert'

const OPTION_KEYS = ['A', 'B', 'C', 'D']

export default function QuizTake() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [quiz, setQuiz] = useState(null)
  const [questions, setQuestions] = useState([])
  const [resultId, setResultId] = useState(null)
  const [answers, setAnswers] = useState({})
  const [current, setCurrent] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(null)

  const startedRef = useRef(false)
  const startTimeRef = useRef(Date.now())

  const submitQuiz = useCallback(
    async (payloadAnswers) => {
      if (submitting) return
      setSubmitting(true)
      setError('')
      try {
        const timeTakenSeconds = Math.round((Date.now() - startTimeRef.current) / 1000)
        const result = await resultsApi.submit({
          quizId: Number(id),
          resultId,
          answers: payloadAnswers,
          timeTakenSeconds,
        })
        navigate(`/results/${result.id}`, { replace: true })
      } catch (err) {
        setError(err.message)
        setSubmitting(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, resultId, submitting]
  )

  // Load quiz + questions + start an attempt (once)
  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    const init = async () => {
      setLoading(true)
      setError('')
      try {
        const [quizData, questionData, startResult] = await Promise.all([
          quizzesApi.getById(id),
          questionsApi.getByQuiz(id),
          resultsApi.start(id),
        ])
        setQuiz(quizData)
        setQuestions(questionData)
        setResultId(startResult.id)
        startTimeRef.current = Date.now()
        if (quizData.timeLimitMinutes) {
          setSecondsLeft(quizData.timeLimitMinutes * 60)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    init()
  }, [id])

  // Countdown timer — auto-submits when it hits zero
  useEffect(() => {
    if (secondsLeft === null) return
    if (secondsLeft <= 0) {
      submitQuiz(answers)
      return
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft])

  const handleSelect = (questionId, key) => {
    setAnswers((prev) => ({ ...prev, [questionId]: key }))
  }

  const handleManualSubmit = () => {
    submitQuiz(answers)
  }

  if (loading) return <Spinner />

  if (error && !quiz) {
    return (
      <div className="container">
        <Alert>{error}</Alert>
      </div>
    )
  }

  const total = questions.length
  const answeredCount = Object.keys(answers).length
  const q = questions[current]
  const minutes = secondsLeft !== null ? Math.floor(secondsLeft / 60) : null
  const seconds = secondsLeft !== null ? secondsLeft % 60 : null
  const isLowTime = secondsLeft !== null && secondsLeft <= 60

  return (
    <div className="container">
      <div className="quiz-take-header">
        <div>
          <h1 style={{ marginBottom: 2 }}>{quiz.title}</h1>
          <p style={{ color: 'var(--ink-soft)', fontSize: 14 }}>
            Question {current + 1} of {total} · {answeredCount} answered
          </p>
        </div>
        {secondsLeft !== null && (
          <div className={`timer-chip ${isLowTime ? 'low' : ''}`}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
        )}
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${total ? (answeredCount / total) * 100 : 0}%` }}
        />
      </div>

      <Alert>{error}</Alert>

      {q && (
        <div className="question-card">
          <div className="qnum">Question {current + 1}</div>
          <h3>{q.questionText}</h3>
          <div className="option-list">
            {OPTION_KEYS.map((key) => {
              const optionText = q[`option${key}`]
              if (!optionText) return null
              const selected = answers[q.id] === key
              return (
                <label className={`option ${selected ? 'selected' : ''}`} key={key}>
                  <span className="key">{key}</span>
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    checked={selected}
                    onChange={() => handleSelect(q.id, key)}
                  />
                  {optionText}
                </label>
              )
            })}
          </div>
        </div>
      )}

      <div className="quiz-nav">
        {questions.map((question, idx) => (
          <button
            key={question.id}
            className={`qdot ${answers[question.id] ? 'answered' : ''} ${
              idx === current ? 'current' : ''
            }`}
            onClick={() => setCurrent(idx)}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      <div className="btn-row" style={{ justifyContent: 'space-between' }}>
        <button
          className="btn btn-outline"
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={current === 0}
        >
          Previous
        </button>

        {current < total - 1 ? (
          <button className="btn btn-primary" onClick={() => setCurrent((c) => c + 1)}>
            Next
          </button>
        ) : (
          <button className="btn btn-primary" onClick={handleManualSubmit} disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit quiz'}
          </button>
        )}
      </div>
    </div>
  )
}
