import { useState } from "react";
import { apiGet, apiPost } from "../api.js";

export function useRatings(token) {
  const [ratings, setRatings] = useState([]);

  // Fetch all ratings
  const fetchRatings = async () => {
    try {
      const data = await apiGet("/ratings", token);
      setRatings(data);
    } catch (err) {
      console.error("Failed to fetch ratings:", err);
    }
  };

  // Submit (create or update) rating
  const submitRating = async (storeId, rating, comment = "") => {
    if (!token) return alert("You must be logged in to submit a rating.");
    try {
      const data = await apiPost(
        "/ratings",
        { storeId, rating, comment },
        token
      );
      // Refresh list after submit
      fetchRatings();
      return data;
    } catch (err) {
      console.error("Failed to submit rating:", err);
    }
  };

  return { ratings, fetchRatings, submitRating };
}
