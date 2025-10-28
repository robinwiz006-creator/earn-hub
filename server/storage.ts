import {
  type UserAccount,
  type Quest,
  type Activity,
  type Validator,
  type InsertUserAccount,
  type InsertQuest,
  type InsertActivity,
  type ValidateActivity,
  QuestCategory,
  ActivityStatus,
} from "@shared/schema";
import { randomUUID } from "crypto";

function calculateMultiplier(reputationScore: number): number {
  if (reputationScore >= 51) return 2.0;
  if (reputationScore >= 11) return 1.5;
  return 1.0;
}

export interface IStorage {
  // User operations
  getUserAccount(walletAddress: string): Promise<UserAccount | undefined>;
  createUserAccount(data: InsertUserAccount): Promise<UserAccount>;
  updateUserAccount(walletAddress: string, updates: Partial<UserAccount>): Promise<UserAccount>;
  
  // Quest operations
  getQuest(id: string): Promise<Quest | undefined>;
  getAllQuests(activeOnly?: boolean): Promise<Quest[]>;
  createQuest(authorityId: string, data: InsertQuest): Promise<Quest>;
  toggleQuest(id: string, isActive: boolean): Promise<Quest>;
  
  // Activity operations
  getActivity(id: string): Promise<Activity | undefined>;
  getUserActivities(userId: string): Promise<Activity[]>;
  getQuestActivities(questId: string): Promise<Activity[]>;
  getPendingActivities(): Promise<Activity[]>;
  createActivity(userId: string, data: InsertActivity): Promise<Activity>;
  validateActivity(id: string, validatorId: string, data: ValidateActivity): Promise<Activity>;
  claimReward(id: string): Promise<Activity>;
  
  // Validator operations
  getValidator(walletAddress: string): Promise<Validator | undefined>;
  getAllValidators(): Promise<Validator[]>;
  addValidator(walletAddress: string): Promise<Validator>;
  removeValidator(walletAddress: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, UserAccount>;
  private quests: Map<string, Quest>;
  private activities: Map<string, Activity>;
  private validators: Map<string, Validator>;
  
  constructor() {
    this.users = new Map();
    this.quests = new Map();
    this.activities = new Map();
    this.validators = new Map();
    
    // Seed with demo data
    this.seedData();
  }
  
  private seedData() {
    // Create demo admin user
    const adminWallet = "ADMIN_WALLET_ADDRESS";
    const adminUser: UserAccount = {
      id: randomUUID(),
      walletAddress: adminWallet,
      totalActivities: 0,
      reputationScore: 0,
      qualityAverage: 0,
      multiplier: 1.0,
      totalEarned: 0,
      lastClaimTime: Date.now(),
      createdAt: Date.now(),
    };
    this.users.set(adminWallet, adminUser);
    
    // Add admin as validator
    this.validators.set(adminWallet, {
      id: randomUUID(),
      walletAddress: adminWallet,
      isActive: true,
      totalValidations: 0,
      addedAt: Date.now(),
    });
    
    // Create demo quests
    const demoQuests: Array<Omit<Quest, 'id'>> = [
      {
        authorityId: adminUser.id,
        category: QuestCategory.REVIEW,
        rewardAmount: 100,
        difficulty: 3,
        title: "Review Popular DeFi Protocol",
        description: "Write a detailed review of a popular DeFi protocol including security analysis, user experience, and tokenomics.",
        requirements: ["Minimum 300 words", "Include at least 3 specific features", "Provide honest assessment"],
        totalCompletions: 24,
        isActive: true,
        createdAt: Date.now() - 86400000 * 7,
      },
      {
        authorityId: adminUser.id,
        category: QuestCategory.SURVEY,
        rewardAmount: 50,
        difficulty: 2,
        title: "Crypto User Experience Survey",
        description: "Complete a survey about your crypto wallet usage patterns and preferences.",
        requirements: ["Answer all 15 questions", "Provide detailed feedback", "Submit within 10 minutes"],
        totalCompletions: 156,
        isActive: true,
        createdAt: Date.now() - 86400000 * 5,
      },
      {
        authorityId: adminUser.id,
        category: QuestCategory.TASK,
        rewardAmount: 200,
        difficulty: 7,
        title: "Smart Contract Security Audit",
        description: "Audit a simple smart contract and identify potential security vulnerabilities.",
        requirements: ["Check for reentrancy risks", "Verify access controls", "Test edge cases"],
        totalCompletions: 8,
        isActive: true,
        createdAt: Date.now() - 86400000 * 3,
      },
      {
        authorityId: adminUser.id,
        category: QuestCategory.DATA,
        rewardAmount: 75,
        difficulty: 4,
        title: "Share Trading Data",
        description: "Share your anonymized crypto trading patterns to help improve market analysis tools.",
        requirements: ["Minimum 3 months of data", "Privacy preserved", "Data format verified"],
        totalCompletions: 42,
        isActive: true,
        createdAt: Date.now() - 86400000 * 2,
      },
      {
        authorityId: adminUser.id,
        category: QuestCategory.LOCATION,
        rewardAmount: 150,
        difficulty: 5,
        title: "Verify Crypto ATM Location",
        description: "Visit and verify the status of a crypto ATM in your area.",
        requirements: ["Photo proof required", "Verify operational status", "GPS coordinates"],
        totalCompletions: 15,
        isActive: true,
        createdAt: Date.now() - 86400000,
      },
    ];
    
    demoQuests.forEach(quest => {
      const id = randomUUID();
      this.quests.set(id, { ...quest, id });
    });
  }
  
  // User operations
  async getUserAccount(walletAddress: string): Promise<UserAccount | undefined> {
    return this.users.get(walletAddress);
  }
  
  async createUserAccount(data: InsertUserAccount): Promise<UserAccount> {
    const existing = this.users.get(data.walletAddress);
    if (existing) return existing;
    
    const user: UserAccount = {
      id: randomUUID(),
      walletAddress: data.walletAddress,
      totalActivities: 0,
      reputationScore: 0,
      qualityAverage: 0,
      multiplier: 1.0,
      totalEarned: 0,
      lastClaimTime: Date.now(),
      createdAt: Date.now(),
    };
    this.users.set(data.walletAddress, user);
    return user;
  }
  
  async updateUserAccount(walletAddress: string, updates: Partial<UserAccount>): Promise<UserAccount> {
    const user = this.users.get(walletAddress);
    if (!user) throw new Error("User not found");
    
    const updated = { ...user, ...updates };
    this.users.set(walletAddress, updated);
    return updated;
  }
  
  // Quest operations
  async getQuest(id: string): Promise<Quest | undefined> {
    return this.quests.get(id);
  }
  
  async getAllQuests(activeOnly = false): Promise<Quest[]> {
    const quests = Array.from(this.quests.values());
    return activeOnly ? quests.filter(q => q.isActive) : quests;
  }
  
  async createQuest(authorityId: string, data: InsertQuest): Promise<Quest> {
    const quest: Quest = {
      id: randomUUID(),
      authorityId,
      ...data,
      totalCompletions: 0,
      isActive: true,
      createdAt: Date.now(),
    };
    this.quests.set(quest.id, quest);
    return quest;
  }
  
  async toggleQuest(id: string, isActive: boolean): Promise<Quest> {
    const quest = this.quests.get(id);
    if (!quest) throw new Error("Quest not found");
    
    quest.isActive = isActive;
    this.quests.set(id, quest);
    return quest;
  }
  
  // Activity operations
  async getActivity(id: string): Promise<Activity | undefined> {
    return this.activities.get(id);
  }
  
  async getUserActivities(userId: string): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(a => a.userId === userId)
      .sort((a, b) => b.submittedAt - a.submittedAt);
  }
  
  async getQuestActivities(questId: string): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(a => a.questId === questId);
  }
  
  async getPendingActivities(): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(a => a.status === ActivityStatus.PENDING || a.status === ActivityStatus.VALIDATING)
      .sort((a, b) => a.submittedAt - b.submittedAt);
  }
  
  async createActivity(userId: string, data: InsertActivity): Promise<Activity> {
    const activity: Activity = {
      id: randomUUID(),
      userId,
      questId: data.questId,
      activityHash: data.activityHash,
      submittedAt: Date.now(),
      status: ActivityStatus.PENDING,
      qualityScore: 0,
      rewardClaimed: false,
      proofData: data.proofData,
    };
    this.activities.set(activity.id, activity);
    
    // Update user stats
    const user = Array.from(this.users.values()).find(u => u.id === userId);
    if (user) {
      user.totalActivities++;
      this.users.set(user.walletAddress, user);
    }
    
    return activity;
  }
  
  async validateActivity(id: string, validatorId: string, data: ValidateActivity): Promise<Activity> {
    const activity = this.activities.get(id);
    if (!activity) throw new Error("Activity not found");
    
    const user = Array.from(this.users.values()).find(u => u.id === activity.userId);
    if (!user) throw new Error("User not found");
    
    // Update activity
    activity.validatedAt = Date.now();
    activity.validatorId = validatorId;
    activity.qualityScore = data.qualityScore;
    activity.status = data.approved ? ActivityStatus.VERIFIED : ActivityStatus.REJECTED;
    this.activities.set(id, activity);
    
    // Update user reputation if approved
    if (data.approved) {
      const totalScore = user.qualityAverage * user.reputationScore;
      const newTotal = totalScore + data.qualityScore;
      user.reputationScore++;
      user.qualityAverage = newTotal / user.reputationScore;
      user.multiplier = calculateMultiplier(user.reputationScore);
      this.users.set(user.walletAddress, user);
      
      // Increment quest completions
      const quest = this.quests.get(activity.questId);
      if (quest) {
        quest.totalCompletions++;
        this.quests.set(quest.id, quest);
      }
    }
    
    // Update validator stats
    const validator = Array.from(this.validators.values()).find(v => v.id === validatorId);
    if (validator) {
      validator.totalValidations++;
      this.validators.set(validator.walletAddress, validator);
    }
    
    return activity;
  }
  
  async claimReward(id: string): Promise<Activity> {
    const activity = this.activities.get(id);
    if (!activity) throw new Error("Activity not found");
    if (activity.status !== ActivityStatus.VERIFIED) {
      throw new Error("Activity not verified");
    }
    if (activity.rewardClaimed) {
      throw new Error("Reward already claimed");
    }
    
    const quest = this.quests.get(activity.questId);
    if (!quest) throw new Error("Quest not found");
    
    const user = Array.from(this.users.values()).find(u => u.id === activity.userId);
    if (!user) throw new Error("User not found");
    
    // Calculate reward with multiplier
    const reward = quest.rewardAmount * user.multiplier;
    
    // Update activity
    activity.rewardClaimed = true;
    this.activities.set(id, activity);
    
    // Update user
    user.totalEarned += reward;
    user.lastClaimTime = Date.now();
    this.users.set(user.walletAddress, user);
    
    return activity;
  }
  
  // Validator operations
  async getValidator(walletAddress: string): Promise<Validator | undefined> {
    return this.validators.get(walletAddress);
  }
  
  async getAllValidators(): Promise<Validator[]> {
    return Array.from(this.validators.values()).filter(v => v.isActive);
  }
  
  async addValidator(walletAddress: string): Promise<Validator> {
    const existing = this.validators.get(walletAddress);
    if (existing) {
      existing.isActive = true;
      this.validators.set(walletAddress, existing);
      return existing;
    }
    
    const validator: Validator = {
      id: randomUUID(),
      walletAddress,
      isActive: true,
      totalValidations: 0,
      addedAt: Date.now(),
    };
    this.validators.set(walletAddress, validator);
    return validator;
  }
  
  async removeValidator(walletAddress: string): Promise<void> {
    const validator = this.validators.get(walletAddress);
    if (validator) {
      validator.isActive = false;
      this.validators.set(walletAddress, validator);
    }
  }
}

export const storage = new MemStorage();
