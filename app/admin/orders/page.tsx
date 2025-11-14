'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  menuItem: {
    name: string;
  };
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string | null;
  tableNumber: string;
  total: number;
  status: string;
  isBilled: boolean;
  createdAt: string;
  updatedAt: string;
  orderItems: OrderItem[];
}

export default function OrderHistory() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    checkAuth();
  }, []);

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
      await loadOrders();
    } catch (error) {
      console.error('Auth check failed:', error);
      router.push('/login');
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/orders');
      if (!response.ok) throw new Error('Failed to load orders');
      
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesFilter = filter === 'all' || order.status === filter;
    const matchesSearch = 
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.tableNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: orders.length,
    completed: orders.filter(o => o.status === 'COMPLETED').length,
    pending: orders.filter(o => o.status === 'PENDING' || o.status === 'PREPARING').length,
    revenue: orders.filter(o => o.status === 'COMPLETED').reduce((sum, o) => sum + o.total, 0),
  };

  if (!authorized || loading) {
    return (
      <div className="min-h-screen  flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
          <p className="mt-4 text-purple-200">Loading...</p>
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
              <h1 className="text-3xl font-bold">📊 Order History</h1>
              <p className="text-orange-100 mt-1">View all restaurant orders</p>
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

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="bg-[#24243e] rounded-lg shadow p-4">
            <p className="text-purple-200 text-sm">Total Orders</p>
            <p className="text-2xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="bg-[#24243e] rounded-lg shadow p-4">
            <p className="text-purple-200 text-sm">Completed</p>
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
          </div>
          <div className="bg-[#24243e] rounded-lg shadow p-4">
            <p className="text-purple-200 text-sm">In Progress</p>
            <p className="text-2xl font-bold text-purple-300">{stats.pending}</p>
          </div>
          <div className="bg-[#24243e] rounded-lg shadow p-4">
            <p className="text-purple-200 text-sm">Total Revenue</p>
            <p className="text-2xl font-bold text-blue-600">₹{stats.revenue.toFixed(2)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-[#24243e] rounded-lg shadow p-4 mb-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <input
                type="text"
                placeholder="Search by customer or table..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="PREPARING">Preparing</option>
                <option value="READY">Ready</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-[#24243e] rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className=" border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Order ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Table</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Items</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="bg-[#24243e] divide-y">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:">
                    <td className="px-6 py-4 text-sm text-purple-200 font-mono">{order.id.slice(0, 8)}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-white">{order.customerName}</div>
                      <div className="text-sm text-purple-200">{order.customerPhone || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-white">{order.tableNumber}</td>
                    <td className="px-6 py-4 text-sm text-purple-200">{order.orderItems.length} items</td>
                    <td className="px-6 py-4 text-sm font-semibold text-white">₹{order.total.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                        order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                        order.status === 'READY' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-purple-200">
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
