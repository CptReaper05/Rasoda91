'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  date: string;
  timeSlot: string;
  partySize: number;
  tableNumber: string | null;
  status: string;
  notes: string | null;
}

export default function ReservationsPage() {
  const router = useRouter();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    date: '',
    timeSlot: '',
    partySize: 2,
    tableNumber: '',
    notes: '',
  });

  const timeSlots = [
    '11:00-12:00', '12:00-13:00', '13:00-14:00', '14:00-15:00',
    '15:00-16:00', '16:00-17:00', '17:00-18:00', '18:00-19:00',
    '19:00-20:00', '20:00-21:00', '21:00-22:00', '22:00-23:00'
  ];

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (!data.user || !['LEAD_MANAGER', 'MANAGER'].includes(data.user.role)) {
        toast.error('Access denied.');
        setTimeout(() => router.push('/login'), 1500);
        return;
      }

      fetchReservations();
    } catch (error) {
      console.error('Auth error:', error);
      router.push('/login');
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await fetch('/api/reservations');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setReservations(data);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load reservations');
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to create');

      toast.success('Reservation created!');
      setShowForm(false);
      setFormData({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        date: '',
        timeSlot: '',
        partySize: 2,
        tableNumber: '',
        notes: '',
      });
      fetchReservations();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to create reservation');
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error('Failed to update');

      toast.success('Status updated!');
      fetchReservations();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block h-16 w-16 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-[#302b63] text-white py-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">📅 Reservations</h1>
              <p className="text-orange-100 mt-1">Manage table bookings</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowForm(true)}
                className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                + New Reservation
              </button>
              <Link
                href="/admin"
                className="bg-[#24243e] text-purple-300 px-6 py-2 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
              >
                ← Back
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Reservations List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {reservations.length === 0 ? (
          <div className="text-center py-12 bg-[#24243e] rounded-lg">
            <p className="text-purple-200 text-xl">No reservations yet</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {reservations.map((reservation) => (
              <div key={reservation.id} className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">{reservation.customerName}</h3>
                    <p className="text-purple-200 mt-1">{reservation.customerPhone}</p>
                    {reservation.customerEmail && (
                      <p className="text-purple-200">{reservation.customerEmail}</p>
                    )}
                    <div className="flex gap-4 mt-3 text-sm">
                      <span className="text-purple-200">📅 {new Date(reservation.date).toLocaleDateString()}</span>
                      <span className="text-purple-200">🕐 {reservation.timeSlot}</span>
                      <span className="text-purple-200">👥 {reservation.partySize} people</span>
                      {reservation.tableNumber && (
                        <span className="text-purple-200">🪑 Table {reservation.tableNumber}</span>
                      )}
                    </div>
                    {reservation.notes && (
                      <p className="text-purple-300 text-sm mt-2">📝 {reservation.notes}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <select
                      value={reservation.status}
                      onChange={(e) => updateStatus(reservation.id, e.target.value)}
                      className="bg-[#302b63] text-white px-4 py-2 rounded-lg border border-[#302b63]"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="SEATED">Seated</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                      <option value="NO_SHOW">No Show</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Reservation Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#24243e] rounded-lg shadow-xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-white mb-6">New Reservation</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">Customer Name *</label>
                <input
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg bg-[#302b63] text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">Phone *</label>
                <input
                  type="tel"
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg bg-[#302b63] text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">Email</label>
                <input
                  type="email"
                  value={formData.customerEmail}
                  onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg bg-[#302b63] text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">Date *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg bg-[#302b63] text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">Time Slot *</label>
                <select
                  value={formData.timeSlot}
                  onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg bg-[#302b63] text-white"
                  required
                >
                  <option value="">Select time</option>
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">Party Size *</label>
                <input
                  type="number"
                  min="1"
                  value={formData.partySize}
                  onChange={(e) => setFormData({ ...formData, partySize: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg bg-[#302b63] text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">Table Number</label>
                <input
                  type="text"
                  value={formData.tableNumber}
                  onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg bg-[#302b63] text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg bg-[#302b63] text-white"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
