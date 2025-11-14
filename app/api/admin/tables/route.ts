import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, hasPermission, PERMISSIONS } from '@/lib/auth';

// Get all tables
export async function GET() {
  try {
    const tables = await prisma.table.findMany({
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

// Create new table (Lead Manager only)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !hasPermission(session.role, PERMISSIONS.MANAGE_USERS)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { tableNumber, capacity } = body;

    if (!tableNumber || !capacity) {
      return NextResponse.json(
        { error: 'Table number and capacity are required' },
        { status: 400 }
      );
    }

    // Check if table number already exists
    const existing = await prisma.table.findUnique({
      where: { tableNumber },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Table number already exists' },
        { status: 400 }
      );
    }

    const table = await prisma.table.create({
      data: {
        tableNumber,
        capacity: parseInt(capacity),
        isActive: true,
      },
    });

    return NextResponse.json(table);
  } catch (error) {
    console.error('Error creating table:', error);
    return NextResponse.json(
      { error: 'Failed to create table' },
      { status: 500 }
    );
  }
}
