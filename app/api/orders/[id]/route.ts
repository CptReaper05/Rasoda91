import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    // Emit socket event for order status change
    if (global.io) {
      global.io.emit('order-update', { type: 'STATUS_CHANGE', data: order });
      
      // Notify specific rooms based on status
      if (status === 'READY') {
        global.io.to('waiter').emit('order-update', { type: 'ORDER_READY', data: order });
      }
      if (status === 'COMPLETED') {
        global.io.to('waiter').emit('order-update', { type: 'ORDER_COMPLETED', data: order });
      }
      global.io.to('kitchen').emit('order-update', { type: 'STATUS_CHANGE', data: order });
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
