import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["student", "counselor", "administrator"]);
export const sessionStatusEnum = pgEnum("session_status", ["scheduled", "in_progress", "completed", "cancelled"]);
export const alertStatusEnum = pgEnum("alert_status", ["pending", "acknowledged", "resolved"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull().default("student"),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  studentId: text("student_id").notNull().unique(),
  year: integer("year"),
  major: text("major"),
  credits: integer("credits").notNull().default(100),
  emergencyContact: text("emergency_contact"),
  emergencyPhone: text("emergency_phone"),
});

export const counselors = pgTable("counselors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  licenseNumber: text("license_number").notNull(),
  specializations: text("specializations").array(),
  availability: jsonb("availability"),
  isAvailable: boolean("is_available").notNull().default(true),
  bio: text("bio"),
});

export const administrators = pgTable("administrators", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  department: text("department"),
  permissions: text("permissions").array(),
});

export const moodLogs = pgTable("mood_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  mood: text("mood").notNull(), // very-sad, sad, neutral, happy, very-happy
  intensity: integer("intensity").notNull(), // 1-10
  tags: text("tags").array(),
  notes: text("notes"),
  sentimentScore: integer("sentiment_score"), // AI analysis result
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  title: text("title"),
  content: text("content").notNull(),
  isPrivate: boolean("is_private").notNull().default(true),
  sentimentScore: integer("sentiment_score"),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  counselorId: varchar("counselor_id").notNull().references(() => counselors.id, { onDelete: "cascade" }),
  scheduledAt: timestamp("scheduled_at").notNull(),
  duration: integer("duration").notNull().default(50), // minutes
  status: sessionStatusEnum("status").notNull().default("scheduled"),
  type: text("type").notNull().default("video"), // video, phone, in-person
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const forumPosts = pgTable("forum_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  isAnonymous: boolean("is_anonymous").notNull().default(true),
  isModerated: boolean("is_moderated").notNull().default(false),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const forumComments = pgTable("forum_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => forumPosts.id, { onDelete: "cascade" }),
  studentId: varchar("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").notNull().default(true),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const sosAlerts = pgTable("sos_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  message: text("message"),
  location: text("location"),
  status: alertStatusEnum("status").notNull().default("pending"),
  acknowledgedBy: varchar("acknowledged_by").references(() => counselors.id),
  acknowledgedAt: timestamp("acknowledged_at"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(), // article, video, audio, guide
  category: text("category").notNull(),
  url: text("url"),
  content: text("content"),
  duration: integer("duration"), // in minutes
  isPublic: boolean("is_public").notNull().default(true),
  createdBy: varchar("created_by").references(() => counselors.id),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const gamificationData = pgTable("gamification_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  points: integer("points").notNull().default(0),
  streakDays: integer("streak_days").notNull().default(0),
  lastCheckIn: timestamp("last_check_in"),
  badges: text("badges").array(),
  achievements: jsonb("achievements"),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  student: one(students, { fields: [users.id], references: [students.userId] }),
  counselor: one(counselors, { fields: [users.id], references: [counselors.userId] }),
  administrator: one(administrators, { fields: [users.id], references: [administrators.userId] }),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, { fields: [students.userId], references: [users.id] }),
  moodLogs: many(moodLogs),
  journalEntries: many(journalEntries),
  sessions: many(sessions),
  forumPosts: many(forumPosts),
  forumComments: many(forumComments),
  sosAlerts: many(sosAlerts),
  gamificationData: one(gamificationData, { fields: [students.id], references: [gamificationData.studentId] }),
}));

export const counselorsRelations = relations(counselors, ({ one, many }) => ({
  user: one(users, { fields: [counselors.userId], references: [users.id] }),
  sessions: many(sessions),
  acknowledgedAlerts: many(sosAlerts),
  resources: many(resources),
}));

export const administratorsRelations = relations(administrators, ({ one }) => ({
  user: one(users, { fields: [administrators.userId], references: [users.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true });
export const insertCounselorSchema = createInsertSchema(counselors).omit({ id: true });
export const insertAdministratorSchema = createInsertSchema(administrators).omit({ id: true });
export const insertMoodLogSchema = createInsertSchema(moodLogs).omit({ id: true, createdAt: true });
export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSessionSchema = createInsertSchema(sessions).omit({ id: true, createdAt: true });
export const insertForumPostSchema = createInsertSchema(forumPosts).omit({ id: true, createdAt: true, likes: true });
export const insertForumCommentSchema = createInsertSchema(forumComments).omit({ id: true, createdAt: true, likes: true });
export const insertSOSAlertSchema = createInsertSchema(sosAlerts).omit({ id: true, createdAt: true, acknowledgedAt: true, resolvedAt: true });
export const insertResourceSchema = createInsertSchema(resources).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type Student = typeof students.$inferSelect;
export type Counselor = typeof counselors.$inferSelect;
export type Administrator = typeof administrators.$inferSelect;
export type MoodLog = typeof moodLogs.$inferSelect;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type ForumPost = typeof forumPosts.$inferSelect;
export type ForumComment = typeof forumComments.$inferSelect;
export type SOSAlert = typeof sosAlerts.$inferSelect;
export type Resource = typeof resources.$inferSelect;
export type GamificationData = typeof gamificationData.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type InsertCounselor = z.infer<typeof insertCounselorSchema>;
export type InsertAdministrator = z.infer<typeof insertAdministratorSchema>;
export type InsertMoodLog = z.infer<typeof insertMoodLogSchema>;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type InsertForumComment = z.infer<typeof insertForumCommentSchema>;
export type InsertSOSAlert = z.infer<typeof insertSOSAlertSchema>;
export type InsertResource = z.infer<typeof insertResourceSchema>;
