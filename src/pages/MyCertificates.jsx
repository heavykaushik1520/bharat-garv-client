import { Link } from 'react-router-dom'
import ProfileCertificates from '../components/ProfileCertificates'
import { useLanguage } from '../context/LanguageContext'

function MyCertificates() {
  const { t } = useLanguage()

  return (
    <section className="relative w-full overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_48%,#f8fafc_100%)]">
      <div className="relative mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              Bharat Garv
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">
              {t.profileCertificatesTitle}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">
              {t.profileCertificatesBody}
            </p>
          </div>
          <Link
            to="/profile"
            className="inline-flex shrink-0 items-center justify-center rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition hover:border-brand/40 hover:text-brand"
          >
            {t.profileSettings}
          </Link>
        </div>

        <ProfileCertificates standalone />
      </div>
    </section>
  )
}

export default MyCertificates
