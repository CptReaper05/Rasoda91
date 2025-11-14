'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
  total: number;
  createdAt: string;
  orderItems: OrderItem[];
}

interface Session {
  sessionId: string;
  customerName: string;
  customerPhone: string | null;
  tableNumber: string;
  orders: Order[];
  totalAmount: number;
  isBilled: boolean;
  lastUpdated: string;
}

export default function WaiterBilling() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [archivedSessions, setArchivedSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  // Check authorization and load bills
  useEffect(() => {
    const checkAuthAndLoadBills = async () => {
      try {
        const response = await fetch('/api/auth/me');
        const data = await response.json();

        if (!data.user || !['WAITER', 'LEAD_MANAGER'].includes(data.user.role)) {
          toast.error('Access denied. Billing access is restricted to waiters.');
          router.push('/login');
          return;
        }

        setAuthorized(true);
        await loadBills();
      } catch (error) {
        console.error('Auth check failed:', error);
        router.push('/login');
      }
    };

    checkAuthAndLoadBills();
  }, [router]);

  const loadBills = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/waiter/bill');
      
      if (!response.ok) {
        throw new Error('Failed to fetch billing information');
      }

      const data = await response.json();
      setActiveSessions(data.active || []);
      setArchivedSessions(data.archived || []);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to fetch billing information');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsPaid = async (session: Session) => {
    if (!confirm(`Mark as PAID for ${session.customerName}?\nTotal: $${session.totalAmount.toFixed(2)}`)) {
      return;
    }

    try {
      const orderIds = session.orders.map(o => o.id);
      
      const response = await fetch('/api/waiter/bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderIds }),
      });

      if (!response.ok) {
        throw new Error('Failed to mark as paid');
      }

      toast.success('Marked as paid! Moved to archives.');
      
      // Clear session from localStorage if it matches
      const storedSession = localStorage.getItem('dining_session');
      if (storedSession) {
        const data = JSON.parse(storedSession);
        if (data.sessionId === session.sessionId) {
          localStorage.removeItem('dining_session');
        }
      }

      // Reload bills
      await loadBills();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to mark as paid');
    }
  };

  const handlePrintBill = (session: Session) => {
    setSelectedSession(session);
    // Wait for state to update then print
    setTimeout(() => {
      window.print();
    }, 100);
  };

  if (!authorized) {
    return (
      <div className="min-h-screen  flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
          <p className="mt-4 text-purple-200">Checking authorization...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
      <Toaster position="top-right" />

      {/* Print-only bill */}
      {selectedSession && (
        <div className="hidden print:block p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold">Rasoda 91</h1>
            <p className="text-purple-200">Final Bill</p>
          </div>
          
          <div className="mb-6">
            <p><strong>Customer:</strong> {selectedSession.customerName}</p>
            <p><strong>Phone:</strong> {selectedSession.customerPhone || 'N/A'}</p>
            <p><strong>Table:</strong> {selectedSession.tableNumber}</p>
            <p><strong>Date:</strong> {new Date().toLocaleString()}</p>
          </div>

          <table className="w-full mb-6">
            <thead className="border-b-2">
              <tr>
                <th className="text-left py-2">Item</th>
                <th className="text-center py-2">Qty</th>
                <th className="text-right py-2">Price</th>
              </tr>
            </thead>
            <tbody>
              {selectedSession.orders.map(order => 
                order.orderItems.map(item => (
                  <tr key={item.id} className="border-b">
                    <td className="py-2">{item.menuItem.name}</td>
                    <td className="text-center">{item.quantity}</td>
                    <td className="text-right">${(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="text-right text-2xl font-bold">
            Total: ${selectedSession.totalAmount.toFixed(2)}
          </div>

          <div className="text-center mt-8 text-sm text-purple-200">
            <p>Thank you for dining with us!</p>
          </div>
        </div>
      )}

      {/* Screen content */}
      <div className="print:hidden">
        {/* Header */}
        <div className="bg-[#302b63] text-white py-6 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold">Billing Dashboard</h1>
            <p className="text-orange-100 mt-1">All completed orders ready for billing</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Tab Toggle */}
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setShowArchived(false)}
              className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                !showArchived
                  ? 'bg-[#302b63] text-white'
                  : 'bg-[#302b63] text-white hover:bg-gray-300'
              }`}
            >
              Active Bills ({activeSessions.length})
            </button>
            <button
              onClick={() => setShowArchived(true)}
              className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                showArchived
                  ? 'bg-[#302b63] text-white'
                  : 'bg-[#302b63] text-white hover:bg-gray-300'
              }`}
            >
              Archives ({archivedSessions.length})
            </button>
            <button
              onClick={loadBills}
              disabled={loading}
              className="ml-auto bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Refreshing...' : '🔄 Refresh'}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
              <p className="mt-4 text-purple-200">Loading bills...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Active Sessions */}
              {!showArchived && activeSessions.length === 0 && (
                <div className="bg-[#24243e] rounded-lg shadow-md p-8 text-center text-purple-200">
                  <p className="text-lg">🎉 No pending bills! All caught up.</p>
                </div>
              )}

              {!showArchived && activeSessions.map((session) => (
                <div
                  key={session.sessionId}
                  className="bg-[#24243e] rounded-lg shadow-md p-6 border-l-4 border-orange-500 animate-pulse"
                  style={{ animationDuration: '2s' }}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold">{session.customerName}</h3>
                      <p className="text-purple-200">🪑 Table: {session.tableNumber}</p>
                      <p className="text-purple-200">📞 Phone: {session.customerPhone || 'N/A'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-purple-200">Total Bill</p>
                      <p className="text-3xl font-bold text-purple-300">
                        ${session.totalAmount.toFixed(2)}
                      </p>
                      <span className="inline-block mt-2 px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
                        ⏳ AWAITING PAYMENT
                      </span>
                    </div>
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <h4 className="font-semibold mb-2">Orders ({session.orders.length})</h4>
                    {session.orders.map((order, idx) => (
                      <div key={order.id} className="mb-3 pl-4 border-l-2 border-orange-200">
                        <p className="text-sm text-purple-200">
                          Order #{idx + 1} - {new Date(order.createdAt).toLocaleString()}
                        </p>
                        <ul className="mt-1">
                          {order.orderItems.map(item => (
                            <li key={item.id} className="text-sm">
                              {item.quantity}x {item.menuItem.name} - ${(item.price * item.quantity).toFixed(2)}
                            </li>
                          ))}
                        </ul>
                        <p className="text-sm font-semibold mt-1">
                          Subtotal: ${order.total.toFixed(2)}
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
              ))}

              {/* Archived Sessions */}
              {showArchived && archivedSessions.length === 0 && (
                <div className="bg-[#24243e] rounded-lg shadow-md p-8 text-center text-purple-200">
                  <p className="text-lg">📁 No archived bills yet.</p>
                </div>
              )}

              {showArchived && archivedSessions.map((session) => (
                <div
                  key={session.sessionId}
                  className=" rounded-lg shadow-md p-6 border-l-4 border-gray-400 opacity-75"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white">{session.customerName}</h3>
                      <p className="text-purple-200">🪑 Table: {session.tableNumber}</p>
                      <p className="text-purple-200">📞 Phone: {session.customerPhone || 'N/A'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-purple-200">Total Paid</p>
                      <p className="text-3xl font-bold text-purple-200">
                        ${session.totalAmount.toFixed(2)}
                      </p>
                      <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                        ✓ PAID
                      </span>
                    </div>
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <h4 className="font-semibold mb-2 text-white">Orders ({session.orders.length})</h4>
                    {session.orders.map((order, idx) => (
                      <div key={order.id} className="mb-3 pl-4 border-l-2 border-[#302b63]">
                        <p className="text-sm text-purple-200">
                          Order #{idx + 1} - {new Date(order.createdAt).toLocaleString()}
                        </p>
                        <ul className="mt-1">
                          {order.orderItems.map(item => (
                            <li key={item.id} className="text-sm text-purple-200">
                              {item.quantity}x {item.menuItem.name} - ${(item.price * item.quantity).toFixed(2)}
                            </li>
                          ))}
                        </ul>
                        <p className="text-sm font-semibold mt-1 text-purple-200">
                          Subtotal: ${order.total.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => handlePrintBill(session)}
                    className="w-full bg-gray-400 text-white py-2 rounded-lg font-semibold hover:0 transition-colors"
                  >
                    🖨️ Reprint Bill
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
