import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Quote } from 'lucide-react';
import { SiSolana } from 'react-icons/si';

// TODO: remove mock functionality
const testimonials = [
  {
    name: 'Jamie Chen',
    role: 'Content Creator',
    avatar: 'JC',
    quote: 'I\'ve earned over $500 in the past month just by completing reviews and surveys during my commute. The reputation system makes it feel like a real progression.'
  },
  {
    name: 'Marcus Williams',
    role: 'Freelancer',
    avatar: 'MW',
    quote: 'The validator system ensures quality, which means my work is always valued fairly. The token rewards are transparent and instant on Solana.'
  }
];

const metrics = [
  { label: 'Total Earned', value: '$2.4M+', change: '+32%' },
  { label: 'Activities Completed', value: '1.2M+', change: '+18%' },
  { label: 'Active Validators', value: '450+', change: '+12%' }
];

export default function SocialProof() {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="text-center mb-16 space-y-4">
          <Badge variant="secondary" className="px-4 py-2">Trusted by Thousands</Badge>
          <h2 className="text-4xl lg:text-5xl font-bold">Join the Community</h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="p-8" data-testid={`card-testimonial-${index}`}>
              <Quote className="w-10 h-10 text-primary/20 mb-6" />
              <p className="text-lg mb-6 leading-relaxed">"{testimonial.quote}"</p>
              <div className="flex items-center gap-4">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {testimonial.avatar}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {metrics.map((metric, index) => (
            <Card key={index} className="p-8 text-center" data-testid={`card-metric-${index}`}>
              <div className="text-4xl font-bold text-primary mb-2">{metric.value}</div>
              <div className="text-sm text-muted-foreground mb-2">{metric.label}</div>
              <Badge variant="secondary" className="text-green-600">
                {metric.change} this month
              </Badge>
            </Card>
          ))}
        </div>

        <div className="flex justify-center">
          <Card className="p-6 inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <SiSolana className="w-6 h-6 text-primary" />
            </div>
            <div className="text-left">
              <div className="font-semibold">Built on Solana</div>
              <div className="text-sm text-muted-foreground">Fast, secure, and scalable</div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
