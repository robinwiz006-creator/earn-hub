import { useQuery, useMutation } from "@tanstack/react-query";
import { useWallet } from "@/contexts/WalletContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, TrendingUp, CheckCircle, Clock, DollarSign } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { UserAccount, Activity, Quest } from "@shared/schema";

export default function Dashboard() {
  const { walletAddress, isConnected } = useWallet();
  const { toast } = useToast();

  // Fetch user account
  const { data: user, isLoading: loadingUser } = useQuery<UserAccount>({
    queryKey: ["/api/user", walletAddress],
    enabled: isConnected && !!walletAddress,
  });

  // Fetch user activities
  const { data: activities = [], isLoading: loadingActivities } = useQuery<Activity[]>({
    queryKey: ["/api/activities/user", user?.id],
    enabled: !!user?.id,
  });

  // Fetch all quests to show available ones
  const { data: quests = [] } = useQuery<Quest[]>({
    queryKey: ["/api/quests"],
    queryFn: async () => {
      const res = await fetch("/api/quests?activeOnly=true");
      return res.json();
    },
  });

  // Claim reward mutation
  const claimMutation = useMutation({
    mutationFn: async (activityId: string) => {
      return apiRequest("POST", `/api/activity/${activityId}/claim`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities/user"] });
      toast({
        title: "Reward Claimed!",
        description: "Tokens have been added to your balance.",
      });
    },
  });

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Connect Your Wallet</CardTitle>
            <CardDescription>
              Please connect your wallet to view your dashboard
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (loadingUser) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  const pendingActivities = activities.filter(a => a.status === "pending" || a.status === "validating");
  const verifiedActivities = activities.filter(a => a.status === "verified");
  const unclaimedRewards = verifiedActivities.filter(a => !a.rewardClaimed);

  const getMultiplierBadge = (multiplier: number) => {
    if (multiplier >= 2.0) return { label: "Expert", variant: "default" as const };
    if (multiplier >= 1.5) return { label: "Verified", variant: "secondary" as const };
    return { label: "Beginner", variant: "outline" as const };
  };

  const multiplierBadge = user ? getMultiplierBadge(user.multiplier) : { label: "New", variant: "outline" as const };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Track your earning journey</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card data-testid="card-total-earned">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-earned">
              {user?.totalEarned?.toFixed(2) || "0.00"} EARN
            </div>
            <p className="text-xs text-muted-foreground">
              +{(user?.totalEarned || 0) * 0.12 || 0} this week
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-reputation">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reputation</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold" data-testid="text-reputation-score">
                {user?.reputationScore || 0}
              </div>
              <Badge variant={multiplierBadge.variant}>
                {multiplierBadge.label}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {user?.multiplier}x multiplier
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-activities">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Activities</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-activities">
              {user?.totalActivities || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {pendingActivities.length} pending validation
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-quality">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-quality-average">
              {user?.qualityAverage || 0}/100
            </div>
            <p className="text-xs text-muted-foreground">
              Average across all activities
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Unclaimed Rewards */}
      {unclaimedRewards.length > 0 && (
        <Card className="mb-8 border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Unclaimed Rewards
            </CardTitle>
            <CardDescription>
              You have {unclaimedRewards.length} reward{unclaimedRewards.length !== 1 ? 's' : ''} ready to claim
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {unclaimedRewards.map((activity) => {
              const quest = quests.find(q => q.id === activity.questId);
              const reward = quest ? quest.rewardAmount * (user?.multiplier || 1) : 0;
              
              return (
                <div key={activity.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">{quest?.title || "Unknown Quest"}</p>
                    <p className="text-sm text-muted-foreground">
                      Quality Score: {activity.qualityScore}/100
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-bold text-primary">{reward.toFixed(2)} EARN</p>
                      <p className="text-xs text-muted-foreground">
                        {user?.multiplier}x multiplier
                      </p>
                    </div>
                    <Button
                      onClick={() => claimMutation.mutate(activity.id)}
                      disabled={claimMutation.isPending}
                      data-testid={`button-claim-${activity.id}`}
                    >
                      Claim
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
          <CardDescription>Your latest submissions and their status</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingActivities ? (
            <div className="text-center py-8 text-muted-foreground">Loading activities...</div>
          ) : activities.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No activities yet</p>
              <Link href="/quests">
                <Button data-testid="button-browse-quests">Browse Quests</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.slice(0, 10).map((activity) => {
                const quest = quests.find(q => q.id === activity.questId);
                const statusConfig = {
                  pending: { label: "Pending", variant: "outline" as const, icon: Clock },
                  validating: { label: "Validating", variant: "secondary" as const, icon: Clock },
                  verified: { label: "Verified", variant: "default" as const, icon: CheckCircle },
                  rejected: { label: "Rejected", variant: "destructive" as const, icon: Clock },
                };
                const status = statusConfig[activity.status] || statusConfig.pending;
                const Icon = status.icon;

                return (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                    data-testid={`activity-${activity.id}`}
                  >
                    <div className="flex-1">
                      <p className="font-medium">{quest?.title || "Unknown Quest"}</p>
                      <p className="text-sm text-muted-foreground">
                        Submitted {new Date(activity.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      {activity.status === "verified" && (
                        <div className="text-right">
                          <p className="text-sm font-medium">Quality: {activity.qualityScore}/100</p>
                        </div>
                      )}
                      <Badge variant={status.variant} className="flex items-center gap-1">
                        <Icon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                      {activity.status === "verified" && !activity.rewardClaimed && (
                        <Badge variant="outline" className="bg-primary/10">
                          Reward Ready
                        </Badge>
                      )}
                      {activity.rewardClaimed && (
                        <Badge variant="outline">
                          Claimed
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
