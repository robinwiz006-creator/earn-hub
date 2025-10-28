import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users2, Shield, Vote } from 'lucide-react';

const stakeholders = [
  {
    icon: Users2,
    title: 'Users',
    description: 'Complete activities to earn tokens',
    features: ['Reputation multipliers', 'Dynamic reward curves', 'Rate limiting protection']
  },
  {
    icon: Shield,
    title: 'Validators',
    description: 'Verify activities and maintain quality',
    features: ['Stake-based validation', 'Reputation scoring', 'Challenge/dispute system']
  },
  {
    icon: Vote,
    title: 'Governance',
    description: 'Community-driven decision making',
    features: ['DAO proposals', 'Reward curve adjustments', 'Validator parameters']
  }
];

export default function Tokenomics() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="text-center mb-16 space-y-4">
          <Badge variant="secondary" className="px-4 py-2">Tokenomics</Badge>
          <h2 className="text-4xl lg:text-5xl font-bold">Transparent Economic Model</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A sustainable ecosystem designed for long-term value creation and fair distribution.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {stakeholders.map((stakeholder, index) => {
            const Icon = stakeholder.icon;
            return (
              <Card 
                key={index} 
                className="p-8 text-center hover-elevate"
                data-testid={`card-stakeholder-${stakeholder.title.toLowerCase()}`}
              >
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-semibold mb-3">{stakeholder.title}</h3>
                <p className="text-muted-foreground mb-6">{stakeholder.description}</p>
                <ul className="space-y-2 text-sm text-left">
                  {stakeholder.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0"></div>
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>

        <Card className="p-8 lg:p-12 bg-gradient-to-br from-primary/5 to-chart-2/5 border-primary/20">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h3 className="text-3xl font-bold">Dynamic Reward Curves</h3>
            <p className="text-lg text-muted-foreground">
              Our reward system uses dynamic curves that adjust based on activity completion rates and total supply. 
              This ensures sustainable token distribution while preventing inflation and maintaining value.
            </p>
            <div className="grid md:grid-cols-3 gap-6 pt-8">
              <div>
                <div className="text-3xl font-bold text-primary mb-2">1-3%</div>
                <div className="text-sm text-muted-foreground">Validator Fee</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary mb-2">100%</div>
                <div className="text-sm text-muted-foreground">On-Chain</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary mb-2">24/7</div>
                <div className="text-sm text-muted-foreground">Operations</div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
