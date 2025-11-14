'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useCartStore } from '@/lib/store';
import toast, { Toaster } from 'react-hot-toast';

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  category: string;
  available: boolean;
}

function MenuContent() {
  const searchParams = useSearchParams();
  const tableParam = searchParams.get('table');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const { items, addItem } = useCartStore();

  // Pre-fill table number from QR code
  useEffect(() => {
    if (tableParam) {
      const existingSession = localStorage.getItem('dining_session');
      const sessionData = existingSession ? JSON.parse(existingSession) : {};
      
      // Update session with table number
      localStorage.setItem('dining_session', JSON.stringify({
        ...sessionData,
        tableNumber: tableParam,
      }));
      
      toast.success(`Welcome to Table ${tableParam}! 🎉`, { duration: 3000 });
    }
  }, [tableParam]);

  useEffect(() => {
    fetch('/api/menu')
      .then((res) => res.json())
      .then((data) => {
        // Check if data is an array
        if (Array.isArray(data)) {
          setMenuItems(data);
        } else {
          console.error('API returned non-array data:', data);
          toast.error('Failed to load menu items');
          setMenuItems([]);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error:', error);
        toast.error('Failed to load menu items');
        setMenuItems([]);
        setLoading(false);
      });
  }, []);

  const categories = Array.isArray(menuItems) && menuItems.length > 0
    ? ['All', ...Array.from(new Set(menuItems.map((item) => item.category)))]
    : ['All'];
    
  const filteredItems =
    selectedCategory === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory);

  const handleAddToCart = (item: MenuItem) => {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl || undefined,
    });
    toast.success(`${item.name} added to cart!`);
  };

  const cartItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen">
      <Toaster position="top-right" />
      
      {/* Navigation */}
      <nav className="bg-[#0f0c29] shadow-lg border-b border-[#302b63]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/" className="text-xl sm:text-2xl font-bold text-white">
              Rasoda 91
            </Link>
            <div className="flex gap-2 sm:gap-4 md:gap-6 items-center text-sm sm:text-base">
              <Link href="/" className="text-white hover:text-purple-300 hidden md:inline">
                Home
              </Link>
              <Link href="/about" className="text-white hover:text-purple-300 hidden md:inline">
                About
              </Link>
              <Link href="/menu" className="text-purple-300 font-semibold">
                Menu
              </Link>
              <Link href="/contact" className="text-white hover:text-purple-300 hidden sm:inline">
                Contact
              </Link>
              <Link
                href="/cart"
                className="relative bg-[#302b63] text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-[#24243e] transition-colors text-sm sm:text-base"
              >
                Cart
                {cartItemsCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Menu Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4">
            Our Menu
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-purple-200">
            Choose from our delicious selection
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 sm:gap-3 md:gap-4 justify-center mb-8 sm:mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 sm:px-5 md:px-6 py-2 rounded-full text-sm sm:text-base font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-[#302b63] text-white'
                  : 'bg-[#24243e] text-white hover:bg-[#302b63]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Menu Items */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-purple-500 border-r-transparent"></div>
            <p className="mt-4 text-white">Loading menu...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-purple-200 text-lg">No items available in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-[#24243e] rounded-lg shadow-lg overflow-hidden hover:shadow-2xl transition-shadow border border-[#302b63]"
              >
                <div className="h-48 bg-gradient-to-r from-[#302b63] to-[#0f0c29] flex items-center justify-center text-white text-6xl">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    '🍽️'
                  )}
                </div>
                <div className="p-4 sm:p-5 md:p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg sm:text-xl font-semibold text-white">{item.name}</h3>
                    <span className="text-base sm:text-lg font-bold text-purple-300 ml-2">
                      ₹{item.price.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-purple-200 mb-3 sm:mb-4 line-clamp-2">
                    {item.description || 'Delicious dish prepared with care'}
                  </p>
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="w-full bg-[#302b63] text-white py-2 sm:py-2.5 rounded-lg text-sm sm:text-base font-semibold hover:bg-[#0f0c29] transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-[#0f0c29] text-white py-8 border-t border-[#302b63]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2025 Rasoda 91. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default function Menu() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-purple-500 border-r-transparent"></div>
          <p className="mt-4 text-white">Loading...</p>
        </div>
      </div>
    }>
      <MenuContent />
    </Suspense>
  );
}
