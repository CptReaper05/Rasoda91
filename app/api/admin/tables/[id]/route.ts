import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, hasPermission, PERMISSIONS } from '@/lib/auth';

// Update table (Lead Manager only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session || !hasPermission(session.role, PERMISSIONS.MANAGE_USERS)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { tableNumber, capacity, isActive } = body;

    // Build update data
    const updateData: any = {};
    
    if (tableNumber !== undefined) {
      // Check if new table number already exists
      const existing = await prisma.table.findFirst({
        where: {
          tableNumber,
          NOT: { id },
        },
      });

      if (existing) {
        return NextResponse.json(
          { error: 'Table number already exists' },
          { status: 400 }
        );
      }
      updateData.tableNumber = tableNumber;
    }
    
    if (capacity !== undefined) updateData.capacity = parseInt(capacity);
    if (isActive !== undefined) updateData.isActive = isActive;

    const table = await prisma.table.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(table);
  } catch (error) {
    console.error('Error updating table:', error);
    return NextResponse.json(
      { error: 'Failed to update table' },
      { status: 500 }
    );
  }
}

// Delete table (Lead Manager only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session || !hasPermission(session.role, PERMISSIONS.MANAGE_USERS)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Check if table has active orders
    const table = await prisma.table.findUnique({
      where: { id },
      include: {
        orders: {
          where: {
            isBilled: false,
            status: {
              in: ['PENDING', 'PREPARING', 'READY'],
            },
          },
        },
      },
    });

    if (table && table.orders.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete table with active orders' },
        { status: 400 }
      );
    }

    await prisma.table.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting table:', error);
    return NextResponse.json(
      { error: 'Failed to delete table' },
      { status: 500 }
    );
  }
}

// Alias PATCH to PUT
export const PATCH = PUT;
