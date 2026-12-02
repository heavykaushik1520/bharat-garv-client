import stripImage from '../assets/ui-images/image-strip.avif'
import { useLanguage } from '../context/LanguageContext'

const CONTENT = {
  en: {
    title: 'From Mumbai to Bharat',
    paragraphsBefore: [
      'As a first step, “Ancient Wonders of Mumbai” has been launched on the occasion of World Heritage Week 2026. This online quiz competition is being organised by the Archaeological Survey of India (ASI), Mumbai Circle and KINTEL Incomm Private Limited, in association with the Directorate of Archaeology and Museums, Government of Maharashtra and the Brihanmumbai Municipal Corporation (BMC).',
      'Bharat Garv is designed to be inclusive. Learning content is also available in Indian Sign Language (ISL), ensuring that people with hearing impairment can learn, participate and experience the competition along with their peers.',
    ],
    quote:
      "Discover your city → Understand its past → Connect with India's story → Carry it forward.",
    paragraphsAfter: [
      'Because one city can spark curiosity. One discovery can inspire a lifetime of exploration.',
      'It is equally important to know the history and heritage of the city we live in. With this thought, we bring you “Ancient Wonders of Mumbai”, an online quiz competition. So, let’s discover the history of our Mumbai and be a part of this exciting journey!',
    ],
  },
  hi: {
    title: 'मुंबई से भारत तक',
    paragraphsBefore: [
      'विश्व धरोहर सप्ताह 2026 के अवसर पर “मुंबई का प्राचीन वास्तु वैभव” की शुरुआत की गई है। इस ऑनलाइन प्रश्नोत्तरी प्रतियोगिता का आयोजन भारतीय पुरातत्व सर्वेक्षण (ASI), मुंबई मंडल और किंटेल इनकॉम प्राइवेट लिमिटेड द्वारा, महाराष्ट्र शासन के पुरातत्व एवं संग्रहालय निदेशालय तथा बृहन्मुंबई महानगरपालिका (BMC) के सहयोग से किया गया है।',
      'भारत गर्व एक समावेशी पहल है। इसकी शैक्षणिक सामग्री भारतीय सांकेतिक भाषा (ISL) में भी उपलब्ध है। इससे श्रवणबाधित विद्यार्थी भी अपने साथियों के साथ सीख सकते हैं, प्रतियोगिता में भाग ले सकते हैं और इसका अनुभव ले सकते हैं।',
    ],
    quote:
      'अपने शहर को जानें → उसका इतिहास समझें → भारत की कहानी से जुड़ें → इस विरासत को आगे बढ़ाएँ।',
    paragraphsAfter: [
      'क्योंकि किसी एक शहर से जिज्ञासा की शुरुआत हो सकती है और एक छोटी-सी खोज जीवनभर कुछ नया जानने की प्रेरणा बन सकती है।',
      'हम जिस शहर में रहते हैं, उस शहर के इतिहास और विरासत को जानना भी उतना ही ज़रूरी है। इसी सोच के साथ “मुंबई का प्राचीन वास्तु वैभव” ऑनलाइन प्रश्नोत्तरी प्रतियोगिता का आयोजन किया जा रहा है। तो आइए, अपनी मुंबई के इतिहास को जानें और इस रोचक सफ़र का हिस्सा बनें!',
    ],
  },
  mr: {
    title: 'मुंबईपासून संपूर्ण भारतापर्यंत',
    paragraphsBefore: [
      'जागतिक वारसा सप्ताह २०२६ च्या निमित्ताने “मुंबईतील प्राचीन वास्तु वैभव” हा उपक्रम सुरू करण्यात आला आहे. या ऑनलाइन प्रश्नमंजुषा स्पर्धेचे आयोजन भारतीय पुरातत्त्व सर्वेक्षण, मुंबई मंडळ आणि किंटेल इनकॉम प्रायव्हेट लिमिटेड यांच्या वतीने, महाराष्ट्र शासनाच्या पुरातत्त्व व वस्तुसंग्रहालये संचालनालय आणि बृहन्मुंबई महानगरपालिका यांच्या सहकार्याने करण्यात आले आहे.',
      'भारत गर्व हा सर्वसमावेशक उपक्रम आहे. यातील शैक्षणिक साहित्य भारतीय सांकेतिक भाषेत (ISL) देखील उपलब्ध आहे. त्यामुळे श्रवणदिव्यांग विद्यार्थ्यांनाही आपल्या मित्रमैत्रिणींसोबत शिकता येईल, स्पर्धेत सहभागी होता येईल आणि तिचा आनंद घेता येईल.',
    ],
    quote:
      'आपले शहर जाणून घ्या → त्याचा भूतकाळ समजून घ्या → भारताच्या इतिहासाशी नातं जोडा → हा वारसा पुढे जपा.',
    paragraphsAfter: [
      'कारण एका शहरातून जिज्ञासेची सुरुवात होऊ शकते आणि एखादा छोटासा शोध आयुष्यभर नवनवीन गोष्टी जाणून घेण्याची प्रेरणा देऊ शकतो.',
      'आपण ज्या शहरात राहतो, त्या शहराचा इतिहास आणि वारसा जाणून घेणंही तितकंच महत्त्वाचं आहे. याच विचारातून “मुंबईतील प्राचीन वास्तु वैभव” ही ऑनलाइन प्रश्नमंजुषा स्पर्धा आयोजित केली आहे. चला तर, आपल्या मुंबईचा इतिहास जाणून घेऊया आणि या रंजक प्रवासात सहभागी होऊया!',
    ],
  },
}

function ImageStrip() {
  const { language } = useLanguage()
  const copy = CONTENT[language.code] || CONTENT.en

  return (
    <section className="w-full bg-white">
      <div className="relative w-full overflow-hidden bg-ink">
        <div className="relative h-[180px] w-full sm:h-[240px] md:h-[300px] lg:h-[360px] xl:h-[400px]">
          <img
            src={stripImage}
            alt={copy.title}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 flex items-center justify-center px-4 sm:px-6">
            <h2 className="max-w-[18ch] text-center font-display text-2xl font-semibold leading-tight tracking-tight text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.35),0_4px_28px_rgba(0,0,0,0.4)] sm:max-w-none sm:text-3xl md:text-4xl lg:text-5xl">
              {copy.title}
            </h2>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="space-y-5 text-[15px] leading-relaxed text-muted sm:space-y-6 sm:text-base md:text-lg md:leading-8">
          {copy.paragraphsBefore.map((paragraph) => (
            <p key={paragraph.slice(0, 28)}>{paragraph}</p>
          ))}
        </div>

        <p className="mt-8 border-l-4 border-gold pl-4 font-display text-base font-semibold leading-snug text-brand-deep sm:mt-10 sm:pl-5 sm:text-lg md:text-xl md:leading-relaxed">
          {copy.quote}
        </p>

        <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-muted sm:mt-10 sm:space-y-6 sm:text-base md:text-lg md:leading-8">
          {copy.paragraphsAfter.map((paragraph, index) => (
            <p
              key={paragraph.slice(0, 28)}
              className={index === copy.paragraphsAfter.length - 1 ? 'font-medium text-ink' : undefined}
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ImageStrip
