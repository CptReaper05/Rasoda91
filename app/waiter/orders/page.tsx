'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import { calculateOrderAge, getUrgencyColor, formatTime } from '@/lib/orderUtils';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  menuItem: {
    id: string;
    name: string;
  };
}

interface Order {
  id: string;
  customerName: string;
  tableNumber: string;
  notes: string | null;
  status: string;
  total: number;
  createdAt: string;
  assignedWaiterId: string | null;
  assignedWaiterName: string | null;
  orderItems: OrderItem[];
}

export default function WaiterOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [filter, setFilter] = useState<'unassigned' | 'mine' | 'all'>('unassigned');

  // Check authorization
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        const data = await response.json();

        if (!data.user || !['WAITER', 'LEAD_MANAGER'].includes(data.user.role)) {
          toast.error('Access denied. Waiter access required.');
          router.push('/login');
          return;
        }

        setAuthorized(true);
        setCurrentUserId(data.user.id);
      } catch (error) {
        console.error('Auth check failed:', error);
        router.push('/login');
      }
    };

    checkAuth();
  }, [router]);

  const fetchOrders = () => {
    if (!authorized) return;

    fetch('/api/waiter/orders')
      .then((res) => res.json())
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error:', error);
        toast.error('Failed to load orders');
        setLoading(false);
      });
  };

  useEffect(() => {
    if (authorized) {
      fetchOrders();
      const interval = setInterval(fetchOrders, 10000); // Refresh every 10 seconds
      return () => clearInterval(interval);
    }
  }, [authorized]);

  const handleAssignToMe = async (orderId: string) => {
    try {
      const response = await fetch('/api/waiter/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, action: 'assign' }),
      });

      if (!response.ok) {
        throw new Error('Failed to assign order');
      }

      toast.success('Order assigned to you!');
      fetchOrders();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to assign order');
    }
  };

  const handleMarkServed = async (orderId: string) => {
    try {
      const response = await fetch('/api/waiter/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, action: 'served' }),
      });

      if (!response.ok) {
        throw new Error('Failed to mark as served');
      }

      toast.success('Order marked as served!');
      fetchOrders();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to mark as served');
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'unassigned') {
      return !order.assignedWaiterId;
    }
    if (filter === 'mine') {
      return order.assignedWaiterId === currentUserId;
    }
    return true;
  });

  // Group orders by table
  const ordersByTable = filteredOrders.reduce((acc, order) => {
    if (!acc[order.tableNumber]) {
      acc[order.tableNumber] = [];
    }
    acc[order.tableNumber].push(order);
    return acc;
  }, {} as Record<string, Order[]>);

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
          <p className="mt-4 text-purple-200">Checking authorization...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-[#302b63] text-white py-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">Waiter - Order Service</h1>
          <p className="text-orange-100 mt-1">Pick up orders that are ready to serve</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#24243e] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex gap-4">
            <button
              onClick={() => setFilter('unassigned')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'unassigned'
                  ? 'bg-[#302b63] text-white'
                  : 'bg-[#302b63] text-white hover:bg-gray-300'
              }`}
            >
              🔔 Unassigned ({orders.filter((o) => !o.assignedWaiterId).length})
            </button>
            <button
              onClick={() => setFilter('mine')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'mine'
                  ? 'bg-[#302b63] text-white'
                  : 'bg-[#302b63] text-white hover:bg-gray-300'
              }`}
            >
              👤 My Orders ({orders.filter((o) => o.assignedWaiterId === currentUserId).length})
            </button>
            <button
              onClick={() => setFilter('all')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-[#302b63] text-white'
                  : 'bg-[#302b63] text-white hover:bg-gray-300'
              }`}
            >
              📋 All Ready Orders ({orders.length})
            </button>
            <button
              onClick={fetchOrders}
              className="ml-auto px-6 py-2 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              🔄 Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Orders by Table */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
            <p className="mt-4 text-purple-200">Loading orders...</p>
          </div>
        ) : Object.keys(ordersByTable).length === 0 ? (
          <div className="text-center py-12 bg-[#24243e] rounded-lg shadow-md">
            <p className="text-xl text-purple-200">
              {filter === 'unassigned' && '✅ No unassigned orders'}
              {filter === 'mine' && '📭 No orders assigned to you'}
              {filter === 'all' && '🎉 No ready orders to serve'}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(ordersByTable).map(([tableNumber, tableOrders]) => (
              <div key={tableNumber} className="bg-[#24243e] rounded-lg shadow-lg p-6 border-2 border-green-500">
                {/* Table Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#302b63]">
                  <div>
                    <h2 className="text-3xl font-bold text-white">
                      🪑 Table {tableNumber}
                    </h2>
                    <p className="text-purple-200 mt-1">
                      {tableOrders.length} order{tableOrders.length > 1 ? 's' : ''} ready to serve
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-purple-200">Total Amount</p>
                    <p className="text-3xl font-bold text-purple-300">
                      ₹{tableOrders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Orders for this table */}
                <div className="space-y-4">
                  {tableOrders.map((order) => (
                    <div
                      key={order.id}
                      className={`bg-[#0f0c29] rounded-lg p-5 border-l-4 ${
                        order.assignedWaiterId === currentUserId
                          ? 'border-blue-500'
                          : order.assignedWaiterId
                          ? 'border-gray-500'
                          : 'border-yellow-500'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-semibold text-white text-lg">
                            {order.customerName}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-xs text-purple-200">
                              {formatTime(order.createdAt)}
                            </p>
                            {(() => {
                              const orderAge = calculateOrderAge(order.createdAt);
                              const urgencyColor = getUrgencyColor(orderAge.urgencyLevel);
                              return (
                                <span className={`text-xs px-2 py-1 rounded-full ${urgencyColor}`}>
                                  ⏱ {orderAge.displayText}
                                  {orderAge.isOverdue && ' ⚠️'}
                                </span>
                              );
                            })()}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-purple-200">Order ID</p>
                          <p className="text-xs font-mono text-purple-300">
                            {order.id.substring(0, 8)}
                          </p>
                          {order.assignedWaiterName && (
                            <p className="text-xs text-blue-300 mt-1">
                              👤 {order.assignedWaiterName}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="mb-3">
                        <h4 className="text-sm font-semibold text-purple-200 mb-2">Items:</h4>
                        <ul className="space-y-1">
                          {order.orderItems.map((item) => (
                            <li key={item.id} className="text-sm text-white flex justify-between">
                              <span>
                                {item.quantity}x {item.menuItem.name}
                              </span>
                              <span className="text-purple-300">
                                ₹{(item.price * item.quantity).toFixed(2)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <p className="text-sm font-bold text-right mt-2 text-purple-300">
                          Total: ₹{order.total.toFixed(2)}
                        </p>
                      </div>

                      {order.notes && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded p-2 mb-3">
                          <p className="text-xs font-semibold text-yellow-900">
                            Special Instructions:
                          </p>
                          <p className="text-xs text-yellow-800">{order.notes}</p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-3">
                        {!order.assignedWaiterId ? (
                          <button
                            onClick={() => handleAssignToMe(order.id)}
                            className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                          >
                            📋 Assign to Me
                          </button>
                        ) : order.assignedWaiterId === currentUserId ? (
                          <button
                            onClick={() => handleMarkServed(order.id)}
                            className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                          >
                            ✅ Mark as Served
                          </button>
                        ) : (
                          <div className="flex-1 bg-gray-600 text-white py-2 rounded-lg font-semibold text-center opacity-60 cursor-not-allowed">
                            🔒 Assigned to {order.assignedWaiterName}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
