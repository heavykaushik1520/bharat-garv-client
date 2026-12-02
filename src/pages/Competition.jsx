import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import celebrateIcon from '../assets/icon/Celebrate.png'
import participateIcon from '../assets/icon/Partcipate.png'
import watchLearnIcon from '../assets/icon/Watch learn.png'
import headerImage from '../assets/competetion/header-image-1.avif'
import howItWorksImage from '../assets/ui-images/competition-img-strip.avif'
import { listPublicPrograms } from '../api/client'
import CompetitionCountdown from '../components/CompetitionCountdown'
import { InlineLoader } from '../components/Loader'
import { getCompetitionGuide } from '../content/competitionGuide'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useRulesAcknowledgement } from '../hooks/useRulesAcknowledgement'
import { buildRulesPath } from '../utils/rulesAcknowledgement'

const CONTENT = {
  en: {
    header: {
      heading: 'Your Heritage Challenge Starts Here!',
      subheading:
        'Watch 6 Videos. Answer 60. Earn Your Certificate!\nContent in English, Hindi, Marathi and Sign Language',
      participate: 'Participate',
      participateLoading: 'Loading…',
      participateUnavailable: 'Programme opening soon',
      participateEnded: 'Programme has ended',
      participateOpensOn: 'Opens on {date}',
    },
    about: {
      title: 'Ancient Wonders of Mumbai Competition',
      subtitle: 'Discover Mumbai. Learn Its Stories. Take the Challenge.',
      paragraphs: [
        'On the occasion of World Heritage Week, this special quiz competition is being organised exclusively for students of Standards 5 to 9 in Brihanmumbai Municipal Corporation (BMC) schools. Join us as we explore the rich history of Mumbai and discover the stories behind its heritage. The last date to participate is 31 December 2026.',
        'The competition is designed to be inclusive. The learning videos are also available in Indian Sign Language (ISL), enabling people with hearing impairment to access the learning content and participate in the competition.',
      ],
      wantToParticipate: 'Want to Participate?',
      afterParticipate:
        'Through engaging audio-visual content, students travel back in time to discover fascinating stories from Mumbai’s past. They then build on what they have learned by participating in an online heritage quiz competition.',
    },
    howItWorksTitle: 'How It Works',
    countdown: {
      eyebrow: 'Closes 31 December 2026',
      title: 'Time Remaining',
      subtitle: 'Complete your heritage journey before the competition ends.',
      days: 'Days',
      hours: 'Hours',
      minutes: 'Mins',
      seconds: 'Secs',
      endedTitle: 'Competition Closed',
      endedMessage: 'This programme ended on 31 December 2026.',
    },
    cards: [
      {
        step: '01',
        title: 'Watch & Learn',
        description:
          "Explore Mumbai's heritage through engaging, age-appropriate videos with Indian Sign Language.",
        icon: watchLearnIcon,
      },
      {
        step: '02',
        title: 'Participate',
        description:
          'Take part in an online quiz with 60 questions based on the learning content.',
        icon: participateIcon,
      },
      {
        step: '03',
        title: 'Celebrate',
        description: 'Get recognised for your participation and performance.',
        icon: celebrateIcon,
      },
    ],
    more: {
      title: 'More Than a Competition',
      paragraphs: [
        'The aim is not just to test what students remember, but to make heritage interesting, interactive and meaningful. Through this experience, students can develop curiosity about Mumbai’s past, discover the heritage around them and understand why it deserves to be known, valued and preserved.',
      ],
      quote: '6 Videos. 60 Questions. One Journey Through Mumbai’s Heritage.',
    },
  },
  hi: {
    header: {
      heading: 'आपकी ऐतिहासिक विरासत को जानने की चुनौती यहीं से शुरू होती है!',
      subheading:
        '6 वीडियो देखें। 60 सवालों के जवाब दें। अपना प्रमाणपत्र पाएँ!\nशैक्षणिक सामग्री अंग्रेज़ी, हिंदी, मराठी और सांकेतिक भाषा (Sign Language) में उपलब्ध है।',
      participate: 'भाग लें',
      participateLoading: 'लोड हो रहा है…',
      participateUnavailable: 'कार्यक्रम जल्द खुलेगा',
      participateEnded: 'कार्यक्रम समाप्त हो चुका है',
      participateOpensOn: '{date} को खुलेगा',
    },
    about: {
      title: 'मुंबई का प्राचीन वास्तु वैभव – प्रश्नोत्तरी प्रतियोगिता',
      subtitle: 'मुंबई को जानें, उसके इतिहास से रूबरू हों और प्रतियोगिता में हिस्सा लें!',
      paragraphs: [
        'विश्व धरोहर सप्ताह के अवसर पर बृहन्मुंबई महानगरपालिका (BMC) के कक्षा 5वीं से 9वीं तक के विद्यार्थियों के लिए यह विशेष प्रश्नोत्तरी प्रतियोगिता आयोजित की गई है। आइए, अपनी मुंबई के समृद्ध इतिहास को जानें और इस रोचक प्रतियोगिता में हिस्सा लें। प्रतियोगिता में भाग लेने की अंतिम तिथि 31 दिसंबर 2026 है।',
        'इस प्रतियोगिता को समावेशी बनाने का विशेष ध्यान रखा गया है। सीखने के लिए उपलब्ध वीडियो भारतीय सांकेतिक भाषा (ISL) में भी दिए गए हैं, ताकि श्रवणबाधित व्यक्ति शैक्षणिक सामग्री को समझ सकें और प्रतियोगिता में भाग ले सकें।',
      ],
      wantToParticipate: 'भाग लेना चाहते हैं?',
      afterParticipate:
        'रोचक वीडियो के माध्यम से विद्यार्थी मुंबई के अतीत से जुड़ी दिलचस्प कहानियों और ऐतिहासिक पहलुओं को जान सकेंगे। इसके बाद वे इस जानकारी के आधार पर ऑनलाइन विरासत प्रश्नोत्तरी प्रतियोगिता में हिस्सा लेंगे।',
    },
    howItWorksTitle: 'प्रतियोगिता कैसे होगी?',
    countdown: {
      eyebrow: 'समाप्ति 31 दिसंबर 2026',
      title: 'शेष समय',
      subtitle: 'प्रतियोगिता समाप्त होने से पहले अपनी विरासत यात्रा पूरी करें।',
      days: 'दिन',
      hours: 'घंटे',
      minutes: 'मिनट',
      seconds: 'सेकंड',
      endedTitle: 'प्रतियोगिता समाप्त',
      endedMessage: 'यह कार्यक्रम 31 दिसंबर 2026 को समाप्त हो चुका है।',
    },
    cards: [
      {
        step: '01',
        title: 'देखें और सीखें',
        description:
          'भारतीय सांकेतिक भाषा से युक्त, विद्यार्थियों की उम्र के अनुरूप और रोचक वीडियो के माध्यम से मुंबई की विरासत को जानें।',
        icon: watchLearnIcon,
      },
      {
        step: '02',
        title: 'भाग लें',
        description:
          'सीखने के लिए उपलब्ध वीडियो की सामग्री पर आधारित 60 प्रश्नों वाली ऑनलाइन प्रश्नोत्तरी प्रतियोगिता में भाग लें।',
        icon: participateIcon,
      },
      {
        step: '03',
        title: 'अपनी भागीदारी का प्रमाण पाएँ',
        description: 'प्रतियोगिता में अपनी भागीदारी और प्रदर्शन के लिए पहचान प्राप्त करें।',
        icon: celebrateIcon,
      },
    ],
    more: {
      title: 'सिर्फ एक प्रतियोगिता नहीं',
      paragraphs: [
        'इस प्रतियोगिता का उद्देश्य सिर्फ यह देखना नहीं है कि विद्यार्थियों को कितनी बातें याद हैं। हमारा प्रयास है कि ऐतिहासिक विरासत को उनके लिए रोचक, मज़ेदार और समझने लायक बनाया जाए। इस अनुभव से विद्यार्थियों में मुंबई के अतीत को जानने की जिज्ञासा बढ़ेगी। वे अपने आसपास मौजूद ऐतिहासिक धरोहरों को पहचान सकेंगे और समझ पाएँगे कि उन्हें जानना, उनका सम्मान करना और उन्हें सँभालकर रखना क्यों ज़रूरी है।',
      ],
      quote: '6 वीडियो। 60 सवाल। मुंबई की विरासत को जानने का एक अनोखा सफर।',
    },
  },
  mr: {
    header: {
      heading: 'तुमच्या ऐतिहासिक वारशाला जाणून घेण्याचं आव्हान इथून सुरू होतं!',
      subheading:
        '६ व्हिडिओ पाहा. ६० प्रश्नांची उत्तरं द्या. प्रमाणपत्र मिळवा!\nशैक्षणिक साहित्य इंग्रजी, हिंदी, मराठी आणि सांकेतिक भाषेत (Sign Language) उपलब्ध.',
      participate: 'सहभागी व्हा',
      participateLoading: 'लोड होत आहे…',
      participateUnavailable: 'कार्यक्रम लवकरच उघडेल',
      participateEnded: 'कार्यक्रम संपला आहे',
      participateOpensOn: '{date} रोजी उघडेल',
    },
    about: {
      title: 'मुंबईतील प्राचीन वास्तु वैभव – प्रश्नमंजुषा स्पर्धा',
      subtitle: 'मुंबईला जाणून घ्या. तिचा इतिहास उलगडा. स्पर्धेत सहभागी व्हा!',
      paragraphs: [
        'जागतिक वारसा सप्ताहानिमित्त बृहन्मुंबई महानगरपालिकेच्या (BMC) इयत्ता ५ वी ते ९ वीच्या विद्यार्थ्यांसाठी ही खास प्रश्नमंजुषा स्पर्धा आयोजित केली आहे. चला, आपल्या मुंबईचा समृद्ध इतिहास जाणून घेऊया आणि या रंजक स्पर्धेत सहभागी होऊया. स्पर्धेत सहभागी होण्याची अंतिम तारीख ३१ डिसेंबर २०२६ आहे.',
        'ही स्पर्धा सर्वसमावेशक पद्धतीने आयोजित केली आहे. विद्यार्थ्यांना शिकण्यासाठीचे व्हिडिओ भारतीय सांकेतिक भाषेत (ISL) देखील उपलब्ध आहेत. त्यामुळे श्रवणदिव्यांग व्यक्तींनाही ही शैक्षणिक सामग्री समजून घेता येईल आणि स्पर्धेत सहभागी होता येईल.',
      ],
      wantToParticipate: 'सहभागी व्हायचे आहे?',
      afterParticipate:
        'रंजक दृक्-श्राव्य माध्यमांतून विद्यार्थ्यांना मुंबईच्या इतिहासातील अनेक रंजक कथा आणि ऐतिहासिक पैलू जाणून घेता येतील. या माध्यमातून मिळालेल्या ज्ञानाच्या आधारे त्यांना पुढे ऑनलाइन वारसा प्रश्नमंजुषा स्पर्धेत सहभागी होता येईल.',
    },
    howItWorksTitle: 'ही स्पर्धा कशी होणार?',
    countdown: {
      eyebrow: 'समाप्ती ३१ डिसेंबर २०२६',
      title: 'उरलेला वेळ',
      subtitle: 'स्पर्धा संपण्यापूर्वी तुमचा वारसा प्रवास पूर्ण करा.',
      days: 'दिवस',
      hours: 'तास',
      minutes: 'मिनिटे',
      seconds: 'सेकंद',
      endedTitle: 'स्पर्धा संपली',
      endedMessage: 'हा कार्यक्रम ३१ डिसेंबर २०२६ रोजी संपला आहे.',
    },
    cards: [
      {
        step: '01',
        title: 'पहा आणि शिका',
        description:
          'भारतीय सांकेतिक भाषेचा समावेश असलेल्या, विद्यार्थ्यांच्या वयोगटाला अनुरूप आणि रंजक व्हिडिओंच्या माध्यमातून मुंबईचा समृद्ध वारसा जाणून घ्या.',
        icon: watchLearnIcon,
      },
      {
        step: '02',
        title: 'सहभागी व्हा',
        description:
          'शिकण्यासाठी दिलेल्या व्हिडिओंमधील माहितीवर आधारित ६० प्रश्नांच्या ऑनलाइन प्रश्नमंजुषा स्पर्धेत सहभागी व्हा.',
        icon: participateIcon,
      },
      {
        step: '03',
        title: 'सहभागाचा आनंद साजरा करा',
        description: 'तुमच्या सहभागाची आणि कामगिरीची दखल घेतली जाईल.',
        icon: celebrateIcon,
      },
    ],
    more: {
      title: 'ही केवळ एक स्पर्धा नाही!',
      paragraphs: [
        'विद्यार्थ्यांना किती गोष्टी लक्षात राहिल्या आहेत, हे तपासणे एवढाच या स्पर्धेचा उद्देश नाही. ऐतिहासिक वारसा त्यांच्यासाठी रंजक, संवादात्मक आणि समजायला सोपा बनवणे, हा आमचा प्रयत्न आहे. या अनुभवातून विद्यार्थ्यांना मुंबईचा भूतकाळ जाणून घेण्याची उत्सुकता निर्माण होईल. आपल्या आजूबाजूला असलेल्या ऐतिहासिक वास्तू आणि वारशाची ओळख होईल. तसेच हा वारसा जाणून घेणे, त्याचे महत्त्व समजून घेणे आणि त्याचे जतन करणे का आवश्यक आहे, हेही कळेल.',
      ],
      quote: '६ व्हिडिओ. ६० प्रश्न. मुंबईचा ऐतिहासिक वारसा जाणून घेण्याचा एक अनोखा प्रवास!',
    },
  },
}

function Competition() {
  const { language } = useLanguage()
  const copy = CONTENT[language.code] || CONTENT.en
  const isIndic = language.code === 'hi' || language.code === 'mr'
  const faqs = useMemo(() => getCompetitionGuide(language.code).faqs, [language.code])
  const { isAuthenticated } = useAuth()
  const { acknowledged } = useRulesAcknowledgement()
  const [featuredProgram, setFeaturedProgram] = useState(null)
  const [programsLoading, setProgramsLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState(0)
  const [showStickyCta, setShowStickyCta] = useState(false)
  const heroCtaRef = useRef(null)

  const loadPrograms = useCallback(async () => {
    setProgramsLoading(true)
    try {
      const response = await listPublicPrograms({ limit: 5 })
      const programs = response.data || []
      const openProgram = programs.find((item) => item.isOpen || item.scheduleStatus === 'open')
      const upcomingProgram = programs.find((item) => item.scheduleStatus === 'upcoming')
      setFeaturedProgram(openProgram || upcomingProgram || programs[0] || null)
    } catch {
      setFeaturedProgram(null)
    } finally {
      setProgramsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPrograms()
  }, [loadPrograms])

  useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash
      if (hash !== '#participate' && hash !== '#faq') return
      window.setTimeout(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({
          behavior: 'smooth',
          block: hash === '#faq' ? 'start' : 'center',
        })
      }, 80)
    }
    scrollToHash()
    window.addEventListener('hashchange', scrollToHash)
    return () => window.removeEventListener('hashchange', scrollToHash)
  }, [])

  useEffect(() => {
    const target = heroCtaRef.current
    if (!target) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyCta(!entry.isIntersecting)
      },
      { threshold: 0, rootMargin: '-72px 0px 0px 0px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  const participateLink = useMemo(() => {
    if (!featuredProgram) {
      return {
        available: false,
        label: copy.header.participateUnavailable,
      }
    }

    const programHref = `/programs/${featuredProgram.slug || featuredProgram.id}`
    const status = featuredProgram.scheduleStatus
    const opensSource = featuredProgram.startsOn || featuredProgram.startsAt
    const opensLabel = opensSource
      ? new Date(
          /^\d{4}-\d{2}-\d{2}$/.test(String(opensSource))
            ? `${opensSource}T00:00:00.000Z`
            : opensSource,
        ).toLocaleDateString('en-IN', {
          timeZone: 'UTC',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : ''

    if (status === 'ended') {
      return {
        available: false,
        label: copy.header.participateEnded,
      }
    }

    if (status === 'upcoming') {
      return {
        available: false,
        label: copy.header.participateUnavailable,
        hint: copy.header.participateOpensOn.replace('{date}', opensLabel || 'soon'),
      }
    }

    if (!acknowledged) {
      return {
        available: true,
        to: buildRulesPath(programHref),
        state: undefined,
        label: copy.header.participate,
      }
    }
    if (!isAuthenticated) {
      return {
        available: true,
        to: '/signin',
        state: { from: programHref },
        label: copy.header.participate,
      }
    }
    return {
      available: true,
      to: programHref,
      state: undefined,
      label: copy.header.participate,
    }
  }, [
    acknowledged,
    copy.header.participate,
    copy.header.participateEnded,
    copy.header.participateOpensOn,
    copy.header.participateUnavailable,
    featuredProgram,
    isAuthenticated,
  ])

  const stickyVisible = showStickyCta && !programsLoading

  return (
    <div className={['flex w-full flex-1 flex-col', stickyVisible ? 'pb-20 sm:pb-24' : ''].join(' ')}>
      <section className="hero-banner competition-hero relative w-full overflow-hidden bg-ink">
        <div className="relative w-full min-h-[18.5rem] sm:min-h-[21rem] md:min-h-[24rem] lg:min-h-[26.5rem]">
          <img
            src={headerImage}
            alt=""
            aria-hidden="true"
            className="hero-banner__image is-active absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          />
          <div className="relative z-[1] flex min-h-[inherit] items-center justify-center px-5 pb-10 pt-24 text-center sm:px-8 sm:pb-12 sm:pt-24 md:px-12">
            <div
              className={[
                'hero-banner__copy mx-auto w-full text-white',
                isIndic ? 'max-w-[40rem] md:max-w-[46rem]' : 'max-w-[36rem] md:max-w-[44rem]',
              ].join(' ')}
            >
              <span className="hero-banner__rule hero-banner__rule--center" aria-hidden="true" />
              <h1
                className={[
                  'competition-hero__heading font-display font-semibold tracking-tight text-white text-balance',
                  isIndic ? 'competition-hero__heading--indic' : '',
                ].join(' ')}
              >
                {copy.header.heading}
              </h1>
              <p
                className={[
                  'competition-hero__sub mx-auto mt-3 whitespace-pre-line text-white/92 sm:mt-4 md:mt-5',
                  isIndic ? 'competition-hero__sub--indic' : '',
                ].join(' ')}
              >
                {copy.header.subheading}
              </p>

              <div
                id="participate"
                ref={heroCtaRef}
                className="mt-6 flex flex-col items-center scroll-mt-28 sm:mt-8"
              >
                {programsLoading ? (
                  <span className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white/85">
                    <InlineLoader
                      label={copy.header.participateLoading}
                      tone="light"
                      className="text-white/90"
                    />
                  </span>
                ) : participateLink.available ? (
                  <div className="flex flex-col items-center gap-2">
                    <span className="participate-glow">
                      <Link
                        to={participateLink.to}
                        state={participateLink.state}
                        className="participate-glow__btn inline-flex min-h-11 items-center justify-center rounded-full bg-gold px-7 py-3 text-sm font-semibold text-ink transition hover:bg-white"
                      >
                        {participateLink.label}
                      </Link>
                    </span>
                    {participateLink.hint ? (
                      <p className="text-xs font-medium text-white/75 sm:text-sm">
                        {participateLink.hint}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <span className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 py-3 text-sm font-semibold text-white/85">
                      {participateLink.label}
                    </span>
                    {participateLink.hint ? (
                      <p className="text-xs font-medium text-white/75 sm:text-sm">
                        {participateLink.hint}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <CompetitionCountdown copy={copy.countdown} />

      <section className="relative w-full overflow-hidden border-t border-line bg-[linear-gradient(180deg,#ffffff_0%,rgba(107,32,77,0.04)_100%)]">
        <div className="relative mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            {copy.about.title}
          </h2>
          <p className="mt-3 max-w-3xl font-display text-base font-medium leading-relaxed text-ink sm:mt-4 sm:text-lg md:text-xl md:leading-relaxed">
            {copy.about.subtitle}
          </p>

          <div className="mt-8 space-y-6 text-base leading-relaxed text-muted text-justify sm:text-lg sm:leading-8">
            {copy.about.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>

          {participateLink.available && participateLink.to ? (
            <p className="mt-8 text-base sm:text-lg">
              <Link
                to={participateLink.to}
                state={participateLink.state}
                className="font-semibold text-brand underline decoration-brand/40 underline-offset-4 transition hover:text-brand-deep hover:decoration-brand"
              >
                {copy.about.wantToParticipate}
              </Link>
            </p>
          ) : (
            <p className="mt-8 text-base font-semibold text-muted sm:text-lg">
              {copy.about.wantToParticipate}
              {participateLink.hint ? (
                <span className="mt-1 block text-sm font-medium text-muted">
                  {participateLink.hint}
                </span>
              ) : null}
            </p>
          )}

          {copy.about.afterParticipate ? (
            <p className="mt-6 text-base leading-relaxed text-muted text-justify sm:mt-8 sm:text-lg sm:leading-8">
              {copy.about.afterParticipate}
            </p>
          ) : null}
        </div>
      </section>

      <section className="relative w-full overflow-hidden bg-ink">
        <div className="relative h-[180px] w-full sm:h-[240px] md:h-[300px] lg:h-[360px] xl:h-[400px]">
          <img
            src={howItWorksImage}
            alt={copy.howItWorksTitle}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 flex items-center justify-center px-4 sm:px-6">
            <h2 className="text-center font-display text-2xl font-semibold tracking-tight text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.35),0_4px_28px_rgba(0,0,0,0.4)] sm:text-3xl md:text-4xl lg:text-5xl">
              {copy.howItWorksTitle}
            </h2>
          </div>
        </div>

        <div className="bg-white">
          <div className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:grid-cols-2 sm:px-6 sm:py-14 lg:grid-cols-3 lg:gap-6 lg:px-8 lg:py-16">
            {copy.cards.map((item) => (
              <article
                key={item.step + item.title}
                className="group rounded-2xl border border-line bg-[linear-gradient(180deg,#ffffff_0%,rgba(107,32,77,0.04)_100%)] p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-[0_14px_34px_rgba(107,32,77,0.1)] sm:p-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center sm:h-20 sm:w-20 md:h-24 md:w-24 lg:h-[6.5rem] lg:w-[6.5rem]">
                    <img
                      src={item.icon}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full max-h-full max-w-full object-contain object-center drop-shadow-[0_6px_14px_rgba(107,32,77,0.18)] transition duration-300 group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="pt-1 font-display text-xs font-semibold tracking-[0.18em] text-gold sm:text-sm">
                    {item.step}
                  </p>
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-muted sm:text-base">
                  {item.description}
                </p>
                <div className="mt-6 h-0.5 w-10 rounded-full bg-brand/70 transition-all duration-300 group-hover:w-16 group-hover:bg-gold" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative w-full overflow-hidden border-t border-line bg-[linear-gradient(180deg,#ffffff_0%,rgba(107,32,77,0.04)_100%)]">
        <div className="relative mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            {copy.more.title}
          </h2>

          <div className="mt-8 space-y-6 text-base leading-relaxed text-muted text-justify sm:text-lg sm:leading-8">
            {copy.more.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>

          <p className="mt-10 border-l-4 border-gold pl-5 font-display text-lg font-semibold leading-snug text-brand-deep sm:text-xl sm:leading-relaxed">
            {copy.more.quote}
          </p>
        </div>
      </section>

      <section
        id="faq"
        className="relative w-full scroll-mt-28 overflow-hidden border-t border-line bg-white sm:scroll-mt-32"
      >
        <div className="relative mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <p className="text-sm font-semibold tracking-[0.18em] text-brand">{faqs.eyebrow}</p>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {faqs.title}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg sm:leading-8">
            {faqs.intro}
          </p>

          <div className="mt-8 space-y-3">
            {faqs.items.map((faq, index) => {
              const isOpen = openFaq === index
              return (
                <div
                  key={`faq-${index}`}
                  className={[
                    'overflow-hidden rounded-2xl border transition duration-300',
                    isOpen
                      ? 'border-brand/25 bg-white shadow-[0_10px_28px_rgba(107,32,77,0.08)]'
                      : 'border-line bg-white/90 hover:border-brand/15',
                  ].join(' ')}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    className="flex w-full items-start gap-3 px-4 py-4 text-left sm:gap-4 sm:px-5 sm:py-5"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 font-display text-sm font-semibold text-brand-deep">
                      {index + 1}
                    </span>
                    <span className="flex-1 font-display text-[15px] font-semibold leading-snug text-ink sm:text-base md:text-lg">
                      {faq.question}
                    </span>
                    <span
                      className={[
                        'mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-brand-deep transition duration-300',
                        isOpen ? 'rotate-45 border-brand bg-brand text-white' : 'border-line bg-white',
                      ].join(' ')}
                      aria-hidden="true"
                    >
                      <PlusIcon />
                    </span>
                  </button>
                  <div
                    className={[
                      'grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                    ].join(' ')}
                  >
                    <div className="overflow-hidden">
                      <p className="border-t border-line/70 px-4 pb-4 pt-3 text-[15px] leading-relaxed text-muted sm:px-5 sm:pb-5 sm:pl-[4.25rem] sm:text-base sm:leading-7">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {faqs.contactNote ? (
            <p className="mt-8 text-center text-[15px] leading-relaxed text-muted sm:mt-10 sm:text-base sm:leading-7">
              {faqs.contactNote.before}
              <a
                href={`mailto:${faqs.contactNote.email}`}
                className="font-medium text-brand transition hover:text-brand-deep"
              >
                {faqs.contactNote.email}
              </a>
              {faqs.contactNote.after}
              {faqs.contactNote.contactCta ? (
                <Link
                  to="/contact"
                  className="font-medium text-brand transition hover:text-brand-deep"
                >
                  {faqs.contactNote.contactCta}
                </Link>
              ) : null}
            </p>
          ) : null}
        </div>
      </section>

      <div
        className={[
          'pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4',
          'pb-[max(1rem,env(safe-area-inset-bottom))]',
          stickyVisible ? 'compete-sticky is-visible' : 'compete-sticky',
        ].join(' ')}
        aria-hidden={!stickyVisible}
      >
        {participateLink.available ? (
          <span
            className={[
              'participate-glow pointer-events-auto',
              stickyVisible ? '' : 'pointer-events-none',
            ].join(' ')}
          >
            <Link
              to={participateLink.to}
              state={participateLink.state}
              tabIndex={stickyVisible ? 0 : -1}
              className={[
                'participate-glow__btn inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-8 text-sm font-semibold tracking-wide text-ink',
                'transition-[background-color,transform] duration-300 hover:bg-[#d4ae3a]',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/35 focus-visible:ring-offset-2',
                'active:scale-[0.97] sm:min-h-[3.25rem] sm:px-10 sm:text-[15px]',
              ].join(' ')}
            >
              {participateLink.label}
            </Link>
          </span>
        ) : (
          <span
            className={[
              'pointer-events-none inline-flex min-h-12 max-w-[min(20rem,calc(100vw-2rem))] items-center justify-center truncate rounded-full border border-line bg-white/95 px-6 text-sm font-semibold text-muted shadow-[0_10px_28px_rgba(17,24,39,0.1)] backdrop-blur-md sm:min-h-[3.25rem] sm:px-8',
              stickyVisible ? '' : 'invisible',
            ].join(' ')}
          >
            {participateLink.label}
          </span>
        )}
      </div>
    </div>
  )
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10 4v12M4 10h12" strokeLinecap="round" />
    </svg>
  )
}

export default Competition
