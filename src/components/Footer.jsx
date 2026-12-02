import { Link, NavLink } from 'react-router-dom'
import footerLogo from '../assets/logo/BG white logo.png'
import footerBg from '../assets/ui-images/footer-bg-img.avif'
import { scrollPageToTop } from './ScrollToTop'
import { useLanguage } from '../context/LanguageContext'

const CONTACT_EMAIL = 'info@bharatgarv.com'

function Footer() {
  const { t } = useLanguage()
  const year = new Date().getFullYear()

  const menuLinks = [
    { to: '/', label: t.navHome, end: true },
    { to: '/competition', label: t.navCompetition, end: false },
    { to: '/contact', label: t.navContact, end: false },
  ]

  return (
    <footer className="site-footer relative mt-auto overflow-hidden text-white">
      <img
        src={footerBg}
        alt=""
        aria-hidden="true"
        className="site-footer__image absolute inset-0 h-full w-full object-cover object-center"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 sm:pb-10 sm:pt-16 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr_1fr] md:gap-12 lg:gap-16">
          <div>
            <Link
              to="/"
              aria-label="Bharat Garv home"
              onClick={() => scrollPageToTop()}
              className="inline-flex rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-black/40"
            >
              <img
                src={footerLogo}
                alt="भारत गर्व"
                className="h-12 w-auto max-w-[230px] object-contain object-left sm:h-14"
              />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70 sm:text-base">
              {t.footerTagline}
            </p>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-gold">
              {t.footerExplore}
            </h2>
            <nav aria-label={t.footerExplore} className="mt-5 flex flex-col gap-3">
              {menuLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => scrollPageToTop()}
                  className={({ isActive }) =>
                    [
                      'w-fit text-sm font-medium transition-colors duration-300',
                      isActive ? 'text-gold' : 'text-white/80 hover:text-white',
                    ].join(' ')
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-gold">
              {t.footerContact}
            </h2>
            <div className="mt-5 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
                  {t.email}
                </p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-1.5 inline-block text-base font-medium text-gold transition hover:text-white"
                >
                  {CONTACT_EMAIL}
                </a>
              </div>

              <Link
                to="/contact"
                onClick={() => scrollPageToTop()}
                className="inline-flex text-sm font-semibold text-white/85 underline decoration-white/25 underline-offset-4 transition hover:text-gold hover:decoration-gold/50"
              >
                {t.footerWriteToUs}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 sm:mt-14">
          <p className="text-xs text-white/50 sm:text-sm">
            © {year} Bharat Garv. {t.footerRights}
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
