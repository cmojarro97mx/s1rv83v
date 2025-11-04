import { 
  type User, 
  type InsertUser,
  type Survey,
  type InsertSurvey,
  type QuestionData,
  type InsertQuestion,
  type Response,
  type InsertResponse,
  type Contact,
  type InsertContact
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Survey methods
  getSurvey(id: string): Promise<Survey | undefined>;
  getSurveyByPublicUrl(publicUrl: string): Promise<Survey | undefined>;
  getSurveysByUserId(userId: string): Promise<Survey[]>;
  getAllSurveys(): Promise<Survey[]>;
  createSurvey(survey: InsertSurvey & { publicUrl: string }): Promise<Survey>;
  updateSurvey(id: string, survey: Partial<InsertSurvey>): Promise<Survey | undefined>;
  deleteSurvey(id: string): Promise<boolean>;
  
  // Question methods
  getQuestionsBySurveyId(surveyId: string): Promise<QuestionData[]>;
  createQuestion(question: InsertQuestion): Promise<QuestionData>;
  deleteQuestionsBySurveyId(surveyId: string): Promise<void>;
  
  // Response methods
  getResponse(id: string): Promise<Response | undefined>;
  getResponsesBySurveyId(surveyId: string): Promise<Response[]>;
  createResponse(response: InsertResponse): Promise<Response>;
  getResponseCount(surveyId: string): Promise<number>;
  
  // Contact methods
  getContact(id: string): Promise<Contact | undefined>;
  getContactsBySurveyId(surveyId: string): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private surveys: Map<string, Survey>;
  private questions: Map<string, QuestionData>;
  private responses: Map<string, Response>;
  private contacts: Map<string, Contact>;

  constructor() {
    this.users = new Map();
    this.surveys = new Map();
    this.questions = new Map();
    this.responses = new Map();
    this.contacts = new Map();
    
    // Create default test user synchronously
    this.initializeTestUser();
  }

  private initializeTestUser() {
    // Hash password synchronously for test user
    const hashedPassword = bcrypt.hashSync("test123", 10);
    const testUser: User = {
      id: "test-user-id",
      username: "testuser",
      password: hashedPassword,
      createdAt: new Date(),
    };
    this.users.set(testUser.id, testUser);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Survey methods
  async getSurvey(id: string): Promise<Survey | undefined> {
    return this.surveys.get(id);
  }

  async getSurveyByPublicUrl(publicUrl: string): Promise<Survey | undefined> {
    return Array.from(this.surveys.values()).find(
      (survey) => survey.publicUrl === publicUrl
    );
  }

  async getSurveysByUserId(userId: string): Promise<Survey[]> {
    return Array.from(this.surveys.values())
      .filter((survey) => survey.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getAllSurveys(): Promise<Survey[]> {
    return Array.from(this.surveys.values())
      .filter((survey) => survey.isActive)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createSurvey(survey: InsertSurvey & { publicUrl: string }): Promise<Survey> {
    const id = randomUUID();
    const newSurvey: Survey = {
      ...survey,
      id,
      description: survey.description ?? null,
      isActive: survey.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.surveys.set(id, newSurvey);
    return newSurvey;
  }

  async updateSurvey(id: string, updates: Partial<InsertSurvey>): Promise<Survey | undefined> {
    const survey = this.surveys.get(id);
    if (!survey) return undefined;

    const updated: Survey = {
      ...survey,
      ...updates,
      updatedAt: new Date(),
    };
    this.surveys.set(id, updated);
    return updated;
  }

  async deleteSurvey(id: string): Promise<boolean> {
    // Delete associated questions, responses, and contacts
    await this.deleteQuestionsBySurveyId(id);
    
    // Delete responses and contacts
    const responsesToDelete = Array.from(this.responses.values())
      .filter(r => r.surveyId === id);
    responsesToDelete.forEach(r => {
      this.responses.delete(r.id);
      // Delete associated contacts
      Array.from(this.contacts.values())
        .filter(c => c.responseId === r.id)
        .forEach(c => this.contacts.delete(c.id));
    });
    
    return this.surveys.delete(id);
  }

  // Question methods
  async getQuestionsBySurveyId(surveyId: string): Promise<QuestionData[]> {
    return Array.from(this.questions.values())
      .filter((q) => q.surveyId === surveyId)
      .sort((a, b) => a.order - b.order);
  }

  async createQuestion(question: InsertQuestion): Promise<QuestionData> {
    const id = randomUUID();
    const newQuestion: QuestionData = {
      ...question,
      id,
      options: question.options ? (question.options as string[]) : null,
      required: question.required ?? false,
    };
    this.questions.set(id, newQuestion);
    return newQuestion;
  }

  async deleteQuestionsBySurveyId(surveyId: string): Promise<void> {
    const questionsToDelete = Array.from(this.questions.values())
      .filter((q) => q.surveyId === surveyId);
    questionsToDelete.forEach((q) => this.questions.delete(q.id));
  }

  // Response methods
  async getResponse(id: string): Promise<Response | undefined> {
    return this.responses.get(id);
  }

  async getResponsesBySurveyId(surveyId: string): Promise<Response[]> {
    return Array.from(this.responses.values())
      .filter((r) => r.surveyId === surveyId)
      .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
  }

  async createResponse(response: InsertResponse): Promise<Response> {
    const id = randomUUID();
    const newResponse: Response = {
      ...response,
      id,
      submittedAt: new Date(),
    };
    this.responses.set(id, newResponse);
    return newResponse;
  }

  async getResponseCount(surveyId: string): Promise<number> {
    return Array.from(this.responses.values())
      .filter((r) => r.surveyId === surveyId).length;
  }

  // Contact methods
  async getContact(id: string): Promise<Contact | undefined> {
    return this.contacts.get(id);
  }

  async getContactsBySurveyId(surveyId: string): Promise<Contact[]> {
    return Array.from(this.contacts.values())
      .filter((c) => c.surveyId === surveyId)
      .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const id = randomUUID();
    const newContact: Contact = {
      ...contact,
      id,
      name: contact.name ?? null,
      whatsappNumber: contact.whatsappNumber ?? null,
      isWhatsappVerified: contact.isWhatsappVerified ?? null,
      submittedAt: new Date(),
    };
    this.contacts.set(id, newContact);
    return newContact;
  }
}

export const storage = new MemStorage();
