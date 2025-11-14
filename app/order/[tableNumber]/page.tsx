'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  available: boolean;
  imageUrl: string | null;
}

interface CartItem extends MenuItem {
  quantity: number;
}

export default function QROrderPage({ params }: { params: Promise<{ tableNumber: string }> }) {
  const unwrappedParams = use(params);
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { tableNumber } = unwrappedParams;

  useEffect(() => {
    // Load session data if exists
    const sessionData = localStorage.getItem('dining_session');
    if (sessionData) {
      const data = JSON.parse(sessionData);
      setCustomerName(data.customerName || '');
      setCustomerPhone(data.customerPhone || '');
    }

    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const response = await fetch('/api/menu');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();
      console.log('Raw response:', text);
      
      if (!text) {
        console.warn('Empty response from menu API');
        setMenuItems([]);
        setLoading(false);
        toast.error('No menu items available');
        return;
      }
      
      const data = JSON.parse(text);
      console.log('Parsed menu data:', data);
      
      if (Array.isArray(data)) {
        // API already filters for available items
        setMenuItems(data);
        console.log('Loaded', data.length, 'menu items');
      } else {
        console.error('Menu data is not an array:', data);
        setMenuItems([]);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching menu:', error);
      toast.error('Failed to load menu');
      setLoading(false);
    }
  };

  const categories = ['All', ...Array.from(new Set(menuItems.map((item) => item.category)))];

  const filteredItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter((item) => item.category === selectedCategory);

  const addToCart = (item: MenuItem) => {
    const existingItem = cart.find((cartItem) => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map((cartItem) =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
    toast.success(`Added ${item.name} to cart`);
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity === 0) {
      setCart(cart.filter((item) => item.id !== itemId));
    } else {
      setCart(cart.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      ));
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const handleSubmitOrder = async () => {
    if (!customerName || !customerPhone) {
      toast.error('Please enter your name and phone number');
      return;
    }

    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setSubmitting(true);

    try {
      const sessionId = localStorage.getItem('session_id') || `${tableNumber}-${customerPhone}-${Date.now()}`;
      
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          tableNumber,
          sessionId,
          notes,
          items: cart.map((item) => ({
            menuItemId: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
          total: getCartTotal(),
        }),
      });

      if (!response.ok) throw new Error('Failed to place order');

      const data = await response.json();

      // Save session data
      localStorage.setItem('dining_session', JSON.stringify({
        sessionId: data.sessionId,
        customerName,
        customerPhone,
        tableNumber,
      }));
      localStorage.setItem('session_id', data.sessionId);

      toast.success('Order placed successfully! 🎉');
      setCart([]);
      setNotes('');
      setShowCheckout(false);
      
      // Show success message
      setTimeout(() => {
        toast('Your order has been sent to the kitchen!', { icon: '👨‍🍳', duration: 4000 });
      }, 1000);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-white border-r-transparent"></div>
          <p className="mt-4 text-white">Loading menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]">
      <Toaster position="top-center" />

      {/* Header */}
      <div className="bg-[#0f0c29] text-white py-4 px-4 sticky top-0 z-50 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Rasoda 91</h1>
            <p className="text-sm text-purple-300">Table {tableNumber}</p>
          </div>
          <button
            onClick={() => setShowCheckout(true)}
            className="relative bg-orange-500 text-white px-4 py-2 rounded-lg font-semibold"
          >
            🛒 Cart
            {cart.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="px-4 py-3 bg-[#24243e] overflow-x-auto">
        <div className="flex gap-2 min-w-max">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
                selectedCategory === category
                  ? 'bg-orange-500 text-white'
                  : 'bg-[#302b63] text-purple-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items */}
      <div className="p-4 pb-20">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 text-purple-200">
            <p>No items available in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-[#24243e] rounded-lg p-4 shadow-lg border border-[#302b63]"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">{item.name}</h3>
                    {item.description && (
                      <p className="text-sm text-purple-200 mt-1 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                  <span className="text-xl font-bold text-orange-400 ml-3">₹{item.price}</span>
                </div>
                <button
                  onClick={() => addToCart(item)}
                  className="w-full bg-orange-500 text-white py-2 rounded-lg font-semibold mt-2 active:scale-95 transition-transform"
                >
                  + Add to Cart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Your Order</h2>
              <button
                onClick={() => setShowCheckout(false)}
                className="text-gray-500 text-2xl"
              >
                ✕
              </button>
            </div>

            {/* Customer Info */}
            <div className="mb-4 space-y-3">
              <input
                type="text"
                placeholder="Your Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              />
              <textarea
                placeholder="Special instructions (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                rows={2}
              />
            </div>

            {/* Cart Items */}
            <div className="space-y-3 mb-4">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600">₹{item.price} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 bg-gray-200 rounded-full"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 bg-gray-200 rounded-full"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="border-t pt-4 mb-4">
              <div className="flex justify-between text-2xl font-bold">
                <span>Total:</span>
                <span className="text-orange-500">₹{getCartTotal().toFixed(2)}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmitOrder}
              disabled={submitting || cart.length === 0}
              className="w-full bg-orange-500 text-white py-4 rounded-lg font-bold text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {submitting ? 'Placing Order...' : 'Place Order 🍽️'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
