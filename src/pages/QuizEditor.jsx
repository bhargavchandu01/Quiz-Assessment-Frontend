import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { quizzesApi } from '../api/quizzes'
import { questionsApi } from '../api/questions'
import Spinner from '../components/Spinner'
import Alert from '../components/Alert'

const emptyQuestion = {
  questionText: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctAnswer: 'A',
  marks: 5,
  questionOrder: 1,
}

export default function QuizEditor() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()

  const [quiz, setQuiz] = useState({
    title: '',
    description: '',
    timeLimitMinutes: 30,
    passingScore: 60,
    isActive: true,
  })
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState(null)

  const [questionForm, setQuestionForm] = useState(emptyQuestion)
  const [editingQuestionId, setEditingQuestionId] = useState(null)
  const [showQuestionForm, setShowQuestionForm] = useState(false)

  const load = async () => {
    if (isNew) return
    setLoading(true)
    try {
      const data = await quizzesApi.getById(id)
      setQuiz(data)
      const qs = await questionsApi.getByQuiz(id)
      setQuestions(qs)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleQuizChange = (e) => {
    const { name, value, type, checked } = e.target
    setQuiz({ ...quiz, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSaveQuiz = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setFieldErrors(null)
    try {
      const payload = {
        ...quiz,
        timeLimitMinutes: Number(quiz.timeLimitMinutes),
        passingScore: Number(quiz.passingScore),
      }
      if (isNew) {
        const created = await quizzesApi.create(payload)
        navigate(`/my-quizzes/${created.id}/edit`, { replace: true })
      } else {
        const updated = await quizzesApi.update(id, payload)
        setQuiz(updated)
      }
    } catch (err) {
      setError(err.message)
      setFieldErrors(err.fieldErrors)
    } finally {
      setSaving(false)
    }
  }

  const handleQuestionChange = (e) => {
    const { name, value } = e.target
    setQuestionForm({ ...questionForm, [name]: value })
  }

  const openNewQuestionForm = () => {
    setEditingQuestionId(null)
    setQuestionForm({ ...emptyQuestion, questionOrder: questions.length + 1 })
    setShowQuestionForm(true)
  }

  const openEditQuestionForm = (q) => {
    setEditingQuestionId(q.id)
    setQuestionForm({
      questionText: q.questionText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctAnswer: q.correctAnswer || 'A',
      marks: q.marks,
      questionOrder: q.questionOrder,
    })
    setShowQuestionForm(true)
  }

  const handleQuestionSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setFieldErrors(null)
    try {
      const payload = {
        ...questionForm,
        marks: Number(questionForm.marks),
        questionOrder: Number(questionForm.questionOrder),
      }
      if (editingQuestionId) {
        await questionsApi.update(editingQuestionId, payload)
      } else {
        await questionsApi.add(id, payload)
      }
      setShowQuestionForm(false)
      const qs = await questionsApi.getByQuiz(id)
      setQuestions(qs)
    } catch (err) {
      setError(err.message)
      setFieldErrors(err.fieldErrors)
    }
  }

  const handleDeleteQuestion = async (qid) => {
    if (!window.confirm('Delete this question?')) return
    try {
      await questionsApi.remove(qid)
      const qs = await questionsApi.getByQuiz(id)
      setQuestions(qs)
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <Spinner />

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>{isNew ? 'Create quiz' : `Edit: ${quiz.title}`}</h1>
          <p>Set up quiz details, then add questions.</p>
        </div>
      </div>

      <Alert>{error}</Alert>

      <div className="card" style={{ marginBottom: 24 }}>
        <form onSubmit={handleSaveQuiz}>
          <div className="form-group">
            <label>Title</label>
            <input name="title" value={quiz.title} onChange={handleQuizChange} required />
            {fieldErrors?.title && <div className="field-error">{fieldErrors.title}</div>}
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={quiz.description || ''} onChange={handleQuizChange} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Time limit (minutes)</label>
              <input
                type="number"
                min="1"
                name="timeLimitMinutes"
                value={quiz.timeLimitMinutes ?? ''}
                onChange={handleQuizChange}
              />
            </div>
            <div className="form-group">
              <label>Passing score (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                name="passingScore"
                value={quiz.passingScore ?? ''}
                onChange={handleQuizChange}
              />
            </div>
          </div>

          {!isNew && (
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  name="isActive"
                  checked={!!quiz.isActive}
                  onChange={handleQuizChange}
                />
                Active (visible to students)
              </label>
            </div>
          )}

          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isNew ? 'Create quiz' : 'Save changes'}
          </button>
        </form>
      </div>

      {!isNew && (
        <>
          <div className="page-header">
            <div>
              <h2 style={{ fontSize: 18, margin: 0 }}>Questions ({questions.length})</h2>
            </div>
            <button className="btn btn-primary btn-sm" onClick={openNewQuestionForm}>
              + Add question
            </button>
          </div>

          {showQuestionForm && (
            <div className="card" style={{ marginBottom: 20 }}>
              <form onSubmit={handleQuestionSubmit}>
                <div className="form-group">
                  <label>Question text</label>
                  <textarea
                    name="questionText"
                    value={questionForm.questionText}
                    onChange={handleQuestionChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Option A</label>
                    <input name="optionA" value={questionForm.optionA} onChange={handleQuestionChange} required />
                  </div>
                  <div className="form-group">
                    <label>Option B</label>
                    <input name="optionB" value={questionForm.optionB} onChange={handleQuestionChange} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Option C</label>
                    <input name="optionC" value={questionForm.optionC} onChange={handleQuestionChange} required />
                  </div>
                  <div className="form-group">
                    <label>Option D</label>
                    <input name="optionD" value={questionForm.optionD} onChange={handleQuestionChange} required />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Correct answer</label>
                    <select
                      name="correctAnswer"
                      value={questionForm.correctAnswer}
                      onChange={handleQuestionChange}
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Marks</label>
                    <input
                      type="number"
                      min="1"
                      name="marks"
                      value={questionForm.marks}
                      onChange={handleQuestionChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Question order</label>
                  <input
                    type="number"
                    min="1"
                    name="questionOrder"
                    value={questionForm.questionOrder}
                    onChange={handleQuestionChange}
                  />
                </div>

                <div className="btn-row">
                  <button className="btn btn-primary">
                    {editingQuestionId ? 'Save question' : 'Add question'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowQuestionForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {questions.length === 0 ? (
            <div className="empty-state">
              <h3>No questions yet</h3>
              <p>Add your first question above.</p>
            </div>
          ) : (
            questions
              .slice()
              .sort((a, b) => (a.questionOrder ?? 0) - (b.questionOrder ?? 0))
              .map((q, idx) => (
                <div className="question-card" key={q.id}>
                  <div className="qnum">
                    Question {idx + 1} · {q.marks} marks
                  </div>
                  <h3>{q.questionText}</h3>
                  <div className="option-list">
                    {['A', 'B', 'C', 'D'].map((k) => (
                      <div
                        className={`option ${q.correctAnswer === k ? 'correct' : ''}`}
                        key={k}
                        style={{ cursor: 'default' }}
                      >
                        <span className="key">{k}</span>
                        {q[`option${k}`]}
                      </div>
                    ))}
                  </div>
                  <div className="btn-row" style={{ marginTop: 12 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => openEditQuestionForm(q)}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteQuestion(q.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
          )}
        </>
      )}
    </div>
  )
}
