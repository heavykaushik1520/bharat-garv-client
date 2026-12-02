import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  downloadMyCertificate,
  listMyCertificates,
  regenerateMyCertificate,
} from '../api/client'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'
import { ButtonBusy, InlineLoader } from './Loader'

function formatCertificateDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
}

function ProfileCertificates({ standalone = false }) {
  const { t } = useLanguage()
  const { showSuccess, showError } = useToast()
  const [certificates, setCertificates] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyKey, setBusyKey] = useState('')

  const loadCertificates = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true)
      try {
        const response = await listMyCertificates()
        setCertificates(Array.isArray(response.data) ? response.data : [])
      } catch (error) {
        if (!silent) setCertificates([])
        showError(
          t.profileCertificatesLoadErrorTitle,
          error.message || t.profileCertificatesLoadErrorBody
        )
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [showError, t.profileCertificatesLoadErrorBody, t.profileCertificatesLoadErrorTitle]
  )

  useEffect(() => {
    loadCertificates()
  }, [loadCertificates])

  const onDownload = async (certificate) => {
    const key = `download-${certificate.programId}`
    if (busyKey) return
    setBusyKey(key)
    try {
      await downloadMyCertificate(certificate.programId, certificate.certificateCode)
      showSuccess(
        t.programCertificateDownloadSuccessTitle,
        t.programCertificateDownloadSuccessBody
      )
    } catch (error) {
      showError(
        t.programCertificateDownloadErrorTitle,
        error.message || t.programCertificateDownloadErrorBody
      )
    } finally {
      setBusyKey('')
    }
  }

  const onRegenerate = async (certificate) => {
    const key = `regen-${certificate.programId}`
    if (busyKey) return
    setBusyKey(key)
    try {
      await regenerateMyCertificate(certificate.programId, certificate.certificateCode)
      await loadCertificates({ silent: true })
      showSuccess(t.profileCertificateRegenSuccessTitle, t.profileCertificateRegenSuccessBody)
    } catch (error) {
      showError(
        t.profileCertificateRegenErrorTitle,
        error.message || t.profileCertificateRegenErrorBody
      )
    } finally {
      setBusyKey('')
    }
  }

  return (
    <section
      id="certificates"
      className={
        standalone
          ? 'mt-6'
          : 'mt-6 scroll-mt-28 rounded-2xl border border-line bg-white/90 p-5 shadow-[0_12px_36px_rgba(107,32,77,0.06)] sm:p-7'
      }
    >
      {!standalone ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              Bharat Garv
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-brand-deep sm:text-2xl">
              {t.profileCertificatesTitle}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
              {t.profileCertificatesBody}
            </p>
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="mt-8 py-6">
          <InlineLoader label={t.profileCertificatesLoading} className="justify-center" />
        </div>
      ) : null}

      {!loading && certificates.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface/60 px-5 py-8 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            {t.profileCertificatesEmptyTitle}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            {t.profileCertificatesEmptyBody}
          </p>
          <Link
            to="/competition"
            className="mt-5 inline-flex items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-deep"
          >
            {t.profileCertificatesGoCompete}
          </Link>
        </div>
      ) : null}

      {!loading && certificates.length > 0 ? (
        <ul className="mt-6 space-y-4">
          {certificates.map((certificate) => {
            const downloadBusy = busyKey === `download-${certificate.programId}`
            const regenBusy = busyKey === `regen-${certificate.programId}`
            const disabled = Boolean(busyKey)

            return (
              <li
                key={`${certificate.programId}-${certificate.certificateCode}`}
                className="rounded-2xl border border-brand/15 bg-[linear-gradient(180deg,#ffffff_0%,#faf7f9_100%)] p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                      {t.programCertificateTitle}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold tracking-tight text-brand-deep sm:text-xl">
                      {certificate.programHeading}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted sm:text-sm">
                      <span>
                        {t.programCertificateId}:{' '}
                        <span className="font-medium text-ink">{certificate.certificateCode}</span>
                      </span>
                      <span>
                        {t.programCertificateDate}:{' '}
                        <span className="font-medium text-ink">
                          {formatCertificateDate(certificate.issuedAt)}
                        </span>
                      </span>
                      <span>
                        {certificate.emailed
                          ? t.profileCertificateEmailedBadge
                          : t.profileCertificateEmailPendingBadge}
                      </span>
                    </div>
                    <p className="mt-2 truncate text-sm text-muted">
                      {String(certificate.fullName || '').toUpperCase()}
                      {certificate.schoolName ? ` · ${certificate.schoolName}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">
                    <button
                      type="button"
                      onClick={() => onDownload(certificate)}
                      disabled={disabled}
                      className="inline-flex min-w-[160px] items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(107,32,77,0.18)] transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {downloadBusy ? (
                        <ButtonBusy label={t.programCertificateDownloading} />
                      ) : (
                        t.programCertificateDownload
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRegenerate(certificate)}
                      disabled={disabled}
                      className="inline-flex min-w-[160px] items-center justify-center rounded-full border border-brand/30 bg-white px-5 py-2.5 text-sm font-semibold text-brand-deep transition hover:border-brand hover:bg-brand/5 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {regenBusy ? (
                        <ButtonBusy label={t.profileCertificateRegenerating} />
                      ) : (
                        t.profileCertificateRegenerate
                      )}
                    </button>
                    {certificate.programSlug ? (
                      <Link
                        to={`/programs/${certificate.programSlug}`}
                        className="inline-flex min-w-[160px] items-center justify-center rounded-full border border-line px-5 py-2.5 text-sm font-medium text-muted transition hover:border-brand/40 hover:text-brand"
                      >
                        {t.profileCertificateOpenProgram}
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}

export default ProfileCertificates
