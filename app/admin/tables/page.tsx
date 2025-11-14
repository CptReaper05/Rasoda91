'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

interface Table {
  id: string;
  tableNumber: string;
  capacity: number;
  isActive: boolean;
  orders: any[];
}

export default function TableManagement() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [formData, setFormData] = useState({
    tableNumber: '',
    capacity: 4,
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (!data.user || data.user.role !== 'LEAD_MANAGER') {
        toast.error('Access denied');
        router.push('/login');
        return;
      }

      setAuthorized(true);
      await loadTables();
    } catch (error) {
      console.error('Auth check failed:', error);
      router.push('/login');
    }
  };

  const loadTables = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/tables');
      if (!response.ok) throw new Error('Failed to load tables');
      
      const data = await response.json();
      setTables(data);
    } catch (error) {
      console.error('Error loading tables:', error);
      toast.error('Failed to load tables');
    } finally {
      setLoading(false);
    }
  };

  const getTableStatus = (table: Table) => {
    const activeOrders = table.orders?.filter(o => 
      ['PENDING', 'PREPARING', 'READY'].includes(o.status) && !o.isBilled
    );
    return activeOrders && activeOrders.length > 0 ? 'occupied' : 'available';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingTable
        ? `/api/admin/tables/${editingTable.id}`
        : '/api/admin/tables';
      const method = editingTable ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save table');
      }

      toast.success(editingTable ? 'Table updated!' : 'Table created!');
      setShowModal(false);
      setEditingTable(null);
      resetForm();
      await loadTables();
    } catch (error: any) {
      console.error('Error:', error);
      toast.error(error.message || 'Failed to save table');
    }
  };

  const handleEdit = (table: Table) => {
    setEditingTable(table);
    setFormData({
      tableNumber: table.tableNumber,
      capacity: table.capacity,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string, tableNumber: string) => {
    if (!confirm(`Are you sure you want to delete ${tableNumber}?`)) return;

    try {
      const response = await fetch(`/api/admin/tables/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete table');

      toast.success('Table deleted!');
      await loadTables();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to delete table');
    }
  };

  const toggleActive = async (table: Table) => {
    try {
      const response = await fetch(`/api/admin/tables/${table.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !table.isActive }),
      });

      if (!response.ok) throw new Error('Failed to update status');

      toast.success(`Table ${!table.isActive ? 'activated' : 'deactivated'}!`);
      await loadTables();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to update status');
    }
  };

  const resetForm = () => {
    setFormData({ tableNumber: '', capacity: 4 });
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

  const stats = {
    total: tables.length,
    available: tables.filter(t => getTableStatus(t) === 'available' && t.isActive).length,
    occupied: tables.filter(t => getTableStatus(t) === 'occupied').length,
    inactive: tables.filter(t => !t.isActive).length,
  };

  return (
    <div className="min-h-screen ">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-[#302b63] text-white py-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">🪑 Table Management</h1>
              <p className="text-orange-100 mt-1">Manage restaurant seating</p>
            </div>
            <Link
              href="/admin"
              className="bg-[#24243e] text-purple-300 px-4 py-2 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Action Bar */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-purple-200">Manage restaurant seating arrangement</p>
          </div>
          <button
            onClick={() => {
              setEditingTable(null);
              resetForm();
              setShowModal(true);
            }}
            className="bg-[#302b63] text-white px-6 py-2 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
          >
            + Add Table
          </button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="bg-[#24243e] rounded-lg shadow p-4">
            <p className="text-purple-200 text-sm">Total Tables</p>
            <p className="text-2xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="bg-[#24243e] rounded-lg shadow p-4">
            <p className="text-purple-200 text-sm">Available</p>
            <p className="text-2xl font-bold text-green-600">{stats.available}</p>
          </div>
          <div className="bg-[#24243e] rounded-lg shadow p-4">
            <p className="text-purple-200 text-sm">Occupied</p>
            <p className="text-2xl font-bold text-purple-300">{stats.occupied}</p>
          </div>
          <div className="bg-[#24243e] rounded-lg shadow p-4">
            <p className="text-purple-200 text-sm">Inactive</p>
            <p className="text-2xl font-bold text-red-600">{stats.inactive}</p>
          </div>
        </div>

        {/* Legend */}
        <div className="bg-[#24243e] rounded-lg shadow p-4 mb-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm text-purple-200">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-500 rounded"></div>
              <span className="text-sm text-purple-200">Occupied</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-300 rounded"></div>
              <span className="text-sm text-purple-200">Inactive</span>
            </div>
          </div>
        </div>

        {/* Table Grid */}
        <div className="bg-[#24243e] rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-white mb-4">Restaurant Layout</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {tables.map((table) => {
              const status = getTableStatus(table);
              const bgColor = !table.isActive ? 'bg-gray-300' : 
                             status === 'occupied' ? 'bg-orange-500' : 'bg-green-500';
              
              return (
                <div
                  key={table.id}
                  className={`${bgColor} rounded-lg p-6 text-white text-center cursor-pointer hover:opacity-80 transition-opacity relative`}
                  onClick={() => toast(`Table ${table.tableNumber} - ${status.toUpperCase()}`)}
                >
                  <div className="text-3xl font-bold mb-2">{table.tableNumber}</div>
                  <div className="text-sm opacity-90">{table.capacity} seats</div>
                  <div className="text-xs mt-2 opacity-75">
                    {!table.isActive ? 'Inactive' : status === 'occupied' ? 'Occupied' : 'Available'}
                  </div>
                  {status === 'occupied' && (
                    <div className="absolute top-2 right-2">
                      <span className="inline-block w-3 h-3 bg-[#24243e] rounded-full animate-pulse"></span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Table List */}
        <div className="bg-[#24243e] rounded-lg shadow mt-6 overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold text-white">Table Details</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Table</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Capacity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Current Orders</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">Active</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-purple-200 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tables.map((table) => {
                  const status = getTableStatus(table);
                  const activeOrders = table.orders?.filter(o => 
                    ['PENDING', 'PREPARING', 'READY'].includes(o.status) && !o.isBilled
                  ) || [];

                  return (
                    <tr key={table.id} className="hover:">
                      <td className="px-6 py-4 font-medium text-white">{table.tableNumber}</td>
                      <td className="px-6 py-4 text-purple-200">{table.capacity} people</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          status === 'occupied' ? 'bg-orange-100 text-orange-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-purple-200">{activeOrders.length} orders</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleActive(table)}
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            table.isActive
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          }`}
                        >
                          {table.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(table)}
                          className="text-indigo-600 hover:text-indigo-900 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(table.id, table.tableNumber)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">ℹ️ Table Management Info:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Tables are automatically set to "Occupied" when there are active orders</li>
            <li>• Tables become "Available" when all orders are completed and billed</li>
            <li>• You have {tables.length} tables configured</li>
            <li>• Click on a table card to see quick status</li>
          </ul>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#24243e] rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">
                {editingTable ? 'Edit Table' : 'Add New Table'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Table Number *
                  </label>
                  <input
                    type="text"
                    value={formData.tableNumber}
                    onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="e.g. T11, A1, VIP1"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Capacity (Seats) *
                  </label>
                  <select
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  >
                    <option value={2}>2 seats</option>
                    <option value={4}>4 seats</option>
                    <option value={6}>6 seats</option>
                    <option value={8}>8 seats</option>
                    <option value={10}>10 seats</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-[#302b63] text-white py-2 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
                  >
                    {editingTable ? 'Update' : 'Create'} Table
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingTable(null);
                      resetForm();
                    }}
                    className="flex-1 bg-[#302b63] text-white py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
