import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// Get orders for kitchen (PENDING and PREPARING only)
export async function GET() {
  try {
    const user = await getSession();

    if (!user || !['CHEF', 'MANAGER', 'LEAD_MANAGER'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      where: {
        status: {
          in: ['PENDING', 'PREPARING'],
        },
      },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error fetching kitchen orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// Update order status (chef actions)
export async function PATCH(request: NextRequest) {
  try {
    const user = await getSession();

    if (!user || !['CHEF', 'MANAGER', 'LEAD_MANAGER'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { orderId, status } = body;

    if (!orderId || !status) {
      return NextResponse.json(
        { error: 'Order ID and status are required' },
        { status: 400 }
      );
    }

    // Only allow PENDING -> PREPARING -> READY transitions
    const validStatuses = ['PENDING', 'PREPARING', 'READY'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status transition' },
        { status: 400 }
      );
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    // Emit socket event for status change
    if (global.io) {
      global.io.emit('order-update', { type: 'STATUS_CHANGE', data: order });
      global.io.to('waiter').emit('order-update', { type: 'STATUS_CHANGE', data: order });
      global.io.to('admin').emit('order-update', { type: 'STATUS_CHANGE', data: order });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
