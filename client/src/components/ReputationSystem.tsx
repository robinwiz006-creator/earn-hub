import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Shield, TrendingUp, Award } from 'lucide-react';

const levels = [
  { name: 'Beginner', multiplier: '1.0x', color: 'text-muted-foreground', activities: '0-10' },
  { name: 'Verified', multiplier: '1.5x', color: 'text-chart-3', activities: '11-50' },
  { name: 'Expert', multiplier: '2.0x', color: 'text-primary', activities: '51+' }
];

export default function ReputationSystem() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <Badge variant="secondary" className="px-4 py-2">Reputation System</Badge>
              <h2 className="text-4xl lg:text-5xl font-bold">
                Build Trust, Earn More
              </h2>
              <p className="text-xl text-muted-foreground">
                Our reputation system rewards consistent, high-quality contributions. 
                As you complete verified activities, your reputation grows and so do your rewards.
              </p>
            </div>

            <div className="space-y-6">
              {levels.map((level, index) => (
                <Card key={index} className="p-6" data-testid={`card-level-${level.name.toLowerCase()}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Award className={`w-6 h-6 ${level.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-lg">{level.name}</h4>
                        <Badge variant="outline" className={level.color} data-testid={`badge-multiplier-${level.name.toLowerCase()}`}>
                          {level.multiplier}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {level.activities} verified activities
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="flex gap-4 pt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="w-4 h-4 text-green-500" />
                Anti-Sybil Protection
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="w-4 h-4 text-primary" />
                Progressive Rewards
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <Card className="p-8">
              <div className="space-y-6">
                <div className="text-center space-y-3">
                  <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center relative">
                    <div className="w-28 h-28 rounded-full bg-card flex items-center justify-center">
                      <div>
                        <div className="text-4xl font-bold">42</div>
                        <div className="text-xs text-muted-foreground">Activities</div>
                      </div>
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold">Verified Level</h3>
                  <Badge variant="secondary" className="text-chart-3">1.5x Multiplier</Badge>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress to Expert</span>
                    <span className="font-semibold">42 / 51</span>
                  </div>
                  <Progress value={82} className="h-3" data-testid="progress-reputation" />
                  <p className="text-xs text-muted-foreground text-center">
                    9 more activities to unlock 2.0x multiplier
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-primary/5 border-primary/20">
              <div className="flex gap-4">
                <Shield className="w-8 h-8 text-primary flex-shrink-0" />
                <div className="space-y-2">
                  <h4 className="font-semibold">Quality-Driven</h4>
                  <p className="text-sm text-muted-foreground">
                    Validators assess each submission for quality and authenticity. 
                    Higher quality = better reputation = increased rewards.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
