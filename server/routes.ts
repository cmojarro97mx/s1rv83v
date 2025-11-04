import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { storage } from "./storage";
import { 
  loginSchema, 
  surveyWithQuestionsSchema, 
  responseWithContactSchema 
} from "@shared/schema";
import { isValidPhoneNumber } from "libphonenumber-js";

// Extend Express Session
declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

function generatePublicUrl(): string {
  return randomBytes(8).toString("hex");
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "survey-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      },
    })
  );

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    next();
  };

  // ===== AUTH ROUTES =====
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session.userId = user.id;
      const { password: _, ...userWithoutPassword } = user;

      res.json({ user: userWithoutPassword });
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  });

  // ===== DASHBOARD ROUTES =====
  app.get("/api/dashboard/stats", requireAuth, async (req, res) => {
    try {
      const surveys = await storage.getSurveysByUserId(req.session.userId!);
      const activeSurveys = surveys.filter((s) => s.isActive);

      let totalResponses = 0;
      let totalContacts = 0;

      for (const survey of surveys) {
        const responses = await storage.getResponsesBySurveyId(survey.id);
        const contacts = await storage.getContactsBySurveyId(survey.id);
        totalResponses += responses.length;
        totalContacts += contacts.length;
      }

      res.json({
        totalSurveys: surveys.length,
        activeSurveys: activeSurveys.length,
        totalResponses,
        totalContacts,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // ===== SURVEY ROUTES =====
  app.get("/api/surveys", requireAuth, async (req, res) => {
    try {
      const surveys = await storage.getSurveysByUserId(req.session.userId!);
      res.json(surveys);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch surveys" });
    }
  });

  app.get("/api/surveys/:id", requireAuth, async (req, res) => {
    try {
      const survey = await storage.getSurvey(req.params.id);
      if (!survey) {
        return res.status(404).json({ error: "Survey not found" });
      }

      if (survey.userId !== req.session.userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      res.json(survey);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch survey" });
    }
  });

  app.post("/api/surveys", requireAuth, async (req, res) => {
    try {
      const data = surveyWithQuestionsSchema.parse(req.body);

      // Generate unique public URL
      let publicUrl = generatePublicUrl();
      while (await storage.getSurveyByPublicUrl(publicUrl)) {
        publicUrl = generatePublicUrl();
      }

      const survey = await storage.createSurvey({
        userId: req.session.userId!,
        title: data.title,
        description: data.description,
        isActive: data.isActive,
        publicUrl,
      });

      // Create questions
      for (const questionData of data.questions) {
        await storage.createQuestion({
          surveyId: survey.id,
          type: questionData.type,
          question: questionData.question,
          required: questionData.required,
          options: questionData.options,
          order: questionData.order,
        });
      }

      res.json(survey);
    } catch (error) {
      console.error("Error creating survey:", error);
      res.status(400).json({ error: "Failed to create survey" });
    }
  });

  app.put("/api/surveys/:id", requireAuth, async (req, res) => {
    try {
      const survey = await storage.getSurvey(req.params.id);
      if (!survey) {
        return res.status(404).json({ error: "Survey not found" });
      }

      if (survey.userId !== req.session.userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const data = surveyWithQuestionsSchema.parse(req.body);

      const updated = await storage.updateSurvey(req.params.id, {
        title: data.title,
        description: data.description,
        isActive: data.isActive,
      });

      // Update questions: delete old ones and create new ones
      await storage.deleteQuestionsBySurveyId(req.params.id);
      for (const questionData of data.questions) {
        await storage.createQuestion({
          surveyId: req.params.id,
          type: questionData.type,
          question: questionData.question,
          required: questionData.required,
          options: questionData.options,
          order: questionData.order,
        });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating survey:", error);
      res.status(400).json({ error: "Failed to update survey" });
    }
  });

  app.delete("/api/surveys/:id", requireAuth, async (req, res) => {
    try {
      const survey = await storage.getSurvey(req.params.id);
      if (!survey) {
        return res.status(404).json({ error: "Survey not found" });
      }

      if (survey.userId !== req.session.userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      await storage.deleteSurvey(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete survey" });
    }
  });

  app.get("/api/surveys/:id/questions", requireAuth, async (req, res) => {
    try {
      const survey = await storage.getSurvey(req.params.id);
      if (!survey) {
        return res.status(404).json({ error: "Survey not found" });
      }

      if (survey.userId !== req.session.userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const questions = await storage.getQuestionsBySurveyId(req.params.id);
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  app.get("/api/surveys/:id/responses", requireAuth, async (req, res) => {
    try {
      const survey = await storage.getSurvey(req.params.id);
      if (!survey) {
        return res.status(404).json({ error: "Survey not found" });
      }

      if (survey.userId !== req.session.userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const responses = await storage.getResponsesBySurveyId(req.params.id);
      res.json(responses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch responses" });
    }
  });

  app.get("/api/surveys/:id/contacts", requireAuth, async (req, res) => {
    try {
      const survey = await storage.getSurvey(req.params.id);
      if (!survey) {
        return res.status(404).json({ error: "Survey not found" });
      }

      if (survey.userId !== req.session.userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const contacts = await storage.getContactsBySurveyId(req.params.id);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  // ===== CONTACTS ROUTES =====
  app.get("/api/contacts", requireAuth, async (req, res) => {
    try {
      const surveys = await storage.getSurveysByUserId(req.session.userId!);
      const allContacts = [];

      for (const survey of surveys) {
        const contacts = await storage.getContactsBySurveyId(survey.id);
        allContacts.push(...contacts);
      }

      // Sort by most recent
      allContacts.sort(
        (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime()
      );

      res.json(allContacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  // ===== ANALYTICS ROUTES =====
  app.get("/api/analytics", requireAuth, async (req, res) => {
    try {
      const surveys = await storage.getSurveysByUserId(req.session.userId!);
      const activeSurveys = surveys.filter((s) => s.isActive);

      let totalResponses = 0;
      let totalContacts = 0;
      const topSurveys = [];

      for (const survey of surveys) {
        const responses = await storage.getResponsesBySurveyId(survey.id);
        const contacts = await storage.getContactsBySurveyId(survey.id);

        totalResponses += responses.length;
        totalContacts += contacts.length;

        topSurveys.push({
          survey,
          responseCount: responses.length,
          contactCount: contacts.length,
        });
      }

      // Sort by response count
      topSurveys.sort((a, b) => b.responseCount - a.responseCount);

      res.json({
        totalSurveys: surveys.length,
        activeSurveys: activeSurveys.length,
        totalResponses,
        totalContacts,
        topSurveys: topSurveys.slice(0, 10),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // ===== PUBLIC ROUTES =====
  app.get("/api/public/surveys/:publicUrl", async (req, res) => {
    try {
      const survey = await storage.getSurveyByPublicUrl(req.params.publicUrl);
      if (!survey || !survey.isActive) {
        return res.status(404).json({ error: "Survey not found" });
      }

      res.json(survey);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch survey" });
    }
  });

  app.get("/api/public/surveys/:publicUrl/questions", async (req, res) => {
    try {
      const survey = await storage.getSurveyByPublicUrl(req.params.publicUrl);
      if (!survey || !survey.isActive) {
        return res.status(404).json({ error: "Survey not found" });
      }

      const questions = await storage.getQuestionsBySurveyId(survey.id);
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  app.post("/api/public/surveys/:publicUrl/responses", async (req, res) => {
    try {
      const survey = await storage.getSurveyByPublicUrl(req.params.publicUrl);
      if (!survey || !survey.isActive) {
        return res.status(404).json({ error: "Survey not found" });
      }

      const data = responseWithContactSchema.parse(req.body);

      // Create response
      const response = await storage.createResponse({
        surveyId: survey.id,
        answers: data.answers,
      });

      // Create contact if provided
      if (data.contact && (data.contact.name || data.contact.whatsappNumber)) {
        const isWhatsappVerified = data.contact.whatsappNumber
          ? isValidPhoneNumber(data.contact.whatsappNumber)
          : false;

        await storage.createContact({
          responseId: response.id,
          surveyId: survey.id,
          name: data.contact.name,
          whatsappNumber: data.contact.whatsappNumber,
          isWhatsappVerified,
        });
      }

      res.json({ success: true, responseId: response.id });
    } catch (error) {
      console.error("Error submitting response:", error);
      res.status(400).json({ error: "Failed to submit response" });
    }
  });

  app.get("/api/public/results", async (req, res) => {
    try {
      const surveys = await storage.getAllSurveys();
      const results = [];

      for (const survey of surveys) {
        const responseCount = await storage.getResponseCount(survey.id);
        const contacts = await storage.getContactsBySurveyId(survey.id);

        results.push({
          survey,
          responseCount,
          contactCount: contacts.length,
        });
      }

      // Sort by response count
      results.sort((a, b) => b.responseCount - a.responseCount);

      res.json(results);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch public results" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
