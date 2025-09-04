// Authentication utilities for Novwriter AI
import { Context } from 'hono';
import { sign, verify } from 'hono/jwt';
import type { JWTPayload, User, Bindings } from './types';

// JWT utilities
export class AuthService {
  private jwtSecret: string;
  private db: D1Database;
  
  constructor(jwtSecret: string, db: D1Database) {
    this.jwtSecret = jwtSecret;
    this.db = db;
  }

  // Generate JWT token
  async generateToken(user: User): Promise<string> {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60), // 7 days
      iat: Math.floor(Date.now() / 1000)
    };
    
    return await sign(payload, this.jwtSecret);
  }

  // Verify JWT token
  async verifyToken(token: string): Promise<JWTPayload | null> {
    try {
      const payload = await verify(token, this.jwtSecret) as JWTPayload;
      
      // Check if token is expired
      if (payload.exp < Math.floor(Date.now() / 1000)) {
        return null;
      }
      
      return payload;
    } catch (error) {
      console.error('JWT verification failed:', error);
      return null;
    }
  }

  // Get user from database
  async getUserById(userId: number): Promise<User | null> {
    try {
      const result = await this.db
        .prepare('SELECT * FROM users WHERE id = ? AND is_active = true')
        .bind(userId)
        .first() as User | null;
      
      return result;
    } catch (error) {
      console.error('Failed to get user:', error);
      return null;
    }
  }

  // Hash password (simple implementation - in production use bcrypt)
  async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + 'salt_key_here');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Verify password
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    const passwordHash = await this.hashPassword(password);
    return passwordHash === hash;
  }

  // Create new user
  async createUser(userData: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    company_name?: string;
    job_title?: string;
  }): Promise<User | null> {
    try {
      const passwordHash = await this.hashPassword(userData.password);
      
      const result = await this.db
        .prepare(`
          INSERT INTO users (email, password_hash, first_name, last_name, company_name, job_title)
          VALUES (?, ?, ?, ?, ?, ?)
          RETURNING *
        `)
        .bind(
          userData.email,
          passwordHash,
          userData.first_name,
          userData.last_name,
          userData.company_name || null,
          userData.job_title || null
        )
        .first() as User | null;

      return result;
    } catch (error) {
      console.error('Failed to create user:', error);
      return null;
    }
  }

  // Authenticate user
  async authenticateUser(email: string, password: string): Promise<User | null> {
    try {
      const user = await this.db
        .prepare('SELECT * FROM users WHERE email = ? AND is_active = true')
        .bind(email)
        .first() as (User & { password_hash: string }) | null;

      if (!user) {
        return null;
      }

      const isValidPassword = await this.verifyPassword(password, user.password_hash);
      if (!isValidPassword) {
        return null;
      }

      // Update last login
      await this.db
        .prepare('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?')
        .bind(user.id)
        .run();

      // Remove password hash from returned user object
      const { password_hash, ...userWithoutPassword } = user;
      return userWithoutPassword as User;
    } catch (error) {
      console.error('Authentication failed:', error);
      return null;
    }
  }

  // Store session in KV
  async storeSession(token: string, userId: number, kv: KVNamespace): Promise<void> {
    const sessionData = {
      userId,
      createdAt: Date.now(),
      lastAccessed: Date.now()
    };
    
    // Store for 7 days
    await kv.put(`session:${token}`, JSON.stringify(sessionData), {
      expirationTtl: 7 * 24 * 60 * 60
    });
  }

  // Get session from KV
  async getSession(token: string, kv: KVNamespace): Promise<{ userId: number } | null> {
    try {
      const sessionData = await kv.get(`session:${token}`, 'json');
      if (!sessionData) {
        return null;
      }
      
      // Update last accessed
      await kv.put(`session:${token}`, JSON.stringify({
        ...sessionData,
        lastAccessed: Date.now()
      }), {
        expirationTtl: 7 * 24 * 60 * 60
      });
      
      return sessionData as { userId: number };
    } catch (error) {
      console.error('Failed to get session:', error);
      return null;
    }
  }

  // Delete session
  async deleteSession(token: string, kv: KVNamespace): Promise<void> {
    await kv.delete(`session:${token}`);
  }
}

// Middleware for authentication
export async function authMiddleware(c: Context<{ Bindings: Bindings }>, next: any) {
  const authHeader = c.req.header('Authorization');
  const { getCookie } = await import('hono/cookie');
  const token = authHeader?.replace('Bearer ', '') || getCookie(c, 'auth_token');
  
  if (!token) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const authService = new AuthService(c.env.JWT_SECRET || 'default_secret', c.env.DB);
  const payload = await authService.verifyToken(token);
  
  if (!payload) {
    return c.json({ error: 'Invalid token' }, 401);
  }

  const user = await authService.getUserById(payload.userId);
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }

  // Add user to context
  c.set('user', user);
  c.set('userId', user.id);

  await next();
}

// Middleware for admin-only routes
export async function adminMiddleware(c: Context<{ Bindings: Bindings }>, next: any) {
  const user = c.get('user') as User;
  
  if (!user || user.role !== 'admin') {
    return c.json({ error: 'Admin access required' }, 403);
  }

  await next();
}

// Helper function to get current user from context
export function getCurrentUser(c: Context): User | null {
  return c.get('user') as User || null;
}

// Helper function to authenticate user directly (for routes)
export async function authenticateUser(c: Context<{ Bindings: Bindings }>): Promise<User | null> {
  const authHeader = c.req.header('Authorization');
  const { getCookie } = await import('hono/cookie');
  const token = authHeader?.replace('Bearer ', '') || getCookie(c, 'auth_token');
  
  if (!token) {
    return null;
  }

  try {
    const authService = new AuthService(c.env.JWT_SECRET || 'dev_secret', c.env.DB);
    const payload = await authService.verifyToken(token);
    
    if (!payload) {
      return null;
    }

    // For demo purposes, return demo user info based on token payload
    // In a real app, you'd query the database
    if (payload.email === 'demo@novwriter.ai') {
      return {
        id: payload.userId,
        email: payload.email,
        first_name: 'Demo',
        last_name: 'User',
        role: payload.role,
        subscription_tier: 'enterprise',
        created_at: new Date().toISOString(),
        is_active: true,
        email_verified: true,
        company_name: 'Novwriter AI',
        job_title: 'Content Manager'
      } as User;
    }

    // For other users, try to get from database
    const user = await authService.getUserById(payload.userId);
    return user;
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
}

// Helper function to check if user is authenticated
export function isAuthenticated(c: Context): boolean {
  return !!c.get('user');
}