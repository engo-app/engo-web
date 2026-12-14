import { FeaturesSection } from './components/FeaturesSection';
import { HeroSection } from './components/HeroSection';
import { InteractiveDemoShowcase } from './components/InteractiveDemoShowcase';
import { LandingFooter } from './components/LandingFooter';
import { LandingHeader } from './components/LandingHeader';

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <LandingHeader />
      <main className="flex-1">
        <HeroSection />
        <InteractiveDemoShowcase />
        <FeaturesSection />
      </main>
      <LandingFooter />
    </div>
  );
}
