'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  popularItems: { name: string; count: number; revenue: number }[];
  revenueByDay: { date: string; revenue: number }[];
  ordersByStatus: { status: string; count: number }[];
  topCustomers: { name: string; orders: number; spent: number }[];
}

export default function AnalyticsPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7days');
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    popularItems: [],
    revenueByDay: [],
    ordersByStatus: [],
    topCustomers: [],
  });

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (authorized) {
      loadAnalytics();
    }
  }, [timeRange, authorized]);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (!data.user || data.user.role !== 'LEAD_MANAGER') {
        toast.error('Access denied');
        router.push('/login');
        return;
      }

      setAuthorized(true);
    } catch (error) {
      console.error('Auth check failed:', error);
      router.push('/login');
    }
  };

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/orders');
      if (!response.ok) throw new Error('Failed to load orders');
      
      const orders = await response.json();
      
      // Calculate date range
      const now = new Date();
      const daysAgo = timeRange === '7days' ? 7 : timeRange === '30days' ? 30 : 365;
      const startDate = new Date(now);
      startDate.setDate(startDate.getDate() - daysAgo);

      // Filter orders by date range
      const filteredOrders = orders.filter((o: any) => new Date(o.createdAt) >= startDate);
      const completedOrders = filteredOrders.filter((o: any) => o.status === 'COMPLETED');

      // Total revenue
      const totalRevenue = completedOrders.reduce((sum: number, o: any) => sum + o.total, 0);
      
      // Average order value
      const avgOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;

      // Popular items
      const itemCounts: { [key: string]: { count: number; revenue: number } } = {};
      completedOrders.forEach((order: any) => {
        order.orderItems.forEach((item: any) => {
          const name = item.menuItem.name;
          if (!itemCounts[name]) {
            itemCounts[name] = { count: 0, revenue: 0 };
          }
          itemCounts[name].count += item.quantity;
          itemCounts[name].revenue += item.price * item.quantity;
        });
      });
      
      const popularItems = Object.entries(itemCounts)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Revenue by day (last 7/30 days)
      const revenueByDay: { [key: string]: number } = {};
      for (let i = daysAgo - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        revenueByDay[dateStr] = 0;
      }
      
      completedOrders.forEach((order: any) => {
        const dateStr = order.createdAt.split('T')[0];
        if (revenueByDay[dateStr] !== undefined) {
          revenueByDay[dateStr] += order.total;
        }
      });

      // Orders by status
      const statusCounts: { [key: string]: number } = {};
      filteredOrders.forEach((order: any) => {
        statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
      });

      const ordersByStatus = Object.entries(statusCounts).map(([status, count]) => ({
        status,
        count: count as number,
      }));

      // Top customers
      const customerData: { [key: string]: { orders: number; spent: number } } = {};
      completedOrders.forEach((order: any) => {
        const name = order.customerName;
        if (!customerData[name]) {
          customerData[name] = { orders: 0, spent: 0 };
        }
        customerData[name].orders += 1;
        customerData[name].spent += order.total;
      });

      const topCustomers = Object.entries(customerData)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.spent - a.spent)
        .slice(0, 5);

      setAnalytics({
        totalRevenue,
        totalOrders: completedOrders.length,
        avgOrderValue,
        popularItems,
        revenueByDay: Object.entries(revenueByDay).map(([date, revenue]) => ({
          date,
          revenue: revenue as number,
        })),
        ordersByStatus,
        topCustomers,
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (!authorized || loading) {
    return (
      <div className="min-h-screen  flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
          <p className="mt-4 text-purple-200">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-[#302b63] text-white py-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">📈 Analytics & Reports</h1>
              <p className="text-orange-100 mt-1">Business insights and performance metrics</p>
            </div>
            <Link
              href="/admin"
              className="bg-[#24243e] text-purple-300 px-4 py-2 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Time Range Filter */}
        <div className="mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setTimeRange('7days')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                timeRange === '7days'
                  ? 'bg-[#302b63] text-white'
                  : 'bg-[#24243e] text-white hover:bg-[#0f0c29]'
              }`}
            >
              Last 7 Days
            </button>
            <button
              onClick={() => setTimeRange('30days')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                timeRange === '30days'
                  ? 'bg-[#302b63] text-white'
                  : 'bg-[#24243e] text-white hover:bg-[#0f0c29]'
              }`}
            >
              Last 30 Days
            </button>
            <button
              onClick={() => setTimeRange('365days')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                timeRange === '365days'
                  ? 'bg-[#302b63] text-white'
                  : 'bg-[#24243e] text-white hover:bg-[#0f0c29]'
              }`}
            >
              Last Year
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <div className="bg-[#24243e] rounded-lg shadow p-6">
            <p className="text-purple-200 text-sm font-medium">Total Revenue</p>
            <p className="text-3xl font-bold text-green-600 mt-2">₹{analytics.totalRevenue.toFixed(2)}</p>
          </div>
          <div className="bg-[#24243e] rounded-lg shadow p-6">
            <p className="text-purple-200 text-sm font-medium">Total Orders</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{analytics.totalOrders}</p>
          </div>
          <div className="bg-[#24243e] rounded-lg shadow p-6">
            <p className="text-purple-200 text-sm font-medium">Avg Order Value</p>
            <p className="text-3xl font-bold text-purple-300 mt-2">₹{analytics.avgOrderValue.toFixed(2)}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Popular Items */}
          <div className="bg-[#24243e] rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-white mb-4">🏆 Most Popular Items</h2>
            {analytics.popularItems.length === 0 ? (
              <p className="text-purple-200 text-center py-4">No data available</p>
            ) : (
              <div className="space-y-3">
                {analytics.popularItems.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between p-3  rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-gray-300">#{index + 1}</span>
                      <div>
                        <p className="font-semibold text-white">{item.name}</p>
                        <p className="text-sm text-purple-200">{item.count} orders</p>
                      </div>
                    </div>
                    <p className="font-bold text-green-600">₹{item.revenue.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Orders by Status */}
          <div className="bg-[#24243e] rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-white mb-4">📊 Orders by Status</h2>
            {analytics.ordersByStatus.length === 0 ? (
              <p className="text-purple-200 text-center py-4">No data available</p>
            ) : (
              <div className="space-y-3">
                {analytics.ordersByStatus.map((item) => (
                  <div key={item.status} className="flex items-center justify-between p-3  rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className={`w-3 h-3 rounded-full ${
                        item.status === 'COMPLETED' ? 'bg-green-500' :
                        item.status === 'CANCELLED' ? 'bg-red-500' :
                        item.status === 'READY' ? 'bg-blue-500' :
                        'bg-yellow-500'
                      }`}></span>
                      <p className="font-medium text-white">{item.status}</p>
                    </div>
                    <p className="font-bold text-white">{item.count}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Revenue Trend */}
          <div className="bg-[#24243e] rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-white mb-4">💰 Revenue Trend</h2>
            {analytics.revenueByDay.length === 0 ? (
              <p className="text-purple-200 text-center py-4">No data available</p>
            ) : (
              <div className="space-y-2">
                {analytics.revenueByDay.slice(-7).map((day) => (
                  <div key={day.date} className="flex items-center gap-3">
                    <p className="text-sm text-purple-200 w-24">{new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                    <div className="flex-1 bg-[#302b63] rounded-full h-6 relative">
                      <div
                        className="bg-green-500 h-6 rounded-full flex items-center justify-end pr-2"
                        style={{
                          width: `${Math.min((day.revenue / Math.max(...analytics.revenueByDay.map(d => d.revenue))) * 100, 100)}%`
                        }}
                      >
                        <span className="text-xs font-semibold text-white">₹{day.revenue.toFixed(0)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Customers */}
          <div className="bg-[#24243e] rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-white mb-4">👤 Top Customers</h2>
            {analytics.topCustomers.length === 0 ? (
              <p className="text-purple-200 text-center py-4">No data available</p>
            ) : (
              <div className="space-y-3">
                {analytics.topCustomers.map((customer, index) => (
                  <div key={customer.name} className="flex items-center justify-between p-3  rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-gray-300">#{index + 1}</span>
                      <div>
                        <p className="font-semibold text-white">{customer.name}</p>
                        <p className="text-sm text-purple-200">{customer.orders} orders</p>
                      </div>
                    </div>
                    <p className="font-bold text-purple-300">₹{customer.spent.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
