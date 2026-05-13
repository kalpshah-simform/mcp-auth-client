import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../auth/auth.store'

export function AppLayout() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logoutAndClear = useAuthStore((state) => state.logoutAndClear)

  async function handleLogout() {
    await logoutAndClear()
    navigate('/login')
  }

  return (
    <div className="shell">
      <header className="shell-header">
        <h1>Centx Auth</h1>
        <nav className="shell-nav">
          <Link to="/profile">Profile</Link>
          <Link to="/change-password">Change Password</Link>
        </nav>
        <div className="shell-user">
          <span>{user?.email ?? 'Guest'}</span>
          <button onClick={handleLogout} type="button">
            Logout
          </button>
        </div>
      </header>
      <main className="shell-main">
        <Outlet />
      </main>
    </div>
  )
}
