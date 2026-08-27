import { LandingNav } from '@/components/landing/LandingNav'
import { HeroSection } from '@/components/landing/HeroSection'
import { ProblemSection } from '@/components/landing/ProblemSection'
import { StepsSection } from '@/components/landing/StepsSection'
import { WhyAiSection } from '@/components/landing/WhyAiSection'
import { CapabilitiesSection } from '@/components/landing/CapabilitiesSection'
import { VoicesSection } from '@/components/landing/VoicesSection'
import { TransparencySection } from '@/components/landing/TransparencySection'
import { CompareSection } from '@/components/landing/CompareSection'
import { PreventSection } from '@/components/landing/PreventSection'
import { EvaluatorSection } from '@/components/landing/EvaluatorSection'
import { LandingFooter } from '@/components/landing/LandingFooter'
import { useTheme } from '@/context/ThemeContext'

export function LandingPage() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-land-bg text-land-ink">
      <LandingNav theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <HeroSection />
        <ProblemSection />
        <StepsSection />
        <PreventSection />
        <WhyAiSection />
        <CapabilitiesSection />
        <VoicesSection />
        <TransparencySection />
        <CompareSection />
        <EvaluatorSection />
      </main>
      <LandingFooter theme={theme} onToggleTheme={toggleTheme} />
    </div>
  )
}
