import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, setSession, verifyLeadManager } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Check if it's lead manager login (from config file)
    const leadManager = await verifyLeadManager(email, password);
    if (leadManager) {
      await setSession(leadManager.id, leadManager.email, leadManager.role);
      return NextResponse.json({
        user: {
          id: leadManager.id,
          email: leadManager.email,
          name: leadManager.name,
          role: leadManager.role,
        },
      });
    }

    // Otherwise check database for other users
    const user = await prisma.user.findUnique({
      where: { email, isActive: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, user.password);

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    await setSession(user.id, user.email, user.role);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        mobileNumber: user.mobileNumber,
        rank: user.rank,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
