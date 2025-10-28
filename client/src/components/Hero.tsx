import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Users } from 'lucide-react';
import heroImage from '@assets/generated_images/Web3_X-to-Earn_Dashboard_Hero_8a260d39.png';
import WalletButton from './WalletButton';

export default function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      
      <div className="container mx-auto px-6 py-24 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="flex gap-3 flex-wrap">
              <Badge variant="secondary" className="px-4 py-2 text-sm" data-testid="badge-stat-rewards">
                <TrendingUp className="w-4 h-4 mr-2" />
                $2.4M+ Distributed
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 text-sm" data-testid="badge-stat-users">
                <Users className="w-4 h-4 mr-2" />
                50K+ Active Users
              </Badge>
            </div>

            <div className="space-y-6">
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Earn Crypto for{' '}
                <span className="bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
                  Every Action
                </span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-xl">
                Complete reviews, surveys, and tasks to earn tokens on Solana. 
                Build reputation, unlock multipliers, and get rewarded for your contributions.
              </p>
            </div>

            <div className="flex gap-4 flex-wrap">
              <WalletButton />
              <Button variant="outline" size="lg" data-testid="button-learn-more">
                Learn More
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 max-w-lg">
              <div>
                <div className="text-3xl font-bold text-primary">3</div>
                <div className="text-sm text-muted-foreground">Earning Modules</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">24/7</div>
                <div className="text-sm text-muted-foreground">Validation</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">100%</div>
                <div className="text-sm text-muted-foreground">Transparent</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-chart-2/20 blur-3xl rounded-full"></div>
            <img 
              src={heroImage} 
              alt="Web3 Dashboard" 
              className="relative rounded-2xl shadow-2xl"
              data-testid="img-hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
