import { useEffect, useId, useRef, useState } from 'react'
import { extractYoutubeId, loadYoutubeIframeApi } from '../utils/youtubeApi'

const SEEK_TOLERANCE_SECONDS = 2.5
const POLL_MS = 500
const REPORT_EVERY_MS = 4000

function MandatoryYoutubePlayer({
  youtubeUrl,
  title,
  initialProgress = null,
  canTrack = false,
  onProgress,
  onCompleted,
  labels,
}) {
  const reactId = useId().replace(/:/g, '')
  const containerId = `yt-player-${reactId}`
  const playerRef = useRef(null)
  const maxWatchedRef = useRef(Number(initialProgress?.maxWatchedSeconds || 0))
  const durationRef = useRef(Number(initialProgress?.durationSeconds || 0))
  const completedRef = useRef(Boolean(initialProgress?.isCompleted))
  const lastReportAtRef = useRef(0)
  const pollRef = useRef(null)
  const onProgressRef = useRef(onProgress)
  const onCompletedRef = useRef(onCompleted)

  useEffect(() => {
    onProgressRef.current = onProgress
  }, [onProgress])

  useEffect(() => {
    onCompletedRef.current = onCompleted
  }, [onCompleted])

  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const initiallyCompleted = Boolean(initialProgress?.isCompleted)
  const [watchPercent, setWatchPercent] = useState(
    initiallyCompleted ? 100 : Number(initialProgress?.watchPercent || 0)
  )
  const [completed, setCompleted] = useState(initiallyCompleted)

  useEffect(() => {
    const isDone = Boolean(initialProgress?.isCompleted)
    maxWatchedRef.current = Number(initialProgress?.maxWatchedSeconds || 0)
    durationRef.current = Number(initialProgress?.durationSeconds || 0)
    completedRef.current = isDone
    setCompleted(isDone)
    // Once completed for this candidate, progress stays finished — never re-count on rewatch.
    setWatchPercent(isDone ? 100 : Number(initialProgress?.watchPercent || 0))
  }, [
    initialProgress?.maxWatchedSeconds,
    initialProgress?.durationSeconds,
    initialProgress?.watchPercent,
    initialProgress?.isCompleted,
  ])

  useEffect(() => {
    let destroyed = false
    const videoId = extractYoutubeId(youtubeUrl)

    if (!videoId) {
      setError(labels.unavailable)
      return undefined
    }

    setError('')
    setReady(false)

    const syncProgress = async ({ ended = false, forceReport = false } = {}) => {
      // First completion is enough — rewatch is free playback with a locked 100% bar.
      if (completedRef.current) {
        setWatchPercent(100)
        setCompleted(true)
        return
      }

      const player = playerRef.current
      if (!player || typeof player.getCurrentTime !== 'function') return

      let currentTime = 0
      let duration = durationRef.current
      try {
        currentTime = Number(player.getCurrentTime()) || 0
        duration = Number(player.getDuration()) || duration
      } catch {
        return
      }

      if (duration > 0) durationRef.current = duration

      // Block skipping ahead of legitimately watched time (first watch only).
      if (currentTime > maxWatchedRef.current + SEEK_TOLERANCE_SECONDS) {
        try {
          player.seekTo(maxWatchedRef.current, true)
        } catch {
          // ignore seek failures
        }
        currentTime = maxWatchedRef.current
      } else if (currentTime > maxWatchedRef.current) {
        maxWatchedRef.current = currentTime
      }

      if (ended && duration > 0) {
        maxWatchedRef.current = Math.max(maxWatchedRef.current, duration)
      }

      const percent =
        duration > 0
          ? Math.max(0, Math.min(100, Math.floor((maxWatchedRef.current / duration) * 100)))
          : 0
      setWatchPercent(percent)

      const reachedEnd =
        ended || (duration > 0 && maxWatchedRef.current >= duration * 0.95)

      const now = Date.now()
      const shouldReport =
        canTrack &&
        duration > 0 &&
        (forceReport || ended || reachedEnd || now - lastReportAtRef.current >= REPORT_EVERY_MS)

      if (shouldReport && typeof onProgressRef.current === 'function') {
        lastReportAtRef.current = now
        try {
          const result = await onProgressRef.current({
            currentTime: maxWatchedRef.current,
            duration,
            ended: Boolean(ended || reachedEnd),
          })
          if (result?.isCompleted) {
            completedRef.current = true
            setCompleted(true)
            setWatchPercent(100)
            onCompletedRef.current?.(result)
          } else if (typeof result?.watchPercent === 'number') {
            setWatchPercent(result.watchPercent)
          }
        } catch {
          // Keep local UX even if a progress ping fails; submit still checks server.
        }
      } else if (reachedEnd && !canTrack) {
        setWatchPercent(100)
      }
    }

    loadYoutubeIframeApi()
      .then((YT) => {
        if (destroyed) return

        playerRef.current = new YT.Player(containerId, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (destroyed) return
              setReady(true)
              try {
                const duration = Number(playerRef.current.getDuration()) || 0
                if (duration > 0) durationRef.current = duration
              } catch {
                // ignore
              }
              // Keep completed UI stable if this section was already finished.
              if (completedRef.current) {
                setWatchPercent(100)
                setCompleted(true)
              }
            },
            onStateChange: (event) => {
              if (destroyed) return
              if (completedRef.current) {
                setWatchPercent(100)
                return
              }
              if (event.data === YT.PlayerState.ENDED) {
                syncProgress({ ended: true, forceReport: true })
              }
            },
            onError: () => {
              if (!destroyed) setError(labels.unavailable)
            },
          },
        })

        pollRef.current = window.setInterval(() => {
          if (completedRef.current) {
            // No further progress counting after first completion.
            return
          }
          const state = playerRef.current?.getPlayerState?.()
          if (state === YT.PlayerState.PLAYING || state === YT.PlayerState.PAUSED) {
            syncProgress()
          }
        }, POLL_MS)
      })
      .catch(() => {
        if (!destroyed) setError(labels.unavailable)
      })

    return () => {
      destroyed = true
      if (pollRef.current) {
        window.clearInterval(pollRef.current)
        pollRef.current = null
      }
      try {
        playerRef.current?.destroy?.()
      } catch {
        // ignore
      }
      playerRef.current = null
    }
  }, [canTrack, containerId, labels.unavailable, youtubeUrl])

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-line bg-ink/95 aspect-video">
        {error ? (
          <div className="flex h-full items-center justify-center px-4 text-center text-sm text-white/70">
            {error}
          </div>
        ) : (
          <div id={containerId} className="h-full w-full" title={title} />
        )}
      </div>

      <div className="rounded-xl border border-line bg-surface/60 px-3.5 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-ink">
            {completed ? labels.completed : labels.watchRequired}
          </p>
          <p className="text-sm font-semibold text-brand">{completed ? 100 : watchPercent}%</p>
        </div>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-line">
          <div
            className={[
              'h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
              completed ? 'bg-emerald-500' : 'bg-brand',
            ].join(' ')}
            style={{ width: `${completed ? 100 : watchPercent}%` }}
          />
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-muted">
          {!ready && !error
            ? labels.loading
            : completed
              ? labels.unlocked
              : canTrack
                ? labels.keepWatching
                : labels.signInToTrack}
        </p>
      </div>
    </div>
  )
}

export default MandatoryYoutubePlayer
