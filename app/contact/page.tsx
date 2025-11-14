'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

export default function Contact() {
  const [activeTab, setActiveTab] = useState<'contact' | 'reservation'>('contact');
  const [reservationData, setReservationData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    date: '',
    timeSlot: '',
    partySize: 2,
    notes: '',
  });

  const timeSlots = [
    '11:00-12:00', '12:00-13:00', '13:00-14:00', '14:00-15:00',
    '15:00-16:00', '16:00-17:00', '17:00-18:00', '18:00-19:00',
    '19:00-20:00', '20:00-21:00', '21:00-22:00', '22:00-23:00'
  ];

  const handleReservationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/reservations/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reservationData),
      });

      if (!response.ok) throw new Error('Failed');

      toast.success('Reservation request submitted! We\'ll contact you shortly.');
      setReservationData({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        date: '',
        timeSlot: '',
        partySize: 2,
        notes: '',
      });
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to submit reservation');
    }
  };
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
              <Link href="/contact" className="text-purple-300 font-semibold">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Contact Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4">
            Get in Touch
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-purple-200">
            We'd love to hear from you. Reach out or book a table!
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => setActiveTab('contact')}
            className={`px-8 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'contact'
                ? 'bg-[#302b63] text-white'
                : 'bg-[#24243e] text-purple-200 hover:bg-[#302b63]'
            }`}
          >
            ✉️ Contact Us
          </button>
          <button
            onClick={() => setActiveTab('reservation')}
            className={`px-8 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'reservation'
                ? 'bg-[#302b63] text-white'
                : 'bg-[#24243e] text-purple-200 hover:bg-[#302b63]'
            }`}
          >
            📅 Book a Table
          </button>
        </div>

        {activeTab === 'contact' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-12">
          {/* Contact Information */}
          <div className="space-y-8">
            <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
              <h2 className="text-2xl font-bold text-white mb-6">
                Contact Information
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="text-2xl">📍</div>
                  <div>
                    <h3 className="font-semibold text-white">Address</h3>
                    <p className="text-purple-200">
                      123 Food Street, Culinary District<br />
                      City, State 12345
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="text-2xl">📞</div>
                  <div>
                    <h3 className="font-semibold text-white">Phone</h3>
                    <p className="text-purple-200">+1 (555) 123-4567</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="text-2xl">✉️</div>
                  <div>
                    <h3 className="font-semibold text-white">Email</h3>
                    <p className="text-purple-200">info@deliciousbites.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="text-2xl">🕐</div>
                  <div>
                    <h3 className="font-semibold text-white">Hours</h3>
                    <p className="text-purple-200">
                      Monday - Friday: 11:00 AM - 10:00 PM<br />
                      Saturday - Sunday: 10:00 AM - 11:00 PM
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
              <h2 className="text-2xl font-bold text-white mb-4">
                Follow Us
              </h2>
              <div className="flex gap-4">
                <a
                  href="#"
                  className="text-3xl hover:text-purple-300 transition-colors"
                >
                  📘
                </a>
                <a
                  href="#"
                  className="text-3xl hover:text-purple-300 transition-colors"
                >
                  📷
                </a>
                <a
                  href="#"
                  className="text-3xl hover:text-purple-300 transition-colors"
                >
                  🐦
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-[#24243e] rounded-lg shadow-lg p-8 border border-[#302b63]">
            <h2 className="text-2xl font-bold text-white mb-6">
              Send us a Message
            </h2>
            <form className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-white mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  id="phone"
                  className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-white mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  rows={5}
                  className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  placeholder="Tell us how we can help..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#302b63] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
        )}

        {activeTab === 'reservation' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-[#24243e] rounded-lg shadow-lg p-8 border border-[#302b63]">
              <h2 className="text-2xl font-bold text-white mb-6">🍽️ Reserve a Table</h2>
              <form onSubmit={handleReservationSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Name *</label>
                    <input
                      type="text"
                      value={reservationData.customerName}
                      onChange={(e) => setReservationData({ ...reservationData, customerName: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Phone *</label>
                    <input
                      type="tel"
                      value={reservationData.customerPhone}
                      onChange={(e) => setReservationData({ ...reservationData, customerPhone: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg text-white"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Email</label>
                  <input
                    type="email"
                    value={reservationData.customerEmail}
                    onChange={(e) => setReservationData({ ...reservationData, customerEmail: e.target.value })}
                    className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg text-white"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Date *</label>
                    <input
                      type="date"
                      value={reservationData.date}
                      onChange={(e) => setReservationData({ ...reservationData, date: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Time *</label>
                    <select
                      value={reservationData.timeSlot}
                      onChange={(e) => setReservationData({ ...reservationData, timeSlot: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg text-white"
                      required
                    >
                      <option value="">Select time</option>
                      {timeSlots.map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Party Size *</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={reservationData.partySize}
                    onChange={(e) => setReservationData({ ...reservationData, partySize: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Special Requests</label>
                  <textarea
                    value={reservationData.notes}
                    onChange={(e) => setReservationData({ ...reservationData, notes: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg text-white"
                    placeholder="Any dietary restrictions or special occasions?"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#302b63] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors text-lg"
                >
                  🎉 Request Reservation
                </button>
                <p className="text-sm text-purple-200 text-center">
                  We'll confirm your reservation within 24 hours
                </p>
              </form>
            </div>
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
