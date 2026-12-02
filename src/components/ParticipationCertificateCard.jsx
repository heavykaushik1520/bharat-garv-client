import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { downloadProgramCertificate } from '../api/client'
import { ButtonBusy } from './Loader'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'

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

function formatGrade(standard) {
  const n = Number(standard)
  if (!Number.isFinite(n)) return String(standard ?? '')
  const v = n % 100
  if (v >= 11 && v <= 13) return `${n}th`
  switch (n % 10) {
    case 1:
      return `${n}st`
    case 2:
      return `${n}nd`
    case 3:
      return `${n}rd`
    default:
      return `${n}th`
  }
}

function buildParticipationLine(certificate) {
  return `student of ${certificate.schoolName}, Grade : ${formatGrade(certificate.standard)}, Division: ${certificate.division} for participating in the "${certificate.programHeading}" Competition organised under the Bharat Garv Initiative.`
}

function ParticipationCertificateCard({ programId, certificate }) {
  const { t } = useLanguage()
  const { showSuccess, showError } = useToast()
  const [downloading, setDownloading] = useState(false)

  const participationLine = useMemo(
    () => (certificate ? buildParticipationLine(certificate) : ''),
    [certificate]
  )

  if (!certificate) return null

  const onDownload = async () => {
    if (downloading) return
    setDownloading(true)
    try {
      await downloadProgramCertificate(programId, certificate.certificateCode)
      showSuccess(t.programCertificateDownloadSuccessTitle, t.programCertificateDownloadSuccessBody)
    } catch (error) {
      showError(
        t.programCertificateDownloadErrorTitle,
        error.message || t.programCertificateDownloadErrorBody
      )
    } finally {
      setDownloading(false)
    }
  }

  return (
    <section
      id="participation-certificate"
      className="animate-panel mb-6 overflow-hidden rounded-3xl border border-brand/20 bg-white shadow-[0_16px_40px_rgba(107,32,77,0.08)]"
    >
      <div className="border-b border-brand/10 px-5 py-5 sm:px-8 sm:py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
          Bharat Garv
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-brand-deep sm:text-3xl">
          {t.programCertificateTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          {certificate.emailed
            ? t.programCertificateEmailedReady
            : t.programCertificateEmailPendingBody}
        </p>
      </div>

      <div className="px-5 py-6 sm:px-8 sm:py-7">
        <div className="rounded-2xl border border-line/80 bg-surface/70 px-5 py-6 text-center sm:px-8">
          <p className="text-sm text-muted">{t.programCertificatePresentedTo}</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-brand-deep sm:text-3xl">
            {String(certificate.fullName || '').toUpperCase()}
          </p>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-ink sm:text-[15px] sm:leading-7">
            {participationLine}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted">
            <span>
              {t.programCertificateDate}: {formatCertificateDate(certificate.issuedAt)}
            </span>
            <span>
              {t.programCertificateId}: {certificate.certificateCode}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onDownload}
            disabled={downloading}
            className="inline-flex min-w-[220px] items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(107,32,77,0.2)] transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {downloading ? (
              <ButtonBusy label={t.programCertificateDownloading} />
            ) : (
              t.programCertificateDownload
            )}
          </button>
          <Link
            to="/certificates"
            className="inline-flex min-w-[220px] items-center justify-center rounded-full border border-brand/30 bg-white px-6 py-3 text-sm font-semibold text-brand-deep transition hover:border-brand hover:bg-brand/5"
          >
            {t.profileCertificatesTitle}
          </Link>
        </div>
      </div>
    </section>
  )
}

export default ParticipationCertificateCard
