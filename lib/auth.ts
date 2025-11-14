import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { prisma } from './prisma';
import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import leadManagerConfig from '@/config/lead-manager.json';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

// Check if login is for lead manager (from config file)
export async function verifyLeadManager(email: string, password: string) {
  if (email === leadManagerConfig.email && password === leadManagerConfig.password) {
    return {
      id: 'lead-manager',
      email: leadManagerConfig.email,
      name: leadManagerConfig.name,
      role: 'LEAD_MANAGER',
      mobileNumber: leadManagerConfig.mobileNumber,
    };
  }
  return null;
}

// Generate JWT token
export function generateToken(payload: JWTPayload): string {
  const options: SignOptions = { expiresIn: JWT_EXPIRES_IN as any };
  return jwt.sign(payload, JWT_SECRET as Secret, options);
}

// Verify JWT token
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET as Secret) as JWTPayload;
  } catch {
    return null;
  }
}

// Get current session from JWT token
export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token');
  
  if (!token) {
    return null;
  }

  try {
    const payload = verifyToken(token.value);
    if (!payload) return null;

    // If lead manager, return from config
    if (payload.userId === 'lead-manager') {
      return {
        id: 'lead-manager',
        email: leadManagerConfig.email,
        name: leadManagerConfig.name,
        role: 'LEAD_MANAGER',
      };
    }

    // Otherwise fetch from database
    const user = await prisma.user.findUnique({
      where: { id: payload.userId, isActive: true },
      select: { 
        id: true, 
        email: true, 
        name: true, 
        role: true,
        mobileNumber: true,
        rank: true,
      },
    });

    return user;
  } catch {
    return null;
  }
}

// Set JWT token in cookie
export async function setSession(userId: string, email: string, role: string) {
  const token = generateToken({ userId, email, role });
  const cookieStore = await cookies();
  
  cookieStore.set('auth_token', token, {
    httpOnly: true,
    secure: false, // Set to true only when deploying to HTTPS in production
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: '/',
  });
}

// Clear session
export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete('auth_token');
}

// Role-based permission checks
export function hasPermission(userRole: string, requiredRoles: string[]): boolean {
  return requiredRoles.includes(userRole);
}

export const PERMISSIONS = {
  MANAGE_USERS: ['LEAD_MANAGER'],
  MANAGE_MENU: ['LEAD_MANAGER', 'MANAGER'],
  VIEW_ORDERS: ['LEAD_MANAGER', 'MANAGER', 'WAITER', 'CHEF'],
  UPDATE_ORDERS: ['LEAD_MANAGER', 'CHEF', 'WAITER'],
  CREATE_ORDERS: ['LEAD_MANAGER', 'WAITER'],
  VIEW_KITCHEN: ['LEAD_MANAGER', 'CHEF', 'WAITER'],
};
