export default function RoleBadge({ role }) {
  const cls =
    role === 'ADMIN' ? 'badge-admin' : role === 'TEACHER' ? 'badge-teacher' : 'badge-student'
  return <span className={`badge ${cls}`}>{role}</span>
}
