import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container">
      <div className="empty-state">
        <h3>Page not found</h3>
        <p>The page you're looking for doesn't exist.</p>
        <Link className="btn btn-primary" to="/quizzes" style={{ marginTop: 12 }}>
          Go to quizzes
        </Link>
      </div>
    </div>
  )
}
