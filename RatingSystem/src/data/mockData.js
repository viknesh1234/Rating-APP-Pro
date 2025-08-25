// src/data/mockData.js
// 👉 This file now acts as fallback + API fetch

export const fetchUsers = async () => {
  try {
    const res = await fetch("http://localhost:5000/api/users");
    if (!res.ok) throw new Error("Failed to fetch users");
    return await res.json();
  } catch (err) {
    console.error("⚠️ Using mock users (backend error)", err);
    return [
      {
        id: 'admin_1',
        name: 'System Administrator',
        email: 'admin@ratingpro.com',
        address: '123 Admin Street, Tech City, TC 12345',
        role: 'admin',
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'user_1',
        name: 'John Doe',
        email: 'john@example.com',
        address: '456 User Avenue, Customer City, CC 67890',
        role: 'user',
        createdAt: '2024-01-02T00:00:00Z'
      },
      {
        id: 'user_2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        address: '789 Customer Lane, User Town, UT 11111',
        role: 'user',
        createdAt: '2024-01-03T00:00:00Z'
      }
    ];
  }
};

export const fetchRatings = async () => {
  try {
    const res = await fetch("http://localhost:5000/api/ratings");
    if (!res.ok) throw new Error("Failed to fetch ratings");
    return await res.json();
  } catch (err) {
    console.error("⚠️ Using mock ratings (backend error)", err);
    return [
      {
        id: 'rating_1',
        userId: 'user_1',
        storeId: 'store_1',
        rating: 5,
        userName: 'John Doe',
        userEmail: 'john@example.com',
        createdAt: '2024-01-10T10:00:00Z',
        updatedAt: '2024-01-10T10:00:00Z'
      },
      {
        id: 'rating_2',
        userId: 'user_2',
        storeId: 'store_1',
        rating: 4,
        userName: 'Jane Smith',
        userEmail: 'jane@example.com',
        createdAt: '2024-01-11T14:30:00Z',
        updatedAt: '2024-01-11T14:30:00Z'
      }
    ];
  }
};

export const fetchStores = async () => {
  try {
    const res = await fetch("http://localhost:5000/api/stores");
    if (!res.ok) throw new Error("Failed to fetch stores");
    return await res.json();
  } catch (err) {
    console.error("⚠️ Using mock stores (backend error)", err);
    return [
      {
        id: 'store_1',
        name: 'Downtown Coffee House',
        email: 'mike@coffeeshop.com',
        address: '100 Main Street, Downtown, DT 44444',
        ownerId: 'owner_1',
        ratings: [],
        averageRating: 4.5,
        createdAt: '2024-01-01T08:00:00Z'
      },
      {
        id: 'store_2',
        name: 'City Center Bookstore',
        email: 'sarah@bookstore.com',
        address: '200 Center Plaza, City Center, CC 55555',
        ownerId: 'owner_2',
        ratings: [],
        averageRating: 4.0,
        createdAt: '2024-01-02T12:00:00Z'
      }
    ];
  }
};
