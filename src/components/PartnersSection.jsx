import asiLogo from '../assets/client/archeology-survey.jpeg'
import kintelLogo from '../assets/client/Kintel.png'
import directorateLogo from '../assets/client/director-0f-archeology.png'
import bmcLogo from '../assets/client/Unofficial_Brihanmumbai_Municipal_Corporation_Logo.png'
import { useLanguage } from '../context/LanguageContext'

const COPY = {
  en: {
    title: 'Bharat Garv – Ancient Wonders Of Mumbai',
    subtitle: 'Supported by institutions that preserve Mumbai’s Heritage',
    initiativeBy: 'Initiative by',
    inAssociationWith: 'In association with',
    initiative: [
      {
        name: 'Archaeological Survey of India, Mumbai Circle',
        src: asiLogo,
        alt: 'Archaeological Survey of India',
      },
      {
        name: 'Kintel Incomm Private Limited',
        src: kintelLogo,
        alt: 'Kintel Incomm Private Limited',
      },
    ],
    association: [
      {
        name: 'Directorate of Archaeology and Museums, Govt. of Maharashtra',
        src: directorateLogo,
        alt: 'Directorate of Archaeology and Museums, Government of Maharashtra',
      },
      {
        name: 'Brihanmumbai Municipal Corporation, Mumbai',
        src: bmcLogo,
        alt: 'Brihanmumbai Municipal Corporation',
      },
    ],
  },
  hi: {
    title: 'भारत गर्व – मुंबई का प्राचीन वास्तु वैभव',
    subtitle: 'मुंबई की विरासत को संजोने वाली संस्थाओं के सहयोग से',
    initiativeBy: 'पहल द्वारा',
    inAssociationWith: 'सहयोग में',
    initiative: [
      {
        name: 'भारतीय पुरातत्व सर्वेक्षण, मुंबई सर्कल',
        src: asiLogo,
        alt: 'भारतीय पुरातत्व सर्वेक्षण',
      },
      {
        name: 'किंटेल इनकॉम प्राइवेट लिमिटेड',
        src: kintelLogo,
        alt: 'किंटेल इनकॉम प्राइवेट लिमिटेड',
      },
    ],
    association: [
      {
        name: 'पुरातत्व एवं संग्रहालय निदेशालय, महाराष्ट्र शासन',
        src: directorateLogo,
        alt: 'पुरातत्व एवं संग्रहालय निदेशालय, महाराष्ट्र शासन',
      },
      {
        name: 'बृहन्मुंबई महानगरपालिका, मुंबई',
        src: bmcLogo,
        alt: 'बृहन्मुंबई महानगरपालिका',
      },
    ],
  },
  mr: {
    title: 'भारत गर्व – मुंबईतील प्राचीन वास्तु वैभव',
    subtitle: 'मुंबईचा वारसा जतन करणाऱ्या संस्थांच्या सहकार्याने',
    initiativeBy: 'उपक्रम अंतर्गत',
    inAssociationWith: 'सहकार्याने',
    initiative: [
      {
        name: 'भारतीय पुरातत्त्व सर्वेक्षण, मुंबई सर्कल',
        src: asiLogo,
        alt: 'भारतीय पुरातत्त्व सर्वेक्षण',
      },
      {
        name: 'किंटेल इनकॉम प्रायव्हेट लिमिटेड',
        src: kintelLogo,
        alt: 'किंटेल इनकॉम प्रायव्हेट लिमिटेड',
      },
    ],
    association: [
      {
        name: 'पुरातत्त्व व संग्रहालय संचालनालय, महाराष्ट्र शासन',
        src: directorateLogo,
        alt: 'पुरातत्त्व व संग्रहालय संचालनालय, महाराष्ट्र शासन',
      },
      {
        name: 'बृहन्मुंबई महानगरपालिका, मुंबई',
        src: bmcLogo,
        alt: 'बृहन्मुंबई महानगरपालिका',
      },
    ],
  },
}

function PartnerLogo({ partner }) {
  return (
    <figure className="mx-auto flex w-full max-w-[15rem] flex-col items-center text-center sm:max-w-[17rem]">
      <div className="flex h-24 w-full items-center justify-center overflow-hidden bg-transparent px-2 py-3 sm:h-32 md:h-36">
        <img
          src={partner.src}
          alt={partner.alt}
          className="h-full w-full max-h-full max-w-full object-contain"
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption className="mt-3 px-1 font-display text-[13px] font-semibold leading-snug tracking-tight text-ink sm:mt-4 sm:text-sm md:text-[15px]">
        {partner.name}
      </figcaption>
    </figure>
  )
}

function PartnerGroup({ label, partners }) {
  return (
    <div className="w-full">
      <h3 className="px-2 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-brand sm:text-xs md:text-sm md:tracking-[0.2em]">
        {label}
      </h3>
      <div className="mx-auto mt-6 flex w-full max-w-3xl flex-wrap items-start justify-center gap-x-6 gap-y-8 sm:mt-8 sm:gap-x-10 sm:gap-y-10 md:gap-x-14">
        {partners.map((partner) => (
          <div
            key={partner.alt}
            className="w-[min(100%,15rem)] sm:w-[calc(50%-1.25rem)] md:w-[calc(50%-1.75rem)]"
          >
            <PartnerLogo partner={partner} />
          </div>
        ))}
      </div>
    </div>
  )
}

function PartnersSection() {
  const { language } = useLanguage()
  const copy = COPY[language.code] || COPY.en

  return (
    <section
      id="partners"
      className="relative w-full overflow-hidden border-t border-line bg-white"
      aria-labelledby="partners-heading"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16 md:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="partners-heading"
            className="text-balance font-display text-2xl font-bold tracking-tight text-brand-deep sm:text-3xl md:text-4xl"
          >
            {copy.title}
          </h2>
          <p className="mt-3 text-balance font-display text-lg font-medium tracking-tight text-brand-deep/90 sm:mt-4 sm:text-xl md:text-2xl">
            {copy.subtitle}
          </p>
        </div>

        <div className="mt-10 space-y-12 sm:mt-14 sm:space-y-16 md:mt-16 md:space-y-20">
          <PartnerGroup label={copy.initiativeBy} partners={copy.initiative} />
          <div className="mx-auto h-px w-16 bg-gradient-to-r from-transparent via-brand/25 to-transparent sm:w-24" />
          <PartnerGroup label={copy.inAssociationWith} partners={copy.association} />
        </div>
      </div>
    </section>
  )
}

export default PartnersSection
