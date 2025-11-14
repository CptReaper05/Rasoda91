import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getSession();

    if (!user || !['LEAD_MANAGER', 'MANAGER'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '7days';

    // Calculate date range
    const now = new Date();
    const startDate = new Date();
    
    switch (range) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case '7days':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90days':
        startDate.setDate(now.getDate() - 90);
        break;
    }

    // Fetch all orders in range
    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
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

    // Calculate today's stats
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayOrders = orders.filter(o => new Date(o.createdAt) >= todayStart);
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const avgOrderValue = todayOrders.length > 0 ? todayRevenue / todayOrders.length : 0;

    // Revenue by day
    const revenueByDay: { [key: string]: { revenue: number; orders: number } } = {};
    orders.forEach(order => {
      const date = new Date(order.createdAt).toISOString().split('T')[0];
      if (!revenueByDay[date]) {
        revenueByDay[date] = { revenue: 0, orders: 0 };
      }
      revenueByDay[date].revenue += order.total;
      revenueByDay[date].orders += 1;
    });

    const revenueByDayArray = Object.entries(revenueByDay)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Top selling items
    const itemSales: { [key: string]: { name: string; count: number; revenue: number } } = {};
    orders.forEach(order => {
      order.orderItems.forEach(item => {
        const key = item.menuItem.id;
        if (!itemSales[key]) {
          itemSales[key] = { name: item.menuItem.name, count: 0, revenue: 0 };
        }
        itemSales[key].count += item.quantity;
        itemSales[key].revenue += item.price * item.quantity;
      });
    });

    const topItems = Object.values(itemSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // Peak hours
    const hourCounts: { [key: number]: number } = {};
    orders.forEach(order => {
      const hour = new Date(order.createdAt).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    const peakHours = Object.entries(hourCounts)
      .map(([hour, count]) => ({
        hour: `${hour.padStart(2, '0')}:00`,
        orders: count,
      }))
      .sort((a, b) => b.orders - a.orders);

    // Table performance
    const tableSales: { [key: string]: { orders: number; revenue: number } } = {};
    orders.forEach(order => {
      const table = order.tableNumber;
      if (!tableSales[table]) {
        tableSales[table] = { orders: 0, revenue: 0 };
      }
      tableSales[table].orders += 1;
      tableSales[table].revenue += order.total;
    });

    const tablePerformance = Object.entries(tableSales)
      .map(([tableNumber, data]) => ({ tableNumber, ...data }))
      .sort((a, b) => b.revenue - a.revenue);

    // Orders by status
    const statusCounts: { [key: string]: number } = {};
    orders.forEach(order => {
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
    });

    const ordersByStatus = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
    }));

    const analytics = {
      todayRevenue,
      todayOrders: todayOrders.length,
      avgOrderValue,
      topItems,
      revenueByDay: revenueByDayArray,
      ordersByStatus,
      peakHours,
      tablePerformance,
    };

    return NextResponse.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
