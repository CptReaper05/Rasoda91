import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-[#0f0c29] shadow-lg border-b border-[#302b63]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/" className="text-xl sm:text-2xl font-bold text-white">
              Rasoda 91
            </Link>
            <div className="flex gap-2 sm:gap-4 md:gap-6 text-sm sm:text-base">
              <Link href="/" className="text-white hover:text-purple-300 hidden md:block">
                Home
              </Link>
              <Link href="/about" className="text-white hover:text-purple-300 hidden md:block">
                About
              </Link>
              <Link href="/menu" className="text-white hover:text-purple-300">
                Menu
              </Link>
              <Link href="/contact" className="text-white hover:text-purple-300 hidden sm:block">
                Contact
              </Link>
              <Link href="/login" className="text-white bg-[#302b63] hover:bg-[#24243e] px-2 sm:px-3 py-1 rounded transition-colors">
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div
          className="relative min-h-[400px] sm:h-[500px] md:h-[600px] bg-gradient-to-r from-[#302b63] to-[#24243e]"
          style={{ backgroundImage: "url('/bg.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center py-12 sm:py-0">
          <div className="text-white max-w-2xl">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6">
              Welcome to Rasoda 91
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-6 sm:mb-8">
              Experience the authentic Indian flavors crafted with modern taste in a warm, homely setting.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link
                href="/menu"
                className="bg-white text-[#0f0c29] px-6 sm:px-8 py-3 rounded-full font-semibold hover:bg-purple-100 transition-colors text-center"
              >
                View Menu
              </Link>
              <Link
                href="/contact"
                className="bg-transparent border-2 border-white text-white px-6 sm:px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-[#0f0c29] transition-colors text-center"
              >
                Book a Table
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12 sm:py-16 bg-[#24243e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-3 sm:mb-4">
              Why Choose Us
            </h2>
            <p className="text-purple-200 text-base sm:text-lg">
              Quality food, great service, unforgettable experience
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="text-center p-6 bg-[#302b63] rounded-lg">
              <div className="text-4xl mb-4">🍽️</div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2 text-white">Fresh Ingredients</h3>
              <p className="text-sm sm:text-base text-purple-200">
                We source the freshest local ingredients for every dish
              </p>
            </div>
            <div className="text-center p-6 bg-[#302b63] rounded-lg">
              <div className="text-4xl mb-4">👨‍🍳</div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2 text-white">Expert Chefs</h3>
              <p className="text-sm sm:text-base text-purple-200">
                Our experienced chefs craft each meal with passion
              </p>
            </div>
            <div className="text-center p-6 bg-[#302b63] rounded-lg sm:col-span-2 md:col-span-1">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2 text-white">Fast Service</h3>
              <p className="text-sm sm:text-base text-purple-200">
                Quick preparation without compromising quality
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-[#0f0c29] text-white py-6 sm:py-8 border-t border-[#302b63]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm sm:text-base">&copy; 2025 Rasoda 91. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
