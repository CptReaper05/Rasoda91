import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const tables = await prisma.table.findMany({
      select: {
        id: true,
        tableNumber: true,
        capacity: true,
        isActive: true,
        orders: {
          select: {
            id: true,
            status: true,
            isBilled: true,
          },
        },
      },
      orderBy: { tableNumber: 'asc' },
    });

    return NextResponse.json(tables);
  } catch (error) {
    console.error('Error fetching tables:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tables' },
      { status: 500 }
    );
  }
}
