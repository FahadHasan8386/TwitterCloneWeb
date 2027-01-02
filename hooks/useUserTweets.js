"use client";

// All tweets by one user, newest first (used by /profile).
import { useCallback, useEffect, useRef, useState } from "react";
import { getUserTweets } from "@/services/tweets";

export function useUserTweets(userId) {
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const latestRequest = useRef(null); // answers to older requests are ignored

  const fetchTweets = useCallback(async () => {
    const request = {};
    latestRequest.current = request;
    try {
      const next = await getUserTweets(userId);
      if (request !== latestRequest.current) return;
      setTweets(next);
      setError(null);
    } catch (err) {
      if (request !== latestRequest.current) return;
      setError(err.message);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is only set after the request
    fetchTweets();
    return () => {
      latestRequest.current = null; // left the page: ignore the answer
    };
  }, [fetchTweets]);

  function retry() {
    setLoading(true);
    setError(null);
    fetchTweets();
  }

  return { tweets, loading, error, retry };
}
