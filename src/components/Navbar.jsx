import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import logo from '../assets/logo/BG logo H.avif'
import { scrollPageToTop } from './ScrollToTop'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'

const EASE = 'duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'

function Navbar() {
  const navigate = useNavigate()
  const { t, language, languages, setLanguageByCode } = useLanguage()
  const { user, isAuthenticated, logout } = useAuth()
  const { showSuccess } = useToast()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const shellRef = useRef(null)

  const navLinks = [
    { to: '/', label: t.navHome, end: true },
    { to: '/competition', label: t.navCompetition, end: false },
    { to: '/contact', label: t.navContact, end: false },
  ]

  const selectLanguage = (code) => {
    setLanguageByCode(code)
    setLanguageOpen(false)
  }

  const onSignOut = () => {
    logout()
    setProfileOpen(false)
    setLanguageOpen(false)
    setMobileOpen(false)
    showSuccess(t.signedOutTitle, t.signedOutMessage)
    navigate('/', { replace: true })
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!shellRef.current?.contains(event.target)) {
        setProfileOpen(false)
        setLanguageOpen(false)
      }
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setProfileOpen(false)
        setLanguageOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const desktopLinkClass = ({ isActive }) =>
    [
      'link-draw relative mx-2 inline-flex items-center pb-1 pt-1 text-sm font-medium transition-colors',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:ring-offset-2',
      isActive ? 'is-active text-brand' : 'text-neutral-700 hover:text-neutral-900',
    ].join(' ')

  const mobileLinkClass = ({ isActive }) =>
    [
      'flex items-center justify-between border-b border-white/10 py-3.5 font-display text-[2.15rem] leading-none tracking-tight transition-colors sm:text-4xl',
      isActive ? 'text-gold' : 'text-white hover:text-gold/90',
    ].join(' ')

  return (
    <header ref={shellRef} className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className={[
          'pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/15 to-transparent',
          EASE,
          scrolled ? 'opacity-0' : 'opacity-100',
        ].join(' ')}
      />

      <div
        className={[
          'relative mx-3 mt-3 max-w-6xl rounded-full border px-4 py-2 sm:mx-4 sm:px-5 lg:mx-auto',
          'transition-[max-width,margin,padding,background-color,border-radius,box-shadow,border-color,backdrop-filter]',
          EASE,
          scrolled
            ? 'border-black/10 bg-white/90 shadow-[0_10px_36px_rgba(18,18,18,0.12),0_2px_8px_rgba(18,18,18,0.05)] backdrop-blur-xl'
            : 'border-black/5 bg-white/80 shadow-[0_8px_30px_rgba(18,18,18,0.08),0_2px_8px_rgba(18,18,18,0.04)] backdrop-blur-xl',
        ].join(' ')}
      >
        <div className="grid grid-cols-[1fr_auto] items-center gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6">
          <div className="justify-self-start">
            <Link
              to="/"
              aria-label="Bharat Garv home"
              className="flex shrink-0 items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
              onClick={() => {
                setMobileOpen(false)
                scrollPageToTop()
              }}
            >
              <img
                src={logo}
                alt="भारत गर्व"
                className={[
                  'w-auto max-w-[200px] object-contain object-left transition-[height]',
                  EASE,
                  scrolled ? 'h-10 md:h-11' : 'h-11 md:h-12',
                ].join(' ')}
              />
            </Link>
          </div>

          <nav className="hidden items-center justify-center gap-x-1 xl:gap-x-2 lg:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={desktopLinkClass}
                onClick={() => scrollPageToTop()}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="justify-self-end">
            <div className="hidden items-center gap-2 lg:flex">
              <div className="relative">
                <button
                  type="button"
                  aria-label={t.languageChoice || 'Language'}
                  aria-expanded={languageOpen}
                  aria-haspopup="listbox"
                  onClick={() => {
                    setLanguageOpen((open) => !open)
                    setProfileOpen(false)
                  }}
                  className={[
                    'group inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:ring-offset-2',
                    languageOpen
                      ? 'border-brand/25 bg-brand text-white shadow-sm'
                      : 'border-brand/15 bg-brand/[0.06] text-brand-deep hover:border-brand/30 hover:bg-brand/[0.1]',
                  ].join(' ')}
                >
                  <GlobeIcon className={languageOpen ? 'text-gold' : 'text-brand'} />
                  <span className="min-w-[3.25rem] text-left tracking-wide">{language.nativeLabel}</span>
                  <ChevronDownIcon
                    className={[
                      'transition-transform duration-300',
                      languageOpen ? 'rotate-180 text-white/80' : 'text-brand/55',
                    ].join(' ')}
                  />
                </button>

                {languageOpen && (
                  <div
                    role="listbox"
                    aria-label={t.languageChoice || 'Language'}
                    className="animate-panel absolute right-0 top-[calc(100%+10px)] z-30 w-44 overflow-hidden rounded-2xl border border-brand/10 bg-white p-1.5 shadow-[0_12px_30px_rgba(107,32,77,0.14)]"
                  >
                    {languages.map((item) => {
                      const selected = item.code === language.code
                      return (
                        <button
                          key={item.code}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => selectLanguage(item.code)}
                          className={[
                            'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition',
                            selected
                              ? 'bg-brand text-white'
                              : 'text-neutral-700 hover:bg-brand/[0.06] hover:text-brand-deep',
                          ].join(' ')}
                        >
                          <span className="font-medium">{item.nativeLabel}</span>
                          <span
                            className={[
                              'rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]',
                              selected ? 'bg-white/15 text-gold' : 'bg-brand/[0.08] text-brand/70',
                            ].join(' ')}
                          >
                            {item.short}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Open profile menu"
                  aria-expanded={profileOpen}
                  onClick={() => {
                    setProfileOpen((open) => !open)
                    setLanguageOpen(false)
                  }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white shadow-sm transition hover:bg-brand-deep"
                >
                  <ProfileIcon />
                </button>

                {profileOpen && (
                  <div className="animate-panel absolute right-0 top-[calc(100%+10px)] z-30 w-60 overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_12px_30px_rgba(18,18,18,0.12)]">
                    <div className="border-b border-line px-4 py-3">
                      <p className="text-sm font-semibold text-ink">
                        {isAuthenticated ? user.fullName : t.guestUser}
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {isAuthenticated ? user.email : t.signInHint}
                      </p>
                    </div>
                    <div className="py-1">
                      {isAuthenticated ? (
                        <>
                          <ProfileAction
                            label={t.profileSettings}
                            to="/profile"
                            accent
                            onNavigate={() => setProfileOpen(false)}
                          />
                          <ProfileAction
                            label={t.profileCertificatesTitle}
                            to="/certificates"
                            onNavigate={() => setProfileOpen(false)}
                          />
                          <ProfileAction label={t.signOut} onNavigate={onSignOut} />
                        </>
                      ) : (
                        <>
                          <ProfileAction
                            label={t.signIn}
                            to="/signin"
                            accent
                            onNavigate={() => setProfileOpen(false)}
                          />
                          <ProfileAction
                            label={t.signUp}
                            to="/signup"
                            onNavigate={() => setProfileOpen(false)}
                          />
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-neutral-800 transition-colors lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] flex h-dvh w-full flex-col bg-[linear-gradient(165deg,#6B204D_0%,#6B204D_55%,#C49C23_145%)] lg:hidden">
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <Link
              to="/"
              aria-label="Bharat Garv home"
              className="flex items-center"
              onClick={() => {
                setMobileOpen(false)
                scrollPageToTop()
              }}
            >
              <img
                src={logo}
                alt="भारत गर्व"
                className="h-11 w-auto max-w-[180px] object-contain object-left brightness-0 invert"
              />
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <nav aria-label="Mobile">
              <ul className="relative mt-6 space-y-1 px-6 sm:mt-8 sm:px-8">
                {navLinks.map((link, index) => (
                  <li
                    key={link.to}
                    className="mobile-nav-item"
                    style={{ animationDelay: `${80 + index * 70}ms` }}
                  >
                    <NavLink
                      to={link.to}
                      end={link.end}
                      className={mobileLinkClass}
                      onClick={() => {
                        setMobileOpen(false)
                        scrollPageToTop()
                      }}
                    >
                      <span>{link.label}</span>
                      <ArrowUpRightIcon className="opacity-50" />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-auto border-t border-white/10 px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8">
              <div className="mb-4">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
                  {t.languageChoice || 'Language'}
                </p>
                <div
                  role="listbox"
                  aria-label={t.languageChoice || 'Language'}
                  className="grid grid-cols-3 gap-2"
                >
                  {languages.map((item) => {
                    const selected = item.code === language.code
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => selectLanguage(item.code)}
                        className={[
                          'flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-3 text-center transition',
                          selected
                            ? 'border-gold/50 bg-gold text-brand-deep shadow-[0_8px_20px_rgba(196,156,35,0.28)]'
                            : 'border-white/15 bg-white/10 text-white hover:border-white/30 hover:bg-white/15',
                        ].join(' ')}
                      >
                        <span className="text-sm font-semibold leading-none">{item.nativeLabel}</span>
                        <span
                          className={[
                            'text-[10px] font-semibold uppercase tracking-[0.14em]',
                            selected ? 'text-brand-deep/70' : 'text-white/55',
                          ].join(' ')}
                        >
                          {item.short}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
              {isAuthenticated ? (
                <div className="grid gap-2">
                  <Link
                    to="/profile"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-4 py-3.5 text-sm font-semibold text-white"
                    onClick={() => {
                      setMobileOpen(false)
                      scrollPageToTop()
                    }}
                  >
                    <ProfileIcon />
                    {t.profileSettings}
                  </Link>
                  <Link
                    to="/certificates"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white"
                    onClick={() => {
                      setMobileOpen(false)
                      scrollPageToTop()
                    }}
                  >
                    {t.profileCertificatesTitle}
                  </Link>
                  <button
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-3 text-sm font-semibold text-white"
                    onClick={onSignOut}
                  >
                    {t.signOut}
                  </button>
                </div>
              ) : (
                <div className="grid gap-2">
                  <Link
                    to="/signin"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-4 py-3.5 text-sm font-semibold text-white"
                    onClick={() => {
                      setMobileOpen(false)
                      scrollPageToTop()
                    }}
                  >
                    <ProfileIcon />
                    {t.signIn}
                  </Link>
                  <Link
                    to="/signup"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-3 text-sm font-semibold text-white"
                    onClick={() => {
                      setMobileOpen(false)
                      scrollPageToTop()
                    }}
                  >
                    {t.signUp}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function ProfileAction({ label, accent = false, to, onNavigate }) {
  const className = [
    'block w-full px-4 py-2.5 text-left text-sm transition hover:bg-neutral-50',
    accent ? 'font-semibold text-brand' : 'text-neutral-600 hover:text-neutral-900',
  ].join(' ')

  if (to) {
    return (
      <Link
        to={to}
        className={className}
        onClick={() => {
          scrollPageToTop()
          onNavigate?.()
        }}
      >
        {label}
      </Link>
    )
  }

  return (
    <button type="button" className={className} onClick={onNavigate}>
      {label}
    </button>
  )
}

function ChevronDownIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={['h-3.5 w-3.5 shrink-0', className].filter(Boolean).join(' ')}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M5 7.5 10 12.5 15 7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function GlobeIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={['h-4 w-4 shrink-0', className].filter(Boolean).join(' ')}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.25" />
      <path d="M3.75 12h16.5M12 3.75c2.4 2.6 2.4 13.9 0 16.5M12 3.75c-2.4 2.6-2.4 13.9 0 16.5" strokeLinecap="round" />
    </svg>
  )
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19.2c1.6-3 4-4.5 6.5-4.5s4.9 1.5 6.5 4.5" strokeLinecap="round" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  )
}

function ArrowUpRightIcon({ className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={['shrink-0', className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  )
}

export default Navbar
