import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Star, Users, CheckCircle2 } from "lucide-react";
import type { Quest } from "@shared/schema";

export default function Quests() {
  const { data: quests = [], isLoading } = useQuery<Quest[]>({
    queryKey: ["/api/quests"],
    queryFn: async () => {
      const res = await fetch("/api/quests?activeOnly=true");
      return res.json();
    },
  });

  const categoryColors = {
    review: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    survey: "bg-green-500/10 text-green-500 border-green-500/20",
    task: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    data: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    location: "bg-pink-500/10 text-pink-500 border-pink-500/20",
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 3) return { label: "Easy", variant: "outline" as const };
    if (difficulty <= 6) return { label: "Medium", variant: "secondary" as const };
    return { label: "Hard", variant: "default" as const };
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-muted rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Available Quests</h1>
        <p className="text-muted-foreground">
          Complete quests to earn rewards and build your reputation
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {quests.map((quest) => {
          const difficulty = getDifficultyLabel(quest.difficulty);
          
          return (
            <Card
              key={quest.id}
              className="hover-elevate transition-all"
              data-testid={`quest-card-${quest.id}`}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge
                        className={categoryColors[quest.category]}
                        data-testid={`badge-category-${quest.id}`}
                      >
                        {quest.category.charAt(0).toUpperCase() + quest.category.slice(1)}
                      </Badge>
                      <Badge variant={difficulty.variant}>
                        {difficulty.label}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl">{quest.title}</CardTitle>
                    <CardDescription className="mt-2">
                      {quest.description}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">
                      {quest.rewardAmount} EARN
                    </div>
                    <p className="text-xs text-muted-foreground">Base reward</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2 text-sm">Requirements:</h4>
                    <ul className="space-y-1">
                      {quest.requirements.map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{quest.totalCompletions} completed</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4" />
                        <span>Difficulty {quest.difficulty}/10</span>
                      </div>
                    </div>
                    <Link href={`/quest/${quest.id}`}>
                      <Button data-testid={`button-start-quest-${quest.id}`}>
                        Start Quest
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {quests.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground">No active quests available at the moment.</p>
            <p className="text-sm text-muted-foreground mt-2">Check back soon for new opportunities!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
