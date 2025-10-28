import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, ClipboardList, Briefcase, CheckCircle2 } from 'lucide-react';

const modules = [
  {
    icon: Star,
    title: 'Review-to-Earn',
    description: 'Submit quality reviews for products and services. Earn more with detailed, helpful feedback.',
    reward: '0.5-2 EARN',
    color: 'text-chart-1',
    bgColor: 'bg-chart-1/10',
    status: 'verified'
  },
  {
    icon: ClipboardList,
    title: 'Survey-to-Earn',
    description: 'Complete surveys and questionnaires. Help companies understand their users while earning rewards.',
    reward: '1-5 EARN',
    color: 'text-chart-2',
    bgColor: 'bg-chart-2/10',
    status: 'verified'
  },
  {
    icon: Briefcase,
    title: 'Task-to-Earn',
    description: 'Take on micro-tasks from data entry to content creation. Flexible work, instant rewards.',
    reward: '2-10 EARN',
    color: 'text-chart-3',
    bgColor: 'bg-chart-3/10',
    status: 'verified'
  }
];

export default function HowItWorks() {
  return (
    <section className="py-24 bg-muted/30" id="how-it-works">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="text-center mb-16 space-y-4">
          <Badge variant="secondary" className="px-4 py-2">How It Works</Badge>
          <h2 className="text-4xl lg:text-5xl font-bold">Multiple Ways to Earn</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose your earning path. All activities are verified by validators for quality and authenticity.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {modules.map((module, index) => {
            const Icon = module.icon;
            return (
              <Card 
                key={index} 
                className="p-8 hover-elevate transition-all duration-300"
                data-testid={`card-module-${module.title.toLowerCase().replace('-to-earn', '')}`}
              >
                <div className="space-y-6">
                  <div className={`w-16 h-16 rounded-2xl ${module.bgColor} flex items-center justify-center`}>
                    <Icon className={`w-8 h-8 ${module.color}`} />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-2xl font-semibold">{module.title}</h3>
                      <CheckCircle2 className="w-5 h-5 text-green-500" data-testid={`icon-status-${module.status}`} />
                    </div>
                    <p className="text-muted-foreground">
                      {module.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Avg. Reward</span>
                      <span className="font-bold text-lg text-primary" data-testid={`text-reward-${module.title.toLowerCase().replace('-to-earn', '')}`}>
                        {module.reward}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
