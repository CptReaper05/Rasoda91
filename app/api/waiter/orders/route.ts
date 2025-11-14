import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, hasPermission } from '@/lib/auth';

// GET - Fetch all READY orders for waiters to serve
export async function GET() {
  try {
    const session = await getSession();
    
    if (!session || !hasPermission(session.role, ['WAITER', 'LEAD_MANAGER'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const readyOrders = await prisma.order.findMany({
      where: {
        status: 'READY',
      },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return NextResponse.json(readyOrders);
  } catch (error) {
    console.error('Error fetching ready orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

// PATCH - Assign waiter to order or mark as served (COMPLETED)
export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session || !hasPermission(session.role, ['WAITER', 'LEAD_MANAGER'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { orderId, action } = await request.json();

    if (!orderId || !action) {
      return NextResponse.json({ error: 'Missing orderId or action' }, { status: 400 });
    }

    if (action === 'assign') {
      // Assign waiter to order
      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          assignedWaiterId: session.id,
          assignedWaiterName: session.name,
        },
        include: {
          orderItems: {
            include: {
              menuItem: true,
            },
          },
        },
      });

      return NextResponse.json(updatedOrder);
    } 
    
    if (action === 'served') {
      // Mark order as served (COMPLETED)
      const order = await prisma.order.findUnique({
        where: { id: orderId },
      });

      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }

      // Only the assigned waiter or lead manager can mark as served
      if (order.assignedWaiterId !== session.id && session.role !== 'LEAD_MANAGER') {
        return NextResponse.json({ error: 'You can only mark your own orders as served' }, { status: 403 });
      }

      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'COMPLETED',
        },
        include: {
          orderItems: {
            include: {
              menuItem: true,
            },
          },
        },
      });

      return NextResponse.json(updatedOrder);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
