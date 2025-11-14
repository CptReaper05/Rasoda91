'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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

export default function ManagerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    imageUrl: '',
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (!data.user) {
        router.push('/login');
        return;
      }

      if (!['MANAGER', 'LEAD_MANAGER'].includes(data.user.role)) {
        toast.error('Access denied. Manager dashboard access required.');
        setTimeout(() => router.push('/login'), 1500);
        return;
      }

      setUser(data.user);
      fetchMenuItems();
    } catch (error) {
      console.error('Auth error:', error);
      router.push('/login');
    }
  };

  const fetchMenuItems = async () => {
    try {
      const response = await fetch('/api/manager/menu');
      if (!response.ok) throw new Error('Failed to fetch menu items');
      const data = await response.json();
      setMenuItems(data);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load menu items');
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingItem
        ? `/api/manager/menu/${editingItem.id}`
        : '/api/manager/menu';
      const method = editingItem ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
        }),
      });

      if (!response.ok) throw new Error('Failed to save menu item');

      toast.success(
        editingItem ? 'Menu item updated!' : 'Menu item created!'
      );
      setShowForm(false);
      setEditingItem(null);
      setFormData({ name: '', description: '', price: '', category: '', imageUrl: '' });
      fetchMenuItems();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to save menu item');
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      category: item.category,
      imageUrl: item.imageUrl || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item? If this item has been ordered before, it cannot be deleted. Mark it as unavailable instead.')) return;

    try {
      const response = await fetch(`/api/manager/menu/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete menu item');
      }

      toast.success('Menu item deleted!');
      fetchMenuItems();
    } catch (error: any) {
      console.error('Error:', error);
      toast.error(
        error.message?.includes('foreign key') || error.message?.includes('referenced')
          ? 'Cannot delete - item has been ordered. Mark as unavailable instead.'
          : 'Failed to delete menu item'
      );
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const response = await fetch(`/api/manager/menu/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: !item.available }),
      });

      if (!response.ok) throw new Error('Failed to update availability');

      toast.success('Availability updated!');
      fetchMenuItems();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to update availability');
    }
  };

  if (loading) {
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Manager Dashboard</h1>
            <p className="text-orange-100 mt-1">Welcome, {user?.name}</p>
          </div>
          <div className="flex gap-3">
            {user?.role === 'LEAD_MANAGER' && (
              <button
                onClick={() => router.push('/settings')}
                className="bg-[#24243e] text-purple-300 px-6 py-2 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
              >
                ⚙️ Settings
              </button>
            )}
            <button
              onClick={handleLogout}
              className="bg-[#24243e] text-purple-300 px-6 py-2 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-[#24243e] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex gap-4">
            <button
              onClick={() => {
                setEditingItem(null);
                setFormData({ name: '', description: '', price: '', category: '', imageUrl: '' });
                setShowForm(true);
              }}
              className="bg-[#302b63] text-white px-6 py-2 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
            >
              + Add Menu Item
            </button>
            <button
              onClick={() => router.push('/kds')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              🍳 Kitchen Display System
            </button>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#24243e] rounded-lg shadow-xl p-8 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">
              {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Price *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Category *
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g. Burgers, Pizza, Salads"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full px-4 py-2 border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="https://..."
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 bg-[#302b63] text-white py-3 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
                >
                  {editingItem ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingItem(null);
                  }}
                  className="flex-1 bg-gray-300 text-white py-3 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Menu Items Table */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-[#24243e] rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className=" border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-purple-200 uppercase">
                  Available
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-purple-200 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {menuItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4">
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-sm text-purple-200 line-clamp-1">
                      {item.description}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-purple-200">
                    {item.category}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-purple-300">
                    ${item.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleAvailability(item)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        item.available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {item.available ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <button
                      onClick={() => handleEdit(item)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {menuItems.length === 0 && (
            <div className="text-center py-12 text-purple-200">
              No menu items found. Add your first item!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
