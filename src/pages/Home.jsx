import AboutBharatGarv from '../components/AboutBharatGarv'
import ContactSection from '../components/ContactSection'
import HeroCarousel from '../components/HeroCarousel'
import ImageStrip from '../components/ImageStrip'
import PartnersSection from '../components/PartnersSection'

function Home() {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col">
      <HeroCarousel />
      <AboutBharatGarv />
      <ImageStrip />
      <PartnersSection />
      <ContactSection />
    </div>
  )
}

export default Home
