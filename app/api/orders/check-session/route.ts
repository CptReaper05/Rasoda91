import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
    }

    // Check if there are any unbilled orders in this session
    const unbilledOrders = await prisma.order.findFirst({
      where: {
        sessionId,
        isBilled: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!unbilledOrders) {
      // No unbilled orders = session is closed
      return NextResponse.json({ isActive: false, sessionId });
    }

    // Check if last order was within 4 hours
    const lastOrderTime = new Date(unbilledOrders.createdAt).getTime();
    const now = Date.now();
    const fourHoursInMs = 4 * 60 * 60 * 1000;
    
    // Session is active if there are unbilled orders AND last order was within 4 hours
    const isActive = (now - lastOrderTime) < fourHoursInMs;

    return NextResponse.json({ isActive, sessionId });
  } catch (error) {
    console.error('Error checking session:', error);
    return NextResponse.json(
      { error: 'Failed to check session' },
      { status: 500 }
    );
  }
}
