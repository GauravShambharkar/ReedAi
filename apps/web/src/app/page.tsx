import { DownloadSection } from "@/features/landing/components/downloadSection/DownloadSection";
import { FeaturesSection } from "@/features/landing/components/featuresSection/FeaturesSection";
import { HeroSection } from "@/features/landing/components/heroSection/HeroSection";
import { HowItWorksSection } from "@/features/landing/components/howItWorksSection/HowItWorksSection";
import { PrivacySection } from "@/features/landing/components/privacySection/PrivacySection";
import { SiteFooter } from "@/features/landing/components/siteFooter/SiteFooter";
import { SoundProvider } from "@/features/landing/components/soundProvider/SoundProvider";
import { TopNav } from "@/features/landing/components/topNav/TopNav";

export default function Home() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#09090b]">
      <SoundProvider />
      <TopNav />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <FeaturesSection />
        <PrivacySection />
        <DownloadSection />
      </main>
      <SiteFooter />
    </div>
  );
}
