import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession();

    if (!user || !['MANAGER', 'LEAD_MANAGER'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const menuItem = await prisma.menuItem.update({
      where: { id },
      data: body,
    });

    return NextResponse.json(menuItem);
  } catch (error) {
    console.error('Error updating menu item:', error);
    return NextResponse.json(
      { error: 'Failed to update menu item' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession();

    if (!user || !['MANAGER', 'LEAD_MANAGER'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Check if menu item has any orders
    const orderCount = await prisma.orderItem.count({
      where: { menuItemId: id },
    });

    if (orderCount > 0) {
      return NextResponse.json(
        { 
          error: 'Cannot delete menu item that has been ordered',
          message: `This item has been ordered ${orderCount} time(s). Mark it as unavailable instead.`,
          orderCount 
        },
        { status: 400 }
      );
    }

    await prisma.menuItem.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting menu item:', error);
    
    // Check for foreign key constraint error
    if (error.code === 'P2003' || error.message?.includes('foreign key')) {
      return NextResponse.json(
        { 
          error: 'Cannot delete menu item',
          message: 'This item is referenced in existing orders. Mark it as unavailable instead.'
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to delete menu item' },
      { status: 500 }
    );
  }
}
