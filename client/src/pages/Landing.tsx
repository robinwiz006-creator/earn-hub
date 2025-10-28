import Hero from '@/components/Hero';
import HowItWorks from '@/components/HowItWorks';
import ReputationSystem from '@/components/ReputationSystem';
import ActivityFeed from '@/components/ActivityFeed';
import Tokenomics from '@/components/Tokenomics';
import SocialProof from '@/components/SocialProof';
import CTASection from '@/components/CTASection';
import Footer from '@/components/Footer';

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Hero />
      <HowItWorks />
      <ReputationSystem />
      <ActivityFeed />
      <Tokenomics />
      <SocialProof />
      <CTASection />
      <Footer />
    </div>
  );
}
