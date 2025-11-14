'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  completedToday: number;
  revenue: number;
  activeStaff: number;
  menuItems: number;
}

interface Activity {
  id: string;
  type: 'order' | 'user' | 'menu';
  message: string;
  timestamp: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats>({
    totalOrders: 0,
    pendingOrders: 0,
    completedToday: 0,
    revenue: 0,
    activeStaff: 0,
    menuItems: 0,
  });
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      console.log('Admin: Checking auth...');
      const response = await fetch('/api/auth/me');
      const data = await response.json();
      console.log('Admin: Auth response:', data);

      if (!data.user) {
        console.log('Admin: No user found, redirecting to login');
        router.push('/login');
        return;
      }

      if (data.user.role !== 'LEAD_MANAGER') {
        console.log('Admin: Wrong role:', data.user.role);
        toast.error('Access denied. Admin dashboard is for Lead Manager only.');
        setTimeout(() => router.push('/login'), 1500);
        return;
      }

      console.log('Admin: Auth successful, loading stats');
      setUser(data.user);
      await loadStats();
    } catch (error) {
      console.error('Auth error:', error);
      router.push('/login');
    }
  };

  const loadStats = async () => {
    try {
      // Fetch all data in parallel
      const [ordersRes, usersRes, menuRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/admin/users'),
        fetch('/api/menu'),
      ]);

      const orders = await ordersRes.json();
      const users = await usersRes.json();
      const menuItems = await menuRes.json();

      // Calculate stats
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const completedToday = orders.filter((o: any) => {
        const orderDate = new Date(o.createdAt);
        return o.status === 'COMPLETED' && orderDate >= today;
      });

      const pendingOrders = orders.filter((o: any) => 
        ['PENDING', 'PREPARING', 'READY'].includes(o.status)
      );

      const todayRevenue = completedToday.reduce((sum: number, o: any) => sum + o.total, 0);

      setStats({
        totalOrders: orders.length,
        pendingOrders: pendingOrders.length,
        completedToday: completedToday.length,
        revenue: todayRevenue,
        activeStaff: Array.isArray(users) ? users.filter((u: any) => u.isActive).length : 0,
        menuItems: Array.isArray(menuItems) ? menuItems.length : 0,
      });

      // Generate recent activity
      const activities: Activity[] = [];
      
      // Recent orders
      orders.slice(0, 5).forEach((order: any) => {
        activities.push({
          id: order.id,
          type: 'order',
          message: `New order from ${order.customerName} at Table ${order.tableNumber} - ₹${order.total.toFixed(2)}`,
          timestamp: order.createdAt,
        });
      });

      // Sort by timestamp
      activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setRecentActivity(activities.slice(0, 10));
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading stats:', error);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-purple-500 border-r-transparent"></div>
          <p className="mt-4 text-white">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-gradient-to-r from-[#0f0c29] to-[#302b63] text-white py-6 shadow-lg border-b border-[#24243e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">👑 Admin Dashboard</h1>
            <p className="text-purple-200 mt-1">Welcome back, {user?.name}</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-[#24243e] text-white px-6 py-2 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm font-medium">Total Orders</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.totalOrders}</p>
              </div>
              <div className="bg-[#302b63] p-4 rounded-full">
                <span className="text-3xl">📦</span>
              </div>
            </div>
          </div>

          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm font-medium">Pending Orders</p>
                <p className="text-3xl font-bold text-purple-300 mt-1">{stats.pendingOrders}</p>
              </div>
              <div className="bg-[#302b63] p-4 rounded-full">
                <span className="text-3xl">⏳</span>
              </div>
            </div>
          </div>

          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm font-medium">Today's Revenue</p>
                <p className="text-3xl font-bold text-green-400 mt-1">₹{stats.revenue.toFixed(2)}</p>
              </div>
              <div className="bg-[#302b63] p-4 rounded-full">
                <span className="text-3xl">💰</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#24243e] rounded-lg shadow-lg p-6 mb-8 border border-[#302b63]">
          <h2 className="text-2xl font-bold text-white mb-6">⚡ Quick Actions</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/manager"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">🍽️</span>
              <div>
                <p className="font-semibold text-white">Manage Menu</p>
                <p className="text-sm text-purple-200">{stats.menuItems} items</p>
              </div>
            </Link>

            <Link
              href="/admin/users"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">👥</span>
              <div>
                <p className="font-semibold text-white">Manage Staff</p>
                <p className="text-sm text-purple-200">{stats.activeStaff} active</p>
              </div>
            </Link>

            <Link
              href="/kitchen"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">👨‍🍳</span>
              <div>
                <p className="font-semibold text-white">Kitchen View</p>
                <p className="text-sm text-purple-200">Live orders</p>
              </div>
            </Link>

            <Link
              href="/waiter/billing"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">🧾</span>
              <div>
                <p className="font-semibold text-white">Billing</p>
                <p className="text-sm text-purple-200">Generate bills</p>
              </div>
            </Link>

            <Link
              href="/settings"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">⚙️</span>
              <div>
                <p className="font-semibold text-white">Settings</p>
                <p className="text-sm text-purple-200">Tax & charges</p>
              </div>
            </Link>

            <Link
              href="/admin/orders"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">📊</span>
              <div>
                <p className="font-semibold text-white">Order History</p>
                <p className="text-sm text-purple-200">View all</p>
              </div>
            </Link>

            <Link
              href="/analytics"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">📈</span>
              <div>
                <p className="font-semibold text-white">Analytics</p>
                <p className="text-sm text-purple-200">Business insights</p>
              </div>
            </Link>

            <Link
              href="/admin/tables"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">🪑</span>
              <div>
                <p className="font-semibold text-white">Table Management</p>
                <p className="text-sm text-purple-200">Layout & status</p>
              </div>
            </Link>

            <Link
              href="/admin/qr-codes"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">📱</span>
              <div>
                <p className="font-semibold text-white">QR Codes</p>
                <p className="text-sm text-purple-200">Table ordering</p>
              </div>
            </Link>

            <Link
              href="/reservations"
              className="flex items-center gap-3 p-4 border-2 border-[#302b63] rounded-lg hover:border-purple-400 hover:bg-[#302b63] transition-all"
            >
              <span className="text-3xl">📅</span>
              <div>
                <p className="font-semibold text-white">Reservations</p>
                <p className="text-sm text-purple-200">Table bookings</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
          <h2 className="text-2xl font-bold text-white mb-4">📋 Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <div className="text-center py-8 text-purple-200">
              <p>No recent activity</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 hover:bg-[#302b63] rounded-lg transition-colors">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-[#302b63] rounded-full flex items-center justify-center">
                      {activity.type === 'order' && <span className="text-xl">🍽️</span>}
                      {activity.type === 'user' && <span className="text-xl">👥</span>}
                      {activity.type === 'menu' && <span className="text-xl">🍔</span>}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">{activity.message}</p>
                    <p className="text-xs text-purple-200 mt-1">
                      {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
