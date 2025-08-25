// src/components/dashboards/StoreOwnerDashboard.jsx
import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import { Star, Users, TrendingUp, Calendar, Store } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { Table } from '../ui/Table';
import { Rating } from '../ui/Rating';
import { useAuth } from '../../hooks/useAuth';

export default function StoreOwnerDashboard() {
  const { authState } = useAuth();
  const [sortColumn, setSortColumn] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [ownerStore, setOwnerStore] = useState(null);
  const [storeRatings, setStoreRatings] = useState([]);

  // Fetch store + ratings from backend
  useEffect(() => {
    if (!authState.user?.id) return;

    // get store of logged-in user
    axios.get(`http://localhost:5000/api/stores/owner/${authState.user.id}`)
      .then(res => setOwnerStore(res.data))
      .catch(err => console.error("Store fetch error:", err));

    // get ratings of that store
    axios.get(`http://localhost:5000/api/ratings/store/${authState.user.id}`)
      .then(res => setStoreRatings(res.data))
      .catch(err => console.error("Ratings fetch error:", err));
  }, [authState.user?.id]);

  // Sorting function
  const sortedRatings = useMemo(() => {
    if (!sortColumn) return storeRatings;
    return [...storeRatings].sort((a, b) => {
      let aVal = a[sortColumn];
      let bVal = b[sortColumn];

      if (sortColumn === 'createdAt') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [storeRatings, sortColumn, sortDirection]);

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const ratingColumns = [
    { key: 'userName', label: 'Customer Name', sortable: true },
    { key: 'userEmail', label: 'Email', sortable: true },
    { 
      key: 'rating', 
      label: 'Rating', 
      sortable: true,
      render: (value) => <Rating value={value} readonly size="sm" />
    },
    { 
      key: 'createdAt', 
      label: 'Date', 
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString()
    }
  ];

  if (!ownerStore) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Store className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No store found</h3>
          <p className="text-gray-600">
            Please contact the administrator to set up your store.
          </p>
        </div>
      </div>
    );
  }

  const averageRating = storeRatings.length > 0 
    ? storeRatings.reduce((sum, rating) => sum + rating.rating, 0) / storeRatings.length 
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{ownerStore.name}</h1>
        <p className="text-gray-600 mt-2">Store owner dashboard and rating insights</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100">
              <Star className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-2xl font-bold text-gray-900">{averageRating.toFixed(1)}</p>
              <p className="text-gray-600">Average Rating</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-2xl font-bold text-gray-900">{storeRatings.length}</p>
              <p className="text-gray-600">Total Reviews</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-2xl font-bold text-gray-900">
                {storeRatings.filter(r => r.rating >= 4).length}
              </p>
              <p className="text-gray-600">4+ Star Reviews</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-2xl font-bold text-gray-900">
                {storeRatings.filter(r => {
                  const ratingDate = new Date(r.createdAt);
                  const thirtyDaysAgo = new Date();
                  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                  return ratingDate > thirtyDaysAgo;
                }).length}
              </p>
              <p className="text-gray-600">This Month</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Store Info */}
      <Card className="mb-8">
        <CardHeader title="Store Information" />
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Store Name</label>
            <p className="text-gray-900">{ownerStore.name}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <p className="text-gray-900">{ownerStore.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Address</label>
            <p className="text-gray-900">{ownerStore.address}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Current Rating</label>
            <div className="mt-1">
              <Rating value={averageRating} readonly size="md" />
            </div>
          </div>
        </div>
      </Card>

      {/* Ratings Table */}
      <Card>
        <CardHeader title="Customer Reviews" subtitle="See what your customers are saying" />
        {storeRatings.length > 0 ? (
          <Table
            columns={ratingColumns}
            data={sortedRatings}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-4">
              <Star className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
            <p className="text-gray-600">
              Your store hasn't received any ratings yet. Encourage customers to leave reviews!
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
