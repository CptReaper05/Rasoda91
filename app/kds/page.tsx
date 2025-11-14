'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';

interface OrderItem {
  id: string;
  menuItem: { name: string };
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  tableNumber: string;
  customerName: string;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED';
  orderItems: OrderItem[];
  total: number;
  notes: string | null;
  createdAt: string;
}

type FilterType = 'ALL' | 'PENDING' | 'PREPARING';

export default function KitchenDisplaySystem() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (!data.user) {
        router.push('/login');
        return;
      }

      if (!['CHEF', 'MANAGER', 'LEAD_MANAGER'].includes(data.user.role)) {
        toast.error('Access denied. Kitchen access required.');
        setTimeout(() => router.push('/login'), 1500);
        return;
      }

      setUser(data.user);
      fetchOrders();
      
      // Poll for updates every 5 seconds
      const interval = setInterval(fetchOrders, 5000);
      return () => clearInterval(interval);
    } catch (error) {
      console.error('Auth error:', error);
      router.push('/login');
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/kitchen/orders');
      if (!response.ok) throw new Error('Failed to fetch orders');
      const data = await response.json();
      setOrders(data);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load orders');
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch('/api/kitchen/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      if (!response.ok) throw new Error('Failed to update order');

      toast.success(`Order updated to ${newStatus}!`);
      fetchOrders();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to update order');
    }
  };

  const getOrderAge = (createdAt: string) => {
    const created = new Date(createdAt);
    const now = new Date();
    const diffMs = now.getTime() - created.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    return diffMins;
  };

  const getUrgencyColor = (age: number) => {
    if (age < 10) return 'bg-green-500';
    if (age < 20) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getUrgencyBorder = (age: number) => {
    if (age < 10) return 'border-green-500';
    if (age < 20) return 'border-yellow-500';
    return 'border-red-500';
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'ALL') return order.status === 'PENDING' || order.status === 'PREPARING';
    return order.status === filter;
  });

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
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="inline-block h-16 w-16 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
          <p className="mt-4 text-white text-xl">Loading Kitchen Display...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-gray-800 border-b-4 border-orange-600 py-4 px-6 sticky top-0 z-50 shadow-lg">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-6">
            <h1 className="text-3xl font-bold text-white">🍳 Kitchen Display System</h1>
            <div className="flex gap-2">
              <button
                onClick={() => setFilter('ALL')}
                className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                  filter === 'ALL'
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                All ({orders.filter(o => o.status === 'PENDING' || o.status === 'PREPARING').length})
              </button>
              <button
                onClick={() => setFilter('PENDING')}
                className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                  filter === 'PENDING'
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                New ({orders.filter(o => o.status === 'PENDING').length})
              </button>
              <button
                onClick={() => setFilter('PREPARING')}
                className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                  filter === 'PREPARING'
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Cooking ({orders.filter(o => o.status === 'PREPARING').length})
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-white font-semibold">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="bg-gray-700 text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="p-6">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-8xl mb-6">✅</div>
            <p className="text-3xl text-gray-400 font-semibold">All caught up!</p>
            <p className="text-xl text-gray-500 mt-2">No orders to prepare right now</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {filteredOrders.map((order) => {
              const age = getOrderAge(order.createdAt);
              return (
                <div
                  key={order.id}
                  className={`bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border-4 ${getUrgencyBorder(age)} transform transition-all hover:scale-105`}
                >
                  {/* Header */}
                  <div className={`${getUrgencyColor(age)} p-4 flex justify-between items-center`}>
                    <div>
                      <h2 className="text-4xl font-bold text-white">Table {order.tableNumber}</h2>
                      <p className="text-white text-sm font-semibold">{order.customerName}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-white">{age} min</div>
                      <div className="text-xs text-white uppercase font-semibold">
                        {order.status}
                      </div>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="p-6 space-y-3 max-h-96 overflow-y-auto">
                    {order.orderItems.map((item) => (
                      <div key={item.id} className="flex justify-between items-center bg-gray-700 p-4 rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="bg-orange-600 text-white font-bold text-xl rounded-full w-10 h-10 flex items-center justify-center">
                            {item.quantity}
                          </span>
                          <span className="text-white text-xl font-semibold">{item.menuItem.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Notes */}
                  {order.notes && (
                    <div className="px-6 pb-4">
                      <div className="bg-yellow-900 border-l-4 border-yellow-500 p-3 rounded">
                        <p className="text-yellow-100 text-sm font-semibold">📝 Note: {order.notes}</p>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="p-6 pt-0 space-y-2">
                    {order.status === 'PENDING' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'PREPARING')}
                        className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-colors"
                      >
                        🔥 Start Cooking
                      </button>
                    )}
                    {order.status === 'PREPARING' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'READY')}
                        className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-colors"
                      >
                        ✅ Mark Ready
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
