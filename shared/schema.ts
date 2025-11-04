import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Question types enum
export const questionTypes = [
  'text',
  'number',
  'dropdown',
  'checkbox',
  'radio',
  'textarea'
] as const;

export type QuestionType = typeof questionTypes[number];

// Surveys table
export const surveys = pgTable("surveys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  description: text("description"),
  publicUrl: varchar("public_url").notNull().unique(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSurveySchema = createInsertSchema(surveys).omit({
  id: true,
  publicUrl: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSurvey = z.infer<typeof insertSurveySchema>;
export type Survey = typeof surveys.$inferSelect;

// Questions schema
export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  required: boolean;
  options?: string[]; // For dropdown, radio, checkbox
  order: number;
}

// Questions table (stored as JSONB array in survey or separate table)
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  surveyId: varchar("survey_id").notNull().references(() => surveys.id, { onDelete: 'cascade' }),
  type: text("type").notNull(),
  question: text("question").notNull(),
  required: boolean("required").default(false).notNull(),
  options: jsonb("options").$type<string[]>(),
  order: integer("order").notNull(),
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
});

export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type QuestionData = typeof questions.$inferSelect;

// Responses table
export const responses = pgTable("responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  surveyId: varchar("survey_id").notNull().references(() => surveys.id, { onDelete: 'cascade' }),
  answers: jsonb("answers").notNull().$type<Record<string, any>>(),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
});

export const insertResponseSchema = createInsertSchema(responses).omit({
  id: true,
  submittedAt: true,
});

export type InsertResponse = z.infer<typeof insertResponseSchema>;
export type Response = typeof responses.$inferSelect;

// Contacts table (WhatsApp contacts from survey responses)
export const contacts = pgTable("contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  responseId: varchar("response_id").notNull().references(() => responses.id, { onDelete: 'cascade' }),
  surveyId: varchar("survey_id").notNull().references(() => surveys.id, { onDelete: 'cascade' }),
  name: text("name"),
  whatsappNumber: text("whatsapp_number"),
  isWhatsappVerified: boolean("is_whatsapp_verified").default(false),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  submittedAt: true,
}).extend({
  name: z.string().optional(),
  whatsappNumber: z.string().optional(),
});

export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contacts.$inferSelect;

// Login schema
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginData = z.infer<typeof loginSchema>;

// Survey creation/update with questions
export const surveyWithQuestionsSchema = insertSurveySchema.extend({
  questions: z.array(z.object({
    type: z.enum(questionTypes),
    question: z.string().min(1, "Question text is required"),
    required: z.boolean().default(false),
    options: z.array(z.string()).optional(),
    order: z.number(),
  })),
});

export type SurveyWithQuestions = z.infer<typeof surveyWithQuestionsSchema>;

// Response with contact
export const responseWithContactSchema = z.object({
  surveyId: z.string(),
  answers: z.record(z.any()),
  contact: z.object({
    name: z.string().optional(),
    whatsappNumber: z.string().optional(),
  }).optional(),
});

export type ResponseWithContact = z.infer<typeof responseWithContactSchema>;
