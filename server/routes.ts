import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertMoodLogSchema, insertJournalEntrySchema, insertSessionSchema, insertForumPostSchema, insertSOSAlertSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

interface AuthenticatedRequest extends Request {
  user?: any;
}

// Middleware to verify JWT token
const authenticateToken = (req: AuthenticatedRequest, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Role-based authorization middleware
const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: any, next: any) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.sendStatus(403);
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time features
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store active WebSocket connections
  const connections = new Map<string, WebSocket>();
  
  wss.on('connection', (ws, req) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const token = url.searchParams.get('token');
    
    if (token) {
      try {
        const user = jwt.verify(token, JWT_SECRET) as any;
        connections.set(user.id, ws);
        
        ws.on('close', () => {
          connections.delete(user.id);
        });
      } catch (err) {
        ws.close();
      }
    }
  });

  // Broadcast to specific user
  const sendToUser = (userId: string, message: any) => {
    const ws = connections.get(userId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  };

  // Broadcast to all counselors
  const sendToCounselors = async (message: any) => {
    try {
      const counselors = await storage.getAvailableCounselors();
      for (const counselor of counselors) {
        const counselorUser = await storage.getUser(counselor.userId);
        if (counselorUser) {
          sendToUser(counselorUser.id, message);
        }
      }
    } catch (error) {
      console.error('Error broadcasting to counselors:', error);
    }
  };

  // Authentication routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Create role-specific record
      if (user.role === 'student') {
        await storage.createStudent({
          userId: user.id,
          studentId: userData.username, // Use username as student ID for simplicity
        });
      } else if (user.role === 'counselor') {
        await storage.createCounselor({
          userId: user.id,
          licenseNumber: `LIC-${Date.now()}`, // Generate a license number
          specializations: [],
        });
      } else if (user.role === 'administrator') {
        await storage.createAdministrator({
          userId: user.id,
          department: 'Student Services',
          permissions: ['view_analytics', 'manage_users'],
        });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({ user: { ...user, password: undefined }, token });
    } catch (error) {
      res.status(400).json({ message: 'Registration failed', error: error.message });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user || !await bcrypt.compare(password, user.password)) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({ user: { ...user, password: undefined }, token });
    } catch (error) {
      res.status(400).json({ message: 'Login failed', error: error.message });
    }
  });

  app.get('/api/auth/me', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: 'Failed to get user info' });
    }
  });

  // Mood tracking routes
  app.post('/api/mood', authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res) => {
    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const moodLogData = insertMoodLogSchema.parse({
        ...req.body,
        studentId: student.id,
      });

      const moodLog = await storage.createMoodLog(moodLogData);
      
      // Update gamification data
      const gamificationData = await storage.getGamificationData(student.id);
      const today = new Date().toDateString();
      const lastCheckIn = gamificationData?.lastCheckIn ? new Date(gamificationData.lastCheckIn).toDateString() : null;
      
      let streakDays = gamificationData?.streakDays || 0;
      if (lastCheckIn !== today) {
        if (lastCheckIn === new Date(Date.now() - 86400000).toDateString()) {
          streakDays += 1; // Continue streak
        } else {
          streakDays = 1; // Reset streak
        }
      }

      await storage.updateGamificationData(student.id, {
        points: (gamificationData?.points || 0) + 10,
        streakDays,
        lastCheckIn: new Date(),
      });

      res.json(moodLog);
    } catch (error) {
      res.status(400).json({ message: 'Failed to create mood log', error: error.message });
    }
  });

  app.get('/api/mood', authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res) => {
    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const moodLogs = await storage.getMoodLogsByStudent(student.id);
      res.json(moodLogs);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get mood logs' });
    }
  });

  // Journal routes
  app.post('/api/journal', authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res) => {
    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const entryData = insertJournalEntrySchema.parse({
        ...req.body,
        studentId: student.id,
      });

      const entry = await storage.createJournalEntry(entryData);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: 'Failed to create journal entry', error: error.message });
    }
  });

  app.get('/api/journal', authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res) => {
    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const entries = await storage.getJournalEntriesByStudent(student.id);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get journal entries' });
    }
  });

  // Session routes
  app.post('/api/sessions', authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res) => {
    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const sessionData = insertSessionSchema.parse({
        ...req.body,
        studentId: student.id,
      });

      const session = await storage.createSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: 'Failed to create session', error: error.message });
    }
  });

  app.get('/api/sessions', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      let sessions;
      
      if (req.user.role === 'student') {
        const student = await storage.getStudentByUserId(req.user.id);
        if (!student) {
          return res.status(404).json({ message: 'Student not found' });
        }
        sessions = await storage.getSessionsByStudent(student.id);
      } else if (req.user.role === 'counselor') {
        const counselor = await storage.getCounselorByUserId(req.user.id);
        if (!counselor) {
          return res.status(404).json({ message: 'Counselor not found' });
        }
        sessions = await storage.getSessionsByCounselor(counselor.id);
      } else {
        return res.status(403).json({ message: 'Unauthorized' });
      }

      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get sessions' });
    }
  });

  // Forum routes
  app.post('/api/forum/posts', authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res) => {
    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const postData = insertForumPostSchema.parse({
        ...req.body,
        studentId: student.id,
        isModerated: true, // Auto-approve for now
      });

      const post = await storage.createForumPost(postData);
      res.json(post);
    } catch (error) {
      res.status(400).json({ message: 'Failed to create forum post', error: error.message });
    }
  });

  app.get('/api/forum/posts', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const category = req.query.category as string;
      const posts = await storage.getForumPosts(category);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get forum posts' });
    }
  });

  // SOS Alert routes
  app.post('/api/sos', authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res) => {
    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const alertData = insertSOSAlertSchema.parse({
        ...req.body,
        studentId: student.id,
      });

      const alert = await storage.createSOSAlert(alertData);
      
      // Notify all available counselors via WebSocket
      await sendToCounselors({
        type: 'sos_alert',
        alert,
        message: 'New SOS alert received - immediate attention required'
      });

      res.json(alert);
    } catch (error) {
      res.status(400).json({ message: 'Failed to create SOS alert', error: error.message });
    }
  });

  app.get('/api/sos', authenticateToken, requireRole(['counselor', 'administrator']), async (req: AuthenticatedRequest, res) => {
    try {
      const alerts = await storage.getActiveSOSAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get SOS alerts' });
    }
  });

  app.patch('/api/sos/:id/acknowledge', authenticateToken, requireRole(['counselor']), async (req: AuthenticatedRequest, res) => {
    try {
      const counselor = await storage.getCounselorByUserId(req.user.id);
      if (!counselor) {
        return res.status(404).json({ message: 'Counselor not found' });
      }

      const alert = await storage.acknowledgeSOSAlert(req.params.id, counselor.id);
      if (!alert) {
        return res.status(404).json({ message: 'Alert not found' });
      }

      res.json(alert);
    } catch (error) {
      res.status(400).json({ message: 'Failed to acknowledge SOS alert' });
    }
  });

  // Counselor routes
  app.get('/api/counselors', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const counselors = await storage.getAvailableCounselors();
      res.json(counselors);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get counselors' });
    }
  });

  // Resources routes
  app.get('/api/resources', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const category = req.query.category as string;
      const resources = await storage.getResources(category);
      res.json(resources);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get resources' });
    }
  });

  // Gamification routes
  app.get('/api/gamification', authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res) => {
    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const gamificationData = await storage.getGamificationData(student.id);
      res.json(gamificationData || { points: 0, streakDays: 0, badges: [], achievements: {} });
    } catch (error) {
      res.status(500).json({ message: 'Failed to get gamification data' });
    }
  });

  return httpServer;
}
