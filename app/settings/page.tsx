'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

interface Settings {
  id: string;
  taxPercentage: number;
  serviceCharge: number;
  restaurantName: string;
  currency: string;
  currencySymbol: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    id: '',
    taxPercentage: 10,
    serviceCharge: 5,
    restaurantName: 'Rasoda 91',
    currency: 'USD',
    currencySymbol: '$',
  });

  // Check authorization
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        const data = await response.json();

        if (!data.user || data.user.role !== 'LEAD_MANAGER') {
          toast.error('Access denied. Settings is restricted to Lead Manager.');
          router.push('/login');
          return;
        }

        setAuthorized(true);
        await loadSettings();
      } catch (error) {
        console.error('Auth check failed:', error);
        router.push('/login');
      }
    };

    checkAuth();
  }, [router]);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/settings');
      if (!response.ok) throw new Error('Failed to load settings');
      
      const data = await response.json();
      setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save settings');
      }

      const updated = await response.json();
      setSettings(updated);
      toast.success('Settings saved successfully!');
    } catch (error: any) {
      console.error('Error saving settings:', error);
      toast.error(error.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (!authorized || loading) {
    return (
      <div className="min-h-screen  flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
          <p className="mt-4 text-purple-200">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-[#302b63] text-white py-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Settings</h1>
              <p className="text-orange-100 mt-1">Configure tax and service charges</p>
            </div>
            <Link
              href="/manager"
              className="bg-[#24243e] text-purple-300 px-4 py-2 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Settings Form */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-[#24243e] rounded-lg shadow-md p-8">
          <form onSubmit={handleSave} className="space-y-6">
            {/* Tax Configuration */}
            <div>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                💰 Tax & Service Charges
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Tax Percentage (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={settings.taxPercentage}
                    onChange={(e) => setSettings({ ...settings, taxPercentage: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                  <p className="text-sm text-purple-200 mt-1">
                    Applied to order subtotal
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Service Charge (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={settings.serviceCharge}
                    onChange={(e) => setSettings({ ...settings, serviceCharge: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                  <p className="text-sm text-purple-200 mt-1">
                    Applied to order subtotal
                  </p>
                </div>
              </div>
            </div>

            {/* Preview Calculation */}
            <div className=" rounded-lg p-4 border border-[#302b63]">
              <h3 className="font-semibold text-white mb-3">Preview Calculation (on $100 order)</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-purple-200">Subtotal:</span>
                  <span className="font-medium">$100.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Tax ({settings.taxPercentage}%):</span>
                  <span className="font-medium">${(100 * settings.taxPercentage / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Service Charge ({settings.serviceCharge}%):</span>
                  <span className="font-medium">${(100 * settings.serviceCharge / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#302b63]">
                  <span className="font-bold text-white">Total:</span>
                  <span className="font-bold text-purple-300">
                    ${(100 + (100 * settings.taxPercentage / 100) + (100 * settings.serviceCharge / 100)).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Restaurant Info */}
            <div className="pt-6 border-t border-[#302b63]">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                🏪 Restaurant Information
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-white mb-2">
                    Restaurant Name
                  </label>
                  <input
                    type="text"
                    value={settings.restaurantName}
                    onChange={(e) => setSettings({ ...settings, restaurantName: e.target.value })}
                    className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Currency Code
                  </label>
                  <input
                    type="text"
                    value={settings.currency}
                    onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                    className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="USD"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Currency Symbol
                  </label>
                  <input
                    type="text"
                    value={settings.currencySymbol}
                    onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
                    className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="$"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#302b63] text-white py-3 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : '💾 Save Settings'}
              </button>
            </div>
          </form>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">ℹ️ How it works:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Tax and service charges are automatically applied to all orders</li>
            <li>• Charges are calculated on the subtotal (before tax/service)</li>
            <li>• Changes apply immediately to new orders</li>
            <li>• Existing orders keep their original charges</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
