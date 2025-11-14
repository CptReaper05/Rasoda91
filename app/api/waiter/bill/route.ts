import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, PERMISSIONS, hasPermission } from '@/lib/auth';

// Get all completed orders grouped by session (unbilled and billed)
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !hasPermission(session.role, ['LEAD_MANAGER', 'WAITER'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find all COMPLETED orders (both billed and unbilled)
    const orders = await prisma.order.findMany({
      where: {
        status: 'COMPLETED',
      },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group by session
    const sessionsMap: Record<string, any> = {};
    orders.forEach((order) => {
      const sessionId = order.sessionId || `${order.tableNumber}-${order.customerName}-${order.id}`;
      if (!sessionsMap[sessionId]) {
        sessionsMap[sessionId] = {
          sessionId,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          tableNumber: order.tableNumber,
          orders: [],
          totalAmount: 0,
          isBilled: order.isBilled,
          lastUpdated: order.updatedAt,
        };
      }
      sessionsMap[sessionId].orders.push(order);
      sessionsMap[sessionId].totalAmount += order.total;
      // If any order in session is billed, mark session as billed
      if (order.isBilled) {
        sessionsMap[sessionId].isBilled = true;
      }
    });

    const sessions = Object.values(sessionsMap);
    
    // Separate into active and archived
    const active = sessions.filter(s => !s.isBilled);
    const archived = sessions.filter(s => s.isBilled);

    return NextResponse.json({ active, archived });
  } catch (error) {
    console.error('Error fetching bills:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bills' },
      { status: 500 }
    );
  }
}

// Mark orders as billed
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !hasPermission(session.role, ['LEAD_MANAGER', 'WAITER'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { orderIds } = body;

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return NextResponse.json(
        { error: 'Order IDs are required' },
        { status: 400 }
      );
    }

    // Mark all orders as billed
    await prisma.order.updateMany({
      where: {
        id: {
          in: orderIds,
        },
      },
      data: {
        isBilled: true,
      },
    });

    return NextResponse.json({ success: true, billedCount: orderIds.length });
  } catch (error) {
    console.error('Error marking orders as billed:', error);
    return NextResponse.json(
      { error: 'Failed to mark orders as billed' },
      { status: 500 }
    );
  }
}
