"use client";

// The home feed: loads pages from the API and adds new tweets to the top.
import { useCallback, useEffect, useRef, useState } from "react";
import { createTweet, getFeed } from "@/services/tweets";

export function useFeed() {
  const [tweets, setTweets] = useState([]);
  const [page, setPage] = useState(0); // last page we loaded
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // { message, page } - page = the one that failed
  const latestRequest = useRef(null); // answers to older requests are ignored

  const fetchPage = useCallback(async (nextPage) => {
    const request = {};
    latestRequest.current = request;
    try {
      const feed = await getFeed(nextPage);
      if (request !== latestRequest.current) return;
      setTweets((prev) => {
        if (nextPage === 1) return feed.tweets;
        // New posts push older ones onto the next page, so skip what we already show.
        const shown = new Set(prev.map((t) => t.id));
        return [...prev, ...feed.tweets.filter((t) => !shown.has(t.id))];
      });
      setPage(nextPage);
      setHasMore(feed.hasMore);
      setError(null);
    } catch (err) {
      if (request !== latestRequest.current) return;
      setError({ message: err.message, page: nextPage });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is only set after the request
    fetchPage(1);
    return () => {
      latestRequest.current = null; // left the page: ignore the answer
    };
  }, [fetchPage]);

  function load(nextPage) {
    setLoading(true);
    setError(null);
    fetchPage(nextPage);
  }

  // Throws ApiError when the post fails, so the form can show it.
  async function addTweet(content) {
    const tweet = await createTweet(content);
    setTweets((prev) => [tweet, ...prev.filter((t) => t.id !== tweet.id)]);
    // Posted before page 1 arrived: that answer may not include it, so ask again.
    if (loading && page === 0) fetchPage(1);
  }

  return {
    tweets,
    hasMore,
    loading,
    error: error?.message,
    loadMore: () => load(page + 1),
    retry: () => load(error.page),
    addTweet,
  };
}
