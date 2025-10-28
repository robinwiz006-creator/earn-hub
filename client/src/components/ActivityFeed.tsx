import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Star, ClipboardList, Briefcase, CheckCircle2, Clock } from 'lucide-react';

// TODO: remove mock functionality
const activities = [
  { user: 'Sarah M.', type: 'review', activity: 'Product Review', reward: '1.2 EARN', status: 'verified', time: '2m ago', avatar: 'SM' },
  { user: 'Alex K.', type: 'survey', activity: 'User Survey', reward: '3.5 EARN', status: 'verified', time: '5m ago', avatar: 'AK' },
  { user: 'Jordan P.', type: 'task', activity: 'Data Entry Task', reward: '5.0 EARN', status: 'validating', time: '8m ago', avatar: 'JP' },
  { user: 'Morgan T.', type: 'review', activity: 'Service Review', reward: '0.8 EARN', status: 'verified', time: '12m ago', avatar: 'MT' },
  { user: 'Casey R.', type: 'task', activity: 'Content Creation', reward: '8.5 EARN', status: 'verified', time: '15m ago', avatar: 'CR' },
  { user: 'Riley H.', type: 'survey', activity: 'Market Research', reward: '2.2 EARN', status: 'verified', time: '18m ago', avatar: 'RH' }
];

const typeIcons = {
  review: Star,
  survey: ClipboardList,
  task: Briefcase
};

const typeColors = {
  review: 'text-chart-1 bg-chart-1/10',
  survey: 'text-chart-2 bg-chart-2/10',
  task: 'text-chart-3 bg-chart-3/10'
};

export default function ActivityFeed() {
  return (
    <section className="py-24 bg-muted/30" id="activity-feed">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="text-center mb-16 space-y-4">
          <Badge variant="secondary" className="px-4 py-2">Live Activity</Badge>
          <h2 className="text-4xl lg:text-5xl font-bold">Real-Time Earnings</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            See what others are earning right now. Join thousands earning daily.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          {activities.map((activity, index) => {
            const Icon = typeIcons[activity.type as keyof typeof typeIcons];
            const colorClass = typeColors[activity.type as keyof typeof typeColors];
            
            return (
              <Card 
                key={index} 
                className="p-6 hover-elevate transition-all"
                data-testid={`card-activity-${index}`}
              >
                <div className="flex items-center gap-4">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {activity.avatar}
                    </AvatarFallback>
                  </Avatar>

                  <div className={`w-10 h-10 rounded-lg ${colorClass} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">{activity.user}</span>
                      <span className="text-sm text-muted-foreground">completed</span>
                      <span className="text-sm font-medium">{activity.activity}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {activity.time}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold text-lg text-primary" data-testid={`text-reward-${index}`}>
                        +{activity.reward}
                      </div>
                    </div>
                    {activity.status === 'verified' ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" data-testid={`icon-status-verified-${index}`} />
                    ) : (
                      <Badge variant="outline" className="text-amber-500 border-amber-500" data-testid={`badge-status-${index}`}>
                        Validating
                      </Badge>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <p className="text-sm text-muted-foreground">
            Activity updates every few seconds • All rewards are validator-verified
          </p>
        </div>
      </div>
    </section>
  );
}
