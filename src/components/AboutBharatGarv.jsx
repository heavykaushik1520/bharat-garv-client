import { useLanguage } from '../context/LanguageContext'

const CONTENT = {
  en: {
    title: 'About Bharat Garv',
    subtitle: 'More Than a Competition. A Journey Towards Knowing Our Heritage.',
    paragraphsBefore: [
      'Bharat Garv is a national heritage-learning initiative that brings India’s history, archaeology, architecture, art, culture and traditions closer to students through engaging digital experiences. The competition is just one part of this larger journey. The aim is to move beyond memorising facts and inspire students to look closer, ask questions, discover stories and understand the heritage around them.',
    ],
    quote:
      'From Awareness to Curiosity. From Curiosity to Exploration. From Exploration to Discovery.',
    paragraphsAfter: [
      'Through engaging audio-visual content and interactive experiences, Bharat Garv hopes to turn heritage from something students just read about into something they want to explore, understand and preserve. Because one curious student can become a custodian of tomorrow’s history and heritage.',
    ],
  },
  hi: {
    title: 'भारत गर्व के बारे में',
    subtitle: 'सिर्फ एक प्रतियोगिता नहीं, अपनी विरासत को जानने का एक सफर',
    paragraphsBefore: [
      'भारत गर्व एक राष्ट्रीय पहल है, जिसका उद्देश्य विद्यार्थियों को भारत के इतिहास, पुरातत्व, वास्तुकला, कला, संस्कृति और परंपराओं से जोड़ना है। इसके लिए रोचक डिजिटल अनुभवों का सहारा लिया जाता है।',
      'यह पहल सिर्फ एक प्रतियोगिता तक सीमित नहीं है। इसका मकसद विद्यार्थियों को तथ्यों को रटने के बजाय उनके पीछे की कहानियाँ जानने, सवाल पूछने, नई चीज़ें खोजने और अपने आसपास की ऐतिहासिक विरासत को समझने के लिए प्रेरित करना है।',
    ],
    quote: 'जागरूकता से जिज्ञासा तक। जिज्ञासा से खोज तक। और खोज से नई जानकारी तक।',
    paragraphsAfter: [
      'रोचक दृश्य-श्रव्य सामग्री और सहभागिता से जुड़े अनुभवों के माध्यम से, भारत गर्व का प्रयास है कि विद्यार्थियों के लिए विरासत केवल किताबों में पढ़ने तक सीमित न रहे, बल्कि वे उसे जानने, समझने और संजोकर रखने के लिए प्रेरित हों। क्योंकि आज का एक जिज्ञासु विद्यार्थी कल के इतिहास और विरासत का संरक्षक बन सकता है।',
    ],
  },
  mr: {
    title: 'भारत गर्वविषयी',
    subtitle: 'केवळ एक स्पर्धा नाही, आपल्या वारशाला जाणून घेण्याचा एक प्रवास!',
    paragraphsBefore: [
      'भारत गर्व हा देशभरातील विद्यार्थ्यांना भारताचा इतिहास, पुरातत्त्व, वास्तुकला, कला, संस्कृती आणि परंपरा यांच्याशी जोडणारा एक उपक्रम आहे. डिजिटल माध्यमातून या गोष्टी विद्यार्थ्यांसाठी अधिक रंजक आणि सोप्या पद्धतीने मांडल्या जातात.',
      'ही स्पर्धा म्हणजे या मोठ्या प्रवासाचा एक भाग आहे. केवळ माहिती पाठ करण्याऐवजी विद्यार्थ्यांनी प्रश्न विचारावेत, वेगवेगळ्या गोष्टींचा शोध घ्यावा, त्यामागच्या कथा जाणून घ्याव्यात आणि आपल्या आजूबाजूचा ऐतिहासिक वारसा समजून घ्यावा, हा या उपक्रमाचा उद्देश आहे.',
    ],
    quote: 'जाणिवेतून जिज्ञासेकडे… जिज्ञासेतून शोधाकडे… आणि शोधातून नव्या ज्ञानाकडे!',
    paragraphsAfter: [
      'रंजक दृक्-श्राव्य माध्यमं आणि सहभागात्मक अनुभवांच्या माध्यमातून, भारत गर्वचा प्रयत्न आहे की विद्यार्थ्यांसाठी वारसा हा केवळ पुस्तकांत वाचण्यापुरता मर्यादित न राहता, प्रत्यक्ष जाणून घेण्याचा, समजून घेण्याचा आणि जतन करण्याची इच्छा निर्माण करणारा विषय व्हावा. कारण आजच्या एका जिज्ञासू विद्यार्थ्यामध्ये उद्याच्या इतिहासाचा आणि वारशाचा संरक्षक घडण्याची क्षमता असते.',
    ],
  },
}

function AboutBharatGarv() {
  const { language } = useLanguage()
  const copy = CONTENT[language.code] || CONTENT.en

  return (
    <section
      id="about"
      className="relative w-full overflow-hidden border-t border-line bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_48%,#f8fafc_100%)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-16 h-72 w-72 rounded-full bg-brand/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 bottom-10 h-64 w-64 rounded-full bg-gold/[0.08] blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <p className="text-sm font-semibold tracking-[0.18em] text-brand">
          {copy.title}
        </p>

        <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
          {copy.subtitle}
        </h2>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-muted text-justify sm:text-lg sm:leading-8">
          {copy.paragraphsBefore.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>

        <p className="mt-10 border-l-4 border-gold pl-5 font-display text-lg font-semibold leading-snug text-brand-deep sm:text-xl sm:leading-relaxed">
          {copy.quote}
        </p>

        <div className="mt-10 space-y-6 text-base leading-relaxed text-muted text-justify sm:text-lg sm:leading-8">
          {copy.paragraphsAfter.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AboutBharatGarv
