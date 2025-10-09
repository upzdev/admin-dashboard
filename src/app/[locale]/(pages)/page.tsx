import { Hero } from "@/components/landing/sections/hero";
import { HowItWorks } from "@/components/landing/sections/how-it-works";
import { Features } from "@/components/landing/sections/features";
import { Partners } from "@/components/landing/sections/partners";
import { AppCarousel } from "@/components/landing/sections/app-carousel";
import { ContactForm } from "@/components/landing/sections/contact-form";
import { WaveSection } from "@/components/ui/wave-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <WaveSection variant="1" />
      <HowItWorks />
      <WaveSection variant="2" />
      <Features />
      <WaveSection variant="3" />
      <Partners />
      <WaveSection variant="4" />
      <AppCarousel />
      <WaveSection variant="5" />
      <ContactForm />
      <div className="wave-6-top bg-upz-gray-100 dark:bg-upz-dark-600 after:bg-upz-dark-600 dark:after:bg-black" />
    </>
  );
}
