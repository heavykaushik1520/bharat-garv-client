import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import banner1 from '../assets/banner/banner-1.avif'
import banner2 from '../assets/banner/image.webp'
import HeroCountdown from './HeroCountdown'
import { useLanguage } from '../context/LanguageContext'

const SLIDE_CONTENT = [
  {
    id: 1,
    src: banner2,
    en: {
      alt: 'India Has Stories',
      heading: 'India Has Stories.\nHow Many Do You Know?',
      subheading:
        'Discover the history, archaeology and culture that surround you.',
    },
    hi: {
      alt: 'भारत के पास अनगिनत कहानियाँ हैं',
      heading: 'भारत के पास अनगिनत कहानियाँ हैं।\nआप उनमें से कितनी जानते हैं?',
      subheading:
        'आइए, अपने आसपास के इतिहास, पुरातत्त्व और संस्कृति को जानें।',
    },
    mr: {
      alt: 'भारताकडे आहेत सांगण्यासारख्या असंख्य गोष्टी',
      heading:
        'भारताकडे आहेत सांगण्यासारख्या असंख्य गोष्टी…\nतुम्हाला त्यांपैकी किती माहीत आहेत?',
      subheading:
        'आपल्या सभोवताली असलेला इतिहास, पुरातत्त्व आणि संस्कृती जाणून घेऊया.',
    },
  },
  {
    id: 2,
    src: banner1,
    en: {
      alt: 'Heritage challenge',
      heading: '6 videos. 60 questions.\nCan you crack the heritage challenge?',
      subheading:
        'Watch → Learn → Answer → Get Your Certificate\nContent in English, Hindi, Marathi and Sign Language\nStandards 5th - 9th | FREE Participation',
    },
    hi: {
      alt: 'विरासत की चुनौती',
      heading: '6 वीडियो। 60 सवाल। क्या आप इस विरासत की चुनौती को पूरा कर सकते हैं?',
      subheading:
        'देखें → सीखें → जवाब दें → प्रमाणपत्र पाएँ\nशैक्षणिक सामग्री अंग्रेज़ी, हिंदी, मराठी और सांकेतिक भाषा (Sign Language) में उपलब्ध है।\nकक्षा 5 से 9वीं तक | भागीदारी पूरी तरह निःशुल्क',
    },
    mr: {
      alt: 'ऐतिहासिक वारशाचे आव्हान',
      heading: '६ व्हिडिओ. ६० प्रश्न.\nऐतिहासिक वारशाचं हे आव्हान तुम्ही पूर्ण करू शकता का?',
      subheading:
        'पाहा → शिका → उत्तरं द्या → प्रमाणपत्र मिळवा\nशैक्षणिक साहित्य इंग्रजी, हिंदी, मराठी आणि सांकेतिक भाषेत (Sign Language) उपलब्ध.\nइयत्ता ५ वी ते ९ वी | सहभाग पूर्णपणे विनामूल्य',
    },
  },
]

const AUTO_MS = 6000

function HeroCarousel() {
  const { language } = useLanguage()
  const langKey = ['en', 'hi', 'mr'].includes(language.code) ? language.code : 'en'
  const isIndic = langKey === 'hi' || langKey === 'mr'

  const slides = useMemo(
    () =>
      SLIDE_CONTENT.map((slide) => ({
        id: slide.id,
        src: slide.src,
        ...slide[langKey],
      })),
    [langKey]
  )

  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [progress, setProgress] = useState(0)
  const [animKey, setAnimKey] = useState(0)
  const touchStartX = useRef(null)
  const frameRef = useRef(null)
  const sectionRef = useRef(null)
  const startedAt = useRef(performance.now())
  const [showScrollCue, setShowScrollCue] = useState(true)

  const goTo = useCallback((next) => {
    setIndex((current) => {
      const total = SLIDE_CONTENT.length
      const value = (next + total) % total
      return value
    })
    setProgress(0)
    setAnimKey((key) => key + 1)
    startedAt.current = performance.now()
  }, [])

  const next = useCallback(() => goTo(index + 1), [goTo, index])
  const prev = useCallback(() => goTo(index - 1), [goTo, index])

  useEffect(() => {
    setAnimKey((key) => key + 1)
  }, [langKey])

  useEffect(() => {
    if (paused) return undefined

    const tick = (now) => {
      const elapsed = now - startedAt.current
      const ratio = Math.min(elapsed / AUTO_MS, 1)
      setProgress(ratio)

      if (ratio >= 1) {
        setIndex((current) => (current + 1) % SLIDE_CONTENT.length)
        setProgress(0)
        setAnimKey((key) => key + 1)
        startedAt.current = now
      }

      frameRef.current = requestAnimationFrame(tick)
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [paused, index])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight') next()
      if (event.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [next, prev])

  useEffect(() => {
    const node = sectionRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowScrollCue(entry.isIntersecting && entry.intersectionRatio > 0.55)
      },
      { threshold: [0.55, 0.75, 1] }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const scrollToContent = useCallback(() => {
    const target = document.getElementById('about')
    if (!target) return
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const onTouchStart = (event) => {
    touchStartX.current = event.changedTouches[0].clientX
  }

  const onTouchEnd = (event) => {
    if (touchStartX.current == null) return
    const delta = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 48) {
      if (delta < 0) next()
      else prev()
    }
    touchStartX.current = null
  }

  return (
    <section
      ref={sectionRef}
      className="hero-banner relative h-dvh w-full overflow-hidden bg-ink"
      aria-roledescription="carousel"
      aria-label="Home banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false)
        startedAt.current = performance.now() - progress * AUTO_MS
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false)
          startedAt.current = performance.now() - progress * AUTO_MS
        }
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="relative h-full w-full">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index
          return (
            <figure
              key={slide.id}
              className={[
                'absolute inset-0 m-0 transition-opacity duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                active ? 'opacity-100' : 'pointer-events-none opacity-0',
              ].join(' ')}
              aria-hidden={!active}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                className={[
                  'hero-banner__image h-full w-full object-cover object-center will-change-transform',
                  active ? 'is-active' : '',
                ].join(' ')}
                draggable={false}
              />

              {slide.heading && active && (
                <figcaption
                  key={`${slide.id}-${langKey}-${animKey}`}
                  className="absolute inset-0 flex items-center justify-center px-5 pt-20 pb-36 text-center sm:px-8 sm:pt-24 sm:pb-40 md:px-12 md:pb-44"
                >
                  <div
                    className={[
                      'hero-banner__copy mx-auto w-full text-white',
                      isIndic
                        ? 'max-w-[40rem] md:max-w-[46rem]'
                        : 'max-w-[36rem] md:max-w-[44rem]',
                    ].join(' ')}
                  >
                    <span className="hero-banner__rule hero-banner__rule--center" aria-hidden="true" />

                    <h1
                      className={[
                        'hero-banner__heading font-display font-semibold tracking-tight text-white whitespace-pre-line text-balance',
                        isIndic ? 'hero-banner__heading--hi' : '',
                      ].join(' ')}
                    >
                      {slide.heading}
                    </h1>

                    <p
                      className={[
                        'hero-banner__sub mx-auto mt-3 whitespace-pre-line text-white/92 sm:mt-4 md:mt-5',
                        isIndic ? 'hero-banner__sub--hi' : '',
                      ].join(' ')}
                    >
                      {slide.subheading}
                    </p>
                  </div>
                </figcaption>
              )}
            </figure>
          )
        })}
      </div>

      {index === 0 ? (
        <div className="hero-countdown-anchor">
          <HeroCountdown />
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 grid grid-cols-[1fr_auto_1fr] items-end gap-2 px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-7 lg:px-16 xl:px-20">
        <div className="pointer-events-auto flex items-center gap-2 justify-self-start">
          {slides.map((slide, slideIndex) => {
            const active = slideIndex === index
            return (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to slide ${slideIndex + 1}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => goTo(slideIndex)}
                className={[
                  'relative h-1.5 overflow-hidden rounded-full transition-all duration-300',
                  active ? 'w-11 bg-white/25 sm:w-14' : 'w-2 bg-white/40 hover:bg-white/70',
                ].join(' ')}
              >
                {active && (
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-white transition-[width] duration-100 ease-linear"
                    style={{ width: `${progress * 100}%` }}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div className="justify-self-center pb-0.5 sm:pb-1">
          {showScrollCue ? (
            <button
              type="button"
              aria-label="Scroll to content below"
              onClick={scrollToContent}
              className="hero-scroll-cue pointer-events-auto"
            >
              <ChevronDown className="hero-scroll-cue__icon h-4 w-4 sm:h-[1.15rem] sm:w-[1.15rem]" />
            </button>
          ) : null}
        </div>

        <div className="pointer-events-auto flex items-center gap-2 justify-self-end">
          <CarouselButton label="Previous slide" onClick={prev}>
            <ChevronLeft />
          </CarouselButton>
          <CarouselButton label="Next slide" onClick={next}>
            <ChevronRight />
          </CarouselButton>
        </div>
      </div>
    </section>
  )
}

function CarouselButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/20 text-white backdrop-blur-md transition duration-300 hover:scale-105 hover:border-white/45 hover:bg-black/35 sm:h-10 sm:w-10"
    >
      {children}
    </button>
  )
}

function ChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14.5 6.5 9 12l5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9.5 6.5 15 12l-5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronDown({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      aria-hidden="true"
    >
      <path d="M6.5 9.5 12 15l5.5-5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default HeroCarousel
