import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerName, customerPhone, tableNumber, sessionId, notes, items, total } = body;

    if (!customerName || !tableNumber || !customerPhone || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Generate sessionId if not provided
    const finalSessionId = sessionId || `${tableNumber}-${customerPhone}-${Date.now()}`;

    // Get table ID
    const table = await prisma.table.findUnique({
      where: { tableNumber },
    });

    const order = await prisma.order.create({
      data: {
        customerName,
        customerPhone,
        tableNumber,
        tableId: table?.id,
        sessionId: finalSessionId,
        notes: notes || null,
        total,
        orderItems: {
          create: items.map((item: any) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    // Emit socket event for new order
    if (global.io) {
      global.io.emit('order-update', { type: 'NEW_ORDER', data: order });
      global.io.to('kitchen').emit('order-update', { type: 'NEW_ORDER', data: order });
      global.io.to('admin').emit('order-update', { type: 'NEW_ORDER', data: order });
    }

    return NextResponse.json({ 
      orderId: order.id, 
      sessionId: finalSessionId,
      order 
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        orderItems: {
          include: {
            menuItem: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}
