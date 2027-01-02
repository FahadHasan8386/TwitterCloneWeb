"use client";

// Main section of /home. Loading and posting live in the useFeed() hook;
// Feed only handles search + layout.
import { useState, useMemo } from "react";
import { useFeed } from "@/hooks/useFeed";
import NewTweet from "./NewTweet";
import Tweet from "./Tweet";
import FeedError from "./FeedError";
import ConnectionStatus from "./ConnectionStatus";
import UserToolbar from "@/components/user/UserToolbar";
import styles from "./Feed.module.css";

export default function Feed() {
  const { tweets, hasMore, loading, error, loadMore, retry, addTweet } = useFeed();
  const [search, setSearch] = useState("");

  // only searches the tweets loaded so far
  const visibleTweets = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (query === "") return tweets;

    return tweets.filter(
      (t) => t.text.toLowerCase().includes(query) || t.name.toLowerCase().includes(query),
    );
  }, [tweets, search]);

  return (
    <>
      <div className={styles.feedHeader}>
        <h1 className={styles.feedTitle}>Home</h1>
        <div className={styles.headerRight}>
          <ConnectionStatus />
          <UserToolbar />
        </div>
      </div>

      <input
        className={styles.searchInput}
        placeholder="🔍 Search loaded tweets"
        aria-label="Search loaded tweets"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <NewTweet onAdd={addTweet} />

      {tweets.length === 0 && !loading && !error && <p className={styles.emptyFeed}>No tweets yet. Write one! ✍️</p>}

      {tweets.length > 0 && visibleTweets.length === 0 && (
        <p className={styles.emptyFeed}>No tweets match &quot;{search}&quot; 🤷</p>
      )}

      {visibleTweets.map((tweet) => (
        <Tweet key={tweet.id} tweet={tweet} />
      ))}

      {loading && tweets.length === 0 && (
        <p className={styles.emptyFeed} role="status">
          Loading tweets...
        </p>
      )}

      {error && <FeedError message={error} onRetry={retry} />}

      {hasMore && !error && (
        <button type="button" className={styles.feedBtn} onClick={loadMore} disabled={loading}>
          {loading ? "Loading..." : "Load more"}
        </button>
      )}
    </>
  );
}
