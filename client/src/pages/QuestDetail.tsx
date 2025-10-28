import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { useWallet } from "@/contexts/WalletContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Quest, UserAccount } from "@shared/schema";

export default function QuestDetail() {
  const [, params] = useRoute("/quest/:id");
  const [, setLocation] = useLocation();
  const { walletAddress, isConnected } = useWallet();
  const { toast } = useToast();
  
  const [proofText, setProofText] = useState("");
  const [proofUrl, setProofUrl] = useState("");

  const questId = params?.id;

  // Fetch quest details
  const { data: quest, isLoading } = useQuery<Quest>({
    queryKey: ["/api/quest", questId],
    enabled: !!questId,
  });

  // Fetch user account
  const { data: user } = useQuery<UserAccount>({
    queryKey: ["/api/user", walletAddress],
    enabled: isConnected && !!walletAddress,
  });

  // Submit activity mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("User not found");
      
      // Create activity hash from proof
      const activityHash = btoa(`${questId}-${Date.now()}-${Math.random()}`).substring(0, 64);
      
      return apiRequest("POST", "/api/activity", {
        userId: user.id,
        questId,
        activityHash,
        proofData: {
          text: proofText,
          url: proofUrl,
          timestamp: Date.now(),
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Quest Submitted!",
        description: "Your submission is pending validation.",
      });
      setLocation("/dashboard");
    },
  });

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Connect Your Wallet</CardTitle>
            <CardDescription>
              Please connect your wallet to start this quest
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">Loading quest...</div>
      </div>
    );
  }

  if (!quest) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Quest Not Found</CardTitle>
            <CardDescription>The quest you're looking for doesn't exist.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const categoryColors = {
    review: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    survey: "bg-green-500/10 text-green-500 border-green-500/20",
    task: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    data: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    location: "bg-pink-500/10 text-pink-500 border-pink-500/20",
  };

  const potentialReward = user ? quest.rewardAmount * user.multiplier : quest.rewardAmount;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button
        variant="ghost"
        onClick={() => setLocation("/quests")}
        className="mb-4"
        data-testid="button-back"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Quests
      </Button>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <Badge className={categoryColors[quest.category]} data-testid="badge-category">
                {quest.category.charAt(0).toUpperCase() + quest.category.slice(1)}
              </Badge>
              <CardTitle className="text-2xl mt-2">{quest.title}</CardTitle>
              <CardDescription className="mt-2">{quest.description}</CardDescription>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary" data-testid="text-reward">
                {quest.rewardAmount} EARN
              </div>
              <p className="text-xs text-muted-foreground">Base reward</p>
              {user && user.multiplier > 1 && (
                <p className="text-sm text-primary font-medium mt-1">
                  {potentialReward.toFixed(2)} EARN with {user.multiplier}x multiplier
                </p>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Requirements</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {quest.requirements.map((req, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 mt-0.5 text-primary flex-shrink-0" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Submit Your Work</CardTitle>
          <CardDescription>
            Provide proof of completion. A validator will review and score your submission.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="proof-text">Detailed Explanation *</Label>
            <Textarea
              id="proof-text"
              placeholder={`Describe how you completed the ${quest.category}...`}
              value={proofText}
              onChange={(e) => setProofText(e.target.value)}
              rows={6}
              data-testid="textarea-proof"
            />
            <p className="text-xs text-muted-foreground">
              Provide a detailed description of your work. Quality matters!
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="proof-url">Supporting Link (Optional)</Label>
            <Input
              id="proof-url"
              type="url"
              placeholder="https://..."
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              data-testid="input-proof-url"
            />
            <p className="text-xs text-muted-foreground">
              Link to external proof, document, or portfolio
            </p>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg space-y-2">
            <h4 className="font-medium text-sm">Quality Scoring</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Validators will score your work from 0-100</li>
              <li>• Higher quality scores improve your reputation</li>
              <li>• Your average quality score affects your multiplier</li>
              <li>• Low-quality submissions may be rejected</li>
            </ul>
          </div>

          <Button
            onClick={() => submitMutation.mutate()}
            disabled={!proofText || submitMutation.isPending}
            className="w-full"
            data-testid="button-submit-quest"
          >
            {submitMutation.isPending ? "Submitting..." : "Submit Quest"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
