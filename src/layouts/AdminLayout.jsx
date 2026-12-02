import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../context/AdminAuthContext'
import { useToast } from '../context/ToastContext'

const ADMIN_LINKS = [
  { to: '/admin/analytics', label: 'Analytics' },
  { to: '/admin/students', label: 'Students' },
  { to: '/admin/schools', label: 'Schools' },
  { to: '/admin/programs', label: 'Programs' },
]

function AdminLayout() {
  const navigate = useNavigate()
  const { admin, logout } = useAdminAuth()
  const { showSuccess } = useToast()

  const onLogout = () => {
    logout()
    showSuccess('Signed out', 'You have been signed out of the admin panel.')
    navigate('/admin/signin', { replace: true })
  }

  return (
    <div className="flex min-h-dvh bg-surface text-ink md:h-dvh md:overflow-hidden">
      <aside className="hidden w-60 shrink-0 border-r border-line bg-white md:sticky md:top-0 md:flex md:h-dvh md:flex-col">
        <div className="border-b border-line px-5 py-5">
          <p className="font-display text-lg font-semibold text-brand-deep">Admin Panel</p>
          <p className="mt-1 text-xs text-muted">Bharat Garv CMS</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {ADMIN_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                [
                  'rounded-lg px-3 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-brand/10 text-brand-deep'
                    : 'text-muted hover:bg-neutral-50 hover:text-ink',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="space-y-3 border-t border-line p-4">
          {admin ? (
            <div>
              <p className="truncate text-sm font-semibold text-ink">{admin.name}</p>
              <p className="truncate text-xs text-muted">{admin.email}</p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={onLogout}
            className="w-full rounded-lg border border-line px-3 py-2 text-left text-sm font-medium text-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            Sign out
          </button>
          <Link to="/" className="block text-sm font-medium text-muted transition hover:text-brand">
            ← Back to website
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col md:min-h-0 md:overflow-y-auto">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="min-w-0">
            <p className="font-display text-base font-semibold text-ink md:hidden">Admin Panel</p>
            <p className="hidden text-sm text-muted md:block">Manage content safely</p>
            {admin ? (
              <p className="truncate text-xs text-muted md:hidden">{admin.email}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <nav className="flex gap-2 overflow-x-auto md:hidden">
              {ADMIN_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    [
                      'whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium',
                      isActive ? 'bg-brand text-white' : 'bg-surface text-muted',
                    ].join(' ')
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-full border border-line px-3 py-1.5 text-sm font-medium text-muted transition hover:border-rose-200 hover:text-rose-700 md:hidden"
            >
              Sign out
            </button>
            <Link
              to="/"
              className="rounded-full border border-line px-3 py-1.5 text-sm font-medium text-muted transition hover:border-brand/30 hover:text-brand md:hidden"
            >
              Website
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
