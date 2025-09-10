import { 
  users, students, counselors, administrators, moodLogs, journalEntries, 
  sessions, forumPosts, forumComments, sosAlerts, resources, gamificationData,
  type User, type Student, type Counselor, type Administrator, type MoodLog,
  type JournalEntry, type Session, type ForumPost, type ForumComment,
  type SOSAlert, type Resource, type GamificationData,
  type InsertUser, type InsertStudent, type InsertCounselor,
  type InsertAdministrator, type InsertMoodLog, type InsertJournalEntry,
  type InsertSession, type InsertForumPost, type InsertForumComment,
  type InsertSOSAlert, type InsertResource
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Student management
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByUserId(userId: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  
  // Counselor management
  getCounselor(id: string): Promise<Counselor | undefined>;
  getCounselorByUserId(userId: string): Promise<Counselor | undefined>;
  getAvailableCounselors(): Promise<any[]>;
  createCounselor(counselor: InsertCounselor): Promise<Counselor>;
  
  // Administrator management
  getAdministrator(id: string): Promise<Administrator | undefined>;
  getAdministratorByUserId(userId: string): Promise<Administrator | undefined>;
  createAdministrator(administrator: InsertAdministrator): Promise<Administrator>;
  
  // Mood tracking
  createMoodLog(moodLog: InsertMoodLog): Promise<MoodLog>;
  getMoodLogsByStudent(studentId: string, limit?: number): Promise<MoodLog[]>;
  
  // Journal entries
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getJournalEntriesByStudent(studentId: string, limit?: number): Promise<JournalEntry[]>;
  updateJournalEntry(id: string, entry: Partial<InsertJournalEntry>): Promise<JournalEntry | undefined>;
  
  // Sessions
  createSession(session: InsertSession): Promise<Session>;
  getSessionsByStudent(studentId: string): Promise<Session[]>;
  getSessionsByCounselor(counselorId: string): Promise<Session[]>;
  updateSession(id: string, session: Partial<InsertSession>): Promise<Session | undefined>;
  
  // Forum
  createForumPost(post: InsertForumPost): Promise<ForumPost>;
  getForumPosts(category?: string, limit?: number): Promise<ForumPost[]>;
  createForumComment(comment: InsertForumComment): Promise<ForumComment>;
  getForumCommentsByPost(postId: string): Promise<ForumComment[]>;
  
  // SOS Alerts
  createSOSAlert(alert: InsertSOSAlert): Promise<SOSAlert>;
  getActiveSOSAlerts(): Promise<SOSAlert[]>;
  acknowledgeSOSAlert(id: string, counselorId: string): Promise<SOSAlert | undefined>;
  resolveSOSAlert(id: string): Promise<SOSAlert | undefined>;
  
  // Resources
  createResource(resource: InsertResource): Promise<Resource>;
  getResources(category?: string): Promise<Resource[]>;
  
  // Gamification
  getGamificationData(studentId: string): Promise<GamificationData | undefined>;
  updateGamificationData(studentId: string, data: Partial<GamificationData>): Promise<GamificationData>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getStudent(id: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student || undefined;
  }

  async getStudentByUserId(userId: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.userId, userId));
    return student || undefined;
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const [student] = await db.insert(students).values(insertStudent).returning();
    return student;
  }

  async getCounselor(id: string): Promise<Counselor | undefined> {
    const [counselor] = await db.select().from(counselors).where(eq(counselors.id, id));
    return counselor || undefined;
  }

  async getCounselorByUserId(userId: string): Promise<Counselor | undefined> {
    const [counselor] = await db.select().from(counselors).where(eq(counselors.userId, userId));
    return counselor || undefined;
  }

  async getAvailableCounselors(): Promise<any[]> {
    return await db.select({
      id: counselors.id,
      userId: counselors.userId,
      licenseNumber: counselors.licenseNumber,
      specializations: counselors.specializations,
      availability: counselors.availability,
      isAvailable: counselors.isAvailable,
      bio: counselors.bio,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email
    })
    .from(counselors)
    .innerJoin(users, eq(counselors.userId, users.id))
    .where(eq(counselors.isAvailable, true));
  }

  async createCounselor(insertCounselor: InsertCounselor): Promise<Counselor> {
    const [counselor] = await db.insert(counselors).values(insertCounselor).returning();
    return counselor;
  }

  async getAdministrator(id: string): Promise<Administrator | undefined> {
    const [administrator] = await db.select().from(administrators).where(eq(administrators.id, id));
    return administrator || undefined;
  }

  async getAdministratorByUserId(userId: string): Promise<Administrator | undefined> {
    const [administrator] = await db.select().from(administrators).where(eq(administrators.userId, userId));
    return administrator || undefined;
  }

  async createAdministrator(insertAdministrator: InsertAdministrator): Promise<Administrator> {
    const [administrator] = await db.insert(administrators).values(insertAdministrator).returning();
    return administrator;
  }

  async createMoodLog(insertMoodLog: InsertMoodLog): Promise<MoodLog> {
    const [moodLog] = await db.insert(moodLogs).values(insertMoodLog).returning();
    return moodLog;
  }

  async getMoodLogsByStudent(studentId: string, limit = 30): Promise<MoodLog[]> {
    return await db.select().from(moodLogs)
      .where(eq(moodLogs.studentId, studentId))
      .orderBy(desc(moodLogs.createdAt))
      .limit(limit);
  }

  async createJournalEntry(insertJournalEntry: InsertJournalEntry): Promise<JournalEntry> {
    const [journalEntry] = await db.insert(journalEntries).values(insertJournalEntry).returning();
    return journalEntry;
  }

  async getJournalEntriesByStudent(studentId: string, limit = 20): Promise<JournalEntry[]> {
    return await db.select().from(journalEntries)
      .where(eq(journalEntries.studentId, studentId))
      .orderBy(desc(journalEntries.createdAt))
      .limit(limit);
  }

  async updateJournalEntry(id: string, entry: Partial<InsertJournalEntry>): Promise<JournalEntry | undefined> {
    const [journalEntry] = await db.update(journalEntries)
      .set({ ...entry, updatedAt: sql`now()` })
      .where(eq(journalEntries.id, id))
      .returning();
    return journalEntry || undefined;
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db.insert(sessions).values(insertSession).returning();
    return session;
  }

  async getSessionsByStudent(studentId: string): Promise<Session[]> {
    return await db.select().from(sessions)
      .where(eq(sessions.studentId, studentId))
      .orderBy(desc(sessions.scheduledAt));
  }

  async getSessionsByCounselor(counselorId: string): Promise<Session[]> {
    return await db.select().from(sessions)
      .where(eq(sessions.counselorId, counselorId))
      .orderBy(desc(sessions.scheduledAt));
  }

  async updateSession(id: string, session: Partial<InsertSession>): Promise<Session | undefined> {
    const [updatedSession] = await db.update(sessions)
      .set(session)
      .where(eq(sessions.id, id))
      .returning();
    return updatedSession || undefined;
  }

  async createForumPost(insertForumPost: InsertForumPost): Promise<ForumPost> {
    const [forumPost] = await db.insert(forumPosts).values(insertForumPost).returning();
    return forumPost;
  }

  async getForumPosts(category?: string, limit = 20): Promise<ForumPost[]> {
    const query = db.select().from(forumPosts);
    
    if (category) {
      return await query
        .where(and(eq(forumPosts.category, category), eq(forumPosts.isModerated, true)))
        .orderBy(desc(forumPosts.createdAt))
        .limit(limit);
    }
    
    return await query
      .where(eq(forumPosts.isModerated, true))
      .orderBy(desc(forumPosts.createdAt))
      .limit(limit);
  }

  async createForumComment(insertForumComment: InsertForumComment): Promise<ForumComment> {
    const [forumComment] = await db.insert(forumComments).values(insertForumComment).returning();
    return forumComment;
  }

  async getForumCommentsByPost(postId: string): Promise<ForumComment[]> {
    return await db.select().from(forumComments)
      .where(eq(forumComments.postId, postId))
      .orderBy(desc(forumComments.createdAt));
  }

  async createSOSAlert(insertSOSAlert: InsertSOSAlert): Promise<SOSAlert> {
    const [sosAlert] = await db.insert(sosAlerts).values(insertSOSAlert).returning();
    return sosAlert;
  }

  async getActiveSOSAlerts(): Promise<SOSAlert[]> {
    return await db.select().from(sosAlerts)
      .where(eq(sosAlerts.status, "pending"))
      .orderBy(desc(sosAlerts.createdAt));
  }

  async acknowledgeSOSAlert(id: string, counselorId: string): Promise<SOSAlert | undefined> {
    const [sosAlert] = await db.update(sosAlerts)
      .set({ 
        status: "acknowledged", 
        acknowledgedBy: counselorId, 
        acknowledgedAt: sql`now()` 
      })
      .where(eq(sosAlerts.id, id))
      .returning();
    return sosAlert || undefined;
  }

  async resolveSOSAlert(id: string): Promise<SOSAlert | undefined> {
    const [sosAlert] = await db.update(sosAlerts)
      .set({ 
        status: "resolved", 
        resolvedAt: sql`now()` 
      })
      .where(eq(sosAlerts.id, id))
      .returning();
    return sosAlert || undefined;
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const [resource] = await db.insert(resources).values(insertResource).returning();
    return resource;
  }

  async getResources(category?: string): Promise<Resource[]> {
    if (category) {
      return await db.select().from(resources)
        .where(and(eq(resources.category, category), eq(resources.isPublic, true)))
        .orderBy(desc(resources.createdAt));
    }
    
    return await db.select().from(resources)
      .where(eq(resources.isPublic, true))
      .orderBy(desc(resources.createdAt));
  }

  async getGamificationData(studentId: string): Promise<GamificationData | undefined> {
    const [result] = await db.select().from(gamificationData)
      .where(eq(gamificationData.studentId, studentId));
    return result || undefined;
  }

  async updateGamificationData(studentId: string, data: Partial<GamificationData>): Promise<GamificationData> {
    const existing = await this.getGamificationData(studentId);
    
    if (existing) {
      const [updated] = await db.update(gamificationData)
        .set(data)
        .where(eq(gamificationData.studentId, studentId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(gamificationData)
        .values({ studentId, ...data })
        .returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
