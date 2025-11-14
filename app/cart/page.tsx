'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/store';
import toast, { Toaster } from 'react-hot-toast';

export default function Cart() {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, getTotal } = useCartStore();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing session from localStorage
  useEffect(() => {
    const session = localStorage.getItem('dining_session');
    if (session) {
      const data = JSON.parse(session);
      setCustomerName(data.customerName || '');
      setCustomerPhone(data.customerPhone || '');
      setTableNumber(data.tableNumber || '');
    }
  }, []);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    if (!customerName || !tableNumber || !customerPhone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      // Get or create session
      const existingSession = localStorage.getItem('dining_session');
      let sessionId = null;
      
      if (existingSession) {
        const sessionData = JSON.parse(existingSession);
        // Only reuse session if same table, name, phone AND session is still active (not billed)
        if (sessionData.tableNumber === tableNumber && 
            sessionData.customerName === customerName &&
            sessionData.customerPhone === customerPhone &&
            sessionData.sessionId) {
          // Check if this session is still active (not yet billed)
          try {
            const checkResponse = await fetch(`/api/orders/check-session?sessionId=${sessionData.sessionId}`);
            const checkData = await checkResponse.json();
            
            // Only reuse if session has unbilled orders
            if (checkData.isActive) {
              sessionId = sessionData.sessionId;
            } else {
              // Session was paid, clear it and start fresh
              localStorage.removeItem('dining_session');
            }
          } catch (err) {
            console.error('Error checking session:', err);
            // On error, start fresh session
            localStorage.removeItem('dining_session');
          }
        }
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          tableNumber,
          sessionId,
          notes,
          items: items.map((item) => ({
            menuItemId: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
          total: getTotal(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to place order');
      }

      const data = await response.json();
      
      // Store session for future orders
      localStorage.setItem('dining_session', JSON.stringify({
        sessionId: data.sessionId,
        customerName,
        customerPhone,
        tableNumber,
      }));

      toast.success('Order placed successfully!');
      clearCart();
      router.push(`/receipt/${data.orderId}`);
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen min-h-screen">
      <Toaster position="top-right" />
      
      {/* Navigation */}
      <nav className="bg-[#0f0c29] shadow-lg border-b border-[#302b63]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/" className="text-xl sm:text-2xl font-bold text-white">
              Rasoda 91
            </Link>
            <div className="flex gap-2 sm:gap-4 md:gap-6 text-sm sm:text-base">
              <Link href="/" className="text-white hover:text-purple-300 hidden md:inline">
                Home
              </Link>
              <Link href="/about" className="text-white hover:text-purple-300 hidden md:inline">
                About
              </Link>
              <Link href="/menu" className="text-white hover:text-purple-300">
                Menu
              </Link>
              <Link href="/contact" className="text-white hover:text-purple-300 hidden sm:inline">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Cart Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-6 sm:mb-8">Your Cart</h1>

        {items.length === 0 ? (
          <div className="text-center py-8 sm:py-12 bg-[#24243e] rounded-lg shadow-md">
            <p className="text-lg sm:text-xl text-purple-200 mb-4">Your cart is empty</p>
            <Link
              href="/menu"
              className="inline-block bg-[#302b63] text-white px-6 sm:px-8 py-2.5 sm:py-3 text-sm sm:text-base rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-3 sm:space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#24243e] rounded-lg shadow-md p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-r from-[#302b63] to-[#24243e] rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl flex-shrink-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      '🍽️'
                    )}
                  </div>
                  <div className="flex-grow w-full sm:w-auto">
                    <h3 className="text-base sm:text-lg font-semibold text-white">{item.name}</h3>
                    <p className="text-purple-300 font-bold text-sm sm:text-base">₹{item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center justify-between w-full sm:w-auto gap-3">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 bg-[#302b63] rounded-full hover:bg-[#0f0c29] transition-colors text-white"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-semibold text-white">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 bg-[#302b63] rounded-full hover:bg-[#0f0c29] transition-colors text-white"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 hover:text-red-700 font-semibold text-sm sm:text-base"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary & Checkout */}
            <div className="lg:col-span-1">
              <div className="bg-[#24243e] rounded-lg shadow-md p-4 sm:p-6 lg:sticky lg:top-4">
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6">
                  Order Details
                </h2>
                
                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Your name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Customer Phone *
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="1234567890"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Table Number
                    </label>
                    <div className="w-full px-4 py-2 bg-[#302b63] text-white border border-[#302b63] rounded-lg font-semibold text-lg">
                      {tableNumber ? `Table ${tableNumber}` : 'No table assigned'}
                    </div>
                    {!tableNumber && (
                      <p className="text-xs text-red-400 mt-1">Please scan a table QR code to continue</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Special Instructions
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Any special requests?"
                    />
                  </div>

                  <div className="border-t border-[#302b63] pt-4 mt-4">
                    <div className="flex justify-between text-base sm:text-lg mb-2">
                      <span className="text-purple-200">Subtotal</span>
                      <span className="font-semibold text-white">₹{getTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xl sm:text-2xl font-bold text-white">
                      <span>Total</span>
                      <span className="text-purple-300">₹{getTotal().toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#302b63] text-white py-3 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Placing Order...' : 'Place Order'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2025 Rasoda 91. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
