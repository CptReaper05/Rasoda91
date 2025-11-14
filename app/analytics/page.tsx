'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import * as XLSX from 'xlsx';

interface AnalyticsData {
  todayRevenue: number;
  todayOrders: number;
  avgOrderValue: number;
  topItems: { name: string; count: number; revenue: number }[];
  revenueByDay: { date: string; revenue: number; orders: number }[];
  ordersByStatus: { status: string; count: number }[];
  peakHours: { hour: string; orders: number }[];
  tablePerformance: { tableNumber: string; orders: number; revenue: number }[];
}

export default function AnalyticsDashboard() {
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7days');

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (!loading) {
      fetchAnalytics();
    }
  }, [dateRange, loading]);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (!data.user || !['LEAD_MANAGER', 'MANAGER'].includes(data.user.role)) {
        toast.error('Access denied. Manager access required.');
        setTimeout(() => router.push('/login'), 1500);
        return;
      }

      fetchAnalytics();
    } catch (error) {
      console.error('Auth error:', error);
      router.push('/login');
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`/api/analytics?range=${dateRange}`);
      if (!response.ok) throw new Error('Failed to fetch analytics');
      const analyticsData = await response.json();
      setData(analyticsData);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load analytics');
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    if (!data) return;

    // Create workbook
    const wb = XLSX.utils.book_new();

    // Summary sheet
    const summaryData = [
      ['Restaurant Analytics Report'],
      ['Generated:', new Date().toLocaleString()],
      ['Date Range:', dateRange],
      [''],
      ['Summary'],
      ['Today\'s Revenue', `₹${data.todayRevenue.toFixed(2)}`],
      ['Today\'s Orders', data.todayOrders],
      ['Avg Order Value', `₹${data.avgOrderValue.toFixed(2)}`],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

    // Revenue by day
    const wsRevenue = XLSX.utils.json_to_sheet(data.revenueByDay);
    XLSX.utils.book_append_sheet(wb, wsRevenue, 'Revenue by Day');

    // Top items
    const wsTopItems = XLSX.utils.json_to_sheet(data.topItems);
    XLSX.utils.book_append_sheet(wb, wsTopItems, 'Best Sellers');

    // Peak hours
    const wsPeakHours = XLSX.utils.json_to_sheet(data.peakHours);
    XLSX.utils.book_append_sheet(wb, wsPeakHours, 'Peak Hours');

    // Table performance
    const wsTablePerf = XLSX.utils.json_to_sheet(data.tablePerformance);
    XLSX.utils.book_append_sheet(wb, wsTablePerf, 'Table Performance');

    // Save file
    XLSX.writeFile(wb, `analytics-report-${dateRange}-${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Report exported successfully!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-16 w-16 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
          <p className="mt-4 text-white text-xl">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white text-xl">No data available</p>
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
              <h1 className="text-3xl font-bold">📊 Analytics Dashboard</h1>
              <p className="text-orange-100 mt-1">Business insights and performance metrics</p>
            </div>
            <div className="flex gap-3">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="bg-[#24243e] text-white px-4 py-2 rounded-lg border border-[#302b63] focus:ring-2 focus:ring-purple-500"
              >
                <option value="today">Today</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
              </select>
              <button
                onClick={exportToExcel}
                className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                📊 Export to Excel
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

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Today's Revenue */}
          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm font-medium">Today's Revenue</p>
                <p className="text-3xl font-bold text-white mt-2">₹{data.todayRevenue.toFixed(2)}</p>
              </div>
              <div className="bg-green-500 rounded-full p-3">
                <span className="text-3xl">💰</span>
              </div>
            </div>
          </div>

          {/* Today's Orders */}
          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm font-medium">Today's Orders</p>
                <p className="text-3xl font-bold text-white mt-2">{data.todayOrders}</p>
              </div>
              <div className="bg-blue-500 rounded-full p-3">
                <span className="text-3xl">🍽️</span>
              </div>
            </div>
          </div>

          {/* Average Order Value */}
          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm font-medium">Avg Order Value</p>
                <p className="text-3xl font-bold text-white mt-2">₹{data.avgOrderValue.toFixed(2)}</p>
              </div>
              <div className="bg-purple-500 rounded-full p-3">
                <span className="text-3xl">📈</span>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Trend */}
          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <h2 className="text-xl font-bold text-white mb-4">📈 Revenue Trend</h2>
            <div className="space-y-3">
              {data.revenueByDay.slice(-7).map((day, index) => (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-purple-200">{new Date(day.date).toLocaleDateString()}</span>
                    <span className="text-white font-semibold">₹{day.revenue.toFixed(2)}</span>
                  </div>
                  <div className="bg-[#302b63] rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-green-500 to-green-400 h-full rounded-full transition-all"
                      style={{
                        width: `${(day.revenue / Math.max(...data.revenueByDay.map(d => d.revenue))) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Selling Items */}
          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <h2 className="text-xl font-bold text-white mb-4">🏆 Best Sellers</h2>
            <div className="space-y-4">
              {data.topItems.slice(0, 5).map((item, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="bg-orange-600 text-white font-bold text-lg rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">{item.name}</p>
                    <p className="text-purple-200 text-sm">{item.count} orders • ₹{item.revenue.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Peak Hours & Table Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Peak Hours */}
          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <h2 className="text-xl font-bold text-white mb-4">⏰ Peak Hours</h2>
            <div className="space-y-3">
              {data.peakHours.slice(0, 8).map((hour, index) => (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-purple-200">{hour.hour}</span>
                    <span className="text-white font-semibold">{hour.orders} orders</span>
                  </div>
                  <div className="bg-[#302b63] rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-400 h-full rounded-full transition-all"
                      style={{
                        width: `${(hour.orders / Math.max(...data.peakHours.map(h => h.orders))) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Table Performance */}
          <div className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
            <h2 className="text-xl font-bold text-white mb-4">🪑 Table Performance</h2>
            <div className="space-y-4">
              {data.tablePerformance.slice(0, 8).map((table, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-semibold">Table {table.tableNumber}</p>
                    <p className="text-purple-200 text-sm">{table.orders} orders</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">₹{table.revenue.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="mt-8 bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63]">
          <h2 className="text-xl font-bold text-white mb-4">📊 Order Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {data.ordersByStatus.map((status, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-white">{status.count}</div>
                <div className="text-purple-200 text-sm mt-1">{status.status}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
