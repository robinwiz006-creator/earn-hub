import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useWallet } from "@/contexts/WalletContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlusCircle, Users, Activity as ActivityIcon, ToggleLeft, ToggleRight } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { QuestCategory } from "@shared/schema";
import type { Quest, Activity, Validator } from "@shared/schema";

export default function Admin() {
  const { isAdmin } = useWallet();
  const { toast } = useToast();

  const [newQuest, setNewQuest] = useState({
    category: QuestCategory.REVIEW,
    rewardAmount: 100,
    difficulty: 5,
    title: "",
    description: "",
    requirements: [""],
  });

  const [validatorAddress, setValidatorAddress] = useState("");

  // Fetch all quests
  const { data: quests = [] } = useQuery<Quest[]>({
    queryKey: ["/api/quests"],
    queryFn: async () => {
      const res = await fetch("/api/quests");
      return res.json();
    },
    enabled: isAdmin,
  });

  // Fetch pending activities
  const { data: pendingActivities = [] } = useQuery<Activity[]>({
    queryKey: ["/api/activities/pending"],
    enabled: isAdmin,
  });

  // Fetch validators
  const { data: validators = [] } = useQuery<Validator[]>({
    queryKey: ["/api/validators"],
    enabled: isAdmin,
  });

  // Create quest mutation
  const createQuestMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/quest", newQuest);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quests"] });
      toast({
        title: "Quest Created!",
        description: "The new quest is now available.",
      });
      setNewQuest({
        category: QuestCategory.REVIEW,
        rewardAmount: 100,
        difficulty: 5,
        title: "",
        description: "",
        requirements: [""],
      });
    },
  });

  // Toggle quest mutation
  const toggleQuestMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/quest/${id}/toggle`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quests"] });
      toast({
        title: "Quest Updated",
        description: "Quest status has been changed.",
      });
    },
  });

  // Add validator mutation
  const addValidatorMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/validator", { walletAddress: validatorAddress });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/validators"] });
      toast({
        title: "Validator Added",
        description: "New validator has been added to the whitelist.",
      });
      setValidatorAddress("");
    },
  });

  // Validate activity mutation
  const validateActivityMutation = useMutation({
    mutationFn: async ({ activityId, qualityScore, approved, validatorId }: any) => {
      return apiRequest("PATCH", `/api/activity/${activityId}/validate`, {
        qualityScore,
        approved,
        validatorId,
      });
    },
    onSuccess: () => {
      // Invalidate all activity-related queries using predicate to match all variations
      queryClient.invalidateQueries({ 
        predicate: (query) => {
          const key = query.queryKey[0];
          return key === "/api/activities/user" || key === "/api/activities/pending" || key === "/api/activities";
        }
      });
      // Also invalidate user queries to update stats
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "/api/user"
      });
      toast({
        title: "Activity Validated",
        description: "The activity has been processed.",
      });
    },
  });

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              This page is only accessible to administrators.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
        <p className="text-muted-foreground">Manage quests, validators, and activities</p>
      </div>

      <Tabs defaultValue="quests" className="space-y-4">
        <TabsList>
          <TabsTrigger value="quests" data-testid="tab-quests">
            Quests
          </TabsTrigger>
          <TabsTrigger value="validation" data-testid="tab-validation">
            Validation ({pendingActivities.length})
          </TabsTrigger>
          <TabsTrigger value="validators" data-testid="tab-validators">
            Validators
          </TabsTrigger>
        </TabsList>

        {/* Quests Tab */}
        <TabsContent value="quests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PlusCircle className="h-5 w-5" />
                Create New Quest
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={newQuest.category}
                    onValueChange={(value) =>
                      setNewQuest({ ...newQuest, category: value as QuestCategory })
                    }
                  >
                    <SelectTrigger id="category" data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={QuestCategory.REVIEW}>Review</SelectItem>
                      <SelectItem value={QuestCategory.SURVEY}>Survey</SelectItem>
                      <SelectItem value={QuestCategory.TASK}>Task</SelectItem>
                      <SelectItem value={QuestCategory.DATA}>Data</SelectItem>
                      <SelectItem value={QuestCategory.LOCATION}>Location</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reward">Reward Amount (EARN)</Label>
                  <Input
                    id="reward"
                    type="number"
                    value={newQuest.rewardAmount}
                    onChange={(e) =>
                      setNewQuest({ ...newQuest, rewardAmount: Number(e.target.value) })
                    }
                    data-testid="input-reward"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newQuest.title}
                  onChange={(e) => setNewQuest({ ...newQuest, title: e.target.value })}
                  placeholder="Enter quest title..."
                  data-testid="input-title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newQuest.description}
                  onChange={(e) => setNewQuest({ ...newQuest, description: e.target.value })}
                  placeholder="Enter quest description..."
                  data-testid="textarea-description"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requirements">Requirements (comma-separated)</Label>
                <Textarea
                  id="requirements"
                  value={newQuest.requirements.join(", ")}
                  onChange={(e) =>
                    setNewQuest({
                      ...newQuest,
                      requirements: e.target.value.split(",").map((r) => r.trim()),
                    })
                  }
                  placeholder="Requirement 1, Requirement 2, Requirement 3..."
                  data-testid="textarea-requirements"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty (1-10)</Label>
                <Input
                  id="difficulty"
                  type="number"
                  min="1"
                  max="10"
                  value={newQuest.difficulty}
                  onChange={(e) =>
                    setNewQuest({ ...newQuest, difficulty: Number(e.target.value) })
                  }
                  data-testid="input-difficulty"
                />
              </div>

              <Button
                onClick={() => createQuestMutation.mutate()}
                disabled={!newQuest.title || !newQuest.description || createQuestMutation.isPending}
                className="w-full"
                data-testid="button-create-quest"
              >
                Create Quest
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>All Quests ({quests.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {quests.map((quest) => (
                  <div
                    key={quest.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                    data-testid={`quest-item-${quest.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{quest.title}</p>
                        <Badge variant={quest.isActive ? "default" : "outline"}>
                          {quest.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {quest.category} • {quest.rewardAmount} EARN • {quest.totalCompletions}{" "}
                        completions
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        toggleQuestMutation.mutate({ id: quest.id, isActive: !quest.isActive })
                      }
                      data-testid={`button-toggle-${quest.id}`}
                    >
                      {quest.isActive ? (
                        <>
                          <ToggleRight className="h-4 w-4 mr-2" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="h-4 w-4 mr-2" />
                          Activate
                        </>
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Validation Tab */}
        <TabsContent value="validation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ActivityIcon className="h-5 w-5" />
                Pending Validation ({pendingActivities.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingActivities.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No activities pending validation
                </p>
              ) : (
                <div className="space-y-4">
                  {pendingActivities.map((activity) => {
                    const quest = quests.find((q) => q.id === activity.questId);
                    return (
                      <div
                        key={activity.id}
                        className="border rounded-lg p-4 space-y-3"
                        data-testid={`pending-activity-${activity.id}`}
                      >
                        <div>
                          <p className="font-medium">{quest?.title || "Unknown Quest"}</p>
                          <p className="text-sm text-muted-foreground">
                            Submitted {new Date(activity.submittedAt).toLocaleString()}
                          </p>
                        </div>

                        {activity.proofData && (
                          <div className="bg-muted/50 p-3 rounded">
                            <p className="text-sm whitespace-pre-wrap">{activity.proofData.text}</p>
                            {activity.proofData.url && (
                              <a
                                href={activity.proofData.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-primary hover:underline mt-2 inline-block"
                              >
                                View Supporting Link →
                              </a>
                            )}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="Quality Score (0-100)"
                            id={`score-${activity.id}`}
                            data-testid={`input-quality-score-${activity.id}`}
                          />
                          <Button
                            onClick={() => {
                              const scoreInput = document.getElementById(
                                `score-${activity.id}`
                              ) as HTMLInputElement;
                              const qualityScore = Number(scoreInput.value);
                              if (qualityScore < 0 || qualityScore > 100) {
                                toast({
                                  title: "Invalid Score",
                                  description: "Quality score must be between 0-100",
                                  variant: "destructive",
                                });
                                return;
                              }
                              validateActivityMutation.mutate({
                                activityId: activity.id,
                                qualityScore,
                                approved: true,
                                validatorId: "ADMIN_WALLET_ADDRESS",
                              });
                            }}
                            data-testid={`button-approve-${activity.id}`}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={() => {
                              validateActivityMutation.mutate({
                                activityId: activity.id,
                                qualityScore: 0,
                                approved: false,
                                validatorId: "ADMIN_WALLET_ADDRESS",
                              });
                            }}
                            data-testid={`button-reject-${activity.id}`}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Validators Tab */}
        <TabsContent value="validators" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Add Validator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Wallet Address"
                  value={validatorAddress}
                  onChange={(e) => setValidatorAddress(e.target.value)}
                  data-testid="input-validator-address"
                />
                <Button
                  onClick={() => addValidatorMutation.mutate()}
                  disabled={!validatorAddress || addValidatorMutation.isPending}
                  data-testid="button-add-validator"
                >
                  Add
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Active Validators ({validators.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {validators.map((validator) => (
                  <div
                    key={validator.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                    data-testid={`validator-${validator.id}`}
                  >
                    <div>
                      <p className="font-mono text-sm">{validator.walletAddress}</p>
                      <p className="text-xs text-muted-foreground">
                        {validator.totalValidations} validations
                      </p>
                    </div>
                  </div>
                ))}
                {validators.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No validators yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
