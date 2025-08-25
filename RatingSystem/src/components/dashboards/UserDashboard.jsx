// src/components/dashboards/UserDashboard.jsx
import { useState, useEffect } from 'react';
import { Search, MapPin, Edit3 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Rating } from '../ui/Rating';
import { useAuth } from '../../hooks/useAuth';

export default function UserDashboard() {
  const { authState } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingRating, setEditingRating] = useState(null);
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);

  // Fetch stores & ratings from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const storeRes = await fetch("http://localhost:5000/api/stores");
        const ratingRes = await fetch("http://localhost:5000/api/ratings");
        setStores(await storeRes.json());
        setRatings(await ratingRes.json());
      } catch (err) {
        console.error("Error fetching data", err);
      }
    };
    fetchData();
  }, []);

  const filteredStores = stores.filter(store =>
    store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    store.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getUserRatingForStore = (storeId) => {
    return ratings.find(rating =>
      rating.storeId === storeId && rating.userId === authState.user?.id
    );
  };

  const handleRatingSubmit = async (storeId, rating) => {
    try {
      const res = await fetch(`http://localhost:5000/api/ratings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: authState.user?.id,
          storeId,
          rating
        })
      });
      if (res.ok) {
        const newRating = await res.json();
        setRatings((prev) => {
          const existing = prev.find(r => r.storeId === storeId && r.userId === authState.user?.id);
          if (existing) {
            return prev.map(r => r.id === existing.id ? newRating : r);
          }
          return [...prev, newRating];
        });
        setEditingRating(null);
      }
    } catch (err) {
      console.error("Error saving rating", err);
    }
  };

  return (
    <div className="p-6">
      {/* Search bar */}
      <div className="flex items-center mb-6">
        <Search className="w-5 h-5 text-gray-500 mr-2" />
        <Input
          placeholder="Search stores by name or address"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Stores list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredStores.map(store => {
          const userRating = getUserRatingForStore(store.id);

          return (
            <Card key={store.id} className="p-4 shadow">
              <h3 className="text-lg font-semibold">{store.name}</h3>
              <p className="text-sm text-gray-500 flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {store.address}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Avg. Rating: <strong>{store.averageRating?.toFixed(1) || "0"}</strong>
              </p>

              {/* User's rating */}
              <div className="mt-3">
                {editingRating === store.id ? (
                  <div className="flex items-center space-x-2">
                    <Rating
                      value={userRating?.rating || 0}
                      onChange={(val) => handleRatingSubmit(store.id, val)}
                    />
                    <Button
                      size="sm"
                      onClick={() => setEditingRating(null)}
                      className="bg-gray-200 text-black"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Rating value={userRating?.rating || 0} readOnly />
                      {userRating && (
                        <span className="ml-2 text-sm text-gray-500">
                          Your rating: {userRating.rating}
                        </span>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingRating(store.id)}
                    >
                      <Edit3 className="w-4 h-4 mr-1" />
                      {userRating ? "Edit" : "Rate"}
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
