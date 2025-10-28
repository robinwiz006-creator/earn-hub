import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertUserAccountSchema,
  insertQuestSchema,
  insertActivitySchema,
  validateActivitySchema,
} from "@shared/schema";

export function registerRoutes(app: Express): Server {
  // User routes
  app.get("/api/user/:walletAddress", async (req, res) => {
    try {
      const user = await storage.getUserAccount(req.params.walletAddress);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/user", async (req, res) => {
    try {
      const data = insertUserAccountSchema.parse(req.body);
      const user = await storage.createUserAccount(data);
      res.json(user);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Quest routes
  app.get("/api/quests", async (req, res) => {
    try {
      const activeOnly = req.query.activeOnly === "true";
      const quests = await storage.getAllQuests(activeOnly);
      res.json(quests);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/quest/:id", async (req, res) => {
    try {
      const quest = await storage.getQuest(req.params.id);
      if (!quest) {
        return res.status(404).json({ error: "Quest not found" });
      }
      res.json(quest);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/quest", async (req, res) => {
    try {
      const data = insertQuestSchema.parse(req.body);
      const authorityId = req.body.authorityId || "ADMIN_WALLET_ADDRESS";
      const quest = await storage.createQuest(authorityId, data);
      res.json(quest);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/quest/:id/toggle", async (req, res) => {
    try {
      const quest = await storage.toggleQuest(req.params.id, req.body.isActive);
      res.json(quest);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Activity routes
  app.get("/api/activities/pending", async (req, res) => {
    try {
      const activities = await storage.getPendingActivities();
      res.json(activities);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/activities/user/:userId", async (req, res) => {
    try {
      const activities = await storage.getUserActivities(req.params.userId);
      res.json(activities);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/activities/quest/:questId", async (req, res) => {
    try {
      const activities = await storage.getQuestActivities(req.params.questId);
      res.json(activities);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/activity", async (req, res) => {
    try {
      const data = insertActivitySchema.parse(req.body);
      const userId = req.body.userId;
      if (!userId) {
        return res.status(400).json({ error: "userId required" });
      }
      const activity = await storage.createActivity(userId, data);
      res.json(activity);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/activity/:id/validate", async (req, res) => {
    try {
      const data = validateActivitySchema.parse(req.body);
      const validatorId = req.body.validatorId;
      if (!validatorId) {
        return res.status(400).json({ error: "validatorId required" });
      }
      const activity = await storage.validateActivity(req.params.id, validatorId, data);
      res.json(activity);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/activity/:id/claim", async (req, res) => {
    try {
      const activity = await storage.claimReward(req.params.id);
      res.json(activity);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Validator routes
  app.get("/api/validators", async (req, res) => {
    try {
      const validators = await storage.getAllValidators();
      res.json(validators);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/validator", async (req, res) => {
    try {
      const { walletAddress } = req.body;
      if (!walletAddress) {
        return res.status(400).json({ error: "walletAddress required" });
      }
      const validator = await storage.addValidator(walletAddress);
      res.json(validator);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/validator/:walletAddress", async (req, res) => {
    try {
      await storage.removeValidator(req.params.walletAddress);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
