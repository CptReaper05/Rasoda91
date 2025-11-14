'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';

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
  orderItems: OrderItem[];
}

export default function Receipt({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${resolvedParams.id}`)
      .then((res) => res.json())
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error:', error);
        setLoading(false);
      });
  }, [resolvedParams.id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-purple-500 border-r-transparent"></div>
          <p className="mt-4 text-white">Loading receipt...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-white mb-4">Order not found</p>
          <Link
            href="/menu"
            className="inline-block bg-[#302b63] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
          >
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-4 sm:py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-[#24243e] rounded-lg shadow-lg p-4 sm:p-6 md:p-8 border border-[#302b63] print:bg-white print:border-0">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8 border-b border-[#302b63] pb-4 sm:pb-6 print:border-gray-300">
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 print:text-gray-900">
              Rasoda 91
            </h1>
            <p className="text-sm sm:text-base text-purple-200 print:text-gray-600">Order Receipt</p>
          </div>

          {/* Order Info */}
          <div className="mb-6 sm:mb-8 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <p className="text-sm text-purple-200 print:text-gray-600">Order ID</p>
              <p className="font-semibold text-white print:text-gray-900">{order.id}</p>
            </div>
            <div>
              <p className="text-sm text-purple-200 print:text-gray-600">Date</p>
              <p className="font-semibold text-white print:text-gray-900">
                {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-purple-200 print:text-gray-600">Customer Name</p>
              <p className="font-semibold text-white print:text-gray-900">{order.customerName}</p>
            </div>
            <div>
              <p className="text-sm text-purple-200 print:text-gray-600">Table Number</p>
              <p className="font-semibold text-white print:text-gray-900">{order.tableNumber}</p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-purple-200 print:text-gray-600">Status</p>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                order.status === 'PREPARING' ? 'bg-blue-100 text-blue-800' :
                order.status === 'READY' ? 'bg-green-100 text-green-800' :
                order.status === 'COMPLETED' ? 'bg-gray-100 text-gray-800' :
                'bg-red-100 text-red-800'
              }`}>
                {order.status}
              </span>
            </div>
            {order.notes && (
              <div className="col-span-2">
                <p className="text-sm text-purple-200 print:text-gray-600">Special Instructions</p>
                <p className="font-semibold text-white print:text-gray-900">{order.notes}</p>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 text-white print:text-gray-900">Order Items</h2>
            <div className="overflow-x-auto">
            <table className="w-full text-sm sm:text-base">
              <thead className="border-b border-[#302b63] print:border-gray-300">
                <tr>
                  <th className="text-left py-2 text-white print:text-gray-900">Item</th>
                  <th className="text-center py-2 text-white print:text-gray-900">Qty</th>
                  <th className="text-right py-2 text-white print:text-gray-900">Price</th>
                  <th className="text-right py-2 text-white print:text-gray-900">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.orderItems.map((item) => (
                  <tr key={item.id} className="border-b border-[#302b63] print:border-gray-200">
                    <td className="py-3 text-purple-200 print:text-gray-900">{item.menuItem.name}</td>
                    <td className="text-center text-purple-200 print:text-gray-900">{item.quantity}</td>
                    <td className="text-right text-purple-200 print:text-gray-900">₹{item.price.toFixed(2)}</td>
                    <td className="text-right font-semibold text-white print:text-gray-900">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>

          {/* Total */}
          <div className="border-t border-[#302b63] print:border-gray-300 pt-4 mb-6 sm:mb-8">
            <div className="flex justify-between text-xl sm:text-2xl font-bold">
              <span className="text-white print:text-gray-900">Total</span>
              <span className="text-purple-300 print:text-gray-900">₹{order.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Footer Message */}
          <div className="text-center text-purple-200 print:text-gray-600 mb-6">
            <p className="mb-2">Thank you for your order!</p>
            <p className="text-sm">Your food will be prepared shortly.</p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 print:hidden">
            <button
              onClick={handlePrint}
              className="flex-1 bg-[#0f0c29] text-white py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-semibold hover:bg-[#302b63] transition-colors"
            >
              Print Receipt
            </button>
            <Link
              href="/menu"
              className="flex-1 bg-[#302b63] text-white py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-semibold hover:bg-[#0f0c29] transition-colors text-center"
            >
              Back to Menu
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
