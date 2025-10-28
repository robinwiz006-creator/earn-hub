import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import WalletButton from './WalletButton';

export default function CTASection() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-chart-2/10 to-chart-3/10"></div>
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      
      <div className="container mx-auto px-6 max-w-4xl relative">
        <div className="text-center space-y-8">
          <h2 className="text-4xl lg:text-5xl font-bold">
            Start Earning Today
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Connect your Solana wallet and begin earning tokens for your contributions. 
            No experience required.
          </p>
          
          <div className="flex gap-4 justify-center flex-wrap">
            <WalletButton />
            <Button variant="outline" size="lg" className="gap-2" data-testid="button-view-docs">
              View Documentation
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="pt-8 flex gap-8 justify-center text-sm text-muted-foreground">
            <div>No fees to start</div>
            <div>•</div>
            <div>Instant payouts</div>
            <div>•</div>
            <div>24/7 support</div>
          </div>
        </div>
      </div>
    </section>
  );
}
