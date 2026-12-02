let youtubeApiPromise = null

export function loadYoutubeIframeApi() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('YouTube API is only available in the browser'))
  }

  if (window.YT?.Player) {
    return Promise.resolve(window.YT)
  }

  if (youtubeApiPromise) return youtubeApiPromise

  youtubeApiPromise = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previous === 'function') previous()
      if (window.YT?.Player) resolve(window.YT)
      else reject(new Error('YouTube API failed to initialize'))
    }

    const existing = document.querySelector('script[data-youtube-iframe-api="true"]')
    if (existing) return

    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.dataset.youtubeIframeApi = 'true'
    script.onerror = () => reject(new Error('Could not load YouTube API'))
    document.head.appendChild(script)
  })

  return youtubeApiPromise
}

export function extractYoutubeId(url = '') {
  const value = String(url || '')
  const match = value.match(
    /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  )
  return match?.[1] || null
}
