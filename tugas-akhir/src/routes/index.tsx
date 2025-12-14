import HeroSection from '@/components/hero-section';
import AboutSection from '@/components/about';
import ProductSection from '@/components/product';
import ContactSection from '@/components/contact';
import FooterSection from '@/components/footer';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({ component: HomePage });

function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <ProductSection />
      <ContactSection />
      <FooterSection />
    </>
  );
}
