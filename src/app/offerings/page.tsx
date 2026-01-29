'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  BanknotesIcon,
  CalendarIcon,
  UserGroupIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import DashboardLayout from '@/components/DashboardLayout';

interface SundayOffering {
  id: number;
  userId: string;
  registrationNumber?: string;
  sundayDate: string;
  tithe: number;
  charity: number;
  gratitude: number;
  gospel: number;
  firstfruits: number;
  construction: number;
  others: number;
  total: number;
  recordedById: string;
  createdAt: string;
  user?: {
    firstName?: string;
    middleName?: string;
    sirName?: string;
    name: string;
  };
  recordedBy?: {
    name: string;
  };
}

export default function OfferingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [offerings, setOfferings] = useState<SundayOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingOffering, setEditingOffering] = useState<SundayOffering | null>(null);
  const [formData, setFormData] = useState({
    userId: '',
    sundayDate: new Date().toISOString().split('T')[0],
    tithe: 0,
    charity: 0,
    gratitude: 0,
    gospel: 0,
    firstfruits: 0,
    construction: 0,
    others: 0,
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, session, router]);

  useEffect(() => {
    fetchOfferings();
  }, []);

  const fetchOfferings = async () => {
    try {
      const response = await fetch('/api/offerings');
      if (response.ok) {
        const data = await response.json();
        setOfferings(data);
      }
    } catch (error) {
      console.error('Failed to fetch offerings:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (data: any) => {
    return (
      (data.tithe || 0) +
      (data.charity || 0) +
      (data.gratitude || 0) +
      (data.gospel || 0) +
      (data.firstfruits || 0) +
      (data.construction || 0) +
      (data.others || 0)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const total = calculateTotal(formData);

    try {
      const url = editingOffering
        ? `/api/offerings/${editingOffering.id}`
        : '/api/offerings';

      const method = editingOffering ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, total }),
      });

      if (response.ok) {
        setShowModal(false);
        setFormData({
          userId: '',
          sundayDate: new Date().toISOString().split('T')[0],
          tithe: 0,
          charity: 0,
          gratitude: 0,
          gospel: 0,
          firstfruits: 0,
          construction: 0,
          others: 0,
        });
        setEditingOffering(null);
        fetchOfferings();
      }
    } catch (error) {
      console.error('Failed to save offering:', error);
    }
  };

  const handleDelete = async (offeringId: number) => {
    if (!confirm('Are you sure you want to delete this offering record?')) {
      return;
    }

    try {
      const response = await fetch(`/api/offerings/${offeringId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchOfferings();
      }
    } catch (error) {
      console.error('Failed to delete offering:', error);
    }
  };

  const filteredOfferings = offerings.filter(offering =>
    offering.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    offering.registrationNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    offering.sundayDate.includes(searchTerm)
  );

  const totalAmount = filteredOfferings.reduce((sum, offering) => sum + offering.total, 0);

  if (status === 'loading' || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <BanknotesIcon className="h-8 w-8 mr-3 text-green-600" />
                Sunday Offerings
              </h1>
              <p className="mt-2 text-gray-600">Record and track weekly church offerings</p>
            </div>
            <button
              onClick={() => {
                setEditingOffering(null);
                setFormData({
                  userId: '',
                  sundayDate: new Date().toISOString().split('T')[0],
                  tithe: 0,
                  charity: 0,
                  gratitude: 0,
                  gospel: 0,
                  firstfruits: 0,
                  construction: 0,
                  others: 0,
                });
                setShowModal(true);
              }}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Record Offering
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <BanknotesIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total This Week</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      ${totalAmount.toLocaleString()}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UserGroupIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Records</dt>
                    <dd className="text-lg font-medium text-gray-900">{filteredOfferings.length}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CalendarIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">This Sunday</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      ${filteredOfferings
                        .filter(o => o.sundayDate === new Date().toISOString().split('T')[0])
                        .reduce((sum, o) => sum + o.total, 0)
                        .toLocaleString()}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Avg per Person</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      ${filteredOfferings.length > 0
                        ? Math.round(totalAmount / filteredOfferings.length).toLocaleString()
                        : '0'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6">
          <div className="flex items-center">
            <div className="relative flex-1 max-w-xs">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search offerings..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Offerings Table */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredOfferings.map((offering) => (
              <li key={offering.id}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                          <BanknotesIcon className="h-6 w-6 text-green-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="flex items-center">
                          <h4 className="text-sm font-medium text-gray-900">
                            {offering.user?.firstName} {offering.user?.middleName} {offering.user?.sirName}
                          </h4>
                          {offering.registrationNumber && (
                            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              #{offering.registrationNumber}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(offering.sundayDate).toLocaleDateString()} •
                          Recorded by {offering.recordedBy?.name}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          ${offering.total.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          Tithe: ${offering.tithe} • Charity: ${offering.charity}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setEditingOffering(offering);
                            setFormData({
                              userId: offering.userId,
                              sundayDate: offering.sundayDate,
                              tithe: offering.tithe,
                              charity: offering.charity,
                              gratitude: offering.gratitude,
                              gospel: offering.gospel,
                              firstfruits: offering.firstfruits,
                              construction: offering.construction,
                              others: offering.others,
                            });
                            setShowModal(true);
                          }}
                          className="p-1 text-gray-400 hover:text-indigo-600"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(offering.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {editingOffering ? 'Edit Offering' : 'Record New Offering'}
                </h3>
                <form onSubmit={handleSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Member</label>
                      <select
                        required
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        value={formData.userId}
                        onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                      >
                        <option value="">Select a member...</option>
                        {/* This would be populated with actual members */}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Sunday Date</label>
                      <input
                        type="date"
                        required
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        value={formData.sundayDate}
                        onChange={(e) => setFormData({ ...formData, sundayDate: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Tithe</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                          value={formData.tithe}
                          onChange={(e) => setFormData({ ...formData, tithe: parseFloat(e.target.value) || 0 })}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Charity</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                          value={formData.charity}
                          onChange={(e) => setFormData({ ...formData, charity: parseFloat(e.target.value) || 0 })}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Gratitude</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                          value={formData.gratitude}
                          onChange={(e) => setFormData({ ...formData, gratitude: parseFloat(e.target.value) || 0 })}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Gospel</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                          value={formData.gospel}
                          onChange={(e) => setFormData({ ...formData, gospel: parseFloat(e.target.value) || 0 })}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Firstfruits</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                          value={formData.firstfruits}
                          onChange={(e) => setFormData({ ...formData, firstfruits: parseFloat(e.target.value) || 0 })}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Construction</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                          value={formData.construction}
                          onChange={(e) => setFormData({ ...formData, construction: parseFloat(e.target.value) || 0 })}
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Others</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                          value={formData.others}
                          onChange={(e) => setFormData({ ...formData, others: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="text-sm font-medium text-gray-700">
                        Total: ${calculateTotal(formData).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700"
                    >
                      {editingOffering ? 'Update' : 'Record'} Offering
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
