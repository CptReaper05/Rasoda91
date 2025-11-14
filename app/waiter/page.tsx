'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import { calculateOrderAge, getUrgencyColor, formatTime } from '@/lib/orderUtils';
import ProfessionalBill from '@/components/ProfessionalBill';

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

interface BillingSession {
  sessionId: string;
  customerName: string;
  customerPhone: string | null;
  tableNumber: string;
  orders: Order[];
  totalAmount: number;
  isBilled: boolean;
  lastUpdated: string;
}

export default function WaiterDashboard() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [userRole, setUserRole] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<any>(null);
  
  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderFilter, setOrderFilter] = useState<'unassigned' | 'mine' | 'all'>('unassigned');
  
  // Billing state
  const [activeSessions, setActiveSessions] = useState<BillingSession[]>([]);
  const [archivedSessions, setArchivedSessions] = useState<BillingSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<BillingSession | null>(null);
  
  // Tab state
  const [activeTab, setActiveTab] = useState<'orders' | 'billing' | 'archive'>('orders');

  // Check authorization
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        const data = await response.json();

        if (!data.user || !['WAITER', 'LEAD_MANAGER', 'MANAGER'].includes(data.user.role)) {
          toast.error('Access denied. Waiter access required.');
          router.push('/login');
          return;
        }

        setAuthorized(true);
        setCurrentUserId(data.user.id);
        setUserRole(data.user.role);
      } catch (error) {
        console.error('Auth check failed:', error);
        router.push('/login');
      }
    };

    checkAuth();
  }, [router]);

  // Fetch orders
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

  // Fetch bills
  const fetchBills = async () => {
    if (!authorized) return;
    
    try {
      const response = await fetch('/api/waiter/bill');
      if (!response.ok) throw new Error('Failed to fetch billing information');
      
      const data = await response.json();
      setActiveSessions(data.active || []);
      setArchivedSessions(data.archived || []);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to fetch billing information');
    }
  };

  // Fetch settings
  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  useEffect(() => {
    if (authorized) {
      fetchOrders();
      fetchBills();
      fetchSettings();
      const interval = setInterval(() => {
        fetchOrders();
        fetchBills();
      }, 10000);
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

      if (!response.ok) throw new Error('Failed to assign order');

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

      if (!response.ok) throw new Error('Failed to mark as served');

      toast.success('Order marked as served!');
      fetchOrders();
      fetchBills(); // Refresh billing too
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to mark as served');
    }
  };

  const handleMarkAsPaid = async (session: BillingSession) => {
    if (!confirm(`Mark as PAID for ${session.customerName}?\nTotal: ₹${session.totalAmount.toFixed(2)}`)) {
      return;
    }

    try {
      const orderIds = session.orders.map(o => o.id);
      const response = await fetch('/api/waiter/bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderIds }),
      });

      if (!response.ok) throw new Error('Failed to mark as paid');

      toast.success('Marked as paid! Moved to archives.');
      
      const storedSession = localStorage.getItem('dining_session');
      if (storedSession) {
        const data = JSON.parse(storedSession);
        if (data.sessionId === session.sessionId) {
          localStorage.removeItem('dining_session');
        }
      }

      fetchBills();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to mark as paid');
    }
  };

  const handlePrintBill = (session: BillingSession) => {
    setSelectedSession(session);
    setTimeout(() => window.print(), 100);
  };

  const filteredOrders = orders.filter((order) => {
    if (orderFilter === 'unassigned') return !order.assignedWaiterId;
    if (orderFilter === 'mine') return order.assignedWaiterId === currentUserId;
    return true;
  });

  const ordersByTable = filteredOrders.reduce((acc, order) => {
    if (!acc[order.tableNumber]) acc[order.tableNumber] = [];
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

      {/* Print-only bill */}
      {selectedSession && (
        <div className="hidden print:block">
          <ProfessionalBill session={selectedSession} settings={settings} />
        </div>
      )}

      {/* Screen content */}
      <div className="print:hidden">
        {/* Header with Navigation */}
        <div className="bg-[#302b63] text-white py-6 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">Waiter Dashboard</h1>
                <p className="text-orange-100 mt-1">Serve orders and manage billing</p>
              </div>
              {['LEAD_MANAGER', 'MANAGER'].includes(userRole) && (
                <div className="flex gap-3">
                  <Link
                    href="/kitchen"
                    className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
                  >
                    👨‍🍳 Kitchen
                  </Link>
                  <Link
                    href="/admin"
                    className="px-4 py-2 bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors text-sm font-semibold"
                  >
                    ⚙️ Admin
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-[#24243e] shadow-sm border-b border-[#302b63]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-6 py-4 font-semibold transition-colors relative ${
                  activeTab === 'orders'
                    ? 'text-white bg-gradient-to-b from-[#0f0c29] to-transparent border-b-2 border-orange-500'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                🍽️ Orders to Serve ({orders.length})
              </button>
              <button
                onClick={() => setActiveTab('billing')}
                className={`px-6 py-4 font-semibold transition-colors relative ${
                  activeTab === 'billing'
                    ? 'text-white bg-gradient-to-b from-[#0f0c29] to-transparent border-b-2 border-orange-500'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                💳 Billing ({activeSessions.length})
              </button>
              <button
                onClick={() => setActiveTab('archive')}
                className={`px-6 py-4 font-semibold transition-colors relative ${
                  activeTab === 'archive'
                    ? 'text-white bg-gradient-to-b from-[#0f0c29] to-transparent border-b-2 border-orange-500'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                📁 Archive ({archivedSessions.length})
              </button>
              <button
                onClick={() => {
                  fetchOrders();
                  fetchBills();
                }}
                className="ml-auto px-6 py-4 text-blue-300 hover:text-blue-200 font-semibold"
              >
                🔄 Refresh
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <>
              {/* Order Filters */}
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => setOrderFilter('unassigned')}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                    orderFilter === 'unassigned'
                      ? 'bg-[#302b63] text-white'
                      : 'bg-[#24243e] text-white hover:bg-[#302b63]'
                  }`}
                >
                  🔔 Unassigned ({orders.filter((o) => !o.assignedWaiterId).length})
                </button>
                <button
                  onClick={() => setOrderFilter('mine')}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                    orderFilter === 'mine'
                      ? 'bg-[#302b63] text-white'
                      : 'bg-[#24243e] text-white hover:bg-[#302b63]'
                  }`}
                >
                  👤 My Orders ({orders.filter((o) => o.assignedWaiterId === currentUserId).length})
                </button>
                <button
                  onClick={() => setOrderFilter('all')}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                    orderFilter === 'all'
                      ? 'bg-[#302b63] text-white'
                      : 'bg-[#24243e] text-white hover:bg-[#302b63]'
                  }`}
                >
                  📋 All Ready ({orders.length})
                </button>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
                  <p className="mt-4 text-purple-200">Loading orders...</p>
                </div>
              ) : Object.keys(ordersByTable).length === 0 ? (
                <div className="text-center py-12 bg-[#24243e] rounded-lg shadow-md">
                  <p className="text-xl text-purple-200">
                    {orderFilter === 'unassigned' && '✅ No unassigned orders'}
                    {orderFilter === 'mine' && '📭 No orders assigned to you'}
                    {orderFilter === 'all' && '🎉 No ready orders to serve'}
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  {Object.entries(ordersByTable).map(([tableNumber, tableOrders]) => (
                    <div key={tableNumber} className="bg-[#24243e] rounded-lg shadow-lg p-6 border-2 border-green-500">
                      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#302b63]">
                        <div>
                          <h2 className="text-3xl font-bold text-white">🪑 Table {tableNumber}</h2>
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
                                <p className="font-semibold text-white text-lg">{order.customerName}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <p className="text-xs text-purple-200">{formatTime(order.createdAt)}</p>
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
                                  <p className="text-xs text-blue-300 mt-1">👤 {order.assignedWaiterName}</p>
                                )}
                              </div>
                            </div>

                            <div className="mb-3">
                              <h4 className="text-sm font-semibold text-purple-200 mb-2">Items:</h4>
                              <ul className="space-y-1">
                                {order.orderItems.map((item) => (
                                  <li key={item.id} className="text-sm text-white flex justify-between">
                                    <span>{item.quantity}x {item.menuItem.name}</span>
                                    <span className="text-purple-300">₹{(item.price * item.quantity).toFixed(2)}</span>
                                  </li>
                                ))}
                              </ul>
                              <p className="text-sm font-bold text-right mt-2 text-purple-300">
                                Total: ₹{order.total.toFixed(2)}
                              </p>
                            </div>

                            {order.notes && (
                              <div className="bg-yellow-50 border border-yellow-200 rounded p-2 mb-3">
                                <p className="text-xs font-semibold text-yellow-900">Special Instructions:</p>
                                <p className="text-xs text-yellow-800">{order.notes}</p>
                              </div>
                            )}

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
            </>
          )}

          {/* BILLING TAB */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              {activeSessions.length === 0 ? (
                <div className="bg-[#24243e] rounded-lg shadow-md p-8 text-center text-purple-200">
                  <p className="text-lg">🎉 No pending bills! All caught up.</p>
                </div>
              ) : (
                activeSessions.map((session) => (
                  <div
                    key={session.sessionId}
                    className="bg-[#24243e] rounded-lg shadow-md p-6 border-l-4 border-orange-500"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">{session.customerName}</h3>
                        <p className="text-purple-200">🪑 Table: {session.tableNumber}</p>
                        <p className="text-purple-200">📞 Phone: {session.customerPhone || 'N/A'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-purple-200">Total Bill</p>
                        <p className="text-3xl font-bold text-purple-300">₹{session.totalAmount.toFixed(2)}</p>
                        <span className="inline-block mt-2 px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
                          ⏳ AWAITING PAYMENT
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-[#302b63] pt-4 mb-4">
                      <h4 className="font-semibold mb-2 text-white">Orders ({session.orders.length})</h4>
                      {session.orders.map((order, idx) => (
                        <div key={order.id} className="mb-3 pl-4 border-l-2 border-orange-200">
                          <p className="text-sm text-purple-200">
                            Order #{idx + 1} - {new Date(order.createdAt).toLocaleString()}
                          </p>
                          <ul className="mt-1">
                            {order.orderItems.map(item => (
                              <li key={item.id} className="text-sm text-white">
                                {item.quantity}x {item.menuItem.name} - ₹{(item.price * item.quantity).toFixed(2)}
                              </li>
                            ))}
                          </ul>
                          <p className="text-sm font-semibold mt-1 text-purple-300">
                            Subtotal: ₹{order.total.toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => handlePrintBill(session)}
                        className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        🖨️ Print Bill
                      </button>
                      <button
                        onClick={() => handleMarkAsPaid(session)}
                        className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                      >
                        ✅ Mark as PAID
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ARCHIVE TAB */}
          {activeTab === 'archive' && (
            <div className="space-y-6">
              {archivedSessions.length === 0 ? (
                <div className="bg-[#24243e] rounded-lg shadow-md p-8 text-center text-purple-200">
                  <p className="text-lg">📁 No archived bills yet.</p>
                </div>
              ) : (
                archivedSessions.map((session) => (
                  <div
                    key={session.sessionId}
                    className="bg-[#24243e] rounded-lg shadow-md p-6 border-l-4 border-gray-400 opacity-75"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">{session.customerName}</h3>
                        <p className="text-purple-200">🪑 Table: {session.tableNumber}</p>
                        <p className="text-purple-200">📞 Phone: {session.customerPhone || 'N/A'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-purple-200">Total Paid</p>
                        <p className="text-3xl font-bold text-purple-200">₹{session.totalAmount.toFixed(2)}</p>
                        <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                          ✓ PAID
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-[#302b63] pt-4 mb-4">
                      <h4 className="font-semibold mb-2 text-white">Orders ({session.orders.length})</h4>
                      {session.orders.map((order, idx) => (
                        <div key={order.id} className="mb-3 pl-4 border-l-2 border-[#302b63]">
                          <p className="text-sm text-purple-200">
                            Order #{idx + 1} - {new Date(order.createdAt).toLocaleString()}
                          </p>
                          <ul className="mt-1">
                            {order.orderItems.map(item => (
                              <li key={item.id} className="text-sm text-purple-200">
                                {item.quantity}x {item.menuItem.name} - ₹{(item.price * item.quantity).toFixed(2)}
                              </li>
                            ))}
                          </ul>
                          <p className="text-sm font-semibold mt-1 text-purple-200">
                            Subtotal: ₹{order.total.toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => handlePrintBill(session)}
                      className="w-full bg-gray-400 text-white py-2 rounded-lg font-semibold hover:bg-gray-500 transition-colors"
                    >
                      🖨️ Reprint Bill
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
