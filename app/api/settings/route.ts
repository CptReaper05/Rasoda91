import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, hasPermission } from '@/lib/auth';

// GET - Fetch current settings (public)
export async function GET() {
  try {
    let settings = await prisma.settings.findFirst();

    // If no settings exist, create default
    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          taxPercentage: 5,
          serviceCharge: 10,
          restaurantName: 'Rasoda 91',
          currency: 'INR',
          currencySymbol: '₹',
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

// PUT - Update settings (Lead Manager only)
export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();
    console.log('Session:', session);

    if (!session) {
      console.log('No session found');
      return NextResponse.json(
        { error: 'Unauthorized. Please login.' },
        { status: 401 }
      );
    }

    if (!hasPermission(session.role, ['LEAD_MANAGER'])) {
      console.log('Permission denied. User role:', session.role);
      return NextResponse.json(
        { error: 'Unauthorized. Only Lead Manager can update settings.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    console.log('Request body:', body);
    const { taxPercentage, serviceCharge, restaurantName, currency, currencySymbol } = body;

    // Validate percentages
    if (taxPercentage !== undefined && (taxPercentage < 0 || taxPercentage > 100)) {
      return NextResponse.json(
        { error: 'Tax percentage must be between 0 and 100' },
        { status: 400 }
      );
    }

    if (serviceCharge !== undefined && (serviceCharge < 0 || serviceCharge > 100)) {
      return NextResponse.json(
        { error: 'Service charge must be between 0 and 100' },
        { status: 400 }
      );
    }

    // Get existing settings
    let settings = await prisma.settings.findFirst();

    if (!settings) {
      // Create if doesn't exist
      settings = await prisma.settings.create({
        data: {
          taxPercentage: taxPercentage ?? 5,
          serviceCharge: serviceCharge ?? 10,
          restaurantName: restaurantName ?? 'Rasoda 91',
          currency: currency ?? 'INR',
          currencySymbol: currencySymbol ?? '₹',
        },
      });
    } else {
      // Update existing
      settings = await prisma.settings.update({
        where: { id: settings.id },
        data: {
          ...(taxPercentage !== undefined && { taxPercentage }),
          ...(serviceCharge !== undefined && { serviceCharge }),
          ...(restaurantName && { restaurantName }),
          ...(currency && { currency }),
          ...(currencySymbol && { currencySymbol }),
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error: any) {
    console.error('Error updating settings:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    return NextResponse.json(
      { error: error.message || 'Failed to update settings' },
      { status: 500 }
    );
  }
}
