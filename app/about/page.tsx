import Link from 'next/link';

export default function About() {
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
              <Link href="/" className="text-white hover:text-purple-300 hidden md:inline">
                Home
              </Link>
              <Link href="/about" className="text-purple-300 font-semibold">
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

      {/* About Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4">
            About Rasoda 91
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-purple-200">
            Crafting memorable dining experiences since 2020
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-12 items-center mb-10 sm:mb-16">
          <div>
            <div className="aspect-video bg-gradient-to-r from-[#302b63] to-[#24243e] rounded-lg flex items-center justify-center text-white text-5xl sm:text-6xl border border-[#302b63]">
              🍽️
            </div>
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 sm:mb-4">Our Story</h2>
            <p className="text-sm sm:text-base text-purple-200 mb-3 sm:mb-4">
              Founded in 2020, Rasoda 91 started with a simple mission: to bring
              people together through exceptional food and warm hospitality.
            </p>
            <p className="text-purple-200 mb-4">
              Our passionate team of chefs carefully selects the finest ingredients,
              combining traditional techniques with modern innovation to create
              unforgettable dishes.
            </p>
            <p className="text-purple-200">
              We believe that great food should be accessible to everyone, which is why
              we've created a seamless ordering experience that brings restaurant-quality
              meals right to your table.
            </p>
          </div>
        </div>

        <div className="bg-[#24243e] rounded-lg shadow-lg p-8 mb-16 border border-[#302b63]">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            Our Values
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-semibold text-purple-300 mb-2">Quality</h3>
              <p className="text-purple-200">
                We never compromise on the quality of our ingredients or preparation.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-purple-300 mb-2">
                Sustainability
              </h3>
              <p className="text-purple-200">
                We source locally and minimize waste to protect our planet.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-purple-300 mb-2">Community</h3>
              <p className="text-purple-200">
                We're committed to serving and giving back to our local community.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Experience Our Food?
          </h2>
          <Link
            href="/menu"
            className="inline-block bg-[#302b63] text-white px-8 py-3 rounded-full font-semibold hover:bg-[#0f0c29] transition-colors"
          >
            Explore Our Menu
          </Link>
        </div>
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
