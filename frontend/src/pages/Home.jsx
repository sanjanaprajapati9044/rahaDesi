import HeroSlider from '../components/HeroSlider.jsx'
import TrustBenefits from '../components/TrustBenefits.jsx'
import ProductSection from '../components/ProductSection.jsx'
import WhyChooseUs from '../components/WhyChooseUs.jsx'
import BrandStory from '../components/BrandStory.jsx'
import FeaturedBanner from '../components/FeaturedBanner.jsx'
import Testimonials from '../components/Testimonials.jsx'
import Newsletter from '../components/Newsletter.jsx'

export default function Home() {
  return (
    <main id="main">
      <HeroSlider />
      <TrustBenefits />
      <ProductSection />
      <WhyChooseUs />
      <BrandStory />
      <FeaturedBanner />
      <Testimonials />
      <Newsletter />
    </main>
  )
}
